'''unpacks configs into dataclasses for rollouts and evals'''
from dataclasses import dataclass, field
from pathlib import Path

import yaml

from summit.types import ModelConfig, SamplingConfig

REPO_ROOT = Path(__file__).resolve().parents[2]


@dataclass
class RenderConfig:
    seconds: float = 32.0
    sample_rate: int = 44100
    seed: int = 0
    timeout_s: float = 60.0
    max_workers: int = 8
    node_bin: str = "node"


@dataclass
class BaselineConfig:
    model: ModelConfig
    sampling: SamplingConfig
    render: RenderConfig
    system_prompt: Path  
    prompts: Path       
    out_dir: Path
    raw: dict = field(default_factory=dict)


def resolve_path(p: str | Path) -> Path:
    '''relative paths in configs are relative to the repo root, not the cwd'''
    p = Path(p)
    return p if p.is_absolute() else REPO_ROOT / p


def load_yaml(path: str | Path) -> dict:
    with open(resolve_path(path)) as f:
        return yaml.safe_load(f) or {}


def load_baseline_config(path: str | Path) -> BaselineConfig:
    raw = load_yaml(path)
    d = dict(raw)

    model = ModelConfig(
        name=d.pop("model"),
        revision=d.pop("revision", None),
        dtype=d.pop("dtype", "bfloat16"),
        max_model_len=d.pop("max_model_len", 8192),
    )
    # unknown keys inside these blocks raise TypeError, which catches typos
    sampling = SamplingConfig(**(d.pop("sampling", None) or {}))
    render = RenderConfig(**(d.pop("render", None) or {}))

    cfg = BaselineConfig(
        model=model,
        sampling=sampling,
        render=render,
        system_prompt=resolve_path(d.pop("system_prompt")),
        prompts=resolve_path(d.pop("prompts")),
        out_dir=resolve_path(d.pop("out_dir", "runs/baseline")),
        raw=raw,
    )
    d.pop("adapter", None)  # not used yet
    if d:
        raise ValueError(f"unknown keys in {path}: {sorted(d)}")
    return cfg
