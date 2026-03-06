from django.db import models
from core.models import BaseModel
from simple_history.models import HistoricalRecords


class Appointment(BaseModel):
    """Consulta/Agendamento do sistema Meditrace."""

    class Status(models.TextChoices):
        SCHEDULED = 'agendado', 'Agendado'
        CONFIRMED = 'confirmado', 'Confirmado'
        WAITING = 'aguardando', 'Aguardando'
        TRIAGE = 'triagem', 'Triagem'
        IN_PROGRESS = 'em_atendimento', 'Em Atendimento'
        ATTENDED = 'atendido', 'Atendido'
        MISSED = 'faltou', 'Faltou'
        CANCELED = 'cancelado', 'Cancelado'

    patient = models.ForeignKey(
        'patients.Patient', on_delete=models.PROTECT, related_name='appointments', verbose_name="Paciente"
    )
    professional = models.ForeignKey(
        'accounts.Professional', on_delete=models.PROTECT, related_name='appointments', verbose_name="Profissional"
    )
    appointment_date = models.DateField(verbose_name="Data da Consulta")
    appointment_time = models.TimeField(verbose_name="Horário")
    status = models.CharField(max_length=20, choices=Status.choices, default=Status.SCHEDULED)
    is_encaixe = models.BooleanField(default=False, verbose_name="Encaixe?")

    confirmed_at = models.DateTimeField(null=True, blank=True)
    attendance_started_at = models.DateTimeField(null=True, blank=True)
    attendance_finished_at = models.DateTimeField(null=True, blank=True)

    notes = models.TextField(blank=True, null=True, verbose_name="Observações")

    history = HistoricalRecords()

    class Meta:
        verbose_name = "Consulta"
        verbose_name_plural = "Consultas"
        ordering = ['appointment_date', 'appointment_time']

    def __str__(self):
        return f"{self.patient} - {self.appointment_date} {self.appointment_time}"
