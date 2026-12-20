const n=`/*
 * Truchet Glaze, eight ways. One Truchet glaze, defined once and laid eight times by a lattice, each copy on its own
 * seed and palette. In each, the two-colouring is read back from that copy's own tiling: each cell's quarter-circle
 * tile is found by asking how near its arcs pass to a probe point. The closed loops are what the network encloses.
 * The glaze deepens with distance to the arcs, laid as nested ribbons thickened from the arcs themselves. Between
 * each pair of neighbouring panels one blob of glaze has escaped its frame: a semicircle on one panel's edge and one
 * on the facing edge, each made a full circle, joined by a neck that pinches as it stretches.
 *
 *   pnpm --filter @magic-battler/core plate:render examples/truchet-glaze-grid.acta
 */
@plate {
  seed: 22
  frame: { width: 2500; height: 1780; depth: 800 }
}

/* An odd count of cells each way: the tiles' lattice is centred on the field's centre, so the field holds whole cells. */
@var cols: 9

@var rows: 13

@var cell: 56

@var half-width: var(cols) * var(cell) / 2

/* The width of the dark leading the wire runs in, and the three steps of the glaze, each a distance from it. */
@var lead: 6

@var glaze-1: 4

@var glaze-2: 9

@var glaze-3: 15

@structure {
  /* The panels: four across and two down. Every layer below is defined once, about the origin, and laid on this
     lattice; a copy's \`i\` and \`j\` give its panel, numbered across the top row and then the bottom. */
  .grid {
    lattice-u: { x: 600; y: 0 }
    lattice-v: { x: 0; y: 840 }
    lattice-offset: { x: 300; y: 420 }
    lattice-radius: 1000
  }
  .field {
    vertices: 4
    steps: list(1)
    radius: var(half-width) * sqrt(2)
    aspect-y: var(rows) / var(cols)
    phase: 45
    filled: true
  }

  /* Each panel's seed and palette, by panel:
     lapis, jade, terracotta, amethyst / ink, oxblood, delft, forest. */
  #wires[instances], #loops[instances], #glaze3[instances], #glaze2[instances], #glaze1[instances], #leads[instances] {
    path-network-seed: list(3, 7, 11, 14, 19, 23, 27, 31):nth(self[u-steps] + 2 - 4 * self[v-steps])
  }
  #fields[instances], #odds[instances] {
    paint: {
      fill: list("#f2e6cf", "#eadfc2", "#f1e3c5", "#e9b54a", "#e8e2d4", "#efd9b8", "#f3e9d8", "#d9a441"):nth(self[u-steps] + 2 - 4 * self[v-steps])
    }
  }
  #oddTurnings[instances], #evens[instances] {
    paint: {
      fill: list("#2b3a7a", "#2f6b4f", "#c4552f", "#5b3f8a", "#1f2a2e", "#7a2e3a", "#3f7fa6", "#2d5a3a"):nth(self[u-steps] + 2 - 4 * self[v-steps])
    }
  }
  #loops[instances] {
    paint: {
      fill: list("#e0a63a", "#b8324a", "#2c6e8a", "#2f9e8f", "#c8402e", "#3d7a6a", "#d4644a", "#efe3c8"):nth(self[u-steps] + 2 - 4 * self[v-steps])
    }
  }
  #glaze3[instances], #glaze2[instances], #glaze1[instances] {
    paint: {
      fill: list("#2a1d3a", "#2b2214", "#3b1f10", "#24122a", "#151515", "#3a1810", "#2a3040", "#2a1c0c"):nth(self[u-steps] + 2 - 4 * self[v-steps])
    }
  }
  #leads[instances] {
    paint: {
      fill: list("#121733", "#132018", "#2a160f", "#1b1326", "#0b0f11", "#241012", "#1a2a38", "#141d14"):nth(self[u-steps] + 2 - 4 * self[v-steps])
    }
  }
  #wires[instances], #rims[instances], #keylines[instances] {
    paint: {
      stroke: list("#d9b25e", "#d4b062", "#d9b25e", "#e8cf8a", "#c9a25a", "#d6a95a", "#e0e4e8", "#e9d08c"):nth(self[u-steps] + 2 - 4 * self[v-steps])
    }
  }

  /* The field. */
  circulant#field.field { paint: { fill: "#f2e6cf"; fill-opacity: 1; stroke-width: 0 } }
  | latticeRepeat#fields.grid {}
  | placement#fieldsRow {}
  #field
  | toRegion#area {}
  | placement#areaRow {}

  /* The tiling. Each cell carries one of the two quarter-circle tiles, drawn from its own stream of the seed; the arcs
     run on from cell to cell as closed loops and as strands that end on the field's edge. The network draws the
     wire. */
  circulant#ground.field { paint: { fill-opacity: 0; stroke-width: 0 } }
  | pathNetwork#tiles {
    path-network-strategy: "tiles"
    path-network-substrate: "square"
    path-network-cell-size: var(cell)
    path-network-tile-set: "truchet"
    path-network-tile-bias: 0.5
    path-network-margin: 0
    path-network-draw-source: false
    paint: { stroke: "#d9b25e"; stroke-width: 1.4 }
  }
  | latticeRepeat#wires.grid {}
  | placement#wiresRow {}

  /* The two-colouring. Call a lattice vertex even or odd by the parity of its place; every region the arcs bound holds
     vertices of one parity only, so the regions take two colours. A cell whose arcs turn about its even corners takes
     the first colour at those corners only; one whose arcs turn about its odd corners takes it everywhere but those.
     So the first colour is a disc about every even vertex, and each cell of the second kind less a disc about every
     odd vertex, laid in that order and cut back to the field. A cell's tile is read from its own panel's network, the
     copy of \`#wires\` with the same place on the panel lattice: a point a quarter of a cell in from its lower-left
     corner lies 0.146 of a cell from an arc about that corner, and 0.29 of a cell from the nearest arc of the other
     tile. A cell of the first kind is drawn at no size: a rule that reaches a lattice inside another sets a copy's
     size but not yet its visibility. */
  circulant#cellSquare {
    vertices: 4
    steps: list(1)
    radius: var(cell) / sqrt(2)
    phase: 45
    filled: true
    paint: { fill-opacity: 0; stroke-width: 0 }
  }
  | latticeRepeat#cells { lattice-u: { x: var(cell); y: 0 }; lattice-v: { x: 0; y: var(cell) }; lattice-radius: 450 }
  | toRegion#oddTurning {}
  | combine#oddTurningInField {
    operand: #areaRow
    combine-op: "intersect"
    paint: { fill: "#2b3a7a"; fill-opacity: 1; stroke-width: 0 }
  }
  | latticeRepeat#oddTurnings.grid {}
  | placement#oddTurningsRow {}
  #cells[instances] > #oddTurnings[instances] {
    radius: if (if (min(nearest(q, { x: (self[u-steps] - 0.25) * var(cell); y: (self[v-steps] - 0.25) * var(cell) })[distance] for net, k in #wires[instances] if k == index(#oddTurnings) for q in net::path) < 0.22 * var(cell)) then 1 else 0) == (self[u-steps] + self[v-steps]) % 2 then var(cell) / sqrt(2) else 0
  }
  ring#evenDisc { radius: var(cell) / 2; filled: true }
  | latticeRepeat#evenDiscs {
    lattice-u: { x: var(cell); y: var(cell) }
    lattice-v: { x: var(cell); y: -var(cell) }
    lattice-offset: { x: -var(cell) / 2; y: -var(cell) / 2 }
    lattice-radius: 450
  }
  | toRegion#evenArea {}
  | combine#evensInField {
    operand: #areaRow
    combine-op: "intersect"
    paint: { fill: "#2b3a7a"; fill-opacity: 1; stroke-width: 0 }
  }
  | latticeRepeat#evens.grid {}
  | placement#evensRow {}
  ring#oddDisc { radius: var(cell) / 2; filled: true }
  | latticeRepeat#oddDiscs {
    lattice-u: { x: var(cell); y: var(cell) }
    lattice-v: { x: var(cell); y: -var(cell) }
    lattice-offset: { x: var(cell) / 2; y: -var(cell) / 2 }
    lattice-radius: 450
  }
  | toRegion#oddArea {}
  | combine#oddsInField {
    operand: #areaRow
    combine-op: "intersect"
    paint: { fill: "#f2e6cf"; fill-opacity: 1; stroke-width: 0 }
  }
  | latticeRepeat#odds.grid {}
  | placement#oddsRow {}

  /* The closed loops: the faces of the network's own arrangement that a loop winds round once. A face inside a loop
     inside a loop is wound round twice and keeps the colour of its parity. */
  #tiles::face:where(1 in winding || -1 in winding)
  | toRegion#loopArea { paint: { fill: "#e0a63a"; fill-opacity: 1; stroke-width: 0 } }
  | latticeRepeat#loops.grid {}
  | placement#loopsRow {}

  /* The glaze: every point within a step's distance of an arc is darkened once more, so each region deepens toward its
     wire in three bands, whatever its colour. Then the leading the wire runs in. */
  #tiles
  | toStrokeArea#band3 {
    stroke-area-width: var(lead) + 2 * var(glaze-3)
    paint: { fill: "#2a1d3a"; fill-opacity: 0.2; stroke-width: 0 }
  }
  | latticeRepeat#glaze3.grid {}
  | placement#glaze3Row {}
  #tiles
  | toStrokeArea#band2 {
    stroke-area-width: var(lead) + 2 * var(glaze-2)
    paint: { fill: "#2a1d3a"; fill-opacity: 0.24; stroke-width: 0 }
  }
  | latticeRepeat#glaze2.grid {}
  | placement#glaze2Row {}
  #tiles
  | toStrokeArea#band1 {
    stroke-area-width: var(lead) + 2 * var(glaze-1)
    paint: { fill: "#2a1d3a"; fill-opacity: 0.28; stroke-width: 0 }
  }
  | latticeRepeat#glaze1.grid {}
  | placement#glaze1Row {}
  #tiles
  | toStrokeArea#lead { stroke-area-width: var(lead); paint: { fill: "#121733"; fill-opacity: 1; stroke-width: 0 } }
  | latticeRepeat#leads.grid {}
  | placement#leadsRow {}

  /* The mat: a sheet with every panel's field cut out of it, a rim on each field and a keyline round it. */
  #area
  | latticeRepeat#holes.grid {}
  | placement#holesRow {}
  circulant#sheet {
    vertices: 4
    steps: list(1)
    radius: 2400
    phase: 45
    filled: true
    paint: { fill: "#15151a"; fill-opacity: 1; stroke-width: 0 }
  }
  | combine#mat {
    operand: #holesRow
    combine-op: "difference"
    paint: { fill: "#15151a"; fill-opacity: 1; stroke-width: 0 }
  }
  | placement#matRow {}
  circulant#rim.field { filled: false; paint: { stroke: "#d9b25e"; stroke-width: 3; fill-opacity: 0 } }
  | latticeRepeat#rims.grid {}
  | placement#rimsRow {}
  #area
  | grow#keyline { grow-distance: 12; paint: { stroke: "#d9b25e"; stroke-width: 1.2; fill-opacity: 0 } }
  | latticeRepeat#keylines.grid {}
  | placement#keylinesRow {}

  /* The escaped blobs. Each pair of neighbouring panels is joined once: a semicircle where a panel's wire turns about
     a corner on its edge, chosen at random (seed 22) from those on the edge facing the neighbour, and one on the
     neighbour's facing edge within two cells of it. Each is made a full circle, and the two are joined by two arcs, each
     tangent to both circles and bowing inward: the neck's waist is 55 / distance of a circle's width, between 10 and
     44, so the further it stretches the thinner it pulls. The neck takes each circle's colour at its centre and mixes
     between them along the way, laid as slabs across the link cut to its outline; the glaze deepens toward
     that outline in the panels' three steps, each the link less the same blob shrunk: its circles by that step's
     distance, its waist in proportion, so the glaze keeps the panels' width about the circles and thins with the neck. Outside its
     frame a blob has no wire: it is drawn only beyond its panels' fields, where it covers the rim and keyline it
     breaks through. The semicircles and their colours are read from the panels as drawn at these seeds, so a panel's
     seed change needs them chosen again. */
  /* Each field less a lip of 2, which the links stay out of: inside its frame a blob is the panel's own. */
  #area
  | grow#inset { grow-distance: -2; paint: { fill-opacity: 0; stroke-width: 0 } }
  | latticeRepeat#insets.grid {}
  | placement#insetsRow {}
  /* top row: panel 1's light semicircle to panel 2's light. */
  path#link0 {
    d: "M -624.045815 153.501827 A 88.238167 88.238167 0 0 0 -551.170749 196.012282 A 28 28 0 1 1 -575.954185 238.498173 A 88.238167 88.238167 0 0 0 -648.829251 195.987718 A 28 28 0 1 1 -624.045815 153.501827 Z"
    filled: true
    paint: { fill-opacity: 0; stroke-width: 0 }
  }
  | combine#link0Out { operand: #insetsRow; combine-op: "difference"; paint: { fill-opacity: 0; stroke-width: 0 } }
  | placement#link0Area {}
  path#link0FillSlab {
    d: "M 14.832526 -28.394211 L 17.41522 -26.887639 L -14.832526 28.394211 L -17.41522 26.887639 Z"
    filled: true
    paint: { fill-opacity: 1; stroke-width: 0 }
  }
  | linearRepeat#link0FillRamp { linear-count: 87; linear-align: "start"; linear-step: { x: 1.718916; y: 1.002701 } }
  | transform#link0FillAt { transform-offset: { x: -673.913367; y: 152.883869 } }
  | placement#link0FillSlabs {}
  #link0FillRamp[instances] {
    paint: {
      fill: mix("#f2e6cf", "#eadfc2", max(0, min(1, (171.139552 * self[fraction] - 30) / 111.139552)))
    }
  }
  #link0Out
  | combine#link0Fill { operand: #link0FillSlabs; combine-op: "intersect"; paint: { fill-opacity: 0; stroke-width: 0 } }
  | placement#link0FillRow {}
  path#link0Core3 {
    d: "M -641.486401 160.41231 A 298.191536 298.191536 0 0 0 -548.601347 214.595259 A 10 10 0 1 1 -558.513599 231.58769 A 298.191536 298.191536 0 0 0 -651.398653 177.404741 A 10 10 0 1 1 -641.486401 160.41231 Z"
    filled: true
    paint: { fill-opacity: 0; stroke-width: 0 }
  }
  | placement#link0Core3Row {}
  #link0Out
  | combine#link0Glaze3 {
    operand: #link0Core3Row
    combine-op: "difference"
    paint: { fill: "#2a1f27"; fill-opacity: 0.2; stroke-width: 0 }
  }
  | placement#link0Glaze3Row {}
  path#link0Core2 {
    d: "M -636.335258 157.048571 A 179.082203 179.082203 0 0 0 -548.208862 208.455635 A 16 16 0 1 1 -563.664742 234.951429 A 179.082203 179.082203 0 0 0 -651.791138 183.544365 A 16 16 0 1 1 -636.335258 157.048571 Z"
    filled: true
    paint: { fill-opacity: 0; stroke-width: 0 }
  }
  | placement#link0Core2Row {}
  #link0Out
  | combine#link0Glaze2 {
    operand: #link0Core2Row
    combine-op: "difference"
    paint: { fill: "#2a1f27"; fill-opacity: 0.24; stroke-width: 0 }
  }
  | placement#link0Glaze2Row {}
  path#link0Core1 {
    d: "M -631.480998 155.033792 A 129.859022 129.859022 0 0 0 -548.844467 203.238434 A 21 21 0 1 1 -568.519002 236.966208 A 129.859022 129.859022 0 0 0 -651.155533 188.761566 A 21 21 0 1 1 -631.480998 155.033792 Z"
    filled: true
    paint: { fill-opacity: 0; stroke-width: 0 }
  }
  | placement#link0Core1Row {}
  #link0Out
  | combine#link0Glaze1 {
    operand: #link0Core1Row
    combine-op: "difference"
    paint: { fill: "#2a1f27"; fill-opacity: 0.28; stroke-width: 0 }
  }
  | placement#link0Glaze1Row {}
  /* top row: panel 2's dark semicircle to panel 3's dark. */
  path#link1 {
    d: "M -48.829251 308.012282 A 88.238167 88.238167 0 0 0 24.045815 265.501827 A 28 28 0 1 1 48.829251 307.987718 A 88.238167 88.238167 0 0 0 -24.045815 350.498173 A 28 28 0 1 1 -48.829251 308.012282 Z"
    filled: true
    paint: { fill-opacity: 0; stroke-width: 0 }
  }
  | combine#link1Out { operand: #insetsRow; combine-op: "difference"; paint: { fill-opacity: 0; stroke-width: 0 } }
  | placement#link1Area {}
  path#link1FillSlab {
    d: "M -17.41522 -26.887639 L -14.832526 -28.394211 L 17.41522 26.887639 L 14.832526 28.394211 Z"
    filled: true
    paint: { fill-opacity: 1; stroke-width: 0 }
  }
  | linearRepeat#link1FillRamp { linear-count: 87; linear-align: "start"; linear-step: { x: 1.718916; y: -1.002701 } }
  | transform#link1FillAt { transform-offset: { x: -73.913367; y: 351.116131 } }
  | placement#link1FillSlabs {}
  #link1FillRamp[instances] {
    paint: {
      fill: mix("#2f6b4f", "#c4552f", max(0, min(1, (171.139552 * self[fraction] - 30) / 111.139552)))
    }
  }
  #link1Out
  | combine#link1Fill { operand: #link1FillSlabs; combine-op: "intersect"; paint: { fill-opacity: 0; stroke-width: 0 } }
  | placement#link1FillRow {}
  path#link1Core3 {
    d: "M -51.398653 326.595259 A 298.191536 298.191536 0 0 0 41.486401 272.41231 A 10 10 0 1 1 51.398653 289.404741 A 298.191536 298.191536 0 0 0 -41.486401 343.58769 A 10 10 0 1 1 -51.398653 326.595259 Z"
    filled: true
    paint: { fill-opacity: 0; stroke-width: 0 }
  }
  | placement#link1Core3Row {}
  #link1Out
  | combine#link1Glaze3 {
    operand: #link1Core3Row
    combine-op: "difference"
    paint: { fill: "#332012"; fill-opacity: 0.2; stroke-width: 0 }
  }
  | placement#link1Glaze3Row {}
  path#link1Core2 {
    d: "M -51.791138 320.455635 A 179.082203 179.082203 0 0 0 36.335258 269.048571 A 16 16 0 1 1 51.791138 295.544365 A 179.082203 179.082203 0 0 0 -36.335258 346.951429 A 16 16 0 1 1 -51.791138 320.455635 Z"
    filled: true
    paint: { fill-opacity: 0; stroke-width: 0 }
  }
  | placement#link1Core2Row {}
  #link1Out
  | combine#link1Glaze2 {
    operand: #link1Core2Row
    combine-op: "difference"
    paint: { fill: "#332012"; fill-opacity: 0.24; stroke-width: 0 }
  }
  | placement#link1Glaze2Row {}
  path#link1Core1 {
    d: "M -51.155533 315.238434 A 129.859022 129.859022 0 0 0 31.480998 267.033792 A 21 21 0 1 1 51.155533 300.761566 A 129.859022 129.859022 0 0 0 -31.480998 348.966208 A 21 21 0 1 1 -51.155533 315.238434 Z"
    filled: true
    paint: { fill-opacity: 0; stroke-width: 0 }
  }
  | placement#link1Core1Row {}
  #link1Out
  | combine#link1Glaze1 {
    operand: #link1Core1Row
    combine-op: "difference"
    paint: { fill: "#332012"; fill-opacity: 0.28; stroke-width: 0 }
  }
  | placement#link1Glaze1Row {}
  /* top row: panel 3's dark semicircle to panel 4's light. */
  path#link2 {
    d: "M 565.136076 87.272616 A 74.313661 74.313661 0 0 0 634.863924 87.272616 A 28 28 0 1 1 634.863924 136.727384 A 74.313661 74.313661 0 0 0 565.136076 136.727384 A 28 28 0 1 1 565.136076 87.272616 Z"
    filled: true
    paint: { fill-opacity: 0; stroke-width: 0 }
  }
  | combine#link2Out { operand: #insetsRow; combine-op: "difference"; paint: { fill-opacity: 0; stroke-width: 0 } }
  | placement#link2Area {}
  path#link2FillSlab {
    d: "M -1.5 -32 L 1.5 -32 L 1.5 32 L -1.5 32 Z"
    filled: true
    paint: { fill-opacity: 1; stroke-width: 0 }
  }
  | linearRepeat#link2FillRamp { linear-count: 79; linear-align: "start"; linear-step: { x: 2; y: 0 } }
  | transform#link2FillAt { transform-offset: { x: 522; y: 112 } }
  | placement#link2FillSlabs {}
  #link2FillRamp[instances] { paint: { fill: mix("#c4552f", "#e9b54a", max(0, min(1, (156 * self[fraction] - 30) / 96))) } }
  #link2Out
  | combine#link2Fill { operand: #link2FillSlabs; combine-op: "intersect"; paint: { fill-opacity: 0; stroke-width: 0 } }
  | placement#link2FillRow {}
  path#link2Core3 {
    d: "M 553.765537 102.15709 A 261.872002 261.872002 0 0 0 646.234463 102.15709 A 10 10 0 1 1 646.234463 121.84291 A 261.872002 261.872002 0 0 0 553.765537 121.84291 A 10 10 0 1 1 553.765537 102.15709 Z"
    filled: true
    paint: { fill-opacity: 0; stroke-width: 0 }
  }
  | placement#link2Core3Row {}
  #link2Out
  | combine#link2Glaze3 {
    operand: #link2Core3Row
    combine-op: "difference"
    paint: { fill: "#2f181d"; fill-opacity: 0.2; stroke-width: 0 }
  }
  | placement#link2Glaze3Row {}
  path#link2Core2 {
    d: "M 556.465064 96.635651 A 156.002033 156.002033 0 0 0 643.534936 96.635651 A 16 16 0 1 1 643.534936 127.364349 A 156.002033 156.002033 0 0 0 556.465064 127.364349 A 16 16 0 1 1 556.465064 96.635651 Z"
    filled: true
    paint: { fill-opacity: 0; stroke-width: 0 }
  }
  | placement#link2Core2Row {}
  #link2Out
  | combine#link2Glaze2 {
    operand: #link2Core2Row
    combine-op: "difference"
    paint: { fill: "#2f181d"; fill-opacity: 0.24; stroke-width: 0 }
  }
  | placement#link2Glaze2Row {}
  path#link2Core1 {
    d: "M 559.582917 92.41686 A 111.930368 111.930368 0 0 0 640.417083 92.41686 A 21 21 0 1 1 640.417083 131.58314 A 111.930368 111.930368 0 0 0 559.582917 131.58314 A 21 21 0 1 1 559.582917 92.41686 Z"
    filled: true
    paint: { fill-opacity: 0; stroke-width: 0 }
  }
  | placement#link2Core1Row {}
  #link2Out
  | combine#link2Glaze1 {
    operand: #link2Core1Row
    combine-op: "difference"
    paint: { fill: "#2f181d"; fill-opacity: 0.28; stroke-width: 0 }
  }
  | placement#link2Glaze1Row {}
  /* bottom row: panel 5's dark semicircle to panel 6's light. */
  path#link3 {
    d: "M -658.766995 -305.847085 A 135.675649 135.675649 0 0 0 -579.189719 -398.687241 A 28 28 0 1 1 -541.233005 -366.152915 A 135.675649 135.675649 0 0 0 -620.810281 -273.312759 A 28 28 0 1 1 -658.766995 -305.847085 Z"
    filled: true
    paint: { fill-opacity: 0; stroke-width: 0 }
  }
  | combine#link3Out { operand: #insetsRow; combine-op: "difference"; paint: { fill-opacity: 0; stroke-width: 0 } }
  | placement#link3Area {}
  path#link3FillSlab {
    d: "M -25.270874 -19.688218 L -23.321549 -21.96243 L 25.270874 19.688218 L 23.321549 21.96243 Z"
    filled: true
    paint: { fill-opacity: 1; stroke-width: 0 }
  }
  | linearRepeat#link3FillRamp { linear-count: 105; linear-align: "start"; linear-step: { x: 1.298533; y: -1.514956 } }
  | transform#link3FillAt { transform-offset: { x: -667.523741; y: -257.222302 } }
  | placement#link3FillSlabs {}
  #link3FillRamp[instances] {
    paint: {
      fill: mix("#1f2a2e", "#efd9b8", max(0, min(1, (207.512711 * self[fraction] - 30) / 147.512711)))
    }
  }
  #link3Out
  | combine#link3Fill { operand: #link3FillSlabs; combine-op: "intersect"; paint: { fill-opacity: 0; stroke-width: 0 } }
  | placement#link3FillRow {}
  path#link3Core3 {
    d: "M -654.384772 -287.696408 A 426.843262 426.843262 0 0 0 -560.582356 -397.132559 A 10 10 0 1 1 -545.615228 -384.303592 A 426.843262 426.843262 0 0 0 -639.417644 -274.867441 A 10 10 0 1 1 -654.384772 -287.696408 Z"
    filled: true
    paint: { fill-opacity: 0; stroke-width: 0 }
  }
  | placement#link3Core3Row {}
  #link3Out
  | combine#link3Glaze3 {
    operand: #link3Core3Row
    combine-op: "difference"
    paint: { fill: "#271612"; fill-opacity: 0.2; stroke-width: 0 }
  }
  | placement#link3Glaze3Row {}
  path#link3Core2 {
    d: "M -656.924819 -293.279593 A 260.084399 260.084399 0 0 0 -566.488335 -398.788825 A 16 16 0 1 1 -543.075181 -378.720407 A 260.084399 260.084399 0 0 0 -633.511665 -273.211175 A 16 16 0 1 1 -656.924819 -293.279593 Z"
    filled: true
    paint: { fill-opacity: 0; stroke-width: 0 }
  }
  | placement#link3Core2Row {}
  #link3Out
  | combine#link3Glaze2 {
    operand: #link3Core2Row
    combine-op: "difference"
    paint: { fill: "#271612"; fill-opacity: 0.24; stroke-width: 0 }
  }
  | placement#link3Glaze2Row {}
  path#link3Core1 {
    d: "M -658.229142 -298.340247 A 192.112468 192.112468 0 0 0 -571.688936 -399.303821 A 21 21 0 1 1 -541.770858 -373.659753 A 192.112468 192.112468 0 0 0 -628.311064 -272.696179 A 21 21 0 1 1 -658.229142 -298.340247 Z"
    filled: true
    paint: { fill-opacity: 0; stroke-width: 0 }
  }
  | placement#link3Core1Row {}
  #link3Out
  | combine#link3Glaze1 {
    operand: #link3Core1Row
    combine-op: "difference"
    paint: { fill: "#271612"; fill-opacity: 0.28; stroke-width: 0 }
  }
  | placement#link3Glaze1Row {}
  /* bottom row: panel 6's dark semicircle to panel 7's light. */
  path#link4 {
    d: "M -20.810281 -622.687241 A 135.675649 135.675649 0 0 0 58.766995 -529.847085 A 28 28 0 1 1 20.810281 -497.312759 A 135.675649 135.675649 0 0 0 -58.766995 -590.152915 A 28 28 0 1 1 -20.810281 -622.687241 Z"
    filled: true
    paint: { fill-opacity: 0; stroke-width: 0 }
  }
  | combine#link4Out { operand: #insetsRow; combine-op: "difference"; paint: { fill-opacity: 0; stroke-width: 0 } }
  | placement#link4Area {}
  path#link4FillSlab {
    d: "M 23.321549 -21.96243 L 25.270874 -19.688218 L -23.321549 21.96243 L -25.270874 19.688218 Z"
    filled: true
    paint: { fill-opacity: 1; stroke-width: 0 }
  }
  | linearRepeat#link4FillRamp { linear-count: 105; linear-align: "start"; linear-step: { x: 1.298533; y: 1.514956 } }
  | transform#link4FillAt { transform-offset: { x: -67.523741; y: -638.777698 } }
  | placement#link4FillSlabs {}
  #link4FillRamp[instances] {
    paint: {
      fill: mix("#7a2e3a", "#f3e9d8", max(0, min(1, (207.512711 * self[fraction] - 30) / 147.512711)))
    }
  }
  #link4Out
  | combine#link4Fill { operand: #link4FillSlabs; combine-op: "intersect"; paint: { fill-opacity: 0; stroke-width: 0 } }
  | placement#link4FillRow {}
  path#link4Core3 {
    d: "M -39.417644 -621.132559 A 426.843262 426.843262 0 0 0 54.384772 -511.696408 A 10 10 0 1 1 39.417644 -498.867441 A 426.843262 426.843262 0 0 0 -54.384772 -608.303592 A 10 10 0 1 1 -39.417644 -621.132559 Z"
    filled: true
    paint: { fill-opacity: 0; stroke-width: 0 }
  }
  | placement#link4Core3Row {}
  #link4Out
  | combine#link4Glaze3 {
    operand: #link4Core3Row
    combine-op: "difference"
    paint: { fill: "#322428"; fill-opacity: 0.2; stroke-width: 0 }
  }
  | placement#link4Glaze3Row {}
  path#link4Core2 {
    d: "M -33.511665 -622.788825 A 260.084399 260.084399 0 0 0 56.924819 -517.279593 A 16 16 0 1 1 33.511665 -497.211175 A 260.084399 260.084399 0 0 0 -56.924819 -602.720407 A 16 16 0 1 1 -33.511665 -622.788825 Z"
    filled: true
    paint: { fill-opacity: 0; stroke-width: 0 }
  }
  | placement#link4Core2Row {}
  #link4Out
  | combine#link4Glaze2 {
    operand: #link4Core2Row
    combine-op: "difference"
    paint: { fill: "#322428"; fill-opacity: 0.24; stroke-width: 0 }
  }
  | placement#link4Glaze2Row {}
  path#link4Core1 {
    d: "M -28.311064 -623.303821 A 192.112468 192.112468 0 0 0 58.229142 -522.340247 A 21 21 0 1 1 28.311064 -496.696179 A 192.112468 192.112468 0 0 0 -58.229142 -597.659753 A 21 21 0 1 1 -28.311064 -623.303821 Z"
    filled: true
    paint: { fill-opacity: 0; stroke-width: 0 }
  }
  | placement#link4Core1Row {}
  #link4Out
  | combine#link4Glaze1 {
    operand: #link4Core1Row
    combine-op: "difference"
    paint: { fill: "#322428"; fill-opacity: 0.28; stroke-width: 0 }
  }
  | placement#link4Glaze1Row {}
  /* bottom row: panel 7's light semicircle to panel 8's light. */
  path#link5 {
    d: "M 551.170749 -699.987718 A 88.238167 88.238167 0 0 0 624.045815 -742.498173 A 28 28 0 1 1 648.829251 -700.012282 A 88.238167 88.238167 0 0 0 575.954185 -657.501827 A 28 28 0 1 1 551.170749 -699.987718 Z"
    filled: true
    paint: { fill-opacity: 0; stroke-width: 0 }
  }
  | combine#link5Out { operand: #insetsRow; combine-op: "difference"; paint: { fill-opacity: 0; stroke-width: 0 } }
  | placement#link5Area {}
  path#link5FillSlab {
    d: "M -17.41522 -26.887639 L -14.832526 -28.394211 L 17.41522 26.887639 L 14.832526 28.394211 Z"
    filled: true
    paint: { fill-opacity: 1; stroke-width: 0 }
  }
  | linearRepeat#link5FillRamp { linear-count: 87; linear-align: "start"; linear-step: { x: 1.718916; y: -1.002701 } }
  | transform#link5FillAt { transform-offset: { x: 526.086633; y: -656.883869 } }
  | placement#link5FillSlabs {}
  #link5FillRamp[instances] {
    paint: {
      fill: mix("#f3e9d8", "#d9a441", max(0, min(1, (171.139552 * self[fraction] - 30) / 111.139552)))
    }
  }
  #link5Out
  | combine#link5Fill { operand: #link5FillSlabs; combine-op: "intersect"; paint: { fill-opacity: 0; stroke-width: 0 } }
  | placement#link5FillRow {}
  path#link5Core3 {
    d: "M 548.601347 -681.404741 A 298.191536 298.191536 0 0 0 641.486401 -735.58769 A 10 10 0 1 1 651.398653 -718.595259 A 298.191536 298.191536 0 0 0 558.513599 -664.41231 A 10 10 0 1 1 548.601347 -681.404741 Z"
    filled: true
    paint: { fill-opacity: 0; stroke-width: 0 }
  }
  | placement#link5Core3Row {}
  #link5Out
  | combine#link5Glaze3 {
    operand: #link5Core3Row
    combine-op: "difference"
    paint: { fill: "#2a2626"; fill-opacity: 0.2; stroke-width: 0 }
  }
  | placement#link5Glaze3Row {}
  path#link5Core2 {
    d: "M 548.208862 -687.544365 A 179.082203 179.082203 0 0 0 636.335258 -738.951429 A 16 16 0 1 1 651.791138 -712.455635 A 179.082203 179.082203 0 0 0 563.664742 -661.048571 A 16 16 0 1 1 548.208862 -687.544365 Z"
    filled: true
    paint: { fill-opacity: 0; stroke-width: 0 }
  }
  | placement#link5Core2Row {}
  #link5Out
  | combine#link5Glaze2 {
    operand: #link5Core2Row
    combine-op: "difference"
    paint: { fill: "#2a2626"; fill-opacity: 0.24; stroke-width: 0 }
  }
  | placement#link5Glaze2Row {}
  path#link5Core1 {
    d: "M 548.844467 -692.761566 A 129.859022 129.859022 0 0 0 631.480998 -740.966208 A 21 21 0 1 1 651.155533 -707.238434 A 129.859022 129.859022 0 0 0 568.519002 -659.033792 A 21 21 0 1 1 548.844467 -692.761566 Z"
    filled: true
    paint: { fill-opacity: 0; stroke-width: 0 }
  }
  | placement#link5Core1Row {}
  #link5Out
  | combine#link5Glaze1 {
    operand: #link5Core1Row
    combine-op: "difference"
    paint: { fill: "#2a2626"; fill-opacity: 0.28; stroke-width: 0 }
  }
  | placement#link5Glaze1Row {}
  /* column 1: panel 1's light semicircle to panel 5's dark. */
  path#link6 {
    d: "M -784.594403 42.616603 A 89.160088 89.160088 0 0 0 -784.594403 -42.616603 A 28 28 0 1 1 -735.405597 -42.616603 A 89.160088 89.160088 0 0 0 -735.405597 42.616603 A 28 28 0 1 1 -784.594403 42.616603 Z"
    filled: true
    paint: { fill-opacity: 0; stroke-width: 0 }
  }
  | combine#link6Out { operand: #insetsRow; combine-op: "difference"; paint: { fill-opacity: 0; stroke-width: 0 } }
  | placement#link6Area {}
  path#link6FillSlab {
    d: "M -32 1.5 L -32 -1.5 L 32 -1.5 L 32 1.5 Z"
    filled: true
    paint: { fill-opacity: 1; stroke-width: 0 }
  }
  | linearRepeat#link6FillRamp { linear-count: 87; linear-align: "start"; linear-step: { x: 0; y: -2 } }
  | transform#link6FillAt { transform-offset: { x: -760; y: 86 } }
  | placement#link6FillSlabs {}
  #link6FillRamp[instances] { paint: { fill: mix("#f2e6cf", "#1f2a2e", max(0, min(1, (172 * self[fraction] - 30) / 112))) } }
  #link6Out
  | combine#link6Fill { operand: #link6FillSlabs; combine-op: "intersect"; paint: { fill-opacity: 0; stroke-width: 0 } }
  | placement#link6FillRow {}
  path#link6Core3 {
    d: "M -769.836169 54.197287 A 300.642888 300.642888 0 0 0 -769.836169 -54.197287 A 10 10 0 1 1 -750.163831 -54.197287 A 300.642888 300.642888 0 0 0 -750.163831 54.197287 A 10 10 0 1 1 -769.836169 54.197287 Z"
    filled: true
    paint: { fill-opacity: 0; stroke-width: 0 }
  }
  | placement#link6Core3Row {}
  #link6Out
  | combine#link6Glaze3 {
    operand: #link6Core3Row
    combine-op: "difference"
    paint: { fill: "#1f1927"; fill-opacity: 0.2; stroke-width: 0 }
  }
  | placement#link6Glaze3Row {}
  path#link6Core2 {
    d: "M -775.337416 51.443284 A 180.632832 180.632832 0 0 0 -775.337416 -51.443284 A 16 16 0 1 1 -744.662584 -51.443284 A 180.632832 180.632832 0 0 0 -744.662584 51.443284 A 16 16 0 1 1 -775.337416 51.443284 Z"
    filled: true
    paint: { fill-opacity: 0; stroke-width: 0 }
  }
  | placement#link6Core2Row {}
  #link6Out
  | combine#link6Glaze2 {
    operand: #link6Core2Row
    combine-op: "difference"
    paint: { fill: "#1f1927"; fill-opacity: 0.24; stroke-width: 0 }
  }
  | placement#link6Glaze2Row {}
  path#link6Core1 {
    d: "M -779.523993 48.266068 A 131.0572 131.0572 0 0 0 -779.523993 -48.266068 A 21 21 0 1 1 -740.476007 -48.266068 A 131.0572 131.0572 0 0 0 -740.476007 48.266068 A 21 21 0 1 1 -779.523993 48.266068 Z"
    filled: true
    paint: { fill-opacity: 0; stroke-width: 0 }
  }
  | placement#link6Core1Row {}
  #link6Out
  | combine#link6Glaze1 {
    operand: #link6Core1Row
    combine-op: "difference"
    paint: { fill: "#1f1927"; fill-opacity: 0.28; stroke-width: 0 }
  }
  | placement#link6Glaze1Row {}
  /* column 2: panel 2's light semicircle to panel 6's dark. */
  path#link7 {
    d: "M -281.120063 29.526911 A 152.717765 152.717765 0 0 0 -186.473089 -65.120063 A 28 28 0 1 1 -150.879937 -29.526911 A 152.717765 152.717765 0 0 0 -245.526911 65.120063 A 28 28 0 1 1 -281.120063 29.526911 Z"
    filled: true
    paint: { fill-opacity: 0; stroke-width: 0 }
  }
  | combine#link7Out { operand: #insetsRow; combine-op: "difference"; paint: { fill-opacity: 0; stroke-width: 0 } }
  | placement#link7Area {}
  path#link7FillSlab {
    d: "M -23.682909 -21.571925 L -21.571925 -23.682909 L 23.682909 21.571925 L 21.571925 23.682909 Z"
    filled: true
    paint: { fill-opacity: 1; stroke-width: 0 }
  }
  | linearRepeat#link7FillRamp { linear-count: 111; linear-align: "start"; linear-step: { x: 1.403876; y: -1.403876 } }
  | transform#link7FillAt { transform-offset: { x: -293.213203; y: 77.213203 } }
  | placement#link7FillSlabs {}
  #link7FillRamp[instances] {
    paint: {
      fill: mix("#eadfc2", "#7a2e3a", max(0, min(1, (218.391919 * self[fraction] - 30) / 158.391919)))
    }
  }
  #link7Out
  | combine#link7Fill { operand: #link7FillSlabs; combine-op: "intersect"; paint: { fill-opacity: 0; stroke-width: 0 } }
  | placement#link7FillRow {}
  path#link7Core3 {
    d: "M -277.817862 47.866583 A 473.685349 473.685349 0 0 0 -168.133417 -61.817862 A 10 10 0 1 1 -154.182138 -47.866583 A 473.685349 473.685349 0 0 0 -263.866583 61.817862 A 10 10 0 1 1 -277.817862 47.866583 Z"
    filled: true
    paint: { fill-opacity: 0; stroke-width: 0 }
  }
  | placement#link7Core3Row {}
  #link7Out
  | combine#link7Glaze3 {
    operand: #link7Core3Row
    combine-op: "difference"
    paint: { fill: "#321d12"; fill-opacity: 0.2; stroke-width: 0 }
  }
  | placement#link7Glaze3Row {}
  path#link7Core2 {
    d: "M -279.993872 42.140057 A 289.485548 289.485548 0 0 0 -173.859943 -63.993872 A 16 16 0 1 1 -152.006128 -42.140057 A 289.485548 289.485548 0 0 0 -258.140057 63.993872 A 16 16 0 1 1 -279.993872 42.140057 Z"
    filled: true
    paint: { fill-opacity: 0; stroke-width: 0 }
  }
  | placement#link7Core2Row {}
  #link7Out
  | combine#link7Glaze2 {
    operand: #link7Core2Row
    combine-op: "difference"
    paint: { fill: "#321d12"; fill-opacity: 0.24; stroke-width: 0 }
  }
  | placement#link7Glaze2Row {}
  path#link7Core1 {
    d: "M -280.994405 37.023681 A 214.626146 214.626146 0 0 0 -178.976319 -64.994405 A 21 21 0 1 1 -151.005595 -37.023681 A 214.626146 214.626146 0 0 0 -253.023681 64.994405 A 21 21 0 1 1 -280.994405 37.023681 Z"
    filled: true
    paint: { fill-opacity: 0; stroke-width: 0 }
  }
  | placement#link7Core1Row {}
  #link7Out
  | combine#link7Glaze1 {
    operand: #link7Core1Row
    combine-op: "difference"
    paint: { fill: "#321d12"; fill-opacity: 0.28; stroke-width: 0 }
  }
  | placement#link7Glaze1Row {}
  /* column 3: panel 3's light semicircle to panel 7's light. */
  path#link8 {
    d: "M 423.828837 33.141883 A 104.678648 104.678648 0 0 0 468.010809 -55.22206 A 28 28 0 1 1 512.171163 -33.141883 A 104.678648 104.678648 0 0 0 467.989191 55.22206 A 28 28 0 1 1 423.828837 33.141883 Z"
    filled: true
    paint: { fill-opacity: 0; stroke-width: 0 }
  }
  | combine#link8Out { operand: #insetsRow; combine-op: "difference"; paint: { fill-opacity: 0; stroke-width: 0 } }
  | placement#link8Area {}
  path#link8FillSlab {
    d: "M -29.290615 -12.972946 L -27.952726 -15.648724 L 29.290615 12.972946 L 27.952726 15.648724 Z"
    filled: true
    paint: { fill-opacity: 1; stroke-width: 0 }
  }
  | linearRepeat#link8FillRamp { linear-count: 94; linear-align: "start"; linear-step: { x: 0.890675; y: -1.781351 } }
  | transform#link8FillAt { transform-offset: { x: 426.583592; y: 82.832816 } }
  | placement#link8FillSlabs {}
  #link8FillRamp[instances] {
    paint: {
      fill: mix("#f1e3c5", "#f3e9d8", max(0, min(1, (185.219807 * self[fraction] - 30) / 125.219807)))
    }
  }
  #link8Out
  | combine#link8Fill { operand: #link8FillSlabs; combine-op: "intersect"; paint: { fill-opacity: 0; stroke-width: 0 } }
  | placement#link8FillRow {}
  path#link8Core3 {
    d: "M 431.992817 50.009589 A 342.321801 342.321801 0 0 0 486.403361 -58.811499 A 10 10 0 1 1 504.007183 -50.009589 A 342.321801 342.321801 0 0 0 449.596639 58.811499 A 10 10 0 1 1 431.992817 50.009589 Z"
    filled: true
    paint: { fill-opacity: 0; stroke-width: 0 }
  }
  | placement#link8Core3Row {}
  #link8Out
  | combine#link8Glaze3 {
    operand: #link8Core3Row
    combine-op: "difference"
    paint: { fill: "#322728"; fill-opacity: 0.2; stroke-width: 0 }
  }
  | placement#link8Glaze3Row {}
  path#link8Core2 {
    d: "M 428.274682 45.113453 A 206.934891 206.934891 0 0 0 480.255571 -58.848326 A 16 16 0 1 1 507.725318 -45.113453 A 206.934891 206.934891 0 0 0 455.744429 58.848326 A 16 16 0 1 1 428.274682 45.113453 Z"
    filled: true
    paint: { fill-opacity: 0; stroke-width: 0 }
  }
  | placement#link8Core2Row {}
  #link8Out
  | combine#link8Glaze2 {
    operand: #link8Core2Row
    combine-op: "difference"
    paint: { fill: "#322728"; fill-opacity: 0.24; stroke-width: 0 }
  }
  | placement#link8Glaze2Row {}
  path#link8Core1 {
    d: "M 425.912757 40.425996 A 151.325224 151.325224 0 0 0 475.088451 -57.925392 A 21 21 0 1 1 510.087243 -40.425996 A 151.325224 151.325224 0 0 0 460.911549 57.925392 A 21 21 0 1 1 425.912757 40.425996 Z"
    filled: true
    paint: { fill-opacity: 0; stroke-width: 0 }
  }
  | placement#link8Core1Row {}
  #link8Out
  | combine#link8Glaze1 {
    operand: #link8Core1Row
    combine-op: "difference"
    paint: { fill: "#322728"; fill-opacity: 0.28; stroke-width: 0 }
  }
  | placement#link8Glaze1Row {}
  /* column 4: panel 4's dark semicircle to panel 8's dark. */
  path#link9 {
    d: "M 844.010809 55.22206 A 104.678648 104.678648 0 0 0 799.828837 -33.141883 A 28 28 0 1 1 843.989191 -55.22206 A 104.678648 104.678648 0 0 0 888.171163 33.141883 A 28 28 0 1 1 844.010809 55.22206 Z"
    filled: true
    paint: { fill-opacity: 0; stroke-width: 0 }
  }
  | combine#link9Out { operand: #insetsRow; combine-op: "difference"; paint: { fill-opacity: 0; stroke-width: 0 } }
  | placement#link9Area {}
  path#link9FillSlab {
    d: "M -27.952726 15.648724 L -29.290615 12.972946 L 27.952726 -15.648724 L 29.290615 -12.972946 Z"
    filled: true
    paint: { fill-opacity: 1; stroke-width: 0 }
  }
  | linearRepeat#link9FillRamp { linear-count: 94; linear-align: "start"; linear-step: { x: -0.890675; y: -1.781351 } }
  | transform#link9FillAt { transform-offset: { x: 885.416408; y: 82.832816 } }
  | placement#link9FillSlabs {}
  #link9FillRamp[instances] {
    paint: {
      fill: mix("#5b3f8a", "#2d5a3a", max(0, min(1, (185.219807 * self[fraction] - 30) / 125.219807)))
    }
  }
  #link9Out
  | combine#link9Fill { operand: #link9FillSlabs; combine-op: "intersect"; paint: { fill-opacity: 0; stroke-width: 0 } }
  | placement#link9FillRow {}
  path#link9Core3 {
    d: "M 862.403361 58.811499 A 342.321801 342.321801 0 0 0 807.992817 -50.009589 A 10 10 0 1 1 825.596639 -58.811499 A 342.321801 342.321801 0 0 0 880.007183 50.009589 A 10 10 0 1 1 862.403361 58.811499 Z"
    filled: true
    paint: { fill-opacity: 0; stroke-width: 0 }
  }
  | placement#link9Core3Row {}
  #link9Out
  | combine#link9Glaze3 {
    operand: #link9Core3Row
    combine-op: "difference"
    paint: { fill: "#27171b"; fill-opacity: 0.2; stroke-width: 0 }
  }
  | placement#link9Glaze3Row {}
  path#link9Core2 {
    d: "M 856.255571 58.848326 A 206.934891 206.934891 0 0 0 804.274682 -45.113453 A 16 16 0 1 1 831.744429 -58.848326 A 206.934891 206.934891 0 0 0 883.725318 45.113453 A 16 16 0 1 1 856.255571 58.848326 Z"
    filled: true
    paint: { fill-opacity: 0; stroke-width: 0 }
  }
  | placement#link9Core2Row {}
  #link9Out
  | combine#link9Glaze2 {
    operand: #link9Core2Row
    combine-op: "difference"
    paint: { fill: "#27171b"; fill-opacity: 0.24; stroke-width: 0 }
  }
  | placement#link9Glaze2Row {}
  path#link9Core1 {
    d: "M 851.088451 57.925392 A 151.325224 151.325224 0 0 0 801.912757 -40.425996 A 21 21 0 1 1 836.911549 -57.925392 A 151.325224 151.325224 0 0 0 886.087243 40.425996 A 21 21 0 1 1 851.088451 57.925392 Z"
    filled: true
    paint: { fill-opacity: 0; stroke-width: 0 }
  }
  | placement#link9Core1Row {}
  #link9Out
  | combine#link9Glaze1 {
    operand: #link9Core1Row
    combine-op: "difference"
    paint: { fill: "#27171b"; fill-opacity: 0.28; stroke-width: 0 }
  }
  | placement#link9Glaze1Row {}

  output#plate {
    items: #fieldsRow, #oddTurningsRow, #evensRow, #oddsRow, #loopsRow, #glaze3Row, #glaze2Row, #glaze1Row, #leadsRow, #wiresRow, #matRow, #rimsRow, #keylinesRow, #link0FillRow, #link1FillRow, #link2FillRow, #link3FillRow, #link4FillRow, #link5FillRow, #link6FillRow, #link7FillRow, #link8FillRow, #link9FillRow, #link0Glaze3Row, #link1Glaze3Row, #link2Glaze3Row, #link3Glaze3Row, #link4Glaze3Row, #link5Glaze3Row, #link6Glaze3Row, #link7Glaze3Row, #link8Glaze3Row, #link9Glaze3Row, #link0Glaze2Row, #link1Glaze2Row, #link2Glaze2Row, #link3Glaze2Row, #link4Glaze2Row, #link5Glaze2Row, #link6Glaze2Row, #link7Glaze2Row, #link8Glaze2Row, #link9Glaze2Row, #link0Glaze1Row, #link1Glaze1Row, #link2Glaze1Row, #link3Glaze1Row, #link4Glaze1Row, #link5Glaze1Row, #link6Glaze1Row, #link7Glaze1Row, #link8Glaze1Row, #link9Glaze1Row
  }
}
`;export{n as default};
