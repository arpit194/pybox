# PyBox — Python Code Sandbox

A browser-based Python sandbox where users can write and execute Python scripts with a rich editor experience, similar to CodeSandbox but focused on Python.

---

## Project Overview

PyBox lets users write Python code in the browser with a Monaco editor (the same editor powering VS Code), run it on the backend, and see live output — stdout, stderr, and logs — returned in real time.

### Planned Scope

**Phase 1 — Core execution (current focus)**
- Backend: accepts a Python script, runs it in an isolated environment, and returns stdout / stderr / exit code.
- Frontend: Monaco editor with Python syntax highlighting and basic autocomplete (Pylsp / Monaco language client). A "Run" button sends the code to the backend and displays the output.

**Phase 2 — Package support**
- Let users specify pip packages to install before execution (per-run or per-session).
- Backend manages ephemeral virtual environments or containerised sandboxes per session.

**Phase 3 — File system**
- Virtual file system in the editor: users can create multiple `.py` files, a `requirements.txt`, data files, etc.
- Execution entry point is configurable (e.g., `main.py`).

---

## Repository Structure

```
pybox/
├── CLAUDE.md          # This file
├── backend/           # Python execution server
│   └── ...
└── frontend/          # Monaco-based editor UI
    └── ...
```

---

## Backend

**Language / Runtime:** Python (FastAPI recommended for async streaming support)

**Responsibilities:**
- `POST /execute` — receive a script string, run it, return `{ stdout, stderr, exit_code, duration_ms }`.
- Sandboxing: run user code in a subprocess (or Docker container) with resource limits (CPU, memory, wall-clock timeout).
- (Phase 2) `POST /execute` extended with a `packages: string[]` field — install packages into a throw-away venv before execution.
- (Phase 3) Accept a virtual file tree, materialise it on disk, run the entry point.

**Key constraints:**
- Never run user code in the same process as the server.
- Enforce a wall-clock timeout (default 10 s) and memory cap.
- Stream output lines over SSE or WebSocket for a live feel (Phase 1.5).

---

## Frontend

**Stack:** React + TypeScript, Monaco Editor (`@monaco-editor/react`), Tailwind CSS.

**Responsibilities:**
- Monaco editor configured for Python (language = `"python"`).
- Python autocomplete via Monaco's built-in tokenisation + optionally wiring up Pyright/Pylsp via a language server proxy.
- "Run" button — POST code to backend, display output in a terminal-style panel below the editor.
- (Phase 2) Package input — a small text field / tag input where users list pip packages.
- (Phase 3) File explorer sidebar for the virtual file system.

---

## Development Guidelines

- Keep backend and frontend completely decoupled; they communicate only via HTTP (or WebSocket).
- The backend must never trust user input — always sanitise, timeout, and resource-limit execution.
- Prefer streaming output over waiting for the full script to finish.
- Autocomplete quality matters: invest in a proper language server integration rather than simple keyword lists.
