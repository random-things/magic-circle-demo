const e=`/* Vesper Astrolabe. Six orbital rings woven into an engraved brass and enamel dial. */
@plate {
  seed: 1847
  frame: { width: 706; height: 706; depth: 706 }
  palette: { ink: "#e9c591"; glow: "#63c9b8"; accent: "#ffdf9c"; dim: "#111d23" }
}

@var orbit-count: 6

@var orbit-radius: 107

@var strand-radius: 99

@var rail-radius: 221

@structure {
  /* The concentric cuts form the brass bands of the limb. */
  ring#enamel {
    radius: 330
    filled: true
    paint: { fill: "#101c22"; fill-opacity: 1; stroke: "#e8bd7e"; stroke-width: 1.9 }
  }
  | placement#enamelRow {}
  ring#rim { radius: 326; paint: { stroke: "#ba8b55"; stroke-width: 0.85 } }
  | outline#grooves { outline-radius: #rim[radius]; outline-count: 4; outline-gap: 5 }
  | band#brass { band-pairs: "alternate"; paint: { fill: "#362d27"; fill-opacity: 1 } }
  | placement#brassRow {}
  ring#chapter { radius: 300; paint: { stroke: "#d4a66e"; stroke-width: 1 } }
  | placement#chapterRow {}
  ring#innerChapter { radius: 279; paint: { stroke: "#d4a66e"; stroke-width: 1 } }
  | placement#innerChapterRow {}

  /* One rule cuts three lengths into the graduated scale. */
  spoke#mark { radius: 321; paint: { stroke: "#a58561"; stroke-width: 0.85 } }
  | radialRepeat#graduations { repeat-count: 120; repeat-radius: 0; repeat-orientation: "radial" }
  | placement#scaleRow {}
  #graduations[instances] { length: if index % 10 == 0 then 18 else if index % 5 == 0 then 11 else 5 }

  runeRing#inscription {
    radius: 289
    font-size: 12
    phase: 146.25
    sectors: 48
    text: "VESPER ASTROLABE        LUX IN TENEBRIS         "
    paint: { stroke: "#f1c789" }
  }
  | placement#inscriptionRow {}
  circulant#stop {
    radius: 5
    inner-radius: 2
    vertices: 8
    steps: list(1)
    filled: true
    paint: { fill: "#e2ae71"; fill-opacity: 1; stroke-width: 0 }
  }
  | radialRepeat#bookends { repeat-radius: #inscription[radius]; repeat-count: 2; repeat-phase: 0 }
  | placement#stopRow {}

  /* A rolling gear engraves the guilloche. Its single curve weaves across itself. */
  parametric#guilloche {
    curve: "spirograph"
    radius: 274
    coefficients: { mode: "outside"; fixed-teeth: 29; rolling-teeth: 3; pen-offset: 0.66 }
    paint: { stroke: "#bd8a5b"; stroke-width: 1.25; stroke-opacity: 0.86 }
  }
  | weave#braid { weave-alternate: true; weave-gap: 2.8 }
  | placement#braidRow {}

  /* Clip three concentric outlines to one cartouche, then fold it about the dial. */
  ring#track { radius: 237; paint: { stroke: "#9d855f"; stroke-width: 0.75 } }
  | outline#trackLines { outline-radius: #track[radius]; outline-count: 3; outline-gap: 3 }
  | clip#trackSlice { clip-angle: 21; clip-phase: 90; clip-inner-radius: 228; clip-outer-radius: 240 }
  | fold#trackSectors { fold-sectors: 12 }
  | placement#trackRow {}

  /* Measure tangent seats on the gauge, then warp the engraved rail and its pearls together. */
  ring#rail { radius: var(rail-radius); paint: { stroke: "#37847f"; stroke-width: 0.85 } }
  ring#railGauge { radius: var(rail-radius) }
  anchors#pearlSeats {
    anchors-set: "pearls"
    anchors-points: list(along(#railGauge, length(#railGauge) * (6 * sextant + notch) / 36)[place] for sextant in 0..5 for notch in 0..5)
  }
  circulant#pearl {
    vertices: 4
    steps: list(1)
    filled: true
    paint: { fill: "#10272b"; fill-opacity: 1; stroke: "#6faba0"; stroke-width: 0.85 }
  }
  | anchorInstances#pearls { anchors: #pearlSeats::anchor(pearls); instance-align: true }
  #pearls[instances] { radius: if index % 3 == 0 then 4.4 else 2.25 }
  #rail
  | ornament#strungRail { ornament: #pearls }
  | harmonicWobble#railWave { wobble-lobes: var(orbit-count); wobble-amplitude: 0.019; wobble-octaves: 1; wobble-seed: 1847 }
  | placement#railRow {}

  /* The uncut orbits supply the exact faces. Weave only cuts the visible metal strands. */
  ring#orbit { radius: var(strand-radius); paint: { stroke: "#e4b57a"; stroke-width: 2.3 } }
  | radialRepeat#orbits { repeat-count: var(orbit-count); repeat-radius: var(orbit-radius) }
  | weave#wovenOrbits { weave-across: true; weave-alternate: true; weave-gap: 5.5 }
  | placement#orbitsRow {}

  #orbits::face:where(depth == 1)
  | toRegion#singleEnamel { paint: { fill: "#162c30"; fill-opacity: 1; stroke-width: 0 } }
  | placement#singleRow {}
  #orbits::face:where(depth == 2)
  | toRegion#doubleEnamel { paint: { fill: "#235054"; fill-opacity: 1; stroke-width: 0 } }
  | placement#doubleRow {}
  #orbits::face:where(depth >= 3)
  | toRegion#tripleEnamel { paint: { fill: "#816340"; fill-opacity: 1; stroke-width: 0 } }
  | placement#tripleRow {}

  /* Strike a marquise from two offset circles. Band the die to leave a hollow rim. */
  ring#punch { radius: 32 }
  | linearRepeat#punches { linear-count: 2; linear-step: { x: 48 } }
  #punches::face:where(depth == 2)
  | toRegion#marquise {}
  | outline#dieEdges { outline-count: 2; outline-radius: 21; outline-gap: 3; outline-inset: false }
  | band#chasedBrass { paint: { fill: "#b88d5c"; fill-opacity: 1 } }

  /* Aim each sight along its orbit's bearing, from the centroid of its unshared face. */
  anchors#sights {
    anchors-set: "seats"
    anchors-points: list({ x: area(f, "fill")[centroid][x]; y: area(f, "fill")[centroid][y]; bearing: s[theta] } for f in #orbits::face:where(depth == 1) for s in #orbits::anchor(seats) within plane if contains(f, { x: s[x]; y: s[y] }, "fill")[where] == "inside")
  }
  circulant#needle {
    radius: 13
    inner-radius: 2.3
    vertices: 4
    steps: list(1)
    filled: true
    paint: { stroke-width: 0; fill: "#e6c088"; fill-opacity: 1 }
  }
  #chasedBrass
  | ornament#sight { ornament: #needle }
  | anchorInstances#sightMounts { anchors: #sights::anchor(seats); instance-align: true }
  | placement#sightRow {}

  /* Every large double-covered face gets a small gold bezel and a turquoise stone. */
  anchors#bezels {
    anchors-set: "seats"
    anchors-points: list(area(f, "fill")[centroid] for f in #orbits::face:where(depth == 2) if area(f, "fill")[area] > 160)
  }
  circulant#bezel {
    radius: 8.25
    inner-radius: 4.6
    vertices: 8
    steps: list(1)
    filled: true
    paint: { fill: "#173336"; fill-opacity: 1; stroke: "#e3b67e"; stroke-width: 1 }
  }
  ring#stone { radius: 2.2; filled: true; paint: { fill: "#8fe4ce"; fill-opacity: 1; stroke-width: 0 } }

  #bezel
  | ornament#jewel { ornament: #stone }
  | anchorInstances#jewels { anchors: #bezels::anchor(seats) }
  | placement#jewelsRow {}

  /* A toothed pivot frames a small star. */
  ring#bearing { radius: 35; filled: true; paint: { stroke-width: 0; fill: "#101b21"; fill-opacity: 1 } }
  | placement#bearingRow {}
  gear#pivot {
    radius: 40
    teeth: 36
    tooth-style: "trapezoid"
    bore-ratio: 0.72
    filled: true
    paint: { stroke: "#e7ba7e"; stroke-width: 1; fill: "#5d4331"; fill-opacity: 1 }
  }
  | placement#pivotRow {}
  circulant#star {
    radius: 23
    inner-radius: 7
    vertices: 12
    steps: list(1)
    filled: true
    paint: { fill: "#ebbd7d"; fill-opacity: 1; stroke-width: 0 }
  }
  | placement#starRow {}
  ring#pin { radius: 4; filled: true; paint: { fill: "#fff0c1"; fill-opacity: 1; stroke-width: 0 } }
  | placement#pinRow {}

  output#plate {
    items: #enamelRow, #brassRow, #scaleRow, #chapterRow, #innerChapterRow, #inscriptionRow, #stopRow, #braidRow, #trackRow, #railRow, #singleRow, #doubleRow, #tripleRow, #orbitsRow, #sightRow, #jewelsRow, #bearingRow, #pivotRow, #starRow, #pinRow
  }
}

@paint {
  #graduations[instances]:nth(10n) { #mark[stroke]: "#f5ce91"; #mark[stroke-width]: 1.65 }
  #graduations[instances]:nth(10n+5) { #mark[stroke]: "#c6a178"; #mark[stroke-width]: 1.1 }
  #pearls[instances]:nth(3n) { #pearl[fill]: "#3c897e"; #pearl[stroke]: "#d6bf8a" }
  #orbits[instances]:nth(2n+1) { #orbit[stroke]: "#8fcebd" }
}
`;export{e as default};
