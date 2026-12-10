// ─── floor shaker · 128 BPM · A minor ──────────────────────
// Original track: UK tech house (Riordan-ish lane). Percussive, relentless groove.
// Signature tricks: a rolling 16th bass with accents, a busy swung percussion bed
// (rims, toms, cowbell), a one-note organ stab hammering the offbeat.
// Try: mute layers one at a time to hear how much the percussion carries the groove.

setcpm(128 / 4);

// drums
$: s("bd*4")
  .bank("RolandTR909")
  .duck(2)
  .duckdepth(0.8)
  .duckattack(0.15)
  .gain(1.2);
$: s("~ cp ~ cp").bank("RolandTR909").gain(0.55).room(0.2).orbit(2);
$: s("[~ oh]*4").bank("RolandTR909").gain(0.3).orbit(2);
$: s("hh*16")
  .bank("RolandTR909")
  .gain(perlin.range(0.12, 0.35))
  .swingBy(1 / 5, 8)
  .hpf(6000)
  .orbit(2);
$: s("~ rim ~ ~ rim ~ ~ rim ~ ~ rim ~ ~ rim ~ ~")
  .bank("RolandTR808")
  .swingBy(1 / 5, 8)
  .gain(0.3)
  .pan(0.7)
  .orbit(2);
$: s("~ ~ ~ ~ ~ ~ mt ~ ~ ~ ~ ~ lt ~ ~ ht")
  .bank("RolandTR808")
  .gain(0.35)
  .pan(0.3)
  .orbit(2);
$: s("~ ~ cb ~ ~ ~ ~ ~ ~ ~ cb ~ ~ ~ ~ ~")
  .bank("RolandTR808")
  .gain(0.2)
  .orbit(2);

// rolling accented bass
$: note("<a1 a1 a1 [c2 g1]>")
  .struct("~ x x x ~ x x x ~ x x x ~ x x x")
  .s("sawtooth")
  .lpf(550)
  .lpenv(2)
  .lpdecay(0.06)
  .decay(0.1)
  .sustain(0)
  .gain("0 0.9 0.4 0.6".fast(4).mul(0.6))
  .orbit(2);

// offbeat one-note organ
$: note("[~ a3]*4")
  .s("gm_drawbar_organ")
  .decay(0.08)
  .sustain(0)
  .hpf(300)
  .gain(0.35)
  .orbit(2);
