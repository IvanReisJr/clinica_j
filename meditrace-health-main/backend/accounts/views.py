from rest_framework import viewsets, filters
from rest_framework.permissions import IsAuthenticated
from .models import Professional
from .serializers import ProfessionalSerializer


class ProfessionalViewSet(viewsets.ModelViewSet):
    """CRUD de Profissionais de Saúde."""
    serializer_class = ProfessionalSerializer
    permission_classes = [IsAuthenticated]
    filter_backends = [filters.SearchFilter, filters.OrderingFilter]
    search_fields = ['name', 'specialty', 'crm']
    ordering_fields = ['name', 'specialty']

    def get_queryset(self):
        return Professional.objects.filter(is_active=True)
