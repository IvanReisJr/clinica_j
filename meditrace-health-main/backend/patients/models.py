from django.db import models
from core.models import BaseModel
from simple_history.models import HistoricalRecords

class Patient(BaseModel):
    """Modelo de cadastro de paciente. Atende rígidos padrões LGPD."""
    name = models.CharField(max_length=200, verbose_name="Nome Completo")
    cpf = models.CharField(max_length=11, unique=True, null=True, blank=True, verbose_name="CPF")
    birth_date = models.DateField(null=True, blank=True, verbose_name="Data de Nascimento")

    class Sex(models.TextChoices):
        MALE = 'masculino', 'Masculino'
        FEMALE = 'feminino', 'Feminino'
        OTHER = 'outro', 'Outro'

    sex = models.CharField(max_length=10, choices=Sex.choices, null=True, blank=True, verbose_name="Sexo")
    email = models.EmailField(blank=True, null=True)
    phone = models.CharField(max_length=20, blank=True, null=True, verbose_name="Telefone")
    address = models.CharField(max_length=300, blank=True, null=True, verbose_name="Endereço")
    insurance = models.CharField(max_length=100, blank=True, null=True, verbose_name="Convênio")
    emergency_contact = models.CharField(max_length=200, blank=True, null=True, help_text="Nome e telefone de emergência")
    notes = models.TextField(blank=True, null=True, verbose_name="Observações")


    history = HistoricalRecords()

    class Meta:
        verbose_name = "Paciente"
        verbose_name_plural = "Pacientes"
        ordering = ['name']

    def __str__(self):
        return f"{self.name} (CPF: {self.cpf})"
