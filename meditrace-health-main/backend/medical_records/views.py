from rest_framework import viewsets, filters
from rest_framework.permissions import IsAuthenticated
from .models import MedicalRecord, Prescription
from .serializers import MedicalRecordSerializer, PrescriptionSerializer


class MedicalRecordViewSet(viewsets.ModelViewSet):
    """Prontuários: sempre filtrados por paciente para evitar carregamento total."""
    serializer_class = MedicalRecordSerializer
    permission_classes = [IsAuthenticated]
    filter_backends = [filters.OrderingFilter]
    ordering_fields = ['record_date']

    def get_queryset(self):
        # select_related para evitar N+1 em patient e professional
        qs = MedicalRecord.objects.select_related('patient', 'professional').filter(is_active=True)
        patient_id = self.request.query_params.get('patient')
        if patient_id:
            qs = qs.filter(patient_id=patient_id)
        return qs


class PrescriptionViewSet(viewsets.ModelViewSet):
    """Prescrições por paciente."""
    serializer_class = PrescriptionSerializer
    permission_classes = [IsAuthenticated]
    filter_backends = [filters.SearchFilter, filters.OrderingFilter]
    search_fields = ['medication', 'patient__name']
    ordering_fields = ['created_at']

    def get_queryset(self):
        qs = Prescription.objects.select_related('patient', 'professional').filter(is_active=True)
        patient_id = self.request.query_params.get('patient')
        if patient_id:
            qs = qs.filter(patient_id=patient_id)
        return qs
