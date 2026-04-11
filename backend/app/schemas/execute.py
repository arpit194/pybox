import re

from pydantic import BaseModel, Field, field_validator

# Allows: numpy, numpy==1.24.0, numpy>=1.20, scikit-learn, requests[security]
# Blocks: anything with shell metacharacters, git+, local paths
_PACKAGE_RE = re.compile(r'^[a-zA-Z0-9][a-zA-Z0-9._-]*(\[[\w,]+\])?([><=!~]{1,2}[a-zA-Z0-9.*+]+)?$')


class ExecuteRequest(BaseModel):
    code: str = Field(..., description="Python source code to execute")
    packages: list[str] = Field(
        default=[],
        description="Pip packages to install before execution",
    )

    @field_validator("packages")
    @classmethod
    def validate_packages(cls, packages: list[str]) -> list[str]:
        for pkg in packages:
            if not _PACKAGE_RE.match(pkg.strip()):
                raise ValueError(f"Invalid package name: {pkg!r}")
        return [p.strip() for p in packages]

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


class InstallRequest(BaseModel):
    packages: list[str] = Field(..., min_length=1, description="Pip packages to install")

    @field_validator("packages")
    @classmethod
    def validate_packages(cls, packages: list[str]) -> list[str]:
        for pkg in packages:
            if not _PACKAGE_RE.match(pkg.strip()):
                raise ValueError(f"Invalid package name: {pkg!r}")
        return [p.strip() for p in packages]


