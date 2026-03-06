from django.db import models
from core.models import BaseModel
from simple_history.models import HistoricalRecords


class MedicalRecord(BaseModel):
    """Prontuário / Evolução clínica de um paciente em uma consulta."""
    patient = models.ForeignKey(
        'patients.Patient', on_delete=models.PROTECT, related_name='medical_records', verbose_name="Paciente"
    )
    professional = models.ForeignKey(
        'accounts.Professional', on_delete=models.PROTECT, null=True, blank=True, verbose_name="Profissional"
    )
    record_date = models.DateTimeField(auto_now_add=True, verbose_name="Data do Registro")
    chief_complaint = models.TextField(blank=True, null=True, verbose_name="Queixa Principal")
    clinical_evolution = models.TextField(blank=True, null=True, verbose_name="Evolução Clínica")
    diagnosis = models.TextField(blank=True, null=True, verbose_name="Diagnóstico / CID")
    notes = models.TextField(blank=True, null=True, verbose_name="Observações")

    history = HistoricalRecords()

    class Meta:
        verbose_name = "Prontuário"
        verbose_name_plural = "Prontuários"
        ordering = ['-record_date']

    def __str__(self):
        return f"Prontuário {self.patient} - {self.record_date.date()}"


class Prescription(BaseModel):
    """Prescrição de medicamento vinculada a um paciente."""
    patient = models.ForeignKey(
        'patients.Patient', on_delete=models.PROTECT, related_name='prescriptions', verbose_name="Paciente"
    )
    professional = models.ForeignKey(
        'accounts.Professional', on_delete=models.PROTECT, null=True, blank=True, verbose_name="Profissional"
    )
    medication = models.CharField(max_length=200, verbose_name="Medicamento")
    dose = models.CharField(max_length=100, blank=True, null=True, verbose_name="Dose")
    frequency = models.CharField(max_length=100, blank=True, null=True, verbose_name="Frequência")
    duration = models.CharField(max_length=100, blank=True, null=True, verbose_name="Duração")
    notes = models.TextField(blank=True, null=True, verbose_name="Observações")

    history = HistoricalRecords()

    class Meta:
        verbose_name = "Prescrição"
        verbose_name_plural = "Prescrições"

    def __str__(self):
        return f"{self.medication} → {self.patient}"
