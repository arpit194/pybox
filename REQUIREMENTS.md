# PyBox — POC Requirements

## 1. Project Overview

PyBox is a browser-based Python sandbox where users write and execute Python scripts in a Monaco editor (the same editor powering VS Code), see live output streamed in real time, and get intelligent autocomplete powered by a Python language server.

### POC Goals

- Working end-to-end: write Python → click Run → see output
- Package support: specify pip packages, get them installed before execution
- Live feedback during execution via streaming (status messages + output lines)
- Python autocomplete, hover, and diagnostics via pylsp
- Simple local setup — no Docker, no external services, no database

### Explicitly Out of Scope for POC

- User accounts / authentication
- Execution history or saved snippets (no persistence)
- Multi-file / virtual file system
- Real process isolation (no Docker, no gVisor, no containers)
- Cancel mid-run
- Output streaming cancellation / AbortController on SSE
- Deployment / production hardening
- Multi-user support

---

## 2. Architecture

```
Browser
  ├── HTTP POST /api/v1/execute  →  SSE stream back
  └── WebSocket /api/v1/lsp     ↔  pylsp subprocess
```

- **Frontend ↔ Backend:** HTTP + Server-Sent Events (SSE) for execution, WebSocket for LSP
- **Backend:** FastAPI (Python), runs locally
- **Execution:** `asyncio.create_subprocess_exec` — code runs in a subprocess as the server user
- **Package isolation:** Per-package-set venv cached on filesystem, reused across runs
- **LSP:** pylsp subprocess bridged over WebSocket (existing implementation, unchanged)
- **Database:** None — fully stateless
- **Docker:** Not used

---

## 3. Backend

### 3.1 Runtime & Framework

| Item | Choice |
|------|--------|
| Language | Python 3.12+ |
| Framework | FastAPI |
| ASGI server | Uvicorn + uvloop |
| Validation | Pydantic v2 |
| Config | pydantic-settings (`.env` file) |

### 3.2 Endpoints

| Method | Path | Description |
|--------|------|-------------|
| GET | `/health` | Health check — returns `{"status":"ok"}` |
| POST | `/api/v1/execute` | Execute Python code, returns SSE stream |
| WS | `/api/v1/lsp` | LSP WebSocket bridge to pylsp subprocess |

### 3.3 Execute Endpoint

**Request**
```json
POST /api/v1/execute
Content-Type: application/json

{
  "code": "print('hello')",
  "packages": ["numpy", "requests"]   // optional
}
```

**Response:** `text/event-stream` (SSE)

Each event is a newline-delimited JSON object prefixed with `data: `:

```
data: {"type":"status","msg":"Checking venv cache…"}

data: {"type":"status","msg":"Installing packages…"}

data: {"type":"status","msg":"Running…"}

data: {"type":"stdout","text":"hello\n"}

data: {"type":"stderr","text":"some warning\n"}

data: {"type":"done","exit_code":0,"duration_ms":420}
```

On failure:
```
data: {"type":"error","msg":"Timeout exceeded (10s)"}
```

**Event types:**

| Type | Fields | When |
|------|--------|------|
| `status` | `msg: string` | Progress feedback — venv check, install, run |
| `stdout` | `text: string` | A line from the script's stdout |
| `stderr` | `text: string` | A line from the script's stderr |
| `done` | `exit_code: int`, `duration_ms: int` | Script finished (terminal event) |
| `error` | `msg: string` | Execution failed — timeout, crash, install failure (terminal event) |

### 3.4 Execution Flow

**No packages:**
1. Yield `status: "Running…"`
2. Spawn `python -c <code>` via `asyncio.create_subprocess_exec`
3. Stream stdout/stderr lines as they arrive → yield `stdout`/`stderr` events
4. On completion → yield `done` with exit code + duration
5. On timeout → kill process, yield `error`

**With packages:**
1. Yield `status: "Checking venv cache…"`
2. Hash sorted, normalised package list → `sha256[:12]` → venv key
3. If venv does not exist in cache dir:
   - Yield `status: "Creating environment…"`
   - Run `python -m venv <cache_dir>/<key>` (subprocess)
   - Yield `status: "Installing packages…"`
   - Run `<venv>/bin/pip install <packages>` (subprocess, 120s timeout)
   - On pip failure → yield `error`, abort
4. Yield `status: "Running…"`
5. Spawn `<venv>/bin/python -c <code>`, stream output, yield `done` or `error`

### 3.5 Venv Cache

- Cache directory: `~/.pybox/venvs/` (configurable via `VENV_CACHE_DIR` env var)
- Created on first use
- Venv key: `sha256(sorted(normalised_package_list))[:12]`
- Package normalisation: lowercase, strip whitespace
- Venvs persist across server restarts — no TTL, no LRU for POC
- To clear: delete `~/.pybox/venvs/` manually

### 3.6 Timeouts & Limits

| Setting | Default | Env var |
|---------|---------|---------|
| Code execution timeout | 10s | `EXECUTION_TIMEOUT_SECONDS` |
| Package install timeout | 120s | `PACKAGE_INSTALL_TIMEOUT_SECONDS` |
| Memory limit (RLIMIT_AS) | 256 MB | `EXECUTION_MEMORY_LIMIT_MB` |

Memory limit applied via Python's `resource` module in a `preexec_fn` — soft limit only (no cgroups).

### 3.7 Package Name Validation

Packages validated against regex before any execution:
```
^[a-zA-Z0-9][a-zA-Z0-9._-]*(\[[\w,]+\])?([><=!~]{1,2}[a-zA-Z0-9.*+]+)?$
```

