const e=`/* Ebb Tide. A breaking wave cut in a woodblock and printed in indigo on warm paper. */
@plate {
  seed: 26
  frame: { width: 840; height: 560; depth: 560 }
  palette: { ink: "#172e45"; glow: "#f1e4c5"; accent: "#9e4134"; dim: "#e6d4ae" }
}

@var horizon: 0

/* How far the foam cap reaches from the swell's rim toward the barrel. */
@var cap: 0.42

/* An even, clump-free scatter of a copy's index (the R2 sequence). */
@var u: fract(0.5 + 0.7548776662 * index)

@var v: fract(0.5 + 0.5698402910 * index)

/* A third, the golden-ratio sequence, for jitter that does not move with the other two. */
@var w: fract(0.6180339887 * index)

/* The breaker is the disc of its swell with the disc of its barrel cut out. */
@var swell-x: -190

@var swell-y: -70

@var swell-r: 300

@var barrel-r: 200

/* The barrel touches the swell from inside at the lip, this many degrees above level. */
@var lip: 12

@var barrel-x: var(swell-x) + (var(swell-r) - var(barrel-r)) * cos(var(lip) * pi / 180)

@var barrel-y: var(swell-y) + (var(swell-r) - var(barrel-r)) * sin(var(lip) * pi / 180)

/* The breaker is drawn from the lip round its back to where the trough hides it, this bearing. */
@var face: 275

/* The breaker's front, a little above the lip; the lip comes apart in fingers this many degrees back from it. */
@var front: var(lip) + 24

@var finger-span: 62

/* The lip's fingers: how many, where each leaves the swell (back to front, shaken a little off the pattern), and how
   tightly it curls, as a share of the swell's radius: tighter toward the front. */
@var finger-count: 12

@var finger-root: var(front) + var(finger-span) * pow(1 - self[fraction], 0.9) + 3 * (var(w) - 0.5)

@var finger-size: (0.3 - 0.12 * self[fraction]) * (0.8 + 0.4 * var(u))

/* The trough is one great disc below the frame; the low sun stands just clear of the horizon. */
@var trough-x: 230

@var trough-y: -1020

@var trough-r: 900

@var sun-x: 240

/* The whale's back meets the water here; its spout rises from the head. */
@var whale-x: -40

@var whale-y: -46

@var spout-x: var(whale-x) + 58

@var spout-y: var(whale-y) + 31

@var sun-y: var(horizon) + 78

/* The sun's image in the water: its centre's depth below the horizon and its half-height, squashed by the swell. */
@var echo-y: (var(sun-y) - var(horizon)) * 0.45

@var echo-r: 60 * 0.45

/* The swell's slices of the reflection: how many, how deep each is, and how far above the water the circle they are
   cut from is centred, far enough that a slice's edges are level. */
@var slice-count: 23

@var slice: 3

@var far: 20000

@structure {
  ring#paper { radius: 520; filled: true; paint: { fill: "#e6d4ae"; fill-opacity: 1; stroke-width: 0 } }
  | placement#paperRow {}

  /* The sky is gouged in level strokes that thin toward the horizon. */
  spoke#stroke { radius: 900; paint: { stroke: "#172e45"; stroke-width: 2 } }
  | transform#level { transform-phase-z: -90 }
  | linearRepeat#sky { linear-count: 30; linear-step: { y: 9.5 }; linear-align: "start" }
  | placement#skyRow { placement-offset: { x: -450; y: var(horizon) + 14 } }
  #sky[instances] {
    radius: 900 - 120 * var(v)
    instance-offset: { x: 60 * var(u) - 30; y: 9.5 * index }
    paint: { stroke-width: 3.4 * pow(self[fraction], 1.5); stroke-opacity: 0.85 }
  }

  /* A haze of low cloud: long, flat banks of small puffs, cut flat along the bottom, scattered evenly over the sky and
     printed together, faintly, so the gouged lines still show through them. */
  ring#puff { radius: 30; filled: true; paint: { fill: "#f6eed8"; fill-opacity: 1; stroke-width: 0 } }
  | linearRepeat#puffs { linear-count: 14 }
  | clip#cloudBase { clip-angle: 180; clip-phase: 90; clip-inner-radius: 0; clip-outer-radius: 400 }
  | transform#cloudShape {}
  | linearRepeat#clouds { linear-count: 9 }
  | placement#cloudsRow { paint: { opacity: 0.35 } }
  #puffs[instances] {
    radius: 30 * (0.35 + 0.65 * sin(pi * (0.05 + 0.9 * self[fraction]))) * (0.7 + 0.6 * var(u))
    instance-offset: { x: 130 * (2 * self[fraction] - 1) + 12 * (var(v) - 0.5); y: 26 * sin(pi * self[fraction]) + 10 * (var(v) - 0.5) }
  }
  #clouds[instances] {
    transform-scale: 0.55 + 0.6 * var(v)
    transform-aspect-x: 1 + 0.6 * var(u)
    transform-aspect-y: 1 + 0.35 * var(u)
    instance-offset: { x: 820 * var(u) - 410; y: var(horizon) + 70 + 190 * var(v) }
  }

  /* A low sun of concentric cuts. */
  ring#sunDisc { radius: 64; filled: true; paint: { fill: "#e6d4ae"; fill-opacity: 1; stroke-width: 0 } }
  | placement#sunDiscRow { placement-offset: { x: var(sun-x); y: var(sun-y) } }
  ring#sunRing { radius: 60; paint: { stroke: "#9e4134"; stroke-width: 2 } }
  | linearRepeat#sun { linear-count: 9; linear-step: { x: 0 } }
  | placement#sunRow { placement-offset: { x: var(sun-x); y: var(sun-y) } }
  #sun[instances] { radius: 60 - 6.5 * index; paint: { stroke-width: 1.2 + 0.5 * index } }

  /* Low headlands on the horizon, from one flattened hill. */
  arc#hill {
    radius: 100
    sweep: 180
    filled: true
    paint: { fill: "#829c9c"; fill-opacity: 1; stroke-width: 0 }
  }
  | transform#hillShape { transform-aspect-x: 1.6; transform-aspect-y: 0.32 }
  | linearRepeat#headlands { linear-count: 3 }
  | placement#headlandsRow { placement-offset: { y: var(horizon) } }
  #headlands[instances] {
    radius: list(70, 50, 34):nth(index)
    instance-offset: { x: list(150, 330, 395):nth(index); y: 0 }
    paint: { fill: list("#829c9c", "#6b8790", "#4d6f82"):nth(index) }
  }

  /* The sea below the horizon, short strokes that lengthen and darken toward us. */
  ring#sea { radius: 4000; filled: true; paint: { fill: "#e6d4ae"; fill-opacity: 1; stroke-width: 0 } }
  | placement#seaRow { placement-offset: { y: var(horizon) - 4000 } }
  arc#ripple { radius: 60; sweep: 24; paint: { stroke: "#274866"; stroke-width: 2 } }
  | linearRepeat#ripples { linear-count: 190 }
  | placement#ripplesRow {}
  #ripples[instances] {
    radius: 30 + 260 * pow(var(v), 1.5)
    sweep: 10 + 8 * var(u)
    instance-offset: { x: 900 * var(u) - 450; y: var(horizon) - 3 - 240 * pow(var(v), 1.6) - (30 + 260 * pow(var(v), 1.5)) }
    paint: { stroke-width: 0.5 + 2.6 * var(v); stroke-opacity: 0.45 + 0.5 * var(v) }
  }

  /* The sun's reflection: its rings turned over below the horizon and squashed, then cut by the swell into level
     slices, each slid a little sideways, further the nearer it lies. A slice is the rings clipped to a thin band of a
     circle centred far above the water, so its edges are level; the gaps between slices are the troughs. */
  ring#sunEcho { radius: 60; paint: { stroke: "#9e4134"; stroke-width: 2; stroke-opacity: 0.9 } }
  | linearRepeat#sunEchoes { linear-count: 9; linear-step: { x: 0 } }
  | transform#mirror { transform-aspect-y: 0.45 }
  | transform#sway { transform-offset: { y: -var(far) - var(echo-y) } }
  | clip#swellSlice {}
  | linearRepeat#slices { linear-count: var(slice-count); linear-step: { x: 0 } }
  | placement#sunEchoRow { placement-offset: { x: var(sun-x); y: var(horizon) + var(far) } }
  #sunEchoes[instances] { radius: 60 - 6.5 * index; paint: { stroke-width: (1.2 + 0.5 * index) / 0.6 } }
  #slices[instances] {
    instance-offset: { x: (4 + 0.8 * index) * sin(2.4 * index + 1); y: 0 }
    clip-angle: 3
    clip-phase: -90
    clip-inner-radius: var(far) + var(slice) * index
    clip-outer-radius: var(far) + var(slice) * (index + 0.8)
  }

  /* Broken glints trail the reflection toward us, wandering as the water does. */
  arc#glint { radius: 200; sweep: 6; paint: { stroke: "#9e4134"; stroke-width: 2.4 } }
  | linearRepeat#glints { linear-count: 46 }
  | placement#glintsRow { placement-offset: { x: var(sun-x); y: var(horizon) } }
  #glints[instances] {
    radius: 140 + 300 * var(v)
    sweep: 2 + 6 * var(u)
    instance-offset: { x: (60 + 50 * var(v)) * (2 * var(u) - 1) + 14 * sin(9 * var(v)); y: -var(echo-y) - var(echo-r) - 4 - 110 * var(v) - (140 + 300 * var(v)) }
    paint: { stroke-width: 1.2 + 2.4 * var(v); stroke-opacity: 0.9 - 0.5 * var(v) }
  }

  /* A humpback surfaces in the barrel, its flukes raised behind it: cut by hand. */
  svgFragment#whale {
    markup: "<g fill='#172e45'><path d='M 108 0 C 106 15 92 26 68 29 C 42 33 12 34 -16 30 C -20 36 -26 42 -34 44 C -33 38 -33 33 -36 28 C -56 23 -72 12 -86 0 Z'/><path d='M -126 0 C -126 14 -130 26 -136 34 C -124 40 -106 46 -92 62 C -112 60 -126 56 -138 48 C -148 58 -164 66 -184 68 C -172 54 -158 46 -146 38 C -142 26 -140 12 -142 0 Z'/></g><g fill='none' stroke='#f1e4c5' stroke-linecap='round'><path d='M 96 10 C 82 19 54 23 20 24' stroke-width='1.6'/><path d='M 76 4 C 56 12 26 15 -6 15' stroke-width='1.1' stroke='#829c9c'/><path d='M 104 4 C 96 6 88 6 80 4' stroke-width='1.4'/><path d='M -98 59 C -112 54 -126 50 -137 44 C -150 54 -166 62 -180 65' stroke-width='1.3'/><path d='M -132 2 C -132 14 -135 24 -139 32' stroke-width='1' stroke='#829c9c'/></g><circle cx='82' cy='14' r='2.2' fill='#f1e4c5'/><g fill='#f1e4c5'><circle cx='40' cy='27' r='1.2'/><circle cx='46' cy='25' r='0.9'/><circle cx='33' cy='26' r='0.8'/><circle cx='98' cy='17' r='1'/></g><g fill='#172e45'><circle cx='-94' cy='48' r='1.4'/><circle cx='-100' cy='38' r='1.1'/><circle cx='-181' cy='56' r='1.3'/><circle cx='-178' cy='44' r='1'/><circle cx='-96' cy='26' r='0.9'/></g>"
  }
  | placement#whaleRow { placement-offset: { x: var(whale-x); y: var(whale-y) } }

  /* The spout: jets that rise and fall away on either side, then a mist of drops. */
  arc#jet { radius: 20; sweep: 90; paint: { stroke: "#f1e4c5"; stroke-width: 2.2 } }
  | transform#jetTurn {}
  | linearRepeat#jets { linear-count: 10; linear-step: { x: 0 } }
  | placement#jetsRow { placement-offset: { x: var(spout-x); y: var(spout-y) } }
  #jets[instances] {
    radius: 40 + 14 * floor(index / 2)
    sweep: 64 - 7 * floor(index / 2)
    transform-phase-z: (if index % 2 == 0 then 1 else -1) * (90 - (64 - 7 * floor(index / 2)) / 2)
    instance-offset: { x: (if index % 2 == 0 then 1 else -1) * (40 + 14 * floor(index / 2)); y: 0 }
    paint: {
      stroke: list("#172e45", "#3b617c"):nth(floor(index / 2) % 2)
      stroke-width: 2.4 - 0.25 * floor(index / 2)
    }
  }
  ring#mist { radius: 1.6; filled: true; paint: { fill: "#172e45"; fill-opacity: 0.85; stroke-width: 0 } }
  | scatter#mists { scatter-count: 70; scatter-min-distance: 6; scatter-radius: 46; scatter-seed: 7 }
  | placement#mistRow { placement-offset: { x: var(spout-x); y: var(spout-y) + 62 }; placement-aspect-y: 0.55 }
  #mists[instances] { radius: 0.5 + 1.6 * var(v) }

  /* Every circle of the breaker stops at its front, under the last wavelet, before the lip thins to nothing. */
  clip.front {
    clip-angle: var(face) - var(front)
    clip-phase: (var(face) + var(front)) / 2
    clip-inner-radius: 0
    clip-outer-radius: var(swell-r) + 1
  }

  /* The swell, its barrel cut away. */
  ring#swell {
    radius: var(swell-r)
    filled: true
    paint: { fill: "#172e45"; fill-opacity: 1; stroke-width: 0 }
  }
  ring#barrel { radius: var(barrel-r); filled: true }
  | placement#barrelPlace { placement-offset: { x: var(barrel-x) - var(swell-x); y: var(barrel-y) - var(swell-y) } }
  #swell
  | combine#breaker { operand: #barrelPlace; combine-op: "difference" }
  | clip#breakerToLip.front {}
  | placement#breakerRow { placement-offset: { x: var(swell-x); y: var(swell-y) } }

  /* Its inner half printed in a second, paler block. */
  ring#inner {
    radius: (var(swell-r) + var(barrel-r)) / 2
    filled: true
    paint: { fill: "#2c4f6e"; fill-opacity: 1; stroke-width: 0 }
  }
  | placement#innerPlace {
    placement-offset: { x: (var(barrel-x) - var(swell-x)) / 2; y: (var(barrel-y) - var(swell-y)) / 2 }
  }
  #innerPlace
  | combine#innerBlock { operand: #barrelPlace; combine-op: "difference" }
  | clip#innerToLip.front {}
  | placement#innerRow { placement-offset: { x: var(swell-x); y: var(swell-y) } }

  /* Grooves cut between the two circles, all touching at the lip, so they fan into it. */
  ring#groove { radius: var(swell-r); paint: { stroke: "#f1e4c5"; stroke-width: 2 } }
  | linearRepeat#grooves { linear-count: 15; linear-step: { x: 0 } }
  | clip#groovesToLip.front {}
  | placement#groovesRow { placement-offset: { x: var(swell-x); y: var(swell-y) } }
  #grooves[instances] {
    radius: var(swell-r) + (var(barrel-r) - var(swell-r)) * (var(cap) + (0.95 - var(cap)) * index / (count(self:all) - 1))
    instance-offset: { x: (var(barrel-x) - var(swell-x)) * (var(cap) + (0.95 - var(cap)) * index / (count(self:all) - 1)); y: (var(barrel-y) - var(swell-y)) * (var(cap) + (0.95 - var(cap)) * index / (count(self:all) - 1)) }
    paint: {
      stroke: list("#f1e4c5", "#829c9c"):nth(index % 2)
      stroke-width: if index % 2 == 0 then 2.4 else 1.2
    }
  }

  /* The foam cap, inset from the swell's ink rim. */
  ring#capEdge { radius: var(swell-r) + (var(barrel-r) - var(swell-r)) * var(cap); filled: true }
  | placement#capEdgePlace {
    placement-offset: { x: (var(barrel-x) - var(swell-x)) * var(cap); y: (var(barrel-y) - var(swell-y)) * var(cap) }
  }
  ring#capDisc {
    radius: var(swell-r) - 2.5
    filled: true
    paint: { fill: "#f1e4c5"; fill-opacity: 1; stroke-width: 0 }
  }
  | combine#cap {
    operand: #capEdgePlace
    combine-op: "difference"
    paint: { fill: "#f1e4c5"; fill-opacity: 1; stroke-width: 0 }
  }
  | clip#capToLip.front {}
  | placement#capRow { placement-offset: { x: var(swell-x); y: var(swell-y) } }

  /* Pale cuts in the cap, closer together toward the lip as the grooves are. */
  ring#capGroove { radius: var(swell-r); paint: { stroke: "#8fb0c8"; stroke-width: 1.4 } }
  | linearRepeat#capGrooves { linear-count: 3; linear-step: { x: 0 } }
  | clip#capGroovesToLip.front {}
  | placement#capGroovesRow { placement-offset: { x: var(swell-x); y: var(swell-y) } }
  #capGrooves[instances] {
    radius: var(swell-r) + (var(barrel-r) - var(swell-r)) * var(cap) * (index + 1) / (count(self:all) + 1)
    instance-offset: { x: (var(barrel-x) - var(swell-x)) * var(cap) * (index + 1) / (count(self:all) + 1); y: (var(barrel-y) - var(swell-y)) * var(cap) * (index + 1) / (count(self:all) + 1) }
    paint: { stroke-width: 2 - 0.4 * index }
  }

  /* The lip comes apart in fingers. Each is a sliver of the wave's own ink edged in its foam: a disc with a larger disc
     taken out of it, the two circles crossing at the finger's root and its tip, 120 degrees apart, so it grows out of
     the swell from nothing, thickens, and tapers to a point. Its circle touches the swell from inside at the root, so
     it leaves the surface along it and curls tighter, forward and down. */
  ring#fingerBack { radius: 100; filled: true; paint: { fill: "#172e45"; fill-opacity: 1; stroke-width: 0 } }
  ring#fingerHollow { radius: sqrt(10000 + 60 * 60 + 200 * 60 * cos(pi / 3)); filled: true }
  | placement#fingerHollowPlace { placement-offset: { x: -60 } }
  ring#fingerFoam { radius: 100; filled: true; paint: { fill: "#f1e4c5"; fill-opacity: 1; stroke-width: 0 } }
  ring#fingerFoamEdge { radius: sqrt(10000 + 12 * 12 + 200 * 12 * cos(pi / 3)); filled: true }
  | placement#fingerFoamEdgePlace { placement-offset: { x: -12 } }
  #fingerFoam
  | combine#fingerFoamCut { operand: #fingerFoamEdgePlace; combine-op: "difference" }
  #fingerBack
  | combine#fingerCut { operand: #fingerHollowPlace; combine-op: "difference" }
  | ornament#fingerFoamed { ornament: #fingerFoamCut }
  | transform#fingerTurn {}
  | linearRepeat#lipFingers { linear-count: var(finger-count) }
  | placement#lipFingersRow { placement-offset: { x: var(swell-x); y: var(swell-y) } }
  #lipFingers[instances] {
    transform-scale: var(finger-size) * var(swell-r) / 100
    transform-phase-z: var(finger-root) - 60
    instance-offset: { r: var(swell-r) * (1 - var(finger-size)); theta: var(finger-root) }
  }

  /* The swell's ink rim, cut again over the foam. */
  ring#rim { radius: var(swell-r) - 1.2; paint: { stroke: "#172e45"; stroke-width: 2.4 } }
  | clip#rimToLip.front {}
  | placement#rimRow { placement-offset: { x: var(swell-x); y: var(swell-y) } }

  /* Flecks of foam on the dark water. */
  ring#speck { radius: 1.6; filled: true; paint: { fill: "#f1e4c5"; fill-opacity: 0.95; stroke-width: 0 } }
  | scatter#specks { region: #breakerRow; scatter-count: 260; scatter-min-distance: 11; scatter-seed: 5 }
  | placement#specksRow {}
  #specks[instances] { radius: 0.7 + 2 * pow(var(v), 2) }

  /* Spray thrown off ahead of the front. */
  ring#spume { radius: 2; filled: true; paint: { fill: "#172e45"; fill-opacity: 0.9; stroke-width: 0 } }
  | scatter#spray { scatter-count: 80; scatter-min-distance: 7; scatter-radius: 52; scatter-seed: 26 }
  | placement#sprayRow {
    placement-offset: { x: var(swell-x) + (var(swell-r) + 12) * cos((var(front) - 10) * pi / 180); y: var(swell-y) + (var(swell-r) + 12) * sin((var(front) - 10) * pi / 180) }
    placement-aspect-x: 0.7
  }
  #spray[instances] { radius: 0.5 + 2.6 * pow(var(v), 3) }

  /* The trough in the foreground: an ink rim, a band of foam, then concentric swells. */
  ring#trough {
    radius: var(trough-r)
    filled: true
    paint: { fill: "#172e45"; fill-opacity: 1; stroke-width: 0 }
  }
  | placement#troughRow { placement-offset: { x: var(trough-x); y: var(trough-y) } }
  ring#troughCap {
    radius: var(trough-r) - 2.5
    filled: true
    paint: { fill: "#f1e4c5"; fill-opacity: 1; stroke-width: 0 }
  }
  | placement#troughCapRow { placement-offset: { x: var(trough-x); y: var(trough-y) } }
  ring#troughBody {
    radius: var(trough-r) - 15
    filled: true
    paint: { fill: "#172e45"; fill-opacity: 1; stroke-width: 0 }
  }
  | placement#troughBodyRow { placement-offset: { x: var(trough-x); y: var(trough-y) } }
  ring#troughGroove { radius: var(trough-r); paint: { stroke: "#f1e4c5"; stroke-width: 2 } }
  | linearRepeat#troughGrooves { linear-count: 16; linear-step: { x: 0 } }
  | placement#troughGroovesRow { placement-offset: { x: var(trough-x); y: var(trough-y) } }
  #troughGrooves[instances] {
    radius: var(trough-r) - 22 - 9 * index - 0.2 * index * index
    paint: { stroke: list("#f1e4c5", "#829c9c"):nth(index % 2); stroke-width: 2.6 - 0.1 * index }
  }

  /* The grain of the block, and the paper it was pulled on. */
  ring#grain { radius: 1.4; filled: true; paint: { fill: "#765d47"; fill-opacity: 0.22; stroke-width: 0 } }
  | transform#grainFiber { transform-aspect-x: 2.4 }
  | scatter#grains { scatter-count: 360; scatter-min-distance: 22; scatter-radius: 510; scatter-seed: 26 }
  | placement#grainRow {}
  ring#fleck { radius: 2; filled: true; paint: { fill: "#fcf2d4"; fill-opacity: 0.3; stroke-width: 0 } }
  | transform#fleckFiber { transform-aspect-y: 0.3 }
  | scatter#flecks { scatter-count: 360; scatter-min-distance: 22; scatter-radius: 510; scatter-seed: 62 }
  | placement#fleckRow {}

  /* The grain of the plank the block was cut from, printed over everything. */
  ring#block { radius: 510 }
  | streamlines#woodGrain {
    streamlines-draw-source: false
    streamlines-field: { kind: "composite"; components: list( { model: { kind: "uniform"; angle: 3; strength: 1 }; weight: 1 }, { model: { kind: "multipole"; pole-count: 5; pole-radius: 0.62; pole-phase: 17; polarity: "alternating"; strength: 1; falloff: 2.6 }; weight: 0.012 } ) }
    streamlines-seeds: { mode: "spaced"; separation: 0.01; max-lines: 1024 }
    paint: { stroke: "#f6ecd2"; stroke-width: 1.1 }
  }
  | placement#woodGrainRow { paint: { opacity: 0.09; blend: "screen" } }

  output#plate {
    items: #paperRow, #cloudsRow, #skyRow, #headlandsRow, #sunDiscRow, #sunRow, #seaRow, #sunEchoRow, #glintsRow, #ripplesRow, #whaleRow, #jetsRow, #mistRow, #breakerRow, #innerRow, #groovesRow, #specksRow, #capRow, #capGroovesRow, #lipFingersRow, #rimRow, #sprayRow, #troughRow, #troughCapRow, #troughBodyRow, #troughGroovesRow, #grainRow, #fleckRow, #woodGrainRow
  }
}
`;export{e as default};
