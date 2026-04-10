import asyncio

from fastapi import WebSocket, WebSocketDisconnect


async def lsp_ws(websocket: WebSocket) -> None:
    await websocket.accept()

    process = await asyncio.create_subprocess_exec(
        "pylsp",
        stdin=asyncio.subprocess.PIPE,
        stdout=asyncio.subprocess.PIPE,
        stderr=asyncio.subprocess.DEVNULL,
    )

    async def ws_to_pylsp() -> None:
        """Forward raw JSON from the browser → Content-Length-framed stdin of pylsp."""
        try:
            async for text in websocket.iter_text():
                body = text.encode()
                frame = f"Content-Length: {len(body)}\r\n\r\n".encode() + body
                process.stdin.write(frame)
                await process.stdin.drain()
        except (WebSocketDisconnect, Exception):
            pass

    async def pylsp_to_ws() -> None:
        """Strip Content-Length framing from pylsp stdout → raw JSON to the browser."""
        try:
            while True:
                headers: dict[str, str] = {}
                while True:
                    line = await process.stdout.readline()
                    if not line:
                        return
                    stripped = line.decode().rstrip("\r\n")
                    if not stripped:
                        break
                    if ": " in stripped:
                        k, v = stripped.split(": ", 1)
                        headers[k.lower()] = v

                length = int(headers.get("content-length", 0))
                if length:
                    body = await process.stdout.readexactly(length)
                    await websocket.send_text(body.decode())
        except Exception:
            pass

    try:
        await asyncio.gather(ws_to_pylsp(), pylsp_to_ws())
    finally:
        try:
            process.kill()
        except Exception:
            pass
        await process.wait()
