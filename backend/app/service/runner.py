import asyncio
import shlex
import time
from pathlib import Path

import docker
from docker.errors import ContainerError, ImageNotFound

from app.core.config import settings
from app.dto.execute import ExecutionResultDTO
from app.schemas.execute import ExecuteResponse

client = docker.from_env()

# Load once at startup — passed to every container via security_opt
_SECCOMP_PROFILE = (Path(__file__).parent.parent / "sandbox" / "seccomp.json").read_text()


async def run_code(code: str, packages: list[str]) -> ExecuteResponse:
    loop = asyncio.get_event_loop()
    result: ExecutionResultDTO = await loop.run_in_executor(
        None, _run_in_container, code, packages
    )
    return ExecuteResponse(
        stdout=result.stdout,
        stderr=result.stderr,
        exit_code=result.exit_code,
        duration_ms=result.duration_ms,
    )


def _build_command(code: str, packages: list[str]) -> list[str]:
    """
    No packages → run directly with python.
    With packages → create a venv in /tmp (tmpfs), pip install, then run.
    /tmp/venv is writable even with read_only=True because it's a separate tmpfs mount.
    """
    if not packages:
        return ["python", "-u", "-c", code]

    pkg_args = " ".join(shlex.quote(p) for p in packages)
    script = (
        f"python -m venv /tmp/venv"
        f" && /tmp/venv/bin/pip install --quiet --no-cache-dir --disable-pip-version-check {pkg_args}"
        f" && /tmp/venv/bin/python -u -c {shlex.quote(code)}"
    )
    return ["sh", "-c", script]


def _run_in_container(code: str, packages: list[str]) -> ExecutionResultDTO:
    start = time.monotonic()
    has_packages = bool(packages)

    extra: dict = {}
    if has_packages:
        # Writable tmpfs for the venv; base filesystem stays read-only
        extra["tmpfs"] = {"/tmp": "size=512m,exec"}

    try:
        container = client.containers.run(
            image=settings.SANDBOX_IMAGE,
            command=_build_command(code, packages),
            detach=True,
            # pip needs network to download packages; plain execution stays isolated
            network_mode="bridge" if has_packages else settings.DOCKER_NETWORK,
            mem_limit=f"{settings.EXECUTION_MEMORY_LIMIT_MB}m",
            cpu_quota=settings.EXECUTION_CPU_QUOTA,
            read_only=True,
            remove=False,
            environment={"PYTHONUNBUFFERED": "1"},
            security_opt=[f"seccomp={_SECCOMP_PROFILE}"],
            **extra,
        )

        timeout = (
            settings.PACKAGE_INSTALL_TIMEOUT_SECONDS
            if has_packages
            else settings.EXECUTION_TIMEOUT_SECONDS
        )

        try:
            exit_code = container.wait(timeout=timeout)["StatusCode"]
            stdout, stderr = _split_logs(container)
        except Exception:
            container.kill()
            raise TimeoutError("Container exceeded time limit")
        finally:
            container.remove(force=True)

    except ImageNotFound:
        raise RuntimeError(f"Sandbox image '{settings.SANDBOX_IMAGE}' not found. Build it first.")
    except ContainerError as e:
        raise RuntimeError(str(e))

    duration_ms = (time.monotonic() - start) * 1000

    return ExecutionResultDTO(
        stdout=stdout,
        stderr=stderr,
        exit_code=exit_code,
        duration_ms=duration_ms,
    )


def _split_logs(container) -> tuple[str, str]:
    stdout = container.logs(stdout=True, stderr=False).decode("utf-8", errors="replace")
    stderr = container.logs(stdout=False, stderr=True).decode("utf-8", errors="replace")
    return stdout, stderr
