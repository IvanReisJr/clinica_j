import uuid
from django.contrib.auth.models import AbstractUser
from django.db import models
from simple_history.models import HistoricalRecords
from core.models import BaseModel


class User(AbstractUser):
    """Usuário personalizado do Meditrace (recepção, profissional, admin)."""
    uuid = models.UUIDField(default=uuid.uuid4, editable=False, unique=True)

    class Role(models.TextChoices):
        ADMIN = 'admin', 'Administrador'
        RECEPCAO = 'recepcao', 'Recepção'
        PROFISSIONAL = 'profissional', 'Profissional de Saúde'

    role = models.CharField(
        max_length=15,
        choices=Role.choices,
        default=Role.RECEPCAO,
    )

    history = HistoricalRecords()

    def __str__(self):
        return f"{self.username} ({self.get_role_display()})"


class Professional(BaseModel):
    """Profissional de saúde (médico, enfermeiro, etc.)."""
    name = models.CharField(max_length=200, verbose_name="Nome Completo")
    specialty = models.CharField(max_length=100, blank=True, null=True, verbose_name="Especialidade")
    crm = models.CharField(max_length=20, blank=True, null=True, verbose_name="CRM/COREN")
    phone = models.CharField(max_length=20, blank=True, null=True)
    email = models.EmailField(blank=True, null=True)

    history = HistoricalRecords()

    class Meta:
        verbose_name = "Profissional"
        verbose_name_plural = "Profissionais"
        ordering = ['name']

    def __str__(self):
        return f"{self.name} ({self.specialty or 'Geral'})"
