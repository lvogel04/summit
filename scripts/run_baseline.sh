set -euo pipefail

REPO_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$REPO_ROOT"
unset VIRTUAL_ENV  # don't let an activated pyenv/venv hijack uv

CONFIG="configs/baseline.yaml"
NAME=""
COMPLETIONS=""
SKIP_SETUP=0
PUSH=0

while [[ $# -gt 0 ]]; do
  case "$1" in
    --config)      CONFIG="$2"; shift 2 ;;
    --name)        NAME="$2"; shift 2 ;;
    --completions) COMPLETIONS="$2"; shift 2 ;;
    --skip-setup)  SKIP_SETUP=1; shift ;;
    --push)        PUSH=1; shift ;;
    -h|--help)     sed -n '2,20p' "$0"; exit 0 ;;
    *) echo "unknown option: $1 (see --help)" >&2; exit 1 ;;
  esac
done

log() { printf '\n==> %s\n' "$*"; }
die() { printf 'error: %s\n' "$*" >&2; exit 1; }

GENERATE=1
[[ -n "$COMPLETIONS" ]] && GENERATE=0

if [[ $GENERATE -eq 1 ]]; then
  [[ "$(uname)" == "Linux" ]] || die "generation needs vLLM (Linux + NVIDIA GPU). On a Mac, pass --completions PATH."
  command -v nvidia-smi >/dev/null || die "no nvidia-smi found: this machine has no usable NVIDIA GPU."
fi

# ---------------------------------------------------------------- setup
if [[ $SKIP_SETUP -eq 0 ]]; then
  if ! command -v uv >/dev/null; then
    log "installing uv"
    curl -LsSf https://astral.sh/uv/install.sh | sh
    export PATH="$HOME/.local/bin:$PATH"
  fi

  log "installing python deps"
  if [[ $GENERATE -eq 1 ]]; then
    uv sync --extra train   # vLLM + torch
  else
    uv sync
  fi

  node_major="$(node -v 2>/dev/null | sed -E 's/^v([0-9]+).*/\1/' || true)"
  if [[ -z "$node_major" || "$node_major" -lt 20 ]]; then
    log "installing node 20 (via nvm, no root needed)"
    export NVM_DIR="$HOME/.nvm"
    [[ -s "$NVM_DIR/nvm.sh" ]] || curl -fsSL https://raw.githubusercontent.com/nvm-sh/nvm/v0.40.1/install.sh | bash
    # shellcheck disable=SC1091
    source "$NVM_DIR/nvm.sh"
    nvm install 20
    nvm use 20
  fi

  if [[ ! -d renderer/node_modules ]]; then
    log "installing renderer deps"
    (cd renderer && npm ci)
  fi
fi

# keep the ~15 GB model download on the persistent volume if there is one
if [[ -z "${HF_HOME:-}" && -d /workspace ]]; then
  export HF_HOME=/workspace/hf
fi
[[ $GENERATE -eq 1 ]] && log "model cache: ${HF_HOME:-$HOME/.cache/huggingface}"

# ---------------------------------------------------------------- run
read -r OUT_DIR MODEL < <(uv run python -c "
from summit.config import load_baseline_config
c = load_baseline_config('$CONFIG')
print(c.out_dir, c.model.name)
")
[[ -n "$NAME" ]] || NAME="$(basename "$MODEL" | tr '[:upper:]' '[:lower:]')"

log "running baseline ($CONFIG)"
args=(--config "$CONFIG")
[[ -n "$COMPLETIONS" ]] && args+=(--completions "$COMPLETIONS")
uv run python scripts/baseline.py "${args[@]}"

RUN_DIR="$(ls -td "$OUT_DIR"/*/ | head -1)"
RUN_DIR="${RUN_DIR%/}"

# ---------------------------------------------------------------- save to repo
DEST="results/baseline/$NAME"
log "saving $RUN_DIR -> $DEST"
mkdir -p "$DEST"
for f in summary.json records.jsonl completions.jsonl config.yaml system_prompt.md; do
  cp "$RUN_DIR/$f" "$DEST/"
done
echo "$(basename "$RUN_DIR")" > "$DEST/run_id.txt"

if [[ $PUSH -eq 1 ]]; then
  log "committing and pushing $DEST"
  git add "$DEST"
  git commit -m "baseline: $MODEL ($NAME)"
  git push
fi

log "done"
echo "  full run (WAVs): $RUN_DIR"
echo "  saved to repo:   $DEST"
[[ $PUSH -eq 0 ]] && echo "  commit with:     git add $DEST && git commit -m 'baseline: $NAME' (or rerun with --push)"
exit 0
