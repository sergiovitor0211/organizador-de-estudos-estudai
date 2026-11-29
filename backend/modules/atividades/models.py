from typing import TYPE_CHECKING
from datetime import date
from uuid import UUID

from sqlmodel import Field, Relationship

from shared.models import BaseModel

if TYPE_CHECKING:
    from modules.disciplinas.models import DisciplinaModel


class AtividadeModel(BaseModel, table=True):
    __tablename__ = "atividades"

    titulo: str
    descricao: str | None = None
    tipo: str
    prazo: date
    status: str = "Pendente"

    disciplina_id: UUID = Field(foreign_key="disciplinas.id")

    disciplina: "DisciplinaModel" = Relationship(
        back_populates="atividades"
    )
