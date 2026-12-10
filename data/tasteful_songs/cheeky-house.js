// ─── hold tight · 130 BPM · E minor ────────────────────────
// Original track: UK garage-house (Riordan-ish lane). Swung, cheeky, rave-flavored.
// Signature tricks: a 2-step kick with heavy swing, rave piano stabs on the skip,
// a bouncing square bass, a snare-roll build into every 8th bar.
// Try: change the kick pattern to bd*4 to turn it into straight tech house.

setcpm(130 / 4);

// drums
$: s("bd ~ ~ ~ ~ ~ ~ ~ ~ ~ bd ~ ~ ~ ~ ~")
  .bank("RolandTR909")
  .duck(2)
  .duckdepth(0.7)
  .duckattack(0.15)
  .gain(1.2);
$: s("~ [sd,cp] ~ [sd,cp]").bank("RolandTR909").gain(0.55).room(0.25).orbit(2);
$: s("hh*16")
  .bank("RolandTR909")
  .gain("[0.3 0.1 0.25 0.12]*4")
  .swingBy(1 / 3, 8)
  .hpf(6000)
  .orbit(2);
$: s("~ ~ ~ ~ ~ ~ ~ oh ~ ~ ~ ~ ~ ~ ~ oh")
  .bank("RolandTR909")
  .gain(0.3)
  .orbit(2);
$: s("<~ ~ ~ ~ ~ ~ ~ [sd*8 sd*16]>")
  .bank("RolandTR909")
  .gain(saw.range(0.15, 0.65))
  .orbit(2);

// bouncing bass
$: note(
  "<[e1 ~ ~ e2 ~ ~ e1 ~ ~ ~ g1 ~ ~ e2 ~ ~] [e1 ~ ~ e2 ~ ~ b1 ~ ~ ~ a1 ~ ~ g1 ~ ~]>",
)
  .swingBy(1 / 3, 8)
  .s("square")
  .lpf(400)
  .lpenv(3)
  .lpdecay(0.12)
  .decay(0.25)
  .sustain(0.2)
  .gain(0.4)
  .orbit(2);

// rave piano on the skip
$: chord("<Em9 Em9 Cmaj7 [D6 B7]>")
  .voicing()
  .struct("~ ~ ~ x ~ ~ x ~ ~ ~ ~ x ~ ~ ~ ~")
  .swingBy(1 / 3, 8)
  .s("gm_piano")
  .room(0.4)
  .gain(0.55)
  .orbit(2);
