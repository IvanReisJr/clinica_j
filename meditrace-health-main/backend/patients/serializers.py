from rest_framework import serializers
from .models import Patient


class PatientSerializer(serializers.ModelSerializer):
    class Meta:
        model = Patient
        fields = [
            'id', 'uuid', 'name', 'cpf', 'birth_date', 'sex',
            'email', 'phone', 'address', 'insurance',
            'emergency_contact', 'notes', 'is_active',
        ]
        read_only_fields = ['uuid']
