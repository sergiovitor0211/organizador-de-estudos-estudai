# Estudai — Organizador de Estudos

API REST e aplicação web para gerenciamento de **disciplinas**, **atividades acadêmicas** e **materiais de estudo**, desenvolvida com [FastAPI](https://fastapi.tiangolo.com/), [SQLModel](https://sqlmodel.tiangolo.com/) e [React](https://react.dev/).

O projeto tem como objetivo auxiliar na organização da rotina acadêmica, permitindo o gerenciamento de disciplinas e atividades, o armazenamento de materiais em PDF e o acompanhamento do andamento das tarefas por meio de gráficos.

---

## Como executar

### Pré-requisitos

Para executar o projeto utilizando Docker:

- [Git](https://git-scm.com/downloads)
- [Docker Desktop](https://www.docker.com/products/docker-desktop/), com Docker Compose

Para executar em ambiente de desenvolvimento, sem Docker:

- [Python](https://www.python.org/downloads/) **3.15** (versão utilizada no projeto)
- [Node.js](https://nodejs.org/) e npm

### Obtendo o projeto

Clone o repositório e acesse a pasta:

```bash
git clone https://github.com/sergiovitor0211/organizador-de-estudos-estudai.git

cd organizador-de-estudos-estudai
```

### Opção 1: usando Docker Compose (recomendado)

Com o Docker Desktop aberto e em execução, execute na raiz do projeto:

```bash
# Constrói as imagens e inicia os serviços
docker compose up -d --build
```

Para verificar se os containers estão em execução:

```bash
docker compose ps
```

Para visualizar os registros dos serviços:

```bash
docker compose logs -f
```

### Opção 2: execução local com Python e npm

**Backend**

```bash
# Acessa a pasta do backend
cd backend

# Cria o ambiente virtual
py -3.15 -m venv .venv

# Ativa o ambiente virtual (Windows PowerShell)
.\.venv\Scripts\Activate.ps1

# Instala as dependências
py -m pip install -r requirements.txt

# Inicia a API em modo de desenvolvimento
py -m uvicorn main:app --reload
```

**Frontend**

Abra outro terminal, a partir da raiz do projeto:

```bash
# Acessa a pasta do frontend
cd frontend

# Instala as dependências
npm install

# Inicia o servidor de desenvolvimento
npm run dev
```

No Windows PowerShell, caso a execução do npm seja bloqueada pela política de execução de scripts, utilize `npm.cmd` no lugar de `npm`.

### Acessando a aplicação

Com os serviços em execução, acesse:

| Recurso | URL |
|---|---|
| Aplicação web | http://localhost:5173 |
| API | http://127.0.0.1:8000 |
| Documentação interativa (Swagger) | http://127.0.0.1:8000/docs |
| Documentação alternativa (ReDoc) | http://127.0.0.1:8000/redoc |

### Encerrando os serviços

Para interromper os containers:

```bash
docker compose down
```

Para iniciar novamente sem reconstruir as imagens:

```bash
docker compose up -d
```

Caso ocorram alterações no código-fonte e seja necessário reconstruir as imagens:

```bash
docker compose up -d --build
```

### Banco de dados e arquivos enviados

A aplicação utiliza SQLite para persistência dos dados. Na execução com Docker Compose, o banco de dados é armazenado em `backend/data/`, enquanto os arquivos PDF enviados são armazenados em `backend/uploads/`.

Esses diretórios são persistidos por meio de volumes configurados no `docker-compose.yml` e não são versionados pelo Git.

> **Atenção:** ao clonar o repositório em outro computador, o código-fonte será obtido, mas os registros cadastrados e os arquivos enviados anteriormente não serão transferidos automaticamente.
>
> Para manter os dados de uma instalação anterior, é necessário copiar também o banco de dados SQLite e os arquivos PDF correspondentes, preservando seus nomes e diretórios.
>
> Na primeira execução, caso não exista um banco de dados, a aplicação realiza sua inicialização e cria as tabelas necessárias.

Na execução local, os caminhos de armazenamento seguem a configuração definida no backend.

---

## Estrutura do projeto

```text
organizador-de-estudos-estudai/
├── backend/
│   ├── modules/
│   │   ├── disciplinas/
│   │   │   ├── models.py       # Modelo da tabela de disciplinas
│   │   │   ├── schemas.py      # Validação dos dados
│   │   │   ├── service.py      # Regras de negócio
│   │   │   ├── routes.py       # Endpoints HTTP
│   │   │   └── __init__.py
│   │   │
│   │   ├── atividades/
│   │   │   ├── models.py       # Modelo da tabela de atividades
│   │   │   ├── schemas.py      # Validação dos dados
│   │   │   ├── service.py      # Regras de negócio
│   │   │   ├── routes.py       # Endpoints HTTP
│   │   │   └── __init__.py
│   │   │
│   │   └── materiais/
│   │       ├── models.py       # Modelo da tabela de materiais
│   │       ├── schemas.py      # Validação dos dados
│   │       ├── service.py      # Gerenciamento dos arquivos
│   │       ├── routes.py       # Endpoints HTTP
│   │       └── __init__.py
│   │
│   ├── shared/
│   │   ├── models.py           # Modelo base compartilhado
│   │   └── __init__.py
│   │
│   ├── database.py             # Conexão com o SQLite
│   ├── main.py                 # Ponto de entrada da API
│   ├── requirements.txt        # Dependências Python
│   ├── Dockerfile              # Configuração do container backend
│   └── .dockerignore
│
├── frontend/
│   ├── src/
│   │   ├── assets/             # Recursos estáticos
│   │   ├── api.js              # Comunicação com a API
│   │   ├── App.jsx             # Componente principal
│   │   ├── App.css             # Estilos da aplicação
│   │   ├── index.css           # Estilos globais
│   │   └── main.jsx            # Ponto de entrada do React
│   │
│   ├── public/                 # Arquivos públicos
│   ├── index.html              # Documento HTML principal
│   ├── package.json            # Dependências e scripts
│   ├── package-lock.json
│   ├── vite.config.js          # Configuração do Vite
│   ├── Dockerfile              # Configuração do container frontend
│   └── nginx.conf              # Configuração do Nginx
│
├── docker-compose.yml          # Orquestração dos serviços
├── .gitignore                  # Arquivos ignorados pelo Git
└── README.md                   # Documentação do projeto
```

O backend segue a separação em camadas **models → schemas → service → routes**, isolando a definição das entidades, a validação dos dados, as regras de negócio e os endpoints HTTP.

O frontend utiliza React para construir a interface e realiza as requisições à API por meio do arquivo `api.js`.

A infraestrutura utiliza Docker Compose para executar os serviços do backend e frontend de maneira integrada.

---

## Modelagem dos dados

O sistema possui três entidades principais:

- **Disciplina:** armazena informações sobre as disciplinas acadêmicas.
- **Atividade:** representa tarefas e compromissos relacionados às disciplinas.
- **Material:** registra os arquivos PDF associados às disciplinas.

### Relacionamento entre entidades

O relacionamento entre disciplinas e atividades é do tipo **um para muitos (1:N)**:

- Uma disciplina pode possuir várias atividades.
- Cada atividade está associada a uma única disciplina.

Os materiais também possuem associação com as disciplinas, permitindo organizar os documentos de acordo com cada componente curricular.

---

## Endpoints

### Disciplinas (`/disciplinas`)

| Método | Rota | Descrição |
|---|---|---|
| `POST` | `/disciplinas/` | Cadastra uma disciplina |
| `GET` | `/disciplinas/` | Lista as disciplinas |
| `GET` | `/disciplinas/{disciplina_id}` | Busca uma disciplina pelo ID |
| `PUT` | `/disciplinas/{disciplina_id}` | Atualiza uma disciplina |
| `DELETE` | `/disciplinas/{disciplina_id}` | Exclui uma disciplina |

### Atividades (`/atividades`)

| Método | Rota | Descrição |
|---|---|---|
| `POST` | `/atividades/` | Cadastra uma atividade |
| `GET` | `/atividades/` | Lista as atividades |
| `GET` | `/atividades/{atividade_id}` | Busca uma atividade pelo ID |
| `GET` | `/atividades/disciplina/{disciplina_id}` | Lista atividades de uma disciplina |
| `PUT` | `/atividades/{atividade_id}` | Atualiza uma atividade |
| `DELETE` | `/atividades/{atividade_id}` | Exclui uma atividade |

Uma atividade deve estar associada a uma disciplina existente por meio do campo `disciplina_id`.

### Materiais (`/materiais`)

| Método | Rota | Descrição |
|---|---|---|
| `POST` | `/materiais/` | Envia um material em PDF |
| `GET` | `/materiais/` | Lista os materiais |
| `GET` | `/materiais/{material_id}` | Busca um material pelo ID |
| `GET` | `/materiais/{material_id}/download` | Realiza o download do material |
| `DELETE` | `/materiais/{material_id}` | Exclui um material |

### Gerenciamento de arquivos PDF

- Formato aceito: **PDF**.
- Tamanho máximo permitido: **20 MB**.
- O sistema verifica a extensão, o tipo informado e a assinatura interna do arquivo.
- Os arquivos são armazenados em `backend/uploads/` com nomes únicos gerados por UUID.
- Cada material é associado a uma disciplina por meio do campo `disciplina_id`.
- O download é disponibilizado pela API por meio de uma resposta do tipo `FileResponse`.

### Visualização gráfica

A aplicação apresenta um gráfico de barras empilhadas que representa a quantidade de atividades concluídas e pendentes por disciplina.

Os dados são obtidos dos registros cadastrados no sistema e atualizados conforme as alterações realizadas nas atividades.

---

## Conceitos abordados

- Desenvolvimento de APIs REST com FastAPI
- Modelagem de dados e ORM com SQLModel
- Persistência de dados com SQLite
- Validação de dados com Pydantic
- Separação de responsabilidades em camadas
- Operações CRUD (Create, Read, Update e Delete)
- Relacionamentos entre tabelas (um para muitos)
- Utilização de chaves estrangeiras
- Exclusão lógica (*soft delete*)
- Tratamento de erros e respostas HTTP
- Envio e download de arquivos com `UploadFile` e `FileResponse`
- Processamento de requisições `multipart/form-data`
- Integração entre React e API REST
- Construção de interfaces com React e Vite
- Visualização de dados por meio de gráficos
- Containerização com Docker
- Orquestração de serviços com Docker Compose
- Persistência de dados por meio de volumes

---

## Repositório

O código-fonte do projeto está disponível em:

https://github.com/sergiovitor0211/organizador-de-estudos-estudai
