const n=`/* Persimmon Grove. A winter orchard still bearing fruit. */
@plate {
  seed: 5
  frame: { width: 840; height: 600; depth: 600 }
  palette: { ink: "#49343e"; glow: "#ffeca9"; accent: "#d85731"; dim: "#f4dbbf" }
}

@structure {
  circulant#paper {
    vertices: 4
    steps: list(1)
    radius: 730
    phase: 45
    filled: true
    paint: { fill: "#f4dbbf"; fill-opacity: 1; stroke-width: 0 }
  }
  | placement#sky {}
  ring#sun { radius: 77; filled: true; paint: { fill: "#efa56f"; fill-opacity: 1; stroke-width: 0 } }
  | placement#sunRow { placement-offset: { x: 238; y: 145 } }

  /* Three winter birds cross the open sky beyond the crown. */
  path#flight {
    d: "M -12 1 Q -7 4 -2 -1 Q 2 5 9 6 Q 3 3 -1 -4 Q -7 1 -12 1 Z M 16 12 Q 21 13 23 10 Q 26 15 31 15 Q 27 13 23 8 Q 20 11 16 12 Z M 35 -5 Q 39 -3 42 -6 Q 44 -2 49 -1 Q 46 -4 42 -8 Q 39 -5 35 -5 Z"
    filled: true
    paint: { fill: "#91746e"; fill-opacity: 1; stroke-width: 0 }
  }
  | placement#birds { placement-offset: { x: 96; y: 183 } }

  path#farHill {
    d: "M -430 -138 C -316 -133 -268 -79 -173 -91 S -49 -120 63 -78 S 166 -62 244 -80 S 339 -65 430 -47 L 430 -310 L -430 -310 Z"
    filled: true
    paint: { fill: "#d5aca5"; fill-opacity: 1; stroke-width: 0 }
  }
  | placement#ridge {}
  path#nearHill {
    d: "M -430 -107 C -284 -75 -225 -90 -109 -111 S 79 -147 181 -122 S 339 -94 430 -103 L 430 -310 L -430 -310 Z"
    filled: true
    paint: { fill: "#ad858a"; fill-opacity: 1; stroke-width: 0 }
  }
  | placement#bank {}
  path#earth {
    d: "M -430 -185 C -256 -144 -160 -183 -22 -195 S 214 -174 430 -146 L 430 -310 L -430 -310 Z"
    filled: true
    paint: { fill: "#604653"; fill-opacity: 1; stroke-width: 0 }
  }
  | placement#field {}

  /* A nearly straight trunk opens into three scaffold limbs. A second
   * three-way fan fills the crown before the short, narrow fruiting forks. */
  branch {
    roots: 1
    lower-branch-factor: 2
    upper-branch-factor: 2
    root-length: 87
    min-branch-angle: 140
    max-branch-angle: 220
    organic-growth: 0.18
    organic-node-variation: 0.24
    stem-length-variation: 0.055
    angular-variation: 3
    leader-taper: 0.73
    fork-taper: 0.60
    min-taper: 0.065
    taper-bands: 16
    advanced-levels: true
    level-overrides: list( { enabled: true; lower-branch-factor: 3; upper-branch-factor: 3; min-branch-angle: 108; max-branch-angle: 252; organic-growth: 0.035; angular-variation: 1 }, { enabled: true; stem-length: 100; min-branch-angle: 132; max-branch-angle: 228 }, { enabled: true; stem-length: 76; min-branch-angle: 127; max-branch-angle: 233; lower-branch-factor: 3; upper-branch-factor: 3 }, { enabled: true; stem-length: 56 }, { enabled: true; stem-length: 39 }, { enabled: true; stem-length: 26 } )
  }
  branch#wood { levels: 5; seed: 41; paint: { stroke: "#49343e"; stroke-width: 20 } }

  /* A short sliver follows the tangent halfway along each substantial stem. */
  anchors#bark {
    anchors-set: "light"
    anchors-points: list(along(s, 0.48 * length(s))[place] for s in #wood::stem:where(width >= 0.42))
  }
  path#woodGlint {
    d: "M 1 -14 Q 4 -8 3 1 Q 2 7 2 13 Q 0 7 1 1 Z M 2 16 L 2 20 L 1 17 Z"
    filled: true
    paint: { fill: "#d5a07a"; fill-opacity: 1; stroke-width: 0 }
  }
  | anchorInstances#grain { anchors: #bark::anchor(light); instance-align: true }

  | placement#barkLight {}

  path#fruit {
    d: "M 0 5 C 5 8 10 5 10 0 C 10 -5 5 -10 1 -11 C -4 -11 -10 -6 -10 0 C -10 5 -5 7 0 5 Z"
    filled: true
    paint: { fill: "#d85731"; fill-opacity: 1; stroke-width: 0 }
  }
  path#calyx {
    d: "M -5 5 Q -3 8 -1 7 L 0 12 L 2 12 L 1 7 Q 5 8 6 5 L 2 5 L 0 3 L -1 5 Z"
    filled: true
    paint: { fill: "#594438"; fill-opacity: 1; stroke-width: 0 }
  }
  path#glint {
    d: "M -7 1 Q -7 4 -4 4 Q -4 2 -7 0 Z"
    filled: true
    paint: { fill: "#ffc482"; fill-opacity: 1; stroke-width: 0 }
  }
  path#leaf {
    d: "M 0 0 C -10 4 -27 3 -39 13 C -32 -4 -13 -13 0 0 Z"
    filled: true
    paint: { fill: "#b37c46"; fill-opacity: 1; stroke-width: 0 }
  }
  | transform#leafSeat { transform-scale: 0.32; transform-offset: { y: 10 } }
  #fruit
  | ornament#capped { ornament: #calyx }
  | ornament#lit { ornament: #glint }
  | ornament#persimmon { ornament: #leafSeat }
  | transform#hanging { transform-scale: 0.56; transform-offset: { y: -6 } }
  | anchorInstances#crop { anchors: #wood::anchor(tips); instance-align: false }
  #wood
  | ornament#fruitingTree { ornament: #crop }
  | placement#tree { placement-offset: { x: -149; y: -202 } }

  /* Three independent plantings share the pruning pattern. At this
   * distance the fruit reads as spots of colour on the outer twigs. */
  branch#west { levels: 4; seed: 24; paint: { stroke: "#795c66"; stroke-width: 11 } }
  #hanging
  | anchorInstances#westCrop { anchors: #west::anchor(tips); instance-align: false }
  #west
  | ornament#westCrown { ornament: #westCrop }
  | placement#westTree { placement-scale: 0.23; placement-offset: { x: 154; y: -133 } }
  branch#middle { levels: 4; seed: 7; paint: { stroke: "#795c66"; stroke-width: 11 } }
  #hanging
  | anchorInstances#middleCrop { anchors: #middle::anchor(tips); instance-align: false }
  #middle
  | ornament#middleCrown { ornament: #middleCrop }
  | placement#middleTree { placement-scale: 0.19; placement-offset: { x: 244; y: -121 } }
  branch#east { levels: 4; seed: 38; paint: { stroke: "#795c66"; stroke-width: 11 } }
  #hanging
  | anchorInstances#eastCrop { anchors: #east::anchor(tips); instance-align: false }
  #east
  | ornament#eastCrown { ornament: #eastCrop }
  | placement#eastTree { placement-scale: 0.16; placement-offset: { x: 330; y: -112 } }

  ring#shadow { radius: 1; filled: true; paint: { fill: "#4d3945"; fill-opacity: 1; stroke-width: 0 } }
  | placement#foot { placement-aspect-x: 35; placement-aspect-y: 3; placement-offset: { x: -149; y: -202 } }

  /* Shallow plough lines turn around the rise in the left field. */
  path#furrow {
    d: "M -430 -213 C -256 -167 -160 -204 -22 -221 S 214 -199 430 -168"
    paint: { stroke: "#906c77"; stroke-width: 1.2 }
  }
  | linearRepeat#furrows { linear-count: 5; linear-step: { y: -18 } }
  | placement#tilth { placement-offset: { y: -36 } }
  output#plate {
    items: #sky, #sunRow, #birds, #ridge, #bank, #westTree, #middleTree, #eastTree, #field, #tilth, #foot, #tree, #barkLight
  }
}
`;export{n as default};
