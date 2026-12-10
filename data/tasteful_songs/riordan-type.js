// ─── gritty postcode · 128 BPM · F minor ───────────────────
// Original track: UK tech / bass house (Riordan-ish lane). Driving, dirty, warehouse-ready.
// Signature tricks: a distorted rolling bass that grinds through a filter envelope,
// garage-swung hats over a straight kick, a rave stab answering every 2 bars.
// Try: raise .distort() on the bass for more grit.

setcpm(128 / 4);

// drums
$: s("bd*4")
  .bank("RolandTR909")
  .duck(2)
  .duckdepth(0.85)
  .duckattack(0.15)
  .gain(1.2);
$: s("~ [cp,sd] ~ [cp,sd]").bank("RolandTR909").gain(0.55).room(0.2).orbit(2);
$: s("hh*16")
  .bank("RolandTR909")
  .gain("[0.3 0.1 0.25 0.12]*4")
  .swingBy(1 / 4, 8)
  .hpf(6500)
  .orbit(2);
$: s("[~ oh]*4").bank("RolandTR909").gain(0.3).orbit(2);

// grinding bass
$: note(
  "<[f1 ~ f1 f1 ~ f1 ~ ab1 f1 ~ f1 ~ eb1 ~ f1 ~] [f1 ~ f1 f1 ~ f1 ~ c2 f1 ~ bb1 ~ ab1 ~ f1 ~]>",
)
  .s("sawtooth")
  .ftype("ladder")
  .lpf(300)
  .lpenv(4)
  .lpdecay(0.12)
  .lpq(10)
  .decay(0.15)
  .sustain(0)
  .distort(2)
  .gain(0.35)
  .orbit(2);

// rave stab answer
$: chord("<~ Fm7 ~ [~ Db7]>")
  .voicing()
  .struct("~ ~ ~ ~ ~ ~ x ~ ~ ~ x ~ ~ ~ ~ ~")
  .s("square, sawtooth")
  .lpf(2500)
  .decay(0.15)
  .sustain(0)
  .delay(0.3)
  .delaytime(0.352)
  .delayfeedback(0.4)
  .room(0.3)
  .gain(0.25)
  .orbit(2);
