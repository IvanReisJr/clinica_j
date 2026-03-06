import pytest


# Simulação básica das funções/services que a IA vai implementar
# Adotando SOLID: Responsabilidade Única
class AppointmentService:
    @staticmethod
    def create_appointment(patient_id: int, professional_id: int, date: str) -> dict:
        """
        Criação concisa e direta de agendamento (YAGNI).
        Valida que paciente e profissional existam (simulado aqui).
        """
        if not patient_id or not professional_id:
            raise ValueError("Paciente e Profissional são obrigatórios")
        return {
            "id": 1,
            "patient_id": patient_id,
            "professional_id": professional_id,
            "status": "SCHEDULED",
            "date": date,
        }

    @staticmethod
    def cancel_appointment(appointment_id: int) -> bool:
        """Simula soft-delete/cancelamento de agendamento."""
        if not appointment_id:
            raise ValueError("Id do agendamento inválido")
        return True


# ==========================
# Testes Unitários de Validação
# (Compatível com PEP-8 e Clean Code)
# ==========================


def test_create_appointment_success():
    """Valida se o agendamento é criado corretamente com dados válidos."""
    appointment = AppointmentService.create_appointment(
        patient_id=10, professional_id=99, date="2026-03-08T10:00:00Z"
    )
    assert appointment["id"] == 1
    assert appointment["status"] == "SCHEDULED"


def test_create_appointment_missing_data():
    """Valida se a exceção é levantada ao faltar dados cruciails (DRY/Defesa)."""
    with pytest.raises(ValueError, match="Paciente e Profissional são obrigatórios"):
        AppointmentService.create_appointment(
            patient_id=None, professional_id=99, date="2026-03-08T10:00:00Z"
        )


def test_cancel_appointment_success():
    """Valida se o cancelamento lógico altera status ou retorna True sem apagar (Soft Delete)."""
    result = AppointmentService.cancel_appointment(appointment_id=1)
    assert result is True
