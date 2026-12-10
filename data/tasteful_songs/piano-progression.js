// ─── one more hour · 126 BPM · D minor ─────────────────────
// Original track: rave house in the Prospa lane. The emotional, chest-tight one.
// Signature tricks: a slow piano progression that hits like a memory,
// a filtered break that opens up over 16 bars, organ stabs, choir "oohs" on top.
// Try: unmute the full piano (`_$:` → `$:`) when the filter is fully open.

setcpm(126 / 4);

// drums
$: s("bd*4")
  .bank("RolandTR909")
  .duck(2)
  .duckdepth(0.75)
  .duckattack(0.25)
  .gain(1.1);
// break: programmed from 909 hits (kick/snare/hat shuffle on top of the house kick)
$: s("[~ ~ ~ bd] [~ ~ bd ~] ~ [~ bd ~ ~], ~ sd:1 ~ [sd:1 ~ ~ sd:1], hh*16")
  .bank("RolandTR909")
  .gain("0.35")
  .hpf(250)
  .swingBy(1 / 8, 8)
  .orbit(2);
// optional sampled break: uncomment the line below if your setup has breaks165 loaded
// $: s("breaks165").loopAt(1).chop(16).hpf(250).gain(0.45).orbit(2);
$: s("~ cp ~ cp").bank("RolandTR909").gain(0.45).room(0.5).orbit(2);

// bass
$: note("<d2 d2 bb1 [c2 a1]>")
  .struct("~ x ~ x x ~ x ~ ~ x ~ x x ~ x ~")
  .s("gm_synth_bass_1")
  .lpf(700)
  .gain(0.8)
  .orbit(2);

// organ: short stabs on the offbeat
$: chord("<Dm7 Dm7 Bbmaj7 [C A7]>")
  .voicing()
  .struct("[~ x]*4")
  .s("gm_drawbar_organ")
  .decay(0.1)
  .sustain(0)
  .hpf(400)
  .gain(0.3)
  .orbit(2);

// piano: one long chord per bar, held
$: chord("<Dm9 Dm9 Bbmaj9 [C6 A7]>")
  .voicing()
  .s("gm_piano")
  .room(0.6)
  .gain(0.45)
  .orbit(2);

// piano melody for the peak
_$: n(
  "<[4 ~ 2 ~ 4 ~ 7 ~] [6 ~ 4 ~ 2 ~ ~ ~] [4 ~ 2 ~ 0 ~ 2 ~] [1 ~ ~ ~ ~ ~ ~ ~]>",
)
  .scale("D5:minor")
  .s("gm_piano")
  .room(0.5)
  .gain(0.5)
  .orbit(2);

// choir oohs
$: chord("<Dm9 ~ Bbmaj9 ~>")
  .voicing()
  .add(note(12))
  .s("gm_voice_oohs")
  .attack(1)
  .release(1.5)
  .room(0.7)
  .gain(0.25)
  .orbit(2);
