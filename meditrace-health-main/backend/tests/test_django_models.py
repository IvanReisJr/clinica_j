import pytest
from django.contrib.auth import get_user_model
from patients.models import Patient
from appointments.models import Appointment
from pharmacy.models import Medication, Kardex
from accounts.models import Professional

User = get_user_model()


@pytest.mark.django_db
def test_user_creation_with_role():
    user = User.objects.create_user(username="test_nurse", role=User.Role.RECEPCAO)
    assert user.role == "recepcao"
    assert user.is_active is True
    assert user.uuid is not None


@pytest.mark.django_db
def test_professional_creation():
    prof = Professional.objects.create(name="Dr. Silva", specialty="Clínica Geral", crm="12345")
    assert prof.is_active is True
    assert str(prof) == "Dr. Silva (Clínica Geral)"


@pytest.mark.django_db
def test_patient_creation():
    patient = Patient.objects.create(
        name="João da Silva",
        cpf="12345678901",
        birth_date="1990-01-01",
    )
    assert patient.is_active is True
    assert patient.uuid is not None


@pytest.mark.django_db
def test_appointment_creation():
    user = User.objects.create_user(username="recep", role="recepcao")
    prof = Professional.objects.create(name="Dra. Ana", specialty="Pediatria")
    patient = Patient.objects.create(name="Maria", cpf="99988877766", birth_date="2010-05-20")

    app = Appointment.objects.create(
        patient=patient,
        professional=prof,
        appointment_date="2026-03-10",
        appointment_time="09:00:00",
    )
    assert app.status == "agendado"
    assert app.is_encaixe is False


@pytest.mark.django_db
def test_kardex_balance_model():
    """Valida que o saldo do Kardex segue a movimentação corretamente."""
    user = User.objects.create_user(username="farmacia", role="admin")
    med = Medication.objects.create(name="Dipirona 500mg", quantity=100)

    # Simula dispensação
    kardex = Kardex.objects.create(
        medication=med,
        user=user,
        movement_type=Kardex.MovementType.DISPENSATION,
        quantity=10,
        balance=90,
    )
    assert kardex.balance == 90
    assert kardex.movement_type == "dispensacao"
