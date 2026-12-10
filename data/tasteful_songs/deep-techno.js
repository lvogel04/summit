// ─── acid rain · 140 BPM · A minor ─────────────────────────
// Original track: same tempo and pump as Fail-safe, rebuilt as acid techno.
// Signature tricks: resonant ladder-filter 303-style line with a slow cutoff sweep,
// rolling 909 kit, sparse delayed stab instead of a chord bed.
// Try: push the resonance slider up, or mute the acid (`_$:`) for a drum break.

setcpm(140 / 4);

const res = slider(18, 2, 28);

// drums: 909 four-on-the-floor, offbeat opens, rim shuffle
$: s("bd*4")
  .bank("RolandTR909")
  .duck(2)
  .duckdepth(0.85)
  .duckattack(0.2)
  .gain(1.15);
$: s("~ cp ~ cp").bank("RolandTR909").room(0.25).gain(0.55).orbit(2);
$: s("[~ oh]*4").bank("RolandTR909").gain(0.35).orbit(2);
$: s("hh*16").bank("RolandTR909").gain("[0.3 0.12 0.22 0.12]*4").orbit(2);
$: s("~ ~ rim ~ ~ rim ~ ~ ~ rim ~ ~ ~ ~ rim ~")
  .bank("RolandTR909")
  .gain(0.3)
  .pan(sine.slow(4))
  .orbit(2);

// acid line: 16 steps, accents in the gain, octave jumps now and then
$: note("a1 a1 a2 a1 c2 a1 g2 a1 a1 e2 a1 a2 c3 a1 g1 [a1 a2]")
  .sometimesBy(0.15, (x) => x.add(note(12)))
  .s("sawtooth")
  .ftype("ladder")
  .lpf(sine.range(300, 2600).slow(16))
  .lpq(res)
  .lpenv(4)
  .lpdecay(0.12)
  .decay(0.15)
  .sustain(0)
  .gain("1 0.7 0.9 0.7 1 0.7 0.9 0.7".fast(2).mul(0.45))
  .distort(1.5)
  .orbit(2);

// stab: one minor chord hit every other bar, washed in delay
$: chord("<Am7 ~ Fmaj7 ~>")
  .voicing()
  .struct("~ ~ ~ x ~ ~ ~ ~")
  .s("supersaw")
  .lpf(2500)
  .decay(0.2)
  .sustain(0)
  .delay(0.6)
  .delaytime(0.321)
  .delayfeedback(0.5)
  .room(0.6)
  .gain(0.25)
  .orbit(2);
