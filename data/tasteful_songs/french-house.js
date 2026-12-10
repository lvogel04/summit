// ─── velvet filter · 123 BPM · G minor ─────────────────────
// Original track: French filter house. One looped disco chord riff does all the work,
// breathing through a low-pass filter that sweeps open and shut.
// Signature tricks: hard sidechain pump, 16-bar filter sweep on the chord loop,
// funky muted bass, swung 16th hats.
// Try: grab the slider and "ride" the filter by hand like a DJ mixer.

setcpm(123 / 4);

const chords = "<Gm9 Gm9 Eb^7 [F6 D7]>";
const ride = slider(1, 0, 1);

// drums
$: s("bd*4")
  .bank("RolandTR909")
  .duck(2)
  .duckdepth(0.9)
  .duckattack(0.25)
  .gain(1.1);
$: s("~ cp").fast(2).bank("RolandTR909").gain(0.5).room(0.2).orbit(2);
$: s("[~ oh]*4").bank("RolandTR909").gain(0.3).orbit(2);
$: s("hh*16")
  .bank("RolandTR909")
  .gain("[0.25 0.1 0.18 0.1]*4")
  .swingBy(1 / 8, 8)
  .orbit(2);

// the riff: a chopped chord loop pushed into the filter
$: chord(chords)
  .voicing()
  .struct("x ~ x x ~ x ~ x ~ x x ~ x ~ x ~")
  .s("sawtooth, square")
  .lpf(sine.range(400, 5000).slow(16).mul(ride).add(300))
  .lpq(6)
  .decay(0.18)
  .sustain(0.2)
  .gain(0.22)
  .room(0.3)
  .orbit(2);

// bass: short, muted, bouncing between root and octave
$: note("<g1 g1 eb1 [f1 d1]>")
  .struct("x ~ [~ x] ~ x [~ x] ~ x")
  .add(note("<0 0 12 0>/2"))
  .s("gm_electric_bass_finger")
  .decay(0.2)
  .sustain(0.3)
  .gain(0.9)
  .orbit(2);
