import asyncio
import time

import docker
from docker.errors import ContainerError, ImageNotFound

from app.core.config import settings
from app.dto.execute import ExecutionResultDTO
from app.schemas.execute import ExecuteResponse

client = docker.from_env()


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


def _run_in_container(code: str, packages: list[str]) -> ExecutionResultDTO:
    start = time.monotonic()

    command = ["python", "-c", code]

    try:
        container = client.containers.run(
            image=settings.SANDBOX_IMAGE,
            command=command,
            detach=True,
            network_mode=settings.DOCKER_NETWORK,
            mem_limit=f"{settings.EXECUTION_MEMORY_LIMIT_MB}m",
            cpu_quota=settings.EXECUTION_CPU_QUOTA,
            read_only=True,
            remove=False,
        )

        try:
            exit_code = container.wait(timeout=settings.EXECUTION_TIMEOUT_SECONDS)["StatusCode"]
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
