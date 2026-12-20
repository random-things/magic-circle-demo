const e=`/*
 * Cathedral face. The west front of a Gothic cathedral, grown from the plate's seed.
 *
 * Every choice is drawn from \`@plate\`'s seed and from nothing else. The seed chooses the kind of front: a harmonic
 * front of twin towers (\`form\` 1); one great west tower standing before the nave, its aisles under lean-to roofs
 * (\`form\` 2); or a screen front without towers, three gables over nave and aisles, gilded with mosaic and divided by
 * pinnacled shafts (\`form\` 3). It chooses how the towers are crowned (a crocketed needle spire, an openwork spire, a
 * flat top of tall pinnacles, or a slate helm), what fills the centre (a rose, a great traceried window, or tiers of
 * arcades), one portal or three, how deep their orders, whether a gallery of kings or a blind arcade runs over them,
 * how pointed every arch is (from round to lancet, one pointing for the whole front, as one master mason would set it
 * out), every width and height, the stone (sandstone, limestone, red sandstone, granite or brick), the hour (dawn,
 * day, golden afternoon, dusk or night) and the side the light falls from.
 *
 * It chooses the tracery of every opening, from families each drawing its own counts and curves: the rose, the lancet
 * pairs, the belfry, the great window's lights, each portal's gable and tympanum, and the towers' small roses.
 *
 * The choices are the variables below, each drawn once from a set (\`sample(…, draw)\`). A part the front does not
 * have is laid and hidden (\`visible\`), so each front is the same graph read differently. The light comes from one
 * side: every tower, buttress, spire and gable is shaded on the other. A node's own paint is a literal, so the colours
 * the seed chooses are each copy's own paint, written on the one copy the scene is laid as (\`#scene[instances]\`).
 *
 *   pnpm --filter @magic-battler/core plate:render examples/cathedral-face.acta
 */
@plate {
  seed: 1
  frame: { width: 1040; height: 1560; depth: 400 }
}

/* ---- The front's plan ---- */
@var form: sample(list(1, 1, 2, 3), draw)

@var ground: -600

@var nw: sample(145..195, draw)

@var aw: sample(105..150, draw)

@var main-h: sample(600..680, draw)

@var top: var(ground) + var(main-h)

/* The aisles' walls, under their roofs where the front shows them (forms 2 and 3). */
@var aisle-top: var(top) - 0.24 * var(main-h)

/* A tower's width and top: the twin towers stand over the aisles; the one west tower is wider and rises higher. */
@var tw: if var(form) == 2 then 1.12 * var(nw) else var(aw)

@var belfry: sample(200..290, draw)

@var tower-top: var(top) + var(belfry) * (if var(form) == 2 then 1.3 else 1)

@var crown: sample(list(1, 1, 2, 3, 4), draw)

@var spire-ratio: sample(1.7..2.8, draw)

@var spire-h: min(var(spire-ratio) * var(tw), 740 - var(tower-top))

@var pin-h: if var(crown) == 3 then 0.95 * var(tw) else 0.32 * var(tw) + 0.18 * var(spire-h)

@var side-x: var(nw) + var(aw) / 2

@var gable: sample(0.5..0.8, draw)

@var gable-h: var(gable) * var(nw) * (if var(form) == 3 then 1.45 else 1)

@var shaft-top: if var(form) == 3 then var(top) + 0.06 * var(main-h) else var(aisle-top) + 0.4 * var(aw)

/* The side the light falls from; \`shade\` is the side away from it, -1 left or 1 right. */
@var light: sample(list(1, 2), draw)

@var shade: if var(light) < 1.5 then -1 else 1

/* ---- The arch every opening is cut to ----
   Two arcs of radius \`pr\` half-widths, each struck from the far springing, meeting \`apex\` half-widths above the
   springing line: \`pr\` = 1 is the round arch, 2 the equilateral, 2.6 a lancet. \`head\` is its path from the left
   springing to the right, a unit half-width wide; \`arch\` the arch on a body long enough to reach below the ground. */
@var pr: sample(list(1, 1.35, 1.7, 2, 2, 2.6), draw)

@var apex: sqrt(2 * var(pr) - 1)

@var head: " A " + var(pr) + " " + var(pr) + " 0 0 0 0 " + var(apex) + " A " + var(pr) + " " + var(pr) + " 0 0 0 1 0"

@var arch: "M -1 -14 L -1 0" + var(head) + " L 1 -14 Z"

/* ---- The storeys ---- */

/* The gallery band, from k0 to k1, and the zone above it the centre fills. */
@var k0: var(ground) + 0.43 * var(main-h)

@var k1: var(ground) + 0.52 * var(main-h)

@var zone-lo: var(k1) + 16

@var zone-hi: var(top) - (if var(form) == 3 then 16 else 52)

@var orn-y: (var(zone-lo) + var(zone-hi)) / 2

@var centre: sample(list(1, 1, 2, 3), draw)

/* The rose: its radius, and its lights, each a lancet \`petal-s\` wide from 0.36 to 0.9 of the radius. */
@var rose-r: min(0.8 * var(nw), 0.5 * (var(zone-hi) - var(zone-lo)))

@var petals: sample(list(8, 12, 16, 20, 24), draw)

@var petal-s: 1.45 / var(petals)

@var petal-l: 0.54 / var(petal-s) - var(apex)

/* The great window: \`gw\` half-wide, its lights \`light-w\` half-wide, springing at \`gw-y\`. */
@var lights: sample(list(3, 4, 5, 6), draw)

@var gw: min(0.72 * var(nw), (var(zone-hi) - var(zone-lo)) / (2.3 + 1.12 * var(apex)))

@var gw-y: var(zone-lo) + 2.3 * var(gw)

@var light-w: 0.78 / var(lights)

/* The arcade tiers: how many, and how many arches in each. */
@var tiers: sample(list(2, 3), draw)

@var tier-h: (var(zone-hi) - var(zone-lo)) / var(tiers)

@var bays: sample(list(5, 7, 9), draw)

@var bay-s: 0.28 * 1.84 * var(nw) / var(bays)

/* The portals: the centre's \`pw\` half-wide, the sides' \`pw2\`; \`orders\` archivolts step in to each door. In a portal's
   own units the outermost order is \`order-max\` half-widths, and its gable peaks \`wim-h\` over the springing. */
@var portals: sample(list(1, 3, 3), draw)

@var orders: sample(list(3, 4, 5, 6), draw)

@var order-max: 1 + 0.17 * var(orders)

@var wim-h: var(order-max) * var(apex) + 1.25

@var pw: min(0.3 * var(nw), 0.5 * var(main-h) / (var(wim-h) + 1.4))

@var portal-y: var(ground) + 0.5 * var(main-h) - var(pw) * var(wim-h)

@var pw2: min(0.27 * var(aw), 0.42 * var(main-h) / (var(wim-h) + 1.4))

@var side-portal-y: var(ground) + 0.42 * var(main-h) - var(pw2) * var(wim-h)

/* The gallery of kings, or a blind arcade in its place. */
@var gallery: sample(list(1, 2, 3), draw)

@var kings: sample(list(5, 7, 9), draw)

@var niche-step: 2 * var(nw) / var(kings)

@var niche-s: 0.3 * var(niche-step)

@var niche-y: var(k1) - 6 - var(niche-s) * var(apex)

@var niche-l: (var(niche-y) - var(k0) - 6) / var(niche-s)

@var king-y: var(niche-y) - 1.1 * var(niche-s)

@var king-l: (var(king-y) - var(k0) - 6) / (0.55 * var(niche-s))

@var blind-step: var(niche-step) / 2

@var blind-s: 0.32 * var(blind-step)

@var blind-y: var(k1) - 7 - 1.4 * var(blind-s) * var(apex)

/* The tower's windows: a pair under a hood at the centre's height, and the belfry, fitted under the tower's top. */
@var belfry-s: min(0.95 * var(tw), (var(tower-top) - var(top) - 34) / (1.25 + 0.46 * var(apex)))

@var belfry-y: var(tower-top) - 18 - var(belfry-s) * 0.46 * var(apex)

@var window-s: min(0.8 * var(tw), (var(zone-hi) - var(zone-lo)) / (0.7 + 0.46 * var(apex)))

/* ---- The tracery of the lesser openings: each part draws its own family, counts and curves ----
   A lancet pair's opening, in its own units, is \`tl-field\`: its lights \`tl-step\` apart, each \`tl-w\` half-wide. The
   belfry's opening is \`bf-field\`, its openings \`bf-step\` apart, \`bf-w\` half-wide. The great window's is \`gw-field\`.
   Each is a path to cut its tracery to. */
@var tl-kind: sample(list(1, 2, 3, 4), draw)

@var tl-n: sample(list(2, 2, 3), draw)

@var tl-step: 0.66 / var(tl-n)

@var tl-w: 0.3 * var(tl-step)

@var tl-field: "M -0.33 -0.53 L -0.33 0 A " + 0.33 * var(pr) + " " + 0.33 * var(pr) + " 0 0 0 0 " + 0.33 * var(apex) + " A " + 0.33 * var(pr) + " " + 0.33 * var(pr) + " 0 0 0 0.33 0 L 0.33 -0.53 Z"

@var bf-kind: sample(list(1, 2, 3), draw)

@var bf-n: sample(list(2, 2, 3), draw)

@var bf-step: 0.72 / var(bf-n)

@var bf-w: 0.33 * var(bf-step)

@var bf-field: "M -0.34 -0.99 L -0.34 0 A " + 0.34 * var(pr) + " " + 0.34 * var(pr) + " 0 0 0 0 " + 0.34 * var(apex) + " A " + 0.34 * var(pr) + " " + 0.34 * var(pr) + " 0 0 0 0.34 0 L 0.34 -0.99 Z"

@var gl-kind: sample(list(1, 2, 3, 4), draw)

@var gl-step: 1.84 / var(lights)

@var gw-field: "M -0.95 -2.09 L -0.95 0 A " + 0.95 * var(pr) + " " + 0.95 * var(pr) + " 0 0 0 0 " + 0.95 * var(apex) + " A " + 0.95 * var(pr) + " " + 0.95 * var(pr) + " 0 0 0 0.95 0 L 0.95 -2.09 Z"

/* The portal's gable and tympanum, in the portal's units. */
@var gable-kind: sample(list(1, 2, 3, 4), draw)

@var tymp-kind: sample(list(1, 2, 3, 4), draw)

@var wim-d: "M " + (0 - var(order-max) - 0.3) + " 0.2 L 0 " + var(wim-h) + " L " + (var(order-max) + 0.3) + " 0.2 Z"

@var tymp-d: "M -1 0" + var(head) + " Z"

/* The towers' windows: a lancet pair, or a small rose; and the one west tower carries the rose itself. */
@var tower-win: sample(list(1, 2), draw)

@var roundel-kind: sample(list(1, 2, 3, 4, 5), draw)

@var roundel-s: min(0.36 * var(tw), 0.42 * (var(zone-hi) - var(zone-lo)))

/* ---- Colour ----
   The stone, 0..1 along its five; each colour cools toward moonlight as \`night\` rises. The hour, 0..1 along its five:
   dawn, day, golden afternoon, dusk, night. Glass takes jewel colours from seeded draws, lit amber at night. */
@var stone: sample(list(1, 2, 3, 4, 5), draw)

@var stone-t: (var(stone) - 1) / 4

@var sky: sample(list(1, 2, 3, 4, 5), draw)

@var sky-t: (var(sky) - 1) / 4

@var night: list(0, 0, 0, 0.3, 1):nth(var(sky) - 1)

@var c-light: mix(ramp(list("#efdcb2", "#f1ece0", "#e6b7a6", "#d6d8d9", "#ece3d2"), var(stone-t)), "#28305a", 0.5 * var(night))

@var c-mid: mix(ramp(list("#d2b483", "#d4ccb8", "#c48b7a", "#a9adb1", "#a8523b"), var(stone-t)), "#28305a", 0.5 * var(night))

@var c-dark: mix(ramp(list("#8e7049", "#8e8674", "#81493c", "#686d74", "#6a2c20"), var(stone-t)), "#151a33", 0.5 * var(night))

@var c-sky: ramp(list("#c9a6c8", "#7fb2dc", "#a9c4d6", "#3b2f5c", "#0b1029"), var(sky-t))

@var c-glow: ramp(list("#ffd6a8", "#e8f2f8", "#f6d79b", "#ef8a55", "#26335f"), var(sky-t))

@var c-sun: ramp(list("#fff0d0", "#fffbe8", "#fff3c4", "#ffd08a", "#f1efe4"), var(sky-t))

@var c-cloud: ramp(list("#f6d2c4", "#ffffff", "#f8e8c8", "#c9707a", "#28304f"), var(sky-t))

@var c-haze: ramp(list(var(c-glow), var(c-sky)), 0.45)

@var c-gold: ramp(list("#d9a933", "#ffcf6a"), var(night))

@var glass-seed: sample(1..1000, draw)

@var tracery: sample(list(1, 2, 3, 4, 5, 6, 7), draw)

/* ---- The sky's and the ornaments' draws ----
   The sun's place, the seeds the stars and clouds are scattered by, and each spirograph line's gear counts and
   pen: the guilloche's, the small rose's, and the gable's loop; and how many slices the kaleidoscope folds. */
@var sun-at: sample(1..800, draw)

@var sun-high: sample(330..620, draw)

@var star-seed: sample(1..100000, draw)

@var cloud-seed: sample(1..100000, draw)

@var guilloche-teeth: sample(list(11, 13, 17, 19, 23), draw)

@var guilloche-roll: sample(list(4, 5, 7, 8), draw)

@var guilloche-pen: sample(0.6..1, draw)

@var rd-teeth: sample(list(5, 7, 11, 13), draw)

@var rd-roll: sample(list(2, 3), draw)

@var rd-pen: sample(0.6..1.3, draw)

@var rd-fold: sample(list(6, 8, 10, 12), draw)

@var loop-teeth: sample(list(7, 11, 13), draw)

@var loop-roll: sample(list(3, 4), draw)

@var loop-pen: sample(0.5..1, draw)

@structure {
  /* =============================== The sky =============================== */

  path#skyField {
    d: "M -520 -780 L 520 -780 L 520 780 L -520 780 Z"
    filled: true
    paint: { fill: "#7fb2dc"; fill-opacity: 1; stroke-width: 0 }
  }
  | placement#skyRow {}

  /* The glow near the horizon: bands stacked up from the ground, each fainter than the one below. */
  path#glowBand {
    d: "M -520 0 L 520 0 L 520 22 L -520 22 Z"
    filled: true
    paint: { fill: "#e8f2f8"; fill-opacity: 0.5; stroke-width: 0 }
  }
  | linearRepeat#glowBands { linear-count: 46; linear-step: { x: 0; y: 22 }; linear-align: "start" }
  | transform#glowBandsAt { transform-offset: { x: 0; y: var(ground) } }
  | placement#glowRow {}

  /* The sun, or the moon, in its halo. */
  ring#sunHalo { radius: 40; filled: true; paint: { fill: "#fffbe8"; fill-opacity: 0.1; stroke-width: 0 } }
  | linearRepeat#sunHalos { linear-count: 12; linear-step: { x: 0; y: 0 }; linear-align: "start" }
  | transform#sunHalosAt { transform-offset: { x: var(sun-at) - 400; y: var(sun-high) } }
  | placement#sunHaloRow {}
  ring#sun { radius: 30; filled: true; paint: { fill: "#fffbe8"; fill-opacity: 1; stroke-width: 0 } }
  | transform#sunAt2 { transform-offset: { x: var(sun-at) - 400; y: var(sun-high) } }
  | placement#sunRow {}

  /* Stars, over the upper sky, at night and faintly at dusk. */
  path#starField {
    d: "M -510 -60 L 510 -60 L 510 770 L -510 770 Z"
    filled: true
    paint: { fill-opacity: 0; stroke-width: 0 }
  }
  | toRegion#starArea {}
  | placement#starFieldRow {}
  ring#star { radius: 1.6; filled: true; paint: { fill: "#fff8e0"; fill-opacity: 1; stroke-width: 0 } }
  | scatter#stars {
    region: #starFieldRow
    scatter-count: 140
    scatter-min-distance: 56
    scatter-seed: var(star-seed)
  }
  | placement#starsRow {}

  /* Clouds: long low banks, scattered over a tall band of sky and then flattened, so they thin out and lie along
     the horizon as they recede; each lit along its upper edge from the light's side. */
  path#cloudBand {
    d: "M -900 0 L 900 0 L 900 1700 L -900 1700 Z"
    filled: true
    paint: { fill-opacity: 0; stroke-width: 0 }
  }
  | toRegion#cloudArea {}
  | placement#cloudBandRow {}
  ring#cloudPuff { radius: 60; filled: true; paint: { fill: "#ffffff"; fill-opacity: 0.4; stroke-width: 0 } }
  | scatter#cloudPuffs {
    region: #cloudBandRow
    scatter-count: 26
    scatter-min-distance: 120
    scatter-seed: var(cloud-seed)
  }
  | transform#cloudPuffsAt { transform-aspect-y: 0.26; transform-offset: { x: 0; y: 90 } }
  | placement#cloudRow {}
  ring#cloudLight { radius: 50; filled: true; paint: { fill: "#ffffff"; fill-opacity: 0.5; stroke-width: 0 } }
  | scatter#cloudLights {
    region: #cloudBandRow
    scatter-count: 26
    scatter-min-distance: 120
    scatter-seed: var(cloud-seed)
  }
  | transform#cloudLightsAt { transform-aspect-y: 0.26; transform-offset: { x: 0 - 10 * var(shade); y: 95 } }
  | placement#cloudLightRow {}

  /* The town beyond, faint in the haze: roofs along the horizon, and trees among them. */
  path#house {
    d: "M -1 -1 L -1 1 L 0 1.9 L 1 1 L 1 -1 Z"
    filled: true
    paint: { fill: "#a9b6c4"; fill-opacity: 1; stroke-width: 0 }
  }
  | linearRepeat#houses { linear-count: 44; linear-step: { x: 24; y: 0 }; linear-align: "center" }
  | transform#housesAt { transform-offset: { x: 0; y: var(ground) } }
  | placement#housesRow {}
  ring#tree { radius: 12; filled: true; paint: { fill: "#97a5b2"; fill-opacity: 1; stroke-width: 0 } }
  | linearRepeat#trees { linear-count: 26; linear-step: { x: 41; y: 0 }; linear-align: "center" }
  | transform#treesAt { transform-offset: { x: 9; y: var(ground) + 6 } }
  | placement#treesRow {}

  /* =============================== One portal ===============================
     A unit half-width wide, springing at its origin: a gable (wimperg) between two pinnacles, the orders of its
     arch stepping in, the tympanum, and the doors under their lintel, a figure on the pier between them. */

  path#wimperg {
    d: "M " + (0 - var(order-max) - 0.3) + " 0.2 L 0 " + var(wim-h) + " L " + (var(order-max) + 0.3) + " 0.2 Z"
    filled: true
    join: "miter"
    paint: { fill: "#f1ece0"; fill-opacity: 1; stroke: "#2b2118"; stroke-opacity: 0.6; stroke-width: 0.03 }
  }
  | placement#wimpergRow {}
  path#wimpergShade {
    d: "M 0 0.2 L 0 " + var(wim-h) + " L " + var(shade) * (var(order-max) + 0.3) + " 0.2 Z"
    filled: true
    paint: { fill: "#000000"; fill-opacity: 0.14; stroke-width: 0 }
  }
  | placement#wimpergShadeRow {}
  ring#wimpergFoil {
    radius: 0.12
    filled: true
    paint: { fill: "#1d3566"; fill-opacity: 1; stroke: "#f1ece0"; stroke-width: 0.03 }
  }
  | radialRepeat#wimpergFoils { repeat-count: sample(list(3, 3, 4, 5)); repeat-radius: 0.13; repeat-phase: 90 }
  | transform#wimpergFoilsAt { transform-offset: { x: 0; y: var(order-max) * var(apex) + 0.44 } }
  | placement#wimpergFoilRow {}

  /* What the gable holds, one of four families the seed chooses: 1. a foiled opening (the row above); 2. blind
     tracery, a star of bowed chords carved over the whole gable and a second star in a roundel over the arch; 3. a
     wheel in a roundel; 4. a woven spirograph line in a roundel. Each is cut to the gable. */
  circulant#gableStar {
    radius: 0.55 * var(wim-h)
    vertices: sample(list(7, 8, 9, 10, 11, 12))
    steps: list(2, 3, 4)
    bow: -0.3..0.5
    phase: 90
    filled: true
    paint: {
      fill: "#8e8674"
      fill-opacity: 0.45
      stroke: "#2b2118"
      stroke-opacity: 0.7
      stroke-width: 0.045
    }
  }
  | transform#gableStarAt { transform-offset: { x: 0; y: 0.2 + 0.42 * (var(wim-h) - 0.2) } }
  | clip#gableStarCut { clip-shape: "path"; clip-d: var(wim-d) }
  | placement#gableStarRow {}
  ring#gableRoundel {
    radius: 0.31
    filled: true
    paint: { fill: "#1d3566"; fill-opacity: 1; stroke: "#2b2118"; stroke-opacity: 0.6; stroke-width: 0.03 }
  }
  | transform#gableRoundelAt { transform-offset: { x: 0; y: var(order-max) * var(apex) + 0.44 } }
  | placement#gableRoundelRow {}
  circulant#gableRosette {
    radius: 0.28
    vertices: sample(list(5, 6, 7, 8, 9))
    steps: list(2, 3)
    bow: -0.5..0.6
    phase: 90
    filled: true
    paint: { fill: "#d9a933"; fill-opacity: 0.85; stroke: "#f1ece0"; stroke-width: 0.03 }
  }
  | transform#gableRosetteAt { transform-offset: { x: 0; y: var(order-max) * var(apex) + 0.44 } }
  | placement#gableRosetteRow {}
  merge#blindGable { items: #gableStarRow, #gableRoundelRow, #gableRosetteRow }
  | linearRepeat#blindGables { linear-count: 1 }
  | placement#blindGableRow {}
  ring#gableWheelGround {
    radius: 0.31
    filled: true
    paint: { fill: "#1d3566"; fill-opacity: 1; stroke: "#2b2118"; stroke-opacity: 0.6; stroke-width: 0.03 }
  }
  | transform#gableWheelGroundAt { transform-offset: { x: 0; y: var(order-max) * var(apex) + 0.44 } }
  | placement#gableWheelGroundRow {}
  gear#gableWheel {
    radius: 0.29
    teeth: sample(list(12, 14, 16, 18, 20, 24))
    tooth-style: sample(list("rounded", "pointed", "trapezoid"))
    addendum: 0.6..1.3
    rim-ratio: 0.72..0.86
    hub-ratio: 0.18..0.3
    bore-ratio: 0.08
    spokes: sample(list(5, 6, 7, 8, 12))
    spoke-width: 0.12..0.3
    spoke-twist: sample(list(0, 0, 15, -25))
    filled: true
    paint: {
      fill: "#f1ece0"
      fill-opacity: 1
      stroke: "#2b2118"
      stroke-opacity: 0.5
      stroke-width: 0.012
    }
  }
  | transform#gableWheelAt { transform-offset: { x: 0; y: var(order-max) * var(apex) + 0.44 } }
  | clip#gableWheelCut { clip-shape: "path"; clip-d: var(wim-d) }
  | placement#gableWheelRow {}
  merge#wheelGable { items: #gableWheelGroundRow, #gableWheelRow }
  | linearRepeat#wheelGables { linear-count: 1 }
  | placement#wheelGableRow {}
  ring#gableLoopGround {
    radius: 0.31
    filled: true
    paint: { fill: "#8e1b2b"; fill-opacity: 1; stroke: "#2b2118"; stroke-opacity: 0.6; stroke-width: 0.03 }
  }
  | transform#gableLoopGroundAt { transform-offset: { x: 0; y: var(order-max) * var(apex) + 0.44 } }
  | placement#gableLoopGroundRow {}
  parametric#gableLoop {
    curve: "spirograph"
    radius: 0.28
    coefficients: { mode: "inside"; fixed-teeth: var(loop-teeth); rolling-teeth: var(loop-roll); pen-offset: var(loop-pen) }
    paint: { stroke: "#f1ece0"; stroke-width: 0.03 }
  }
  | weave#gableLoopWeave { weave-alternate: true; weave-gap: 0.03 }
  | transform#gableLoopAt { transform-offset: { x: 0; y: var(order-max) * var(apex) + 0.44 } }
  | placement#gableLoopRow {}
  merge#loopGable { items: #gableLoopGroundRow, #gableLoopRow }
  | linearRepeat#loopGables { linear-count: 1 }
  | placement#loopGableRow {}
  ring#wimpergCrocket {
    radius: 0.07
    filled: true
    paint: { fill: "#f1ece0"; fill-opacity: 1; stroke: "#2b2118"; stroke-opacity: 0.6; stroke-width: 0.02 }
  }
  | linearRepeat#wimpergCrockets {
    linear-count: 5
    linear-step: { x: (var(order-max) + 0.3) / 6; y: (var(wim-h) - 0.2) / 6 }
    linear-align: "start"
  }
  | transform#wimpergCrocketsAt {
    transform-offset: { x: 0 - (var(order-max) + 0.3) * 5 / 6; y: 0.2 + (var(wim-h) - 0.2) / 6 + 0.05 }
  }
  | radialRepeat#wimpergCrocketPairs { repeat-count: 2; repeat-radius: 0; repeat-reflection: "alternate" }
  | placement#wimpergCrocketsRow {}
  ring#fleuron {
    radius: 0.1
    filled: true
    paint: { fill: "#f1ece0"; fill-opacity: 1; stroke: "#2b2118"; stroke-opacity: 0.6; stroke-width: 0.02 }
  }
  | radialRepeat#fleurons { repeat-count: 3; repeat-radius: 0.1; repeat-phase: 90 }
  | transform#fleuronsAt { transform-offset: { x: 0; y: var(wim-h) + 0.1 } }
  | placement#fleuronRow {}

  /* The pinnacles flanking the gable. */
  path#portalPinnacle {
    d: "M -0.13 -14 L 0.13 -14 L 0.13 " + (0.55 * var(wim-h)) + " L 0 " + (0.55 * var(wim-h) + 1.1) + " L -0.13 " + (0.55 * var(wim-h)) + " Z"
    filled: true
    join: "miter"
    paint: { fill: "#f1ece0"; fill-opacity: 1; stroke: "#2b2118"; stroke-opacity: 0.6; stroke-width: 0.03 }
  }
  | transform#portalPinnacleAt { transform-offset: { x: 0 - var(order-max) - 0.42; y: 0 } }
  | radialRepeat#portalPinnacles { repeat-count: 2; repeat-radius: 0; repeat-reflection: "alternate" }
  | placement#portalPinnaclesRow {}

  /* The orders, stepping in from the outermost, light and shadow in turn. */
  path#order {
    d: var(arch)
    scale: 1.5
    filled: true
    paint: {
      fill: "#f1ece0"
      fill-opacity: 1
      stroke: "#2b2118"
      stroke-opacity: 0.55
      stroke-width: 0.025
    }
  }
  | linearRepeat#orders { linear-count: var(orders); linear-step: { x: 0; y: 0 }; linear-align: "start" }
  | placement#ordersRow {}
  #orders[instances] { scale: var(order-max) - 0.17 * index }

  /* The tympanum, carved in two registers under a mandorla. */
  path#tympanum {
    d: var(arch)
    filled: true
    paint: {
      fill: "#d4ccb8"
      fill-opacity: 1
      stroke: "#2b2118"
      stroke-opacity: 0.55
      stroke-width: 0.025
    }
  }
  | placement#tympanumRow {}
  path#register {
    d: "M -1 -0.012 L 1 -0.012 L 1 0.012 L -1 0.012 Z"
    filled: true
    paint: { fill: "#2b2118"; fill-opacity: 0.35; stroke-width: 0 }
  }
  | transform#registerAt { transform-offset: { x: 0; y: 0.3 } }
  | placement#registerRow {}
  path#apostle {
    d: "M -1 0 L -1 1.6 A 1 1 0 0 0 1 1.6 L 1 0 Z"
    scale: 0.06
    filled: true
    paint: { fill: "#8e8674"; fill-opacity: 1; stroke-width: 0 }
  }
  | linearRepeat#apostles { linear-count: 12; linear-step: { x: 0.155; y: 0 }; linear-align: "center" }
  | transform#apostlesAt { transform-offset: { x: 0; y: 0.04 } }
  | placement#apostlesRow {}
  path#mandorla {
    d: "M 0 -0.34 A 0.4 0.4 0 0 0 0 0.34 A 0.4 0.4 0 0 0 0 -0.34 Z"
    filled: true
    paint: { fill: "#8e8674"; fill-opacity: 1; stroke: "#2b2118"; stroke-opacity: 0.5; stroke-width: 0.02 }
  }
  | transform#mandorlaAt { transform-offset: { x: 0; y: 0.3 + 0.36 + 0.25 * (var(apex) - 1) } }
  | placement#mandorlaRow {}
  ring#halo { radius: 0.085; filled: true; paint: { fill: "#d9a933"; fill-opacity: 1; stroke-width: 0 } }
  | transform#haloAt { transform-offset: { x: 0; y: 0.3 + 0.52 + 0.25 * (var(apex) - 1) } }
  | placement#haloRow {}
  merge#figuredTympanum { items: #registerRow, #apostlesRow, #mandorlaRow, #haloRow }
  | linearRepeat#figuredTympana { linear-count: 1 }
  | placement#figuredTympanumRow {}

  /* Or, as the seed chooses, the tympanum carved with: 2. an interlace of rings, each over and under its
     neighbours; 3. a wheel rising from the lintel like the sun; 4. the lattice of spirals a sunflower lays. */
  ring#tympOrbit { radius: 0.28..0.46; paint: { stroke: "#f1ece0"; stroke-width: 0.05 } }
  | radialRepeat#tympOrbits { repeat-count: sample(list(5, 6, 7, 8, 9, 11)); repeat-radius: 0.34..0.5; repeat-phase: 90 }
  | weave#tympInterlace { weave-across: true; weave-alternate: true; weave-gap: 0.045 }
  | transform#tympOrbitsAt { transform-offset: { x: 0; y: 0.42 * var(apex) } }
  | clip#tympOrbitsCut { clip-shape: "path"; clip-d: var(tymp-d) }
  | placement#tympOrbitsRow {}
  ring#tympBoss {
    radius: 0.1
    filled: true
    paint: { fill: "#d9a933"; fill-opacity: 1; stroke: "#2b2118"; stroke-opacity: 0.5; stroke-width: 0.02 }
  }
  | transform#tympBossAt { transform-offset: { x: 0; y: 0.42 * var(apex) } }
  | placement#tympBossRow {}
  merge#interlaceTympanum { items: #tympOrbitsRow, #tympBossRow }
  | linearRepeat#interlaceTympana { linear-count: 1 }
  | placement#interlaceTympanumRow {}
  gear#tympSun {
    radius: 0.94
    teeth: sample(list(18, 22, 26, 30, 36))
    tooth-style: sample(list("pointed", "rounded", "trapezoid", "pointed"))
    addendum: 0.6..1.6
    rim-ratio: 0.8..0.9
    hub-ratio: 0.22..0.36
    bore-ratio: 0.12
    spokes: sample(list(7, 9, 11, 13, 16))
    spoke-width: 0.12..0.3
    spoke-twist: sample(list(0, 0, 0, 14, -18))
    filled: true
    paint: {
      fill: "#f1ece0"
      fill-opacity: 1
      stroke: "#2b2118"
      stroke-opacity: 0.5
      stroke-width: 0.014
    }
  }
  | clip#tympSunCut { clip-shape: "path"; clip-d: var(tymp-d) }
  | placement#tympSunRow {}
  circulant#tympStar {
    radius: 0.24 * (var(apex) - 0.6)
    vertices: sample(list(5, 6, 7, 8))
    steps: list(2)
    bow: 0..0.6
    phase: 90
    filled: true
    paint: {
      fill: "#d9a933"
      fill-opacity: 1
      stroke: "#2b2118"
      stroke-opacity: 0.5
      stroke-width: 0.014
    }
  }
  | transform#tympStarAt { transform-offset: { x: 0; y: 0.6 * var(apex) + 0.42 } }
  | placement#tympStarRow {}
  merge#sunTympanum { items: #tympSunRow, #tympStarRow }
  | linearRepeat#sunTympana { linear-count: 1 }
  | placement#sunTympanumRow {}
  phyllotaxis#tympSeeds { count: 70..130; radius: 1.05 * var(apex); inner-radius: 0.05..0.2 }
  connect#tympSpirals {
    anchors: #tympSeeds::anchor(points)
    connect-jumps: list(8, 13)
    connect-wrap: false
    paint: { stroke: "#f1ece0"; stroke-width: 0.045 }
  }
  | transform#tympSpiralsAt { transform-offset: { x: 0; y: 0.3 * var(apex) } }
  | clip#tympSpiralsCut { clip-shape: "path"; clip-d: var(tymp-d) }
  | placement#tympSpiralsRow {}
  ring#tympSeed { radius: 0.03; filled: true; paint: { fill: "#d9a933"; fill-opacity: 1; stroke-width: 0 } }
  | anchorInstances#tympSeedDots { anchors: #tympSeeds::anchor(points) }
  | transform#tympSeedDotsAt { transform-offset: { x: 0; y: 0.3 * var(apex) } }
  | clip#tympSeedDotsCut { clip-shape: "path"; clip-d: var(tymp-d) }
  | placement#tympSeedDotsRow {}
  merge#sunflowerTympanum { items: #tympSpiralsRow, #tympSeedDotsRow }
  | linearRepeat#sunflowerTympana { linear-count: 1 }
  | placement#sunflowerTympanumRow {}

  /* The doors, their iron, the lintel, and the pier with its figure. */
  path#doors {
    d: "M -1 -14 L 1 -14 L 1 -0.16 L -1 -0.16 Z"
    filled: true
    paint: { fill: "#4a2e1c"; fill-opacity: 1; stroke: "#1e130b"; stroke-width: 0.025 }
  }
  | placement#doorsRow {}
  path#plank {
    d: "M -0.006 -14 L 0.006 -14 L 0.006 -0.16 L -0.006 -0.16 Z"
    filled: true
    paint: { fill: "#1e130b"; fill-opacity: 0.45; stroke-width: 0 }
  }
  | linearRepeat#planks { linear-count: 9; linear-step: { x: 0.2; y: 0 }; linear-align: "center" }
  | placement#planksRow {}
  path#strap {
    d: "M -0.9 -0.022 L 0.9 -0.022 L 0.9 0.022 L -0.9 0.022 Z"
    filled: true
    paint: { fill: "#17120f"; fill-opacity: 1; stroke-width: 0 }
  }
  | linearRepeat#straps { linear-count: 5; linear-step: { x: 0; y: -0.45 }; linear-align: "start" }
  | transform#strapsAt { transform-offset: { x: 0; y: -0.45 } }
  | placement#strapsRow {}
  path#lintel {
    d: "M -1 -0.2 L 1 -0.2 L 1 0 L -1 0 Z"
    filled: true
    paint: {
      fill: "#f1ece0"
      fill-opacity: 1
      stroke: "#2b2118"
      stroke-opacity: 0.55
      stroke-width: 0.02
    }
  }
  | placement#lintelRow {}
  path#trumeau {
    d: "M -0.09 -14 L 0.09 -14 L 0.09 -0.2 L -0.09 -0.2 Z"
    filled: true
    paint: {
      fill: "#f1ece0"
      fill-opacity: 1
      stroke: "#2b2118"
      stroke-opacity: 0.55
      stroke-width: 0.02
    }
  }
  | placement#trumeauRow {}
  path#pierFigure {
    d: "M -1 -7 L -1 0 A 1 1 0 0 0 1 0 L 1 -7 Z"
    scale: 0.065
    filled: true
    paint: {
      fill: "#d4ccb8"
      fill-opacity: 1
      stroke: "#2b2118"
      stroke-opacity: 0.5
      stroke-width: 0.015
    }
  }
  | transform#pierFigureAt { transform-offset: { x: 0; y: -0.45 } }
  | placement#pierFigureRow {}
  ring#pierHead {
    radius: 0.05
    filled: true
    paint: {
      fill: "#d4ccb8"
      fill-opacity: 1
      stroke: "#2b2118"
      stroke-opacity: 0.5
      stroke-width: 0.015
    }
  }
  | transform#pierHeadAt { transform-offset: { x: 0; y: -0.3 } }
  | placement#pierHeadRow {}

  merge#portal {
    items: #wimpergRow, #wimpergShadeRow, #wimpergFoilRow, #wimpergCrocketsRow, #fleuronRow, #blindGableRow, #wheelGableRow, #loopGableRow, #portalPinnaclesRow, #ordersRow, #tympanumRow, #figuredTympanumRow, #interlaceTympanumRow, #sunTympanumRow, #sunflowerTympanumRow, #doorsRow, #planksRow, #strapsRow, #lintelRow, #trumeauRow, #pierFigureRow, #pierHeadRow
  }

  /* =============================== One pair of lancets under a hood ===============================
     A unit wide (a tower's or an aisle's width), the lancets springing at its origin, leaded, with a foiled oculus
     between their heads. */

  path#hood {
    d: "M -1 -1.45 L -1 0" + var(head) + " L 1 -1.45 Z"
    scale: 0.46
    filled: true
    paint: {
      fill: "#f1ece0"
      fill-opacity: 1
      stroke: "#2b2118"
      stroke-opacity: 0.55
      stroke-width: 0.01
    }
  }
  | placement#hoodRow {}
  path#hoodRecess {
    d: "M -1 -1.6 L -1 0" + var(head) + " L 1 -1.6 Z"
    scale: 0.4
    filled: true
    paint: {
      fill: "#8e8674"
      fill-opacity: 1
      stroke: "#2b2118"
      stroke-opacity: 0.5
      stroke-width: 0.008
    }
  }
  | placement#hoodRecessRow {}
  path#hoodReveal {
    d: "M -1 -1.6 L -1 0" + var(head) + " L 1 -1.6 Z"
    scale: 0.36
    filled: true
    paint: { fill: "#a39c8b"; fill-opacity: 1; stroke-width: 0 }
  }
  | transform#hoodRevealAt { transform-offset: { x: 0 - 0.025 * var(shade); y: -0.01 } }
  | placement#hoodRevealRow {}
  /* Its lights: two or three lancets, leaded. */
  path#lancet {
    d: "M -1 " + (0 - 0.53 / var(tl-w)) + " L -1 0" + var(head) + " L 1 " + (0 - 0.53 / var(tl-w)) + " Z"
    scale: var(tl-w)
    filled: true
    paint: { fill: "#1d3566"; fill-opacity: 1; stroke: "#f1ece0"; stroke-width: 0.018 }
  }
  | linearRepeat#lancets { linear-count: var(tl-n); linear-step: { x: var(tl-step); y: 0 }; linear-align: "center" }
  | placement#lancetsRow {}
  path#lead {
    d: "M " + (0 - var(tl-w)) + " -0.004 L " + var(tl-w) + " -0.004 L " + var(tl-w) + " 0.004 L " + (0 - var(tl-w)) + " 0.004 Z"
    filled: true
    paint: { fill: "#120d0a"; fill-opacity: 0.55; stroke-width: 0 }
  }
  | linearRepeat#leadRows { linear-count: 6; linear-step: { x: 0; y: 0.08 }; linear-align: "start" }
  | transform#leadRowsAt { transform-offset: { x: 0; y: -0.46 } }
  | linearRepeat#leads { linear-count: var(tl-n); linear-step: { x: var(tl-step); y: 0 }; linear-align: "center" }
  | placement#leadsRow {}

  /* Tracery over the lights, one of four families the seed chooses.
     1. Plate tracery: a foiled oculus pierced between the lancets' heads. */
  ring#oculus {
    radius: 0.085
    filled: true
    paint: { fill: "#8e1b2b"; fill-opacity: 1; stroke: "#f1ece0"; stroke-width: 0.018 }
  }
  | transform#oculusAt { transform-offset: { x: 0; y: 0.1 * var(apex) + 0.12 } }
  | placement#oculusRow {}
  ring#oculusFoil {
    radius: 0.03
    filled: true
    paint: { fill: "#1d3566"; fill-opacity: 1; stroke: "#f1ece0"; stroke-width: 0.01 }
  }
  | radialRepeat#oculusFoils { repeat-count: sample(list(3, 4, 5, 6)); repeat-radius: 0.04; repeat-phase: 90 }
  | transform#oculusFoilsAt { transform-offset: { x: 0; y: 0.1 * var(apex) + 0.12 } }
  | placement#oculusFoilsRow {}
  merge#plateTracery { items: #oculusRow, #oculusFoilsRow }
  | linearRepeat#plateTraceries { linear-count: 1 }
  | placement#plateTraceryRow {}

  /* 2. Bar tracery: a circle in the head holding a star of bowed chords, a cusp in each lancet's head. */
  ring#headCircle {
    radius: 0.075 + 0.045 * var(apex)
    filled: true
    paint: { fill: "#1d3566"; fill-opacity: 1; stroke: "#f1ece0"; stroke-width: 0.022 }
  }
  | transform#headCircleAt { transform-offset: { x: 0; y: 0.13 * var(apex) + 0.11 } }
  | placement#headCircleRow {}
  circulant#headStar {
    radius: 0.07 + 0.042 * var(apex)
    vertices: sample(list(5, 6, 7, 8, 9))
    steps: list(2, 3)
    bow: -0.4..0.6
    phase: 90
    filled: true
    paint: { fill: "#8e1b2b"; fill-opacity: 0.85; stroke: "#f1ece0"; stroke-width: 0.014 }
  }
  | transform#headStarAt { transform-offset: { x: 0; y: 0.13 * var(apex) + 0.11 } }
  | placement#headStarRow {}
  ring#lancetCusp {
    radius: 0.24 * var(tl-w)
    filled: true
    paint: { fill: "#d9a933"; fill-opacity: 1; stroke: "#f1ece0"; stroke-width: 0.01 }
  }
  | radialRepeat#lancetCuspFoils { repeat-count: 3; repeat-radius: 0.3 * var(tl-w); repeat-phase: 90 }
  | transform#lancetCuspsAt { transform-offset: { x: 0; y: var(tl-w) * (var(apex) - 0.75) } }
  | linearRepeat#lancetCusps { linear-count: var(tl-n); linear-step: { x: var(tl-step); y: 0 }; linear-align: "center" }
  | placement#lancetCuspsRow {}
  merge#barTracery { items: #headCircleRow, #headStarRow, #lancetCuspsRow }
  | linearRepeat#barTraceries { linear-count: 1 }
  | placement#barTraceryRow {}

  /* 3. Intersecting tracery: the whole opening glazed, in columns of colour, and over it an arch struck from every
     mullion and jamb across two lights, so that their heads cross into lozenges. */
  path#twPane {
    d: "M " + (0 - 0.25 * var(tl-step)) + " -0.6 L " + 0.25 * var(tl-step) + " -0.6 L " + 0.25 * var(tl-step) + " 0.8 L " + (0 - 0.25 * var(tl-step)) + " 0.8 Z"
    filled: true
    paint: { fill: "#1d3566"; fill-opacity: 1; stroke-width: 0 }
  }
  | linearRepeat#twPanes {
    linear-count: 2 * var(tl-n)
    linear-step: { x: 0.5 * var(tl-step); y: 0 }
    linear-align: "center"
  }
  | clip#twPanesCut { clip-shape: "path"; clip-d: var(tl-field) }
  | placement#twPanesRow {}
  path#twFieldLead {
    d: "M -0.4 -0.003 L 0.4 -0.003 L 0.4 0.003 L -0.4 0.003 Z"
    filled: true
    paint: { fill: "#120d0a"; fill-opacity: 0.5; stroke-width: 0 }
  }
  | linearRepeat#twFieldLeads { linear-count: 16; linear-step: { x: 0; y: 0.075 }; linear-align: "start" }
  | transform#twFieldLeadsAt { transform-offset: { x: 0; y: -0.46 } }
  | clip#twFieldLeadsCut { clip-shape: "path"; clip-d: var(tl-field) }
  | placement#twFieldLeadsRow {}
  path#twArc {
    d: "M -1 " + (0 - 0.6 / var(tl-step)) + " L -1 0" + var(head) + " L 1 " + (0 - 0.6 / var(tl-step))
    scale: var(tl-step)
    filled: false
    join: "miter"
    paint: { stroke: "#f1ece0"; stroke-width: 0.024 }
  }
  | linearRepeat#twArcs { linear-count: var(tl-n) + 1; linear-step: { x: var(tl-step); y: 0 }; linear-align: "center" }
  | clip#twArcsCut { clip-shape: "path"; clip-d: var(tl-field) }
  | placement#twArcsRow {}
  merge#intersectTracery { items: #twPanesRow, #twFieldLeadsRow, #twArcsRow }
  | linearRepeat#intersectTraceries { linear-count: 1 }
  | placement#intersectTraceryRow {}

  /* 4. Net tracery: the opening a web of stone cells, each its own pane. */
  path#twStone { d: var(tl-field); filled: true; paint: { fill: "#f1ece0"; fill-opacity: 1; stroke-width: 0 } }
  | placement#twStoneRow {}
  ring#twNetDisc { radius: 74; filled: true; paint: { fill-opacity: 0; stroke-width: 0 } }
  | voronoi#twNet {
    voronoi-distribution: sample(list("poisson", "rings", "phyllotaxis", "poisson"))
    voronoi-count: 26..60
    voronoi-relax: 2
    voronoi-filled: true
    voronoi-wall-thickness: 2.6
    voronoi-corner-radius: 0.8
    voronoi-draw-source: false
    paint: { fill: "#1b3a8a"; fill-opacity: 1; stroke-width: 0 }
  }
  | transform#twNetSize { transform-scale: 0.01 }
  | clip#twNetCut { clip-shape: "path"; clip-d: var(tl-field) }
  | placement#twNetRow {}
  merge#netTracery { items: #twStoneRow, #twNetRow }
  | linearRepeat#netTraceries { linear-count: 1 }
  | placement#netTraceryRow {}
  path#sill {
    d: "M -0.47 -0.7 L 0.47 -0.7 L 0.47 -0.64 L -0.47 -0.64 Z"
    filled: true
    paint: {
      fill: "#f1ece0"
      fill-opacity: 1
      stroke: "#2b2118"
      stroke-opacity: 0.55
      stroke-width: 0.008
    }
  }
  | placement#sillRow {}

  merge#twinWindow {
    items: #hoodRow, #hoodRecessRow, #hoodRevealRow, #lancetsRow, #leadsRow, #plateTraceryRow, #barTraceryRow, #intersectTraceryRow, #netTraceryRow, #sillRow
  }

  /* =============================== One belfry ===============================
     A unit wide: two tall openings under a hood, louvred against the weather, a shaft between them. */

  path#belfryHood {
    d: "M -1 -2.6 L -1 0" + var(head) + " L 1 -2.6 Z"
    scale: 0.46
    filled: true
    paint: {
      fill: "#f1ece0"
      fill-opacity: 1
      stroke: "#2b2118"
      stroke-opacity: 0.55
      stroke-width: 0.01
    }
  }
  | placement#belfryHoodRow {}
  path#belfryRecess {
    d: "M -1 -2.9 L -1 0" + var(head) + " L 1 -2.9 Z"
    scale: 0.4
    filled: true
    paint: {
      fill: "#8e8674"
      fill-opacity: 1
      stroke: "#2b2118"
      stroke-opacity: 0.5
      stroke-width: 0.008
    }
  }
  | placement#belfryRecessRow {}
  path#belfryReveal {
    d: "M -1 -2.9 L -1 0" + var(head) + " L 1 -2.9 Z"
    scale: 0.36
    filled: true
    paint: { fill: "#a39c8b"; fill-opacity: 1; stroke-width: 0 }
  }
  | transform#belfryRevealAt { transform-offset: { x: 0 - 0.025 * var(shade); y: -0.01 } }
  | placement#belfryRevealRow {}
  path#opening {
    d: "M -1 " + (0 - 1 / var(bf-w)) + " L -1 0" + var(head) + " L 1 " + (0 - 1 / var(bf-w)) + " Z"
    scale: var(bf-w)
    filled: true
    paint: { fill: "#17110c"; fill-opacity: 1; stroke: "#f1ece0"; stroke-width: 0.016 }
  }
  | linearRepeat#openings { linear-count: var(bf-n); linear-step: { x: var(bf-step); y: 0 }; linear-align: "center" }
  | placement#openingsRow {}
  path#louvre {
    d: "M " + (0 - 0.96 * var(bf-w)) + " -0.014 L " + 0.96 * var(bf-w) + " 0.004 L " + 0.96 * var(bf-w) + " 0.014 L " + (0 - 0.96 * var(bf-w)) + " -0.004 Z"
    filled: true
    paint: { fill: "#8e8674"; fill-opacity: 1; stroke-width: 0 }
  }
  | linearRepeat#louvreRows { linear-count: 10; linear-step: { x: 0; y: 0.085 }; linear-align: "start" }
  | transform#louvreRowsAt { transform-offset: { x: 0; y: -0.92 } }
  | linearRepeat#louvres { linear-count: var(bf-n); linear-step: { x: var(bf-step); y: 0 }; linear-align: "center" }
  | placement#louvresRow {}

  /* Over the openings, one of three families the seed chooses: nothing but the hood; a wheel in the head; or no
     openings at all, but one opening screened with a lattice of pierced stars. */
  ring#bellWheelGround {
    radius: 0.08 + 0.035 * var(apex)
    filled: true
    paint: { fill: "#17110c"; fill-opacity: 1; stroke: "#f1ece0"; stroke-width: 0.014 }
  }
  | transform#bellWheelGroundAt { transform-offset: { x: 0; y: 0.13 * var(apex) + 0.1 } }
  | placement#bellWheelGroundRow {}
  gear#bellWheel {
    radius: 0.85 * (0.08 + 0.035 * var(apex))
    teeth: sample(list(10, 12, 14, 16, 18))
    tooth-style: sample(list("rounded", "pointed", "trapezoid"))
    addendum: 0.8..1.4
    rim-ratio: 0.72..0.84
    hub-ratio: 0.2..0.32
    bore-ratio: 0.1
    spokes: sample(list(4, 5, 6, 8))
    spoke-width: 0.15..0.3
    spoke-twist: sample(list(0, 0, 20, -20))
    filled: true
    paint: {
      fill: "#f1ece0"
      fill-opacity: 1
      stroke: "#2b2118"
      stroke-opacity: 0.5
      stroke-width: 0.004
    }
  }
  | transform#bellWheelAt { transform-offset: { x: 0; y: 0.13 * var(apex) + 0.1 } }
  | placement#bellWheelRow {}
  merge#wheelBelfry { items: #bellWheelGroundRow, #bellWheelRow }
  | linearRepeat#wheelBelfries { linear-count: 1 }
  | placement#wheelBelfryRow {}
  path#screenField {
    d: var(bf-field)
    filled: true
    paint: { fill: "#17110c"; fill-opacity: 1; stroke: "#f1ece0"; stroke-width: 0.016 }
  }
  | placement#screenFieldRow {}
  circulant#screenStar {
    radius: 0.08
    vertices: sample(list(6, 8, 8, 12))
    steps: list(2, 3)
    bow: -0.3..0.4
    phase: 90
    filled: false
    paint: { stroke: "#f1ece0"; stroke-width: 0.016 }
  }
  | latticeRepeat#screenStars {
    lattice-u: { x: 0.16; y: 0 }
    lattice-v: { x: 0.08; y: 0.1386 }
    lattice-offset: { x: 0; y: -0.35 }
    lattice-radius: 1.05
  }
  | clip#screenCut { clip-shape: "path"; clip-d: var(bf-field) }
  | placement#screenStarsRow {}
  merge#screenBelfry { items: #screenFieldRow, #screenStarsRow }
  | linearRepeat#screenBelfries { linear-count: 1 }
  | placement#screenBelfryRow {}

  path#belfryShaft {
    d: "M -0.018 -1.0 L 0.018 -1.0 L 0.018 0.12 L -0.018 0.12 Z"
    filled: true
    paint: {
      fill: "#f1ece0"
      fill-opacity: 1
      stroke: "#2b2118"
      stroke-opacity: 0.5
      stroke-width: 0.006
    }
  }
  | linearRepeat#belfryShafts { linear-count: var(bf-n) - 1; linear-step: { x: var(bf-step); y: 0 }; linear-align: "center" }
  | placement#belfryShaftRow {}

  merge#belfryUnit {
    items: #belfryHoodRow, #belfryRecessRow, #belfryRevealRow, #openingsRow, #louvresRow, #belfryShaftRow, #wheelBelfryRow, #screenBelfryRow
  }

  /* =============================== One roundel ===============================
     A small rose for a tower, of unit radius: a moulded ring, its glass, and one of five families the seed chooses,
     each drawing its own counts and curves. */

  ring#roundelMoulding {
    radius: 1.1
    filled: true
    paint: {
      fill: "#f1ece0"
      fill-opacity: 1
      stroke: "#2b2118"
      stroke-opacity: 0.55
      stroke-width: 0.02
    }
  }
  | placement#roundelMouldingRow {}
  ring#roundelReveal {
    radius: 1.0
    filled: true
    paint: {
      fill: "#8e8674"
      fill-opacity: 1
      stroke: "#2b2118"
      stroke-opacity: 0.5
      stroke-width: 0.015
    }
  }
  | placement#roundelRevealRow {}
  ring#roundelGlass { radius: 0.93; filled: true; paint: { fill: "#162a55"; fill-opacity: 1; stroke-width: 0 } }
  | transform#roundelGlassAt { transform-offset: { x: 0 - 0.03 * var(shade); y: -0.03 } }
  | placement#roundelGlassRow {}

  /* 1. A star of bowed chords, a second star turned inside it. */
  circulant#rdStar {
    radius: 0.9
    vertices: sample(list(5, 6, 7, 8, 9))
    steps: list(2)
    bow: -0.3..0.7
    phase: 90
    filled: true
    paint: { fill: "#8e1b2b"; fill-opacity: 0.8; stroke: "#f1ece0"; stroke-width: 0.06 }
  }
  | placement#rdStarRow {}
  circulant#rdStarInner {
    radius: 0.42
    vertices: #rdStar[vertices]
    steps: list(1)
    bow: 0.3..1
    phase: 90 + 180 / #rdStar[vertices]
    filled: true
    paint: { fill: "#d9a933"; fill-opacity: 0.85; stroke: "#f1ece0"; stroke-width: 0.05 }
  }
  | placement#rdStarInnerRow {}
  merge#starRoundel { items: #rdStarRow, #rdStarInnerRow }
  | linearRepeat#starRoundels { linear-count: 1 }
  | placement#starRoundelRow {}

  /* 2. A wheel: a toothed rim on spokes. */
  gear#rdWheel {
    radius: 0.82
    teeth: sample(list(12, 14, 16, 20, 24))
    tooth-style: sample(list("rounded", "pointed", "trapezoid"))
    addendum: 0.7..1.4
    rim-ratio: 0.75..0.88
    hub-ratio: 0.2..0.34
    bore-ratio: 0.1
    spokes: sample(list(5, 6, 7, 8, 10))
    spoke-width: 0.14..0.32
    spoke-twist: sample(list(0, 0, 22, -22))
    filled: true
    paint: { fill: "#f1ece0"; fill-opacity: 1; stroke: "#2b2118"; stroke-opacity: 0.5; stroke-width: 0.02 }
  }
  | placement#rdWheelRow {}
  ring#rdWheelHub { radius: 0.1; filled: true; paint: { fill: "#8e1b2b"; fill-opacity: 1; stroke-width: 0 } }
  | placement#rdWheelHubRow {}
  merge#wheelRoundel { items: #rdWheelRow, #rdWheelHubRow }
  | linearRepeat#wheelRoundels { linear-count: 1 }
  | placement#wheelRoundelRow {}

  /* 3. A spirograph line, woven over and under itself. */
  parametric#rdLoop {
    curve: "spirograph"
    radius: 0.86
    coefficients: { mode: "inside"; fixed-teeth: var(rd-teeth); rolling-teeth: var(rd-roll); pen-offset: var(rd-pen) }
    paint: { stroke: "#f1ece0"; stroke-width: 0.06 }
  }
  | weave#rdLoopWeave { weave-alternate: true; weave-gap: 0.06 }
  | placement#rdLoopRow {}
  merge#loopRoundel { items: #rdLoopRow }
  | linearRepeat#loopRoundels { linear-count: 1 }
  | placement#loopRoundelRow {}

  /* 4. Rings, each passing over and under its neighbours. */
  ring#rdOrbit { radius: 0.32..0.5; paint: { stroke: "#f1ece0"; stroke-width: 0.07 } }
  | radialRepeat#rdOrbits { repeat-count: sample(list(4, 5, 6, 7, 8)); repeat-radius: 0.38..0.5; repeat-phase: 90 }
  | weave#rdInterlace { weave-across: true; weave-alternate: true; weave-gap: 0.07 }
  | placement#rdOrbitsRow {}
  merge#orbitRoundel { items: #rdOrbitsRow }
  | linearRepeat#orbitRoundels { linear-count: 1 }
  | placement#orbitRoundelRow {}

  /* 5. A kaleidoscope: the spirals a sunflower lays, cut to one slice and folded about the centre, every other
     slice mirrored. */
  phyllotaxis#rdSeeds { count: 40..90; radius: 0.95; inner-radius: 0.05..0.25 }
  connect#rdSpirals {
    anchors: #rdSeeds::anchor(points)
    connect-jumps: list(5, 8)
    connect-wrap: false
    paint: { stroke: "#f1ece0"; stroke-width: 0.045 }
  }
  | clip#rdSlice { clip-angle: 360 / var(rd-fold); clip-phase: 90; clip-inner-radius: 0; clip-outer-radius: 0.93 }
  | fold#rdFolds { fold-sectors: var(rd-fold); fold-mirror: true }
  | placement#rdSpiralsRow {}
  ring#rdBoss {
    radius: 0.12
    filled: true
    paint: { fill: "#d9a933"; fill-opacity: 1; stroke: "#f1ece0"; stroke-width: 0.04 }
  }
  | placement#rdBossRow {}
  merge#foldRoundel { items: #rdSpiralsRow, #rdBossRow }
  | linearRepeat#foldRoundels { linear-count: 1 }
  | placement#foldRoundelRow {}

  merge#roundel {
    items: #roundelMouldingRow, #roundelRevealRow, #roundelGlassRow, #starRoundelRow, #wheelRoundelRow, #loopRoundelRow, #orbitRoundelRow, #foldRoundelRow
  }

  /* =============================== One tower ===============================
     About its own axis, standing on the ground, \`tw\` wide: its crown, its mass, its storeys, its corner buttresses
     with their pinnacles, and its parapet. */

  /* The needle spire: crocketed up both edges, banded, a lucarne at its foot, a cross at its peak. */
  path#needle {
    d: "M " + (0 - 0.38 * var(tw)) + " " + var(tower-top) + " L 0 " + (var(tower-top) + var(spire-h)) + " L " + 0.38 * var(tw) + " " + var(tower-top) + " Z"
    filled: true
    join: "miter"
    paint: { fill: "#d4ccb8"; fill-opacity: 1; stroke: "#2b2118"; stroke-opacity: 0.55; stroke-width: 1.2 }
  }
  | placement#needleRow {}
  path#needleShade {
    d: "M 0 " + var(tower-top) + " L 0 " + (var(tower-top) + var(spire-h)) + " L " + var(shade) * 0.38 * var(tw) + " " + var(tower-top) + " Z"
    filled: true
    paint: { fill: "#000000"; fill-opacity: 0.17; stroke-width: 0 }
  }
  | placement#needleShadeRow {}
  path#spireBand {
    d: "M -1 -0.012 L 1 -0.012 L 1 0.012 L -1 0.012 Z"
    filled: true
    paint: { fill: "#2b2118"; fill-opacity: 0.3; stroke-width: 0 }
  }
  | linearRepeat#spireBands { linear-count: 5; linear-step: { x: 0; y: var(spire-h) / 6 }; linear-align: "start" }
  | transform#spireBandsAt { transform-offset: { x: 0; y: var(tower-top) + var(spire-h) / 6 } }
  | placement#spireBandsRow {}
  #spireBands[instances] { scale: 0.38 * var(tw) * (1 - (index + 1) / 6) }
  ring#crocket {
    radius: 0.025 * var(tw)
    filled: true
    paint: { fill: "#f1ece0"; fill-opacity: 1; stroke: "#2b2118"; stroke-opacity: 0.55; stroke-width: 0.8 }
  }
  | linearRepeat#crockets {
    linear-count: 8
    linear-step: { x: 0.38 * var(tw) / 9; y: var(spire-h) / 9 }
    linear-align: "start"
  }
  | transform#crocketsAt { transform-offset: { x: 0 - 0.38 * var(tw) * 8 / 9; y: var(tower-top) + var(spire-h) / 9 } }
  | radialRepeat#crocketPairs { repeat-count: 2; repeat-radius: 0; repeat-reflection: "alternate" }
  | placement#crocketsRow {}
  path#lucarne {
    d: "M -1 0 L -1 1.2 L 0 2.4 L 1 1.2 L 1 0 Z"
    scale: 0.09 * var(tw)
    filled: true
    join: "miter"
    paint: { fill: "#f1ece0"; fill-opacity: 1; stroke: "#2b2118"; stroke-opacity: 0.55; stroke-width: 0.9 }
  }
  | transform#lucarneAt { transform-offset: { x: 0; y: var(tower-top) + 0.08 * var(tw) } }
  | placement#lucarneRow {}
  path#lucarneLight {
    d: "M -1 -1 L -1 0" + var(head) + " L 1 -1 Z"
    scale: 0.035 * var(tw)
    filled: true
    paint: { fill: "#17110c"; fill-opacity: 1; stroke-width: 0 }
  }
  | transform#lucarneLightAt { transform-offset: { x: 0; y: var(tower-top) + 0.15 * var(tw) } }
  | placement#lucarneLightRow {}
  path#spireCross {
    d: "M -0.012 0 L 0.012 0 L 0.012 0.2 L -0.012 0.2 Z M -0.06 0.12 L 0.06 0.12 L 0.06 0.145 L -0.06 0.145 Z"
    scale: var(tw)
    filled: true
    paint: { fill: "#d9a933"; fill-opacity: 1; stroke: "#2b2118"; stroke-opacity: 0.6; stroke-width: 0.8 }
  }
  | transform#spireCrossAt { transform-offset: { x: 0; y: var(tower-top) + var(spire-h) - 2 } }
  | placement#spireCrossRow {}

  /* The openwork spire: its frame open to the sky, tier on tier of foiled rings. */
  path#openwork {
    d: "M " + (0 - 0.38 * var(tw)) + " " + var(tower-top) + " L 0 " + (var(tower-top) + var(spire-h)) + " L " + 0.38 * var(tw) + " " + var(tower-top) + " Z"
    filled: true
    join: "miter"
    paint: { fill: "#7fb2dc"; fill-opacity: 1; stroke: "#f1ece0"; stroke-width: 5 }
  }
  | placement#openworkRow {}
  path#openworkEdge {
    d: "M " + (0 - 0.38 * var(tw)) + " " + var(tower-top) + " L 0 " + (var(tower-top) + var(spire-h)) + " L " + 0.38 * var(tw) + " " + var(tower-top) + " Z"
    filled: false
    join: "miter"
    paint: { stroke: "#2b2118"; stroke-opacity: 0.4; stroke-width: 1 }
  }
  | placement#openworkEdgeRow {}
  path#openworkRib {
    d: "M -1 -0.01 L 1 -0.01 L 1 0.01 L -1 0.01 Z"
    filled: true
    paint: {
      fill: "#f1ece0"
      fill-opacity: 1
      stroke: "#2b2118"
      stroke-opacity: 0.4
      stroke-width: 0.004
    }
  }
  | linearRepeat#openworkRibs { linear-count: 6; linear-step: { x: 0; y: var(spire-h) / 7 }; linear-align: "start" }
  | transform#openworkRibsAt { transform-offset: { x: 0; y: var(tower-top) + var(spire-h) / 7 } }
  | placement#openworkRibsRow {}
  #openworkRibs[instances] { scale: 0.38 * var(tw) * (1 - (index + 1) / 7) }
  ring#openworkFoil { radius: 10; filled: false; paint: { stroke: "#f1ece0"; stroke-width: 3 } }
  | linearRepeat#openworkFoils { linear-count: 7; linear-step: { x: 0; y: var(spire-h) / 7 }; linear-align: "start" }
  | transform#openworkFoilsAt { transform-offset: { x: 0; y: var(tower-top) + var(spire-h) / 14 } }
  | placement#openworkFoilsRow {}
  #openworkFoils[instances] { radius: 0.22 * var(tw) * (1 - (index + 0.5) / 7) }

  /* The helm: a steep slate pyramid with a gilded ball. */
  path#helm {
    d: "M " + (0 - 0.52 * var(tw)) + " " + var(tower-top) + " L 0 " + (var(tower-top) + 1.05 * var(tw)) + " L " + 0.52 * var(tw) + " " + var(tower-top) + " Z"
    filled: true
    join: "miter"
    paint: { fill: "#4f5a66"; fill-opacity: 1; stroke: "#1c2026"; stroke-opacity: 0.7; stroke-width: 1.2 }
  }
  | placement#helmRow {}
  path#helmShade {
    d: "M 0 " + var(tower-top) + " L 0 " + (var(tower-top) + 1.05 * var(tw)) + " L " + var(shade) * 0.52 * var(tw) + " " + var(tower-top) + " Z"
    filled: true
    paint: { fill: "#000000"; fill-opacity: 0.22; stroke-width: 0 }
  }
  | placement#helmShadeRow {}
  ring#helmBall {
    radius: 0.045 * var(tw)
    filled: true
    paint: { fill: "#d9a933"; fill-opacity: 1; stroke: "#2b2118"; stroke-opacity: 0.6; stroke-width: 0.8 }
  }
  | transform#helmBallAt { transform-offset: { x: 0; y: var(tower-top) + 1.05 * var(tw) + 0.03 * var(tw) } }
  | placement#helmBallRow {}

  /* The tower's mass, its coursed masonry, and the light falling off across it to its shaded side. */
  path#towerMass {
    d: "M " + (0 - var(tw) / 2) + " " + (var(ground) - 30) + " L " + var(tw) / 2 + " " + (var(ground) - 30) + " L " + var(tw) / 2 + " " + var(tower-top) + " L " + (0 - var(tw) / 2) + " " + var(tower-top) + " Z"
    filled: true
    paint: { fill: "#d4ccb8"; fill-opacity: 1; stroke: "#2b2118"; stroke-opacity: 0.55; stroke-width: 1.2 }
  }
  | placement#towerMassRow {}
  path#towerCourse {
    d: "M " + (0 - var(tw) / 2) + " -0.5 L " + var(tw) / 2 + " -0.5 L " + var(tw) / 2 + " 0.5 L " + (0 - var(tw) / 2) + " 0.5 Z"
    filled: true
    paint: { fill: "#2b2118"; fill-opacity: 0.1; stroke-width: 0 }
  }
  | linearRepeat#towerCourses {
    linear-count: floor((var(tower-top) - var(ground)) / 15)
    linear-step: { x: 0; y: 15 }
    linear-align: "start"
  }
  | transform#towerCoursesAt { transform-offset: { x: 0; y: var(ground) + 15 } }
  | placement#towerCoursesRow {}
  path#towerJoint {
    d: "M 0 0 L 0 15"
    filled: false
    paint: { stroke: "#2b2118"; stroke-opacity: 0.1; stroke-width: 1 }
  }
  | linearRepeat#towerJointRuns { linear-count: floor(var(tw) / 34); linear-step: { x: 34; y: 0 }; linear-align: "center" }
  | linearRepeat#towerJointRows {
    linear-count: floor((var(tower-top) - var(ground)) / 30)
    linear-step: { x: 0; y: 30 }
    linear-align: "start"
  }
  | transform#towerJointsAt { transform-offset: { x: 0; y: var(ground) } }
  | placement#towerJointsRow {}
  #towerJoint
  | linearRepeat#towerJointRunsB { linear-count: floor(var(tw) / 34) - 1; linear-step: { x: 34; y: 0 }; linear-align: "center" }
  | linearRepeat#towerJointRowsB {
    linear-count: floor((var(tower-top) - var(ground)) / 30)
    linear-step: { x: 0; y: 30 }
    linear-align: "start"
  }
  | transform#towerJointsBAt { transform-offset: { x: 0; y: var(ground) + 15 } }
  | placement#towerJointsBRow {}
  path#towerShadeStrip {
    d: "M " + (0 - 0.02 * var(tw)) + " " + (var(ground) - 30) + " L " + 0.02 * var(tw) + " " + (var(ground) - 30) + " L " + 0.02 * var(tw) + " " + var(tower-top) + " L " + (0 - 0.02 * var(tw)) + " " + var(tower-top) + " Z"
    filled: true
    paint: { fill: "#000000"; fill-opacity: 0.1; stroke-width: 0 }
  }
  | linearRepeat#towerShadeStrips {
    linear-count: 12
    linear-step: { x: 0 - var(shade) * 0.04 * var(tw); y: 0 }
    linear-align: "start"
  }
  | transform#towerShadeStripsAt { transform-offset: { x: var(shade) * 0.48 * var(tw); y: 0 } }
  | placement#towerShadeRow {}

  /* String courses at the gallery, over it, and where the tower rises clear of the front. */
  anchors#towerLevels {
    anchors-set: "strings"
    anchors-points: list({ x: 0; y: var(k0) }, { x: 0; y: var(k1) }, { x: 0; y: var(top) })
  }
  path#towerString {
    d: "M " + (0 - var(tw) / 2 - 4) + " -3.5 L " + (var(tw) / 2 + 4) + " -3.5 L " + (var(tw) / 2 + 4) + " 3.5 L " + (0 - var(tw) / 2 - 4) + " 3.5 Z"
    filled: true
    paint: { fill: "#f1ece0"; fill-opacity: 1; stroke: "#2b2118"; stroke-opacity: 0.55; stroke-width: 1 }
  }
  | anchorInstances#towerStrings { anchors: #towerLevels::anchor(strings) }
  | placement#towerStringsRow {}

  /* Its windows: a pair at the centre's height, and the belfry. */
  #twinWindow
  | transform#towerWindowAt {
    transform-scale: var(window-s)
    transform-offset: { x: 0; y: var(orn-y) - 0.05 * var(window-s) }
  }
  | linearRepeat#towerWindows { linear-count: 1 }
  | placement#towerWindowRow {}
  #roundel
  | transform#towerRoundelAt { transform-scale: var(roundel-s); transform-offset: { x: 0; y: var(orn-y) } }
  | linearRepeat#towerRoundels { linear-count: 1 }
  | placement#towerRoundelRow {}
  #belfryUnit
  | transform#belfryAt { transform-scale: var(belfry-s); transform-offset: { x: 0; y: var(belfry-y) } }
  | linearRepeat#belfries { linear-count: 1 }
  | placement#belfryRow {}

  /* The buttresses at its corners, set off where it rises clear of the front, each crowned with a pinnacle. */
  anchors#buttressSeats {
    anchors-set: "buttresses"
    anchors-points: list({ x: 0 - 0.5 * var(tw); y: 0 }, { x: 0.5 * var(tw); y: 0 })
  }
  path#buttress {
    d: "M " + (0 - 0.09 * var(tw)) + " " + (var(ground) - 30) + " L " + 0.09 * var(tw) + " " + (var(ground) - 30) + " L " + 0.09 * var(tw) + " " + var(top) + " L " + 0.055 * var(tw) + " " + (var(top) + 0.12 * var(tw)) + " L " + 0.055 * var(tw) + " " + (var(tower-top) + 0.1 * var(tw)) + " L " + (0 - 0.055 * var(tw)) + " " + (var(tower-top) + 0.1 * var(tw)) + " L " + (0 - 0.055 * var(tw)) + " " + (var(top) + 0.12 * var(tw)) + " L " + (0 - 0.09 * var(tw)) + " " + var(top) + " Z"
    filled: true
    join: "miter"
    paint: { fill: "#f1ece0"; fill-opacity: 1; stroke: "#2b2118"; stroke-opacity: 0.55; stroke-width: 1.1 }
  }
  | anchorInstances#buttresses { anchors: #buttressSeats::anchor(buttresses) }
  | placement#buttressesRow {}
  path#buttressShade {
    d: "M 0 " + (var(ground) - 30) + " L " + var(shade) * 0.09 * var(tw) + " " + (var(ground) - 30) + " L " + var(shade) * 0.09 * var(tw) + " " + var(top) + " L " + var(shade) * 0.055 * var(tw) + " " + (var(top) + 0.12 * var(tw)) + " L " + var(shade) * 0.055 * var(tw) + " " + (var(tower-top) + 0.1 * var(tw)) + " L 0 " + (var(tower-top) + 0.1 * var(tw)) + " Z"
    filled: true
    paint: { fill: "#000000"; fill-opacity: 0.16; stroke-width: 0 }
  }
  | anchorInstances#buttressShades { anchors: #buttressSeats::anchor(buttresses) }
  | placement#buttressShadesRow {}
  path#pinnacle {
    d: "M " + (0 - 0.07 * var(tw)) + " 0 L 0 " + var(pin-h) + " L " + 0.07 * var(tw) + " 0 Z"
    filled: true
    join: "miter"
    paint: { fill: "#d4ccb8"; fill-opacity: 1; stroke: "#2b2118"; stroke-opacity: 0.55; stroke-width: 1 }
  }
  | transform#pinnacleAt { transform-offset: { x: 0; y: var(tower-top) + 0.1 * var(tw) } }
  | anchorInstances#pinnacles { anchors: #buttressSeats::anchor(buttresses) }
  | placement#pinnaclesRow {}
  path#pinnacleShade {
    d: "M 0 0 L 0 " + var(pin-h) + " L " + var(shade) * 0.07 * var(tw) + " 0 Z"
    filled: true
    paint: { fill: "#000000"; fill-opacity: 0.18; stroke-width: 0 }
  }
  | transform#pinnacleShadeAt { transform-offset: { x: 0; y: var(tower-top) + 0.1 * var(tw) } }
  | anchorInstances#pinnacleShades { anchors: #buttressSeats::anchor(buttresses) }
  | placement#pinnacleShadesRow {}
  ring#pinnacleKnop {
    radius: 0.022 * var(tw)
    filled: true
    paint: { fill: "#f1ece0"; fill-opacity: 1; stroke: "#2b2118"; stroke-opacity: 0.55; stroke-width: 0.8 }
  }
  | transform#pinnacleKnopAt { transform-offset: { x: 0; y: var(tower-top) + 0.1 * var(tw) + var(pin-h) } }
  | anchorInstances#pinnacleKnops { anchors: #buttressSeats::anchor(buttresses) }
  | placement#pinnacleKnopsRow {}

  /* The parapet: a cornice, and a pierced balustrade over it. */
  path#cornice {
    d: "M " + (0 - 0.56 * var(tw)) + " -4 L " + 0.56 * var(tw) + " -4 L " + 0.56 * var(tw) + " 5 L " + (0 - 0.56 * var(tw)) + " 5 Z"
    filled: true
    paint: { fill: "#f1ece0"; fill-opacity: 1; stroke: "#2b2118"; stroke-opacity: 0.55; stroke-width: 1 }
  }
  | transform#corniceAt { transform-offset: { x: 0; y: var(tower-top) } }
  | placement#corniceRow {}
  path#balustrade {
    d: "M " + (0 - 0.5 * var(tw)) + " 0 L " + 0.5 * var(tw) + " 0 L " + 0.5 * var(tw) + " " + 0.1 * var(tw) + " L " + (0 - 0.5 * var(tw)) + " " + 0.1 * var(tw) + " Z"
    filled: true
    paint: { fill: "#f1ece0"; fill-opacity: 1; stroke: "#2b2118"; stroke-opacity: 0.55; stroke-width: 1 }
  }
  | transform#balustradeAt { transform-offset: { x: 0; y: var(tower-top) + 5 } }
  | placement#balustradeRow {}
  path#piercing {
    d: "M -1 -1 L -1 0" + var(head) + " L 1 -1 Z"
    scale: 0.022 * var(tw)
    filled: true
    paint: { fill: "#7fb2dc"; fill-opacity: 1; stroke-width: 0 }
  }
  | linearRepeat#piercings { linear-count: 9; linear-step: { x: 0.1 * var(tw); y: 0 }; linear-align: "center" }
  | transform#piercingsAt { transform-offset: { x: 0; y: var(tower-top) + 5 + 0.045 * var(tw) } }
  | placement#piercingsRow {}

  merge#tower {
    items: #needleRow, #needleShadeRow, #spireBandsRow, #crocketsRow, #lucarneRow, #lucarneLightRow, #spireCrossRow, #openworkRow, #openworkRibsRow, #openworkFoilsRow, #openworkEdgeRow, #helmRow, #helmShadeRow, #helmBallRow, #towerMassRow, #towerCoursesRow, #towerJointsRow, #towerJointsBRow, #towerShadeRow, #towerStringsRow, #towerWindowRow, #towerRoundelRow, #belfryRow, #buttressesRow, #buttressShadesRow, #pinnaclesRow, #pinnacleShadesRow, #pinnacleKnopsRow, #corniceRow, #balustradeRow, #piercingsRow
  }

  /* The towers: two over the aisles, or one before the nave. A screen front has none. */
  anchors#towerSeats {
    anchors-set: "towers"
    anchors-points: list({ x: k * var(side-x); y: 0 } for k in -1..1 if (var(form) == 2) == (k == 0))
  }
  #tower
  | anchorInstances#towers { anchors: #towerSeats::anchor(towers) }
  | placement#towersRow {}

  /* =============================== The aisles ===============================
     Where the front shows them: under lean-to roofs beside the one tower, or under gables of their own on a screen
     front, gilded with mosaic. */

  path#aisleMass {
    d: "M " + var(nw) + " " + (var(ground) - 30) + " L " + (var(nw) + var(aw)) + " " + (var(ground) - 30) + " L " + (var(nw) + var(aw)) + " " + var(aisle-top) + " L " + (if var(form) == 3 then var(side-x) else var(nw)) + " " + (var(aisle-top) + (if var(form) == 3 then 0.75 else 0.45) * var(aw)) + " L " + var(nw) + " " + var(aisle-top) + " Z"
    filled: true
    join: "miter"
    paint: { fill: "#d4ccb8"; fill-opacity: 1; stroke: "#2b2118"; stroke-opacity: 0.55; stroke-width: 1.2 }
  }
  | radialRepeat#aisleMasses { repeat-count: 2; repeat-radius: 0; repeat-reflection: "alternate" }
  | placement#aislesRow {}
  path#aisleCourse {
    d: "M " + var(nw) + " -0.5 L " + (var(nw) + var(aw)) + " -0.5 L " + (var(nw) + var(aw)) + " 0.5 L " + var(nw) + " 0.5 Z"
    filled: true
    paint: { fill: "#2b2118"; fill-opacity: 0.1; stroke-width: 0 }
  }
  | linearRepeat#aisleCourses {
    linear-count: floor((var(aisle-top) - var(ground)) / 15)
    linear-step: { x: 0; y: 15 }
    linear-align: "start"
  }
  | transform#aisleCoursesAt { transform-offset: { x: 0; y: var(ground) + 15 } }
  | radialRepeat#aisleCoursePairs { repeat-count: 2; repeat-radius: 0; repeat-reflection: "alternate" }
  | placement#aisleCoursesRow {}
  path#aisleMosaic {
    d: "M " + (var(nw) + 0.2 * var(aw)) + " " + (var(aisle-top) + 0.08 * var(aw)) + " L " + (var(nw) + 0.8 * var(aw)) + " " + (var(aisle-top) + 0.08 * var(aw)) + " L " + var(side-x) + " " + (var(aisle-top) + 0.56 * var(aw)) + " Z"
    filled: true
    join: "miter"
    paint: { fill: "#d9a933"; fill-opacity: 1; stroke: "#1d3566"; stroke-width: 3 }
  }
  | radialRepeat#aisleMosaics { repeat-count: 2; repeat-radius: 0; repeat-reflection: "alternate" }
  | placement#aisleMosaicsRow {}

  /* The aisles' windows. */
  anchors#bayWindowSeats {
    anchors-set: "bays"
    anchors-points: list({ x: 0 - var(side-x); y: (var(k1) + var(aisle-top)) / 2 }, { x: var(side-x); y: (var(k1) + var(aisle-top)) / 2 })
  }
  #twinWindow
  | transform#bayWindowSize {
    transform-scale: min(0.55 * var(aw), (var(aisle-top) - var(k1) - 20) / (0.75 + 0.46 * var(apex)))
  }
  | anchorInstances#bayWindows { anchors: #bayWindowSeats::anchor(bays) }
  | placement#bayWindowsRow {}

  /* The shafts dividing nave from aisles and closing the front, each rising to a spirelet. */
  anchors#shaftSeats {
    anchors-set: "shafts"
    anchors-points: list({ x: k; y: 0 } for k in list(0 - var(nw) - var(aw), 0 - var(nw), var(nw), var(nw) + var(aw)))
  }

  /* =============================== The centre ===============================
     The nave's gable and its front, and what fills it: a rose, a great window, or tiers of arcades. */

  path#flecheSpire {
    d: "M " + (0 - 0.06 * var(nw)) + " " + (var(top) + 0.5 * var(gable-h)) + " L 0 " + (var(top) + var(gable-h) + 0.9 * var(nw)) + " L " + 0.06 * var(nw) + " " + (var(top) + 0.5 * var(gable-h)) + " Z"
    filled: true
    join: "miter"
    paint: { fill: "#4f5a66"; fill-opacity: 1; stroke: "#1c2026"; stroke-opacity: 0.6; stroke-width: 1 }
  }
  | placement#flecheRow {}

  path#gableFace {
    d: "M " + (0 - 0.97 * var(nw)) + " " + var(top) + " L 0 " + (var(top) + var(gable-h)) + " L " + 0.97 * var(nw) + " " + var(top) + " Z"
    filled: true
    join: "miter"
    paint: { fill: "#d4ccb8"; fill-opacity: 1; stroke: "#2b2118"; stroke-opacity: 0.55; stroke-width: 1.2 }
  }
  | placement#gableRow {}
  path#gableShade {
    d: "M 0 " + var(top) + " L 0 " + (var(top) + var(gable-h)) + " L " + var(shade) * 0.97 * var(nw) + " " + var(top) + " Z"
    filled: true
    paint: { fill: "#000000"; fill-opacity: 0.12; stroke-width: 0 }
  }
  | placement#gableShadeRow {}
  path#gableMosaic {
    d: "M " + (0 - 0.68 * var(nw)) + " " + (var(top) + 0.08 * var(gable-h)) + " L 0 " + (var(top) + 0.78 * var(gable-h)) + " L " + 0.68 * var(nw) + " " + (var(top) + 0.08 * var(gable-h)) + " Z"
    filled: true
    join: "miter"
    paint: { fill: "#d9a933"; fill-opacity: 1; stroke: "#1d3566"; stroke-width: 4 }
  }
  | placement#gableMosaicRow {}
  path#mosaicFigure {
    d: "M -1 0 L -1 2 A 1 1 0 0 0 1 2 L 1 0 Z"
    scale: 0.06 * var(nw)
    filled: true
    paint: { fill: "#1d3566"; fill-opacity: 1; stroke: "#f6e7b0"; stroke-width: 1 }
  }
  | linearRepeat#mosaicFigures { linear-count: 3; linear-step: { x: 0.2 * var(nw); y: 0 }; linear-align: "center" }
  | transform#mosaicFiguresAt { transform-offset: { x: 0; y: var(top) + 0.16 * var(gable-h) } }
  | placement#mosaicFiguresRow {}
  ring#mosaicHalo {
    radius: 0.075 * var(nw)
    filled: true
    paint: { fill: "#f6e7b0"; fill-opacity: 1; stroke: "#8e1b2b"; stroke-width: 1.2 }
  }
  | linearRepeat#mosaicHalos { linear-count: 3; linear-step: { x: 0.2 * var(nw); y: 0 }; linear-align: "center" }
  | transform#mosaicHalosAt { transform-offset: { x: 0; y: var(top) + 0.16 * var(gable-h) + 0.18 * var(nw) } }
  | placement#mosaicHalosRow {}
  ring#gableFoil {
    radius: 0.08 * var(nw)
    filled: true
    paint: { fill: "#1d3566"; fill-opacity: 1; stroke: "#f1ece0"; stroke-width: 2.4 }
  }
  | radialRepeat#gableFoils { repeat-count: 3; repeat-radius: 0.085 * var(nw); repeat-phase: 90 }
  | transform#gableFoilsAt { transform-offset: { x: 0; y: var(top) + 0.38 * var(gable-h) } }
  | placement#gableFoilsRow {}
  ring#gableCrocket {
    radius: 4
    filled: true
    paint: { fill: "#f1ece0"; fill-opacity: 1; stroke: "#2b2118"; stroke-opacity: 0.55; stroke-width: 0.8 }
  }
  | linearRepeat#gableCrockets {
    linear-count: 8
    linear-step: { x: 0.97 * var(nw) / 9; y: var(gable-h) / 9 }
    linear-align: "start"
  }
  | transform#gableCrocketsAt { transform-offset: { x: 0 - 0.97 * var(nw) * 8 / 9; y: var(top) + var(gable-h) / 9 + 3 } }
  | radialRepeat#gableCrocketPairs { repeat-count: 2; repeat-radius: 0; repeat-reflection: "alternate" }
  | placement#gableCrocketsRow {}
  path#gableCross {
    d: "M -2.2 0 L 2.2 0 L 2.2 34 L -2.2 34 Z M -10 21 L 10 21 L 10 25.5 L -10 25.5 Z"
    filled: true
    paint: { fill: "#d9a933"; fill-opacity: 1; stroke: "#2b2118"; stroke-opacity: 0.6; stroke-width: 0.8 }
  }
  | transform#gableCrossAt { transform-offset: { x: 0; y: var(top) + var(gable-h) - 2 } }
  | placement#gableCrossRow {}

  path#naveMass {
    d: "M " + (0 - var(nw)) + " " + (var(ground) - 30) + " L " + var(nw) + " " + (var(ground) - 30) + " L " + var(nw) + " " + var(top) + " L " + (0 - var(nw)) + " " + var(top) + " Z"
    filled: true
    paint: { fill: "#d4ccb8"; fill-opacity: 1; stroke: "#2b2118"; stroke-opacity: 0.55; stroke-width: 1.2 }
  }
  | placement#naveMassRow {}
  path#naveCourse {
    d: "M " + (0 - var(nw)) + " -0.5 L " + var(nw) + " -0.5 L " + var(nw) + " 0.5 L " + (0 - var(nw)) + " 0.5 Z"
    filled: true
    paint: { fill: "#2b2118"; fill-opacity: 0.1; stroke-width: 0 }
  }
  | linearRepeat#naveCourses {
    linear-count: floor((var(top) - var(ground)) / 15)
    linear-step: { x: 0; y: 15 }
    linear-align: "start"
  }
  | transform#naveCoursesAt { transform-offset: { x: 0; y: var(ground) + 15 } }
  | placement#naveCoursesRow {}
  path#naveJoint {
    d: "M 0 0 L 0 15"
    filled: false
    paint: { stroke: "#2b2118"; stroke-opacity: 0.1; stroke-width: 1 }
  }
  | linearRepeat#naveJointRuns { linear-count: floor(2 * var(nw) / 36); linear-step: { x: 36; y: 0 }; linear-align: "center" }
  | linearRepeat#naveJointRows {
    linear-count: floor((var(top) - var(ground)) / 30)
    linear-step: { x: 0; y: 30 }
    linear-align: "start"
  }
  | transform#naveJointsAt { transform-offset: { x: 0; y: var(ground) } }
  | placement#naveJointsRow {}
  #naveJoint
  | linearRepeat#naveJointRunsB { linear-count: floor(2 * var(nw) / 36); linear-step: { x: 36; y: 0 }; linear-align: "center" }
  | linearRepeat#naveJointRowsB {
    linear-count: floor((var(top) - var(ground)) / 30)
    linear-step: { x: 0; y: 30 }
    linear-align: "start"
  }
  | transform#naveJointsBAt { transform-offset: { x: 18; y: var(ground) + 15 } }
  | placement#naveJointsBRow {}

  /* Where the nave is recessed between towers, it darkens toward them. */
  path#naveShadeStrip {
    d: "M -3 " + (var(ground) - 30) + " L 3 " + (var(ground) - 30) + " L 3 " + var(top) + " L -3 " + var(top) + " Z"
    filled: true
    paint: { fill: "#000000"; fill-opacity: 0.1; stroke-width: 0 }
  }
  | linearRepeat#naveShadeStrips { linear-count: 8; linear-step: { x: 6; y: 0 }; linear-align: "start" }
  | transform#naveShadeStripsAt { transform-offset: { x: 3 - var(nw); y: 0 } }
  | radialRepeat#naveShadePairs { repeat-count: 2; repeat-radius: 0; repeat-reflection: "alternate" }
  | placement#naveShadeRow {}

  /* The open gallery along the top of the front, the sky seen through its arches. */
  path#galleryBand {
    d: "M " + (0 - var(nw)) + " " + (var(top) - 40) + " L " + var(nw) + " " + (var(top) - 40) + " L " + var(nw) + " " + var(top) + " L " + (0 - var(nw)) + " " + var(top) + " Z"
    filled: true
    paint: { fill: "#f1ece0"; fill-opacity: 1; stroke: "#2b2118"; stroke-opacity: 0.55; stroke-width: 1 }
  }
  | placement#galleryBandRow {}
  path#galleryArch {
    d: "M -1 -2.6 L -1 0" + var(head) + " L 1 -2.6 Z"
    scale: 5.5
    filled: true
    paint: { fill: "#7fb2dc"; fill-opacity: 1; stroke: "#2b2118"; stroke-opacity: 0.5; stroke-width: 0.8 }
  }
  | linearRepeat#galleryArches { linear-count: floor(2 * var(nw) / 17); linear-step: { x: 17; y: 0 }; linear-align: "center" }
  | transform#galleryArchesAt { transform-offset: { x: 0; y: var(top) - 14 - 5.5 * var(apex) } }
  | placement#galleryArchesRow {}

  /* ---- The rose, of unit radius ---- */

  path#roseRecess {
    d: "M -1.13 -1.13 L 1.13 -1.13 L 1.13 1.13 L -1.13 1.13 Z"
    filled: true
    paint: {
      fill: "#8e8674"
      fill-opacity: 1
      stroke: "#2b2118"
      stroke-opacity: 0.5
      stroke-width: 0.008
    }
  }
  | placement#roseRecessRow {}
  ring#spandrelFoil {
    radius: 0.07
    filled: true
    paint: { fill: "#1d3566"; fill-opacity: 1; stroke: "#f1ece0"; stroke-width: 0.012 }
  }
  | radialRepeat#spandrelFoils { repeat-count: 4; repeat-radius: 1.36; repeat-phase: 45 }
  | placement#spandrelFoilsRow {}
  ring#roseMoulding {
    radius: 1.08
    filled: true
    paint: {
      fill: "#f1ece0"
      fill-opacity: 1
      stroke: "#2b2118"
      stroke-opacity: 0.55
      stroke-width: 0.01
    }
  }
  | placement#roseMouldingRow {}
  ring#roseReveal {
    radius: 1.0
    filled: true
    paint: {
      fill: "#8e8674"
      fill-opacity: 1
      stroke: "#2b2118"
      stroke-opacity: 0.5
      stroke-width: 0.008
    }
  }
  | placement#roseRevealRow {}
  ring#roseGlass { radius: 0.95; filled: true; paint: { fill: "#162a55"; fill-opacity: 1; stroke-width: 0 } }
  | transform#roseGlassAt { transform-offset: { x: 0 - 0.025 * var(shade); y: -0.025 } }
  | placement#roseGlassRow {}
  path#petal {
    d: "M -1 " + (0 - var(petal-l)) + " L -1 0" + var(head) + " L 1 " + (0 - var(petal-l)) + " Z"
    scale: var(petal-s)
    filled: true
    paint: { fill: "#8e1b2b"; fill-opacity: 1; stroke: "#f1ece0"; stroke-width: 0.022 }
  }
  | radialRepeat#rosePetals {
    repeat-count: var(petals)
    repeat-radius: 0.36 + var(petal-l) * var(petal-s)
    repeat-orientation: "radial"
  }
  | placement#rosePetalsRow {}
  path#innerPetal {
    d: "M -1 -1.2 L -1 0" + var(head) + " L 1 -1.2 Z"
    scale: 0.06
    filled: true
    paint: { fill: "#d9a933"; fill-opacity: 1; stroke: "#f1ece0"; stroke-width: 0.014 }
  }
  | radialRepeat#innerPetals {
    repeat-count: var(petals) / 2
    repeat-radius: 0.24
    repeat-orientation: "radial"
    repeat-phase: 90
  }
  | placement#innerPetalsRow {}
  ring#circlet {
    radius: 1.25 / var(petals)
    filled: true
    paint: { fill: "#d9a933"; fill-opacity: 1; stroke: "#f1ece0"; stroke-width: 0.018 }
  }
  | radialRepeat#circlets { repeat-count: var(petals); repeat-radius: 0.86; repeat-phase: 90 + 180 / var(petals) }
  | placement#circletsRow {}
  ring#cusp {
    radius: 0.4 / var(petals)
    filled: true
    paint: { fill: "#f1ece0"; fill-opacity: 1; stroke-width: 0 }
  }
  | radialRepeat#cusps { repeat-count: 2 * var(petals); repeat-radius: 0.955; repeat-phase: 90 }
  | placement#cuspsRow {}
  ring#hub { radius: 0.38; filled: false; paint: { stroke: "#f1ece0"; stroke-width: 0.03 } }
  | placement#hubRow {}
  ring#hubGlass {
    radius: 0.13
    filled: true
    paint: { fill: "#8e1b2b"; fill-opacity: 1; stroke: "#f1ece0"; stroke-width: 0.02 }
  }
  | placement#hubGlassRow {}
  ring#hubFoil {
    radius: 0.045
    filled: true
    paint: { fill: "#1d3566"; fill-opacity: 1; stroke: "#f1ece0"; stroke-width: 0.012 }
  }
  | radialRepeat#hubFoils { repeat-count: 6; repeat-radius: 0.075 }
  | placement#hubFoilsRow {}

  /* ---- Tracery: what divides the rose's glass, one of seven families the seed chooses ----
     Each is drawn about the rose's centre at unit radius, and draws its own counts and curves from the seed. */

  /* 1. Petals: lancet lights radiating from a hub, circlets between their heads (the rows above). */
  merge#petalTracery {
    items: #rosePetalsRow, #innerPetalsRow, #circletsRow, #cuspsRow, #hubRow, #hubGlassRow, #hubFoilsRow
  }
  | linearRepeat#petalTraceries { linear-count: 1 }
  | placement#petalTraceryRow {}

  /* 2. A star: a star polygon of foiled chords filled with ruby glass, a second star turned inside it. */
  circulant#starOuter {
    radius: 0.94
    vertices: sample(list(7, 8, 9, 10, 12, 16))
    steps: list(3)
    bow: -0.2..0.5
    filled: true
    paint: { fill: "#8e1b2b"; fill-opacity: 0.75; stroke: "#f1ece0"; stroke-width: 0.035 }
  }
  | placement#starOuterRow {}
  circulant#starInner {
    radius: 0.5
    vertices: #starOuter[vertices]
    steps: list(2)
    bow: 0.2..0.9
    phase: 90 + 180 / #starOuter[vertices]
    filled: true
    paint: { fill: "#d9a933"; fill-opacity: 0.7; stroke: "#f1ece0"; stroke-width: 0.03 }
  }
  | placement#starInnerRow {}
  ring#starHub {
    radius: 0.13
    filled: true
    paint: { fill: "#1b3a8a"; fill-opacity: 1; stroke: "#f1ece0"; stroke-width: 0.03 }
  }
  | placement#starHubRow {}
  merge#starTracery { items: #starOuterRow, #starInnerRow, #starHubRow }
  | linearRepeat#starTraceries { linear-count: 1 }
  | placement#starTraceryRow {}

  /* 3. A wheel: a cusped stone rim on spokes, the glass seen between them, a light between each pair. */
  gear#wheel {
    radius: 0.86
    teeth: sample(list(16, 20, 24, 32, 40))
    tooth-style: sample(list("rounded", "pointed", "trapezoid", "rounded"))
    addendum: 0.6..1.4
    rim-ratio: 0.8..0.9
    hub-ratio: 0.18..0.3
    bore-ratio: 0.08
    spokes: sample(list(6, 8, 10, 12, 16))
    spoke-width: 0.15..0.35
    spoke-twist: sample(list(0, 0, 0, 18, -24))
    filled: true
    paint: { fill: "#f1ece0"; fill-opacity: 1; stroke: "#2b2118"; stroke-opacity: 0.5; stroke-width: 0.01 }
  }
  | placement#wheelRow {}
  ring#wheelLight {
    radius: 0.09
    filled: true
    paint: { fill: "#8e1b2b"; fill-opacity: 1; stroke: "#f1ece0"; stroke-width: 0.025 }
  }
  | radialRepeat#wheelLights { repeat-count: #wheel[spokes]; repeat-radius: 0.55; repeat-phase: 90 + 180 / #wheel[spokes] }
  | placement#wheelLightsRow {}
  merge#wheelTracery { items: #wheelRow, #wheelLightsRow }
  | linearRepeat#wheelTraceries { linear-count: 1 }
  | placement#wheelTraceryRow {}

  /* 4. A guilloche: one spirograph line, a wheel rolled inside a ring whose tooth count shares no factor with
     its own, so the line loops many times before it closes, woven over and under itself. */
  parametric#guilloche {
    curve: "spirograph"
    radius: 0.9
    coefficients: { mode: "inside"; fixed-teeth: var(guilloche-teeth); rolling-teeth: var(guilloche-roll); pen-offset: var(guilloche-pen) }
    paint: { stroke: "#f1ece0"; stroke-width: 0.04 }
  }
  | weave#guillocheWeave { weave-alternate: true; weave-gap: 0.04 }
  | placement#guillocheRow {}
  ring#guillocheHub {
    radius: 0.16
    filled: true
    paint: { fill: "#d9a933"; fill-opacity: 1; stroke: "#f1ece0"; stroke-width: 0.03 }
  }
  | placement#guillocheHubRow {}
  merge#guillocheTracery { items: #guillocheRow, #guillocheHubRow }
  | linearRepeat#guillocheTraceries { linear-count: 1 }
  | placement#guillocheTraceryRow {}

  /* 5. Panes: the glass divided into cells, a leaded mosaic, the stone between them. The cells are laid at
     the plate's own scale, where their walls' widths hold, and brought to unit radius. */
  ring#paneField { radius: 0.93; filled: true; paint: { fill: "#f1ece0"; fill-opacity: 1; stroke-width: 0 } }
  | placement#paneFieldRow {}
  ring#paneDisc { radius: 93; filled: true; paint: { fill-opacity: 0; stroke-width: 0 } }
  | voronoi#panes {
    voronoi-distribution: sample(list("phyllotaxis", "rings", "poisson", "phyllotaxis"))
    voronoi-count: 20..64
    voronoi-relax: 2
    voronoi-filled: true
    voronoi-wall-thickness: 3.5
    voronoi-corner-radius: 1.5
    voronoi-draw-source: false
    paint: { fill: "#1b3a8a"; fill-opacity: 1; stroke-width: 0 }
  }
  | transform#panesSize { transform-scale: 0.01 }
  | placement#panesRow {}
  merge#paneTracery { items: #paneFieldRow, #panesRow }
  | linearRepeat#paneTraceries { linear-count: 1 }
  | placement#paneTraceryRow {}

  /* 6. Interlace: a ring of circles, each passing over and under its neighbours. */
  ring#orbit { radius: 0.3..0.5; paint: { stroke: "#f1ece0"; stroke-width: 0.05 } }
  | radialRepeat#orbits { repeat-count: sample(list(5, 6, 7, 8, 9)); repeat-radius: 0.47 }
  | weave#interlace { weave-across: true; weave-alternate: true; weave-gap: 0.05 }
  | placement#interlaceRow {}
  ring#interlaceHub {
    radius: 0.12
    filled: true
    paint: { fill: "#8e1b2b"; fill-opacity: 1; stroke: "#f1ece0"; stroke-width: 0.03 }
  }
  | placement#interlaceHubRow {}
  merge#interlaceTracery { items: #interlaceRow, #interlaceHubRow }
  | linearRepeat#interlaceTraceries { linear-count: 1 }
  | placement#interlaceTraceryRow {}

  /* 7. A sunflower: florets laid by the golden angle, each joined to its 13th and 21st neighbours, which are the
     two families of spirals the angle lays, so that they make a lattice of curved lozenges. */
  phyllotaxis#florets { count: 89..200; radius: 0.92; inner-radius: 0.1..0.3 }
  connect#spirals {
    anchors: #florets::anchor(points)
    connect-jumps: list(13, 21)
    connect-wrap: false
    paint: { stroke: "#f1ece0"; stroke-width: 0.022 }
  }
  | placement#spiralsRow {}
  ring#floret { radius: 0.018; filled: true; paint: { fill: "#d9a933"; fill-opacity: 1; stroke-width: 0 } }
  | anchorInstances#floretDots { anchors: #florets::anchor(points) }
  | placement#floretDotsRow {}
  merge#spiralTracery { items: #spiralsRow, #floretDotsRow }
  | linearRepeat#spiralTraceries { linear-count: 1 }
  | placement#spiralTraceryRow {}

  merge#rose {
    items: #roseRecessRow, #spandrelFoilsRow, #roseMouldingRow, #roseRevealRow, #roseGlassRow, #petalTraceryRow, #starTraceryRow, #wheelTraceryRow, #guillocheTraceryRow, #paneTraceryRow, #interlaceTraceryRow, #spiralTraceryRow
  }

  /* The rose stands at the centre of the front; where the centre is a great window, in its head; where it is
     tiers of arcades, in the gable. */
  #rose
  | transform#roseAt {
    transform-scale: if var(form) == 2 then min(0.4 * var(tw), 0.45 * (var(zone-hi) - var(zone-lo))) else list(var(rose-r), var(gw) * (0.36 + 0.07 * var(apex)), min(0.2 * var(nw), 0.26 * var(gable-h))):nth(var(centre) - 1)
    transform-offset: { x: 0; y: if var(centre) == 1 || var(form) == 2 then var(orn-y) else (if var(centre) == 2 then var(gw-y) + var(gw) * (0.47 * var(apex) + 0.1) else var(top) + 0.36 * var(gable-h)) }
  }
  | linearRepeat#roses { linear-count: 1 }
  | placement#roseRow {}

  /* ---- The great window, a unit half-width wide, springing at its origin ---- */

  path#greatHood {
    d: "M -1 -2.06 L -1 0" + var(head) + " L 1 -2.06 Z"
    scale: 1.12
    filled: true
    paint: {
      fill: "#f1ece0"
      fill-opacity: 1
      stroke: "#2b2118"
      stroke-opacity: 0.55
      stroke-width: 0.008
    }
  }
  | placement#greatHoodRow {}
  path#greatRecess {
    d: "M -1 -2.2 L -1 0" + var(head) + " L 1 -2.2 Z"
    filled: true
    paint: {
      fill: "#8e8674"
      fill-opacity: 1
      stroke: "#2b2118"
      stroke-opacity: 0.5
      stroke-width: 0.006
    }
  }
  | placement#greatRecessRow {}
  path#greatReveal {
    d: "M -1 -2.2 L -1 0" + var(head) + " L 1 -2.2 Z"
    scale: 0.95
    filled: true
    paint: { fill: "#a39c8b"; fill-opacity: 1; stroke-width: 0 }
  }
  | transform#greatRevealAt { transform-offset: { x: 0 - 0.05 * var(shade); y: -0.02 } }
  | placement#greatRevealRow {}
  path#greatLight {
    d: "M -1 " + (0 - 2.1 / var(light-w)) + " L -1 0" + var(head) + " L 1 " + (0 - 2.1 / var(light-w)) + " Z"
    scale: var(light-w)
    filled: true
    paint: { fill: "#1d3566"; fill-opacity: 1; stroke: "#f1ece0"; stroke-width: 0.014 }
  }
  | linearRepeat#greatLights { linear-count: var(lights); linear-step: { x: var(gl-step); y: 0 }; linear-align: "center" }
  | placement#greatLightsRow {}
  path#greatLead {
    d: "M -1 -0.003 L 1 -0.003 L 1 0.003 L -1 0.003 Z"
    filled: true
    paint: { fill: "#120d0a"; fill-opacity: 0.55; stroke-width: 0 }
  }
  | linearRepeat#greatLeads { linear-count: 12; linear-step: { x: 0; y: 0.17 }; linear-align: "start" }
  | transform#greatLeadsAt { transform-offset: { x: 0; y: -2.0 } }
  | placement#greatLeadsRow {}
  path#transom {
    d: "M -0.96 -0.018 L 0.96 -0.018 L 0.96 0.018 L -0.96 0.018 Z"
    filled: true
    paint: {
      fill: "#f1ece0"
      fill-opacity: 1
      stroke: "#2b2118"
      stroke-opacity: 0.4
      stroke-width: 0.004
    }
  }
  | transform#transomAt { transform-offset: { x: 0; y: -1.05 } }
  | placement#transomRow {}

  /* The lights' tracery, one of four families the seed chooses: 1. plain lancets (the rows above); 2. each light
     subdivided into two under an oculus holding a star; 3. arches struck across every two lights, crossing into
     lozenges over a glazed field; 4. a net of stone cells, each its own pane, behind the mullions. */
  path#lightPanel {
    d: "M -1 " + (0 - 2.1 / var(light-w)) + " L -1 0" + var(head) + " L 1 " + (0 - 2.1 / var(light-w)) + " Z"
    scale: var(light-w)
    filled: true
    paint: {
      fill: "#f1ece0"
      fill-opacity: 1
      stroke: "#2b2118"
      stroke-opacity: 0.4
      stroke-width: 0.006
    }
  }
  | linearRepeat#lightPanels { linear-count: var(lights); linear-step: { x: var(gl-step); y: 0 }; linear-align: "center" }
  | placement#lightPanelsRow {}
  path#subLight {
    d: "M -1 " + (0 - 2.04 / (0.4 * var(light-w))) + " L -1 0" + var(head) + " L 1 " + (0 - 2.04 / (0.4 * var(light-w))) + " Z"
    scale: 0.4 * var(light-w)
    filled: true
    paint: { fill: "#1d3566"; fill-opacity: 1; stroke-width: 0 }
  }
  | linearRepeat#subLightPairs { linear-count: 2; linear-step: { x: 0.98 * var(light-w); y: 0 }; linear-align: "center" }
  | linearRepeat#subLights { linear-count: var(lights); linear-step: { x: var(gl-step); y: 0 }; linear-align: "center" }
  | placement#subLightsRow {}
  ring#lightEye {
    radius: 0.31 * var(light-w)
    filled: true
    paint: { fill: "#1d3566"; fill-opacity: 1; stroke-width: 0 }
  }
  | transform#lightEyeAt { transform-offset: { x: 0; y: var(light-w) * (0.36 + 0.3 * var(apex)) } }
  | linearRepeat#lightEyes { linear-count: var(lights); linear-step: { x: var(gl-step); y: 0 }; linear-align: "center" }
  | placement#lightEyesRow {}
  circulant#lightStar {
    radius: 0.29 * var(light-w)
    vertices: sample(list(3, 4, 5, 6))
    steps: list(1)
    bow: 0.3..0.9
    phase: 90
    filled: true
    paint: { fill: "#8e1b2b"; fill-opacity: 1; stroke: "#f1ece0"; stroke-width: 0.006 }
  }
  | transform#lightStarAt { transform-offset: { x: 0; y: var(light-w) * (0.36 + 0.3 * var(apex)) } }
  | linearRepeat#lightStars { linear-count: var(lights); linear-step: { x: var(gl-step); y: 0 }; linear-align: "center" }
  | placement#lightStarsRow {}
  merge#subdividedLights { items: #lightPanelsRow, #subLightsRow, #lightEyesRow, #lightStarsRow }
  | linearRepeat#subdividedLightSets { linear-count: 1 }
  | placement#subdividedLightsRow {}

  path#gwPane {
    d: "M " + (0 - 0.5 * var(gl-step)) + " -2.2 L " + 0.5 * var(gl-step) + " -2.2 L " + 0.5 * var(gl-step) + " 2.4 L " + (0 - 0.5 * var(gl-step)) + " 2.4 Z"
    filled: true
    paint: { fill: "#1d3566"; fill-opacity: 1; stroke-width: 0 }
  }
  | linearRepeat#gwPanes { linear-count: var(lights); linear-step: { x: var(gl-step); y: 0 }; linear-align: "center" }
  | clip#gwPanesCut { clip-shape: "path"; clip-d: var(gw-field) }
  | placement#gwPanesRow {}
  path#gwLead {
    d: "M -1 -0.004 L 1 -0.004 L 1 0.004 L -1 0.004 Z"
    filled: true
    paint: { fill: "#120d0a"; fill-opacity: 0.5; stroke-width: 0 }
  }
  | linearRepeat#gwLeads { linear-count: 26; linear-step: { x: 0; y: 0.17 }; linear-align: "start" }
  | transform#gwLeadsAt { transform-offset: { x: 0; y: -2.0 } }
  | clip#gwLeadsCut { clip-shape: "path"; clip-d: var(gw-field) }
  | placement#gwLeadsRow {}
  path#gwArc {
    d: "M -1 " + (0 - 2.2 / var(gl-step)) + " L -1 0" + var(head) + " L 1 " + (0 - 2.2 / var(gl-step))
    scale: var(gl-step)
    filled: false
    join: "miter"
    paint: { stroke: "#f1ece0"; stroke-width: 0.042 }
  }
  | linearRepeat#gwArcs { linear-count: var(lights) + 1; linear-step: { x: var(gl-step); y: 0 }; linear-align: "center" }
  | clip#gwArcsCut { clip-shape: "path"; clip-d: var(gw-field) }
  | placement#gwArcsRow {}
  merge#intersectLights { items: #gwLeadsRow, #gwArcsRow }
  | linearRepeat#intersectLightSets { linear-count: 1 }
  | placement#intersectLightsRow {}

  ring#gwNetDisc { radius: 240; filled: true; paint: { fill-opacity: 0; stroke-width: 0 } }
  | voronoi#gwNet {
    voronoi-distribution: sample(list("poisson", "phyllotaxis", "rings"))
    voronoi-count: 90..200
    voronoi-relax: 2
    voronoi-filled: false
    voronoi-draw-source: false
    paint: { stroke: "#120d0a"; stroke-opacity: 0.85; stroke-width: 1.8 }
  }
  | transform#gwNetSize { transform-scale: 0.01; transform-offset: { x: 0; y: -0.4 } }
  | clip#gwNetCut { clip-shape: "path"; clip-d: var(gw-field) }
  | placement#gwNetRow {}
  path#lightFrame {
    d: "M -1 " + (0 - 2.1 / var(light-w)) + " L -1 0" + var(head) + " L 1 " + (0 - 2.1 / var(light-w))
    scale: var(light-w)
    filled: false
    join: "miter"
    paint: { stroke: "#f1ece0"; stroke-width: 0.05 }
  }
  | linearRepeat#lightFrames { linear-count: var(lights); linear-step: { x: var(gl-step); y: 0 }; linear-align: "center" }
  | placement#lightFramesRow {}
  merge#netLights { items: #gwNetRow, #lightFramesRow }
  | linearRepeat#netLightSets { linear-count: 1 }
  | placement#netLightsRow {}

  merge#greatWindow {
    items: #greatHoodRow, #greatRecessRow, #greatRevealRow, #gwPanesRow, #greatLightsRow, #greatLeadsRow, #subdividedLightsRow, #intersectLightsRow, #netLightsRow, #transomRow
  }
  #greatWindow
  | transform#greatWindowAt { transform-scale: var(gw); transform-offset: { x: 0; y: var(gw-y) } }
  | linearRepeat#greatWindows { linear-count: 1 }
  | placement#greatWindowRow {}

  /* ---- Tiers of arcades, each a band of arches on slender columns ---- */

  path#tierBand {
    d: "M " + (0 - 0.94 * var(nw)) + " 0 L " + 0.94 * var(nw) + " 0 L " + 0.94 * var(nw) + " 6 L " + (0 - 0.94 * var(nw)) + " 6 Z"
    filled: true
    paint: { fill: "#f1ece0"; fill-opacity: 1; stroke: "#2b2118"; stroke-opacity: 0.55; stroke-width: 1 }
  }
  | placement#tierBandRow {}
  path#tierArch {
    d: "M -1 " + (0 - (var(tier-h) - 16) / var(bay-s) + var(apex)) + " L -1 0" + var(head) + " L 1 " + (0 - (var(tier-h) - 16) / var(bay-s) + var(apex)) + " Z"
    scale: var(bay-s)
    filled: true
    paint: { fill: "#8e8674"; fill-opacity: 1; stroke: "#2b2118"; stroke-opacity: 0.5; stroke-width: 0.8 }
  }
  | linearRepeat#tierArches {
    linear-count: var(bays)
    linear-step: { x: 1.84 * var(nw) / var(bays); y: 0 }
    linear-align: "center"
  }
  | transform#tierArchesAt { transform-offset: { x: 0; y: var(tier-h) - 6 - var(bay-s) * var(apex) } }
  | placement#tierArchesRow {}
  path#tierColumn {
    d: "M -1.6 8 L 1.6 8 L 1.6 " + (var(tier-h) - 8 - var(bay-s) * var(apex)) + " L -1.6 " + (var(tier-h) - 8 - var(bay-s) * var(apex)) + " Z"
    filled: true
    paint: { fill: "#f1ece0"; fill-opacity: 1; stroke: "#2b2118"; stroke-opacity: 0.45; stroke-width: 0.6 }
  }
  | linearRepeat#tierColumns {
    linear-count: var(bays)
    linear-step: { x: 1.84 * var(nw) / var(bays); y: 0 }
    linear-align: "center"
  }
  | placement#tierColumnsRow {}
  ring#tierStatue {
    radius: 0.28 * var(bay-s)
    filled: true
    paint: { fill: "#d4ccb8"; fill-opacity: 1; stroke: "#2b2118"; stroke-opacity: 0.5; stroke-width: 0.6 }
  }
  | linearRepeat#tierStatues {
    linear-count: var(bays)
    linear-step: { x: 1.84 * var(nw) / var(bays); y: 0 }
    linear-align: "center"
  }
  | transform#tierStatuesAt { transform-offset: { x: 0; y: 0.55 * var(tier-h) } }
  | placement#tierStatuesRow {}
  merge#tier { items: #tierBandRow, #tierArchesRow, #tierColumnsRow, #tierStatuesRow }
  | linearRepeat#tierStack { linear-count: var(tiers); linear-step: { x: 0; y: var(tier-h) }; linear-align: "start" }
  | transform#tierStackAt { transform-offset: { x: 0; y: var(zone-lo) - 6 } }
  | placement#tiersRow {}

  /* ---- The gallery band: kings in their niches, or a blind arcade ---- */

  path#galleryCourse {
    d: "M " + (0 - var(nw)) + " " + var(k0) + " L " + var(nw) + " " + var(k0) + " L " + var(nw) + " " + var(k1) + " L " + (0 - var(nw)) + " " + var(k1) + " Z"
    filled: true
    paint: { fill: "#f1ece0"; fill-opacity: 1; stroke: "#2b2118"; stroke-opacity: 0.55; stroke-width: 1 }
  }
  | placement#galleryCourseRow {}
  path#niche {
    d: "M -1 " + (0 - var(niche-l)) + " L -1 0" + var(head) + " L 1 " + (0 - var(niche-l)) + " Z"
    scale: var(niche-s)
    filled: true
    paint: { fill: "#8e8674"; fill-opacity: 1; stroke: "#2b2118"; stroke-opacity: 0.5; stroke-width: 0.8 }
  }
  | linearRepeat#niches { linear-count: var(kings); linear-step: { x: var(niche-step); y: 0 }; linear-align: "center" }
  | transform#nichesAt { transform-offset: { x: 0; y: var(niche-y) } }
  | placement#nichesRow {}
  path#kingRobe {
    d: "M -1 " + (0 - var(king-l)) + " L -1 0 A 1 1 0 0 0 1 0 L 1 " + (0 - var(king-l)) + " Z"
    scale: 0.55 * var(niche-s)
    filled: true
    paint: { fill: "#f1ece0"; fill-opacity: 1; stroke: "#2b2118"; stroke-opacity: 0.5; stroke-width: 0.8 }
  }
  | linearRepeat#kingRobes { linear-count: var(kings); linear-step: { x: var(niche-step); y: 0 }; linear-align: "center" }
  | transform#kingRobesAt { transform-offset: { x: 0; y: var(king-y) } }
  | placement#kingRobesRow {}
  ring#kingHead {
    radius: 0.32 * var(niche-s)
    filled: true
    paint: { fill: "#f1ece0"; fill-opacity: 1; stroke: "#2b2118"; stroke-opacity: 0.5; stroke-width: 0.8 }
  }
  | linearRepeat#kingHeads { linear-count: var(kings); linear-step: { x: var(niche-step); y: 0 }; linear-align: "center" }
  | transform#kingHeadsAt { transform-offset: { x: 0; y: var(king-y) + 0.85 * var(niche-s) } }
  | placement#kingHeadsRow {}
  path#crown {
    d: "M -1 0 L 1 0 L 1 1 L 0.5 0.55 L 0 1 L -0.5 0.55 L -1 1 Z"
    scale: 0.32 * var(niche-s)
    filled: true
    paint: { fill: "#d9a933"; fill-opacity: 1; stroke: "#2b2118"; stroke-opacity: 0.6; stroke-width: 0.6 }
  }
  | linearRepeat#crowns { linear-count: var(kings); linear-step: { x: var(niche-step); y: 0 }; linear-align: "center" }
  | transform#crownsAt { transform-offset: { x: 0; y: var(king-y) + 1.1 * var(niche-s) } }
  | placement#crownsRow {}
  merge#kingsGallery { items: #nichesRow, #kingRobesRow, #kingHeadsRow, #crownsRow }
  | linearRepeat#kingsGalleries { linear-count: 1 }
  | placement#kingsGalleryRow {}
  path#blindArch {
    d: "M -1 " + (0 - (var(blind-y) - var(k0) - 7) / var(blind-s)) + " L -1 0" + var(head) + " L 1 " + (0 - (var(blind-y) - var(k0) - 7) / var(blind-s)) + " Z"
    scale: var(blind-s)
    filled: true
    paint: { fill: "#8e8674"; fill-opacity: 1; stroke: "#2b2118"; stroke-opacity: 0.5; stroke-width: 0.8 }
  }
  | linearRepeat#blindArches {
    linear-count: 2 * var(kings)
    linear-step: { x: var(blind-step); y: 0 }
    linear-align: "center"
  }
  | transform#blindArchesAt { transform-offset: { x: 0; y: var(blind-y) } }
  | placement#blindArchesRow {}
  ring#blindFoil {
    radius: 0.32 * var(blind-s)
    filled: true
    paint: { fill: "#f1ece0"; fill-opacity: 1; stroke: "#2b2118"; stroke-opacity: 0.5; stroke-width: 0.6 }
  }
  | radialRepeat#blindTrefoil { repeat-count: 3; repeat-radius: 0.36 * var(blind-s); repeat-phase: 90 }
  | linearRepeat#blindFoils {
    linear-count: 2 * var(kings)
    linear-step: { x: var(blind-step); y: 0 }
    linear-align: "center"
  }
  | transform#blindFoilsAt { transform-offset: { x: 0; y: var(blind-y) + 0.45 * var(blind-s) * var(apex) } }
  | placement#blindFoilsRow {}
  merge#blindGallery { items: #blindArchesRow, #blindFoilsRow }
  | linearRepeat#blindGalleries { linear-count: 1 }
  | placement#blindGalleryRow {}

  /* The shafts, laid here so they stand before the aisles' and the nave's edges. */
  path#shaft {
    d: "M " + (0 - 0.1 * var(aw)) + " " + (var(ground) - 30) + " L " + 0.1 * var(aw) + " " + (var(ground) - 30) + " L " + 0.1 * var(aw) + " " + var(shaft-top) + " L 0 " + (var(shaft-top) + 0.55 * var(aw)) + " L " + (0 - 0.1 * var(aw)) + " " + var(shaft-top) + " Z"
    filled: true
    join: "miter"
    paint: { fill: "#f1ece0"; fill-opacity: 1; stroke: "#2b2118"; stroke-opacity: 0.55; stroke-width: 1.1 }
  }
  | anchorInstances#shafts { anchors: #shaftSeats::anchor(shafts) }
  | placement#shaftsRow {}
  path#shaftShade {
    d: "M 0 " + (var(ground) - 30) + " L " + var(shade) * 0.1 * var(aw) + " " + (var(ground) - 30) + " L " + var(shade) * 0.1 * var(aw) + " " + var(shaft-top) + " L 0 " + (var(shaft-top) + 0.55 * var(aw)) + " Z"
    filled: true
    paint: { fill: "#000000"; fill-opacity: 0.17; stroke-width: 0 }
  }
  | anchorInstances#shaftShades { anchors: #shaftSeats::anchor(shafts) }
  | placement#shaftShadesRow {}
  ring#shaftKnop {
    radius: 0.035 * var(aw)
    filled: true
    paint: { fill: "#f1ece0"; fill-opacity: 1; stroke: "#2b2118"; stroke-opacity: 0.55; stroke-width: 0.8 }
  }
  | transform#shaftKnopAt { transform-offset: { x: 0; y: var(shaft-top) + 0.55 * var(aw) } }
  | anchorInstances#shaftKnops { anchors: #shaftSeats::anchor(shafts) }
  | placement#shaftKnopsRow {}

  /* The portals: the centre's, and one in each tower or aisle where the front has three. */
  anchors#portalSeats {
    anchors-set: "portals"
    anchors-points: list({ x: k * var(side-x); y: if k == 0 then var(portal-y) else var(side-portal-y) } for k in list(0, -1, 1) if k == 0 || var(portals) == 3)
  }
  #portal
  | transform#portalSize { transform-scale: var(pw2) }
  | anchorInstances#portals { anchors: #portalSeats::anchor(portals) }
  | placement#portalsRow {}
  #portals[instances]:nth(0) { transform-scale: var(pw) }

  /* Shadow gathering at the foot of the front. */
  path#footShade {
    d: "M " + (0 - var(nw) - var(aw) - 20) + " 0 L " + (var(nw) + var(aw) + 20) + " 0 L " + (var(nw) + var(aw) + 20) + " 10 L " + (0 - var(nw) - var(aw) - 20) + " 10 Z"
    filled: true
    paint: { fill: "#000000"; fill-opacity: 0.05; stroke-width: 0 }
  }
  | linearRepeat#footShades { linear-count: 9; linear-step: { x: 0; y: 10 }; linear-align: "start" }
  | transform#footShadesAt { transform-offset: { x: 0; y: var(ground) } }
  | placement#footShadeRow {}

  /* =============================== The parvis ===============================
     The square before the front, its paving drawn toward the great door, the steps up to the doors, and at night
     the light falling from them. */

  path#parvis {
    d: "M -520 -780 L 520 -780 L 520 " + (var(ground) - 18) + " L -520 " + (var(ground) - 18) + " Z"
    filled: true
    paint: { fill: "#8e8674"; fill-opacity: 1; stroke-width: 0 }
  }
  | placement#parvisRow {}
  path#parvisDepth {
    d: "M -520 0 L 520 0 L 520 18 L -520 18 Z"
    filled: true
    paint: { fill: "#000000"; fill-opacity: 0.04; stroke-width: 0 }
  }
  | linearRepeat#parvisDepths { linear-count: 10; linear-step: { x: 0; y: -18 }; linear-align: "start" }
  | transform#parvisDepthsAt { transform-offset: { x: 0; y: -798 } }
  | placement#parvisDepthRow {}
  path#paving {
    d: "M 0 0 L 1 0"
    filled: false
    paint: { stroke: "#2b2118"; stroke-opacity: 0.22; stroke-width: 1 }
  }
  | linearRepeat#pavings { linear-count: 25; linear-step: { x: 0; y: 0 }; linear-align: "start" }
  | placement#pavingRow {}
  #pavings[instances] { d: "M " + (index - 12) * 40 + " " + (var(ground) - 18) + " L " + (index - 12) * 190 + " -780" }
  path#pavingJoint {
    d: "M 0 0 L 1 0"
    filled: false
    paint: { stroke: "#2b2118"; stroke-opacity: 0.2; stroke-width: 1 }
  }
  | linearRepeat#pavingJoints { linear-count: 9; linear-step: { x: 0; y: 0 }; linear-align: "start" }
  | placement#pavingJointRow {}
  #pavingJoints[instances] {
    d: "M -520 " + (var(ground) - 18 - 3 * pow(index + 1, 1.9)) + " L 520 " + (var(ground) - 18 - 3 * pow(index + 1, 1.9))
  }
  ring#doorLight { radius: 1; filled: true; paint: { fill: "#ffc46b"; fill-opacity: 0.1; stroke-width: 0 } }
  | linearRepeat#doorLights { linear-count: 4; linear-step: { x: 0; y: 0 }; linear-align: "start" }
  | transform#doorLightsAt { transform-aspect-y: 0.3; transform-offset: { x: 0; y: var(ground) - 30 } }
  | placement#doorLightRow {}
  #doorLights[instances] { radius: var(pw) * (1.2 + 0.9 * index) }
  path#step {
    d: "M " + (0 - var(nw) - var(aw) - 40) + " -6 L " + (var(nw) + var(aw) + 40) + " -6 L " + (var(nw) + var(aw) + 40) + " 0 L " + (0 - var(nw) - var(aw) - 40) + " 0 Z"
    filled: true
    paint: { fill: "#f1ece0"; fill-opacity: 1; stroke: "#2b2118"; stroke-opacity: 0.5; stroke-width: 0.8 }
  }
  | linearRepeat#steps { linear-count: 3; linear-step: { x: 0; y: 6 }; linear-align: "start" }
  | transform#stepsAt { transform-offset: { x: 0; y: var(ground) - 12 } }
  | placement#stepsRow {}

  /* =============================== The scene ===============================
     Laid once, so that the seed's colours can paint it. */

  merge#sceneParts {
    items: #skyRow, #glowRow, #starsRow, #sunHaloRow, #sunRow, #cloudRow, #cloudLightRow, #housesRow, #treesRow, #flecheRow, #aislesRow, #aisleCoursesRow, #aisleMosaicsRow, #gableRow, #gableShadeRow, #gableMosaicRow, #mosaicHalosRow, #mosaicFiguresRow, #gableFoilsRow, #gableCrocketsRow, #gableCrossRow, #naveMassRow, #naveCoursesRow, #naveJointsRow, #naveJointsBRow, #naveShadeRow, #galleryBandRow, #galleryArchesRow, #towersRow, #bayWindowsRow, #greatWindowRow, #roseRow, #tiersRow, #galleryCourseRow, #kingsGalleryRow, #blindGalleryRow, #shaftsRow, #shaftShadesRow, #shaftKnopsRow, #portalsRow, #footShadeRow, #parvisRow, #parvisDepthRow, #pavingRow, #pavingJointRow, #doorLightRow, #stepsRow
  }
  | linearRepeat#scene { linear-count: 1 }
  | placement#sceneRow {}

  output#plate { items: #sceneRow }

  /* ---- What each front has ----
     A part the front does not have is hidden on the scene's one copy, each placement by name. */
  #scene[instances] {
    #needleRow[visible]: var(crown) == 1
    #needleShadeRow[visible]: var(crown) == 1
    #spireBandsRow[visible]: var(crown) == 1
    #lucarneRow[visible]: var(crown) == 1
    #lucarneLightRow[visible]: var(crown) == 1
    #crocketsRow[visible]: var(crown) <= 2
    #spireCrossRow[visible]: var(crown) <= 2
    #openworkRow[visible]: var(crown) == 2
    #openworkRibsRow[visible]: var(crown) == 2
    #openworkFoilsRow[visible]: var(crown) == 2
    #openworkEdgeRow[visible]: var(crown) == 2
    #helmRow[visible]: var(crown) == 4
    #helmShadeRow[visible]: var(crown) == 4
    #helmBallRow[visible]: var(crown) == 4
    #towersRow[visible]: var(form) != 3
    #aislesRow[visible]: var(form) != 1
    #aisleCoursesRow[visible]: var(form) != 1
    #bayWindowsRow[visible]: var(form) != 1
    #shaftsRow[visible]: var(form) != 1
    #shaftShadesRow[visible]: var(form) != 1
    #shaftKnopsRow[visible]: var(form) != 1
    #aisleMosaicsRow[visible]: var(form) == 3
    #gableMosaicRow[visible]: var(form) == 3
    #mosaicFiguresRow[visible]: var(form) == 3
    #mosaicHalosRow[visible]: var(form) == 3
    #galleryBandRow[visible]: var(form) != 3
    #galleryArchesRow[visible]: var(form) != 3
    #gableFoilsRow[visible]: var(form) != 3 && var(centre) != 3
    #naveShadeRow[visible]: var(form) == 1
    #flecheRow[visible]: var(form) == 1 && var(crown) != 1
    #roseRecessRow[visible]: var(centre) == 1 && var(form) != 2
    #spandrelFoilsRow[visible]: var(centre) == 1 && var(form) != 2
    #towerWindowRow[visible]: var(form) != 2 && var(tower-win) == 1
    #towerRoundelRow[visible]: var(form) != 2 && var(tower-win) == 2
    #starRoundelRow[visible]: var(roundel-kind) == 1
    #wheelRoundelRow[visible]: var(roundel-kind) == 2
    #loopRoundelRow[visible]: var(roundel-kind) == 3
    #orbitRoundelRow[visible]: var(roundel-kind) == 4
    #foldRoundelRow[visible]: var(roundel-kind) == 5
    #petalTraceryRow[visible]: var(tracery) == 1
    #starTraceryRow[visible]: var(tracery) == 2
    #wheelTraceryRow[visible]: var(tracery) == 3
    #guillocheTraceryRow[visible]: var(tracery) == 4
    #paneTraceryRow[visible]: var(tracery) == 5
    #interlaceTraceryRow[visible]: var(tracery) == 6
    #spiralTraceryRow[visible]: var(tracery) == 7
    #greatWindowRow[visible]: var(form) != 2 && var(centre) == 2
    #tiersRow[visible]: var(form) != 2 && var(centre) == 3
    #kingsGalleryRow[visible]: var(gallery) == 1
    #blindGalleryRow[visible]: var(gallery) == 2
    #lancetsRow[visible]: var(tl-kind) <= 2
    #leadsRow[visible]: var(tl-kind) <= 2
    #plateTraceryRow[visible]: var(tl-kind) == 1
    #barTraceryRow[visible]: var(tl-kind) == 2
    #intersectTraceryRow[visible]: var(tl-kind) == 3
    #netTraceryRow[visible]: var(tl-kind) == 4
    #openingsRow[visible]: var(bf-kind) != 3
    #louvresRow[visible]: var(bf-kind) != 3
    #belfryShaftRow[visible]: var(bf-kind) != 3
    #wheelBelfryRow[visible]: var(bf-kind) == 2
    #screenBelfryRow[visible]: var(bf-kind) == 3
    #greatLightsRow[visible]: var(gl-kind) == 1
    #greatLeadsRow[visible]: var(gl-kind) == 1
    #gwPanesRow[visible]: var(gl-kind) >= 3
    #subdividedLightsRow[visible]: var(gl-kind) == 2
    #intersectLightsRow[visible]: var(gl-kind) == 3
    #netLightsRow[visible]: var(gl-kind) == 4
    #wimpergFoilRow[visible]: var(gable-kind) == 1
    #blindGableRow[visible]: var(gable-kind) == 2
    #wheelGableRow[visible]: var(gable-kind) == 3
    #loopGableRow[visible]: var(gable-kind) == 4
    #figuredTympanumRow[visible]: var(tymp-kind) == 1
    #interlaceTympanumRow[visible]: var(tymp-kind) == 2
    #sunTympanumRow[visible]: var(tymp-kind) == 3
    #sunflowerTympanumRow[visible]: var(tymp-kind) == 4
    #doorLightRow[visible]: var(night) > 0.5
    #starsRow[visible]: var(night) > 0
  }

  /* ---- Paint on copies ---- */

  #glowBands[instances] {
    paint: {
      #glowBand[fill]: var(c-glow)
      #glowBand[fill-opacity]: 0.85 * pow(1 - index / count(self:all), 2.4)
    }
  }
  #sunHalos[instances] {
    radius: 34 + 12 * index
    paint: {
      #sunHalo[fill]: var(c-sun)
      #sunHalo[fill-opacity]: 0.1 * pow(1 - index / count(self:all), 1.5)
    }
  }
  #stars[instances] { paint: { #star[fill-opacity]: sample(0.35 * var(night)..var(night), draw) } }
  #cloudPuffs[instances] {
    radius: 50 + 110 * random(var(cloud-seed), 1, index)
    paint: { #cloudPuff[fill]: mix(var(c-cloud), var(c-sky), 0.45); #cloudPuff[fill-opacity]: 0.55 }
  }
  #cloudLights[instances] {
    radius: 0.8 * (50 + 110 * random(var(cloud-seed), 1, index))
    paint: { #cloudLight[fill]: var(c-cloud); #cloudLight[fill-opacity]: 0.45 }
  }
  #houses[instances] {
    scale: sample(8..20, draw)
    paint: { #house[fill]: mix(var(c-haze), var(c-dark), 0.18 + 0.1 * random(var(plate-seed), 2, index)) }
  }
  #trees[instances] { radius: sample(7..16, draw); paint: { #tree[fill]: mix(var(c-haze), "#2f4a33", 0.3) } }
  #towerShadeStrips[instances] { paint: { #towerShadeStrip[fill-opacity]: 0.24 * pow(1 - index / count(self:all), 1.6) } }
  #naveShadeStrips[instances] { paint: { #naveShadeStrip[fill-opacity]: 0.16 * pow(1 - index / count(self:all), 1.6) } }
  #footShades[instances] { paint: { #footShade[fill-opacity]: 0.16 * pow(1 - index / count(self:all), 1.5) } }
  #parvisDepths[instances] { paint: { #parvisDepth[fill-opacity]: 0.03 * (count(self:all) - index) } }
  #orders[instances] {
    paint: { #order[fill]: if index % 2 == 0 then var(c-light) else mix(var(c-mid), var(c-dark), 0.25) }
  }
  #rosePetals[instances] {
    paint: { #petal[fill]: mix(mix("#8e1b2b", "#1b3a8a", index % 2), "#f4b04a", 0.6 * var(night)) }
  }
  #greatLights[instances] {
    paint: {
      #greatLight[fill]: mix(ramp(list("#1b3a8a", "#8e1b2b", "#1f6b4a", "#b07a1c", "#4a2a7a", "#1b3a8a"), random(var(glass-seed), 1, index)), "#f4b04a", 0.6 * var(night))
    }
  }
  #twPanes[instances] {
    paint: {
      #twPane[fill]: mix(ramp(list("#1b3a8a", "#8e1b2b", "#1f6b4a", "#b07a1c", "#4a2a7a", "#1b3a8a"), random(var(glass-seed), 2, index)), "#f4b04a", 0.6 * var(night))
    }
  }
  #gwPanes[instances] {
    paint: {
      #gwPane[fill]: mix(ramp(list("#1b3a8a", "#8e1b2b", "#1f6b4a", "#b07a1c", "#4a2a7a", "#1b3a8a"), random(var(glass-seed), 3, index)), "#f4b04a", 0.6 * var(night))
    }
  }
  #subLights[instances] {
    paint: {
      #subLight[fill]: mix(ramp(list("#1b3a8a", "#8e1b2b", "#1f6b4a", "#b07a1c", "#4a2a7a", "#1b3a8a"), random(var(glass-seed), 4, index)), "#f4b04a", 0.6 * var(night))
    }
  }
  #lancets[instances] {
    paint: {
      #lancet[fill]: mix(ramp(list("#1b3a8a", "#8e1b2b", "#1f6b4a", "#1b3a8a"), random(var(glass-seed), 5, index)), "#f4b04a", 0.7 * var(night))
    }
  }

  /* The stone, the sky and the glass, chosen by the seed. Light stone is the carving, mid stone the walls, dark stone
     the shadows and reveals. */
  #scene[instances] {
    paint: {
      #skyField[fill]: var(c-sky)
      #galleryArch[fill]: var(c-sky)
      #piercing[fill]: var(c-sky)
      #openwork[fill]: var(c-sky)
      #sun[fill]: var(c-sun)
      #openwork[stroke]: var(c-light)
      #openworkRib[fill]: var(c-light)
      #openworkFoil[stroke]: var(c-light)
      #wimperg[fill]: var(c-light)
      #wimpergCrocket[fill]: var(c-light)
      #fleuron[fill]: var(c-light)
      #portalPinnacle[fill]: var(c-light)
      #lintel[fill]: var(c-light)
      #trumeau[fill]: var(c-light)
      #hood[fill]: var(c-light)
      #sill[fill]: var(c-light)
      #belfryHood[fill]: var(c-light)
      #belfryShaft[fill]: var(c-light)
      #crocket[fill]: var(c-light)
      #lucarne[fill]: var(c-light)
      #towerString[fill]: var(c-light)
      #buttress[fill]: var(c-light)
      #pinnacleKnop[fill]: var(c-light)
      #cornice[fill]: var(c-light)
      #balustrade[fill]: var(c-light)
      #gableCrocket[fill]: var(c-light)
      #galleryBand[fill]: var(c-light)
      #roseMoulding[fill]: var(c-light)
      #greatHood[fill]: var(c-light)
      #transom[fill]: var(c-light)
      #tierBand[fill]: var(c-light)
      #tierColumn[fill]: var(c-light)
      #galleryCourse[fill]: var(c-light)
      #kingRobe[fill]: var(c-light)
      #kingHead[fill]: var(c-light)
      #blindFoil[fill]: var(c-light)
      #shaft[fill]: var(c-light)
      #shaftKnop[fill]: var(c-light)
      #step[fill]: var(c-light)
      #tympanum[fill]: var(c-mid)
      #pierFigure[fill]: var(c-mid)
      #pierHead[fill]: var(c-mid)
      #needle[fill]: var(c-mid)
      #pinnacle[fill]: var(c-mid)
      #towerMass[fill]: var(c-mid)
      #aisleMass[fill]: var(c-mid)
      #gableFace[fill]: var(c-mid)
      #naveMass[fill]: var(c-mid)
      #tierStatue[fill]: var(c-mid)
      #parvis[fill]: mix(var(c-dark), "#77716a", 0.65)
      #louvre[fill]: var(c-dark)
      #apostle[fill]: var(c-dark)
      #mandorla[fill]: var(c-dark)
      #hoodRecess[fill]: var(c-dark)
      #hoodReveal[fill]: mix(var(c-dark), var(c-mid), 0.45)
      #belfryReveal[fill]: mix(var(c-dark), var(c-mid), 0.45)
      #greatReveal[fill]: mix(var(c-dark), var(c-mid), 0.45)
      #belfryRecess[fill]: var(c-dark)
      #roseRecess[fill]: var(c-dark)
      #roseReveal[fill]: mix(var(c-dark), "#000000", 0.25)
      #greatRecess[fill]: var(c-dark)
      #tierArch[fill]: var(c-dark)
      #niche[fill]: var(c-dark)
      #blindArch[fill]: var(c-dark)
      #halo[fill]: var(c-gold)
      #crown[fill]: var(c-gold)
      #spireCross[fill]: var(c-gold)
      #gableCross[fill]: var(c-gold)
      #helmBall[fill]: var(c-gold)
      #gableMosaic[fill]: var(c-gold)
      #aisleMosaic[fill]: var(c-gold)
      #starOuter[stroke]: var(c-light)
      #starInner[stroke]: var(c-light)
      #starHub[stroke]: var(c-light)
      #wheel[fill]: var(c-light)
      #wheelLight[stroke]: var(c-light)
      #guilloche[stroke]: var(c-light)
      #guillocheHub[stroke]: var(c-light)
      #paneField[fill]: var(c-light)
      #orbit[stroke]: var(c-light)
      #interlaceHub[stroke]: var(c-light)
      #spirals[stroke]: var(c-light)
      #starOuter[fill]: mix("#8e1b2b", "#f4b04a", 0.6 * var(night))
      #starInner[fill]: mix("#d9a933", "#ffd27a", 0.6 * var(night))
      #wheelLight[fill]: mix("#8e1b2b", "#f4b04a", 0.6 * var(night))
      #panes[fill]: mix(ramp(list("#1b3a8a", "#8e1b2b", "#1f6b4a", "#4a2a7a"), random(var(glass-seed), 6)), "#f4b04a", 0.6 * var(night))
      #roseGlass[fill]: mix("#162a55", "#f4b04a", 0.5 * var(night))
      #oculus[fill]: mix("#8e1b2b", "#f4b04a", 0.6 * var(night))
      #wimpergFoil[fill]: mix("#1d3566", "#f4b04a", 0.6 * var(night))
      #gableFoil[fill]: mix("#1d3566", "#f4b04a", 0.6 * var(night))
      #spandrelFoil[fill]: mix("#1d3566", "#f4b04a", 0.6 * var(night))
      #opening[fill]: mix("#17110c", "#f4b04a", 0.35 * var(night))
      #lucarneLight[fill]: mix("#17110c", "#f4b04a", 0.5 * var(night))
      #headCircle[stroke]: var(c-light)
      #headStar[stroke]: var(c-light)
      #lancetCusp[stroke]: var(c-light)
      #twArc[stroke]: var(c-light)
      #twStone[fill]: var(c-light)
      #screenField[stroke]: var(c-light)
      #screenStar[stroke]: var(c-light)
      #bellWheelGround[stroke]: var(c-light)
      #bellWheel[fill]: var(c-light)
      #lightPanel[fill]: var(c-light)
      #lightStar[stroke]: var(c-light)
      #gwArc[stroke]: var(c-light)
      #lightFrame[stroke]: var(c-light)
      #gableStar[fill]: var(c-dark)
      #gableRosette[stroke]: var(c-light)
      #gableWheel[fill]: var(c-light)
      #gableLoop[stroke]: var(c-light)
      #tympOrbit[stroke]: var(c-light)
      #tympSun[fill]: var(c-light)
      #tympSpirals[stroke]: var(c-light)
      #roundelMoulding[fill]: var(c-light)
      #roundelReveal[fill]: mix(var(c-dark), "#000000", 0.25)
      #rdStar[stroke]: var(c-light)
      #rdStarInner[stroke]: var(c-light)
      #rdWheel[fill]: var(c-light)
      #rdLoop[stroke]: var(c-light)
      #rdOrbit[stroke]: var(c-light)
      #rdSpirals[stroke]: var(c-light)
      #rdBoss[stroke]: var(c-light)
      #tympBoss[fill]: var(c-gold)
      #tympStar[fill]: var(c-gold)
      #tympSeed[fill]: var(c-gold)
      #rdBoss[fill]: var(c-gold)
      #headCircle[fill]: mix("#1d3566", "#f4b04a", 0.6 * var(night))
      #headStar[fill]: mix("#8e1b2b", "#f4b04a", 0.6 * var(night))
      #lancetCusp[fill]: mix("#d9a933", "#f4b04a", 0.4 * var(night))
      #twNet[fill]: mix(ramp(list("#1b3a8a", "#8e1b2b", "#1f6b4a", "#4a2a7a"), random(var(glass-seed), 7)), "#f4b04a", 0.6 * var(night))
      #screenField[fill]: mix("#17110c", "#f4b04a", 0.35 * var(night))
      #bellWheelGround[fill]: mix("#17110c", "#f4b04a", 0.35 * var(night))
      #lightEye[fill]: mix("#1d3566", "#f4b04a", 0.6 * var(night))
      #lightStar[fill]: mix("#8e1b2b", "#f4b04a", 0.6 * var(night))
      #gableRoundel[fill]: mix("#1d3566", "#f4b04a", 0.6 * var(night))
      #gableRosette[fill]: var(c-gold)
      #gableWheelGround[fill]: mix("#1d3566", "#f4b04a", 0.6 * var(night))
      #gableLoopGround[fill]: mix("#8e1b2b", "#f4b04a", 0.6 * var(night))
      #roundelGlass[fill]: mix("#162a55", "#f4b04a", 0.5 * var(night))
      #rdStar[fill]: mix("#8e1b2b", "#f4b04a", 0.6 * var(night))
      #rdStarInner[fill]: mix("#d9a933", "#f4b04a", 0.4 * var(night))
      #rdWheelHub[fill]: mix("#8e1b2b", "#f4b04a", 0.6 * var(night))
    }
  }
}
`;export{e as default};
