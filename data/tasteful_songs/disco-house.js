// ─── mirrorball strings · 120 BPM · A minor ────────────────
// Original track: straight-up disco house. Strings, octave bass, cowbell, the works.
// Signature tricks: the octave-jumping disco bass, string swells on the chord changes,
// offbeat open hats, a cowbell/rim conversation, a short string run every 4 bars.
// Try: mute the kick for a "disco break" and let the strings + bass carry it.

setcpm(120 / 4);

const roots = "<a1 d2 g1 c2>";
const chords = "<Am7 Dm7 G7 C^7>";

// drums
$: s("bd*4")
  .bank("RolandTR808")
  .duck(2)
  .duckdepth(0.6)
  .duckattack(0.2)
  .gain(1.1);
$: s("~ cp ~ cp").bank("RolandTR707").room(0.3).gain(0.5).orbit(2);
$: s("[~ oh]*4").bank("RolandTR707").gain(0.35).orbit(2);
$: s("hh*16")
  .bank("RolandTR707")
  .gain("[0.2 0.08]*8")
  .swingBy(1 / 10, 8)
  .orbit(2);
$: s("~ cb ~ ~ cb ~ ~ cb, ~ ~ rim ~ ~ ~ rim ~")
  .bank("RolandTR808")
  .gain(0.2)
  .pan("0.3 0.7")
  .orbit(2);

// disco octave bass
$: note(roots)
  .struct("x*8")
  .add(note("0 12"))
  .s("gm_electric_bass_finger")
  .decay(0.15)
  .sustain(0.4)
  .gain(0.85)
  .orbit(2);

// string pad, swelling in on each chord
$: chord(chords)
  .voicing()
  .s("gm_string_ensemble_1")
  .attack(0.3)
  .release(0.8)
  .room(0.6)
  .gain(0.45)
  .orbit(2);

// string run: a fast scale climb into every 4th bar
$: n("<~ ~ ~ [~ ~ ~ ~ 0 1 2 3 4 5 6 7 8 9 10 11]>")
  .scale("A4:minor")
  .s("gm_string_ensemble_1")
  .decay(0.1)
  .sustain(0.5)
  .gain(0.4)
  .orbit(2);
