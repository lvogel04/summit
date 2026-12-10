// ─── boogie wonder · 126 BPM · A minor ─────────────────────
// Original track: disco tech house. Euphoric, string-led, hands up.
// Signature tricks: rising synth strings that swell into every 4th bar,
// a pumping octave synth bass, layered handclaps, a glockenspiel hook.
// Try: change the "<0 0 0 1>" in the swell's gain to control where the rise hits.

setcpm(126 / 4);

// drums
$: s("bd*4")
  .bank("RolandTR909")
  .duck(2)
  .duckdepth(0.85)
  .duckattack(0.2)
  .gain(1.15);
$: s("~ [cp,cp] ~ [cp,cp]").bank("RolandTR808").gain(0.5).room(0.3).orbit(2);
$: s("~ cp ~ cp").bank("RolandTR909").gain(0.4).orbit(2);
$: s("[~ oh]*4").bank("RolandTR909").gain(0.35).orbit(2);
$: s("hh*16")
  .bank("RolandTR909")
  .gain("[0.3 0.1 0.22 0.1]*4")
  .swingBy(1 / 8, 8)
  .orbit(2);

// octave synth bass
$: note("<a1 a1 f1 [g1 e1]>")
  .struct("~ x x x ~ x x x ~ x x x ~ x x x")
  .add(note("0 12 0 12".fast(4)))
  .s("gm_synth_bass_2")
  .lpf(1000)
  .decay(0.12)
  .sustain(0.2)
  .gain(0.7)
  .orbit(2);

// strings: sustained chords
$: chord("<Am9 Am9 Fmaj7 [G6 E7]>")
  .voicing()
  .s("gm_synth_strings_1")
  .attack(0.1)
  .release(0.5)
  .room(0.5)
  .gain(0.35)
  .orbit(2);

// string swell: rises into bar 4
$: chord("<Am9 Am9 Fmaj7 G6>")
  .voicing()
  .add(note(12))
  .s("gm_synth_strings_1")
  .attack(1.5)
  .release(0.3)
  .gain("<0 0 0 0.45>")
  .orbit(2);

// glockenspiel hook
$: n(
  "<[4 ~ 4 ~ 2 ~ 0 ~] [~ ~ 2 ~ 4 ~ ~ ~] [5 ~ 5 ~ 4 ~ 2 ~] [4 ~ ~ ~ ~ ~ ~ ~]>",
)
  .scale("A5:minor")
  .s("gm_glockenspiel")
  .delay(0.3)
  .delaytime(0.357)
  .delayfeedback(0.35)
  .gain(0.4)
  .orbit(2);
