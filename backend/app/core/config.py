from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    # API
    APP_ENV: str = "development"
    CORS_ORIGINS: list[str] = ["http://localhost:5173", "http://localhost:3000"]

    # Execution limits
    EXECUTION_TIMEOUT_SECONDS: int = 10
    PACKAGE_INSTALL_TIMEOUT_SECONDS: int = 120
    EXECUTION_MEMORY_LIMIT_MB: int = 256

    # Venv cache
    VENV_CACHE_DIR: str = ".venv-cache"

    class Config:
        env_file = ".env"


settings = Settings()
