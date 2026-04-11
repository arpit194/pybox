import asyncio
import hashlib
import json
import os
import shutil
import sys
import time
from pathlib import Path
from typing import AsyncGenerator

from app.core.config import settings


def _venv_key(packages: list[str]) -> str:
    normalized = sorted(p.strip().lower() for p in packages)
    return hashlib.sha256(" ".join(normalized).encode()).hexdigest()[:12]


def _apply_resource_limits() -> None:
    """Best-effort memory cap via RLIMIT_AS. No-op if unsupported (e.g. macOS)."""
    try:
        import resource as _r
        limit = settings.EXECUTION_MEMORY_LIMIT_MB * 1024 * 1024
        _r.setrlimit(_r.RLIMIT_AS, (limit, limit))
    except Exception:
        pass


def _minimal_env() -> dict[str, str]:
    return {
        "PYTHONUNBUFFERED": "1",
        "PATH": os.environ.get("PATH", "/usr/local/bin:/usr/bin:/bin"),
        "HOME": os.environ.get("HOME", ""),
        "TMPDIR": os.environ.get("TMPDIR", "/tmp"),
    }


async def _ensure_venv(packages: list[str]) -> AsyncGenerator[dict, None]:
    """Yields status events, creates and caches a venv for the given packages."""
    cache_dir = Path(settings.VENV_CACHE_DIR).expanduser()
    cache_dir.mkdir(parents=True, exist_ok=True)

    key = _venv_key(packages)
    venv_dir = cache_dir / key

    yield {"type": "status", "msg": "Checking venv cache…"}

    if not venv_dir.exists():
        yield {"type": "status", "msg": "Creating environment…"}

        proc = await asyncio.create_subprocess_exec(
            sys.executable, "-m", "venv", str(venv_dir),
            stdout=asyncio.subprocess.PIPE,
            stderr=asyncio.subprocess.PIPE,
        )
        try:
            await asyncio.wait_for(proc.wait(), timeout=30)
        except asyncio.TimeoutError:
            proc.kill()
            yield {"type": "error", "msg": "Timed out creating virtual environment"}
            return

        if proc.returncode != 0:
            err = (await proc.stderr.read()).decode("utf-8", errors="replace")
            shutil.rmtree(venv_dir, ignore_errors=True)
            yield {"type": "error", "msg": f"Failed to create environment: {err.strip()}"}
            return

        yield {"type": "status", "msg": "Installing packages…"}

        pip_bin = venv_dir / "bin" / "pip"
        proc = await asyncio.create_subprocess_exec(
            str(pip_bin), "install",
            "--quiet", "--no-cache-dir", "--disable-pip-version-check",
            *packages,
            stdout=asyncio.subprocess.PIPE,
            stderr=asyncio.subprocess.PIPE,
            env=_minimal_env(),
        )
        try:
            await asyncio.wait_for(
                proc.wait(),
                timeout=settings.PACKAGE_INSTALL_TIMEOUT_SECONDS,
            )
        except asyncio.TimeoutError:
            proc.kill()
            shutil.rmtree(venv_dir, ignore_errors=True)
            yield {"type": "error", "msg": f"Package installation timed out ({settings.PACKAGE_INSTALL_TIMEOUT_SECONDS}s)"}
            return

        if proc.returncode != 0:
            err = (await proc.stderr.read()).decode("utf-8", errors="replace")
            shutil.rmtree(venv_dir, ignore_errors=True)
            yield {"type": "error", "msg": f"Package installation failed: {err.strip()}"}
            return



async def run_code(code: str, packages: list[str]) -> AsyncGenerator[dict, None]:
    """Async generator that yields SSE event dicts for code execution."""
    start = time.monotonic()

    python_bin = sys.executable

    if packages:
        # Stream venv setup events; last non-error value is the venv dir
        venv_dir: Path | None = None
        async for event in _ensure_venv(packages):
            if event["type"] == "error":
                yield event
                return
            yield event
            # _ensure_venv returns the venv_dir via StopAsyncIteration .value — but
            # async-for discards that. Reconstruct the path directly instead.

        cache_dir = Path(settings.VENV_CACHE_DIR).expanduser()
        venv_dir = cache_dir / _venv_key(packages)
        python_bin = str(venv_dir / "bin" / "python")

    yield {"type": "status", "msg": "Running…"}

    try:
        proc = await asyncio.create_subprocess_exec(
            python_bin, "-u", "-c", code,
            stdout=asyncio.subprocess.PIPE,
            stderr=asyncio.subprocess.PIPE,
            preexec_fn=_apply_resource_limits,
            env=_minimal_env(),
        )
    except Exception as exc:
        yield {"type": "error", "msg": f"Failed to start process: {exc}"}
        return

    queue: asyncio.Queue[dict | None] = asyncio.Queue()

    async def _drain(stream: asyncio.StreamReader, stream_type: str) -> None:
        async for raw in stream:
            await queue.put({"type": stream_type, "text": raw.decode("utf-8", errors="replace")})
        await queue.put(None)  # sentinel

    stdout_task = asyncio.create_task(_drain(proc.stdout, "stdout"))
    stderr_task = asyncio.create_task(_drain(proc.stderr, "stderr"))

    deadline = asyncio.get_event_loop().time() + settings.EXECUTION_TIMEOUT_SECONDS
    done_sentinels = 0
    timed_out = False

    while done_sentinels < 2:
        remaining = deadline - asyncio.get_event_loop().time()
        if remaining <= 0:
            timed_out = True
            break
        try:
            event = await asyncio.wait_for(queue.get(), timeout=remaining)
        except asyncio.TimeoutError:
            timed_out = True
            break

        if event is None:
            done_sentinels += 1
        else:
            yield event

    if timed_out:
        proc.kill()
        stdout_task.cancel()
        stderr_task.cancel()
        yield {"type": "error", "msg": f"Timeout exceeded ({settings.EXECUTION_TIMEOUT_SECONDS}s)"}
        return

    await proc.wait()
    duration_ms = round((time.monotonic() - start) * 1000)
    done: dict = {"type": "done", "exit_code": proc.returncode, "duration_ms": duration_ms}
    if packages:
        done["python_path"] = python_bin
    yield done


async def install_packages(packages: list[str]) -> AsyncGenerator[dict, None]:
    """Async generator that installs packages into a cached venv and yields SSE events."""
    async for event in _ensure_venv(packages):
        if event["type"] == "error":
            yield event
            return
        yield event

    cache_dir = Path(settings.VENV_CACHE_DIR).expanduser()
    venv_dir = cache_dir / _venv_key(packages)
    yield {"type": "done", "python_path": str(venv_dir / "bin" / "python")}
