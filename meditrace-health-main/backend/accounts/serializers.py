from rest_framework import serializers
from django.contrib.auth import get_user_model
from .models import Professional

User = get_user_model()


class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ['id', 'uuid', 'username', 'email', 'first_name', 'last_name', 'role']
        read_only_fields = ['uuid']


class ProfessionalSerializer(serializers.ModelSerializer):
    class Meta:
        model = Professional
        fields = ['id', 'uuid', 'name', 'specialty', 'crm', 'phone', 'email', 'is_active']
        read_only_fields = ['uuid']
