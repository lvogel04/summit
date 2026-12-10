// ─── afterparty · 124 BPM · D minor ────────────────────────
// Original track: groovy tech house. Bouncy, percussive, a little cheeky.
// Signature tricks: a plucky finger-bass hook that answers the kick,
// cowbell + conga-ish tom groove, swung shaker hats, organ stabs on the push.
// Try: change the bass hook notes — keep the rhythm, the groove stays.

setcpm(124 / 4);

// drums
$: s("bd*4")
  .bank("RolandTR909")
  .duck(2)
  .duckdepth(0.7)
  .duckattack(0.2)
  .gain(1.1);
$: s("~ cp ~ [cp ~ ~ cp]").bank("RolandTR909").gain(0.55).room(0.3).orbit(2);
$: s("[~ hh hh hh]*4")
  .bank("RolandTR808")
  .gain("[0 0.3 0.15 0.25]*4")
  .swingBy(1 / 5, 8)
  .hpf(5000)
  .orbit(2);
$: s("[~ oh]*4").bank("RolandTR909").gain(0.28).orbit(2);
$: s("~ ~ cb ~ ~ cb ~ ~ ~ ~ cb ~ ~ ~ ~ ~")
  .bank("RolandTR808")
  .gain(0.25)
  .pan(0.7)
  .orbit(2);
$: s("~ ~ ~ ~ ~ ht ~ mt ~ ~ ~ ~ lt ~ mt ~")
  .bank("RolandTR808")
  .swingBy(1 / 5, 8)
  .gain(0.35)
  .pan(0.35)
  .orbit(2);

// bass hook: the kick asks, the bass answers in the gaps
$: note(
  "<[~ d2 ~ d2 ~ ~ f2 d2 ~ d2 ~ ~ c2 ~ a1 ~] [~ d2 ~ d2 ~ ~ f2 d2 ~ g2 ~ f2 ~ d2 ~ c2]>",
)
  .s("gm_electric_bass_finger")
  .lpf(1400)
  .decay(0.2)
  .sustain(0.2)
  .gain(1.1)
  .orbit(2);
$: note("<d1 d1 bb0 [c1 a0]>")
  .struct("~ x ~ x ~ x ~ x")
  .s("sine")
  .decay(0.2)
  .sustain(0)
  .gain(0.5)
  .orbit(2);

// organ stabs: short, on the last 16th push of the bar
$: chord("<Dm7 Dm7 Bbmaj7 [C7 A7]>")
  .voicing()
  .struct("~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ x ~ x")
  .s("gm_drawbar_organ")
  .decay(0.12)
  .sustain(0)
  .room(0.3)
  .gain(0.4)
  .orbit(2);
