import json

from fastapi.responses import StreamingResponse

from app.schemas.execute import ExecuteRequest
from app.service.runner import run_code


async def execute_code(payload: ExecuteRequest) -> StreamingResponse:
    async def event_stream():
        async for event in run_code(payload.code, payload.packages):
            yield f"data: {json.dumps(event)}\n\n"

    return StreamingResponse(event_stream(), media_type="text/event-stream")
