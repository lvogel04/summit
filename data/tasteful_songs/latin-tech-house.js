// ─── calle ocho · 125 BPM · G minor ────────────────────────
// Original track: latin tech house. Loud, brassy, a street party at peak time.
// Signature tricks: trumpet stabs in call-and-response with the bass,
// agogo bell pattern, timbale-style tom fills every 4 bars, rolling offbeat bass.
// Try: change the trumpet's .struct() to move the stabs around the beat.

setcpm(125 / 4);

// drums
$: s("bd*4")
  .bank("RolandTR909")
  .duck(2)
  .duckdepth(0.8)
  .duckattack(0.15)
  .gain(1.15);
$: s("~ [cp,sd] ~ [cp,sd]").bank("RolandTR909").gain(0.55).room(0.3).orbit(2);
$: s("[~ oh]*4").bank("RolandTR909").gain(0.3).orbit(2);
$: s("hh*16")
  .bank("RolandTR909")
  .gain("[0.3 0.12 0.22 0.12]*4")
  .swingBy(1 / 7, 8)
  .orbit(2);
$: s("<~ ~ ~ [~ ~ ~ ~ ~ ~ ~ ~ ht ht mt mt lt lt lt ~]>")
  .bank("RolandTR808")
  .gain(0.5)
  .orbit(2);

// agogo: two-tone bell
$: note("g5 ~ d5 ~ g5 d5 ~ d5 ~ ~ g5 ~ d5 ~ g5 ~")
  .s("gm_agogo")
  .gain(0.3)
  .pan(0.7)
  .orbit(2);

// rolling offbeat bass
$: note("<g1 g1 eb1 [f1 d1]>")
  .struct("~ x x x ~ x x x ~ x x x ~ x x x")
  .add(note("0 0 12 0 0 0 7 0 0 0 12 0 0 10 0 0"))
  .s("sawtooth")
  .lpf(600)
  .lpenv(2)
  .lpdecay(0.1)
  .decay(0.12)
  .sustain(0)
  .gain("0 0.85 0.45 0.6".fast(4).mul(0.65))
  .orbit(2);

// trumpet stabs: answer the bass on bars 2 and 4
$: chord("<~ Gm7 ~ [Ebmaj7 D7]>")
  .voicing()
  .struct("~ ~ ~ x ~ x ~ ~ ~ ~ x ~ ~ x ~ ~")
  .s("gm_trumpet")
  .decay(0.2)
  .sustain(0.3)
  .release(0.1)
  .room(0.4)
  .gain(0.45)
  .orbit(2);
