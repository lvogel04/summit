'''baseline: sample the base model, run every completion through the gates, write the results.

    uv run python scripts/baseline.py                          # generate (needs vLLM / GPU) + evaluate
    uv run python scripts/baseline.py --completions PATH.jsonl # skip generation, re-evaluate saved completions

Writes runs/baseline/<timestamp>/: config.yaml, system_prompt.md, completions.jsonl,
records.jsonl, summary.json, wavs/
'''
import argparse
import json
from concurrent.futures import ThreadPoolExecutor
from dataclasses import asdict
from datetime import datetime
from pathlib import Path

import yaml

from summit.config import load_baseline_config, resolve_path
from summit.eval.metrics import aggregate, evaluate
from summit.types import Completion, Prompt


def get_prompts(path: str | Path) -> list[Prompt]:
    with open(path) as f:
        return [Prompt(**json.loads(line)) for line in f if line.strip()]


def read_completions(path: str | Path) -> list[Completion]:
    with open(path) as f:
        return [Completion(**json.loads(line)) for line in f if line.strip()]


def write_jsonl(path: Path, items: list) -> None:
    with open(path, "w") as f:
        for item in items:
            f.write(json.dumps(asdict(item)) + "\n")


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--config", default="configs/baseline.yaml")
    parser.add_argument("--completions", help="saved completions.jsonl; skips generation")
    args = parser.parse_args()

    cfg = load_baseline_config(args.config)
    system_prompt = cfg.system_prompt.read_text(encoding="utf-8").strip()

    run_dir = cfg.out_dir / datetime.now().strftime("%Y-%m-%d_%H%M%S")
    wav_dir = run_dir / "wavs"
    wav_dir.mkdir(parents=True)
    (run_dir / "config.yaml").write_text(yaml.safe_dump(cfg.raw, sort_keys=False))
    (run_dir / "system_prompt.md").write_text(system_prompt + "\n")

    # 1. generate (saved before rendering, so a render crash doesn't cost the GPU work)
    if args.completions:
        completions = read_completions(resolve_path(args.completions))
    else:
        from summit.rollout.sampler import Sampler  # imports vLLM, which only exists on the GPU box

        prompts = get_prompts(cfg.prompts)
        sampler = Sampler(cfg.model)
        completions = sampler.generate(prompts, cfg.sampling, system_prompt)
    write_jsonl(run_dir / "completions.jsonl", completions)
    print(f"{len(completions)} completions -> {run_dir}")

    # 2. gates + render, in parallel (each render is its own node process)
    with ThreadPoolExecutor(max_workers=cfg.render.max_workers) as pool:
        records = list(pool.map(lambda c: evaluate(c, wav_dir, cfg.render), completions))
    write_jsonl(run_dir / "records.jsonl", records)

    # 3. aggregate
    summary = aggregate(records)
    (run_dir / "summary.json").write_text(json.dumps(summary, indent=2))

    funnel = " -> ".join(f"{s} {v['pass_rate']}" for s, v in summary["funnel"].items())
    print(f"pass rate {summary['pass_rate']} ({summary['passed']}/{summary['scored']}), "
          f"infra failures {summary['infra_failures']['count']}")
    print(f"funnel: {funnel}")
    print(f"wrote {run_dir / 'summary.json'}")


if __name__ == "__main__":
    main()
