const e=`/* Solar system. An engraved orbital chart with shaded planets and a seeded star field. */
@plate {
  seed: 7319
  frame: { width: 855; height: 870; depth: 870 }
}

@structure {
  circulant#paper {
    radius: 620
    vertices: 4
    steps: list(1)
    phase: 45
    filled: true
    paint: { fill: "#17140f"; fill-opacity: 1; stroke-width: 0 }
  }
  | placement#background { placement-offset: { x: -2; y: 0.5 } }

  /* The dark field brightens gradually toward the Sun. */
  ring#skyCore { radius: 134; filled: true }
  | toRegion#skyArea {}
  | grow#skyGrow { paint: { stroke-width: 0; fill-opacity: 1 } }
  | linearRepeat#skyTones { linear-count: 24; linear-step: { x: 0; y: 0 } }
  | placement#skyRow { placement-offset: { x: -2; y: 0.5 } }
  #skyTones[instances] {
    grow-distance: 276 - 12 * index
    paint: { #skyGrow[fill]: mix("#151410", "#141a29", sin(pi * min(1, index / 21) / 2)) }
  }

  /* Orbital tracks and the graduated outer limb. */
  ring#orbit0 { radius: 76; paint: { stroke: "#37373c"; stroke-width: 0.7 } }
  | placement#orbit0Row { placement-offset: { x: -2; y: 0.5 } }
  ring#orbit1 { radius: 106; paint: { stroke: "#35363c"; stroke-width: 0.7 } }
  | placement#orbit1Row { placement-offset: { x: -2; y: 0.5 } }
  ring#orbit2 { radius: 140; paint: { stroke: "#756c57"; stroke-width: 0.8 } }
  | placement#orbit2Row { placement-offset: { x: -2; y: 0.5 } }
  ring#orbit3 { radius: 173.5; paint: { stroke: "#35363b"; stroke-width: 0.7 } }
  | placement#orbit3Row { placement-offset: { x: -2; y: 0.5 } }
  ring#orbit4 { radius: 235.5; paint: { stroke: "#273244"; stroke-width: 0.7 } }
  | placement#orbit4Row { placement-offset: { x: -2; y: 0.5 } }
  ring#orbit5 { radius: 288.5; paint: { stroke: "#273244"; stroke-width: 0.7 } }
  | placement#orbit5Row { placement-offset: { x: -2; y: 0.5 } }
  ring#orbit6 { radius: 338; paint: { stroke: "#263142"; stroke-width: 0.7 } }
  | placement#orbit6Row { placement-offset: { x: -2; y: 0.5 } }
  ring#orbit7 { radius: 378; paint: { stroke: "#263142"; stroke-width: 0.7 } }
  | placement#orbit7Row { placement-offset: { x: -2; y: 0.5 } }
  ring#orbit8 { radius: 390.5; paint: { stroke: "#463e2e"; stroke-width: 0.7 } }
  | placement#orbit8Row { placement-offset: { x: -2; y: 0.5 } }
  ring#orbit9 { radius: 410; paint: { stroke: "#87795a"; stroke-width: 0.85 } }
  | placement#orbit9Row { placement-offset: { x: -2; y: 0.5 } }
  spoke#tick { radius: 405.5; paint: { stroke: "#8b7c58"; stroke-width: 0.65 } }
  | radialRepeat#scale { repeat-count: 180; repeat-radius: 0; repeat-orientation: "radial" }
  | placement#scaleRow { placement-offset: { x: -2; y: 0.5 } }
  #scale[instances] { length: if index % 45 == 0 then 12 else if index % 5 == 0 then 8 else 5 }

  /* A sparse stellar field and a denser belt between Mars and Jupiter. */
  anchors#starsSeats {
    anchors-set: "stars"
    anchors-points: list({ x: -2 + r * cos(a); y: 0.5 + r * sin(a) } for row in 0..9 for col in 0..19 for k in list(row * 20 + col) for a in list(2 * pi * random(var(plate-seed), 1, k)) for r in list(379 * sqrt(random(var(plate-seed), 2, k))))
  }
  ring#starsDot { filled: true; paint: { stroke-width: 0; fill-opacity: 1 } }
  | anchorInstances#stars { anchors: #starsSeats::anchor(stars) }
  | placement#starsRow {}
  #stars[instances] {
    radius: 0.3 + 1.05 * pow(random(var(plate-seed), 7, index), 2)
    paint: {
      #starsDot[fill]: ramp(list("#303943", "#635947", "#9c8763", "#4d7692"), random(var(plate-seed), 9, index))
      #starsDot[fill-opacity]: 0.78
    }
  }
  anchors#beltSeats {
    anchors-set: "belt"
    anchors-points: list({ x: -2 + r * cos(a); y: 0.5 + r * sin(a) } for row in 0..11 for col in 0..23 for k in list(row * 24 + col) for a in list(2 * pi * random(var(plate-seed), 4, k)) for r in list(201 + 7 * (random(var(plate-seed), 5, k) - random(var(plate-seed), 6, k)) + 5 * sin(a * 7)))
  }
  ring#beltDot { filled: true; paint: { stroke-width: 0; fill-opacity: 1 } }
  | anchorInstances#belt { anchors: #beltSeats::anchor(belt) }
  | placement#beltRow {}
  #belt[instances] {
    radius: 0.28 + 0.6 * pow(random(var(plate-seed), 8, index), 2)
    paint: {
      #beltDot[fill]: ramp(list("#303943", "#635947", "#9c8763", "#4d7692"), random(var(plate-seed), 9, index))
      #beltDot[fill-opacity]: 0.58
    }
  }
  ring#sparkCenter0 { radius: 0.55; paint: { stroke: "#c2ad80"; stroke-width: 0.55 } }
  | placement#sparkCenter0Row { placement-offset: { x: -164; y: 337 } }
  spoke#sparkRay0 {
    radius: 4
    length: 3.55
    paint: { stroke: "#b29a6c"; stroke-width: 0.45; stroke-opacity: 0.66 }
  }
  | radialRepeat#spark0 { repeat-count: 4; repeat-radius: 0; repeat-orientation: "radial" }
  | placement#spark0Row { placement-offset: { x: -164; y: 337 } }
  ring#sparkCenter1 { radius: 0.55; paint: { stroke: "#c2ad80"; stroke-width: 0.55 } }
  | placement#sparkCenter1Row { placement-offset: { x: -185; y: 316 } }
  spoke#sparkRay1 {
    radius: 3.5
    length: 3.05
    paint: { stroke: "#b29a6c"; stroke-width: 0.45; stroke-opacity: 0.66 }
  }
  | radialRepeat#spark1 { repeat-count: 4; repeat-radius: 0; repeat-orientation: "radial" }
  | placement#spark1Row { placement-offset: { x: -185; y: 316 } }
  ring#sparkCenter2 { radius: 0.55; paint: { stroke: "#c2ad80"; stroke-width: 0.55 } }
  | placement#sparkCenter2Row { placement-offset: { x: 42; y: 301 } }
  spoke#sparkRay2 {
    radius: 3.6
    length: 3.15
    paint: { stroke: "#b29a6c"; stroke-width: 0.45; stroke-opacity: 0.66 }
  }
  | radialRepeat#spark2 { repeat-count: 4; repeat-radius: 0; repeat-orientation: "radial" }
  | placement#spark2Row { placement-offset: { x: 42; y: 301 } }
  ring#sparkCenter3 { radius: 0.55; paint: { stroke: "#c2ad80"; stroke-width: 0.55 } }
  | placement#sparkCenter3Row { placement-offset: { x: -356; y: 138 } }
  spoke#sparkRay3 {
    radius: 3.7
    length: 3.25
    paint: { stroke: "#b29a6c"; stroke-width: 0.45; stroke-opacity: 0.66 }
  }
  | radialRepeat#spark3 { repeat-count: 4; repeat-radius: 0; repeat-orientation: "radial" }
  | placement#spark3Row { placement-offset: { x: -356; y: 138 } }
  ring#sparkCenter4 { radius: 0.55; paint: { stroke: "#c2ad80"; stroke-width: 0.55 } }
  | placement#sparkCenter4Row { placement-offset: { x: -303; y: 29 } }
  spoke#sparkRay4 {
    radius: 4
    length: 3.55
    paint: { stroke: "#b29a6c"; stroke-width: 0.45; stroke-opacity: 0.66 }
  }
  | radialRepeat#spark4 { repeat-count: 4; repeat-radius: 0; repeat-orientation: "radial" }
  | placement#spark4Row { placement-offset: { x: -303; y: 29 } }
  ring#sparkCenter5 { radius: 0.55; paint: { stroke: "#c2ad80"; stroke-width: 0.55 } }
  | placement#sparkCenter5Row { placement-offset: { x: 187; y: 4 } }
  spoke#sparkRay5 {
    radius: 3.3
    length: 2.85
    paint: { stroke: "#b29a6c"; stroke-width: 0.45; stroke-opacity: 0.66 }
  }
  | radialRepeat#spark5 { repeat-count: 4; repeat-radius: 0; repeat-orientation: "radial" }
  | placement#spark5Row { placement-offset: { x: 187; y: 4 } }
  ring#sparkCenter6 { radius: 0.55; paint: { stroke: "#c2ad80"; stroke-width: 0.55 } }
  | placement#sparkCenter6Row { placement-offset: { x: -173; y: -195 } }
  spoke#sparkRay6 {
    radius: 3.4
    length: 2.95
    paint: { stroke: "#b29a6c"; stroke-width: 0.45; stroke-opacity: 0.66 }
  }
  | radialRepeat#spark6 { repeat-count: 4; repeat-radius: 0; repeat-orientation: "radial" }
  | placement#spark6Row { placement-offset: { x: -173; y: -195 } }
  ring#sparkCenter7 { radius: 0.55; paint: { stroke: "#c2ad80"; stroke-width: 0.55 } }
  | placement#sparkCenter7Row { placement-offset: { x: -124; y: -200 } }
  spoke#sparkRay7 {
    radius: 3.6
    length: 3.15
    paint: { stroke: "#b29a6c"; stroke-width: 0.45; stroke-opacity: 0.66 }
  }
  | radialRepeat#spark7 { repeat-count: 4; repeat-radius: 0; repeat-orientation: "radial" }
  | placement#spark7Row { placement-offset: { x: -124; y: -200 } }
  ring#sparkCenter8 { radius: 0.55; paint: { stroke: "#c2ad80"; stroke-width: 0.55 } }
  | placement#sparkCenter8Row { placement-offset: { x: 35; y: -346 } }
  spoke#sparkRay8 {
    radius: 4
    length: 3.55
    paint: { stroke: "#b29a6c"; stroke-width: 0.45; stroke-opacity: 0.66 }
  }
  | radialRepeat#spark8 { repeat-count: 4; repeat-radius: 0; repeat-orientation: "radial" }
  | placement#spark8Row { placement-offset: { x: 35; y: -346 } }

  /* Fading orbital traces beside the outer planets. */
  anchors#traceSeats {
    anchors-set: "traces"
    anchors-points: list({ x: -2 + pair[r] * cos(a); y: 0.5 + pair[r] * sin(a) } for pair in list({ r: 338; start: 66; step: -0.74 }, { r: 378; start: 219; step: -0.63 }, { r: 288.5; start: 322; step: -0.78 }) for dot in 1..16 for a in list((pair[start] + dot * pair[step]) * pi / 180))
  }
  ring#traceDot { filled: true; paint: { stroke-width: 0 } }
  | anchorInstances#traces { anchors: #traceSeats::anchor(traces) }
  | placement#tracesRow {}
  #traces[instances] {
    radius: 0.65 - 0.021 * (index % 16)
    paint: {
      #traceDot[fill]: list("#83bbc5", "#879cbc", "#9a8b66"):nth(floor(index / 16))
      #traceDot[fill-opacity]: 0.52 - 0.024 * (index % 16)
    }
  }

  /* The Sun and its engraved corona. */
  ring#sunHaloCore { radius: 29; filled: true }
  | toRegion#sunHaloArea {}
  | grow#sunHaloLight { paint: { fill: "#efa63e"; stroke-width: 0 } }
  | linearRepeat#sunHalo { linear-count: 32; linear-step: { x: 0; y: 0 } }
  | placement#sunHaloRow { placement-offset: { x: -2; y: 0.5 } }
  #sunHalo[instances] {
    grow-distance: 43 * (1 - index / 31)
    paint: { #sunHaloLight[fill-opacity]: 0.03 * pow(index / 31, 2) }
  }
  spoke#ray { paint: { stroke: "#b99a59"; stroke-width: 0.72; stroke-opacity: 0.88 } }
  | radialRepeat#corona { repeat-count: 120; repeat-radius: 0; repeat-orientation: "radial" }
  | placement#coronaRow { placement-offset: { x: -2; y: 0.5 } }
  #corona[instances] { radius: 37.5 + 14 * pow(random(var(plate-seed), 11, index), 1.7); inner-radius: 34.5 }
  ring#sunCore { radius: 0.04 * 30.8; filled: true }
  | toRegion#sunArea {}
  | grow#sunGrow { paint: { stroke-width: 0; fill-opacity: 1 } }
  | linearRepeat#sunLighting {
    linear-count: 34
    linear-align: "start"
    linear-step: { x: -0.24 * 30.8 / 33; y: 0.32 * 30.8 / 33 }
  }
  | placement#sunLightingRow { placement-offset: { x: -2; y: 0.5 } }
  #sunLighting[instances] {
    grow-distance: 0.96 * 30.8 * (1 - index / 33)
    paint: { #sunGrow[fill]: mix("#ed9f35", "#fff9d9", sin(pi * index / (33 * 2))) }
  }
  ring#sunBezel { radius: 32.5; paint: { stroke: "#b28c50"; stroke-width: 1 } }
  | placement#sunBezelRow { placement-offset: { x: -2; y: 0.5 } }

  /* Mercury. */
  ring#mercuryHaloCore { radius: 4; filled: true }
  | toRegion#mercuryHaloArea {}
  | grow#mercuryHaloLight { paint: { fill: "#c3b7a7"; stroke-width: 0 } }
  | linearRepeat#mercuryHalo { linear-count: 32; linear-step: { x: 0; y: 0 } }
  | placement#mercuryHaloRow { placement-offset: { x: 70.5; y: -23 } }
  #mercuryHalo[instances] {
    grow-distance: 21 * 0.55 * (1 - index / 31)
    paint: { #mercuryHaloLight[fill-opacity]: 0.041 * pow(index / 31, 2) }
  }
  ring#mercuryCore { radius: 0.04 * 4.5; filled: true }
  | toRegion#mercuryArea {}
  | grow#mercuryGrow { paint: { stroke-width: 0; fill-opacity: 1 } }
  | linearRepeat#mercuryLighting {
    linear-count: 21
    linear-align: "start"
    linear-step: { x: -0.24 * 4.5 / 20; y: 0.32 * 4.5 / 20 }
  }
  | placement#mercuryLightingRow { placement-offset: { x: 70.5; y: -23 } }
  #mercuryLighting[instances] {
    grow-distance: 0.96 * 4.5 * (1 - index / 20)
    paint: { #mercuryGrow[fill]: mix("#777473", "#eee5d7", sin(pi * index / (20 * 2))) }
  }
  ring#mercuryLimb { radius: 4.5; paint: { stroke: "#b1aba4"; stroke-width: 0.55 } }
  | placement#mercuryLimbRow { placement-offset: { x: 70.5; y: -23 } }

  /* Venus. */
  ring#venusHaloCore { radius: 7; filled: true }
  | toRegion#venusHaloArea {}
  | grow#venusHaloLight { paint: { fill: "#dcad72"; stroke-width: 0 } }
  | linearRepeat#venusHalo { linear-count: 32; linear-step: { x: 0; y: 0 } }
  | placement#venusHaloRow { placement-offset: { x: -47.5; y: -95.5 } }
  #venusHalo[instances] {
    grow-distance: 21 * 0.72 * (1 - index / 31)
    paint: { #venusHaloLight[fill-opacity]: 0.041 * pow(index / 31, 2) }
  }
  ring#venusCore { radius: 0.04 * 8; filled: true }
  | toRegion#venusArea {}
  | grow#venusGrow { paint: { stroke-width: 0; fill-opacity: 1 } }
  | linearRepeat#venusLighting { linear-count: 21; linear-align: "start"; linear-step: { x: -0.24 * 8 / 20; y: 0.32 * 8 / 20 } }
  | placement#venusLightingRow { placement-offset: { x: -47.5; y: -95.5 } }
  #venusLighting[instances] {
    grow-distance: 0.96 * 8 * (1 - index / 20)
    paint: { #venusGrow[fill]: mix("#96704a", "#fff0bd", sin(pi * index / (20 * 2))) }
  }
  ring#venusBand0 { radius: 6.445; filled: true; paint: { fill: "#e9d2a7"; fill-opacity: 0.53; stroke-width: 0 } }
  | placement#venusBand0Row { placement-offset: { x: -47.65; y: -91.26 }; placement-aspect-y: 0.064; placement-phase-z: -7 }
  ring#venusBand1 { radius: 7.318; filled: true; paint: { fill: "#ba9469"; fill-opacity: 0.53; stroke-width: 0 } }
  | placement#venusBand1Row { placement-offset: { x: -47.65; y: -93.34 }; placement-aspect-y: 0.064; placement-phase-z: -7 }
  ring#venusBand2 { radius: 7.576; filled: true; paint: { fill: "#e5c899"; fill-opacity: 0.53; stroke-width: 0 } }
  | placement#venusBand2Row { placement-offset: { x: -47.65; y: -94.86 }; placement-aspect-y: 0.064; placement-phase-z: -7 }
  ring#venusBand3 { radius: 7.489; filled: true; paint: { fill: "#aa8a64"; fill-opacity: 0.53; stroke-width: 0 } }
  | placement#venusBand3Row { placement-offset: { x: -47.65; y: -96.86 }; placement-aspect-y: 0.064; placement-phase-z: -7 }
  ring#venusBand4 { radius: 7.03; filled: true; paint: { fill: "#857458"; fill-opacity: 0.53; stroke-width: 0 } }
  | placement#venusBand4Row { placement-offset: { x: -47.65; y: -98.54 }; placement-aspect-y: 0.064; placement-phase-z: -7 }
  ring#venusBand5 { radius: 6.297; filled: true; paint: { fill: "#d2b68d"; fill-opacity: 0.53; stroke-width: 0 } }
  | placement#venusBand5Row { placement-offset: { x: -47.65; y: -99.98 }; placement-aspect-y: 0.064; placement-phase-z: -7 }
  ring#venusLimb { radius: 8; paint: { stroke: "#c9af82"; stroke-width: 0.55 } }
  | placement#venusLimbRow { placement-offset: { x: -47.5; y: -95.5 } }

  /* Earth. */
  ring#earthHaloCore { radius: 7.4; filled: true }
  | toRegion#earthHaloArea {}
  | grow#earthHaloLight { paint: { fill: "#4db7f3"; stroke-width: 0 } }
  | linearRepeat#earthHalo { linear-count: 32; linear-step: { x: 0; y: 0 } }
  | placement#earthHaloRow { placement-offset: { x: -87; y: 112.5 } }
  #earthHalo[instances] {
    grow-distance: 21 * 0.88 * (1 - index / 31)
    paint: { #earthHaloLight[fill-opacity]: 0.041 * pow(index / 31, 2) }
  }
  ring#earthCore { radius: 0.04 * 8.3; filled: true }
  | toRegion#earthArea {}
  | grow#earthGrow { paint: { stroke-width: 0; fill-opacity: 1 } }
  | linearRepeat#earthLighting {
    linear-count: 21
    linear-align: "start"
    linear-step: { x: -0.24 * 8.3 / 20; y: 0.32 * 8.3 / 20 }
  }
  | placement#earthLightingRow { placement-offset: { x: -87; y: 112.5 } }
  #earthLighting[instances] {
    grow-distance: 0.96 * 8.3 * (1 - index / 20)
    paint: { #earthGrow[fill]: mix("#155371", "#9de6fe", sin(pi * index / (20 * 2))) }
  }
  ring#earthLand0 { radius: 4.1; filled: true; paint: { fill: "#d0dcb0"; fill-opacity: 0.86; stroke-width: 0 } }
  | placement#earthLand0Row { placement-offset: { x: -89; y: 116.6 }; placement-aspect-y: 0.27; placement-phase-z: -13 }
  ring#earthLand1 { radius: 2.4; filled: true; paint: { fill: "#85b782"; fill-opacity: 0.86; stroke-width: 0 } }
  | placement#earthLand1Row { placement-offset: { x: -87.2; y: 114.9 }; placement-aspect-y: 0.48; placement-phase-z: -20 }
  ring#earthLand2 { radius: 2.7; filled: true; paint: { fill: "#9ac18a"; fill-opacity: 0.86; stroke-width: 0 } }
  | placement#earthLand2Row { placement-offset: { x: -84; y: 112.4 }; placement-aspect-y: 0.42; placement-phase-z: 39 }
  ring#earthLand3 { radius: 2.6; filled: true; paint: { fill: "#8ec27e"; fill-opacity: 0.86; stroke-width: 0 } }
  | placement#earthLand3Row { placement-offset: { x: -85; y: 110.2 }; placement-aspect-y: 0.42; placement-phase-z: 58 }
  ring#earthLand4 { radius: 1.2; filled: true; paint: { fill: "#d1d7a6"; fill-opacity: 0.86; stroke-width: 0 } }
  | placement#earthLand4Row { placement-offset: { x: -85.2; y: 108.2 }; placement-aspect-y: 0.47; placement-phase-z: 66 }
  ring#earthLand5 { radius: 3.8; filled: true; paint: { fill: "#a1d6e2"; fill-opacity: 0.86; stroke-width: 0 } }
  | placement#earthLand5Row { placement-offset: { x: -90.1; y: 111.5 }; placement-aspect-y: 0.16; placement-phase-z: -17 }
  ring#earthLimb { radius: 8.3; paint: { stroke: "#589bb6"; stroke-width: 0.55 } }
  | placement#earthLimbRow { placement-offset: { x: -87; y: 112.5 } }

  /* Mars. */
  ring#marsHaloCore { radius: 5.5; filled: true }
  | toRegion#marsHaloArea {}
  | grow#marsHaloLight { paint: { fill: "#ef704b"; stroke-width: 0 } }
  | linearRepeat#marsHalo { linear-count: 32; linear-step: { x: 0; y: 0 } }
  | placement#marsHaloRow { placement-offset: { x: 139.5; y: 101 } }
  #marsHalo[instances] {
    grow-distance: 21 * 0.65 * (1 - index / 31)
    paint: { #marsHaloLight[fill-opacity]: 0.041 * pow(index / 31, 2) }
  }
  ring#marsCore { radius: 0.04 * 6.2; filled: true }
  | toRegion#marsArea {}
  | grow#marsGrow { paint: { stroke-width: 0; fill-opacity: 1 } }
  | linearRepeat#marsLighting {
    linear-count: 21
    linear-align: "start"
    linear-step: { x: -0.24 * 6.2 / 20; y: 0.32 * 6.2 / 20 }
  }
  | placement#marsLightingRow { placement-offset: { x: 139.5; y: 101 } }
  #marsLighting[instances] {
    grow-distance: 0.96 * 6.2 * (1 - index / 20)
    paint: { #marsGrow[fill]: mix("#7b3b2a", "#ffd5b5", sin(pi * index / (20 * 2))) }
  }
  ring#marsLimb { radius: 6.2; paint: { stroke: "#bc866e"; stroke-width: 0.55 } }
  | placement#marsLimbRow { placement-offset: { x: 139.5; y: 101 } }

  /* Jupiter. */
  ring#jupiterHaloCore { radius: 19; filled: true }
  | toRegion#jupiterHaloArea {}
  | grow#jupiterHaloLight { paint: { fill: "#edbc87"; stroke-width: 0 } }
  | linearRepeat#jupiterHalo { linear-count: 32; linear-step: { x: 0; y: 0 } }
  | placement#jupiterHaloRow { placement-offset: { x: -225; y: 75.5 } }
  #jupiterHalo[instances] {
    grow-distance: 21 * 1.28 * (1 - index / 31)
    paint: { #jupiterHaloLight[fill-opacity]: 0.041 * pow(index / 31, 2) }
  }
  ring#jupiterCore { radius: 0.04 * 20.4; filled: true }
  | toRegion#jupiterArea {}
  | grow#jupiterGrow { paint: { stroke-width: 0; fill-opacity: 1 } }
  | linearRepeat#jupiterLighting {
    linear-count: 21
    linear-align: "start"
    linear-step: { x: -0.24 * 20.4 / 20; y: 0.32 * 20.4 / 20 }
  }
  | placement#jupiterLightingRow { placement-offset: { x: -225; y: 75.5 } }
  #jupiterLighting[instances] {
    grow-distance: 0.96 * 20.4 * (1 - index / 20)
    paint: { #jupiterGrow[fill]: mix("#695445", "#fff0cb", sin(pi * index / (20 * 2))) }
  }
  ring#jupiterBand0 { radius: 14.21; filled: true; paint: { fill: "#f4d4ae"; fill-opacity: 0.53; stroke-width: 0 } }
  | placement#jupiterBand0Row { placement-offset: { x: -225.15; y: 89.372 }; placement-aspect-y: 0.057; placement-phase-z: 4 }
  ring#jupiterBand1 { radius: 17.001; filled: true; paint: { fill: "#a77857"; fill-opacity: 0.53; stroke-width: 0 } }
  | placement#jupiterBand1Row { placement-offset: { x: -225.15; y: 85.292 }; placement-aspect-y: 0.057; placement-phase-z: 4 }
  ring#jupiterBand2 { radius: 18.361; filled: true; paint: { fill: "#f0c8a0"; fill-opacity: 0.53; stroke-width: 0 } }
  | placement#jupiterBand2Row { placement-offset: { x: -225.15; y: 82.028 }; placement-aspect-y: 0.057; placement-phase-z: 4 }
  ring#jupiterBand3 { radius: 19.24; filled: true; paint: { fill: "#b98b6b"; fill-opacity: 0.53; stroke-width: 0 } }
  | placement#jupiterBand3Row { placement-offset: { x: -225.15; y: 77.948 }; placement-aspect-y: 0.057; placement-phase-z: 4 }
  ring#jupiterBand4 { radius: 19.332; filled: true; paint: { fill: "#e5b489"; fill-opacity: 0.53; stroke-width: 0 } }
  | placement#jupiterBand4Row { placement-offset: { x: -225.15; y: 74.072 }; placement-aspect-y: 0.057; placement-phase-z: 4 }
  ring#jupiterBand5 { radius: 18.86; filled: true; paint: { fill: "#ad7757"; fill-opacity: 0.53; stroke-width: 0 } }
  | placement#jupiterBand5Row { placement-offset: { x: -225.15; y: 70.808 }; placement-aspect-y: 0.057; placement-phase-z: 4 }
  ring#jupiterBand6 { radius: 17.845; filled: true; paint: { fill: "#6f574b"; fill-opacity: 0.53; stroke-width: 0 } }
  | placement#jupiterBand6Row { placement-offset: { x: -225.15; y: 67.544 }; placement-aspect-y: 0.057; placement-phase-z: 4 }
  ring#jupiterBand7 { radius: 15.05; filled: true; paint: { fill: "#cbaa88"; fill-opacity: 0.53; stroke-width: 0 } }
  | placement#jupiterBand7Row { placement-offset: { x: -225.15; y: 62.648 }; placement-aspect-y: 0.057; placement-phase-z: 4 }
  ring#jupiterBand8 { radius: 11.882; filled: true; paint: { fill: "#796254"; fill-opacity: 0.53; stroke-width: 0 } }
  | placement#jupiterBand8Row { placement-offset: { x: -225.15; y: 59.384 }; placement-aspect-y: 0.057; placement-phase-z: 4 }
  /* The Great Red Spot sits in Jupiter's southern cloud belt. */
  ring#jupiterSpotRim { radius: 5.3; filled: true; paint: { fill: "#d6a17b"; fill-opacity: 0.95; stroke-width: 0 } }
  | placement#jupiterSpotRimRow { placement-offset: { x: -219.5; y: 68.3 }; placement-aspect-y: 0.48; placement-phase-z: 4 }
  ring#jupiterSpot {
    radius: 4.35
    filled: true
    paint: { fill: "#a84a32"; fill-opacity: 1; stroke: "#cf7651"; stroke-width: 0.65 }
  }
  | placement#jupiterSpotRow { placement-offset: { x: -219.4; y: 68.3 }; placement-aspect-y: 0.43; placement-phase-z: 4 }
  ring#jupiterSpotEye { radius: 2.35; filled: true; paint: { fill: "#d88159"; fill-opacity: 0.83; stroke-width: 0 } }
  | placement#jupiterSpotEyeRow { placement-offset: { x: -219.85; y: 68.6 }; placement-aspect-y: 0.46; placement-phase-z: 4 }
  ring#jupiterLimb { radius: 20.4; paint: { stroke: "#b3a087"; stroke-width: 0.55 } }
  | placement#jupiterLimbRow { placement-offset: { x: -225; y: 75.5 } }

  /* Saturn. */
  ring#saturnHaloCore { radius: 14; filled: true }
  | toRegion#saturnHaloArea {}
  | grow#saturnHaloLight { paint: { fill: "#dcca95"; stroke-width: 0 } }
  | linearRepeat#saturnHalo { linear-count: 32; linear-step: { x: 0; y: 0 } }
  | placement#saturnHaloRow { placement-offset: { x: 225; y: -177.5 } }
  #saturnHalo[instances] {
    grow-distance: 21 * 1.17 * (1 - index / 31)
    paint: { #saturnHaloLight[fill-opacity]: 0.041 * pow(index / 31, 2) }
  }
  ring#saturnRingBack0 { radius: 32.5; paint: { stroke: "#968163"; stroke-width: 1 } }
  | placement#saturnRingBack0Row { placement-offset: { x: 225; y: -177.5 }; placement-aspect-y: 0.29; placement-phase-z: 26 }
  ring#saturnRingBack1 { radius: 31.3; paint: { stroke: "#c2ad84"; stroke-width: 1.2 } }
  | placement#saturnRingBack1Row { placement-offset: { x: 225; y: -177.5 }; placement-aspect-y: 0.29; placement-phase-z: 26 }
  ring#saturnRingBack2 { radius: 30; paint: { stroke: "#a59573"; stroke-width: 1.3 } }
  | placement#saturnRingBack2Row { placement-offset: { x: 225; y: -177.5 }; placement-aspect-y: 0.29; placement-phase-z: 26 }
  ring#saturnRingBack3 { radius: 28.4; paint: { stroke: "#d7c39a"; stroke-width: 0.85 } }
  | placement#saturnRingBack3Row { placement-offset: { x: 225; y: -177.5 }; placement-aspect-y: 0.29; placement-phase-z: 26 }
  ring#saturnRingBack4 { radius: 27.1; paint: { stroke: "#83775f"; stroke-width: 0.85 } }
  | placement#saturnRingBack4Row { placement-offset: { x: 225; y: -177.5 }; placement-aspect-y: 0.29; placement-phase-z: 26 }
  ring#saturnCore { radius: 0.04 * 15.4; filled: true }
  | toRegion#saturnArea {}
  | grow#saturnGrow { paint: { stroke-width: 0; fill-opacity: 1 } }
  | linearRepeat#saturnLighting {
    linear-count: 21
    linear-align: "start"
    linear-step: { x: -0.24 * 15.4 / 20; y: 0.32 * 15.4 / 20 }
  }
  | placement#saturnLightingRow { placement-offset: { x: 225; y: -177.5 } }
  #saturnLighting[instances] {
    grow-distance: 0.96 * 15.4 * (1 - index / 20)
    paint: { #saturnGrow[fill]: mix("#817052", "#fff0be", sin(pi * index / (20 * 2))) }
  }
  ring#saturnBand0 { radius: 12.406; filled: true; paint: { fill: "#e9d2a7"; fill-opacity: 0.53; stroke-width: 0 } }
  | placement#saturnBand0Row { placement-offset: { x: 224.85; y: -169.338 }; placement-aspect-y: 0.064; placement-phase-z: -7 }
  ring#saturnBand1 { radius: 14.087; filled: true; paint: { fill: "#ba9469"; fill-opacity: 0.53; stroke-width: 0 } }
  | placement#saturnBand1Row { placement-offset: { x: 224.85; y: -173.342 }; placement-aspect-y: 0.064; placement-phase-z: -7 }
  ring#saturnBand2 { radius: 14.583; filled: true; paint: { fill: "#e5c899"; fill-opacity: 0.53; stroke-width: 0 } }
  | placement#saturnBand2Row { placement-offset: { x: 224.85; y: -176.268 }; placement-aspect-y: 0.064; placement-phase-z: -7 }
  ring#saturnBand3 { radius: 14.417; filled: true; paint: { fill: "#aa8a64"; fill-opacity: 0.53; stroke-width: 0 } }
  | placement#saturnBand3Row { placement-offset: { x: 224.85; y: -180.118 }; placement-aspect-y: 0.064; placement-phase-z: -7 }
  ring#saturnBand4 { radius: 13.533; filled: true; paint: { fill: "#857458"; fill-opacity: 0.53; stroke-width: 0 } }
  | placement#saturnBand4Row { placement-offset: { x: 224.85; y: -183.352 }; placement-aspect-y: 0.064; placement-phase-z: -7 }
  ring#saturnBand5 { radius: 12.121; filled: true; paint: { fill: "#d2b68d"; fill-opacity: 0.53; stroke-width: 0 } }
  | placement#saturnBand5Row { placement-offset: { x: 224.85; y: -186.124 }; placement-aspect-y: 0.064; placement-phase-z: -7 }
  ring#saturnLimb { radius: 15.4; paint: { stroke: "#bfaf87"; stroke-width: 0.55 } }
  | placement#saturnLimbRow { placement-offset: { x: 225; y: -177.5 } }
  arc#saturnRingFront0 { radius: 32.5; sweep: 180; paint: { stroke: "#968163"; stroke-width: 1 } }
  | placement#saturnRingFront0Row { placement-offset: { x: 225; y: -177.5 }; placement-aspect-y: 0.29; placement-phase-z: 206 }
  arc#saturnRingFront1 { radius: 31.3; sweep: 180; paint: { stroke: "#c2ad84"; stroke-width: 1.2 } }
  | placement#saturnRingFront1Row { placement-offset: { x: 225; y: -177.5 }; placement-aspect-y: 0.29; placement-phase-z: 206 }
  arc#saturnRingFront2 { radius: 30; sweep: 180; paint: { stroke: "#a59573"; stroke-width: 1.3 } }
  | placement#saturnRingFront2Row { placement-offset: { x: 225; y: -177.5 }; placement-aspect-y: 0.29; placement-phase-z: 206 }
  arc#saturnRingFront3 { radius: 28.4; sweep: 180; paint: { stroke: "#d7c39a"; stroke-width: 0.85 } }
  | placement#saturnRingFront3Row { placement-offset: { x: 225; y: -177.5 }; placement-aspect-y: 0.29; placement-phase-z: 206 }
  arc#saturnRingFront4 { radius: 27.1; sweep: 180; paint: { stroke: "#83775f"; stroke-width: 0.85 } }
  | placement#saturnRingFront4Row { placement-offset: { x: 225; y: -177.5 }; placement-aspect-y: 0.29; placement-phase-z: 206 }

  /* Uranus. */
  ring#uranusHaloCore { radius: 10.4; filled: true }
  | toRegion#uranusHaloArea {}
  | grow#uranusHaloLight { paint: { fill: "#66c4d1"; stroke-width: 0 } }
  | linearRepeat#uranusHalo { linear-count: 32; linear-step: { x: 0; y: 0 } }
  | placement#uranusHaloRow { placement-offset: { x: 130.5; y: 311.5 } }
  #uranusHalo[instances] {
    grow-distance: 21 * 0.91 * (1 - index / 31)
    paint: { #uranusHaloLight[fill-opacity]: 0.041 * pow(index / 31, 2) }
  }
  ring#uranusCore { radius: 0.04 * 11.5; filled: true }
  | toRegion#uranusArea {}
  | grow#uranusGrow { paint: { stroke-width: 0; fill-opacity: 1 } }
  | linearRepeat#uranusLighting {
    linear-count: 21
    linear-align: "start"
    linear-step: { x: -0.24 * 11.5 / 20; y: 0.32 * 11.5 / 20 }
  }
  | placement#uranusLightingRow { placement-offset: { x: 130.5; y: 311.5 } }
  #uranusLighting[instances] {
    grow-distance: 0.96 * 11.5 * (1 - index / 20)
    paint: { #uranusGrow[fill]: mix("#235062", "#bcfcff", sin(pi * index / (20 * 2))) }
  }
  ring#uranusLimb { radius: 11.5; paint: { stroke: "#6ea4af"; stroke-width: 0.55 } }
  | placement#uranusLimbRow { placement-offset: { x: 130.5; y: 311.5 } }

  /* Neptune. */
  ring#neptuneHaloCore { radius: 9.8; filled: true }
  | toRegion#neptuneHaloArea {}
  | grow#neptuneHaloLight { paint: { fill: "#6893f4"; stroke-width: 0 } }
  | linearRepeat#neptuneHalo { linear-count: 32; linear-step: { x: 0; y: 0 } }
  | placement#neptuneHaloRow { placement-offset: { x: -297; y: -236 } }
  #neptuneHalo[instances] {
    grow-distance: 21 * 0.9 * (1 - index / 31)
    paint: { #neptuneHaloLight[fill-opacity]: 0.041 * pow(index / 31, 2) }
  }
  ring#neptuneCore { radius: 0.04 * 10.8; filled: true }
  | toRegion#neptuneArea {}
  | grow#neptuneGrow { paint: { stroke-width: 0; fill-opacity: 1 } }
  | linearRepeat#neptuneLighting {
    linear-count: 21
    linear-align: "start"
    linear-step: { x: -0.24 * 10.8 / 20; y: 0.32 * 10.8 / 20 }
  }
  | placement#neptuneLightingRow { placement-offset: { x: -297; y: -236 } }
  #neptuneLighting[instances] {
    grow-distance: 0.96 * 10.8 * (1 - index / 20)
    paint: { #neptuneGrow[fill]: mix("#202e67", "#92bbff", sin(pi * index / (20 * 2))) }
  }
  ring#neptuneLimb { radius: 10.8; paint: { stroke: "#5873b1"; stroke-width: 0.55 } }
  | placement#neptuneLimbRow { placement-offset: { x: -297; y: -236 } }

  output#plate {
    items: #background, #skyRow, #orbit0Row, #orbit1Row, #orbit2Row, #orbit3Row, #orbit4Row, #orbit5Row, #orbit6Row, #orbit7Row, #orbit8Row, #orbit9Row, #scaleRow, #starsRow, #beltRow, #sparkCenter0Row, #spark0Row, #sparkCenter1Row, #spark1Row, #sparkCenter2Row, #spark2Row, #sparkCenter3Row, #spark3Row, #sparkCenter4Row, #spark4Row, #sparkCenter5Row, #spark5Row, #sparkCenter6Row, #spark6Row, #sparkCenter7Row, #spark7Row, #sparkCenter8Row, #spark8Row, #tracesRow, #sunHaloRow, #coronaRow, #sunLightingRow, #sunBezelRow, #mercuryHaloRow, #mercuryLightingRow, #mercuryLimbRow, #venusHaloRow, #venusLightingRow, #venusBand0Row, #venusBand1Row, #venusBand2Row, #venusBand3Row, #venusBand4Row, #venusBand5Row, #venusLimbRow, #earthHaloRow, #earthLightingRow, #earthLand0Row, #earthLand1Row, #earthLand2Row, #earthLand3Row, #earthLand4Row, #earthLand5Row, #earthLimbRow, #marsHaloRow, #marsLightingRow, #marsLimbRow, #jupiterHaloRow, #jupiterLightingRow, #jupiterBand0Row, #jupiterBand1Row, #jupiterBand2Row, #jupiterBand3Row, #jupiterBand4Row, #jupiterBand5Row, #jupiterBand6Row, #jupiterBand7Row, #jupiterBand8Row, #jupiterSpotRimRow, #jupiterSpotRow, #jupiterSpotEyeRow, #jupiterLimbRow, #saturnHaloRow, #saturnRingBack0Row, #saturnRingBack1Row, #saturnRingBack2Row, #saturnRingBack3Row, #saturnRingBack4Row, #saturnLightingRow, #saturnBand0Row, #saturnBand1Row, #saturnBand2Row, #saturnBand3Row, #saturnBand4Row, #saturnBand5Row, #saturnLimbRow, #saturnRingFront0Row, #saturnRingFront1Row, #saturnRingFront2Row, #saturnRingFront3Row, #saturnRingFront4Row, #uranusHaloRow, #uranusLightingRow, #uranusLimbRow, #neptuneHaloRow, #neptuneLightingRow, #neptuneLimbRow
  }
}
`;export{e as default};
