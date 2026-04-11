from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.core.config import settings
from app.router import execute, install, lsp

app = FastAPI(
    title="PyBox API",
    description="Python code execution sandbox API",
    version="0.1.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(execute.router, prefix="/api/v1")
app.include_router(install.router, prefix="/api/v1")
app.include_router(lsp.router, prefix="/api/v1")


@app.get("/health")
async def health():
    return {"status": "ok"}
