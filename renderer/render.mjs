#!/usr/bin/env node
// Strudel -> WAV, headless, in Node.
//
// Usage:
//   node renderer/render.mjs --out out.wav [--seconds 32 | --cycles 16] [--sr 44100] [--seed 0] < song.js
//   node renderer/render.mjs --in song.js --out out.wav --cycles 8 --verbose
//
// Contract (what the Python client can rely on):
//   - stdin (or --in): Strudel code, exactly as you'd paste it into strudel.cc
//   - --out: 16-bit stereo WAV (clamped to [-1, 1], like the browser's speakers)
//   - stdout: ONE line of JSON summary:
//       {"ok":true,"seconds":..,"cps":..,"haps":..,"hap_errors":..,"warnings":[..],"peak":..,"rms":..,"render_ms":..}
//     peak is measured BEFORE clamping, so peak > 1 means the mix clips.
//   - exit 0 = rendered, 2 = code error (transpile/eval), 3 = render error, 1 = bad CLI args
//   - stderr: the error message on failure; Strudel's own logs too with --verbose
//   - deterministic: Math.random is seeded (--seed) and every sample/soundfont
//     download is cached on disk (renderer/.cache), so same code + args => same samples
//
// How it works: this mirrors renderPatternAudio() from @strudel/webaudio (the
// browser's "export WAV" path), but on node-web-audio-api's OfflineAudioContext
// instead of the browser one, with the same default sounds strudel.cc preloads.

import { parseArgs } from "node:util";
import { readFileSync, writeFileSync, mkdirSync, existsSync } from "node:fs";
import { createHash } from "node:crypto";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url));
const CACHE_DIR = process.env.STRUDEL_RENDER_CACHE ?? join(HERE, ".cache");
const CDN = "https://strudel.b-cdn.net";

// ---------------------------------------------------------------- CLI
let args;
try {
  ({ values: args } = parseArgs({
    options: {
      in: { type: "string" },
      out: { type: "string" },
      seconds: { type: "string" },
      cycles: { type: "string" },
      sr: { type: "string", default: "44100" },
      seed: { type: "string", default: "0" },
      "segment-cycles": { type: "string", default: "4" },
      verbose: { type: "boolean", default: false },
    },
  }));
  if (!args.out) throw new Error("missing --out");
  if (args.seconds && args.cycles)
    throw new Error("give --seconds or --cycles, not both");
} catch (err) {
  console.error(err.message);
  process.exit(1);
}
const SR = Number(args.sr);

// ---------------------------------------------------------------- logging
// Strudel logs a lot through console.log. Keep stdout clean for the JSON summary,
// and collect anything that looks like a problem into `warnings`.
const warnings = [];
const WARN_RE = /error|unknown|not found|does not exist|could not|failed/i;
const realError = console.error.bind(console);
const sink = (...a) => {
  const msg = a
    .map((x) => (x instanceof Error ? x.message : String(x)))
    .join(" ");
  if (WARN_RE.test(msg) && warnings.length < 50 && !warnings.includes(msg))
    warnings.push(msg);
  if (args.verbose) realError(msg);
};
console.log = console.info = console.debug = console.warn = sink;
console.error = sink;

const fail = (code, msg) => {
  realError(msg);
  process.exit(code);
};

