const e=`/*
 * City map. A walled market town on a surveyor's plan, grown from a seed.
 *
 * Three constructions are authored: the wall's corners, the river, and the fields. Everything else is read off what
 * they realize. The towers stand on the wall's corners. A gate stands halfway along four of its sides, read from the
 * side itself, and a road leaves each gate square to its side. The market lies on the far side of the town's centroid
 * from the nearest point of the river's course, turned away from it, and a high street runs from it to each gate. A
 * bridge carries a street wherever it crosses the river: the street kept inside the river. The citadel takes the
 * corner farthest from the market of those clear of the river. The blocks of houses are the land the wall, the river's
 * quays and the streets leave, each divided into houses and built round a yard where it is deep enough to hold one.
 * Cottages are scattered beside the roads outside the wall, and the fields are one subdivision, ploughed in furrows a
 * fixed step apart.
 *
 * Every choice draws from \`var(plate-seed)\`, the seed set in \`@plate\`.
 *
 *   pnpm --filter @magic-battler/core plate:render examples/city-map.acta
 */
@plate {
  seed: 7
  frame: { width: 1280; height: 1280; depth: 400 }
}

/* Three independent draws shared by the town, river and woods. */
@var h1: sample(0..1, draw)

@var h2: sample(0..1, draw)

@var h3: sample(0..1, draw)

/* The bearing the town is laid on, in degrees, and its wall: how many corners, and their mean reach. */
@var bearing: var(h1) * 360

@var corners: 10

@var wall-r: 286

/* The river: an arc of a great circle whose centre lies off the sheet on a bearing of its own, passing this far from
   the heart, so that it runs through the town. */
@var river-r: 1800

@var river-bearing: var(bearing) + 70 + 220 * var(h2)

@var river-miss: 40 + 90 * var(h3)

/* Three woods out in the fields, on bearings of their own. The trigonometric functions read radians, hence
   \`pi / 180\`. */
@var w0x: 470 * cos((var(bearing) + 40 + 40 * var(h3)) * pi / 180)

@var w0y: 470 * sin((var(bearing) + 40 + 40 * var(h3)) * pi / 180)

@var w1x: 500 * cos((var(bearing) + 160 + 30 * var(h1)) * pi / 180)

@var w1y: 500 * sin((var(bearing) + 160 + 30 * var(h1)) * pi / 180)

@var w2x: 455 * cos((var(bearing) + 255 + 40 * var(h2)) * pi / 180)

@var w2y: 455 * sin((var(bearing) + 255 + 40 * var(h2)) * pi / 180)

@structure {
  /* The wall's corners, laid evenly round and each set off its even place by its own share of the seed, in angle and
     in reach. The town is a little wider than it is tall. */
  anchors#corners {
    anchors-set: "corners"
    anchors-points: list({ x: 1.14 * extent * cos(heading * pi / 180); y: 0.94 * extent * sin(heading * pi / 180); bearing: heading } for k in 0..var(corners) - 1 for extent in list(var(wall-r) * (0.82 + 0.3 * random(var(plate-seed), 1, k))) for heading in list(var(bearing) + 360 * k / var(corners) + 16 * (random(var(plate-seed), 2, k) - 0.5)))
  }

  /* The sheet. */
  circulant#sheet {
    vertices: 4
    steps: list(1)
    radius: 1000
    phase: 45
    filled: true
    paint: { fill: "#ece0c3"; fill-opacity: 1; stroke-width: 0 }
  }
  | placement#sheetRow {}

  /* Fields: one subdivision, every cell a field behind its hedge, ploughed in furrows a fixed step inside it, so a
     small field holds fewer. The largest are left to pasture. */
  ring#farmland { radius: 900; filled: true; paint: { fill-opacity: 0; stroke-width: 0 } }
  | voronoi#fields {
    voronoi-distribution: "scatter"
    voronoi-count: 150
    voronoi-seed: var(plate-seed)
    voronoi-relax: 1
    voronoi-filled: true
    voronoi-wall-thickness: 3
    voronoi-corner-radius: 3
    voronoi-draw-source: false
    paint: { fill: "#e0d4a6"; fill-opacity: 1; stroke: "#8d8a55"; stroke-width: 1.3 }
  }
  | placement#fieldsRow {}
  #fields
  | toRegion#plots {}
  | grow#furrow1 { grow-distance: -9; paint: { fill-opacity: 0; stroke: "#c2b27d"; stroke-width: 0.7 } }
  | placement#furrow1Row {}
  #furrow1
  | grow#furrow2 { grow-distance: -9; paint: { fill-opacity: 0; stroke: "#c2b27d"; stroke-width: 0.7 } }
  | placement#furrow2Row {}
  #furrow2
  | grow#furrow3 { grow-distance: -9; paint: { fill-opacity: 0; stroke: "#c2b27d"; stroke-width: 0.7 } }
  | placement#furrow3Row {}
  #farmland
  | voronoi#pasture {
    voronoi-distribution: "scatter"
    voronoi-count: 150
    voronoi-seed: var(plate-seed)
    voronoi-relax: 1
    voronoi-filled: true
    voronoi-wall-thickness: 3
    voronoi-corner-radius: 3
    voronoi-min-cell-area: 21000
    voronoi-draw-source: false
    paint: { fill: "#cdd3a0"; fill-opacity: 1; stroke: "#8d8a55"; stroke-width: 1.3 }
  }
  | placement#pastureRow {}

  /* Woods: a ragged edge grown from the seed, kept back from the river's banks and clear of the town and its moat,
     filled with tree crowns. */
  ring#tree {
    radius: 6
    filled: true
    paint: { fill: "#97a96a"; fill-opacity: 1; stroke: "#55663a"; stroke-width: 0.8 }
  }
  ring#wood0Edge { radius: 120; filled: true; paint: { fill-opacity: 0; stroke-width: 0 } }
  | harmonicWobble#wood0Shape { wobble-lobes: 5; wobble-amplitude: 0.3; wobble-octaves: 3; wobble-seed: var(plate-seed) + 11 }
  | transform#wood0At { transform-offset: { x: var(w0x); y: var(w0y) } }
  | toRegion#wood0Area {}
  | combine#wood0Dry { combine-op: "difference"; operand: #quays }
  | combine#wood0Land { combine-op: "difference"; operand: #townClear }
  #tree
  | scatter#wood0 {
    region: #wood0Land
    scatter-count: 700
    scatter-min-distance: 8.5
    scatter-seed: var(plate-seed) + 11
  }
  | placement#wood0Row {}
  ring#wood1Edge { radius: 100; filled: true; paint: { fill-opacity: 0; stroke-width: 0 } }
  | harmonicWobble#wood1Shape { wobble-lobes: 4; wobble-amplitude: 0.3; wobble-octaves: 3; wobble-seed: var(plate-seed) + 12 }
  | transform#wood1At { transform-offset: { x: var(w1x); y: var(w1y) } }
  | toRegion#wood1Area {}
  | combine#wood1Dry { combine-op: "difference"; operand: #quays }
  | combine#wood1Land { combine-op: "difference"; operand: #townClear }
  #tree
  | scatter#wood1 {
    region: #wood1Land
    scatter-count: 700
    scatter-min-distance: 8.5
    scatter-seed: var(plate-seed) + 12
  }
  | placement#wood1Row {}
  ring#wood2Edge { radius: 90; filled: true; paint: { fill-opacity: 0; stroke-width: 0 } }
  | harmonicWobble#wood2Shape { wobble-lobes: 6; wobble-amplitude: 0.3; wobble-octaves: 3; wobble-seed: var(plate-seed) + 13 }
  | transform#wood2At { transform-offset: { x: var(w2x); y: var(w2y) } }
  | toRegion#wood2Area {}
  | combine#wood2Dry { combine-op: "difference"; operand: #quays }
  | combine#wood2Land { combine-op: "difference"; operand: #townClear }
  #tree
  | scatter#wood2 {
    region: #wood2Land
    scatter-count: 700
    scatter-min-distance: 8.5
    scatter-seed: var(plate-seed) + 13
  }
  | placement#wood2Row {}

  /* The wall, drawn later over the town, and read here for the moat round it. */
  connect#wall {
    anchors: #corners::anchor(corners)
    connect-jumps: list(1)
    connect-wrap: true
    paint: { stroke: "#3b2c1e"; stroke-width: 5 }
  }
  | placement#wallRow {}
  #wall
  | toStrokeArea#moat {
    stroke-area-width: 30
    paint: { fill: "#a7c9c5"; fill-opacity: 1; stroke: "#4d7d82"; stroke-width: 1 }
  }
  | placement#moatRow {}

  /* The river, gently meandering, across the whole sheet. */
  ring#riverLine { radius: var(river-r) }
  | harmonicWobble#meander {
    wobble-lobes: 26
    wobble-amplitude: 0.007
    wobble-octaves: 2
    wobble-persistence: 0.3
    wobble-seed: var(plate-seed)
  }
  | transform#riverAt { transform-offset: { r: var(river-r) + var(river-miss); theta: var(river-bearing) } }
  | toStrokeArea#river {
    stroke-area-width: 44
    paint: { fill: "#a7c9c5"; fill-opacity: 1; stroke: "#4d7d82"; stroke-width: 1.4 }
  }

  /* The town's land: inside the wall, clear of the wall walk, of the river's quays and of the streets. On it the
     blocks, divided house from house, each built round a yard where it is deep enough to hold one. */
  #wall
  | toRegion#town { paint: { fill: "#e6d8b6"; fill-opacity: 1; stroke-width: 0 } }
  | placement#groundRow {}
  #riverAt
  | toStrokeArea#quays { stroke-area-width: 68 }
  #town
  | grow#townClear { grow-distance: 40 }
  #town
  | grow#wallWalk { grow-distance: -12 }
  | combine#land { combine-op: "difference"; operand: #quays }
  | combine#offStreets { combine-op: "difference"; operand: #streetClear }
  | voronoi#blocks {
    voronoi-distribution: "poisson"
    voronoi-spacing: 46
    voronoi-seed: var(plate-seed) + 1
    voronoi-relax: 2
    voronoi-filled: true
    voronoi-wall-thickness: 6
    voronoi-corner-radius: 1
    voronoi-draw-source: false
    paint: { fill-opacity: 0; stroke-width: 0 }
  }
  | toRegion#blockLand {}
  | voronoi#houses {
    voronoi-distribution: "poisson"
    voronoi-spacing: 10
    voronoi-seed: var(plate-seed) + 2
    voronoi-filled: true
    voronoi-wall-thickness: 1
    voronoi-draw-source: false
    paint: { fill: "#b07a58"; fill-opacity: 1; stroke: "#4a3020"; stroke-width: 0.6 }
  }
  | placement#housesRow {}
  #blockLand
  | grow#yards {
    grow-distance: -13
    paint: { fill: "#d4d0a0"; fill-opacity: 1; stroke: "#4a3020"; stroke-width: 0.8 }
  }
  | placement#yardsRow {}

  /* Gates: halfway along four of the wall's sides, one in each quarter of the turn, each read from its side and
     facing along it. */
  anchors#gates {
    anchors-set: "gates"
    anchors-points: list(along(#wall, 0.5 * hypot(b[x] - a[x], b[y] - a[y]), k)[place] for a, k in #corners::anchor(corners) for b, m in #corners::anchor(corners) if m == (k + 1) % var(corners) && (k * 4) % var(corners) < 4)
  }

  /* The market: from the town's centroid, away from the nearest point of the river's course, and turned away from it. */
  anchors#heart { anchors-set: "heart"; anchors-points: list(area(#wall, "fill")[centroid]) }
  anchors#shore {
    anchors-set: "shore"
    anchors-points: list(nearest(#riverAt, { x: h[x]; y: h[y] })[point] for h in #heart::anchor(heart))
  }
  anchors#market {
    anchors-set: "market"
    anchors-points: list({ x: h[x] + 80 * cos(away); y: h[y] + 80 * sin(away); bearing: away * 180 / pi } for h in #heart::anchor(heart) for n in #shore::anchor(shore) for away in list(atan2(h[y] - n[y], h[x] - n[x])))
  }

  /* The streets: for each gate, a high street from the market to it and a road on from it, square to the wall's side,
     to the sheet's edge. Drawn as their centrelines, and as kerbed ways round them. */
  anchors#streetPoints {
    anchors-set: "streets"
    anchors-points: list((if s == 0 then { x: mk[x]; y: mk[y] } else { x: g[x] + (s - 1) * 900 * cos((g[bearing] - 90) * pi / 180); y: g[y] + (s - 1) * 900 * sin((g[bearing] - 90) * pi / 180) }) for mk in #market::anchor(market) for g in #gates::anchor(gates) for s in 0..2)
  }
  connect#streets {
    anchors: #streetPoints::anchor(streets)
    connect-jumps: list(1)
    connect-group: 3
    paint: { stroke: "#d8c9a4"; stroke-width: 0.8 }
  }
  | placement#streetsRow {}
  #streets
  | toStrokeArea#wayBands {
    stroke-area-width: 12
    paint: { fill: "#efe4c8"; fill-opacity: 1; stroke: "#5d4a33"; stroke-width: 0.9 }
  }
  | placement#waysRow {}
  /* What the blocks and the cottages keep clear of: the ways, a little wider than they are drawn. */
  #streets
  | toStrokeArea#streetClear { stroke-area-width: 18 }

  /* Cottages scattered beside the roads, outside the town and its moat and clear of the river's quays. */
  #streets
  | toStrokeArea#roadside { stroke-area-width: 64 }
  | combine#offRoad { combine-op: "difference"; operand: #streetClear }
  | combine#outside { combine-op: "difference"; operand: #townClear }
  | combine#dryRoadside { combine-op: "difference"; operand: #quays }
  circulant#cottage {
    vertices: 4
    steps: list(1)
    radius: 6.5
    phase: 45
    aspect-y: 1.4
    filled: true
    paint: { fill: "#b07a58"; fill-opacity: 1; stroke: "#4a3020"; stroke-width: 0.8 }
  }
  | scatter#cottages {
    region: #dryRoadside
    scatter-count: 300
    scatter-min-distance: 17
    scatter-seed: var(plate-seed) + 14
  }
  | placement#cottagesRow {}

  /* The river over the streets, its shallows, and a bridge wherever a street crosses it: the street kept inside the
     river. */
  #river
  | placement#riverRow {}
  #riverAt
  | toStrokeArea#riverShallows { stroke-area-width: 26; paint: { fill-opacity: 0; stroke: "#86b2b0"; stroke-width: 0.7 } }
  | placement#riverShallowsRow {}
  #streets
  | combine#overWater { combine-op: "intersect"; operand: #river }
  | toStrokeArea#bridges {
    stroke-area-width: 16
    paint: { fill: "#efe4c8"; fill-opacity: 1; stroke: "#3b2c1e"; stroke-width: 1.6 }
  }
  | placement#bridgesRow {}

  /* The wall's towers on its corners, and a gatehouse on each gate, laid along its side. */
  ring#tower {
    radius: 7
    filled: true
    paint: { fill: "#ece0c3"; fill-opacity: 1; stroke: "#3b2c1e"; stroke-width: 2 }
  }
  | anchorInstances#towers { anchors: #corners::anchor(corners) }
  | placement#towersRow {}
  circulant#gatehouse {
    vertices: 4
    steps: list(1)
    radius: 15
    phase: 45
    aspect-x: 0.55
    filled: true
    paint: { fill: "#3b2c1e"; fill-opacity: 1; stroke-width: 0 }
  }
  | anchorInstances#gatehouses { anchors: #gates::anchor(gates); instance-align: true }
  | placement#gatehousesRow {}

  /* The citadel: of the corners standing clear of the river, the one farthest from the market, drawn a little in
     towards the heart and turned to its corner's bearing: a keep, its yard, and four round towers. */
  anchors#keepSeat {
    anchors-set: "keep"
    anchors-points: list(list({ x: c[x] + (h[x] - c[x]) * 0.14; y: c[y] + (h[y] - c[y]) * 0.14; bearing: c[bearing] } for mk in #market::anchor(market) for h in #heart::anchor(heart) for c in #corners::anchor(corners) if contains(#river, { x: c[x]; y: c[y] }, "fill")[distance] > 90 order by hypot(c[x] - mk[x], c[y] - mk[y]) desc):nth(0))
  }
  circulant#keep {
    vertices: 4
    steps: list(1)
    radius: 34
    phase: 45
    filled: true
    paint: { fill: "#8a6a50"; fill-opacity: 1; stroke: "#3b2c1e"; stroke-width: 2.4 }
  }
  | placement#keepRow {}
  circulant#keepYard {
    vertices: 4
    steps: list(1)
    radius: 18
    phase: 45
    filled: true
    paint: { fill: "#e6d8b6"; fill-opacity: 1; stroke: "#3b2c1e"; stroke-width: 1 }
  }
  | placement#keepYardRow {}
  ring#keepTower {
    radius: 9
    filled: true
    paint: { fill: "#8a6a50"; fill-opacity: 1; stroke: "#3b2c1e"; stroke-width: 2 }
  }
  | radialRepeat#keepTowers { repeat-count: 4; repeat-radius: 34; repeat-phase: 45 }
  | placement#keepTowersRow {}
  merge#citadel { items: #keepRow, #keepYardRow, #keepTowersRow }
  | anchorInstances#citadelAt { anchors: #keepSeat::anchor(keep); instance-align: true }
  | placement#citadelRow {}

  /* The market square, turned away from the river, its fountain, and the church beyond it, its nave laid the same
     way. */
  circulant#marketSquare {
    vertices: 4
    steps: list(1)
    radius: 40
    phase: 45
    aspect-y: 1.3
    filled: true
    paint: { fill: "#f2e9d2"; fill-opacity: 1; stroke: "#5d4a33"; stroke-width: 1 }
  }
  | anchorInstances#marketAt { anchors: #market::anchor(market); instance-align: true }
  | placement#marketRow {}
  ring#fountain {
    radius: 5
    filled: true
    paint: { fill: "#a7c9c5"; fill-opacity: 1; stroke: "#3b2c1e"; stroke-width: 1.2 }
  }
  | anchorInstances#fountainAt { anchors: #market::anchor(market) }
  | placement#fountainRow {}
  anchors#churchSeat {
    anchors-set: "church"
    anchors-points: list({ x: 2 * mk[x] - h[x]; y: 2 * mk[y] - h[y]; bearing: mk[bearing] } for mk in #market::anchor(market) for h in #heart::anchor(heart))
  }
  path#church {
    d: "M -8 -34 L -8 8 L -22 8 L -22 20 L -8 20 L -8 30 L 0 34 L 8 30 L 8 20 L 22 20 L 22 8 L 8 8 L 8 -34 Z"
    filled: true
    paint: { fill: "#5a3a2a"; fill-opacity: 1; stroke: "#3b2c1e"; stroke-width: 1.2 }
  }
  | transform#churchSize { transform-scale: 1.4 }
  | anchorInstances#churchAt { anchors: #churchSeat::anchor(church); instance-align: true }
  | placement#churchRow {}

  /* The sheet's margin, laid over everything that runs past it, and its ruled border. */
  circulant#margin {
    vertices: 4
    steps: list(1)
    radius: 650 * sqrt(2)
    phase: 45
    paint: { stroke: "#ece0c3"; stroke-width: 160 }
  }
  | placement#marginRow {}
  circulant#border {
    vertices: 4
    steps: list(1)
    radius: 572 * sqrt(2)
    phase: 45
    paint: { stroke: "#3b2c1e"; stroke-width: 2.4 }
  }
  | placement#borderRow {}
  circulant#borderInner {
    vertices: 4
    steps: list(1)
    radius: 562 * sqrt(2)
    phase: 45
    paint: { stroke: "#3b2c1e"; stroke-width: 0.8 }
  }
  | placement#borderInnerRow {}

  /* The title in its cartouche, the town named by the seed. */
  circulant#cartouche {
    vertices: 4
    steps: list(1)
    radius: 270
    phase: 45
    aspect-y: 0.2
    filled: true
    paint: { fill: "#ece0c3"; fill-opacity: 1; stroke: "#3b2c1e"; stroke-width: 1.6 }
  }
  | placement#cartoucheRow {}
  glyph#townName {
    glyphs: list("Plan of the Town of Ashford", "Plan of the Town of Brightwater", "Plan of the Town of Carrow", "Plan of the Town of Dunmere", "Plan of the Town of Elderholt", "Plan of the Town of Fennick", "Plan of the Town of Greywall", "Plan of the Town of Harrowgate", "Plan of the Town of Ivelstoke", "Plan of the Town of Kettering Cross", "Plan of the Town of Lowmarsh", "Plan of the Town of Merrowby", "Plan of the Town of Northam", "Plan of the Town of Oxenbridge", "Plan of the Town of Pellham", "Plan of the Town of Ravensford")
    font-size: 26
    paint: { stroke: "#3b2c1e" }
  }
  | linearRepeat#title { linear-count: 1 }
  | placement#titleRow {}
  #title[instances] { slot: floor(var(h2) * 16); slots: 16 }
  merge#cartoucheGroup { items: #cartoucheRow, #titleRow }
  | transform#cartoucheAt { transform-offset: { x: 0; y: 516 } }
  | placement#cartoucheGroupRow {}

  /* A compass rose, north up. */
  ring#compassRing {
    radius: 46
    filled: true
    paint: { fill: "#ece0c3"; fill-opacity: 1; stroke: "#3b2c1e"; stroke-width: 1.2 }
  }
  | placement#compassRingRow {}
  circulant#compassMinor {
    vertices: 8
    steps: list(1)
    radius: 34
    inner-radius: 7
    phase: 45
    filled: true
    paint: { fill: "#a58561"; fill-opacity: 1; stroke: "#3b2c1e"; stroke-width: 0.8 }
  }
  | placement#compassMinorRow {}
  circulant#compassMajor {
    vertices: 8
    steps: list(1)
    radius: 54
    inner-radius: 9
    filled: true
    paint: { fill: "#3b2c1e"; fill-opacity: 1; stroke-width: 0 }
  }
  | placement#compassMajorRow {}
  glyph#north { glyphs: list("N"); font-size: 20; paint: { stroke: "#3b2c1e" } }
  | transform#northAt { transform-offset: { x: 0; y: 72 } }
  | placement#northRow {}
  merge#compass { items: #compassRingRow, #compassMinorRow, #compassMajorRow, #northRow }
  | transform#compassAt { transform-offset: { x: 468; y: -462 } }
  | placement#compassRow {}

  /* A scale of paces: four bars, dark and light in turn. */
  circulant#scaleBar {
    vertices: 4
    steps: list(1)
    radius: 20 * sqrt(2)
    phase: 45
    aspect-y: 0.18
    filled: true
    paint: { fill: "#3b2c1e"; fill-opacity: 1; stroke: "#3b2c1e"; stroke-width: 1 }
  }
  | linearRepeat#scaleDark { linear-count: 2; linear-step: { x: 80; y: 0 } }
  | placement#scaleDarkRow {}
  circulant#scaleBarLight {
    vertices: 4
    steps: list(1)
    radius: 20 * sqrt(2)
    phase: 45
    aspect-y: 0.18
    filled: true
    paint: { fill: "#ece0c3"; fill-opacity: 1; stroke: "#3b2c1e"; stroke-width: 1 }
  }
  | linearRepeat#scaleLight { linear-count: 2; linear-step: { x: 80; y: 0 } }
  | transform#scaleLightAt { transform-offset: { x: 40; y: 0 } }
  | placement#scaleLightRow {}
  glyph#scaleLabel { glyphs: list("Scale of four hundred paces"); font-size: 15; paint: { stroke: "#3b2c1e" } }
  | transform#scaleLabelAt { transform-offset: { x: 60; y: 24 } }
  | placement#scaleLabelRow {}
  merge#scale { items: #scaleDarkRow, #scaleLightRow, #scaleLabelRow }
  | transform#scaleAt { transform-offset: { x: -500; y: -508 } }
  | placement#scaleRow {}

  output#plate {
    items: #sheetRow, #fieldsRow, #furrow1Row, #furrow2Row, #furrow3Row, #pastureRow, #wood0Row, #wood1Row, #wood2Row, #moatRow, #groundRow, #housesRow, #yardsRow, #waysRow, #streetsRow, #cottagesRow, #riverRow, #riverShallowsRow, #bridgesRow, #wallRow, #towersRow, #gatehousesRow, #citadelRow, #marketRow, #fountainRow, #churchRow, #marginRow, #borderRow, #borderInnerRow, #cartoucheGroupRow, #compassRow, #scaleRow
  }
}
`;export{e as default};
