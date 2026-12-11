'''Baseline gate for strudel code used for SFT'''
import re

from summit.types import RenderResult, GateResult

def ensure_length(code: str):
    if not code:
        return "code_empty"
    if len(code) < 3:
        return "code_too_short"
    if len(code) > 20000:
        return "code_too_long"

    for word in ["fetch(", "import(", "require(", "process."]:
        if word in code:
            return "banned_token"

    return None


_REMOTE_SAMPLES = re.compile(r"samples\s*\([^)]*https?://", re.DOTALL)
_SETS_TEMPO = re.compile(r"\bset(cps|cpm)\s*\(|\.cpm\s*\(")


def code_metadata(code: str | None) -> dict:
    code = code or ""
    return {
        "code_chars": len(code),
        "code_lines": code.count("\n") + 1 if code else 0,
    }


def code_flags(code: str | None) -> list[str]:
    code = code or ""
    flags = []
    if _REMOTE_SAMPLES.search(code):
        flags.append("remote_samples")  # downloads audio from a URL
    if code and not _SETS_TEMPO.search(code):
        flags.append("no_tempo_set")  # falls back to Strudel's default 120 BPM
    return flags

_CSS_TAIL = re.compile(r"\s*background-color:.*$", re.DOTALL)
_UNKNOWN_CHORD = re.compile(r'unknown chord "(.+?)"')
_SOUND_NOT_FOUND = re.compile(r"sound (\S+) not found")

def clean_warning(warning: str) -> str:
    return _CSS_TAIL.sub("", str(warning).replace("%c", "")).strip()


def parse_warnings(warnings: list | None) -> dict:
    '''sort the renderer's warnings into categories, keeping the names that matter.'''
    unknown_chords: list[str] = []
    missing_sounds: list[str] = []
    other: list[str] = []
    for raw in warnings or []:
        msg = clean_warning(raw)
        if m := _UNKNOWN_CHORD.search(msg):
            if m.group(1) not in unknown_chords:
                unknown_chords.append(m.group(1))
        elif m := _SOUND_NOT_FOUND.search(msg):
            if m.group(1) not in missing_sounds:
                missing_sounds.append(m.group(1))
        else:
            other.append(msg[:200])
    return {
        "warn_counts": {
            "unknown_chord": len(unknown_chords),
            "sound_not_found": len(missing_sounds),
            "other": len(other),
        },
        "unknown_chords": unknown_chords,
        "missing_sounds": missing_sounds,
        "other_warnings": other[:5],
    }


def _stderr_head(stderr: str | None) -> str | None:
    for line in (stderr or "").splitlines():
        if line.strip():
            return line.strip()[:300]
    return None


def render_metadata(render_result: RenderResult | None) -> dict:
    if render_result is None:
        return {}
    r = render_result
    hap_error_rate = (r.hap_errors / r.haps) if r.haps and r.hap_errors is not None else None
    return {
        "exit_code": r.exit_code,
        "timed_out": r.timed_out,
        "stderr_head": _stderr_head(r.stderr),
        "wav_path": r.wav_path,
        "seconds": r.seconds,
        "bpm": r.bpm,
        "cycles": r.cycles,
        "haps": r.haps,
        "hap_errors": r.hap_errors,
        "hap_error_rate": hap_error_rate,
        "peak": r.peak,
        "rms": r.rms,
        "render_ms": r.render_ms,
        **parse_warnings(r.warnings),
    }


def render_flags(metadata: dict) -> list[str]:
    counts = metadata.get("warn_counts", {})
    flags = []
    if counts.get("unknown_chord"):
        flags.append("unknown_chord")
    if counts.get("sound_not_found"):
        flags.append("sound_not_found")
    if counts.get("other"):
        flags.append("other_warnings")
    if metadata.get("hap_errors"):
        flags.append("hap_errors")
    if metadata.get("peak") is not None and metadata["peak"] > 1.0:
        flags.append("clipping")  # most liked songs do this; logged, not gated
    return flags


def check_code(code: str | None) -> GateResult:
    '''simple code check as first gate'''
    metadata = code_metadata(code)
    flags = code_flags(code)
    reason = ensure_length(code)
    if reason:
        return GateResult(passed=False, kind="model", reason=reason, flags=flags, metadata=metadata)

    return GateResult(passed=True, kind="model", flags=flags, metadata=metadata)

def check_render(render_result: RenderResult | None) -> GateResult:
    '''checks the result from our render'''
    metadata = render_metadata(render_result)
    flags = render_flags(metadata)

    def result(passed: bool, kind: str, reason: str | None = None) -> GateResult:
        return GateResult(passed=passed, kind=kind, reason=reason, flags=flags, metadata=metadata)

    if render_result.timed_out:
        return result(False, "model", "render_timedout")
    match render_result.exit_code:
        case 0:
            if not render_result.wav_path or len(render_result.wav_path) == 0:
                return result(False, "infra", "missing_wav")

        case 1:
            return result(False, "infra", "rendered_cli")
        case 2:
            return result(False, "model", "code_failed_to_compile")
        case 3:
            return result(False, "model", "code_failed_to_render")
        case _:
            # e.g. negative codes when the process is killed by a signal
            return result(False, "infra", "unexpected_exit_code")

    return result(True, "model")

def check_quality(render_result: RenderResult | None) -> GateResult:
    '''deterministically checks the quality and complexity of the music'''
    metadata = render_metadata(render_result)
    flags = render_flags(metadata)
    def result(passed: bool, kind: str, reason: str | None = None) -> GateResult:
        return GateResult(passed=passed, kind=kind, reason=reason, flags=flags, metadata=metadata)
    
    if render_result.haps < 80:
        return result(False, "model", "not_enough_events")

    # clipping and other_warnings stay in flags (logged) but don't fail the gate
    blocking = [f for f in flags if f not in ("clipping", "other_warnings")]
    if blocking:
        return result(False, "model", "contains_flags")

    return result(True, "model")
    



