// ─── filter queen · 124 BPM · F minor ──────────────────────
// Original track: disco tech house. A string loop that lives inside a filter.
// Signature tricks: a chopped string section with a slow low-pass sweep,
// octave-jumping disco bass, tech house kick and roll underneath.
// Try: drag the cutoff slider to do the classic filter-house open-up by hand.

setcpm(124 / 4);

const cutoff = slider(1200, 200, 8000);

// drums
$: s("bd*4")
  .bank("RolandTR909")
  .duck(2)
  .duckdepth(0.8)
  .duckattack(0.2)
  .gain(1.15);
$: s("~ cp ~ cp").bank("RolandTR909").gain(0.55).room(0.3).orbit(2);
$: s("[~ oh]*4").bank("RolandTR909").gain(0.35).orbit(2);
$: s("hh*16")
  .bank("RolandTR909")
  .gain("[0.3 0.12 0.22 0.12]*4")
  .swingBy(1 / 8, 8)
  .orbit(2);

// disco octave bass
$: note("<f1 f1 db1 [eb1 c1]>")
  .struct("x*8")
  .add(note("0 12 0 12 0 12 0 12"))
  .s("gm_synth_bass_1")
  .lpf(900)
  .decay(0.12)
  .sustain(0.2)
  .gain(0.8)
  .orbit(2);

// chopped strings: 8th-note stabs, filter does the work
$: chord("<Fm9 Fm9 Dbmaj7 [Eb6 C7]>")
  .voicing()
  .struct("~ x x ~ x ~ x x")
  .s("gm_string_ensemble_1")
  .lpf(cutoff)
  .lpq(4)
  .decay(0.2)
  .sustain(0.3)
  .release(0.1)
  .room(0.4)
  .gain(0.5)
  .orbit(2);

// string run: rising line into every 4th bar
$: n("<~ ~ ~ [~ ~ ~ ~ 0 2 4 5 7 9 11 12]>")
  .scale("F4:minor")
  .s("gm_string_ensemble_1")
  .lpf(cutoff)
  .decay(0.1)
  .sustain(0.5)
  .gain(0.4)
  .orbit(2);
