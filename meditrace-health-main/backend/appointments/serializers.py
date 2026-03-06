from rest_framework import serializers
from .models import Appointment
from accounts.serializers import ProfessionalSerializer
from patients.serializers import PatientSerializer


class AppointmentSerializer(serializers.ModelSerializer):
    # Leitura rich (evita N+1 via select_related no ViewSet)
    patient_name = serializers.CharField(source='patient.name', read_only=True)
    professional_name = serializers.CharField(source='professional.name', read_only=True)

    class Meta:
        model = Appointment
        fields = [
            'id', 'uuid',
            'patient', 'patient_name',
            'professional', 'professional_name',
            'appointment_date', 'appointment_time', 'status',
            'is_encaixe', 'notes',
            'confirmed_at', 'attendance_started_at', 'attendance_finished_at',
        ]
        read_only_fields = ['uuid']
