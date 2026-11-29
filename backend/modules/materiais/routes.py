from uuid import UUID

from fastapi import APIRouter, File, Form, UploadFile, status
from fastapi.responses import FileResponse

from database import SessionDep
from modules.materiais import service
from modules.materiais.schemas import MaterialRead


router = APIRouter(
    prefix="/materiais",
    tags=["Materiais"]
)


@router.post(
    "/",
    response_model=MaterialRead,
    status_code=status.HTTP_201_CREATED
)
def upload_material(
    session: SessionDep,
    nome: str = Form(..., min_length=2, max_length=100),
    disciplina_id: UUID = Form(...),
    arquivo: UploadFile = File(...)
):
    return service.create_material(
        nome,
        disciplina_id,
        arquivo,
        session
    )


@router.get(
    "/",
    response_model=list[MaterialRead]
)
def read_materiais(session: SessionDep):
    return service.read_materiais(session)


@router.get(
    "/{material_id}",
    response_model=MaterialRead
)
def read_material(
    material_id: UUID,
    session: SessionDep
):
    return service.read_material(material_id, session)


@router.get("/{material_id}/download")
def download_material(
    material_id: UUID,
    session: SessionDep
):
    material, caminho_arquivo = service.get_material_file(
        material_id,
        session
    )

    return FileResponse(
        path=caminho_arquivo,
        media_type="application/pdf",
        filename=f"{material.nome}.pdf"
    )


@router.delete(
    "/{material_id}",
    status_code=status.HTTP_204_NO_CONTENT
)
def delete_material(
    material_id: UUID,
    session: SessionDep
):
    service.delete_material(material_id, session)
    return None