from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    # API
    APP_ENV: str = "development"
    CORS_ORIGINS: list[str] = ["http://localhost:5173", "http://localhost:3000"]

    # Execution limits
    EXECUTION_TIMEOUT_SECONDS: int = 10
    PACKAGE_INSTALL_TIMEOUT_SECONDS: int = 120  # pip install can be slow
    EXECUTION_MEMORY_LIMIT_MB: int = 128
    EXECUTION_CPU_QUOTA: int = 50000  # Docker cpu_quota (50% of one core)

    # Docker
    SANDBOX_IMAGE: str = "pybox-sandbox:latest"
    DOCKER_NETWORK: str = "none"  # Disable network in user containers

    class Config:
        env_file = ".env"


settings = Settings()
