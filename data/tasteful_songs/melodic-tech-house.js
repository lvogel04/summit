// ─── sunrise set · 128 BPM · C minor ───────────────────────
// Original track: melodic tech house. The euphoric closer, hands in the air.
// Signature tricks: a hard-pumping supersaw chord bed, rolling 16th sub-bass,
// a bright plucked lead arp that opens up with a slow filter sweep, crash on the 1.
// Try: unmute the lead octave layer (`_$:` → `$:`) for the last chorus.

setcpm(128 / 4);

const chords = "<Cm9 Abmaj7 Ebmaj7 Bb6>";

// drums
$: s("bd*4")
  .bank("RolandTR909")
  .duck(2)
  .duckdepth(0.9)
  .duckattack(0.25)
  .gain(1.15);
$: s("~ cp ~ cp").bank("RolandTR909").gain(0.6).room(0.4).orbit(2);
$: s("[~ oh]*4").bank("RolandTR909").gain(0.35).orbit(2);
$: s("hh*16")
  .bank("RolandTR909")
  .gain("[0.3 0.1 0.22 0.12]*4")
  .swingBy(1 / 8, 8)
  .orbit(2);
$: s("<cr ~ ~ ~>").bank("RolandTR909").gain(0.3).room(0.5).orbit(2);

// rolling sub: three 16ths after every kick
$: note("<c1 ab0 eb1 bb0>")
  .struct("~ x x x ~ x x x ~ x x x ~ x x x")
  .s("sawtooth, sine")
  .lpf(350)
  .decay(0.1)
  .sustain(0)
  .gain("0 0.8 0.5 0.65".fast(4).mul(0.7))
  .orbit(2);

// pad: supersaw chords, the sidechain does the pumping
$: chord(chords)
  .voicing()
  .s("supersaw")
  .attack(0.05)
  .release(0.5)
  .lpf(2200)
  .gain(0.22)
  .room(0.6)
  .orbit(2);

// lead arp: plucked, filter opens over 16 bars
$: n("0 2 4 7 4 2 [7 9] 4".fast(2))
  .scale("<C4:minor Ab3:major Eb4:major Bb3:major>")
  .s("sawtooth")
  .lpf(sine.range(600, 5000).slow(16))
  .lpq(6)
  .decay(0.12)
  .sustain(0)
  .delay(0.3)
  .delaytime(0.1758)
  .delayfeedback(0.45)
  .gain(0.22)
  .orbit(2);

// lead octave layer for the big moment
_$: n("0 2 4 7 4 2 [7 9] 4".fast(2))
  .scale("<C5:minor Ab4:major Eb5:major Bb4:major>")
  .s("square")
  .lpf(4000)
  .decay(0.1)
  .sustain(0)
  .jux(rev)
  .gain(0.15)
  .orbit(2);
