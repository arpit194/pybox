from fastapi import APIRouter

from app.controller.execute import execute_code
from app.schemas.execute import ExecuteResponse

router = APIRouter(prefix="/execute", tags=["execute"])

router.post("/", response_model=ExecuteResponse)(execute_code)
