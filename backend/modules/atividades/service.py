from uuid import UUID

from fastapi import HTTPException, status
from sqlmodel import Session, select

from modules.atividades.models import AtividadeModel
from modules.atividades.schemas import AtividadeCreate, AtividadeUpdate
from modules.disciplinas.models import DisciplinaModel


def validar_disciplina(disciplina_id: UUID, session: Session):
    disciplina = session.get(DisciplinaModel, disciplina_id)

    if not disciplina or disciplina.deleted_at is not None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Disciplina não encontrada"
        )


def create_atividade(atividade: AtividadeCreate, session: Session):
    validar_disciplina(atividade.disciplina_id, session)

    db_atividade = AtividadeModel.model_validate(atividade)

    session.add(db_atividade)
    session.commit()
    session.refresh(db_atividade)

    return db_atividade


def read_atividades(session: Session):
    statement = select(AtividadeModel).where(
        AtividadeModel.deleted_at.is_(None)
    )

    return session.exec(statement).all()


def read_atividade(atividade_id: UUID, session: Session):
    atividade = session.get(AtividadeModel, atividade_id)

    if not atividade or atividade.deleted_at is not None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Atividade não encontrada"
        )

    return atividade


def update_atividade(
    atividade_id: UUID,
    atividade: AtividadeUpdate,
    session: Session
):
    db_atividade = read_atividade(atividade_id, session)

    validar_disciplina(atividade.disciplina_id, session)

    atividade_data = atividade.model_dump()
    db_atividade.sqlmodel_update(atividade_data)

    session.add(db_atividade)
    session.commit()
    session.refresh(db_atividade)

    return db_atividade


def delete_atividade(atividade_id: UUID, session: Session):
    db_atividade = read_atividade(atividade_id, session)

    db_atividade.soft_delete()

    session.add(db_atividade)
    session.commit()

def read_atividades_por_disciplina(
    disciplina_id: UUID,
    session: Session
):
    validar_disciplina(disciplina_id, session)

    statement = select(AtividadeModel).where(
        AtividadeModel.disciplina_id == disciplina_id,
        AtividadeModel.deleted_at.is_(None)
    )

    return session.exec(statement).all()