const e=`/*
 * A central circle with five around it at fifths, each through the centre,
 * and a filled dot at the area centroid of every face the six circles enclose (25).
 *
 *   pnpm --filter @magic-battler/core plate:render examples/seed-of-life-centroids.acta  (writes seed-of-life-centroids.svg beside it)
 */
@plate {
  seed: 1
}

@structure {
  ring#hub { radius: 100 }
  | placement#hubRow {}
  ring#petal { radius: 100 }
  | radialRepeat#six { repeat-count: 5; repeat-radius: 100 }
  | placement#sixRow {}
  merge#flower { items: #hubRow, #sixRow }
  | placement#flowerRow {}
  anchors#cells {
    anchors-set: "centroids"
    anchors-points: list(area(f, "fill")[centroid] for f in merge#flower::face)
  }
  ring#dot { radius: 6; filled: true; paint: { fill-opacity: 1 } }
  | anchorInstances#dots { anchors: #cells::anchor(centroids) }
  | placement#dotsRow {}
  output#plate { items: #flowerRow, #dotsRow }
}
`;export{e as default};
