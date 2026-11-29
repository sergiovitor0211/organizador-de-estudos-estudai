from datetime import date, datetime
from uuid import UUID

from sqlmodel import Field, SQLModel


class AtividadeBase(SQLModel):
    titulo: str = Field(min_length=2, max_length=100)
    descricao: str | None = Field(default=None, max_length=500)
    tipo: str = Field(min_length=2, max_length=50)
    prazo: date
    status: str = Field(default="Pendente", max_length=30)
    disciplina_id: UUID


class AtividadeCreate(AtividadeBase):
    pass


class AtividadeUpdate(AtividadeBase):
    pass


class AtividadeRead(AtividadeBase):
    id: UUID
    created_at: datetime
    updated_at: datetime
    deleted_at: datetime | None = None
