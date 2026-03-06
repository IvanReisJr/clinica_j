from django.db import models
from core.models import BaseModel
from simple_history.models import HistoricalRecords
from django.conf import settings


class Medication(BaseModel):
    """Medicamento em estoque."""
    name = models.CharField(max_length=200, verbose_name="Nome do Medicamento")
    batch = models.CharField(max_length=50, blank=True, null=True, verbose_name="Lote")
    expiry_date = models.DateField(blank=True, null=True, verbose_name="Validade")
    quantity = models.IntegerField(default=0, verbose_name="Quantidade em Estoque")
    supplier = models.CharField(max_length=200, blank=True, null=True, verbose_name="Fornecedor")
    notes = models.TextField(blank=True, null=True)

    history = HistoricalRecords()

    class Meta:
        verbose_name = "Medicamento"
        verbose_name_plural = "Medicamentos"
        ordering = ['name']

    def __str__(self):
        return f"{self.name} (Lote: {self.batch or 'N/A'}) Qtd: {self.quantity}"


class Kardex(BaseModel):
    """Movimentação de estoque de medicamento (Kardex)."""

    class MovementType(models.TextChoices):
        ENTRY = 'entrada', 'Entrada'
        DISPENSATION = 'dispensacao', 'Dispensação'
        ADJUSTMENT = 'ajuste', 'Ajuste'
        LOAN = 'emprestimo', 'Empréstimo'

    medication = models.ForeignKey(
        Medication, on_delete=models.PROTECT, related_name='kardex_entries', verbose_name="Medicamento"
    )
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.SET_NULL, null=True, blank=True, verbose_name="Responsável"
    )
    movement_type = models.CharField(max_length=15, choices=MovementType.choices, verbose_name="Tipo de Movimentação")
    quantity = models.IntegerField(verbose_name="Quantidade")
    balance = models.IntegerField(verbose_name="Saldo após movimentação")
    notes = models.TextField(blank=True, null=True, verbose_name="Observações")

    history = HistoricalRecords()

    class Meta:
        verbose_name = "Kardex"
        verbose_name_plural = "Kardex"
        ordering = ['-created_at']

    def __str__(self):
        return f"{self.get_movement_type_display()} - {self.medication.name} ({self.quantity})"
