from pydantic import BaseModel, Field


class ExecuteRequest(BaseModel):
    code: str = Field(..., description="Python source code to execute")
    packages: list[str] = Field(
        default=[],
        description="Pip packages to install before execution (Phase 2)",
    )

    model_config = {
        "json_schema_extra": {
            "examples": [
                {
                    "code": "print('Hello from PyBox!')",
                    "packages": [],
                }
            ]
        }
    }


class ExecuteResponse(BaseModel):
    stdout: str
    stderr: str
    exit_code: int
    duration_ms: float
