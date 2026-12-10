// ─── slap happy · 117 BPM · E minor ────────────────────────
// Original track: nu-disco / funk house. The band is the groove.
// Signature tricks: syncopated slap bass with ghost notes, 16th clavinet chops,
// brass section stabs on the "and", tambourine-style shaker on top.
// Try: change the slap pattern's ~ and x positions to rewrite the funk.

setcpm(117 / 4);

const chords = "<Em9 Em9 A13 [C^7 B7]>";

// drums
$: s("bd ~ ~ ~ bd ~ ~ ~ bd ~ ~ bd bd ~ ~ ~")
  .bank("RolandTR707")
  .duck(2)
  .duckdepth(0.5)
  .duckattack(0.2)
  .gain(1.1);
$: s("~ sd ~ sd").bank("RolandTR707").gain(0.5).room(0.2).orbit(2);
$: s("hh*16")
  .bank("RolandTR707")
  .gain("[0.3 0.1 0.2 0.15]*4")
  .swingBy(1 / 7, 8)
  .hpf(5000)
  .orbit(2);

// slap bass: ghost notes in the gain pattern give the pop/thump feel
$: note("<e1 e1 a1 [c2 b1]>")
  .struct("x ~ x x ~ x ~ x x ~ x ~ ~ x x ~")
  .add(note("0 0 12 0 0 7 0 12 0 0 10 0 0 12 0 0"))
  .s("gm_slap_bass_1")
  .gain("0.9 0 0.5 0.8 0 0.5 0 0.9 0.8 0 0.5 0 0 0.9 0.6 0")
  .orbit(2);

// clav: 16th chord chops, choked short
$: chord(chords)
  .voicing()
  .struct("~ x x ~ x ~ x x ~ x ~ x x ~ x ~")
  .s("gm_clavinet")
  .decay(0.08)
  .sustain(0)
  .hpf(400)
  .gain(0.45)
  .orbit(2);

// brass: two stabs on the offbeat, every other bar
$: chord("<Em9 ~ A13 ~>")
  .voicing()
  .struct("~ ~ ~ x ~ x ~ ~")
  .s("gm_brass_section")
  .decay(0.25)
  .sustain(0.2)
  .room(0.4)
  .gain(0.5)
  .orbit(2);
