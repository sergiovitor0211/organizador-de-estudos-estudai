from typing import TYPE_CHECKING
from uuid import UUID

from sqlmodel import Field, Relationship

from shared.models import BaseModel

if TYPE_CHECKING:
    from modules.disciplinas.models import DisciplinaModel


class MaterialModel(BaseModel, table=True):
    __tablename__ = "materiais"

    nome: str
    arquivo: str

    disciplina_id: UUID = Field(foreign_key="disciplinas.id")

    disciplina: "DisciplinaModel" = Relationship()