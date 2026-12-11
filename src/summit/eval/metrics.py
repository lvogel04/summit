'''run completions through the gate funnel and summarize the results'''
import statistics
from collections import Counter, defaultdict
from pathlib import Path

from summit.config import RenderConfig
from summit.render.client import render
from summit.reward.gates import check_code, check_quality, check_render
from summit.types import Completion, EvalRecord, GateResult

STAGES = ("extract", "code", "render", "quality")


def evaluate(c: Completion, wav_dir: Path, render_cfg: RenderConfig) -> EvalRecord:
    '''run the gates in order, stopping at the first failure'''
    gates: dict[str, GateResult] = {}
    render_result = None

    def record(stage: str | None, gate: GateResult | None = None, kind: str = "model") -> EvalRecord:
        return EvalRecord(
            prompt_id=c.prompt_id,
            sample_index=c.sample_index,
            passed=stage is None,
            first_failure=stage,
            failure_kind=None if stage is None else (gate.kind if gate else kind),
            failure_reason=None if stage is None else (gate.reason if gate else "no_code_block"),
            finish_reason=c.finish_reason,
            n_tokens=c.n_tokens,
            gates=gates,
            render=render_result,
        )

    if c.extracted_code is None:
        return record("extract")

    gates["code"] = check_code(c.extracted_code)
    if not gates["code"].passed:
        return record("code", gates["code"])

    wav = Path(wav_dir) / f"{c.prompt_id}_{c.sample_index}.wav"
    render_result = render(c.extracted_code, wav, render_cfg)
    gates["render"] = check_render(render_result)
    if not gates["render"].passed:
        return record("render", gates["render"])

    gates["quality"] = check_quality(render_result)
    if not gates["quality"].passed:
        return record("quality", gates["quality"])

    return record(None)


def _rate(num: int, den: int) -> float | None:
    return round(num / den, 4) if den else None


def _stats(values: list) -> dict | None:
    values = [v for v in values if v is not None]
    if not values:
        return None
    return {
        "mean": round(statistics.fmean(values), 3),
        "median": round(statistics.median(values), 3),
        "min": min(values),
        "max": max(values),
    }


def aggregate(records: list[EvalRecord]) -> dict:
    '''funnel, failure reasons, flags, and per-prompt pass rates. infra failures are excluded.'''
    infra = [r for r in records if r.failure_kind == "infra"]
    scored = [r for r in records if r.failure_kind != "infra"]

    # shows how many samples reached each stage
    funnel = {}
    reached = len(scored)
    for stage in STAGES:
        failed_here = [r for r in scored if r.first_failure == stage]
        passed = reached - len(failed_here)
        funnel[stage] = {
            "reached": reached,
            "passed": passed,
            "pass_rate": _rate(passed, reached),
            "reasons": dict(Counter(r.failure_reason for r in failed_here).most_common()),
        }
        reached = passed

    # aggregate flags on each sample
    flags = Counter()
    for r in scored:
        if r.gates:
            last_gate = list(r.gates.values())[-1]
            flags.update(set(last_gate.flags))

    # how many samples passed per prompt
    by_prompt: dict[str, list[EvalRecord]] = defaultdict(list)
    for r in scored:
        by_prompt[r.prompt_id].append(r)
    pass_counts = {pid: sum(r.passed for r in rs) for pid, rs in by_prompt.items()}
    n_prompts = len(by_prompt)
    any_pass = sum(1 for pid, k in pass_counts.items() if k > 0)
    all_pass = sum(1 for pid, k in pass_counts.items() if k == len(by_prompt[pid]))
    mixed = sum(1 for pid, k in pass_counts.items() if 0 < k < len(by_prompt[pid]))

    passing = [r for r in scored if r.passed]
    n_passed = len(passing)

    return {
        "samples": len(records),
        "scored": len(scored),
        "infra_failures": {
            "count": len(infra),
            "reasons": dict(Counter(r.failure_reason for r in infra).most_common()),
        },
        "passed": n_passed,
        "pass_rate": _rate(n_passed, len(scored)),  # pass@1
        "prompts": {
            "count": n_prompts,
            "pass_at_n": _rate(any_pass, n_prompts),   # >= 1 sample passed
            "all_pass": _rate(all_pass, n_prompts),
            "mixed": _rate(mixed, n_prompts),          # 0 < passes < n: the groups GRPO can learn from
            "none_pass": _rate(n_prompts - any_pass, n_prompts),
        },
        "funnel": funnel,
        "flags": dict(flags.most_common()),
        "finish_reasons": dict(Counter(r.finish_reason for r in records).most_common()),
        "n_tokens": _stats([r.n_tokens for r in records]),
        "passing_renders": {
            "bpm": _stats([r.render.bpm for r in passing]),
            "haps": _stats([r.render.haps for r in passing]),
            "peak": _stats([r.render.peak for r in passing]),
            "rms": _stats([r.render.rms for r in passing]),
            "render_ms": _stats([r.render.render_ms for r in passing]),
        },
        "per_prompt_passes": dict(sorted(pass_counts.items())),
    }
