from fastapi import APIRouter, WebSocket

from app.controller.lsp import lsp_ws

router = APIRouter(tags=["lsp"])


@router.websocket("/lsp")
async def lsp_endpoint(websocket: WebSocket) -> None:
    await lsp_ws(websocket)
