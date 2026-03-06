from rest_framework import viewsets, filters
from rest_framework.permissions import IsAuthenticated
from .models import Appointment
from .serializers import AppointmentSerializer


class AppointmentViewSet(viewsets.ModelViewSet):
    """
    CRUD de Consultas.
    select_related em patient e professional para evitar N+1 queries
    (referência: skill django-perf-review).
    """
    serializer_class = AppointmentSerializer
    permission_classes = [IsAuthenticated]
    filter_backends = [filters.SearchFilter, filters.OrderingFilter]
    search_fields = ['patient__name', 'professional__name', 'status']
    ordering_fields = ['appointment_date', 'appointment_time', 'status']

    def get_queryset(self):
        qs = Appointment.objects.select_related('patient', 'professional').filter(is_active=True)

        # Filtros opcionais por query param
        date = self.request.query_params.get('date')
        status = self.request.query_params.get('status')
        professional = self.request.query_params.get('professional')

        if date:
            qs = qs.filter(appointment_date=date)
        if status:
            qs = qs.filter(status=status)
        if professional:
            qs = qs.filter(professional_id=professional)

        return qs
