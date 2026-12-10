// ─── neon tide · 124 BPM · E minor ─────────────────────────
// Original track: the melodic/progressive cousin; less grit, more shimmer.
// Signature tricks: FM pluck arpeggio over a chord progression, dotted-8th delay,
// glassy FM bell answering phrase, offbeat bass, 16-bar filter swell on the pad.
// Try: mute the kick and bass for a breakdown; the pad swell carries it.

setcpm(124 / 4);

const prog = "<0 -2 -4 -1>"; // scale-degree offsets: i, VI, iv, VII-ish

// drums: soft 909 kick, 707 hats, a clap with a long tail
$: s("bd*4")
  .bank("RolandTR909")
  .lpf(3000)
  .duck(2)
  .duckdepth(0.6)
  .duckattack(0.25)
  .gain(1);
$: s("~ cp").fast(2).bank("RolandTR707").room(0.7).size(0.8).gain(0.4).orbit(2);
$: s("hh*8").bank("RolandTR707").gain("[0.15 0.3]*4").hpf(7000).orbit(2);

// offbeat bass
$: n("[~ 0]*4".add(prog))
  .scale("E1:minor")
  .s("triangle")
  .lpf(600)
  .decay(0.18)
  .sustain(0.2)
  .gain(0.8)
  .orbit(2);

// FM pluck arp
$: n("0 2 4 7 4 2 7 9 4 7 9 11 9 7 4 2".add(prog))
  .scale("E3:minor")
  .s("sine")
  .fm("<2 3>")
  .fmh(1.5)
  .fmdecay(0.08)
  .fmsustain(0)
  .decay(0.15)
  .sustain(0)
  .delay(0.5)
  .delaytime(0.363)
  .delayfeedback(0.45)
  .pan(sine.slow(2))
  .gain(0.35)
  .orbit(2);

// bell: answers every second bar
$: n("<~ [4 ~ 2 ~ 1 ~ ~ ~] ~ [7 ~ 6 ~ 4 ~ ~ ~]>")
  .scale("E5:minor")
  .s("sine")
  .fm(6)
  .fmh(3.5)
  .decay(0.6)
  .sustain(0)
  .room(0.9)
  .gain(0.2)
  .orbit(2);

// pad: slow filter swell over 16 bars
$: n("[0,2,4,6]".add(prog))
  .scale("E3:minor")
  .s("supersaw")
  .attack(0.8)
  .release(2)
  .lpf(sine.range(500, 3500).slow(16))
  .room(0.8)
  .gain(0.12)
  .orbit(2);
