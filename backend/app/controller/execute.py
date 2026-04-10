from fastapi import HTTPException

from app.schemas.execute import ExecuteRequest, ExecuteResponse
from app.service.runner import run_code


async def execute_code(payload: ExecuteRequest) -> ExecuteResponse:
    try:
        result = await run_code(payload.code, payload.packages)
        return result
    except TimeoutError:
        raise HTTPException(status_code=408, detail="Execution timed out")
    except RuntimeError as e:
        raise HTTPException(status_code=500, detail=str(e))
