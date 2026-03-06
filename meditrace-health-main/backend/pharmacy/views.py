from rest_framework import viewsets, filters, status
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from .models import Medication, Kardex
from .serializers import MedicationSerializer, KardexSerializer


class MedicationViewSet(viewsets.ModelViewSet):
    """Estoque de Medicamentos com filtro de vencimento próximo."""
    serializer_class = MedicationSerializer
    permission_classes = [IsAuthenticated]
    filter_backends = [filters.SearchFilter, filters.OrderingFilter]
    search_fields = ['name', 'batch', 'supplier']
    ordering_fields = ['name', 'expiry_date', 'quantity']

    def get_queryset(self):
        qs = Medication.objects.filter(is_active=True)
        expiring = self.request.query_params.get('expiring_soon')
        if expiring:
            from django.utils import timezone
            from datetime import timedelta
            cutoff = timezone.now().date() + timedelta(days=30)
            qs = qs.filter(expiry_date__lte=cutoff, expiry_date__gt=timezone.now().date())
        return qs


class KardexViewSet(viewsets.ModelViewSet):
    """
    Movimentações de estoque (Kardex).
    Filtra por medicamento via ?medication=<id>.
    Calcula saldo automaticamente na criação.
    """
    serializer_class = KardexSerializer
    permission_classes = [IsAuthenticated]
    filter_backends = [filters.OrderingFilter]
    ordering_fields = ['created_at']
    http_method_names = ['get', 'post', 'head', 'options']  # Kardex é imutável

    def get_queryset(self):
        qs = Kardex.objects.select_related('medication', 'user').filter(is_active=True)
        medication_id = self.request.query_params.get('medication')
        if medication_id:
            qs = qs.filter(medication_id=medication_id)
        return qs

    def perform_create(self, serializer):
        """Calcula o saldo após a movimentação antes de salvar."""
        medication = serializer.validated_data['medication']
        qty = serializer.validated_data['quantity']
        movement_type = serializer.validated_data['movement_type']

        if movement_type == Kardex.MovementType.ENTRY:
            new_balance = medication.quantity + qty
        else:
            new_balance = medication.quantity - qty

        serializer.save(user=self.request.user, balance=new_balance)
        medication.quantity = new_balance
        medication.save(update_fields=['quantity', 'updated_at'])
