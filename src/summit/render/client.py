'''python side of renderer/render.mjs, takes in studel code and outputs RenderResult'''
import json
import subprocess
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

from summit.config import REPO_ROOT, RenderConfig
from summit.types import RenderResult

RENDER_SCRIPT = REPO_ROOT / "renderer" / "render.mjs"
EXIT_TIMEOUT = -9
EXIT_NO_NODE = 127


def _parse_summary(stdout: str | None) -> dict:
    '''render.mjs prints one JSON line on success'''
    lines = (stdout or "").strip().splitlines()
    if not lines:
        return {}
    try:
        summary = json.loads(lines[-1])
    except json.JSONDecodeError:
        return {}
    return summary if isinstance(summary, dict) else {}


def _to_text(out: str | bytes | None) -> str:
    if isinstance(out, bytes):
        return out.decode("utf-8", errors="replace")
    return out or ""


def render(code: str, out_path: str | Path, cfg: RenderConfig | None = None) -> RenderResult:
    '''render one piece of strudel code to a WAV at out_path'''
    cfg = cfg or RenderConfig()
    out_path = Path(out_path)
    out_path.parent.mkdir(parents=True, exist_ok=True)
    cmd = [
        cfg.node_bin, str(RENDER_SCRIPT),
        "--out", str(out_path),
        "--seconds", str(cfg.seconds),
        "--sr", str(cfg.sample_rate),
        "--seed", str(cfg.seed),
    ]

    timed_out = False
    try:
        proc = subprocess.run(
            cmd, input=code, capture_output=True, text=True, timeout=cfg.timeout_s,
        )
        exit_code, stdout, stderr = proc.returncode, proc.stdout, proc.stderr
    except subprocess.TimeoutExpired as e:  # subprocess.run kills the child for us
        timed_out = True
        exit_code, stdout, stderr = EXIT_TIMEOUT, _to_text(e.stdout), _to_text(e.stderr)
    except FileNotFoundError as e:  # node not installed / not on PATH
        exit_code, stdout, stderr = EXIT_NO_NODE, "", str(e)

    s = _parse_summary(stdout) if exit_code == 0 else {}
    wav_ok = exit_code == 0 and out_path.exists()

    return RenderResult(
        exit_code=exit_code,
        timed_out=timed_out,
        stderr=stderr,
        wav_path=str(out_path) if wav_ok else None,
        seconds=s.get("seconds"),
        bpm=s.get("bpm"),
        cycles=s.get("cycles"),
        haps=s.get("haps"),
        hap_errors=s.get("hap_errors"),
        warnings=s.get("warnings"),
        peak=s.get("peak"),
        rms=s.get("rms"),
        render_ms=s.get("render_ms"),
    )


def render_many(
    jobs: list[tuple[str, str | Path]], cfg: RenderConfig | None = None
) -> list[RenderResult]:
    '''render pairs in parallel'''
    cfg = cfg or RenderConfig()
    with ThreadPoolExecutor(max_workers=cfg.max_workers) as pool:
        return list(pool.map(lambda job: render(job[0], job[1], cfg), jobs))
