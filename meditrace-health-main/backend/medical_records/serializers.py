from rest_framework import serializers
from .models import MedicalRecord, Prescription


class MedicalRecordSerializer(serializers.ModelSerializer):
    patient_name = serializers.CharField(source='patient.name', read_only=True)
    professional_name = serializers.CharField(source='professional.name', read_only=True)

    class Meta:
        model = MedicalRecord
        fields = [
            'id', 'uuid', 'patient', 'patient_name',
            'professional', 'professional_name',
            'record_date', 'chief_complaint', 'clinical_evolution',
            'diagnosis', 'notes',
        ]
        read_only_fields = ['uuid', 'record_date']


class PrescriptionSerializer(serializers.ModelSerializer):
    patient_name = serializers.CharField(source='patient.name', read_only=True)

    class Meta:
        model = Prescription
        fields = [
            'id', 'uuid', 'patient', 'patient_name',
            'professional', 'medication', 'dose',
            'frequency', 'duration', 'notes',
        ]
        read_only_fields = ['uuid']
