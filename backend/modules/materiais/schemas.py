from datetime import datetime
from uuid import UUID

from sqlmodel import Field, SQLModel


class MaterialBase(SQLModel):
    nome: str = Field(min_length=2, max_length=100)
    disciplina_id: UUID


class MaterialCreate(MaterialBase):
    pass


class MaterialRead(MaterialBase):
    id: UUID
    arquivo: str
    created_at: datetime
    updated_at: datetime
    deleted_at: datetime | None = None