// ─── hands in the rain · 129 BPM · G minor ─────────────────
// Original track: rave house in the Prospa lane. Festival field, everyone singing.
// Signature tricks: classic rave stab chord (minor 7 played as one short hit),
// stuttering break edits, a big filtered pad lift, sirens of delay on the last bar.
// Try: change the slice numbers in the break to write your own break edits.

setcpm(129 / 4);

const lift = slider(2500, 400, 9000);

// drums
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
$: s("~ cp ~ cp").bank("RolandTR909").gain(0.5).room(0.3).orbit(2);
$: s("[~ oh]*4").bank("RolandTR909").gain(0.3).orbit(2);

// bass: punchy offbeat
$: note("<g1 g1 eb1 [f1 d1]>")
  .struct("[~ x]*4")
  .s("sawtooth, square")
  .lpf(500)
  .lpenv(2)
  .lpdecay(0.1)
  .decay(0.15)
  .sustain(0)
  .gain(0.45)
  .orbit(2);

// rave stab: one-hit minor 7 chord, moved around the bar
$: chord("<Gm7 Gm7 Ebmaj7 [F7 D7]>")
  .voicing()
  .struct("x ~ ~ x ~ ~ x ~ ~ x ~ ~ x ~ x ~")
  .s("square, sawtooth")
  .lpf(2800)
  .decay(0.15)
  .sustain(0)
  .room(0.4)
  .gain(0.25)
  .orbit(2);

// pad lift: open with the slider
$: chord("<Gm9 Gm9 Ebmaj9 F6>")
  .voicing()
  .s("supersaw")
  .attack(0.4)
  .release(1)
  .lpf(lift)
  .room(0.6)
  .gain(0.2)
  .orbit(2);

// delay siren: last bar of every 4
$: note("<~ ~ ~ [~ ~ ~ ~ d5 ~ ~ ~]>")
  .s("square")
  .lpf(2500)
  .delay(0.7)
  .delaytime(0.349)
  .delayfeedback(0.65)
  .gain(0.2)
  .orbit(2);