Allows: `numpy`, `numpy==1.24.0`, `scikit-learn`, `requests[security]`  
Blocks: shell metacharacters, `git+` URLs, local paths

### 3.8 LSP Bridge (unchanged)

- WebSocket at `/api/v1/lsp`
- Spawns `pylsp` subprocess on connection
- Bidirectional message forwarding with Content-Length framing
- Subprocess killed on disconnect

### 3.9 CORS

Allowed origins (dev): `http://localhost:5173`, `http://localhost:3000`

---

## 4. Frontend

### 4.1 Stack

| Item | Version |
|------|---------|
| React | 19 (with React Compiler) |
| TanStack Router | v1 (file-based, code-split) |
| Tailwind CSS | v4 |
| ThemeForge | @arpit194/themeforge ^0.2.0 |
| Monaco Editor | @monaco-editor/react ^4.7.0 |
| Phosphor Icons | @phosphor-icons/react ^2.1.10 |
| Build tool | Vite 8 |
| Language | TypeScript (strict) |

### 4.2 Routes

```
/ — Home (editor + output)
```

Single route for POC. No navigation, no sidebar.

### 4.3 Layout

```
┌─────────────────────────────────────────┐
│  PyBox                        [Run ▶]   │
├─────────────────────────────────────────┤
│                                         │
│         Monaco Editor                   │
│         (Python, vs-dark theme)         │
│                                         │
├─────────────────────────────────────────┤
│  Packages: [numpy ×] [requests ×] [+]  │
├─────────────────────────────────────────┤
│  Output                                 │
│  > Installing packages…                 │
│  > Running…                             │
│  Hello world                            │
│  ─────────────────────────              │
│  Exit: 0 | Duration: 420ms             │
└─────────────────────────────────────────┘
```

### 4.4 Components

| Component | Responsibility |
|-----------|---------------|
| `HomeRouteComponent` | Layout, state, SSE consumption |
| `EditorPane` | Monaco editor + LSP client wiring |
| `OutputPanel` | Displays status messages, stdout/stderr, exit info |
| `RunButton` | Triggers execution, shows spinner while running |
| `PackageInput` | Tag input for pip packages (comma/Enter to add) |
| `PylspClient` | WebSocket LSP client (unchanged) |

### 4.5 SSE Consumption

Replace current `fetch` + `await response.json()` with:

```typescript
const response = await fetch('/api/v1/execute', { method: 'POST', body: ... })
const reader = response.body.getReader()
// decode chunks, split on newlines, parse `data: {...}` lines
// dispatch by event.type → update OutputPanel state
```

Event handling:
- `status` → show in output panel as dim status line
- `stdout` → append to output lines (default color)
- `stderr` → append to output lines (stderr color)  
- `done` → show exit code + duration, clear running state
- `error` → show error message, clear running state

### 4.6 Editor

- Language: Python
- Theme: `vs-dark`
- Font: `'Fira Code', 'JetBrains Mono', monospace`
- LSP: completions, hover, diagnostics via `PylspClient` WebSocket
- Keyboard shortcut: `Cmd/Ctrl+Enter` triggers Run

### 4.7 Theming

ThemeForge semantic tokens (dark mode, system-aware):

| Token | Usage |
|-------|-------|
| `bg-editor` | Monaco editor background |
| `bg-panel` | Output panel background |
| `text-stdout` | stdout output lines |
| `text-stderr` | stderr output lines |
| `text-muted` | Status messages ("Running…") |
| `text-accent` | Exit code / duration line |
| `bg-action` | Run button |

---

## 5. Local Development Setup

### Prerequisites

- Python 3.12+
- Node.js 20+
- `pylsp` available (installed via `requirements.txt`)

### Backend

```bash
cd backend
python -m venv .venv
source .venv/bin/activate       # Windows: .venv\Scripts\activate
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```

### Frontend

```bash
cd frontend
npm install
npm run dev                      # Vite dev server on http://localhost:5173
```

### Environment Variables (backend `.env`)

```env
APP_ENV=development
CORS_ORIGINS=["http://localhost:5173"]
EXECUTION_TIMEOUT_SECONDS=10
PACKAGE_INSTALL_TIMEOUT_SECONDS=120
EXECUTION_MEMORY_LIMIT_MB=256
VENV_CACHE_DIR=~/.pybox/venvs
```

---

## 6. POC Limitations

These are known, accepted limitations for the POC stage:

| Limitation | Notes |
|------------|-------|
| No process isolation | Code runs as the server's OS user — unsafe for untrusted code |
| No hard resource limits | Memory cap via `RLIMIT_AS` is soft (no cgroups) |
| Single user only | Shared venv cache, no session separation |
| No persistence | Execution history, snippets lost on page refresh |
| No file system | Single script only — no multi-file, no data files |
| No cancel | Cannot abort a running script mid-execution |
| Venv cache unbounded | No TTL or LRU — grows until manually cleared |
| Network unrestricted | Subprocess inherits server network access |

---

## 7. Future Phases

| Phase | Description |
|-------|-------------|
| Phase 2 | SQLite DB — execution history, saved/named snippets |
| Phase 3 | Cancel mid-run, AbortController on SSE |
| Phase 4 | Real isolation: Docker containers or gVisor sandbox |
| Phase 5 | Virtual file system — multi-file, `requirements.txt`, data files |
| Phase 6 | Persistent sessions, user accounts, cloud deployment |
