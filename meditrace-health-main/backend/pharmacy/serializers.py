from rest_framework import serializers
from .models import Medication, Kardex


class MedicationSerializer(serializers.ModelSerializer):
    class Meta:
        model = Medication
        fields = [
            'id', 'uuid', 'name', 'batch', 'expiry_date',
            'quantity', 'supplier', 'notes', 'is_active',
        ]
        read_only_fields = ['uuid']


class KardexSerializer(serializers.ModelSerializer):
    medication_name = serializers.CharField(source='medication.name', read_only=True)
    user_name = serializers.CharField(source='user.username', read_only=True)

    class Meta:
        model = Kardex
        fields = [
            'id', 'uuid', 'medication', 'medication_name',
            'user', 'user_name', 'movement_type', 'quantity',
            'balance', 'notes', 'created_at',
        ]
        read_only_fields = ['uuid', 'created_at', 'balance']
