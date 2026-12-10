// ─── cumbia circuit · 123 BPM · A minor ────────────────────
// Original track: latin tech house. Sun-soaked, rolling, hips first.
// Signature tricks: 3-2 son clave on the rim, conga-style tom pattern,
// a marimba riff that loops in the gaps, a rolling sub under it all.
// Try: flip the clave to 2-3 by swapping the two halves of the rim pattern.

setcpm(123 / 4);

// drums
$: s("bd*4")
  .bank("RolandTR909")
  .duck(2)
  .duckdepth(0.75)
  .duckattack(0.2)
  .gain(1.1);
$: s("~ cp ~ cp").bank("RolandTR909").gain(0.5).room(0.3).orbit(2);
$: s("hh*16")
  .bank("RolandTR808")
  .gain("[0.3 0.1 0.2 0.1]*4")
  .swingBy(1 / 7, 8)
  .hpf(6000)
  .orbit(2);
$: s("[~ oh]*4").bank("RolandTR909").gain(0.25).orbit(2);

// son clave 3-2
$: s("rim ~ ~ rim ~ ~ rim ~ ~ ~ rim ~ rim ~ ~ ~")
  .bank("RolandTR808")
  .gain(0.4)
  .pan(0.65)
  .orbit(2);

// congas: low/mid/high toms played like a tumbadora pattern
$: s("~ ~ mt ~ lt ~ ht ht ~ ~ mt ~ lt ~ ht ~")
  .bank("RolandTR808")
  .swingBy(1 / 7, 8)
  .gain("0.4 0.25")
  .pan("0.35 0.6")
  .orbit(2);

// rolling sub
$: note("<a1 a1 f1 [g1 e1]>")
  .struct("~ x x ~ ~ x x ~ ~ x x ~ ~ x ~ x")
  .s("sine, sawtooth")
  .lpf(380)
  .decay(0.15)
  .sustain(0)
  .gain(0.6)
  .orbit(2);

// marimba riff
$: n("<[0 ~ 2 4 ~ 2 ~ 0 ~ 4 ~ 7 ~ 4 2 ~] [0 ~ 2 4 ~ 2 ~ 0 ~ 5 ~ 4 ~ 2 0 ~]>")
  .scale("A4:minor")
  .s("gm_marimba")
  .room(0.3)
  .gain(0.6)
  .orbit(2);
