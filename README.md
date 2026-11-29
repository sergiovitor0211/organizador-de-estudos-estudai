# Organizador de Estudos

Sistema desenvolvido para auxiliar na organização de disciplinas, atividades acadêmicas e materiais de estudo, facilitando o acompanhamento de tarefas e prazos.

## Objetivo

O Organizador de Estudos tem como objetivo permitir que estudantes gerenciem suas disciplinas, controlem atividades acadêmicas e armazenem materiais de estudo em PDF em um único lugar.

## Funcionalidades

### Disciplinas
- Cadastrar disciplinas.
- Listar disciplinas.
- Consultar uma disciplina específica.
- Atualizar informações.
- Excluir disciplinas.

### Atividades
- Cadastrar atividades acadêmicas.
- Informar título, descrição, tipo, prazo e status.
- Listar atividades.
- Consultar atividades de uma disciplina específica.
- Atualizar e excluir atividades.

### Materiais de estudo
- Enviar arquivos PDF associados a disciplinas.
- Consultar materiais cadastrados.
- Fazer download dos arquivos.
- Excluir materiais.

### Validações
- Verificação de arquivos PDF.
- Limite máximo de 20 MB por arquivo.
- Verificação da existência da disciplina associada.
- Tratamento de erros e recursos não encontrados.

## Tecnologias utilizadas

### Backend
- Python
- FastAPI
- SQLModel
- SQLite
- Uvicorn
- Docker

### Frontend
- React
- Vite

O frontend está em desenvolvimento.

## Estrutura do projeto

```text
organizador-de-estudos/
│
├── backend/
│   ├── modules/
│   │   ├── disciplinas/
│   │   │   ├── models.py
│   │   │   ├── schemas.py
│   │   │   ├── service.py
│   │   │   └── routes.py
│   │   │
│   │   ├── atividades/
│   │   │   ├── models.py
│   │   │   ├── schemas.py
│   │   │   ├── service.py
│   │   │   └── routes.py
│   │   │
│   │   └── materiais/
│   │       ├── models.py
│   │       ├── schemas.py
│   │       ├── service.py
│   │       └── routes.py
│   │
│   ├── shared/
│   │   └── models.py
│   │
│   ├── uploads/
│   ├── data/
│   ├── database.py
│   ├── main.py
│   ├── requirements.txt
│   └── Dockerfile
│
├── frontend/
│
├── docker-compose.yml
├── .gitignore
└── README.md
```

## Como executar o projeto

### Pré-requisitos

- Python instalado.
- Git instalado.
- Docker Desktop (para execução com Docker).

### Executar o backend localmente

Entre na pasta do backend:

```bash
cd backend
```

Crie um ambiente virtual:

```bash
python -m venv .venv
```

Ative o ambiente virtual no Windows:

```powershell
.venv\Scripts\Activate.ps1
```

Instale as dependências:

```bash
python -m pip install -r requirements.txt
```

Execute a aplicação:

```bash
uvicorn main:app --reload
```

O backend estará disponível em:

http://localhost:8000

A documentação interativa da API estará disponível em:

http://localhost:8000/docs

### Executar com Docker

Na pasta principal do projeto, execute:

```bash
docker compose up -d --build
```

Para verificar os containers:

```bash
docker compose ps
```

Para interromper a aplicação:

```bash
docker compose down
```

O banco de dados e os arquivos enviados são armazenados em volumes locais para preservar os dados entre reinicializações dos containers.

## Endpoints da API

### Disciplinas

| Método | Endpoint | Descrição |
|---|---|---|
| GET | `/disciplinas/` | Listar disciplinas |
| POST | `/disciplinas/` | Cadastrar disciplina |
| GET | `/disciplinas/{disciplina_id}` | Consultar disciplina |
| PUT | `/disciplinas/{disciplina_id}` | Atualizar disciplina |
| DELETE | `/disciplinas/{disciplina_id}` | Excluir disciplina |

### Atividades

| Método | Endpoint | Descrição |
|---|---|---|
| GET | `/atividades/` | Listar atividades |
| POST | `/atividades/` | Cadastrar atividade |
| GET | `/atividades/{atividade_id}` | Consultar atividade |
| GET | `/atividades/disciplina/{disciplina_id}` | Listar atividades de uma disciplina |
| PUT | `/atividades/{atividade_id}` | Atualizar atividade |
| DELETE | `/atividades/{atividade_id}` | Excluir atividade |

### Materiais

| Método | Endpoint | Descrição |
|---|---|---|
| GET | `/materiais/` | Listar materiais |
| POST | `/materiais/` | Enviar material PDF |
| GET | `/materiais/{material_id}` | Consultar material |
| GET | `/materiais/{material_id}/download` | Baixar material |
| DELETE | `/materiais/{material_id}` | Excluir material |

## Relacionamento entre entidades

O sistema possui um relacionamento de um para muitos (1:N):

- Uma disciplina pode possuir várias atividades.
- Uma disciplina pode possuir vários materiais de estudo.
- Cada atividade pertence a uma disciplina.
- Cada material está associado a uma disciplina.

## Upload de arquivos

O sistema permite o envio de materiais em formato PDF associados às disciplinas.

As validações incluem:
- Extensão `.pdf`.
- Tipo MIME compatível com PDF.
- Verificação do conteúdo real do arquivo.
- Tamanho máximo de 20 MB.

## Banco de dados

O projeto utiliza SQLite com SQLModel para o mapeamento e gerenciamento das entidades.

Os registros possuem identificadores UUID e controle de datas de criação, atualização e exclusão lógica (soft delete).

## Integração frontend e backend

O backend utiliza CORS para permitir a comunicação com o frontend React durante o desenvolvimento.

As origens locais configuradas são:

- `http://localhost:5173`
- `http://127.0.0.1:5173`

## Desenvolvimento

Projeto acadêmico desenvolvido em dupla, com divisão entre desenvolvimento do backend e frontend.

## Repositório

https://github.com/sergiovitor0211/organizador-de-estudos-preparacao
