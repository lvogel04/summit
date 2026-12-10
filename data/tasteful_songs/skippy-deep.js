// ─── bubble · 128 BPM · A minor ────────────────────────────
// Original track: bouncy garage tech house. Playful, skippy, made to bubble.
// Signature tricks: a bubbling bass that pings between octaves on the swing,
// skippy hats that drop notes at random, chopped square stabs with a pitch drop.
// Try: change the .degradeBy() amount on the hats to make them skip more or less.

setcpm(128 / 4);

// drums
$: s("bd*4")
  .bank("RolandTR909")
  .duck(2)
  .duckdepth(0.75)
  .duckattack(0.15)
  .gain(1.1);
$: s("~ cp ~ [cp ~ ~ cp]").bank("RolandTR909").gain(0.55).room(0.2).orbit(2);
$: s("hh*16")
  .bank("RolandTR909")
  .degradeBy(0.25)
  .gain("[0.3 0.12 0.25 0.15]*4")
  .swingBy(1 / 3, 8)
  .hpf(6000)
  .orbit(2);
$: s("~ ~ ~ ~ ~ ~ oh ~ ~ ~ ~ ~ ~ ~ oh ~")
  .bank("RolandTR909")
  .gain(0.3)
  .orbit(2);

// bubbling bass: octave pings, swung
$: note("<a1 a1 f1 [g1 e1]>")
  .struct("~ x ~ x x ~ x ~ ~ x ~ x x ~ x ~")
  .add(note("0 0 12 0 12 0 0 7 0 0 12 0 12 0 0 7"))
  .swingBy(1 / 3, 8)
  .s("square")
  .lpf(800)
  .lpenv(3)
  .lpdecay(0.08)
  .decay(0.12)
  .sustain(0)
  .gain(0.4)
  .orbit(2);
$: note("<a0 a0 f0 [g0 e0]>")
  .struct("~ x ~ x ~ x ~ x")
  .s("sine")
  .decay(0.2)
  .sustain(0)
  .gain(0.45)
  .orbit(2);

// square stabs: chord drops a few semitones as it decays
$: chord("<Am7 ~ Fmaj7 [~ E7]>")
  .voicing()
  .struct("~ ~ ~ x ~ ~ x ~")
  .s("square")
  .penv(-5)
  .pdecay(0.1)
  .lpf(2500)
  .decay(0.15)
  .sustain(0)
  .room(0.3)
  .gain(0.25)
  .orbit(2);
