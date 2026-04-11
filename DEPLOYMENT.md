# PyBox — Deployment Considerations

This document captures what needs to be addressed before deploying PyBox beyond a local POC.

---

## Critical (must fix before any public exposure)

### 1. Real execution isolation
**Current:** code runs as the server's OS user via subprocess — no sandbox.  
**Risk:** arbitrary code execution, filesystem access, network access, privilege escalation.  
**Fix:** wrap execution in Docker containers (restore original approach) or use gVisor/Firecracker for stronger isolation. Enforce:
- `network_mode=none` (or allowlist specific hosts)
- Read-only filesystem
- Non-root user inside container
- Memory + CPU hard limits via cgroups (not just RLIMIT_AS)
- Seccomp profile to block dangerous syscalls

### 2. Authentication
**Current:** no auth — any request to the API executes code.  
**Fix:** at minimum a shared API key header for private use; full user auth (JWT/session) for multi-user.

### 3. Rate limiting
**Current:** none — trivial to DoS by sending many concurrent execute requests.  
**Fix:** rate limit per IP on `/execute` and `/install` (e.g. slowapi + Redis, or an API gateway).

---

## Infrastructure

### Reverse proxy / timeouts
SSE keeps HTTP connections open for the full execution duration.  
Default Nginx `proxy_read_timeout` is 60s — raise it to match `EXECUTION_TIMEOUT_SECONDS` + buffer.  
```nginx
proxy_read_timeout 120s;
proxy_buffering off;       # required for SSE — disabling buffering lets events flow through
```

### WebSocket (LSP)
Needs `Upgrade` / `Connection` headers passed through the proxy:
```nginx
proxy_set_header Upgrade $http_upgrade;
proxy_set_header Connection "upgrade";
```
If load balancing multiple backend instances, LSP WebSocket needs sticky sessions (same backend for the life of the connection).

### Frontend build
`localhost:8000` is hardcoded in `frontend/src/api/client.ts`.  
Before building for prod, replace with an env var (`VITE_API_URL`) read at build time.

### Process manager
Remove `--reload` flag. Use gunicorn with uvicorn workers:
```bash
gunicorn app.main:app -k uvicorn.workers.UvicornWorker -w 4
```

---

## Scalability

### Venv cache
- Currently local to each server instance — won't work with multiple replicas.
- Fix: use a shared NFS/EFS mount, or pre-build common package combinations into images.
- Add LRU eviction or TTL cleanup — cache grows unboundedly today.

### Concurrency
- No queue or concurrency limit — 100 concurrent users = 100 concurrent subprocesses.
- Fix: add a semaphore or job queue (Celery/ARQ) with a worker pool.

### pylsp memory
- A new pylsp subprocess spawns per WebSocket connection.
- Each instance uses ~50–100MB RAM.
- Fix: pool or reuse pylsp instances per session; kill idle connections.

---

## Persistence (Phase 2)

Currently fully stateless — all state lost on page refresh.  
For production add:
- **SQLite → PostgreSQL**: execution history, saved snippets, user sessions.
- **Alembic**: schema migrations.
- **Redis**: rate limiting, job queue, session store.

---

## Security hardening checklist

- [ ] Execution sandboxed (Docker / gVisor)
- [ ] Auth on all API endpoints
- [ ] Rate limiting on `/execute` and `/install`
- [ ] Network restricted inside sandbox
- [ ] `CORS_ORIGINS` set to exact prod domain (not wildcard)
- [ ] `APP_ENV=production` (disables debug output)
- [ ] Secrets via environment / secrets manager — not `.env` files on disk
- [ ] HTTPS only (TLS termination at proxy)
- [ ] Audit log of executions (who ran what, when)
- [ ] `--reload` removed from uvicorn
- [ ] Frontend `VITE_API_URL` set to prod backend URL
- [ ] Venv cache on shared volume (if multi-instance)
- [ ] pylsp connection limits / idle timeout
