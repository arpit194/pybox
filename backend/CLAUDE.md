# PyBox — Backend

FastAPI service that receives Python code, executes it in a subprocess, and streams stdout/stderr/status events back via SSE.

---

## Stack

| Layer | Library | Purpose |
|---|---|---|
| Web framework | FastAPI | Async HTTP + WebSocket |
| ASGI server | Uvicorn + uvloop | High-performance async server |
| Validation | Pydantic v2 | Request/response schemas |
| Config | pydantic-settings | `.env` loading via `Settings` class |
| LSP | python-lsp-server | Python autocomplete/hover/diagnostics |

---

## Folder Structure

```
app/
├── main.py          # App entry point — FastAPI instance, routers, CORS middleware
├── core/            # Settings via pydantic-settings, loaded from .env
├── router/          # Thin route definitions — maps URL + method → controller
├── controller/      # HTTP layer — reads request, calls service, returns response
├── service/         # Business logic — subprocess execution, venv cache management
└── schemas/         # Pydantic request models (ExecuteRequest, InstallRequest)
```

---

## Execution Flow

```
POST /api/v1/execute
    → schemas/execute.py     (validate ExecuteRequest)
    → controller/execute.py  (wrap service generator in StreamingResponse)
    → service/runner.py      (run_code async generator)
        → _ensure_venv()     (create/reuse cached venv if packages specified)
        → asyncio subprocess (run python -c <code>)
        → queue-based drain  (multiplex stdout + stderr)
    → SSE stream             (status / stdout / stderr / done / error events)

POST /api/v1/install
    → schemas/execute.py     (validate InstallRequest)
    → controller/install.py  (wrap service generator in StreamingResponse)
    → service/runner.py      (install_packages async generator)
        → _ensure_venv()     (create/reuse cached venv)
    → SSE stream             (status / done / error events)

WS /api/v1/lsp
    → controller/lsp.py      (bridge WebSocket ↔ pylsp subprocess)
```

---

## SSE Event Types

All events are newline-delimited JSON on `text/event-stream`:

| Event | Fields | When |
|-------|--------|------|
| `status` | `msg` | Progress feedback during venv setup / execution |
| `stdout` | `text` | Line from script stdout |
| `stderr` | `text` | Line from script stderr |
| `done` | `exit_code`, `duration_ms`, `python_path?` | Script finished (execute) |
| `done` | `python_path` | Install finished |
| `error` | `msg` | Timeout, install failure, process error |

---

## Venv Cache

- Location: `VENV_CACHE_DIR` (default: `backend/.venv-cache/`, gitignored)
- Key: `sha256(sorted normalised package list)[:12]`
- Venvs persist across restarts — delete `.venv-cache/` to clear
- After install, `python_path` is returned so the frontend can update pylsp's jedi environment

---

## Running Locally

```bash
cd backend
python -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```

Or use the VS Code launch config: **Backend (uvicorn)** (F5).

---

## Environment Variables

See `.env.example`. Copy to `.env` before running.

| Var | Default | Purpose |
|-----|---------|---------|
| `EXECUTION_TIMEOUT_SECONDS` | 10 | Max wall-clock time per run |
| `PACKAGE_INSTALL_TIMEOUT_SECONDS` | 120 | Max time for pip install |
| `EXECUTION_MEMORY_LIMIT_MB` | 256 | Soft memory limit via RLIMIT_AS |
| `VENV_CACHE_DIR` | `.venv-cache` | Where cached package venvs are stored |
| `CORS_ORIGINS` | localhost:5173 | Allowed frontend origins |

---

## POC Security Notes

- User code runs as the server process user — **no real isolation**
- Memory limit is soft (RLIMIT_AS) — no cgroups
- No network restriction on subprocesses
- Do not expose publicly without adding Docker/gVisor sandboxing and auth
