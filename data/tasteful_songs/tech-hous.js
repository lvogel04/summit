// ─── late checkout · 126 BPM · F minor ─────────────────────
// Original track: tech house. Peak-time, rolling, made for the 2am room.
// Signature tricks: a rolling offbeat bass with 16th ghost notes ("bom-bom-bom"),
// swung shuffled hats, layered clap + snare, a talking vowel-filtered stab.
// Try: move the x's in the bass .struct() to change the roll.

setcpm(126 / 4);

// drums: punchy kick pumping everything else
$: s("bd*4")
  .bank("RolandTR909")
  .duck(2)
  .duckdepth(0.8)
  .duckattack(0.15)
  .gain(1.15);
$: s("~ [cp,sd] ~ [cp,sd]").bank("RolandTR909").gain(0.6).room(0.2).orbit(2);
$: s("[~ oh]*4").bank("RolandTR909").gain(0.3).hpf(3000).orbit(2);
$: s("hh*16")
  .bank("RolandTR909")
  .gain("[0.35 0.12 0.25 0.15]*4")
  .swingBy(1 / 6, 8)
  .hpf(6000)
  .orbit(2);
$: s("~ ~ ~ rim ~ ~ rim ~ ~ rim ~ ~ ~ ~ rim ~")
  .bank("RolandTR909")
  .gain(0.35)
  .pan(0.65)
  .orbit(2);

// rolling bass: misses the kick, ghost notes on the 16ths in between
$: note("<f1 f1 ab1 [eb1 c1]>")
  .struct("~ x x x ~ x x x ~ x x x ~ x x x")
  .add(note("0 0 0 12 0 0 0 0 0 0 0 12 0 0 7 0"))
  .s("sawtooth")
  .lpf(sine.range(280, 700).slow(8))
  .lpenv(2)
  .lpdecay(0.08)
  .decay(0.12)
  .sustain(0)
  .gain("0 0.9 0.45 0.6 0 0.9 0.45 0.6".fast(2).mul(0.7))
  .orbit(2);

// talking stab: vowel filter makes the synth sound like a chopped vocal
$: note("<[f3,ab3,c4] ~ [eb3,g3,bb3] ~>")
  .struct("~ ~ x ~ ~ ~ ~ x ~ ~ x ~ ~ ~ ~ ~")
  .s("square")
  .vowel("<a o e o>")
  .decay(0.15)
  .sustain(0)
  .delay(0.35)
  .delaytime(0.357)
  .delayfeedback(0.4)
  .room(0.3)
  .gain(0.3)
  .orbit(2);
