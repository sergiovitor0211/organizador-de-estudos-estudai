from datetime import datetime
from uuid import UUID

from sqlmodel import SQLModel, Field


class DisciplinaBase(SQLModel):
    nome: str = Field(min_length=2, max_length=100)
    descricao: str | None = Field(default=None, max_length=500)
    professor: str | None = Field(default=None, max_length=100)


class DisciplinaCreate(DisciplinaBase):
    pass


class DisciplinaUpdate(DisciplinaBase):
    pass


class DisciplinaRead(DisciplinaBase):
    id: UUID
    created_at: datetime
    updated_at: datetime
    deleted_at: datetime | None = None
