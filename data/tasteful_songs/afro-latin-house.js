// ─── selva · 122 BPM · E minor ─────────────────────────────
// Original track: afro / latin tech house. Deep, earthy, jungle at night.
// Signature tricks: kalimba plucks that change every time (random degree picks),
// a dense polyrhythmic tom bed (3 against 4), a long deep sub with slow pitch drops.
// Try: change the .degradeBy() amount to thin out or fill up the kalimba.

setcpm(122 / 4);

// drums
$: s("bd*4")
  .bank("RolandTR909")
  .duck(2)
  .duckdepth(0.8)
  .duckattack(0.25)
  .gain(1.15);
$: s("~ cp ~ cp").bank("RolandTR909").gain(0.4).room(0.6).size(0.8).orbit(2);
$: s("hh*16")
  .bank("RolandTR808")
  .gain("[0.25 0.08 0.18 0.08]*4")
  .swingBy(1 / 6, 8)
  .hpf(7000)
  .pan(sine.range(0.3, 0.7))
  .orbit(2);

// polyrhythm: toms in 3 over the 4/4 kick
$: s("lt ~ mt lt ~ mt lt ~ mt lt ~ mt")
  .bank("RolandTR808")
  .gain("0.4 0 0.25")
  .pan(0.35)
  .orbit(2);
$: s("~ rim ~ ~ rim ~ ~ ~ rim ~ ~ rim ~ ~ ~ ~")
  .bank("RolandTR808")
  .gain(0.3)
  .pan(0.7)
  .orbit(2);

// deep sub: long notes, bends down at the end of each phrase
$: note("<e1 e1 c1 [d1 b0]>")
  .struct("x ~ ~ x ~ ~ x ~ ~ ~ x ~ ~ x ~ ~")
  .s("sine")
  .decay(0.3)
  .sustain(0.2)
  .gain(0.75)
  .orbit(2);

// kalimba: random pentatonic plucks, thinned out
$: n(irand(8).segment(16))
  .scale("E4:minor:pentatonic")
  .degradeBy(0.55)
  .s("gm_kalimba")
  .delay(0.35)
  .delaytime(0.369)
  .delayfeedback(0.45)
  .room(0.4)
  .gain(0.55)
  .orbit(2);

// pad: breathing drone, very low in the mix
$: chord("<Em9 Em9 Cmaj7 D6>")
  .voicing()
  .s("gm_pad_warm")
  .attack(1)
  .release(2)
  .lpf(1500)
  .gain(0.25)
  .orbit(2);
