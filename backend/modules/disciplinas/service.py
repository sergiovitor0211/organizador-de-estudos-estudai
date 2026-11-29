from uuid import UUID

from fastapi import HTTPException, status
from sqlmodel import Session, select
from modules.disciplinas.models import DisciplinaModel
from modules.disciplinas.schemas import DisciplinaCreate, DisciplinaUpdate


def create_disciplina(
    disciplina: DisciplinaCreate,
    session: Session
):
    db_disciplina = DisciplinaModel.model_validate(disciplina)

    session.add(db_disciplina)
    session.commit()
    session.refresh(db_disciplina)

    return db_disciplina


def read_disciplinas(session: Session):
    statement = select(DisciplinaModel).where(
        DisciplinaModel.deleted_at.is_(None)
    )

    return session.exec(statement).all()


def read_disciplina(
    disciplina_id: UUID,
    session: Session
):
    disciplina = session.get(DisciplinaModel, disciplina_id)

    if not disciplina or disciplina.deleted_at is not None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Disciplina não encontrada"
        )

    return disciplina


def update_disciplina(
    disciplina_id: UUID,
    disciplina: DisciplinaUpdate,
    session: Session
):
    db_disciplina = read_disciplina(disciplina_id, session)

    disciplina_data = disciplina.model_dump()

    for key, value in disciplina_data.items():
        setattr(db_disciplina, key, value)

    session.add(db_disciplina)
    session.commit()
    session.refresh(db_disciplina)

    return db_disciplina


def delete_disciplina(
    disciplina_id: UUID,
    session: Session
):
    db_disciplina = read_disciplina(disciplina_id, session)

    db_disciplina.soft_delete()

    session.add(db_disciplina)
    session.commit()
