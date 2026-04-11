from fastapi import APIRouter

from app.controller.install import install_packages_handler

router = APIRouter(prefix="/install", tags=["install"])

router.post("/")(install_packages_handler)
