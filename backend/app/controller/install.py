import json

from fastapi.responses import StreamingResponse

from app.schemas.execute import InstallRequest
from app.service.runner import install_packages


async def install_packages_handler(payload: InstallRequest) -> StreamingResponse:
    async def event_stream():
        async for event in install_packages(payload.packages):
            yield f"data: {json.dumps(event)}\n\n"

    return StreamingResponse(event_stream(), media_type="text/event-stream")
