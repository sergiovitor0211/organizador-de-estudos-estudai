from uuid import UUID

from fastapi import APIRouter, status

from database import SessionDep
from modules.disciplinas.schemas import (
    DisciplinaCreate,
    DisciplinaRead,
    DisciplinaUpdate
)
from modules.disciplinas import service


router = APIRouter(
    prefix="/disciplinas",
    tags=["Disciplinas"]
)


@router.post(
    "/",
    response_model=DisciplinaRead,
    status_code=status.HTTP_201_CREATED
)
def create_disciplina(
    disciplina: DisciplinaCreate,
    session: SessionDep
):
    return service.create_disciplina(disciplina, session)


@router.get(
    "/",
    response_model=list[DisciplinaRead]
)
def read_disciplinas(session: SessionDep):
    return service.read_disciplinas(session)


@router.get(
    "/{disciplina_id}",
    response_model=DisciplinaRead
)
def read_disciplina(
    disciplina_id: UUID,
    session: SessionDep
):
    return service.read_disciplina(disciplina_id, session)


@router.put(
    "/{disciplina_id}",
    response_model=DisciplinaRead
)
def update_disciplina(
    disciplina_id: UUID,
    disciplina: DisciplinaUpdate,
    session: SessionDep
):
    return service.update_disciplina(
        disciplina_id,
        disciplina,
        session
    )


@router.delete(
    "/{disciplina_id}",
    status_code=status.HTTP_204_NO_CONTENT
)
def delete_disciplina(
    disciplina_id: UUID,
    session: SessionDep
):
    service.delete_disciplina(disciplina_id, session)
    return None
