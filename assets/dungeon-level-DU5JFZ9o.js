const e=`/*
 * Dungeon level. One floor of a top-down dungeon crawler, grown from a seed: a braided maze of corridors cut into
 * bedrock, the hero's stair at the entrance, a portal at the exit, a treasure chest in every deep dead end, a lurking
 * monster in every shallow one, torches where three corridors meet, and coins scattered over the floor.
 *
 * Every random choice draws from \`var(plate-seed)\`. Change the seed in \`@plate\` to generate a new maze, including
 * its entrance, exit, loops, dead ends and coins.
 *
 * A key along the foot of the plate names every symbol. Each symbol in it is a copy of the very figure the level
 * draws, laid on one of the key's seats beside its places in the level, so the key cannot drift from what it explains.
 *
 *   pnpm --filter @magic-battler/core plate:render examples/dungeon-level.acta
 */
@plate {
  seed: 7
  frame: { width: 1280; height: 1120; depth: 400 }
}

/* The level is a grid of cols × rows cells; one corridor runs through the middle of each cell. */
@var cols: 19

@var rows: 13

@var cell: 60

@var half-width: var(cols) * var(cell) / 2

/* How wide a corridor is, as a share of a cell. */
@var corridor: 0.64 * var(cell)

/* The key: its entries' spacing, and the heights of its symbols and their labels, below the level. */
@var key-step: 160

@var key-y: -462

@var label-y: -512

@structure {
  .field {
    vertices: 4
    steps: list(1)
    radius: var(half-width) * sqrt(2)
    aspect-y: var(rows) / var(cols)
    phase: 45
    filled: true
  }

  /* Bedrock: the dark stone the level is carved from, out to the frame's edge. */
  circulant#bedrock {
    vertices: 4
    steps: list(1)
    radius: 1200
    phase: 45
    filled: true
    paint: { fill: "#1c1a22"; fill-opacity: 1; stroke-width: 0 }
  }
  | placement#bedrockRow {}

  /* The plan: a maze over the level's cells, every cell reachable, a share of its dead ends opened into loops so the
     player has more than one way round. The stair is drawn from the seed among the cells on the level's outer wall, and
     the portal is the cell the most corridors from it. Not drawn itself: the floor and everything on it are read from it. */
  circulant#ground.field { paint: { fill-opacity: 0; stroke-width: 0 } }
  | pathNetwork#plan {
    path-network-strategy: "tree"
    path-network-substrate: "square"
    path-network-cell-size: var(cell)
    path-network-tree-algorithm: "backtracker"
    path-network-braid: 0.3
    path-network-entrance: "boundary"
    path-network-exit: "farthest"
    path-network-margin: 0
    path-network-seed: var(plate-seed)
    path-network-draw-source: false
    paint: { stroke: "#000000"; stroke-width: 0; stroke-opacity: 0 }
  }
  | placement#planRow {}

  /* The walls' shadow, then the floor: each corridor thickened into flagstones, a darker rim round them. */
  #plan
  | toStrokeArea#rim {
    stroke-area-width: var(corridor) + 10
    paint: { fill: "#0d0c10"; fill-opacity: 1; stroke-width: 0 }
  }
  | placement#rimRow {}
  #plan
  | toStrokeArea#floor {
    stroke-area-width: var(corridor)
    paint: { fill: "#8b7b62"; fill-opacity: 1; stroke: "#4a3f31"; stroke-width: 2 }
  }
  | placement#floorRow {}

  /* Flagstones: one slab to a cell, its joints on the cells' edges, so a joint crosses a corridor wherever it passes
     from one cell to the next. Each joint is a long thin bar, a twentieth of a cell wide, kept only on the floor. */
  .joint {
    vertices: 4
    steps: list(1)
    radius: var(cell) / sqrt(2)
    phase: 45
    filled: true
    paint: { fill: "#5a4c3a"; fill-opacity: 1; stroke-width: 0 }
  }
  circulant#acrossJoint.joint { aspect-x: 0.05; aspect-y: 20 }
  | linearRepeat#acrossJoints { linear-count: var(cols) + 1; linear-step: { x: var(cell); y: 0 } }
  | toRegion#acrossJointArea {}
  | combine#acrossJointsOnFloor {
    operand: #floorRow
    combine-op: "intersect"
    paint: { fill: "#5a4c3a"; fill-opacity: 1; stroke-width: 0 }
  }
  | placement#acrossJointsRow {}
  circulant#alongJoint.joint { aspect-x: 20; aspect-y: 0.05 }
  | linearRepeat#alongJoints { linear-count: var(rows) + 1; linear-step: { x: 0; y: var(cell) } }
  | toRegion#alongJointArea {}
  | combine#alongJointsOnFloor {
    operand: #floorRow
    combine-op: "intersect"
    paint: { fill: "#5a4c3a"; fill-opacity: 1; stroke-width: 0 }
  }
  | placement#alongJointsRow {}

  /* The way through, faintly worn into the floor: the one corridor from the stair to the portal, read off the plan's
     own paths, the one its tree marks as the solution. */
  #plan::path:where(solution == 1)
  | toStrokeArea#wear {
    stroke-area-width: var(corridor) * 0.34
    paint: { fill: "#b9a27a"; fill-opacity: 0.35; stroke-width: 0 }
  }
  | placement#wearRow {}

  /* Coins, scattered over the floor, never two within a cell of each other. */
  ring#coin {
    radius: 4.5
    filled: true
    paint: { fill: "#f4c542"; fill-opacity: 1; stroke: "#8a6512"; stroke-width: 1.2 }
  }
  | scatter#coins {
    region: #floorRow
    scatter-count: 48
    scatter-min-distance: var(cell) * 1.6
    scatter-seed: var(plate-seed)
  }
  | placement#coinsRow {}

  /* Torches, where three or four corridors meet: a pool of light, then the flame. */
  ring#torchLight {
    radius: var(cell) * 0.55
    filled: true
    paint: { fill: "#ffb347"; fill-opacity: 0.16; stroke-width: 0 }
  }
  | anchorInstances#torchLights { anchors: #plan::anchor(junctions):where(degree >= 3), #keySeats::anchor(key):nth(5) }
  | placement#torchLightsRow {}
  ring#torch {
    radius: 4
    filled: true
    paint: { fill: "#ffdd55"; fill-opacity: 1; stroke: "#c0461b"; stroke-width: 2 }
  }
  | anchorInstances#torches { anchors: #plan::anchor(junctions):where(degree >= 3), #keySeats::anchor(key):nth(5) }
  | placement#torchesRow {}

  /* Treasure in the deep dead ends, 40 or more cells' walk from the stair: a gold chest. A \`:where()\` test reads no
     variable, so the depth is written here and below. */
  circulant#chest {
    vertices: 4
    steps: list(1)
    radius: 11
    phase: 45
    aspect-y: 0.72
    filled: true
    paint: { fill: "#d99a2b"; fill-opacity: 1; stroke: "#5a3a0c"; stroke-width: 2 }
  }
  | anchorInstances#chests { anchors: #plan::anchor(dead-ends):where(depth >= 40), #keySeats::anchor(key):nth(3) }
  | placement#chestsRow {}

  /* Monsters in the nearer dead ends, lying in wait: a red body and a pale eye. */
  ring#monster {
    radius: 10
    filled: true
    paint: { fill: "#b3263a"; fill-opacity: 1; stroke: "#3e0a14"; stroke-width: 2 }
  }
  | anchorInstances#monsters {
    anchors: #plan::anchor(dead-ends):where(depth < 40 && depth > 0), #keySeats::anchor(key):nth(4)
  }
  | placement#monstersRow {}
  ring#eye { radius: 3; filled: true; paint: { fill: "#ffe9e0"; fill-opacity: 1; stroke-width: 0 } }
  | anchorInstances#eyes {
    anchors: #plan::anchor(dead-ends):where(depth < 40 && depth > 0), #keySeats::anchor(key):nth(4)
  }
  | placement#eyesRow {}

  /* The stair down into the level, at the entrance: a green landing with three steps. */
  circulant#stair {
    vertices: 4
    steps: list(1)
    radius: var(corridor) * 0.6
    phase: 45
    filled: true
    paint: { fill: "#3f8f5a"; fill-opacity: 1; stroke: "#173a24"; stroke-width: 2.5 }
  }
  | anchorInstances#stairs { anchors: #plan::anchor(gates):nth(0), #keySeats::anchor(key):nth(0) }
  | placement#stairsRow {}
  circulant#tread {
    vertices: 4
    steps: list(1)
    radius: var(corridor) * 0.4
    phase: 45
    aspect-y: 0.2
    filled: true
    paint: { fill: "#8fd19e"; fill-opacity: 1; stroke-width: 0 }
  }
  | linearRepeat#treads { linear-count: 3; linear-step: { x: 0; y: var(corridor) * 0.22 } }
  | anchorInstances#treadsAtStair { anchors: #plan::anchor(gates):nth(0), #keySeats::anchor(key):nth(0) }
  | placement#treadsRow {}

  /* The portal out, at the exit: a violet ring about a bright core. */
  ring#portalGlow {
    radius: var(cell) * 0.6
    filled: true
    paint: { fill: "#a46bff"; fill-opacity: 0.25; stroke-width: 0 }
  }
  | anchorInstances#portalGlows { anchors: #plan::anchor(gates):nth(1), #keySeats::anchor(key):nth(1) }
  | placement#portalGlowRow {}
  ring#portal {
    radius: var(corridor) * 0.36
    filled: true
    paint: { fill: "#e7dcff"; fill-opacity: 1; stroke: "#6a2fd6"; stroke-width: 5 }
  }
  | anchorInstances#portals { anchors: #plan::anchor(gates):nth(1), #keySeats::anchor(key):nth(1) }
  | placement#portalRow {}

  /* The title, above the level, naming the seed it was grown from. */
  glyph#title {
    glyphs: list("Dungeon level, seed " + var(plate-seed))
    font-size: 34
    paint: { stroke: "#e8dcc4" }
  }
  | transform#titleAt { transform-offset: { x: 0; y: 480 } }
  | placement#titleRow {}

  /* The key, below the level: a panel holding seven seats in a row, a scrap of floor on each, and a label under each.
     A symbol's copiers read their seat beside the level's anchors: the stair 0, the portal 1, the worn route 2, a chest
     3, a monster 4, a torch 5 and a coin 6. */
  circulant#keyPanel {
    vertices: 4
    steps: list(1)
    radius: 1180 / sqrt(2)
    phase: 45
    aspect-y: 116 / 1180
    filled: true
    paint: { fill: "#15141a"; fill-opacity: 1; stroke: "#6b5b45"; stroke-width: 2 }
  }
  | transform#keyPanelAt { transform-offset: { x: 0; y: (var(key-y) + var(label-y)) / 2 } }
  | placement#keyPanelRow {}
  anchors#keySeats {
    anchors-set: "key"
    anchors-points: list({ x: (k - 3) * var(key-step); y: var(key-y) } for k in 0..6)
  }
  circulant#keyTile {
    vertices: 4
    steps: list(1)
    radius: var(corridor) / sqrt(2)
    phase: 45
    filled: true
    paint: { fill: "#8b7b62"; fill-opacity: 1; stroke: "#4a3f31"; stroke-width: 2 }
  }
  | anchorInstances#keyTiles { anchors: #keySeats::anchor(key) }
  | placement#keyTilesRow {}
  circulant#keyWear {
    vertices: 4
    steps: list(1)
    radius: var(corridor) / sqrt(2)
    phase: 45
    aspect-y: 0.34
    filled: true
    paint: { fill: "#b9a27a"; fill-opacity: 0.35; stroke-width: 0 }
  }
  | anchorInstances#keyWears { anchors: #keySeats::anchor(key):nth(2) }
  | placement#keyWearRow {}
  #coin
  | anchorInstances#keyCoin { anchors: #keySeats::anchor(key):nth(6) }
  | placement#keyCoinRow {}
  glyph#keyLabel {
    glyphs: list("Start", "Exit portal", "Way to the exit", "Treasure", "Monster", "Torch", "Gold coin")
    font-size: 19
    paint: { stroke: "#e8dcc4" }
  }
  | linearRepeat#keyLabels { linear-count: 7; linear-step: { x: var(key-step); y: 0 } }
  | transform#keyLabelsAt { transform-offset: { x: 0; y: var(label-y) } }
  | placement#keyLabelsRow {}
  #keyLabels[instances] { slot: index; slots: count(self:all) }

  output#plate {
    items: #bedrockRow, #rimRow, #floorRow, #acrossJointsRow, #alongJointsRow, #wearRow, #titleRow, #keyPanelRow, #keyTilesRow, #keyWearRow, #coinsRow, #keyCoinRow, #torchLightsRow, #torchesRow, #chestsRow, #monstersRow, #eyesRow, #stairsRow, #treadsRow, #portalGlowRow, #portalRow, #keyLabelsRow
  }
}
`;export{e as default};
