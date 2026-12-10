from dataclasses import dataclass, field

@dataclass
class GateResult:
    passed: bool
    kind: str
    reason: str | None = None
    flags: list[str] = field(default_factory=list)  # non-blocking issues, logged only
    metadata: dict = field(default_factory=dict)  # every measurement, pass or fail

@dataclass
class RenderResult:
    exit_code: int
    timed_out: bool
    stderr: str
    wav_path: str | None
    seconds: float | None
    bpm: float | None
    cycles: float | None
    haps: float | None
    hap_errors: float | None
    warnings: list | None
    peak: float | None
    rms: float | None
    render_ms: float | None


