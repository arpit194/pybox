# PyBox — Backend

FastAPI service that receives Python code, executes it in an ephemeral Docker container, and returns stdout, stderr, exit code, and duration.

---

## Stack

| Layer | Library | Purpose |
|---|---|---|
| Web framework | FastAPI | Async HTTP, automatic Swagger UI at `/docs` |
| ASGI server | Uvicorn + uvloop | High-performance async server |
| Validation | Pydantic v2 | Request/response schemas, settings |
| Config | pydantic-settings | `.env` loading via `Settings` class |
| Container SDK | docker-py | Spawn/manage ephemeral sandbox containers |
| Database ORM | SQLAlchemy (Phase 2) | ORM for saved scripts, sessions, users |
| Migrations | Alembic (Phase 2) | Schema migrations |
| DB | PostgreSQL | Persistent storage (Phase 2) |
| Cache / queuing | Redis (Phase 2) | Rate limiting, job queuing |

---

## Folder Structure

```
app/
├── main.py          # App entry point — creates FastAPI instance, mounts routers, adds middleware
├── core/            # App-wide config (Settings via pydantic-settings, loaded from .env)
├── router/          # Thin route definitions — maps URL + HTTP method → controller function
├── controller/      # Handles HTTP layer — reads request, calls service, raises HTTPException
├── service/         # Business logic — orchestrates Docker SDK calls, no HTTP knowledge
├── dto/             # Internal data shapes — used between service ↔ controller layers
├── schemas/         # Pydantic request/response models — used on routes for validation + Swagger
├── dao/             # DB queries via SQLAlchemy (Phase 2)
├── database/        # SQLAlchemy engine + session factory, Alembic config (Phase 2)
├── models/          # SQLAlchemy ORM table definitions (Phase 2)
├── sandbox/         # Dockerfile for the user code execution image
└── helpers/         # Pure utility functions (string formatting, parsing, etc.)
```

### Schema vs DTO distinction

- **schemas/** — Pydantic models attached to routes. Used for request body validation and appear in Swagger docs. E.g. `ExecuteRequest`, `ExecuteResponse`.
- **dto/** — Internal dataclasses that decouple service output from the API response shape. E.g. `ExecutionResultDTO` is produced by the runner and then mapped to `ExecuteResponse` in the controller.

---

## Execution Flow

```
POST /api/v1/execute
    → schemas/execute.py     (validate ExecuteRequest)
    → controller/execute.py  (call service, handle errors → HTTPException)
    → service/runner.py      (spawn Docker container via docker-py)
        → docker SDK         (run sandbox image, capture logs, enforce timeout)
    → dto/execute.py         (ExecutionResultDTO)
    → controller             (map DTO → ExecuteResponse schema)
    → HTTP 200 JSON
```

---

## Docker Architecture

Two separate Docker images:

1. **API server image** (`backend/Dockerfile`) — runs the FastAPI app. Mounts the Docker socket so it can spawn sibling containers.
2. **Sandbox image** (`app/sandbox/Dockerfile`) — minimal Python image, runs as non-root `sandbox` user. Spawned per execution request, killed and removed immediately after.

### Key sandbox constraints (enforced in `service/runner.py`)
- `network_mode=none` — no internet access inside user containers
- `mem_limit=128m` — hard memory cap
- `cpu_quota=50000` — 50% of one CPU core
- `read_only=True` — no writes to container filesystem
- Wall-clock timeout enforced by `container.wait(timeout=N)`

### Docker socket mount (in docker-compose.yml)
```yaml
volumes:
  - /var/run/docker.sock:/var/run/docker.sock
```
This lets the API container spawn sibling containers on the host Docker daemon ("Docker-outside-of-Docker"). This is intentional — it avoids Docker-in-Docker complexity.

---

## Running Locally

```bash
# 1. Build the sandbox image first
docker build -t pybox-sandbox:latest ./app/sandbox/

# 2. Start all services
docker compose up --build

# API available at http://localhost:8000
# Swagger UI at  http://localhost:8000/docs
```

---

## Environment Variables

See `.env.example`. Copy to `.env` before running.

Key vars:
- `EXECUTION_TIMEOUT_SECONDS` — max wall-clock time per run (default 10)
- `EXECUTION_MEMORY_LIMIT_MB` — container memory cap (default 128)
- `SANDBOX_IMAGE` — Docker image name for user containers (must be pre-built)
- `DOCKER_NETWORK` — network mode for user containers (default `none`)

---

## Phase 2 Notes (Package Installation)

When a user specifies `packages: ["numpy", "pandas"]` in the request:
- The runner will create an ephemeral venv inside the container before executing.
- Or: pre-build per-session images with packages baked in (heavier but faster repeated runs).
- DAO + DB layer will track installed packages per session to avoid redundant installs.

---

## Security Rules

- User code **always** runs in a subprocess inside an isolated container — never in the API process.
- Never trust `code` or `packages` fields — they are untrusted user input.
- Packages must be validated against an allowlist or sanitised before passing to pip (Phase 2).
- The sandbox container has no network, limited CPU/memory, and a read-only filesystem.
