// ─── warehouse keys · 125 BPM · G minor ────────────────────
// Original track: tech house with piano. Big-room energy, festival-sized hook.
// Signature tricks: offbeat piano chord stabs riding the sidechain, a chunky
// sub+saw bass in the gaps, a filter riser you can drag with the slider.
// Try: pull the cutoff slider down for a breakdown, then slam it back up.

setcpm(125 / 4);

const cutoff = slider(4000, 300, 8000);

// drums
$: s("bd*4")
  .bank("RolandTR909")
  .duck(2)
  .duckdepth(0.75)
  .duckattack(0.2)
  .gain(1.1);
$: s("~ cp ~ cp").bank("RolandTR909").gain(0.65).room(0.35).orbit(2);
$: s("[~ oh]*4").bank("RolandTR909").gain(0.35).orbit(2);
$: s("hh*16")
  .bank("RolandTR909")
  .gain(perlin.range(0.15, 0.4))
  .swingBy(1 / 7, 8)
  .orbit(2);
$: s("<~ ~ ~ [~ ~ ~ ~ ~ ~ ~ ~ ~ ~ sd sd sd sd sd sd]>")
  .bank("RolandTR909")
  .gain("0.2 0.3 0.4 0.5 0.6 0.7")
  .orbit(2);

// bass: sub + saw layer, 16th pattern around the kick
$: note("<g1 g1 eb1 [f1 d1]>")
  .struct("~ ~ x x ~ ~ x ~ ~ ~ x x ~ x ~ x")
  .s("sawtooth, sine")
  .lpf(500)
  .lpq(4)
  .decay(0.18)
  .sustain(0)
  .gain(0.55)
  .orbit(2);

// piano stabs: chord on the offbeats, syncopated push at the end of the bar
$: chord("<Gm9 Gm9 Ebmaj7 [F Dm7]>")
  .voicing()
  .struct("~ x ~ x ~ x ~ ~ ~ x ~ x ~ ~ x ~".slow(2))
  .s("gm_piano")
  .lpf(cutoff)
  .decay(0.3)
  .sustain(0.1)
  .room(0.4)
  .gain(0.55)
  .orbit(2);

// shimmer: high delayed pluck an octave up, every other bar
$: n("<[~ 4 ~ 7] ~ [~ 2 ~ 4] ~>")
  .scale("G4:minor")
  .s("triangle")
  .decay(0.1)
  .sustain(0)
  .delay(0.5)
  .delaytime(0.36)
  .delayfeedback(0.55)
  .pan(sine.slow(3))
  .gain(0.25)
  .orbit(2);
