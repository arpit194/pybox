# PyBox — Development Plan

## Phase 1 — Core Execution ✅

**Goal:** A working Python sandbox: write code, run it, see output.

### Backend ✅
- [x] `POST /api/v1/execute` — accepts `{ code }`, returns `{ stdout, stderr, exit_code, duration_ms }`
- [x] Run user code in an isolated Docker container (never in the server process)
- [x] Non-root sandbox user, read-only filesystem, no network access
- [x] Wall-clock timeout (10 s) and memory cap (128 MB)
- [x] CPU quota (50% of one core)

### Frontend ✅
- [x] Monaco editor with Python syntax highlighting
- [x] Basic autocomplete via Monaco's built-in tokenisation
- [x] Run button — POSTs code to backend, displays stdout/stderr output
- [x] Keyboard shortcut (⌘↵ / Ctrl↵) to run
- [x] Polished dark UI (Plus Jakarta Sans, Phosphor icons, indigo accent)

### Phase 1.5 ✅
- [x] Stream output lines over SSE as they arrive (`POST /execute/stream`)
- [x] Frontend consumes SSE via Fetch + ReadableStream, appends lines live
- [x] Output panel auto-scrolls as new lines arrive
- [x] `PYTHONUNBUFFERED=1` + `python -u` so output isn't held in Python's buffer

---

## Phase 2 — Package Support

**Goal:** Let users install pip packages before execution.

- [ ] Extend `POST /execute` request with `packages: string[]`
- [ ] Backend: install packages into a throw-away venv (or Docker layer) before running
- [ ] Frontend: package input — tag input where users list pip packages
- [ ] Show install progress / errors separately from script output

---

## Phase 3 — Virtual File System

**Goal:** Multi-file projects inside the sandbox.

- [ ] Virtual file system in the editor: create multiple `.py` files, `requirements.txt`, data files, etc.
- [ ] File explorer sidebar
- [ ] Configurable execution entry point (e.g., `main.py`)
- [ ] Backend: accept a virtual file tree, materialise it on disk, run the entry point
