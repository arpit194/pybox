from dataclasses import dataclass


@dataclass
class ExecutionResultDTO:
    """Internal data shape returned by the runner service.
    Decouples raw container output from the API response schema."""

    stdout: str
    stderr: str
    exit_code: int
    duration_ms: float
