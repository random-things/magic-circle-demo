const e=`/*
 * Smith Glaze. Truchet Glaze with Smith's straight tiles: each cell joins the middles of its sides in two chords that
 * cut off opposite corners. The two-colouring is read back from the tiling: each cell's tile is found by asking how
 * near its chords pass to a probe point. The closed loops are found as faces of the network's own arrangement. The
 * glaze deepens with distance to the chords, laid as nested ribbons thickened from the chords themselves. Nothing is
 * drawn from a path.
 *
 *   pnpm --filter @magic-battler/core plate:render examples/smith-glaze.acta
 */
@plate {
  seed: 22
  frame: { width: 640; height: 880; depth: 800 }
}

/* An odd count of cells each way: the tiles' lattice is centred on the field's centre, so the field holds whole cells. */
@var cols: 9

@var rows: 13

@var cell: 56

@var half-width: var(cols) * var(cell) / 2

/* The width of the dark leading the gold wire runs in, and the three steps of the glaze, each a distance from it. */
@var lead: 6

@var glaze-1: 4

@var glaze-2: 9

@var glaze-3: 15

@structure {
  circulant#field {
    vertices: 4
    steps: list(1)
    radius: var(half-width) * sqrt(2)
    aspect-y: var(rows) / var(cols)
    phase: 45
    filled: true
    paint: { fill: "#0f0011"; fill-opacity: 1; stroke-width: 0 }
  }
  | placement#fieldRow {}
  #fieldRow
  | toRegion#area {}
  | placement#areaRow {}

  /* The tiling. Each cell carries one of the two chord tiles, drawn from its own stream of the seed; the chords run
     on from cell to cell as closed loops and as strands that end on the field's edge. The network draws the gold
     wire. */
  circulant#ground {
    vertices: 4
    steps: list(1)
    radius: var(half-width) * sqrt(2)
    aspect-y: var(rows) / var(cols)
    phase: 45
    filled: true
  }
  | pathNetwork#tiles {
    path-network-strategy: "tiles"
    path-network-seed: var(plate-seed)
    path-network-substrate: "square"
    path-network-cell-size: var(cell)
    path-network-tile-set: "smith"
    path-network-tile-bias: 0.5
    path-network-margin: 0
    path-network-draw-source: false
    paint: { stroke: "#d95ecf"; stroke-width: 1.4 }
  }
  | placement#tilesRow {}

  /* The two-colouring. Call a lattice vertex even or odd by the parity of its place; every region the chords bound
     holds vertices of one parity only, so the regions take two colours. A cell whose chords cut off its even corners
     is petrol at those corners only; one whose chords cut off its odd corners is petrol everywhere but those. A chord
     cuts a corner a half cell along each side, so the petrol is a diamond of half a cell's radius about every even
     vertex, and each cell of the second kind less such a diamond about every odd vertex, laid here in that order. A
     cell's tile is read from the network: a point a quarter of a cell in from its lower-left corner lies on the chord
     that cuts that corner off, and 0.35 of a cell from the nearest chord of the other tile. */
  circulant#cellSquare { vertices: 4; steps: list(1); radius: var(cell) / sqrt(2); phase: 45; filled: true }
  | latticeRepeat#cells { lattice-u: { x: var(cell); y: 0 }; lattice-v: { x: 0; y: var(cell) }; region: #areaRow }
  | placement#cellsRow {}
  #cells[instances] {
    visible: (if (min(nearest(q, { x: (self[u-steps] - 0.25) * var(cell); y: (self[v-steps] - 0.25) * var(cell) })[distance] for q in #tiles::path) < 0.22 * var(cell)) then 1 else 0) == (self[u-steps] + self[v-steps]) % 2
  }
  #cellsRow
  | toRegion#oddTurning { paint: { fill: "#380a6d"; fill-opacity: 1; stroke-width: 0 } }
  | placement#oddTurningRow {}
  circulant#evenDiamond {
    vertices: 4
    steps: list(1)
    radius: var(cell) / 2
    phase: 0
    filled: true
    paint: { fill: "#380a6d"; fill-opacity: 1; stroke-width: 0 }
  }
  | latticeRepeat#evens {
    lattice-u: { x: var(cell); y: var(cell) }
    lattice-v: { x: var(cell); y: -var(cell) }
    lattice-offset: { x: -var(cell) / 2; y: -var(cell) / 2 }
    region: #areaRow
  }
  | placement#evensRow {}
  circulant#oddDiamond {
    vertices: 4
    steps: list(1)
    radius: var(cell) / 2
    phase: 0
    filled: true
    paint: { fill: "#000000"; fill-opacity: 1; stroke-width: 0 }
  }
  | latticeRepeat#odds {
    lattice-u: { x: var(cell); y: var(cell) }
    lattice-v: { x: var(cell); y: -var(cell) }
    lattice-offset: { x: var(cell) / 2; y: -var(cell) / 2 }
    region: #areaRow
  }
  | placement#oddsRow {}

  /* The leading: the strands thickened into ribbons. */
  #tiles
  | toStrokeArea#ribbons { stroke-area-width: var(lead); paint: { fill: "#0f1d26"; fill-opacity: 1; stroke-width: 0 } }
  | placement#ribbonsRow {}
  /* The closed loops: the faces of the network's own arrangement, which only a loop encloses, enamelled vermilion by
     the even-odd rule. A face a loop winds round once is vermilion; one inside a loop inside a loop is wound round
     twice and keeps the colour of its parity. */
  #tilesRow::face:where(1 in winding || -1 in winding)
  | toRegion#loops { paint: { fill: "#380a6d"; fill-opacity: 1; stroke-width: 0 } }
  | placement#loopsRow {}

  /* The glaze: every point within a step's distance of a chord is darkened once more, so each region deepens toward its
     wire in three bands, whatever its colour. */
  #tiles
  | toStrokeArea#shade3 {
    stroke-area-width: var(lead) + 2 * var(glaze-3)
    paint: { fill: "#3a2212"; fill-opacity: 0.2; stroke-width: 0 }
  }
  | placement#shade3Row {}
  #tiles
  | toStrokeArea#shade2 {
    stroke-area-width: var(lead) + 2 * var(glaze-2)
    paint: { fill: "#3a2212"; fill-opacity: 0.24; stroke-width: 0 }
  }
  | placement#shade2Row {}
  #tiles
  | toStrokeArea#shade1 {
    stroke-area-width: var(lead) + 2 * var(glaze-1)
    paint: { fill: "#3a2212"; fill-opacity: 0.28; stroke-width: 0 }
  }
  | placement#shade1Row {}

  /* The mat: a sheet with the field cut out of it, a gold rim on the field and a keyline round it. */
  circulant#sheet {
    vertices: 4
    steps: list(1)
    radius: 1200
    phase: 45
    filled: true
    paint: { fill: "#1e0030"; fill-opacity: 1; stroke-width: 0 }
  }
  | combine#mat {
    operand: #areaRow
    combine-op: "difference"
    paint: { fill: "#1e0030"; fill-opacity: 1; stroke-width: 0 }
  }
  | placement#matRow {}
  circulant#rim {
    vertices: 4
    steps: list(1)
    radius: var(half-width) * sqrt(2)
    aspect-y: var(rows) / var(cols)
    phase: 45
    paint: { stroke: "#d95ecf"; stroke-width: 3 }
  }
  | placement#rimRow {}
  #areaRow
  | grow#keyline { grow-distance: 12; paint: { stroke: "#d95ecf"; stroke-width: 1.2; fill-opacity: 0 } }
  | placement#keylineRow {}

  output#plate {
    items: #fieldRow, #oddTurningRow, #evensRow, #oddsRow, #loopsRow, #shade3Row, #shade2Row, #shade1Row, #ribbonsRow, #tilesRow, #matRow, #rimRow, #keylineRow
  }
}
`;export{e as default};
