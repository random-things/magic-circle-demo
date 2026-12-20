const e=`@plate {
  seed: 1
}

@structure {
  ring#hub { radius: 100 }
  | placement#hubRow {}
  ring#petal { radius: 100 }
  | radialRepeat#six { repeat-count: 9; repeat-radius: 100 }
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
