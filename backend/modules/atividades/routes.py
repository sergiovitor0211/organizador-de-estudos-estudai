from uuid import UUID

from fastapi import APIRouter, status

from database import SessionDep
from modules.atividades.schemas import (
    AtividadeCreate,
    AtividadeRead,
    AtividadeUpdate
)
from modules.atividades import service


router = APIRouter(
    prefix="/atividades",
    tags=["Atividades"]
)


@router.post(
    "/",
    response_model=AtividadeRead,
    status_code=status.HTTP_201_CREATED
)
def create_atividade(
    atividade: AtividadeCreate,
    session: SessionDep
):
    return service.create_atividade(atividade, session)


@router.get(
    "/",
    response_model=list[AtividadeRead]
)
def read_atividades(session: SessionDep):
    return service.read_atividades(session)

@router.get(
    "/disciplina/{disciplina_id}",
    response_model=list[AtividadeRead]
)
def read_atividades_por_disciplina(
    disciplina_id: UUID,
    session: SessionDep
):
    return service.read_atividades_por_disciplina(
        disciplina_id,
        session
    )
    
@router.get(
    "/{atividade_id}",
    response_model=AtividadeRead
)
def read_atividade(
    atividade_id: UUID,
    session: SessionDep
):
    return service.read_atividade(atividade_id, session)


@router.put(
    "/{atividade_id}",
    response_model=AtividadeRead
)
def update_atividade(
    atividade_id: UUID,
    atividade: AtividadeUpdate,
    session: SessionDep
):
    return service.update_atividade(
        atividade_id,
        atividade,
        session
    )


@router.delete(
    "/{atividade_id}",
    status_code=status.HTTP_204_NO_CONTENT
)
def delete_atividade(
    atividade_id: UUID,
    session: SessionDep
):
    service.delete_atividade(atividade_id, session)
    return None
