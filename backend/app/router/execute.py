from fastapi import APIRouter

from app.controller.execute import execute_code

router = APIRouter(prefix="/execute", tags=["execute"])

router.post("/")(execute_code)
