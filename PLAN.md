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
- [x] Run button — POSTs code to backend, displays stdout/stderr output
- [x] Keyboard shortcut (⌘↵ / Ctrl↵) to run
- [x] Polished dark UI (Plus Jakarta Sans, Phosphor icons, indigo accent)
- [x] Typesafe fetch wrapper (`http.ts`) replacing axios

---

## Phase 1.5 — Language Server ✅

**Goal:** Real Python intelligence in the editor (completions, hover docs, diagnostics).

### Backend ✅

- [x] `GET /api/v1/lsp` WebSocket endpoint — spawns `pylsp` subprocess per connection
- [x] Proxy: strips/adds Content-Length LSP framing between WebSocket and pylsp stdin/stdout
- [x] Process is killed cleanly when WebSocket closes

### Frontend ✅

- [x] `PylspClient.ts` — thin LSP-over-WebSocket client (no external LSP packages)
- [x] Completions: triggered on `.`, `(`, space — results fed into Monaco's completion provider
- [x] Hover: symbol docs shown inline
- [x] Diagnostics: syntax errors and undefined names as red/yellow squiggles

### Known limitations

- One `pylsp` process per connection (~80–150 MB each) — no connection cap enforced yet
- pylsp only analyses stdlib; installed packages not visible to it until Phase 2 adds a shared analysis venv

---

## Phase 2 — Package Support (next)

**Goal:** Let users `import numpy`, `pandas`, etc. — install pip packages before execution.

### Decisions to make

- **Venv per run vs. pre-baked layers**: per-run venv is simpler but adds latency (~5–30 s for large packages); pre-baked Docker layers are fast but require a build step per package set
- **Package allowlist**: run any package vs. block known-dangerous ones (e.g. packages that try network access despite `network_mode=none`)
- **LSP awareness**: after install, point pylsp at the venv so completions work for installed packages

### Backend tasks

- [ ] Extend `ExecuteRequest` schema with `packages: list[str]`
- [ ] Runner: before executing code, `pip install` packages into a temp venv inside the container
- [ ] Stream install output separately (or suppress and only surface errors)
- [ ] Basic package name sanitisation (no shell metacharacters)

### Frontend tasks

- [ ] Package tag input UI — comma/enter-separated, shown above or below the editor
- [ ] Pass `packages` array alongside `code` in the execute request
- [ ] Show install status/errors distinctly from script output

---

## Phase 3 — Virtual File System

**Goal:** Multi-file projects inside the sandbox.

- [ ] Virtual file system in the editor: create multiple `.py` files, `requirements.txt`, data files
- [ ] File explorer sidebar
- [ ] Configurable execution entry point (e.g., `main.py`)
- [ ] Backend: accept a virtual file tree, materialise it on disk, run the entry point