// ---------------------------------------------------------------- determinism
// superdough uses Math.random for noise buffers, reverb impulse responses and
// oscillator phases. Seed it so renders are reproducible.
function mulberry32(a) {
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
Math.random = mulberry32(Number(args.seed));

// ---------------------------------------------------------------- fetch cache
// Every sample, sample map and soundfont comes over HTTP. Cache on disk: faster,
// works offline after the first run, and pins the exact audio files used.
mkdirSync(CACHE_DIR, { recursive: true });
const realFetch = globalThis.fetch;
globalThis.fetch = async (input, init) => {
  const url = typeof input === "string" ? input : (input.url ?? String(input));
  if (!/^https?:/.test(url)) return realFetch(input, init);
  const key = createHash("sha256").update(url).digest("hex");
  const bodyPath = join(CACHE_DIR, key);
  const metaPath = bodyPath + ".json";
  if (existsSync(bodyPath) && existsSync(metaPath)) {
    const meta = JSON.parse(readFileSync(metaPath, "utf8"));
    return new Response(readFileSync(bodyPath), {
      status: 200,
      headers: meta.headers,
    });
  }
  const res = await realFetch(input, init);
  if (!res.ok) return res; // don't cache failures
  const buf = Buffer.from(await res.arrayBuffer());
  const headers = {
    "content-type":
      res.headers.get("content-type") ?? "application/octet-stream",
  };
  writeFileSync(bodyPath, buf);
  writeFileSync(metaPath, JSON.stringify({ url, headers }));
  return new Response(buf, { status: 200, headers });
};

// ---------------------------------------------------------------- web audio + strudel
import * as WAA from "node-web-audio-api";
for (const [k, v] of Object.entries(WAA)) {
  if (k !== "default" && !(k in globalThis)) globalThis[k] = v;
}

// superdough builds reverb impulse responses by running *other* OfflineAudioContexts
// and setting convolver.buffer in their oncomplete callback. In a browser that
// finishes long before the sound plays; offline it races our main render. Track
// every render so we can wait for them before starting ours.
const pendingRenders = new Set();
const realStartRendering = OfflineAudioContext.prototype.startRendering;
OfflineAudioContext.prototype.startRendering = function () {
  const p = realStartRendering.call(this);
  pendingRenders.add(p);
  p.finally(() => pendingRenders.delete(p));
  return p;
};
const nextTick = () => new Promise((r) => setImmediate(r));
async function settleSideRenders() {
  while (pendingRenders.size) {
    await Promise.allSettled([...pendingRenders]);
    await nextTick(); // oncomplete is dispatched via setImmediate after the promise
    await nextTick();
  }
}

const core = await import("@strudel/core");
const mini = await import("@strudel/mini");
const tonal = await import("@strudel/tonal");
const webaudio = await import("@strudel/webaudio");
// The package index pulls in `sfumato` (.sf2 support), which breaks under Node's
// ESM loader. fontloader.mjs is the part that provides the gm_* instruments.
const soundfonts = await import("@strudel/soundfonts/fontloader.mjs");
const { transpiler } = await import("@strudel/transpiler");
await core.evalScope(core, mini, tonal, webaudio, soundfonts);
// UI widgets that strudel.cc's editor (@strudel/codemirror) provides. The transpiler
// rewrites slider(v, min, max) to sliderWithID(id, v, min, max); headless, a slider
// just stays at its initial value. Visual widgets (._pianoroll(), ._scope(), ...)
// are pattern methods registered by @strudel/draw; make them no-ops if missing.
await core.evalScope({
  sliderWithID: (_id, value) => core.pure(value),
});
for (const name of [
  "pianoroll",
  "punchcard",
  "spiral",
  "scope",
  "tscope",
  "fscope",
  "spectrum",
  "wordfall",
  "pitchwheel",
]) {
  for (const n of [name, `_${name}`]) {
    if (!core.Pattern.prototype[n])
      core.Pattern.prototype[n] = function () {
        return this;
      };
  }
}

// Same default sounds strudel.cc preloads (website/src/repl/prebake.mjs).
async function prebake() {
  const opts = { prebake: true };
  await Promise.all([
    webaudio.registerSynthSounds(),
    webaudio.registerZZFXSounds(),
    soundfonts.registerSoundfonts(),
    webaudio.samples(
      `${CDN}/tidal-drum-machines.json`,
      `${CDN}/tidal-drum-machines/machines/`,
      opts,
    ),
    webaudio.samples(`${CDN}/uzu-drumkit.json`, `${CDN}/uzu-drumkit/`, opts),
    webaudio.samples(`${CDN}/piano.json`, `${CDN}/piano/`, opts),
    webaudio.samples(`${CDN}/vcsl.json`, `${CDN}/VCSL/`, opts),
    webaudio.samples(`${CDN}/mridangam.json`, `${CDN}/mrid/`, opts),
    webaudio.samples(
      `${CDN}/uzu-wavetables.json`,
      `${CDN}/uzu-wavetables/`,
      opts,
    ),
  ]);
  await webaudio.aliasBank(`${CDN}/tidal-drum-machines-alias.json`);
}

// ---------------------------------------------------------------- evaluate
async function evaluate(code) {
  let evalError;
  const repl = core.repl({
    transpiler,
    getTime: () => 0,
    onSchedule: () => {},
    onEvalError: (err) => (evalError = err),
  });
  const pattern = await repl.evaluate(code, false);
  if (evalError) throw evalError;
  if (!pattern) throw new Error("code did not produce a pattern");
  return { pattern, cps: repl.scheduler.cps };
}

// ---------------------------------------------------------------- render
// Strudel's exporter (renderPatternAudioInChunks) schedules a chunk, renders up to it,
// suspends, and repeats, so finished notes get cleaned up along the way. We can't do
// that: node-web-audio-api 2.3 allows only one suspend() per render. Rendering the whole
// song in one context instead never frees finished notes, and AudioWorklet sounds
// (supersaw, distort, crush, shape, ...) then make render time grow quadratically.
//
// So: render in independent segments of `segmentCycles`. Each segment gets a fresh
// context, the notes that START in it, and enough extra length for those notes to
// finish plus a reverb/delay tail. Segments are summed into the output (overlap-add).
// Everything per-note is exact; only cross-segment state is approximated (a note
// ringing into the next segment isn't ducked by that segment's kicks, and delay
// feedback is cut after TAIL_SECONDS).
const TAIL_SECONDS = 4;

async function scheduleSegment(
  pattern,
  cps,
  fromCycle,
  toCycle,
  offsetSeconds,
) {
  // Must call superdough in onset order: `cut`, `duck` etc. depend on graph state.
  const haps = pattern
    .queryArc(fromCycle, toCycle, { _cps: cps })
    .filter((h) => h.hasOnset())
    .sort((a, b) => a.whole.begin.valueOf() - b.whole.begin.valueOf());
  let errors = 0;
  for (const hap of haps) {
    hap.ensureObjectValue();
    const t = hap.whole.begin.valueOf() / cps - offsetSeconds;
    const duration = hap.duration / cps;
    try {
      await webaudio.superdough(hap.value, t, duration, cps, t);
    } catch (err) {
      errors++;
      sink(`hap error: ${err.message}`);
    }
  }
  return { count: haps.length, errors };
}

function segmentLength(pattern, cps, fromCycle, toCycle) {
  // seconds needed for every note starting in [fromCycle, toCycle) to finish
  let end = (toCycle - fromCycle) / cps;
  for (const hap of pattern.queryArc(fromCycle, toCycle, { _cps: cps })) {
    if (!hap.hasOnset()) continue;
    const v = typeof hap.value === "object" && hap.value ? hap.value : {};
    const noteEnd =
      (hap.whole.end.valueOf() - fromCycle) / cps + (Number(v.release) || 0);
    end = Math.max(end, noteEnd);
  }
  return end + TAIL_SECONDS;
}

async function renderSegment(pattern, cps, fromCycle, toCycle, maxSeconds) {
  const seconds = Math.min(
    segmentLength(pattern, cps, fromCycle, toCycle),
    maxSeconds,
  );
  const ctx = new OfflineAudioContext(2, Math.ceil(seconds * SR), SR);
  webaudio.setAudioContext(ctx); // also clears superdough's node pool
  webaudio.setSuperdoughAudioController(null); // recreated lazily on the new context
  webaudio.resetGlobalEffects();
  await webaudio.initAudio({}); // sets polyphony etc.; skips worklets outside a browser...
  await webaudio.loadWorklets(); // ...so load them ourselves (shape, crush, coarse, supersaw)
  precreateOrbits(pattern, cps, fromCycle, toCycle);
  const res = await scheduleSegment(
    pattern,
    cps,
    fromCycle,
    toCycle,
    fromCycle / cps,
  );
  await settleSideRenders(); // reverb impulse responses must exist before we render
  const buffer = await ctx.startRendering();
  return { buffer, ...res };
}

async function render(pattern, cps, cycles, segmentCycles) {
  globalThis.window ??= {}; // superdough's reverb writes window.filterNode
  const seconds = cycles / cps;
  const total = Math.ceil(seconds * SR);
  const L = new Float32Array(total);
  const R = new Float32Array(total);
  let haps = 0;
  let hapErrors = 0;
  for (let c = 0; c < cycles; c += segmentCycles) {
    const end = Math.min(c + segmentCycles, cycles);
    const offset = Math.round((c / cps) * SR);
    const seg = await renderSegment(pattern, cps, c, end, seconds - c / cps);
    haps += seg.count;
    hapErrors += seg.errors;
    const sl = seg.buffer.getChannelData(0);
    const sr =
      seg.buffer.numberOfChannels > 1 ? seg.buffer.getChannelData(1) : sl;
    const n = Math.min(sl.length, total - offset);
    for (let i = 0; i < n; i++) {
      L[offset + i] += sl[i];
      R[offset + i] += sr[i];
    }
  }
  const buffer = {
    sampleRate: SR,
    numberOfChannels: 2,
    getChannelData: (ch) => (ch === 0 ? L : R),
  };
  return { buffer, haps, hapErrors, seconds };
}

function precreateOrbits(pattern, cps, fromCycle, toCycle) {
  // superdough creates an orbit the first time a hap plays on it, so a kick on
  // orbit 1 that ducks orbit 2 at t=0 finds nothing to duck. Create them all upfront.
  const controller = webaudio.getSuperdoughAudioController();
  const channels = [webaudio.getDefaultValue("channels")]
    .flat()
    .map((c) => c - 1);
  const orbits = new Set([1]);
  for (const hap of pattern.queryArc(fromCycle, toCycle, { _cps: cps })) {
    const v = hap.value;
    if (v && typeof v === "object") {
      if (v.orbit != null) orbits.add(v.orbit);
      for (const o of [v.duckorbit ?? []].flat()) orbits.add(o);
    }
  }
  for (const o of orbits) patchDuck(controller.getOrbit(o, channels));
}

// Strudel's sidechain (`.duck(orbit)`) runs a JS callback via a ConstantSourceNode's
// onended at t-0.01 and reads the gain's *current* value. Offline, the render
// thread doesn't wait for JS, so ducks land at random times (and t=0 throws).
// Same envelope, but scheduled up front: we track the envelope ourselves to know
// the gain at t instead of reading it live.
function patchDuck(orbit) {
  if (orbit.__deterministicDuck) return;
  orbit.__deterministicDuck = true;
  const events = []; // [{t, v, ramp}] as scheduled on the gain param, in time order
  const valueAt = (t) => {
    let prev = { t: 0, v: 1 };
    for (const e of events) {
      if (e.t > t) {
        if (!e.ramp) return prev.v;
        const frac = (t - prev.t) / (e.t - prev.t);
        return prev.v * Math.pow(e.v / prev.v, frac); // exponential ramp
      }
      prev = e;
    }
    return prev.v;
  };
  orbit.duck = function (t, onsettime = 0, attacktime = 0.1, depth = 1) {
    const gain = this.output.gain;
    const attack = Math.max(attacktime, 0.002);
    t = Math.max(t, 0);
    const curr = valueAt(t);
    const ducked = Math.min(Math.max(1 - Math.sqrt(depth), 0.01), curr);
    gain.cancelScheduledValues(t);
    while (events.length && events[events.length - 1].t >= t) events.pop();
    gain.setValueAtTime(curr, t);
    gain.exponentialRampToValueAtTime(ducked, t + onsettime);
    gain.exponentialRampToValueAtTime(1, t + onsettime + attack);
    events.push(
      { t, v: curr, ramp: false },
      { t: t + onsettime, v: ducked, ramp: true },
      {
        t: t + onsettime + attack,
        v: 1,
        ramp: true,
      },
    );
  };
}

function writeWav16(path, buffer) {
  const L = buffer.getChannelData(0);
  const R = buffer.numberOfChannels > 1 ? buffer.getChannelData(1) : L;
  const n = L.length;
  const out = Buffer.alloc(44 + n * 4);
  out.write("RIFF", 0);
  out.writeUInt32LE(36 + n * 4, 4);
  out.write("WAVE", 8);
  out.write("fmt ", 12);
  out.writeUInt32LE(16, 16);
  out.writeUInt16LE(1, 20); // PCM
  out.writeUInt16LE(2, 22); // stereo
  out.writeUInt32LE(buffer.sampleRate, 24);
  out.writeUInt32LE(buffer.sampleRate * 4, 28);
  out.writeUInt16LE(4, 32);
  out.writeUInt16LE(16, 34);
  out.write("data", 36);
  out.writeUInt32LE(n * 4, 40);
  let peak = 0;
  let sumsq = 0;
  let off = 44;
  for (let i = 0; i < n; i++) {
    const l = L[i];
    const r = R[i];
    peak = Math.max(peak, Math.abs(l), Math.abs(r));
    const m = (l + r) / 2;
    sumsq += m * m;
    for (const s of [l, r]) {
      const c = Math.max(-1, Math.min(1, Number.isFinite(s) ? s : 0));
      out.writeInt16LE(Math.round(c < 0 ? c * 0x8000 : c * 0x7fff), off);
      off += 2;
    }
  }
  writeFileSync(path, out);
  return { peak, rms: Math.sqrt(sumsq / Math.max(n, 1)) };
}

// ---------------------------------------------------------------- main
const t0 = Date.now();
const code = readFileSync(args.in ?? 0, "utf8");
if (!code.trim()) fail(2, "empty code");

try {
  await prebake();
} catch (err) {
  fail(3, `prebake failed (network?): ${err.message}`);
}

let pattern, cps;
try {
  ({ pattern, cps } = await evaluate(code));
} catch (err) {
  fail(2, `code error: ${err?.message ?? err}`);
}
if (!(cps > 0)) fail(2, `invalid tempo (cps=${cps})`);

const cycles = args.cycles
  ? Number(args.cycles)
  : Number(args.seconds ?? 32) * cps;

try {
  const { buffer, haps, hapErrors, seconds } = await render(
    pattern,
    cps,
    cycles,
    Number(args["segment-cycles"]),
  );
  const { peak, rms } = writeWav16(args.out, buffer);
  process.stdout.write(
    JSON.stringify({
      ok: true,
      seconds,
      cps,
      bpm: cps * 60 * 4,
      cycles,
      haps,
      hap_errors: hapErrors,
      warnings,
      peak,
      rms,
      render_ms: Date.now() - t0,
    }) + "\n",
  );
  process.exit(0); // the audio context keeps the event loop alive otherwise
} catch (err) {
  fail(3, `render error: ${err?.stack ?? err}`);
}
