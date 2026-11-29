from typing import TYPE_CHECKING

from sqlmodel import Relationship

from shared.models import BaseModel

if TYPE_CHECKING:
    from modules.atividades.models import AtividadeModel


class DisciplinaModel(BaseModel, table=True):
    __tablename__ = "disciplinas"

    nome: str
    descricao: str | None = None
    professor: str | None = None

    atividades: list["AtividadeModel"] = Relationship(
        back_populates="disciplina"
    )
