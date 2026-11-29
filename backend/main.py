from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from database import create_db_and_tables

from modules.atividades.models import AtividadeModel
from modules.disciplinas.models import DisciplinaModel
from modules.materiais.models import MaterialModel
from modules.disciplinas.routes import router as disciplinas_router
from modules.atividades.routes import router as atividades_router
from modules.materiais.routes import router as materiais_router

@asynccontextmanager
async def lifespan(app: FastAPI):
    create_db_and_tables()
    yield


app = FastAPI(
    lifespan=lifespan,
    title="Organizador de Estudos",
    description="API para organizar disciplinas e atividades acadêmicas",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(disciplinas_router)
app.include_router(atividades_router)
app.include_router(materiais_router)

@app.get("/")
def inicio():
    return {"mensagem": "Bem-vindo ao Organizador de Estudos!"}

