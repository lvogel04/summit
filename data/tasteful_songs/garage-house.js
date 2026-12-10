// ─── southside · 129 BPM · G minor ─────────────────────────
// Original track: speed garage tech house. Four-to-the-floor with garage swing.
// Signature tricks: a wobbling organ-style bass that sweeps on every note,
// vowel-filtered synth chops that sound like a chopped-up vocal, swung shakers.
// Try: change the vowels in .vowel("<a e i o>") to make the chops "say" something else.

setcpm(129 / 4);

// drums
$: s("bd*4")
  .bank("RolandTR909")
  .duck(2)
  .duckdepth(0.8)
  .duckattack(0.15)
  .gain(1.15);
$: s("~ cp ~ cp").bank("RolandTR909").gain(0.55).room(0.25).orbit(2);
$: s("[~ oh]*4").bank("RolandTR909").gain(0.3).orbit(2);
$: s("hh*16")
  .bank("RolandTR808")
  .gain("[0.25 0.15 0.3 0.15]*4")
  .swingBy(1 / 4, 8)
  .hpf(7000)
  .orbit(2);

// wobble bass: each note sweeps up through the filter
$: note(
  "<[g1 ~ g1 ~ ~ g1 ~ bb1] [g1 ~ g1 ~ ~ d2 ~ c2] [eb1 ~ eb1 ~ ~ eb1 ~ g1] [f1 ~ f1 ~ ~ d1 ~ ~]>",
)
  .s("sawtooth, square")
  .lpf(200)
  .lpenv(5)
  .lpattack(0.08)
  .lpdecay(0.2)
  .lpq(10)
  .decay(0.25)
  .sustain(0.3)
  .distort(0.8)
  .gain(0.35)
  .orbit(2);

// vocal-style chops
$: note("<[g4,bb4,d5] [g4,bb4,d5] [eb4,g4,bb4] [f4,a4,c5]>")
  .struct("~ ~ x ~ ~ x ~ ~ ~ ~ x x ~ ~ x ~")
  .swingBy(1 / 4, 8)
  .s("sawtooth")
  .vowel("<a e i o>")
  .decay(0.12)
  .sustain(0)
  .delay(0.3)
  .delaytime(0.349)
  .delayfeedback(0.35)
  .gain(0.35)
  .orbit(2);
