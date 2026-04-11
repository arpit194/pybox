# PyBox — Python Code Sandbox

A browser-based Python sandbox where users write and execute Python scripts in a Monaco editor, with live streaming output and pylsp-powered autocomplete.

---

## Repository Structure

```
pybox/
├── CLAUDE.md          # This file
├── REQUIREMENTS.md    # POC requirements and decisions
├── DEPLOYMENT.md      # Deployment checklist and considerations
├── backend/           # FastAPI execution server
│   ├── CLAUDE.md      # Backend-specific guidance
│   ├── app/
│   │   ├── main.py
│   │   ├── core/      # Settings (pydantic-settings)
│   │   ├── router/    # URL → controller mappings
│   │   ├── controller/# HTTP layer
│   │   ├── service/   # Business logic (runner, venv cache)
│   │   └── schemas/   # Pydantic request models
│   ├── .env           # Local config (gitignored)
│   ├── .env.example   # Config template
│   └── requirements.txt
└── frontend/          # React + Monaco editor UI
    ├── CLAUDE.md      # Frontend-specific guidance
    └── src/
        ├── api/       # SSE client + types
        ├── components/
        │   ├── Home/  # Editor, output, packages, LSP client
        │   └── Root/  # App shell
        └── routes/    # TanStack Router file-based routes
```

---

## What's Built (POC)

| Feature | Status |
|---------|--------|
| Python execution via subprocess | ✅ |
| Live SSE streaming (status / stdout / stderr) | ✅ |
| Package support with cached venvs | ✅ |
| Install button (separate from run) | ✅ |
| pylsp autocomplete + hover + diagnostics | ✅ |
| Autocomplete for installed packages | ✅ (via jedi environment update) |
| Execution timeout enforcement | ✅ |

---

## Current Architecture

```
Browser
  ├── POST /api/v1/execute  →  SSE stream (status/stdout/stderr/done/error)
  ├── POST /api/v1/install  →  SSE stream (status/done/error)
  └── WS   /api/v1/lsp      ↔  pylsp subprocess (LSP bridge)
```

- **Execution:** `asyncio.create_subprocess_exec` — code runs as server user (POC only)
- **Package isolation:** venvs cached at `backend/.venv-cache/<sha256[:12]>/`, keyed by sorted package list
- **LSP:** pylsp subprocess per WebSocket connection, jedi environment updated after install
- **No database** — fully stateless POC

---

## Running Locally

**Backend:**
```bash
cd backend
python -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```
Or use VS Code: **Run & Debug → Backend (uvicorn)** (F5)

**Frontend:**
```bash
cd frontend
npm install
npm run dev   # http://localhost:5173
```

---

## POC Limitations

- Code runs as the server's OS user — **no real isolation**
- No auth, no rate limiting
- Venv cache unbounded (no TTL/LRU)
- No persistence — state lost on refresh
- Single script only — no multi-file support

See `DEPLOYMENT.md` for what needs to change before any public deployment.

---

## Development Guidelines

- Backend and frontend communicate only via HTTP/SSE/WebSocket — keep them decoupled.
- Never trust user input — always validate packages, enforce timeouts.
- SSE is the output transport — don't add batch JSON responses to the execute/install endpoints.
- Use semantic ThemeForge tokens in all frontend components — never raw Tailwind colour shades.
- See `backend/CLAUDE.md` and `frontend/CLAUDE.md` for layer-specific guidance.
