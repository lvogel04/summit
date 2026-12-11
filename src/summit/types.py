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

@dataclass
class Prompt:
    id: str
    task: str


@dataclass 
class Completion:
    prompt_id: str
    sample_index: int
    raw_text: str
    extracted_code: str | None
    finish_reason: str
    n_tokens: int

@dataclass
class EvalRecord:
    prompt_id: str
    sample_index: int
    passed: bool
    first_failure: str | None   
    failure_kind: str | None
    failure_reason: str | None 
    finish_reason: str
    n_tokens: int
    gates: dict[str, GateResult] = field(default_factory=dict)
    render: RenderResult | None = None

@dataclass
class ModelConfig:
    name: str
    revision: str | None
    dtype: str = "bfloat16"
    max_model_len: int = 8192

@dataclass
class SamplingConfig:
    n: int = 8
    temperature: float = 0.9
    top_p: float = 0.95
    max_tokens: int = 2048
    seed: int = 0



