from rest_framework import viewsets, filters
from rest_framework.permissions import IsAuthenticated
from .models import Patient
from .serializers import PatientSerializer


class PatientViewSet(viewsets.ModelViewSet):
    """CRUD de Pacientes. Soft delete via is_active."""
    serializer_class = PatientSerializer
    permission_classes = [IsAuthenticated]
    filter_backends = [filters.SearchFilter, filters.OrderingFilter]
    search_fields = ['name', 'cpf', 'email', 'phone']
    ordering_fields = ['name', 'created_at']

    def get_queryset(self):
        return Patient.objects.filter(is_active=True)
