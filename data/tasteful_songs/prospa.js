// ─── rave church · 128 BPM · A minor ───────────────────────
// Original track: rave house in the Prospa lane. Euphoric, nostalgic, gospel-tinged.
// Signature tricks: a programmed breakbeat riding on top of a house kick,
// big rave piano stabs, a choir pad that swells in, a snare-roll build every 8 bars.
// Try: mute the kick (`_$:`) for a breaks-only breakdown, then bring it back.

setcpm(128 / 4);

// drums: house kick + chopped break on top
$: s("bd*4")
  .bank("RolandTR909")
  .duck(2)
  .duckdepth(0.8)
  .duckattack(0.2)
  .gain(1.15);
// break: programmed from 909 hits (kick/snare/hat shuffle on top of the house kick)
$: s("[~ ~ ~ bd] [~ ~ bd ~] ~ [~ bd ~ ~], ~ sd:1 ~ [sd:1 ~ ~ sd:1], hh*16")
  .bank("RolandTR909")
  .gain("0.35")
  .hpf(250)
  .swingBy(1 / 8, 8)
  .orbit(2);
// optional sampled break: uncomment the line below if your setup has breaks165 loaded
// $: s("breaks165").loopAt(1).chop(16).hpf(250).gain(0.45).orbit(2);
$: s("~ cp ~ cp").bank("RolandTR909").gain(0.5).room(0.4).orbit(2);
$: s("[~ oh]*4").bank("RolandTR909").gain(0.3).orbit(2);

// snare roll build: last bar of every 8
$: s("<~ ~ ~ ~ ~ ~ ~ [sd*4 sd*8 sd*16 sd*16]>")
  .bank("RolandTR909")
  .gain(saw.range(0.15, 0.7))
  .orbit(2);

// bass: rolling, follows the piano roots
$: note("<a1 a1 f1 [g1 e1]>")
  .struct("~ x x ~ ~ x x ~ ~ x x ~ ~ x x x")
  .s("sawtooth, sine")
  .lpf(450)
  .decay(0.15)
  .sustain(0)
  .gain(0.55)
  .orbit(2);

// rave piano: stabs that push across the bar
$: chord("<Am9 Am9 Fmaj7 [G6 E7]>")
  .voicing()
  .struct("x ~ ~ x ~ ~ x ~ ~ ~ x ~ x ~ ~ ~")
  .s("gm_piano")
  .room(0.5)
  .gain(0.6)
  .orbit(2);

// choir: slow gospel swell
$: chord("<Am9 Am9 Fmaj7 G6>")
  .voicing()
  .s("gm_choir_aahs")
  .attack(0.8)
  .release(1)
  .room(0.6)
  .gain(0.3)
  .orbit(2);
