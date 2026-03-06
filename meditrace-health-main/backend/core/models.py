import uuid
from django.db import models

class BaseModel(models.Model):
    """
    Modelo base abstrato que contém os campos de auditoria e Soft Delete essenciais para a saúde.
    """
    uuid = models.UUIDField(default=uuid.uuid4, editable=False, unique=True, help_text="Identificador único universal.")
    created_at = models.DateTimeField(auto_now_add=True, help_text="Data e hora da criação.")
    updated_at = models.DateTimeField(auto_now=True, help_text="Data e hora da última modificação.")
    is_active = models.BooleanField(default=True, help_text="Flag de Soft Delete (Nunca apagar dados lógicos).")
    
    class Meta:
        abstract = True
