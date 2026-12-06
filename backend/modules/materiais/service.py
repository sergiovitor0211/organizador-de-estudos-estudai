from pathlib import Path
from uuid import UUID, uuid4

from fastapi import HTTPException, UploadFile, status
from sqlmodel import Session, select

from modules.materiais.models import MaterialModel
from modules.disciplinas.models import DisciplinaModel


UPLOAD_DIR = Path(__file__).resolve().parents[2] / "uploads"
UPLOAD_DIR.mkdir(parents=True, exist_ok=True)


def validar_disciplina(disciplina_id: UUID, session: Session):
    disciplina = session.get(DisciplinaModel, disciplina_id)

    if not disciplina or disciplina.deleted_at is not None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Disciplina não encontrada"
        )


def create_material(
    nome: str,
    disciplina_id: UUID,
    arquivo: UploadFile,
    session: Session
):
    validar_disciplina(disciplina_id, session)

    if arquivo.content_type != "application/pdf":
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Apenas arquivos PDF são permitidos"
        )

    limite = 20 * 1024 * 1024
    conteudo = arquivo.file.read(limite + 1)

    if len(conteudo) > limite:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="O arquivo não pode ultrapassar 20 MB"
        )

    if not conteudo.startswith(b"%PDF-"):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="O conteúdo do arquivo não é um PDF válido"
        )

    extensao = Path(arquivo.filename or "").suffix.lower()

    if extensao != ".pdf":
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="O arquivo precisa ter extensão .pdf"
        )

    nome_arquivo = f"{uuid4()}.pdf"
    caminho_arquivo = UPLOAD_DIR / nome_arquivo

    material = MaterialModel(
        nome=nome,
        arquivo=nome_arquivo,
        disciplina_id=disciplina_id
    )

    try:
        with caminho_arquivo.open("wb") as buffer:
            buffer.write(conteudo)

        session.add(material)
        session.commit()
        session.refresh(material)

    except Exception:
        session.rollback()

        if caminho_arquivo.exists():
            caminho_arquivo.unlink()

        raise

    return material


def read_materiais(session: Session):
    statement = select(MaterialModel).where(
        MaterialModel.deleted_at.is_(None)
    )

    return session.exec(statement).all()


def read_material(material_id: UUID, session: Session):
    material = session.get(MaterialModel, material_id)

    if not material or material.deleted_at is not None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Material não encontrado"
        )

    return material


def get_material_file(material_id: UUID, session: Session):
    material = read_material(material_id, session)

    caminho_arquivo = UPLOAD_DIR / material.arquivo

    if not caminho_arquivo.is_file():
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Arquivo não encontrado"
        )

    return material, caminho_arquivo


def delete_material(material_id: UUID, session: Session):
    material = read_material(material_id, session)

    material.soft_delete()

    session.add(material)
    session.commit()