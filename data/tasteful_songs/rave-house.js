// ─── last train home · 127 BPM · C minor ───────────────────
// Original track: UK tech house (Riordan-ish lane). The darker closing-hour roller.
// Signature tricks: a hypnotic one-bar bass loop that never resolves,
// a vowel-chopped hook drifting in delay, crunchy bit-crushed hats, a dub chord tail.
// Try: change the .crush() value on the hats (lower = crunchier).

setcpm(127 / 4);

// drums
$: s("bd*4")
  .bank("RolandTR909")
  .duck(2)
  .duckdepth(0.85)
  .duckattack(0.2)
  .gain(1.2);
$: s("~ cp ~ cp").bank("RolandTR909").gain(0.5).room(0.5).orbit(2);
$: s("hh*16")
  .bank("RolandTR909")
  .gain("[0.3 0.1 0.22 0.1]*4")
  .swingBy(1 / 5, 8)
  .crush(6)
  .hpf(6000)
  .orbit(2);
$: s("[~ oh]*4").bank("RolandTR909").gain(0.25).orbit(2);

// hypnotic bass loop
$: note("c2 ~ c2 c2 ~ eb2 ~ c2 ~ c2 g1 ~ c2 ~ bb1 ~")
  .s("sawtooth")
  .lpf(sine.range(300, 900).slow(16))
  .lpq(8)
  .decay(0.14)
  .sustain(0)
  .distort(1)
  .gain(0.4)
  .orbit(2);

// vowel hook drifting in delay
$: n("<[~ ~ 4 ~ ~ 2 ~ ~] ~ [~ ~ 4 ~ ~ 5 4 ~] ~>")
  .scale("C4:minor")
  .s("sawtooth")
  .vowel("<e o>")
  .decay(0.2)
  .sustain(0)
  .delay(0.5)
  .delaytime(0.354)
  .delayfeedback(0.55)
  .pan(sine.slow(4))
  .gain(0.4)
  .orbit(2);

// dub chord tail
$: chord("<Cm9 ~ ~ ~>")
  .voicing()
  .struct("~ ~ ~ x ~ ~ ~ ~")
  .s("sawtooth")
  .lpf(1500)
  .decay(0.15)
  .sustain(0)
  .delay(0.6)
  .delaytime(0.354)
  .delayfeedback(0.6)
  .room(0.5)
  .gain(0.2)
  .orbit(2);
