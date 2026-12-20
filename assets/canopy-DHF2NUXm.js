const e=`/*
 * Canopy. Lying on the forest floor, looking straight up.
 *
 * Every tree is grown from \`@plate\`'s seed, and from nothing else. The seed chooses the season (summer, autumn,
 * winter or spring), the forest (oaks, conifers, birches or a mixed wood, where each tree draws its own species),
 * the leaf of the broadleaf trees (lance, aspen coin, maple or ash's compound leaf), how full the canopy is, how many
 * trees stand round the clearing, how wide the sky is between them, and where the sun is. Each season lets something fall through the gap: motes in summer, leaves in autumn, petals in spring,
 * and snow in winter, which sometimes comes early onto the autumn leaves.
 *
 * The trees are one branch copied round the clearing, each copy its own seed, species and bark. The choices are the
 * variables below, each drawn once from the seed. A part the plate does not have is laid and hidden (\`visible\`), and
 * the season's colours are the scene's one copy's paint.
 *
 *   pnpm --filter @magic-battler/core plate:render examples/canopy.acta
 */
@plate {
  seed: 1
  frame: { width: 800; height: 800; depth: 800 }
  palette: { ink: "#1d2a22"; glow: "#fff4c8"; accent: "#e9a94b"; dim: "#0e1712" }
}

/* ---- The choices, each drawn once from the seed ---- */

/* The year's season, before the forest has its say: 1 summer, 2 autumn, 3 winter, 4 spring. */
@var year-season: sample(list(1, 1, 2, 2, 3, 3, 4), draw)

/* 1 summer, 2 autumn, 3 winter, 4 spring; a palm grove knows only summer. */
@var season: if var(forest) == 5 then 1 else var(year-season)

/* 1 oaks, 2 conifers, 3 birches, 4 a mixed wood, 5 a grove of fan palms. */
@var forest: sample(list(1, 1, 2, 3, 4, 4, 5), draw)

/* The broadleaf's leaf: 1 lance, 2 aspen coin, 3 maple, 4 ash's compound leaf. */
@var leaf-kind: sample(list(1, 2, 3, 4), draw)

/* Whether snow comes early onto the autumn leaves: 2 it does. */
@var first-snow: sample(list(1, 2), draw)

@var snowing: var(season) == 3 || (var(season) == 2 && var(first-snow) == 2)

/* How many trees stand round the clearing, and how wide the sky is between them. */
@var tree-count: sample(list(5, 6, 7, 7, 8, 9), draw)

@var opening: sample(50..125, draw)

/* The key of each tree's own draws in a mixed wood. */
@var mix-seed: sample(0..100, draw)

/* A number in 0..1 for each copy, fixed by its index: which leaf takes which colour, which tree which species. */
@var h: random(var(plate-seed), index)

@var h2: random(var(mix-seed), 2, index)

/* A tree's species: the forest's own, or in a mixed wood each tree's own: 1 oak, 2 conifer, 3 birch. */
@var species: if var(forest) == 4 then 1 + floor(var(h2) * 3) else var(forest)

/* A leaf cluster's size: how full the canopy is. */
@var leaf-scale: sample(0.85..1.45, draw)

/* The sun, somewhere in the clearing: its bearing from the centre and its distance. */
@var sun-bearing: sample(0..360, draw)

@var sun-distance: sample(0..90, draw)

@var sun-x: var(sun-distance) * cos(var(sun-bearing) * pi / 180)

@var sun-y: var(sun-distance) * sin(var(sun-bearing) * pi / 180)

/* ---- The season's colours ---- */
@var leaf-c: if var(season) == 1 then ramp(list("#1d3a22", "#2c5530", "#3f6d35", "#5b8c3a", "#78a443"), var(h)) else ramp(list("#6e2016", "#a83c1c", "#d0702a", "#e4a63b", "#c9b24a", "#8a5a20"), var(h))

@var petal-c: ramp(list("#f9e4ea", "#f2c3cf", "#e99db2", "#fff4f6"), var(h))

@structure {
  /* ---- The sky ---- */
  circulant#floor {
    vertices: 4
    steps: list(1)
    radius: 700
    phase: 45
    filled: true
    paint: { fill: "#0e1712"; fill-opacity: 1; stroke-width: 0 }
  }
  | placement#floorRow {}
  ring#sky { radius: 392; filled: true; paint: { fill: "#c9d6c2"; fill-opacity: 1; stroke-width: 0 } }
  | placement#skyRow {}
  ring#haze { radius: 290; filled: true; paint: { fill: "#e7e6cc"; fill-opacity: 1; stroke-width: 0 } }
  | placement#hazeRow { placement-offset: { x: 0.5 * var(sun-x); y: 0.5 * var(sun-y) } }
  ring#bright { radius: 180; filled: true; paint: { fill: "#f8f0d0"; fill-opacity: 1; stroke-width: 0 } }
  | placement#brightRow { placement-offset: { x: 0.8 * var(sun-x); y: 0.8 * var(sun-y) } }
  spoke#ray { radius: 360; length: 300; paint: { stroke: "#fffbe8"; stroke-width: 10; stroke-opacity: 0.3 } }
  | radialRepeat#rays { repeat-count: 18; repeat-radius: 0; repeat-orientation: "radial" }
  | placement#rayRow { placement-offset: { x: var(sun-x); y: var(sun-y) } }
  #rays[instances] { paint: { stroke-width: sample(3..22, draw) } }
  ring#sun {
    radius: 34
    filled: true
    paint: {
      fill: "#fffdf2"
      fill-opacity: 1
      stroke-width: 0
      glow: { enabled: true; color: "#fff1b8"; inner: 1; outer: 1; bloom: 1 }
    }
  }
  | placement#sunRow { placement-offset: { x: var(sun-x); y: var(sun-y) } }

  /* ---- The far crowns, pale with the air between, behind the near trees ---- */
  branch#far {
    radial-direction: "inward"
    inner-radius: var(opening) + 30
    roots: sample(9..15, draw)
    levels: 6
    root-length: 120
    length-falloff: 0.74
    lower-branch-factor: 2
    upper-branch-factor: 3
    min-branch-angle: 140
    max-branch-angle: 220
    angular-variation: 16
    organic-growth: 0.35
    leader-taper: 0.7
    fork-taper: 0.55
    min-taper: 0.06
    taper-bands: 12
    avoid-crossings: true
    seed: sample(1..9999, draw)
    paint: { stroke: "#8fa08f"; stroke-width: 7 }
  }
  path#farLeaf {
    d: "M 0 0 C 4 -5 12 -6 18 0 C 12 6 4 5 0 0 Z"
    filled: true
    paint: { fill: "#a3b39b"; fill-opacity: 0.85; stroke-width: 0 }
  }
  | placement#farLeafRow {}
  merge#farLeaves { items: #farLeafRow }
  | anchorInstances#farCrop { anchors: #far::anchor(tips); instance-align: true }
  #far
  | ornament#farCrown { ornament: #farCrop }
  | placement#farRow { placement-phase-z: sample(0..360, draw) }

  /* ---- The leaves: every kind is laid, and each tree shows its own ---- */

  /* A lance leaf, three to a cluster. */
  path#lance {
    d: "M 0 0 C 6 -6 20 -7 30 0 C 20 7 6 6 0 0 Z"
    filled: true
    paint: { fill: "#2e4a2c"; fill-opacity: 0.94; stroke-width: 0 }
  }
  | radialRepeat#lanceCluster { repeat-count: 3; repeat-radius: 0; repeat-orientation: "radial" }
  | placement#lanceRow {}

  /* An aspen's coin on its stalk, four to a cluster. */
  path#coin {
    d: "M 0 0 L 6 0 C 6 -8 19 -9 19 0 C 19 9 6 8 6 0 Z"
    filled: true
    paint: { fill: "#2e4a2c"; fill-opacity: 0.94; stroke-width: 0 }
  }
  | radialRepeat#coinCluster { repeat-count: 4; repeat-radius: 0; repeat-orientation: "radial" }
  | placement#coinRow {}

  /* A maple's five lobes. */
  path#maple {
    d: "M 0 0 L 5 -2 L 6 -10 L 10 -6 L 15 -13 L 17 -5 L 25 -5 L 20 0 L 25 5 L 17 5 L 15 13 L 10 6 L 6 10 L 5 2 Z"
    filled: true
    paint: { fill: "#2e4a2c"; fill-opacity: 0.94; stroke-width: 0 }
  }
  | radialRepeat#mapleCluster { repeat-count: 3; repeat-radius: 0; repeat-orientation: "radial" }
  | placement#mapleRow {}

  /* An ash's compound leaf: pairs of leaflets along a stalk, and one at its end. */
  path#leaflets {
    d: "M 0 0 C 1 -5 5 -8 8 -8 C 7 -4 4 -1 0 0 Z M 0 0 C 1 5 5 8 8 8 C 7 4 4 1 0 0 Z"
    filled: true
    paint: { fill: "#2e4a2c"; fill-opacity: 0.94; stroke-width: 0 }
  }
  | linearRepeat#pinnae { linear-count: 5; linear-step: { x: 6 }; linear-align: "start" }
  | radialRepeat#ashCluster { repeat-count: 3; repeat-radius: 0; repeat-orientation: "radial" }
  | placement#ashRow {}

  /* Spring's blossom: five petals about a gold eye. */
  path#petal {
    d: "M 0 0 C 2 -4 8 -5 10 0 C 8 5 2 4 0 0 Z"
    filled: true
    paint: { fill: "#f2c3cf"; fill-opacity: 0.96; stroke-width: 0 }
  }
  | radialRepeat#blossom { repeat-count: 5; repeat-radius: 0; repeat-orientation: "radial" }
  | placement#blossomRow {}
  ring#eye { radius: 1.8; filled: true; paint: { fill: "#e3a73c"; fill-opacity: 1; stroke-width: 0 } }
  | placement#eyeRow {}

  /* A conifer's tuft of needles. */
  path#needles {
    d: "M 0 0 L 15 -6 M 0 0 L 18 -2 M 0 0 L 18 2 M 0 0 L 15 6 M 0 0 L 10 -10 M 0 0 L 10 10 M 4 0 L 16 -10 M 4 0 L 16 10"
    paint: { stroke: "#2a4a36"; stroke-width: 1.1 }
  }
  | radialRepeat#tuft { repeat-count: 3; repeat-radius: 0; repeat-orientation: "radial" }
  | placement#needleRow {}

  merge#leafKinds { items: #lanceRow, #coinRow, #mapleRow, #ashRow, #blossomRow, #eyeRow, #needleRow }
  | transform#leafSize { transform-scale: var(leaf-scale) }
  | anchorInstances#crop { anchors: #tree::anchor(tips), #tree::anchor(forks); instance-align: true }
  /* Snow lodged where the limbs part: one clump to a fork, each its own size. */
  ring#clump { radius: 4; filled: true; paint: { fill: "#f7f9fb"; fill-opacity: 0.95; stroke-width: 0 } }
  | placement#clumpRow {}
  merge#snowKinds { items: #clumpRow }
  | anchorInstances#lodged { anchors: #tree::anchor(forks); instance-align: true }
  #lodged[instances] { radius: sample(2.2..5, draw) }

  #crop[instances] {
    paint: {
      #lance[fill]: var(leaf-c)
      #coin[fill]: var(leaf-c)
      #maple[fill]: var(leaf-c)
      #leaflets[fill]: var(leaf-c)
      #petal[fill]: var(petal-c)
    }
  }

  /* ---- The near trees: one branch copied round the clearing, each copy its own tree ---- */
  branch#tree {
    radial-direction: "inward"
    inner-radius: var(opening)
    roots: 1
    levels: 6
    root-length: 170
    length-falloff: 0.7
    lower-branch-factor: 2
    upper-branch-factor: 3
    min-branch-angle: 130
    max-branch-angle: 230
    angular-variation: 14
    organic-growth: 0.3
    leader-taper: 0.72
    fork-taper: 0.55
    min-taper: 0.05
    taper-bands: 16
    avoid-crossings: true
    paint: {
      stroke: "#1d2a22"
      stroke-width: 22
      glow: { enabled: true; color: "#11161b"; inner: 0.2; outer: 0.4; bloom: 1 }
    }
  }
  #tree
  | ornament#crown { ornament: #crop }
  | ornament#snowed { ornament: #lodged }
  | radialRepeat#trees { repeat-count: var(tree-count); repeat-radius: 0; repeat-orientation: "radial" }
  | placement#treesRow { placement-phase-z: sample(0..360, draw) }

  /* Each tree's species: an oak fans and kinks, a conifer holds one leader to the sky with short whorled limbs, and
     a birch lifts a pale leader with long, light forks. */
  #trees[instances] {
    seed: sample(1..9999, draw)
    growth-mode: if var(species) == 1 then "fan" else "directed"
    levels: if var(species) == 2 then 8 else if var(species) == 3 then 7 else 6
    root-length: (if var(species) == 2 then 120 else if var(species) == 3 then 140 else 170) * (0.85 + 0.3 * var(h2))
    length-falloff: if var(species) == 2 then 0.8 else 0.7
    jagged-growth: if var(species) == 1 then 0.3 else 0
    organic-growth: if var(species) == 2 then 0.08 else if var(species) == 3 then 0.22 else 0.32
    leader-angle: if var(species) == 2 then 3 else 9
    leader-falloff: if var(species) == 2 then 0.86 else 0.78
    fork-angle: if var(species) == 2 then 78 else 30
    fork-angle-variation: if var(species) == 2 then 10 else 14
    fork-falloff: if var(species) == 2 then 0.3 else 0.62
    paint: {
      #tree[stroke]: if var(species) == 3 then "#ddd6c6" else if var(species) == 2 then "#251b17" else "#1d2420"
      #tree[stroke-width]: if var(species) == 1 then 24 else if var(species) == 2 then 16 else 12
    }
    #lanceRow[visible]: var(species) == 1 && var(leaf-kind) == 1 && var(season) <= 2
    #coinRow[visible]: (var(species) == 3 || (var(species) == 1 && var(leaf-kind) == 2)) && var(season) <= 2
    #mapleRow[visible]: var(species) == 1 && var(leaf-kind) == 3 && var(season) <= 2
    #ashRow[visible]: var(species) == 1 && var(leaf-kind) == 4 && var(season) <= 2
    #blossomRow[visible]: var(species) != 2 && var(season) == 4
    #eyeRow[visible]: var(species) != 2 && var(season) == 4
    #needleRow[visible]: var(species) == 2
    #clumpRow[visible]: var(snowing)
  }

  /* ---- A grove of fan palms: each trunk opens into a crown of fronds, and each frond into a fan of blades ---- */
  branch#palm {
    radial-direction: "inward"
    inner-radius: var(opening)
    roots: 1
    levels: 2
    root-length: 300
    organic-growth: 0.12
    angular-variation: 6
    leader-taper: 0.55
    fork-taper: 0.3
    min-taper: 0.1
    taper-bands: 14
    advanced-levels: true
    level-overrides: list( { enabled: true; lower-branch-factor: 9; upper-branch-factor: 12; min-branch-angle: 30; max-branch-angle: 330; angular-variation: 10 }, { enabled: true; stem-length: 70; organic-growth: 0.4; lower-branch-factor: 9; upper-branch-factor: 12; min-branch-angle: 125; max-branch-angle: 235; angular-variation: 4 }, { enabled: true; stem-length: 46; organic-growth: 0.15 } )
    paint: { stroke: "#1a2a1e"; stroke-width: 18 }
  }
  ring#coconut { radius: 7; filled: true; paint: { fill: "#3a2a17"; fill-opacity: 1; stroke-width: 0 } }
  | radialRepeat#nuts { repeat-count: 4; repeat-radius: 8; repeat-orientation: "radial" }
  | anchorInstances#bunch { anchors: #palm::anchor(forks):where(index == 0); instance-align: true }
  #palm
  | ornament#palmCrown { ornament: #bunch }
  | radialRepeat#palms { repeat-count: var(tree-count); repeat-radius: 0; repeat-orientation: "radial" }
  | placement#palmsRow { placement-phase-z: sample(0..360, draw) }
  #palms[instances] { seed: sample(1..9999, draw); root-length: 300 * (0.85 + 0.3 * var(h2)) }

  /* ---- What falls through the gap ---- */

  /* Summer's motes, lit where they cross the light. */
  ring#mote {
    radius: 1.6
    filled: true
    paint: {
      fill: "#fff3c2"
      fill-opacity: 0.85
      stroke-width: 0
      glow: { enabled: true; color: "#ffe9a0"; inner: 0.3; outer: 0.4; bloom: 1 }
    }
  }
  | scatter#motes {
    scatter-count: 80
    scatter-min-distance: 30
    scatter-radius: 300
    scatter-seed: sample(1..9999, draw)
  }
  | placement#motesRow {}

  /* Autumn's leaves, loose and turning. */
  #lance
  | scatter#falling {
    scatter-count: 30
    scatter-min-distance: 60
    scatter-radius: 340
    scatter-seed: sample(1..9999, draw)
  }
  | placement#fallingRow {}
  #falling[instances] { paint: { #lance[fill]: var(leaf-c) } }

  /* Spring's petals. */
  #petal
  | scatter#drift {
    scatter-count: 50
    scatter-min-distance: 34
    scatter-radius: 220
    scatter-seed: sample(1..9999, draw)
  }
  | placement#driftRow { placement-scale: 1.7 }
  #drift[instances] { paint: { #petal[fill]: var(petal-c) } }

  /* Snow, falling toward the eye: most flakes small and far, a few near and large and out of focus. */
  ring#flake { radius: 2; filled: true; paint: { fill: "#ffffff"; fill-opacity: 0.92; stroke-width: 0 } }
  | scatter#snow {
    scatter-count: 360
    scatter-min-distance: 14
    scatter-radius: 395
    scatter-seed: sample(1..9999, draw)
  }
  | placement#snowRow {}
  #snow[instances] { radius: 1.6 + 5 * pow(var(h), 3) }
  ring#nearFlake { radius: 10; filled: true; paint: { fill: "#ffffff"; fill-opacity: 0.42; stroke-width: 0 } }
  | scatter#nearSnow {
    scatter-count: 16
    scatter-min-distance: 60
    scatter-radius: 380
    scatter-seed: sample(1..9999, draw)
  }
  | placement#nearSnowRow {}
  #nearSnow[instances] { radius: sample(7..21, draw) }

  /* ---- The forest's edge closes the view ---- */
  ring#shade { radius: 380; paint: { stroke: "#0e1712"; stroke-width: 40; stroke-opacity: 0.25 } }
  | placement#shadeRow {}
  ring#edge { radius: 520; paint: { stroke: "#0e1712"; stroke-width: 260 } }
  | placement#edgeRow {}

  /* ---- The scene, laid once so the season can paint it ---- */
  merge#sceneParts {
    items: #floorRow, #skyRow, #hazeRow, #brightRow, #rayRow, #sunRow, #farRow, #motesRow, #treesRow, #palmsRow, #fallingRow, #driftRow, #snowRow, #nearSnowRow, #shadeRow, #edgeRow
  }
  | linearRepeat#scene { linear-count: 1 }
  | placement#sceneRow {}
  output#plate { items: #sceneRow }

  #scene[instances] {
    #treesRow[visible]: var(forest) != 5
    #palmsRow[visible]: var(forest) == 5
    #farRow[visible]: var(forest) != 5
    #motesRow[visible]: var(season) == 1
    #fallingRow[visible]: var(season) == 2 && !var(snowing)
    #driftRow[visible]: var(season) == 4
    #snowRow[visible]: var(snowing)
    #nearSnowRow[visible]: var(snowing)
    #rayRow[visible]: var(season) != 3
    #farLeafRow[visible]: var(season) != 3
    paint: {
      #sky[fill]: if var(forest) == 5 then "#bcd8d4" else list("#c9d6c2", "#dccdb6", "#71839a", "#cfdde6"):nth(var(season) - 1)
      #haze[fill]: list("#e7e6cc", "#eedcb8", "#8b9bae", "#e6eef1"):nth(var(season) - 1)
      #bright[fill]: list("#f8f0d0", "#fbe9c2", "#b3bfcc", "#f8f6ee"):nth(var(season) - 1)
      #sun[fill-opacity]: if var(season) == 3 then 0.55 else 1
      #far[stroke]: list("#8fa08f", "#a99a88", "#6d7a8a", "#9eb0ad"):nth(var(season) - 1)
      #farLeaf[fill]: list("#a3b39b", "#ccb18f", "#d9c9cf", "#d9c9cf"):nth(var(season) - 1)
      #floor[fill]: list("#0e1712", "#1a130e", "#121820", "#0e1712"):nth(var(season) - 1)
      #edge[stroke]: list("#0e1712", "#1a130e", "#121820", "#0e1712"):nth(var(season) - 1)
      #shade[stroke]: list("#0e1712", "#1a130e", "#121820", "#0e1712"):nth(var(season) - 1)
    }
  }
}
`;export{e as default};
