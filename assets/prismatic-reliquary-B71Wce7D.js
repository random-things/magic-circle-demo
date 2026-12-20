const e=`@plate {
  seed: 1407
  frame: { width: 1000; height: 1000; depth: 1000 }
  palette: { ink: "#fff5df"; glow: "#8ed8e5"; accent: "#d9a85e"; dim: "#071020" }
}

@structure {
  spoke#pr-rose-outer-frame\\.ticks\\.motif {
    radius: #pr-rose-outer-frame\\.ring[radius]
    length: 12
    paint: { stroke-glow: { enabled: true; color: "#d9a85e"; inner: 0.22; outer: 0.72; bloom: 0.5 } }
  }
  | radialRepeat#pr-rose-outer-frame\\.ticks { repeat-count: 8; repeat-phase: 0; repeat-radius: 0; repeat-orientation: "radial" }
  ring#pr-rose-outer-frame\\.ring {
    radius: 466
    paint: {
      stroke-width: 1.65
      stroke: "#d9a85e"
      stroke-glow: { enabled: true; color: "#d9a85e"; inner: 0.22; outer: 0.72; bloom: 0.5 }
    }
  }
  | ornament#pr-rose-outer-frame\\.merge { ornament: #pr-rose-outer-frame\\.ticks }
  | outline#pr-rose-outer-frame\\.outline {
    outline-count: 2
    outline-gap: 4.95
    outline-radius: #pr-rose-outer-frame\\.ring[radius]
    outline-symmetry: 45
  }
  | placement#pr-rose-outer-frame { paint: { opacity: 0.96 }; name: "Rose window outer frame" }
  ring#pr-rose-inner-frame\\.content {
    radius: 449
    paint: {
      stroke-width: 0.72
      stroke: "#fff5df"
      stroke-glow: { enabled: true; color: "#8ed8e5"; inner: 0.18; outer: 0.55; bloom: 0.28 }
    }
  }
  | placement#pr-rose-inner-frame { paint: { opacity: 0.72 }; name: "Pearl inner frame" }
  runeRing#pr-window-inscription\\.content {
    radius: 422
    text: "VITRUM · LUNA · RELIQUIA · AETERNA · VITRUM · LUNA · RELIQUIA · AETERNA · "
    script: "latin"
    sectors: 56
    font-size: 10
    sector-shift: 18
    paint: {
      stroke: "#d9c9a8"
      fill-opacity: 0.78
      stroke-glow: { enabled: true; color: "#d9a85e"; inner: 0.18; outer: 0.46; bloom: 0.22 }
    }
  }
  | placement#pr-window-inscription { name: "Inscription in the stone frame" }
  arc#pr-eight-arches\\.content {
    radius: 398
    sweep: 31
    paint: {
      stroke: "#d9a85e"
      stroke-width: 1.25
      stroke-glow: { enabled: true; color: "#d9a85e"; inner: 0.22; outer: 0.68; bloom: 0.44 }
    }
  }
  | radialRepeat#pr-eight-arches\\.radialRepeat { repeat-count: 8; repeat-phase: 90; repeat-radius: 0; repeat-orientation: "radial" }
  | placement#pr-eight-arches { paint: { opacity: 0.82 }; name: "Eight cathedral arches" }
  parametric#pr-outer-rosette\\.content {
    curve: "petal"
    radius: 366
    coefficients: { petals: 8; inner-ratio: 0.84; d: 1 }
    paint: {
      stroke-width: 1.05
      stroke: "#fff5df"
      stroke-glow: { enabled: true; color: "#8ed8e5"; inner: 0.26; outer: 0.74; bloom: 0.42 }
    }
  }
  | placement#pr-outer-rosette { paint: { opacity: 0.78 }; name: "Leadwork rosette outline" }
  spoke#pr-outer-mullions\\.content {
    inner-radius: 150
    radius: 348
    paint: {
      stroke: "#d9a85e"
      stroke-width: 1.35
      stroke-glow: { enabled: true; color: "#d9a85e"; inner: 0.2; outer: 0.64; bloom: 0.4 }
    }
  }
  | radialRepeat#pr-outer-mullions\\.radialRepeat { repeat-count: 8; repeat-phase: 90; repeat-radius: 0; repeat-orientation: "radial" }
  | placement#pr-outer-mullions { paint: { opacity: 0.78 }; name: "Eight gold window mullions" }
  parametric#pr-glass-petals\\.content {
    curve: "petal"
    radius: 326
    coefficients: { petals: 8; inner-ratio: 0.3; d: 1 }
    filled: true
    paint: {
      stroke-width: 1.18
      stroke: "#43c7d4"
      gradient: { colors: list("#35c8d7", "#5369d1", "#a34db3", "#e29a3b", "#f4d27c"); space: "hsl"; repeat: 1 }
      fill: "#174c73"
      fill-opacity: 0.24
      stroke-glow: { enabled: true; color: "#35c8d7"; inner: 0.42; outer: 1.08; bloom: 0.92 }
    }
  }
  | placement#pr-glass-petals { paint: { opacity: 0.86; blend: "screen" }; name: "Eight panes of prismatic glass" }
  circulant#pr-outer-jewels\\.content {
    vertices: 4
    steps: list(1)
    radius: 7
    phase: -90
    filled: true
    paint: {
      stroke-width: 0.68
      stroke: "#d9a85e"
      fill-opacity: 0.82
      stroke-glow: { enabled: true; color: "#d9a85e"; inner: 0.28; outer: 0.82; bloom: 0.58 }
    }
  }
  | radialRepeat#pr-outer-jewels\\.radialRepeat { repeat-count: 8; repeat-phase: 90; repeat-radius: 306; repeat-orientation: "radial" }
  | placement#pr-outer-jewels { paint: { opacity: 0.9 }; name: "Eight amber lead joints" }
  arc#pr-inner-arches\\.content {
    radius: 236
    sweep: 29
    paint: {
      stroke: "#d9a85e"
      stroke-width: 1.05
      stroke-glow: { enabled: true; color: "#d9a85e"; inner: 0.22; outer: 0.72; bloom: 0.5 }
    }
  }
  | radialRepeat#pr-inner-arches\\.radialRepeat { repeat-count: 8; repeat-phase: 67.5; repeat-radius: 0; repeat-orientation: "radial" }
  | placement#pr-inner-arches { paint: { opacity: 0.76 }; name: "Inner rose arcade" }
  spoke#pr-inner-mullions\\.content {
    inner-radius: 55
    radius: 222
    paint: {
      stroke: "#fff5df"
      stroke-width: 0.92
      stroke-glow: { enabled: true; color: "#fff5df"; inner: 0.18; outer: 0.62; bloom: 0.38 }
    }
  }
  | radialRepeat#pr-inner-mullions\\.radialRepeat { repeat-count: 8; repeat-phase: 67.5; repeat-radius: 0; repeat-orientation: "radial" }
  | placement#pr-inner-mullions { paint: { opacity: 0.7 }; name: "Eight inner lead divisions" }
  parametric#pr-inner-glass\\.content {
    curve: "petal"
    radius: 204
    coefficients: { petals: 8; inner-ratio: 0.34; d: 1 }
    filled: true
    paint: {
      stroke-width: 1.08
      stroke: "#a34db3"
      gradient: { colors: list("#e29a3b", "#b84fa8", "#5369d1", "#35c8d7"); space: "hsl"; repeat: 1 }
      fill: "#4a246f"
      fill-opacity: 0.3
      stroke-glow: { enabled: true; color: "#b84fa8"; inner: 0.36; outer: 0.9; bloom: 0.72 }
    }
  }
  | placement#pr-inner-glass { paint: { opacity: 0.8; blend: "screen" }; name: "Inner violet glass rosette" }
  circulant#pr-inner-jewels\\.content {
    vertices: 4
    steps: list(1)
    radius: 6.5
    phase: -90
    filled: true
    paint: {
      stroke-width: 0.58
      stroke: "#35c8d7"
      fill: "#35c8d7"
      fill-opacity: 0.7
      stroke-glow: { enabled: true; color: "#35c8d7"; inner: 0.3; outer: 0.85; bloom: 0.62 }
    }
  }
  | radialRepeat#pr-inner-jewels\\.radialRepeat { repeat-count: 8; repeat-phase: 67.5; repeat-radius: 178; repeat-orientation: "radial" }
  | placement#pr-inner-jewels { paint: { opacity: 0.86 }; name: "Eight blue glass jewels" }
  spoke#pr-central-bezel\\.ticks\\.motif {
    radius: #pr-central-bezel\\.ring[radius]
    length: 9
    paint: { stroke-glow: { enabled: true; color: "#d9a85e"; inner: 0.3; outer: 0.9; bloom: 0.7 } }
  }
  | radialRepeat#pr-central-bezel\\.ticks { repeat-count: 8; repeat-phase: 0; repeat-radius: 0; repeat-orientation: "radial" }
  ring#pr-central-bezel\\.ring {
    radius: 144
    paint: {
      stroke-width: 1.28
      stroke: "#d9a85e"
      stroke-glow: { enabled: true; color: "#d9a85e"; inner: 0.3; outer: 0.9; bloom: 0.7 }
    }
  }
  | ornament#pr-central-bezel\\.merge { ornament: #pr-central-bezel\\.ticks }
  | outline#pr-central-bezel\\.outline {
    outline-count: 2
    outline-gap: 3.84
    outline-radius: #pr-central-bezel\\.ring[radius]
    outline-symmetry: 45
  }
  | placement#pr-central-bezel { name: "Reliquary central bezel" }
  sigil#pr-central-sun\\.content {
    figure: "sun"
    radius: 91
    paint: {
      stroke-width: 1.45
      stroke: "#fff5df"
      stroke-glow: { enabled: true; color: "#8ed8e5"; inner: 0.42; outer: 1.14; bloom: 1.08 }
    }
  }
  | placement#pr-central-sun { paint: { opacity: 0.94 }; name: "Moonlit central aperture" }
  circulant#pr-central-facets\\.content {
    vertices: 4
    steps: list(1)
    radius: 10
    phase: -90
    filled: true
    paint: {
      stroke-width: 0.62
      stroke: "#fff5df"
      fill: "#fff5df"
      fill-opacity: 0.22
      stroke-glow: { enabled: true; color: "#fff5df"; inner: 0.24; outer: 0.76; bloom: 0.7 }
    }
  }
  | radialRepeat#pr-central-facets\\.radialRepeat { repeat-count: 8; repeat-phase: 90; repeat-radius: 74; repeat-orientation: "radial" }
  | placement#pr-central-facets { paint: { opacity: 0.92 }; name: "Eight pearl facets" }
  sigil#pr-reliquary-crest\\.content {
    figure: "crest"
    radius: 45
    paint: {
      stroke-width: 1.18
      stroke: "#d9a85e"
      stroke-glow: { enabled: true; color: "#d9a85e"; inner: 0.35; outer: 0.94; bloom: 0.9 }
    }
  }
  | placement#pr-reliquary-crest { paint: { opacity: 0.96 }; name: "Reliquary crest" }
  ring#pr-heart-setting\\.content {
    radius: 17
    paint: {
      stroke-width: 1.05
      stroke: "#fff5df"
      stroke-glow: { enabled: true; color: "#fff5df"; inner: 0.24; outer: 0.72; bloom: 0.78 }
    }
  }
  | outline#pr-heart-setting\\.outline { outline-count: 2; outline-gap: 3.15; outline-radius: #pr-heart-setting\\.content[radius] }
  | placement#pr-heart-setting { name: "Heart setting" }
  ring#pr-core-point\\.content {
    radius: 2.4
    filled: true
    paint: {
      stroke-width: 0.4
      stroke: "#fff5df"
      fill-opacity: 1
      stroke-glow: { enabled: true; color: "#fff5df"; inner: 0.25; outer: 0.8; bloom: 1 }
    }
  }
  | radialRepeat#pr-core-point\\.radialRepeat { repeat-count: 1; repeat-radius: 4; repeat-orientation: "fixed" }
  | placement#pr-core-point { name: "Moonstone core" }
  output#out {
    items: #pr-rose-outer-frame, #pr-rose-inner-frame, #pr-window-inscription, #pr-eight-arches, #pr-outer-rosette, #pr-outer-mullions, #pr-glass-petals, #pr-outer-jewels, #pr-inner-arches, #pr-inner-mullions, #pr-inner-glass, #pr-inner-jewels, #pr-central-bezel, #pr-central-sun, #pr-central-facets, #pr-reliquary-crest, #pr-heart-setting, #pr-core-point
  }
}
`;export{e as default};
