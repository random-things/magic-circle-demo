const n=`/*
 * Floor planner · a blueprint sheet for a single-storey house, grown from the seed.
 *
 * The house is two blocks. The public block holds the living room at the front and the
 * kitchen and dining room behind it, open to each other. The private block is a hallway with
 * a band of rooms either side: bedrooms, bathrooms, a laundry, the entry hall; and, at the
 * hallway's end, perhaps a main bedroom with its own ensuite and walk-in wardrobe. Every
 * private room has one door, onto the hallway; the front door opens into the entry hall or the
 * hallway's end, never into a room, and the kitchen has a back door to the garden.
 *
 * The seed decides the blocks' sizes and how they step against each other, how deep each band
 * is, how many rooms each holds and in what order, whether there is a main suite, where the
 * front door is, which corners are chamfered or carry a round turret, the bay or apse the living
 * room opens into, and which way round the whole plan is drawn. Each piece of furniture is
 * placed against the first wall where it fits clear of every door's swing, every opening's way
 * through and every chamfer, or left out where none does. Distances are in metres on a 0.3 m
 * grid, drawn at the scale that fits the sheet.
 *
 * A variable is worked out again wherever it is read, so each list is read once, at the head of
 * the expression that needs it; what many figures read is kept in an anchors node, worked out once.
 *
 *   pnpm --filter @magic-battler/core plate:render examples/floor-planner.acta
 */
@plate {
  seed: 14
  frame: { width: 1200; height: 880; depth: 400 }
}

@var wall-t: 0.3

@var inner-t: 0.12

/* ── The blocks, drawn first with the public block's front left corner at the origin ── */

/* The public block's width and depth; the private block's length and depth. */
@var pw: 5.7 + 0.3 * list(k for k in 0..8):nth(floor(random(var(plate-seed), 1) * 9))

@var pd: 8.4 + 0.3 * list(k for k in 0..6):nth(floor(random(var(plate-seed), 2) * 7))

@var qw: 8.4 + 0.3 * list(k for k in 0..13):nth(floor(random(var(plate-seed), 3) * 14))

@var qd: 7.5 + 0.3 * list(k for k in 0..8):nth(floor(random(var(plate-seed), 4) * 9))

/* The private block steps against the public one: flush at the front or back, or standing proud
   of either by 0.9 m. Its hallway, 1.2 m wide, leaves 3 m or more of rooms either side and meets
   the public block 0.9 m or more clear of its corners; where the step leaves no such place, the
   blocks are flush at the front. \`yo\` is the private block's front, \`yc\` the hallway's. */
@var corr: list({ yo: yo; yc: yo + lo + 0.3 * list(k for k in 0..floor((hi - lo) / 0.3)):nth(floor(random(var(plate-seed), 6) * (floor((hi - lo) / 0.3) + 1))) } for yt in list(list(0, var(pd) - var(qd), -0.9, var(pd) - var(qd) + 0.9):nth(list(k for k in 0..3):nth(floor(random(var(plate-seed), 5) * 4)))) for ok in list(max(3, 0.9 - yt) <= min(var(qd) - 4.2, var(pd) - 2.1 - yt)) for yo in list(if ok then yt else 0) for lo in list(max(3, 0.9 - yo)) for hi in list(min(var(qd) - 4.2, var(pd) - 2.1 - yo))):nth(0)

@var yo: var(corr)[yo]

@var yc: var(corr)[yc]

/* Where the living room ends and the kitchen and dining room begin; the kitchen's width. */
@var ys: max(4.2, min(var(pd) - 3.6, var(yc) + 0.6))

@var kx: 2.7 + 0.3 * list(k for k in 0..floor((var(pw) - 5.4) / 0.3)):nth(floor(random(var(plate-seed), 7) * (floor((var(pw) - 5.4) / 0.3) + 1)))

/* The main suite's width at the hallway's end, or 0; the bands' length; whether there is an entry hall. */
@var me: if var(qw) - 5.4 >= 4.5 && random(var(plate-seed), 8) < 0.55 then min(4.5 + 0.3 * list(k for k in 0..3):nth(floor(random(var(plate-seed), 9) * 4)), var(qw) - 5.4) else 0

@var lb: var(qw) - var(me)

@var foyer: if var(me) > 0 || random(var(plate-seed), 10) < 0.6 then 1 else 0

/* ── The bands of rooms either side of the hallway ─────────────────────────────── */

/* Each band (0 in front of the hallway, 1 behind it) starts by the public block with its special
   room, the entry hall in front and a laundry behind where the band is long enough; then a
   bedroom, a bathroom (always behind, in front too in a long band with no main suite), and the
   rest of the bedrooms, one to every 3.6 m or so and none narrower than 3 m. */
@var bands: list({ b: b; sp: sp; sw: sw; ba: ba; k: k; bw: floor(ln / k / 0.3) * 0.3; ln: ln } for b in 0..1 for sp in list(if b == 0 then (if var(foyer) == 1 then 10 else 0) else (if var(lb) - 1.8 >= 5.4 then 6 else 0)) for sw in list(if sp == 10 then 2.4 else (if sp == 6 then 1.8 else 0)) for ba in list(if b == 1 || (var(me) == 0 && var(lb) - sw >= 8.4) then 1 else 0) for ln in list(var(lb) - sw - 2.4 * ba) for k1 in list(max(1, min(3, round(ln / 3.6)))) for k in list(if k1 > 1 && ln / k1 < 3 then k1 - 1 else k1))

/* The rooms of each band in order, with their widths: bedrooms share what the others leave. */
@var seq: list({ b: bd[b]; c: cd; w: if cd == 8 then (if o == bd[k] - 1 then bd[ln] - (bd[k] - 1) * bd[bw] else bd[bw]) else (if cd == 4 then 2.4 else bd[sw]) } for bd in var(bands) for hs in list(if bd[sp] > 0 then 1 else 0) for q in 0..hs + bd[ba] + bd[k] - 1 for jq in list(q - hs) for cd in list(if q < hs then bd[sp] else (if jq == 0 then 8 else (if bd[ba] == 1 && jq == 1 then 4 else 8))) for o in list(if jq == 0 then 0 else jq - bd[ba]))

@var slots: list({ b: s[b]; c: s[c]; x0: xa; x1: xa + s[w]; y0: if s[b] == 0 then var(yo) else var(yc) + 1.2; y1: if s[b] == 0 then var(yc) else var(yo) + var(qd) } for sq in list(var(seq)) for s, q in sq for xa in list(var(pw) + sum(u[w] for u, q2 in sq if q2 < q && u[b] == s[b])))

/* Every room: 1 living, 2 kitchen, 3 dining, 4 bath, 5 ensuite, 6 laundry, 7 wardrobe, 8 bedroom,
   9 hallway, 10 entry hall, 11 main bedroom. The main suite's bedroom spans the block's depth
   but the strip along its back, which holds the ensuite and the walk-in wardrobe. */
@var public: list({ c: 1; x0: 0; y0: 0; x1: var(pw); y1: var(ys) }, { c: 2; x0: 0; y0: var(ys); x1: var(kx); y1: var(pd) }, { c: 3; x0: var(kx); y0: var(ys); x1: var(pw); y1: var(pd) }, { c: 9; x0: var(pw); y0: var(yc); x1: var(pw) + var(lb); y1: var(yc) + 1.2 })

@var suite: list((if var(me) > 0 then list({ c: 11; x0: mx; y0: var(yo); x1: mx + var(me); y1: my }, { c: 5; x0: mx; y0: my; x1: mx + 2.7; y1: my + 2.4 }, { c: 7; x0: mx + 2.7; y0: my; x1: mx + var(me); y1: my + 2.4 }) else list()) for mx in list(var(pw) + var(lb)) for my in list(var(yo) + var(qd) - 2.4))

@var rooms-c: list(k for set in list(var(public), var(slots), var(suite):nth(0)) for k in set)

/* ── Which way round ───────────────────────────────────────────────────────────── */

/* The plan is mirrored left to right (\`fx\`) and front to back (\`fy\`) by the seed, about its own extent. */
@var mir: { fx: if random(var(plate-seed), 11) < 0.5 then 1 else 0; fy: if random(var(plate-seed), 12) < 0.5 then 1 else 0; mw: var(pw) + var(qw); mh: min(0, var(yo)) + max(var(pd), var(yo) + var(qd)) }

/* The rooms as drawn; read back from the table they are kept in (\`#roomTable\`, two corners to a room, the first carrying its kind), so that they are worked out once. */
@var rooms-m: list({ c: p[c]; x0: if m[fx] == 1 then m[mw] - p[x1] else p[x0]; x1: if m[fx] == 1 then m[mw] - p[x0] else p[x1]; y0: if m[fy] == 1 then m[mh] - p[y1] else p[y0]; y1: if m[fy] == 1 then m[mh] - p[y0] else p[y1]; w: p[x1] - p[x0]; h: p[y1] - p[y0] } for m in list(var(mir)) for p in var(rooms-c))

@var rooms: list({ c: round(L:nth(2 * k)[b]); x0: round(100 * L:nth(2 * k)[x]) / 100; y0: round(100 * L:nth(2 * k)[y]) / 100; x1: round(100 * L:nth(2 * k + 1)[x]) / 100; y1: round(100 * L:nth(2 * k + 1)[y]) / 100; w: round(100 * (L:nth(2 * k + 1)[x] - L:nth(2 * k)[x])) / 100; h: round(100 * (L:nth(2 * k + 1)[y] - L:nth(2 * k)[y])) / 100 } for L in list(list({ x: a[x]; y: a[y]; b: a[bearing] } for a in #roomTable::anchor(points))) for k in 0..count(L) / 2 - 1)

/* The two blocks as drawn, to the centimetre, as the rooms are read back. */
@var blocks: list({ x0: round(100 * (if m[fx] == 1 then m[mw] - p[x1] else p[x0])) / 100; x1: round(100 * (if m[fx] == 1 then m[mw] - p[x0] else p[x1])) / 100; y0: round(100 * (if m[fy] == 1 then m[mh] - p[y1] else p[y0])) / 100; y1: round(100 * (if m[fy] == 1 then m[mh] - p[y0] else p[y1])) / 100 } for m in list(var(mir)) for p in list({ x0: 0; y0: 0; x1: var(pw); y1: var(pd) }, { x0: var(pw); y0: var(yo); x1: var(pw) + var(qw); y1: var(yo) + var(qd) }))

/* ── Doorways ──────────────────────────────────────────────────────────────────── */

/* Each band room's door onto the hallway, 0.6 m from one end, the seed's, swinging in and hung
   on the near wall; the entry hall is open to the hallway. A door is \`v\` 1 in an upright wall;
   \`w\` wide; \`lf\` 1 with a leaf, swinging the way \`nx\`, \`ny\` and hung on the side \`hs\` along
   the wall; \`ex\` 1 in an outer wall. */
@var band-doors: list({ x: if s[c] == 10 then (s[x0] + s[x1]) / 2 else (if e == 1 then s[x0] + 0.6 else s[x1] - 0.6); y: if s[b] == 0 then var(yc) else var(yc) + 1.2; v: 0; w: if s[c] == 10 then s[x1] - s[x0] - 0.6 else 0.9; lf: if s[c] == 10 then 0 else 1; nx: 0; ny: if s[b] == 0 then -1 else 1; hs: if e == 1 then 1 else -1; ex: 0 } for s in var(slots) for e in list(if random(var(plate-seed), 20, s[x0], s[b]) < 0.5 then 1 else 0))

/* The hallway open to the public block; the living room open to the dining room, and that to the kitchen; the kitchen's back door. */
@var fixed-doors: list({ x: var(pw); y: var(yc) + 0.6; v: 1; w: 1; lf: 0; nx: 1; ny: 0; hs: 1; ex: 0 }, { x: (var(kx) + var(pw)) / 2; y: var(ys); v: 0; w: min(2.4, var(pw) - var(kx) - 0.6); lf: 0; nx: 0; ny: 1; hs: 1; ex: 0 }, { x: var(kx); y: (var(ys) + var(pd)) / 2; v: 1; w: var(pd) - var(ys) - 0.9; lf: 0; nx: 1; ny: 0; hs: 1; ex: 0 }, { x: 0; y: (var(ys) + var(pd)) / 2; v: 1; w: 0.9; lf: 1; nx: 1; ny: 0; hs: 1; ex: 1 })

/* The front door: into the entry hall, else at the hallway's end. */
@var front-door: if var(foyer) == 1 then { x: var(pw) + 1.2; y: var(yo); v: 0; w: 1; lf: 1; nx: 0; ny: 1; hs: 1; ex: 1 } else { x: var(pw) + var(qw); y: var(yc) + 0.6; v: 1; w: 1; lf: 1; nx: -1; ny: 0; hs: 1; ex: 1 }

/* The main suite's door at the hallway's end; the ensuite's from the bedroom; the wardrobe open to it. */
@var suite-doors: list((if var(me) > 0 then list({ x: mx; y: var(yc) + 0.6; v: 1; w: 0.9; lf: 1; nx: 1; ny: 0; hs: 1; ex: 0 }, { x: mx + 0.6; y: my; v: 0; w: 0.9; lf: 1; nx: 0; ny: 1; hs: 1; ex: 0 }, { x: mx + 2.7 + (var(me) - 2.7) / 2; y: my; v: 0; w: 0.9; lf: 0; nx: 0; ny: 1; hs: 1; ex: 0 }) else list()) for mx in list(var(pw) + var(lb)) for my in list(var(yo) + var(qd) - 2.4))

/* Every doorway as drawn. */
@var doors: list({ x: if m[fx] == 1 then m[mw] - d[x] else d[x]; y: if m[fy] == 1 then m[mh] - d[y] else d[y]; v: d[v]; w: d[w]; lf: d[lf]; nx: if m[fx] == 1 then 0 - d[nx] else d[nx]; ny: if m[fy] == 1 then 0 - d[ny] else d[ny]; hs: if (if d[v] == 0 then m[fx] else m[fy]) == 1 then 0 - d[hs] else d[hs]; ex: d[ex] } for m in list(var(mir)) for set in list(var(band-doors), var(fixed-doors), list(var(front-door)), var(suite-doors):nth(0)) for d in set)

/* Each leaf: its hinge, the way it opens (n) and the way it closes (t), and its length. */
@var leaves: list({ hx: d[x] - (1 - d[v]) * d[hs] * (d[w] / 2 - 0.03); hy: d[y] - d[v] * d[hs] * (d[w] / 2 - 0.03); nx: d[nx]; ny: d[ny]; tx: (1 - d[v]) * d[hs]; ty: d[v] * d[hs]; ln: d[w] - 0.06 } for d in var(doors) if d[lf] == 1)

/* ── Corners and the bay ───────────────────────────────────────────────────────── */

/* The living room's outer front corner may carry a round turret, or be chamfered; either outer
   corner of the private block may be chamfered. */
@var feat: list({ tm: tm; tr: 1.5 + 0.3 * list(k for k in 0..2):nth(floor(random(var(plate-seed), 14) * 3)); c0: if tm == 0 && random(var(plate-seed), 15) < 0.45 then 1 else 0; r0: 1.2 + 0.3 * list(k for k in 0..2):nth(floor(random(var(plate-seed), 16) * 3)); c1: if random(var(plate-seed), 17) < 0.3 then 1 else 0; c2: if random(var(plate-seed), 18) < 0.3 then 1 else 0; r1: 1.2 + 0.3 * list(k for k in 0..1):nth(floor(random(var(plate-seed), 19) * 2)) } for tm in list(if random(var(plate-seed), 13) < 0.35 then 1 else 0)):nth(0)

@var chamfers-c: list(k for f in list(var(feat)) for w in list(var(pw) + var(qw)) for set in list((if f[c0] == 1 then list({ x: 0; y: 0; sx: 1; sy: 1; rad: f[r0] }) else list()), (if f[c1] == 1 then list({ x: w; y: var(yo); sx: -1; sy: 1; rad: f[r1] }) else list()), (if f[c2] == 1 then list({ x: w; y: var(yo) + var(qd); sx: -1; sy: -1; rad: f[r1] }) else list())) for k in set)

@var chamfers: list({ x: if m[fx] == 1 then m[mw] - c[x] else c[x]; y: if m[fy] == 1 then m[mh] - c[y] else c[y]; sx: if m[fx] == 1 then 0 - c[sx] else c[sx]; sy: if m[fy] == 1 then 0 - c[sy] else c[sy]; rad: c[rad] } for m in list(var(mir)) for c in var(chamfers-c))

/* The turret, centred on its corner; with none, a speck in the living room stands for it. */
@var tu: list({ on: f[tm]; cx: if f[tm] == 1 then (if m[fx] == 1 then m[mw] else 0) else (rs:nth(0)[x0] + rs:nth(0)[x1]) / 2; cy: if f[tm] == 1 then (if m[fy] == 1 then m[mh] else 0) else (rs:nth(0)[y0] + rs:nth(0)[y1]) / 2; rad: if f[tm] == 1 then f[tr] else 0 } for m in list(var(mir)) for f in list(var(feat)) for rs in list(var(rooms)))

@var tu1: var(tu):nth(0)

/* The bay: a half octagon, or an apse, on the living room's front, or its end where its corner is plain. */
@var bay-r: 1.2 + 0.15 * list(k for k in 0..3):nth(floor(random(var(plate-seed), 33) * 4))

@var bay-round: if random(var(plate-seed), 31) < 0.35 then 1 else 0

@var bay-c: list({ on: if (en == 1 || bx + var(bay-r) + 0.6 <= var(pw)) && random(var(plate-seed), 30) < 0.85 then 1 else 0; x: if en == 1 then 0 else bx; y: if en == 1 then var(ys) / 2 else 0; b: if en == 1 then 0 else 90 } for f in list(var(feat)) for ld in list(if f[tm] == 1 then f[tr] else (if f[c0] == 1 then f[r0] else 0)) for bx in list(max(var(pw) / 2, ld + var(bay-r) + 0.6)) for en in list(if ld == 0 && random(var(plate-seed), 32) < 0.4 then 1 else 0)):nth(0)

@var bay: list({ on: c[on]; x: if m[fx] == 1 then m[mw] - c[x] else c[x]; y: if m[fy] == 1 then m[mh] - c[y] else c[y]; b: (360 + (if m[fy] == 1 then -1 else 1) * (if m[fx] == 1 then 180 - c[b] else c[b])) % 360 } for m in list(var(mir)) for c in list(var(bay-c)))

@var bay1: var(bay):nth(0)

@var bay-area: if var(bay-round) == 1 then pi * var(bay-r) * var(bay-r) / 2 else 1.65685 * var(bay-r) * var(bay-r)

/* ── The outline and the sheet ─────────────────────────────────────────────────── */

/* The house's outline as one polygon round both blocks, at the floor (\`d\` 0) and a wall's
   thickness out; then as drawn. Where the blocks are flush a corner repeats, and is dropped
   where the outline is drawn. */
@var outlines-c: list(list({ x: 0 - d; y: 0 - d }, { x: xb; y: 0 - d }, { x: xb; y: var(yo) - d }, { x: w + d; y: var(yo) - d }, { x: w + d; y: var(yo) + var(qd) + d }, { x: xt; y: var(yo) + var(qd) + d }, { x: xt; y: var(pd) + d }, { x: 0 - d; y: var(pd) + d }) for d in list(0, var(wall-t)) for w in list(var(pw) + var(qw)) for xb in list(if var(yo) > 0 then var(pw) + d else var(pw) - d) for xt in list(if var(yo) + var(qd) < var(pd) then var(pw) + d else var(pw) - d))

@var outlines: list(list({ x: if m[fx] == 1 then m[mw] - p[x] else p[x]; y: if m[fy] == 1 then m[mh] - p[y] else p[y] } for p in L) for m in list(var(mir)) for L in var(outlines-c))

/* The house's extent, outer faces, turret and bay included. */
@var extent: list({ lx: min(min(p[x0] for p in rs), tu[cx] - tu[rad], bx - br) - 0.3; hx: max(max(p[x1] for p in rs), tu[cx] + tu[rad], bx + br) + 0.3; ly: min(min(p[y0] for p in rs), tu[cy] - tu[rad], by2 - br) - 0.3; hy: max(max(p[y1] for p in rs), tu[cy] + tu[rad], by2 + br) + 0.3 } for rs in list(var(rooms)) for tu in list(var(tu1)) for b in list(var(bay1)) for br in list(b[on] * (var(bay-r) + 0.3)) for bx in list(b[x]) for by2 in list(b[y])):nth(0)

/* The scale and origin that fit the house, with 3.6 m above and to the left for the dimensions,
   in the drawing area left of the title column. The scale is kept to quarter units and the
   origin to whole ones, so that every corner is a short decimal. */
@var frame: list({ s: sc; ox: round(-577 + (895 - sc * spx) / 2 + sc * (3.6 - e[lx])); oy: round(-417 + (834 - sc * spy) / 2 + sc * (2.4 - e[ly])) } for e in list(var(extent)) for spx in list(e[hx] - e[lx] + 4.8) for spy in list(e[hy] - e[ly] + 4.8) for sc in list(floor(4 * min(44, 895 / spx, 834 / spy)) / 4)):nth(0)

/* A chamfer is cut by a diamond whose inner side is the chamfer's line, centred 3 m out beyond the
   corner; there is always one, a speck inside the hallway's mouth standing for none. */
@var chamfer-cuts: list(k for f in list(var(frame)) for set in list(list({ x: f[ox] + f[s] * (c[x] - 3 * c[sx]); y: f[oy] + f[s] * (c[y] - 3 * c[sy]); r: f[s] * (c[rad] + 6) } for c in var(chamfers)), list({ x: f[ox] + f[s] * var(pw) / 2; y: f[oy] + f[s] * var(yc); r: 0.001 })) for k in set)

/* ── Sides of rooms: windows ───────────────────────────────────────────────────── */

/* Each room's four sides, counter-clockwise from the south: where it starts, its direction along,
   its direction into the room, its length, the room's depth from it, and the bearing a figure
   standing on it faces. */
@var sides: list({ ro: q; c: p[c]; px: list(p[x0], p[x1], p[x1], p[x0]):nth(e + 0); py: list(p[y0], p[y0], p[y1], p[y1]):nth(e + 0); tx: list(1, 0, -1, 0):nth(e + 0); ty: list(0, 1, 0, -1):nth(e + 0); nx: list(0, -1, 0, 1):nth(e + 0); ny: list(1, 0, -1, 0):nth(e + 0); len: list(p[w], p[h], p[w], p[h]):nth(e + 0); dp: list(p[h], p[w], p[h], p[w]):nth(e + 0); bearing: list(90, 180, 270, 0):nth(e + 0) } for rs in list(var(rooms)) for p, q in rs for e in 0..3)

/* Window widths by kind of room; a wardrobe has none. */
@var window-widths: list(0, 2.4, 1.2, 1.8, 0.6, 0.6, 0.6, 0, 1.5, 0.9, 0.9, 1.8, 1.2)

/* Three places along each side (its middle, then 30% and 70% along), and at each a window's two
   ends and middle, with a point just outside the wall and one just inside. */
@var probes: list({ ox: d[px] + d[tx] * al - d[nx] * 0.45; oy: d[py] + d[ty] * al - d[ny] * 0.45; ix: d[px] + d[tx] * al + d[nx] * 0.2; iy: d[py] + d[ty] * al + d[ny] * 0.2 } for ww in list(var(window-widths)) for d in var(sides) for f in list(0.5, 0.3, 0.7) for hf in list(ww:nth(d[c] + 0) / 2 + 0.15) for al in list(f * d[len] - hf, f * d[len], f * d[len] + hf))

/* ── Furniture ─────────────────────────────────────────────────────────────────── */

/* The kinds of furniture group, each its width along its wall and depth from it, whether it
   stands mid-room rather than at the wall, and how far it keeps from the room's walls: 1 a sofa
   with its rug and table, 2 a dining table and chairs, 3 a double bed with bedside tables, 4 a
   single bed and one, 5 a wardrobe, 6 a bath, 7 a W.C. with room before it, 8 a basin, 9 a
   kitchen island, clear of the units, 10 a desk and chair. */
@var kinds: list({ gw: 0; gd: 0; mid: 0; mg: 0 }, { gw: 3; gd: 2.6; mid: 0; mg: 0.05 }, { gw: 2.7; gd: 1.9; mid: 1; mg: 0.4 }, { gw: 2.6; gd: 2.1; mid: 0; mg: 0.05 }, { gw: 1.5; gd: 2.1; mid: 0; mg: 0.05 }, { gw: 1.8; gd: 0.6; mid: 0; mg: 0.05 }, { gw: 1.7; gd: 0.78; mid: 0; mg: 0.05 }, { gw: 0.7; gd: 1.1; mid: 0; mg: 0.05 }, { gw: 0.8; gd: 0.55; mid: 0; mg: 0.05 }, { gw: 1.8; gd: 0.9; mid: 1; mg: 1.55 }, { gw: 1.4; gd: 1.2; mid: 0; mg: 0.05 })

/* What each room asks for, in three rounds, each round placed clear of the ones before: a
   living room a sofa; a kitchen an island where it is 3.9 m across; a dining room a table; a
   bath or ensuite a bath, then a W.C., then a basin; a bedroom a bed, then a wardrobe; the main
   bedroom a double bed. */
@var reqs: list({ st: st; ri: q; kd: kd } for p, q in var(rooms) for st in 1..3 for kd in list(if st == 1 then list(0, 1, 9, 2, 6, 6, 0, 0, (if min(p[w], p[h]) >= 3 then 3 else 4), 0, 0, 3):nth(p[c] + 0) else (if st == 2 then list(0, 0, 0, 0, 7, 7, 0, 0, 5, 0, 0, 0):nth(p[c] + 0) else list(0, 0, 0, 0, 8, 8, 0, 0, 0, 0, 0, 0):nth(p[c] + 0))) if kd > 0 && (kd != 9 || min(p[w], p[h]) >= 3.9))

/* Each round's candidate places: against each wall at five places along it, or mid-room; each the group's middle and half-extents, and its depth, to find the back edge its parts are laid from. */
@var rs-1: list({ u: u; e: e; d: sd:nth(4 * u[ri] + e); g: kn:nth(u[kd] + 0) } for kn in list(var(kinds)) for sd in list(var(sides)) for u in list(u2 for u2 in var(reqs) if u2[st] == 1) for e in 0..3)

@var cands-1: list({ ri: q[u][ri]; kd: q[u][kd]; e: q[e]; f: f; cx: px + d[nx] * off; cy: py + d[ny] * off; hx: if q[e] % 2 == 0 then g[gw] / 2 else g[gd] / 2; hy: if q[e] % 2 == 0 then g[gd] / 2 else g[gw] / 2; gd: g[gd]; b: d[bearing]; mg: g[mg] } for q in var(rs-1) for d in list(q[d]) for g in list(q[g]) for f in list(0.5, 0.35, 0.65, 0.2, 0.8) for px in list(d[px] + d[tx] * f * d[len]) for py in list(d[py] + d[ty] * f * d[len]) for off in list(if g[mid] == 1 then d[dp] / 2 else g[gd] / 2 + 0.06))

@var rs-2: list({ u: u; e: e; d: sd:nth(4 * u[ri] + e); g: kn:nth(u[kd] + 0) } for kn in list(var(kinds)) for sd in list(var(sides)) for u in list(u2 for u2 in var(reqs) if u2[st] == 2) for e in 0..3)

@var cands-2: list({ ri: q[u][ri]; kd: q[u][kd]; e: q[e]; f: f; cx: px + d[nx] * off; cy: py + d[ny] * off; hx: if q[e] % 2 == 0 then g[gw] / 2 else g[gd] / 2; hy: if q[e] % 2 == 0 then g[gd] / 2 else g[gw] / 2; gd: g[gd]; b: d[bearing]; mg: g[mg] } for q in var(rs-2) for d in list(q[d]) for g in list(q[g]) for f in list(0.5, 0.35, 0.65, 0.2, 0.8) for px in list(d[px] + d[tx] * f * d[len]) for py in list(d[py] + d[ty] * f * d[len]) for off in list(if g[mid] == 1 then d[dp] / 2 else g[gd] / 2 + 0.06))

@var rs-3: list({ u: u; e: e; d: sd:nth(4 * u[ri] + e); g: kn:nth(u[kd] + 0) } for kn in list(var(kinds)) for sd in list(var(sides)) for u in list(u2 for u2 in var(reqs) if u2[st] == 3) for e in 0..3)

@var cands-3: list({ ri: q[u][ri]; kd: q[u][kd]; e: q[e]; f: f; cx: px + d[nx] * off; cy: py + d[ny] * off; hx: if q[e] % 2 == 0 then g[gw] / 2 else g[gd] / 2; hy: if q[e] % 2 == 0 then g[gd] / 2 else g[gw] / 2; gd: g[gd]; b: d[bearing]; mg: g[mg] } for q in var(rs-3) for d in list(q[d]) for g in list(q[g]) for f in list(0.5, 0.35, 0.65, 0.2, 0.8) for px in list(d[px] + d[tx] * f * d[len]) for py in list(d[py] + d[ty] * f * d[len]) for off in list(if g[mid] == 1 then d[dp] / 2 else g[gd] / 2 + 0.06))

/* What furniture keeps clear of: every leaf's swing, every opening's way through, the bay's mouth. */
@var zones: list(k for set in list(list({ x0: min(l[hx], l[hx] + l[ln] * (l[nx] + l[tx])); x1: max(l[hx], l[hx] + l[ln] * (l[nx] + l[tx])); y0: min(l[hy], l[hy] + l[ln] * (l[ny] + l[ty])); y1: max(l[hy], l[hy] + l[ln] * (l[ny] + l[ty])) } for l in var(leaves)), list({ x0: d[x] - (if d[v] == 1 then 0.8 else d[w] / 2); x1: d[x] + (if d[v] == 1 then 0.8 else d[w] / 2); y0: d[y] - (if d[v] == 1 then d[w] / 2 else 0.8); y1: d[y] + (if d[v] == 1 then d[w] / 2 else 0.8) } for d in var(doors) if d[lf] == 0), var(bay-zone):nth(0)) for k in set)

@var bay-zone: list((if bz[on] == 1 then list({ x0: if up then bz[x] + min(0, nx) else bz[x] - br; x1: if up then bz[x] + max(0, nx) else bz[x] + br; y0: if up then bz[y] - br else bz[y] + min(0, ny); y1: if up then bz[y] + br else bz[y] + max(0, ny) }) else list()) for bz in list(var(bay1)) for nx in list(cos(bz[b] * pi / 180)) for ny in list(sin(bz[b] * pi / 180)) for up in list(abs(nx) > 0.5) for br in list(var(bay-r)))

/* Kitchen and laundry units, and wardrobe shelves: 600 mm modules along every wall of those
   rooms, each starting clear of the corner the wall before it turns from. */
@var mods: list({ ri: q; c: d[c]; cx: d[px] + d[tx] * al + d[nx] * hd; cy: d[py] + d[ty] * al + d[ny] * hd; hx: if d[tx] != 0 then 0.3 else hd; hy: if d[tx] != 0 then hd else 0.3; b: d[bearing] } for sd in list(var(sides)) for d, sq in sd for q in list(floor(sq / 4)) for hd in list(if d[c] == 7 then 0.23 else 0.3) for jq in 0..floor((d[len] - 0.65) / 0.6) - 1 for al in list(0.65 + 0.6 * jq + 0.3) if d[c] == 2 || d[c] == 6 || d[c] == 7)

/* ── Names, areas and dimensions ───────────────────────────────────────────────── */
@var names: list("", "LIVING", "KITCHEN", "DINING", "BATH", "ENSUITE", "LAUNDRY", "WARDROBE", "BEDROOM", "HALL", "ENTRY", "MAIN BEDROOM")

@var room-names: list((var(names):nth(p[c] + 0) + (if p[c] == 8 then " " + (1 + count(list(u for u, q2 in rs if u[c] == 8 && q2 < q))) else "")) for rs in list(var(rooms)) for p, q in rs)

/* Each room's floor area: its rectangle; the turret's three quarters and the bay to the living room; less each chamfer's triangle. */
@var room-areas: list((p[w] * p[h] + (if p[c] == 1 then 0.75 * pi * tu[rad] * tu[rad] + bz[on] * var(bay-area) else 0) - sum(cc[rad] * cc[rad] / 2 for cc in ch if p[x0] <= cc[x] && cc[x] <= p[x1] && p[y0] <= cc[y] && cc[y] <= p[y1])) for tu in list(var(tu1)) for bz in list(var(bay1)) for ch in list(var(chamfers)) for p in var(rooms))

/* The furniture groups placed in the first round, then in the first two, then in all three, as boxes in metres. */
@var placed-1: list(bx for L in list(list({ x: a[x]; y: a[y]; b: a[bearing] } for a in #pick1::anchor(points))) for k in 0..count(L) / 4 - 1 for bx in list({ cx: L:nth(4 * k + 2)[x]; cy: L:nth(4 * k + 2)[y]; hx: L:nth(4 * k + 3)[x]; hy: L:nth(4 * k + 3)[y] }) if L:nth(4 * k + 1)[y] == 1)

@var placed-2: list(bx for L in list(list({ x: a[x]; y: a[y]; b: a[bearing] } for a in #pick1::anchor(points)), list({ x: a[x]; y: a[y]; b: a[bearing] } for a in #pick2::anchor(points))) for k in 0..count(L) / 4 - 1 for bx in list({ cx: L:nth(4 * k + 2)[x]; cy: L:nth(4 * k + 2)[y]; hx: L:nth(4 * k + 3)[x]; hy: L:nth(4 * k + 3)[y] }) if L:nth(4 * k + 1)[y] == 1)

@var placed: list(bx for L in list(list({ x: a[x]; y: a[y]; b: a[bearing] } for a in #pick1::anchor(points)), list({ x: a[x]; y: a[y]; b: a[bearing] } for a in #pick2::anchor(points)), list({ x: a[x]; y: a[y]; b: a[bearing] } for a in #pick3::anchor(points))) for k in 0..count(L) / 4 - 1 for bx in list({ cx: L:nth(4 * k + 2)[x]; cy: L:nth(4 * k + 2)[y]; hx: L:nth(4 * k + 3)[x]; hy: L:nth(4 * k + 3)[y] }) if L:nth(4 * k + 1)[y] == 1)

/* Places a room's name may stand, its middle first. */
@var label-spots: list({ q: q; x: p[x0] + p[w] * u:nth(0); y: p[y0] + p[h] * u:nth(1) } for p, q in var(rooms) for u in list(list(0.5, 0.5), list(0.5, 0.3), list(0.5, 0.7), list(0.3, 0.5), list(0.7, 0.5), list(0.3, 0.3), list(0.7, 0.7), list(0.3, 0.7), list(0.7, 0.3)))

/* The dimension chains: the rooms' walls along the top and the left of the house as drawn. */
@var dim-xs: list(list(u for u in unique(v for p in var(rooms) for v in list(p[x0], p[x1]) if any(p[y1] == b[y1] && p[x0] >= b[x0] && p[x1] <= b[x1] for b in bl)) order by u asc) for bl in list(var(blocks)))

@var dim-ys: list(list(u for u in unique(v for p in var(rooms) for v in list(p[y0], p[y1]) if p[x0] == min(b[x0] for b in bl)) order by u asc) for bl in list(var(blocks)))

/* The chains 2.2 m out from the house and the overall dimensions 3 m out; where extension lines start; the house's overall width and depth. */
@var dims: list({ xd: xd; yd: yd; ox: f[ox]; oy: f[oy]; s: f[s]; yt: f[oy] + f[s] * (e[hy] + 2.2); yo: f[oy] + f[s] * (e[hy] + 3); xt: f[ox] + f[s] * (e[lx] - 2.2); xo: f[ox] + f[s] * (e[lx] - 3); lx: f[ox] + f[s] * e[lx]; hx: f[ox] + f[s] * e[hx]; ly: f[oy] + f[s] * e[ly]; hy: f[oy] + f[s] * e[hy]; top: f[oy] + f[s] * (e[hy] + 0.4); left: f[ox] + f[s] * (e[lx] - 0.4); wd: e[hx] - e[lx]; dd: e[hy] - e[ly] } for f in list(var(frame)) for e in list(var(extent)) for xd in list(var(dim-xs):nth(0)) for yd in list(var(dim-ys):nth(0))):nth(0)

@var house-name: list("ASH", "ALDER", "BIRCH", "CEDAR", "ELM", "HAZEL", "HOLLY", "LARCH", "LINDEN", "MAPLE", "OAK", "ROWAN", "WILLOW", "YEW"):nth(floor(random(var(plate-seed), 50) * 14)) + " HOUSE"

/* The schedule's order: by kind, living rooms first, by this rank. */
@var order: list(0, 1, 2, 3, 9, 10, 11, 8, 12, 5, 4, 6)

@structure {
  .rect { vertices: 4; steps: list(1); phase: 45; radius: 100 / sqrt(2); filled: true }
  .hidden { paint: { fill-opacity: 0; stroke-width: 0 } }

  /* ── Tables, worked out once ───────────────────────────────────────────── */

  /* The rooms, each its lower-left corner with its kind, then its upper-right. */
  anchors#roomTable {
    anchors-set: "points"
    anchors-points: list(pt for p in var(rooms-m) for pt in list({ x: p[x0]; y: p[y0]; bearing: p[c] }, { x: p[x1]; y: p[y1] }))
  }

  /* ── Windows ───────────────────────────────────────────────────────────── */

  /* Whether each probe outside the wall is outside the house (x 1), and each inside it clear of a chamfer and the turret. */
  anchors#probeOut {
    anchors-set: "points"
    anchors-points: list({ x: if !(any(pr[ox] >= b[x0] && pr[ox] <= b[x1] && pr[oy] >= b[y0] && pr[oy] <= b[y1] for b in bl) || hypot(pr[ox] - tu[cx], pr[oy] - tu[cy]) <= tu[rad] + 0.3) then 1 else 0; y: 0 } for bl in list(var(blocks)) for tu in list(var(tu1)) for pr in var(probes))
  }
  anchors#probeIn {
    anchors-set: "points"
    anchors-points: list({ x: if all(abs(pr[ix] - c[x]) + abs(pr[iy] - c[y]) >= c[rad] + 0.2 for c in ch) && hypot(pr[ix] - tu[cx], pr[iy] - tu[cy]) >= tu[rad] + 0.3 then 1 else 0; y: 0 } for ch in list(var(chamfers)) for tu in list(var(tu1)) for pr in var(probes))
  }
  /* Whether a side may take a window at each place: its room has windows, it is not the bay's side, and no outer door is within reach. */
  anchors#probeFree {
    anchors-set: "points"
    anchors-points: list({ x: if ww:nth(d[c] + 0) > 0 && !(bz[on] == 1 && d[c] == 1 && abs((bz[x] - d[px]) * d[nx] + (bz[y] - d[py]) * d[ny]) < 0.01) && !any(abs((q[x] - d[px]) * d[nx] + (q[y] - d[py]) * d[ny]) < 0.01 && abs((q[x] - d[px]) * d[tx] + (q[y] - d[py]) * d[ty] - f * d[len]) < ww:nth(d[c] + 0) / 2 + 0.9 for q in ed) then 1 else 0; y: 0 } for ww in list(var(window-widths)) for bz in list(var(bay1)) for ed in list(list(q for q in var(doors) if q[ex] == 1)) for d in var(sides) for f in list(0.5, 0.3, 0.7))
  }
  /* The sides that take a window (x, the side) and the first place along each that does (y). */
  anchors#openData {
    anchors-set: "points"
    anchors-points: list({ x: si; y: fs:nth(0) } for po in list(list(a[x] for a in #probeOut::anchor(points))) for pn in list(list(a[x] for a in #probeIn::anchor(points))) for pf in list(list(a[x] for a in #probeFree::anchor(points))) for si in 0..count(po) / 9 - 1 for fs in list(list(list(0.5, 0.3, 0.7):nth(m + 0) for m in 0..2 for q in list(9 * si + 3 * m) if pf:nth(3 * si + m) + po:nth(q + 0) + po:nth(q + 1) + po:nth(q + 2) + pn:nth(q + 0) + pn:nth(q + 1) + pn:nth(q + 2) == 7)) if count(fs) > 0)
  }
  /* Windows, in metres, two points each: the middle of the outer wall facing into the room, then the width. One to each side that takes one; one in each chamfer; three round the turret and the bay. */
  anchors#sideWindows {
    anchors-set: "points"
    anchors-points: list(pt for sd in list(var(sides)) for ww in list(var(window-widths)) for u in list({ si: a[x]; f: a[y] } for a in #openData::anchor(points)) for d in list(sd:nth(u[si] + 0)) for pt in list({ x: d[px] + d[tx] * u[f] * d[len] - d[nx] * var(wall-t) / 2; y: d[py] + d[ty] * u[f] * d[len] - d[ny] * var(wall-t) / 2; bearing: d[bearing] }, { x: ww:nth(d[c] + 0); y: 0 }))
  }
  anchors#chamferWindows {
    anchors-set: "points"
    anchors-points: list(pt for c in var(chamfers) for pt in list({ x: c[x] + c[sx] * (c[rad] / 2 - var(wall-t) / 2.828); y: c[y] + c[sy] * (c[rad] / 2 - var(wall-t) / 2.828); bearing: if c[sx] * c[sy] > 0 then 45 else 135 }, { x: min(1.2, c[rad] * 0.75); y: 0 }))
  }
  anchors#turretWindows {
    anchors-set: "points"
    anchors-points: list(pt for m in list(var(mir)) for tu in list(var(tu1)) for an in list(list(list(225, 315), list(135, 45)):nth(m[fy] + 0):nth(m[fx] + 0) + da for da in -60..60 by 60) for rr in list(tu[rad] + var(wall-t) / 2) for pt in list({ x: tu[cx] + rr * cos(an * pi / 180); y: tu[cy] + rr * sin(an * pi / 180); bearing: an + 180 }, { x: 0.8; y: 0 }) if tu[on] == 1)
  }
  anchors#bayWindows {
    anchors-set: "points"
    anchors-points: list(pt for bz in list(var(bay1)) for an in list(bz[b] + 180 + da for da in (if var(bay-round) == 1 then list(-55, 0, 55) else list(-45, 0, 45))) for rr in list(var(bay-r) + var(wall-t) / 2) for pt in list({ x: bz[x] + rr * cos(an * pi / 180); y: bz[y] + rr * sin(an * pi / 180); bearing: an + 180 }, { x: var(bay-r) * (if var(bay-round) == 1 then 0.55 else 0.68); y: 0 }) if bz[on] == 1)
  }
  anchors#windowData {
    anchors-set: "points"
    anchors-points: list({ x: k[x]; y: k[y]; bearing: k[b] } for set in list(list({ x: a[x]; y: a[y]; b: a[bearing] } for a in #sideWindows::anchor(points)), list({ x: a[x]; y: a[y]; b: a[bearing] } for a in #chamferWindows::anchor(points)), list({ x: a[x]; y: a[y]; b: a[bearing] } for a in #turretWindows::anchor(points)), list({ x: a[x]; y: a[y]; b: a[bearing] } for a in #bayWindows::anchor(points))) for k in set)
  }

  /* ── The sheet, the floor and the walls ────────────────────────────────── */

  circulant#sheet.rect { aspect-x: 12; aspect-y: 8.8; paint: { fill: "#143765"; fill-opacity: 1; stroke-width: 0 } }
  | placement#sheetRow {}
  /* The scale (x) and the outer wall's thickness on the sheet (y), read by every figure drawn to scale. */
  anchors#scale {
    anchors-set: "points"
    anchors-points: list(list({ x: f0[s]; y: f0[s] * var(wall-t) }) for f0 in list(var(frame)))
  }
  /* The turret's middle on the sheet; its radius inside and out; the bay's middle and radius inside and out. */
  anchors#turretCentre {
    anchors-set: "points"
    anchors-points: list(list({ x: f0[ox] + f0[s] * (tu[cx]); y: f0[oy] + f0[s] * (tu[cy]) }) for f0 in list(var(frame)) for tu in list(var(tu1)))
  }
  anchors#sizes {
    anchors-set: "points"
    anchors-points: list(list({ x: f0[s] * max(0.3, tu[rad]); y: f0[s] * (max(0.3, tu[rad]) + var(wall-t)) }, { x: f0[s] * var(bay-r) / br; y: f0[s] * (var(bay-r) + var(wall-t)) / br }) for f0 in list(var(frame)) for tu in list(var(tu1)) for br in list(if var(bay-round) == 1 then 1 else 0.92388))
  }
  anchors#bayCentre {
    anchors-set: "points"
    anchors-points: list(list({ x: f0[ox] + f0[s] * (if bz[on] == 1 then bz[x] else var(pw) / 2); y: f0[oy] + f0[s] * (if bz[on] == 1 then bz[y] else var(yc)); bearing: if bz[on] == 1 then bz[b] else 90 }) for f0 in list(var(frame)) for bz in list(var(bay1)))
  }
  /* The chamfer cuts as diamonds, four corners each, at the floor and a wall's thickness out. */
  anchors#chamferPts {
    anchors-set: "points"
    anchors-points: list({ x: k[x] + k[r] * list(1, 0, -1, 0):nth(q + 0); y: k[y] + k[r] * list(0, 1, 0, -1):nth(q + 0) } for k in var(chamfer-cuts) for q in 0..3)
  }
  anchors#outerChamferPts {
    anchors-set: "points"
    anchors-points: list({ x: k[x] + rr * list(1, 0, -1, 0):nth(q + 0); y: k[y] + rr * list(0, 1, 0, -1):nth(q + 0) } for f0 in list(var(frame)) for k in var(chamfer-cuts) for rr in list(max(0.5, k[r] - 1.41421 * f0[s] * var(wall-t))) for q in 0..3)
  }
  /* The house's outline, at the floor and a wall's thickness out; a repeated corner, where the blocks are flush, is dropped. */
  anchors#outlinePts {
    anchors-set: "points"
    anchors-points: list({ x: f0[ox] + f0[s] * (L:nth(k + 0)[x]); y: f0[oy] + f0[s] * (L:nth(k + 0)[y]) } for f0 in list(var(frame)) for L in list(var(outlines):nth(0)) for k in 0..count(L) - 1 if L:nth(k + 0)[x] != L:nth((k + count(L) - 1) % count(L))[x] || L:nth(k + 0)[y] != L:nth((k + count(L) - 1) % count(L))[y])
  }
  anchors#outerOutlinePts {
    anchors-set: "points"
    anchors-points: list({ x: f0[ox] + f0[s] * (L:nth(k + 0)[x]); y: f0[oy] + f0[s] * (L:nth(k + 0)[y]) } for f0 in list(var(frame)) for L in list(var(outlines):nth(1)) for k in 0..count(L) - 1 if L:nth(k + 0)[x] != L:nth((k + count(L) - 1) % count(L))[x] || L:nth(k + 0)[y] != L:nth((k + count(L) - 1) % count(L))[y])
  }

  /* The floor: the outline, the turret and bay added, the chamfers cut. */
  ring#turretFloor.hidden { radius: list(a[x] for a in #sizes::anchor(points)):nth(0); filled: true }
  | anchorInstances#turretFloorAt { anchors: #turretCentre::anchor(points) }
  | placement#turretFloorRow {}
  circulant#bayFloor.hidden {
    vertices: if var(bay-round) == 1 then 64 else 8
    steps: list(1)
    phase: 22.5
    radius: list(a[x] for a in #sizes::anchor(points)):nth(1)
    filled: true
  }
  | anchorInstances#bayFloorAt { anchors: #bayCentre::anchor(points) }
  | placement#bayFloorRow {}
  connect#chamferLines.hidden {
    anchors: #chamferPts::anchor(points)
    connect-jumps: list(1)
    connect-group: 4
    connect-wrap: true
  }
  | toRegion#chamferCuts { paint: { fill-opacity: 0; stroke-width: 0 } }
  | placement#chamferCutsRow {}
  connect#outlineLines.hidden { anchors: #outlinePts::anchor(points); connect-jumps: list(1); connect-wrap: true }
  | toRegion#outline {}
  | combine#floorTurret { operand: #turretFloorRow; combine-op: "union" }
  | combine#floorBay { operand: #bayFloorRow; combine-op: "union" }
  | combine#floorChamfered {
    operand: #chamferCutsRow
    combine-op: "difference"
    paint: { fill: "#1d4a82"; fill-opacity: 1; stroke-width: 0 }
  }
  | placement#floorRow {}

  /* The same outline, a wall's thickness further out. */
  ring#outerTurret.hidden { radius: list(a[y] for a in #sizes::anchor(points)):nth(0); filled: true }
  | anchorInstances#outerTurretAt { anchors: #turretCentre::anchor(points) }
  | placement#outerTurretRow {}
  circulant#outerBay.hidden {
    vertices: if var(bay-round) == 1 then 64 else 8
    steps: list(1)
    phase: 22.5
    radius: list(a[y] for a in #sizes::anchor(points)):nth(1)
    filled: true
  }
  | anchorInstances#outerBayAt { anchors: #bayCentre::anchor(points) }
  | placement#outerBayRow {}
  connect#outerChamferLines.hidden {
    anchors: #outerChamferPts::anchor(points)
    connect-jumps: list(1)
    connect-group: 4
    connect-wrap: true
  }
  | toRegion#outerChamferCuts { paint: { fill-opacity: 0; stroke-width: 0 } }
  | placement#outerChamferCutsRow {}

  /* The rooms' floors: each room's rectangle inset by half an inner wall, so that neighbours stand a wall apart; with the turret's and bay's floors, less the chamfers. */
  anchors#roomRectPts {
    anchors-set: "points"
    anchors-points: list({ x: f0[ox] + f0[s] * (if q == 0 || q == 3 then p[x0] + d else p[x1] - d); y: f0[oy] + f0[s] * (if q < 2 then p[y0] + d else p[y1] - d) } for f0 in list(var(frame)) for d in list(var(inner-t) / 2) for p in var(rooms) for q in 0..3)
  }
  connect#roomRectLines.hidden {
    anchors: #roomRectPts::anchor(points)
    connect-jumps: list(1)
    connect-group: 4
    connect-wrap: true
  }
  | toRegion#roomRects { paint: { fill-opacity: 0; stroke-width: 0 } }
  | placement#roomRectsRow {}
  ring#roomsTurret.hidden { radius: list(a[x] for a in #sizes::anchor(points)):nth(0); filled: true }
  | anchorInstances#roomsTurretAt { anchors: #turretCentre::anchor(points) }
  | combine#roomsJoined { operand: #roomRectsRow; combine-op: "union" }
  | combine#roomsBay { operand: #bayFloorRow; combine-op: "union" }
  | combine#roomsChamfered {
    operand: #chamferCutsRow
    combine-op: "difference"
    paint: { fill-opacity: 0; stroke-width: 0 }
  }
  | placement#roomFloorsRow {}

  /* Openings, in metres, two points each: the middle, facing into the room, then the width and the depth cut. Windows cut the outer wall about its middle; doors about their line. */
  anchors#openings {
    anchors-set: "points"
    anchors-points: list(pt for set in list(list({ x: a[x]; y: a[y]; b: a[bearing] } for a in #windowData::anchor(points)), list(p2 for d in var(doors) for p2 in list({ x: d[x]; y: d[y]; b: if d[v] == 1 then 180 else 90 }, { x: d[w]; y: if d[ex] == 1 then 0.8 else 0.5; b: 90 }))) for k in set for pt in list({ x: k[x]; y: if k[y] == 0 then var(wall-t) + 0.14 else k[y]; bearing: k[b] }))
  }
  anchors#gapPts {
    anchors-set: "points"
    anchors-points: list({ x: f0[ox] + f0[s] * (c[x] + sn * u * m[x] / 2 + cs * v * m[y] / 2); y: f0[oy] + f0[s] * (c[y] - cs * u * m[x] / 2 + sn * v * m[y] / 2) } for f0 in list(var(frame)) for L in list(list({ x: a[x]; y: a[y]; b: a[bearing] } for a in #openings::anchor(points))) for k in 0..count(L) / 2 - 1 for c in list(L:nth(2 * k)) for m in list(L:nth(2 * k + 1)) for sn in list(sin(c[b] * pi / 180)) for cs in list(cos(c[b] * pi / 180)) for uv in list(list(-1, -1), list(1, -1), list(1, 1), list(-1, 1)) for u in list(uv:nth(0)) for v in list(uv:nth(1)))
  }
  connect#gapLines.hidden { anchors: #gapPts::anchor(points); connect-jumps: list(1); connect-group: 4; connect-wrap: true }
  | toRegion#gaps { paint: { fill-opacity: 0; stroke-width: 0 } }
  | placement#gapsRow {}

  /* The walls: the house's outline a wall's thickness out, less the rooms' floors and every gap. */
  connect#outerOutlineLines.hidden { anchors: #outerOutlinePts::anchor(points); connect-jumps: list(1); connect-wrap: true }
  | toRegion#outerOutline {}
  | combine#outerTurretJoin { operand: #outerTurretRow; combine-op: "union" }
  | combine#outerBayJoin { operand: #outerBayRow; combine-op: "union" }
  | combine#outerChamfered { operand: #outerChamferCutsRow; combine-op: "difference" }
  | combine#outerBand { operand: #roomFloorsRow; combine-op: "difference" }
  | combine#walls {
    operand: #gapsRow
    combine-op: "difference"
    paint: { fill: "#e9f1fc"; fill-opacity: 1; stroke: "#ffffff"; stroke-width: 0.6 }
  }
  | placement#wallsRow {}

  /* Glazing: two lines along each window, in the middle of the wall. */
  anchors#glassPts {
    anchors-set: "points"
    anchors-points: list({ x: f0[ox] + f0[s] * (c[x] + sn * al + cs * off); y: f0[oy] + f0[s] * (c[y] - cs * al + sn * off) } for f0 in list(var(frame)) for wd in list(list({ x: a[x]; y: a[y]; b: a[bearing] } for a in #windowData::anchor(points))) for k in 0..count(wd) / 2 - 1 for c in list(wd:nth(2 * k)) for wl in list(wd:nth(2 * k + 1)[x]) for sn in list(sin(c[b] * pi / 180)) for cs in list(cos(c[b] * pi / 180)) for off in list(-0.05, 0.05) for al in list(0 - wl / 2, wl / 2))
  }
  connect#glass {
    anchors: #glassPts::anchor(points)
    connect-jumps: list(1)
    connect-group: 2
    connect-wrap: false
    paint: { stroke: "#e9f1fc"; stroke-width: 0.9 }
  }
  | placement#glassRow {}
  /* Door leaves and their swings. */
  anchors#leafPts {
    anchors-set: "points"
    anchors-points: list({ x: f0[ox] + f0[s] * (l[hx] + end * l[ln] * l[nx]); y: f0[oy] + f0[s] * (l[hy] + end * l[ln] * l[ny]) } for f0 in list(var(frame)) for l in var(leaves) for end in 0..1)
  }
  connect#leafLines {
    anchors: #leafPts::anchor(points)
    connect-jumps: list(1)
    connect-group: 2
    connect-wrap: false
    paint: { stroke: "#e9f1fc"; stroke-width: 1.4 }
  }
  | placement#leafLinesRow {}
  anchors#swingPts {
    anchors-set: "points"
    anchors-points: list({ x: f0[ox] + f0[s] * (l[hx] + l[ln] * (co * l[nx] + si * l[tx])); y: f0[oy] + f0[s] * (l[hy] + l[ln] * (co * l[ny] + si * l[ty])) } for f0 in list(var(frame)) for l in var(leaves) for tick in 0..8 for co in list(cos(tick * pi / 16)) for si in list(sin(tick * pi / 16)))
  }
  connect#swings {
    anchors: #swingPts::anchor(points)
    connect-jumps: list(1)
    connect-group: 9
    connect-wrap: false
    paint: { stroke: "#8fb4e4"; stroke-width: 0.7; dash: list(2, 2) }
  }
  | placement#swingsRow {}

  /* ── Furniture ─────────────────────────────────────────────────────────── */

  /* Each round's candidates that stand inside their room, by its margin, and clear of every chamfer; then those clear of every door's swing and opening and of the groups placed before; then the best of each request: the place nearest the middle of its wall, the wall the seed prefers. A pick is four points: the back edge's middle on the sheet facing into the room; the kind and whether it was placed; the middle and the half-extents in metres. */
  anchors#fitA1 {
    anchors-set: "points"
    anchors-points: list({ x: if cd[cx] - cd[hx] >= p[x0] + cd[mg] && cd[cx] + cd[hx] <= p[x1] - cd[mg] && cd[cy] - cd[hy] >= p[y0] + cd[mg] && cd[cy] + cd[hy] <= p[y1] - cd[mg] && all(abs(max(cd[cx] - cd[hx], min(c[x], cd[cx] + cd[hx])) - c[x]) + abs(max(cd[cy] - cd[hy], min(c[y], cd[cy] + cd[hy])) - c[y]) >= c[rad] + 0.1 for c in ch) then 1 else 0; y: 0 } for rs in list(var(rooms)) for ch in list(var(chamfers)) for cd in var(cands-1) for p in list(rs:nth(cd[ri] + 0)))
  }
  anchors#fitB1 {
    anchors-set: "points"
    anchors-points: list({ x: if all(z[x1] <= cd[cx] - cd[hx] || z[x0] >= cd[cx] + cd[hx] || z[y1] <= cd[cy] - cd[hy] || z[y0] >= cd[cy] + cd[hy] for z in zs) && all(abs(o[cx] - cd[cx]) >= o[hx] + cd[hx] || abs(o[cy] - cd[cy]) >= o[hy] + cd[hy] for o in ob) then 1 else 0; y: 0 } for zs in list(var(zones)) for ob in list(list()) for cd in var(cands-1))
  }
  anchors#best1 {
    anchors-set: "points"
    anchors-points: list({ x: if count(bk) > 0 then bk:nth(0) else -1; y: 0 } for cs in list(var(cands-1)) for ok in list(list(a[x] for a in #fitA1::anchor(points))) for ok2 in list(list(a[x] for a in #fitB1::anchor(points))) for qr in 0..count(cs) / 20 - 1 for bk in list(list(k for k in 20 * qr..20 * qr + 19 if ok:nth(k + 0) + ok2:nth(k + 0) == 2 order by abs(cs:nth(k + 0)[f] - 0.5) + 0.06 * random(var(plate-seed), 60, k) asc)))
  }
  anchors#pick1 {
    anchors-set: "points"
    anchors-points: list(pt for f0 in list(var(frame)) for cs in list(var(cands-1)) for bk, qr in list(a[x] for a in #best1::anchor(points)) for c in list(cs:nth(if bk < 0 then 20 * qr else bk)) for pt in list({ x: f0[ox] + f0[s] * (c[cx] - cos(c[b] * pi / 180) * c[gd] / 2); y: f0[oy] + f0[s] * (c[cy] - sin(c[b] * pi / 180) * c[gd] / 2); bearing: c[b] }, { x: c[kd]; y: if bk < 0 then 0 else 1 }, { x: c[cx]; y: c[cy] }, { x: c[hx]; y: c[hy] }))
  }
  anchors#fitA2 {
    anchors-set: "points"
    anchors-points: list({ x: if cd[cx] - cd[hx] >= p[x0] + cd[mg] && cd[cx] + cd[hx] <= p[x1] - cd[mg] && cd[cy] - cd[hy] >= p[y0] + cd[mg] && cd[cy] + cd[hy] <= p[y1] - cd[mg] && all(abs(max(cd[cx] - cd[hx], min(c[x], cd[cx] + cd[hx])) - c[x]) + abs(max(cd[cy] - cd[hy], min(c[y], cd[cy] + cd[hy])) - c[y]) >= c[rad] + 0.1 for c in ch) then 1 else 0; y: 0 } for rs in list(var(rooms)) for ch in list(var(chamfers)) for cd in var(cands-2) for p in list(rs:nth(cd[ri] + 0)))
  }
  anchors#fitB2 {
    anchors-set: "points"
    anchors-points: list({ x: if all(z[x1] <= cd[cx] - cd[hx] || z[x0] >= cd[cx] + cd[hx] || z[y1] <= cd[cy] - cd[hy] || z[y0] >= cd[cy] + cd[hy] for z in zs) && all(abs(o[cx] - cd[cx]) >= o[hx] + cd[hx] || abs(o[cy] - cd[cy]) >= o[hy] + cd[hy] for o in ob) then 1 else 0; y: 0 } for zs in list(var(zones)) for ob in list(var(placed-1)) for cd in var(cands-2))
  }
  anchors#best2 {
    anchors-set: "points"
    anchors-points: list({ x: if count(bk) > 0 then bk:nth(0) else -1; y: 0 } for cs in list(var(cands-2)) for ok in list(list(a[x] for a in #fitA2::anchor(points))) for ok2 in list(list(a[x] for a in #fitB2::anchor(points))) for qr in 0..count(cs) / 20 - 1 for bk in list(list(k for k in 20 * qr..20 * qr + 19 if ok:nth(k + 0) + ok2:nth(k + 0) == 2 order by abs(cs:nth(k + 0)[f] - 0.5) + 0.06 * random(var(plate-seed), 60, k) asc)))
  }
  anchors#pick2 {
    anchors-set: "points"
    anchors-points: list(pt for f0 in list(var(frame)) for cs in list(var(cands-2)) for bk, qr in list(a[x] for a in #best2::anchor(points)) for c in list(cs:nth(if bk < 0 then 20 * qr else bk)) for pt in list({ x: f0[ox] + f0[s] * (c[cx] - cos(c[b] * pi / 180) * c[gd] / 2); y: f0[oy] + f0[s] * (c[cy] - sin(c[b] * pi / 180) * c[gd] / 2); bearing: c[b] }, { x: c[kd]; y: if bk < 0 then 0 else 1 }, { x: c[cx]; y: c[cy] }, { x: c[hx]; y: c[hy] }))
  }
  anchors#fitA3 {
    anchors-set: "points"
    anchors-points: list({ x: if cd[cx] - cd[hx] >= p[x0] + cd[mg] && cd[cx] + cd[hx] <= p[x1] - cd[mg] && cd[cy] - cd[hy] >= p[y0] + cd[mg] && cd[cy] + cd[hy] <= p[y1] - cd[mg] && all(abs(max(cd[cx] - cd[hx], min(c[x], cd[cx] + cd[hx])) - c[x]) + abs(max(cd[cy] - cd[hy], min(c[y], cd[cy] + cd[hy])) - c[y]) >= c[rad] + 0.1 for c in ch) then 1 else 0; y: 0 } for rs in list(var(rooms)) for ch in list(var(chamfers)) for cd in var(cands-3) for p in list(rs:nth(cd[ri] + 0)))
  }
  anchors#fitB3 {
    anchors-set: "points"
    anchors-points: list({ x: if all(z[x1] <= cd[cx] - cd[hx] || z[x0] >= cd[cx] + cd[hx] || z[y1] <= cd[cy] - cd[hy] || z[y0] >= cd[cy] + cd[hy] for z in zs) && all(abs(o[cx] - cd[cx]) >= o[hx] + cd[hx] || abs(o[cy] - cd[cy]) >= o[hy] + cd[hy] for o in ob) then 1 else 0; y: 0 } for zs in list(var(zones)) for ob in list(var(placed-2)) for cd in var(cands-3))
  }
  anchors#best3 {
    anchors-set: "points"
    anchors-points: list({ x: if count(bk) > 0 then bk:nth(0) else -1; y: 0 } for cs in list(var(cands-3)) for ok in list(list(a[x] for a in #fitA3::anchor(points))) for ok2 in list(list(a[x] for a in #fitB3::anchor(points))) for qr in 0..count(cs) / 20 - 1 for bk in list(list(k for k in 20 * qr..20 * qr + 19 if ok:nth(k + 0) + ok2:nth(k + 0) == 2 order by abs(cs:nth(k + 0)[f] - 0.5) + 0.06 * random(var(plate-seed), 60, k) asc)))
  }
  anchors#pick3 {
    anchors-set: "points"
    anchors-points: list(pt for f0 in list(var(frame)) for cs in list(var(cands-3)) for bk, qr in list(a[x] for a in #best3::anchor(points)) for c in list(cs:nth(if bk < 0 then 20 * qr else bk)) for pt in list({ x: f0[ox] + f0[s] * (c[cx] - cos(c[b] * pi / 180) * c[gd] / 2); y: f0[oy] + f0[s] * (c[cy] - sin(c[b] * pi / 180) * c[gd] / 2); bearing: c[b] }, { x: c[kd]; y: if bk < 0 then 0 else 1 }, { x: c[cx]; y: c[cy] }, { x: c[hx]; y: c[hy] }))
  }
  /* The units and shelves clear of every door's swing and opening and of every chamfer. */
  anchors#modFit {
    anchors-set: "points"
    anchors-points: list({ x: if all(z[x1] <= m[cx] - m[hx] || z[x0] >= m[cx] + m[hx] || z[y1] <= m[cy] - m[hy] || z[y0] >= m[cy] + m[hy] for z in zs) && all(abs(max(m[cx] - m[hx], min(c[x], m[cx] + m[hx])) - c[x]) + abs(max(m[cy] - m[hy], min(c[y], m[cy] + m[hy])) - c[y]) >= c[rad] + 0.05 for c in ch) then 1 else 0; y: 0 } for zs in list(var(zones)) for ch in list(var(chamfers)) for m in var(mods))
  }

  /* ── Furniture parts, laid from each group's back edge: along it, then into the room ── */

  /* Living room: a rug, a sofa with its back and three cushions, a low table. */
  anchors#rugPts {
    anchors-set: "points"
    anchors-points: list({ x: if m[x] == 1 && m[y] == 1 then c[x] + sz * (sn * o:nth(0) + cs * o:nth(1)) else 9999; y: c[y] + sz * (sn * o:nth(1) - cs * o:nth(0)); bearing: c[b] } for sz in list(list(a[x] for a in #scale::anchor(points)):nth(0)) for L in list(list({ x: a[x]; y: a[y]; b: a[bearing] } for a in #pick1::anchor(points))) for k in 0..count(L) / 4 - 1 for c in list(L:nth(4 * k)) for m in list(L:nth(4 * k + 1)) for sn in list(sin(c[b] * pi / 180)) for cs in list(cos(c[b] * pi / 180)) for o in list(list(0, 1.5)))
  }
  circulant#rug.rect {
    aspect-x: list(a[x] for a in #scale::anchor(points)):nth(0) * 2.8 / 100
    aspect-y: list(a[x] for a in #scale::anchor(points)):nth(0) * 1.9 / 100
    paint: { fill-opacity: 0; stroke: "#8fb4e4"; stroke-width: 0.7; dash: list(3, 2.5) }
  }
  | anchorInstances#rugAt { anchors: #rugPts::anchor(points); instance-align: true }
  | placement#rugRow {}
  anchors#sofaPts {
    anchors-set: "points"
    anchors-points: list({ x: if m[x] == 1 && m[y] == 1 then c[x] + sz * (sn * o:nth(0) + cs * o:nth(1)) else 9999; y: c[y] + sz * (sn * o:nth(1) - cs * o:nth(0)); bearing: c[b] } for sz in list(list(a[x] for a in #scale::anchor(points)):nth(0)) for L in list(list({ x: a[x]; y: a[y]; b: a[bearing] } for a in #pick1::anchor(points))) for k in 0..count(L) / 4 - 1 for c in list(L:nth(4 * k)) for m in list(L:nth(4 * k + 1)) for sn in list(sin(c[b] * pi / 180)) for cs in list(cos(c[b] * pi / 180)) for o in list(list(0, 0.48)))
  }
  circulant#sofa.rect {
    aspect-x: list(a[x] for a in #scale::anchor(points)):nth(0) * 2.2 / 100
    aspect-y: list(a[x] for a in #scale::anchor(points)):nth(0) * 0.9 / 100
    paint: { fill: "#1d4a82"; fill-opacity: 1; stroke: "#bfd6f5"; stroke-width: 0.9 }
  }
  | anchorInstances#sofaAt { anchors: #sofaPts::anchor(points); instance-align: true }
  | placement#sofaRow {}
  anchors#sofaBackPts {
    anchors-set: "points"
    anchors-points: list({ x: if m[x] == 1 && m[y] == 1 then c[x] + sz * (sn * o:nth(0) + cs * o:nth(1)) else 9999; y: c[y] + sz * (sn * o:nth(1) - cs * o:nth(0)); bearing: c[b] } for sz in list(list(a[x] for a in #scale::anchor(points)):nth(0)) for L in list(list({ x: a[x]; y: a[y]; b: a[bearing] } for a in #pick1::anchor(points))) for k in 0..count(L) / 4 - 1 for c in list(L:nth(4 * k)) for m in list(L:nth(4 * k + 1)) for sn in list(sin(c[b] * pi / 180)) for cs in list(cos(c[b] * pi / 180)) for o in list(list(0, 0.15)))
  }
  circulant#sofaBack.rect {
    aspect-x: list(a[x] for a in #scale::anchor(points)):nth(0) * 2.2 / 100
    aspect-y: list(a[x] for a in #scale::anchor(points)):nth(0) * 0.22 / 100
    paint: { fill: "#1d4a82"; fill-opacity: 1; stroke: "#bfd6f5"; stroke-width: 0.6 }
  }
  | anchorInstances#sofaBackAt { anchors: #sofaBackPts::anchor(points); instance-align: true }
  | placement#sofaBackRow {}
  anchors#cushionPts {
    anchors-set: "points"
    anchors-points: list({ x: if m[x] == 1 && m[y] == 1 then c[x] + sz * (sn * o:nth(0) + cs * o:nth(1)) else 9999; y: c[y] + sz * (sn * o:nth(1) - cs * o:nth(0)); bearing: c[b] } for sz in list(list(a[x] for a in #scale::anchor(points)):nth(0)) for L in list(list({ x: a[x]; y: a[y]; b: a[bearing] } for a in #pick1::anchor(points))) for k in 0..count(L) / 4 - 1 for c in list(L:nth(4 * k)) for m in list(L:nth(4 * k + 1)) for sn in list(sin(c[b] * pi / 180)) for cs in list(cos(c[b] * pi / 180)) for o in list(list(-0.68, 0.6), list(0, 0.6), list(0.68, 0.6)))
  }
  circulant#cushion.rect {
    aspect-x: list(a[x] for a in #scale::anchor(points)):nth(0) * 0.66 / 100
    aspect-y: list(a[x] for a in #scale::anchor(points)):nth(0) * 0.6 / 100
    paint: { fill: "#1d4a82"; fill-opacity: 1; stroke: "#bfd6f5"; stroke-width: 0.6 }
  }
  | anchorInstances#cushionAt { anchors: #cushionPts::anchor(points); instance-align: true }
  | placement#cushionRow {}
  anchors#lowTablePts {
    anchors-set: "points"
    anchors-points: list({ x: if m[x] == 1 && m[y] == 1 then c[x] + sz * (sn * o:nth(0) + cs * o:nth(1)) else 9999; y: c[y] + sz * (sn * o:nth(1) - cs * o:nth(0)); bearing: c[b] } for sz in list(list(a[x] for a in #scale::anchor(points)):nth(0)) for L in list(list({ x: a[x]; y: a[y]; b: a[bearing] } for a in #pick1::anchor(points))) for k in 0..count(L) / 4 - 1 for c in list(L:nth(4 * k)) for m in list(L:nth(4 * k + 1)) for sn in list(sin(c[b] * pi / 180)) for cs in list(cos(c[b] * pi / 180)) for o in list(list(0, 1.85)))
  }
  circulant#lowTable.rect {
    aspect-x: list(a[x] for a in #scale::anchor(points)):nth(0) * 1.1 / 100
    aspect-y: list(a[x] for a in #scale::anchor(points)):nth(0) * 0.55 / 100
    paint: { fill: "#1d4a82"; fill-opacity: 1; stroke: "#bfd6f5"; stroke-width: 0.9 }
  }
  | anchorInstances#lowTableAt { anchors: #lowTablePts::anchor(points); instance-align: true }
  | placement#lowTableRow {}
  /* Dining room: a table for six. */
  anchors#diningTablePts {
    anchors-set: "points"
    anchors-points: list({ x: if m[x] == 2 && m[y] == 1 then c[x] + sz * (sn * o:nth(0) + cs * o:nth(1)) else 9999; y: c[y] + sz * (sn * o:nth(1) - cs * o:nth(0)); bearing: c[b] } for sz in list(list(a[x] for a in #scale::anchor(points)):nth(0)) for L in list(list({ x: a[x]; y: a[y]; b: a[bearing] } for a in #pick1::anchor(points))) for k in 0..count(L) / 4 - 1 for c in list(L:nth(4 * k)) for m in list(L:nth(4 * k + 1)) for sn in list(sin(c[b] * pi / 180)) for cs in list(cos(c[b] * pi / 180)) for o in list(list(0, 0.95)))
  }
  circulant#diningTable.rect {
    aspect-x: list(a[x] for a in #scale::anchor(points)):nth(0) * 1.6 / 100
    aspect-y: list(a[x] for a in #scale::anchor(points)):nth(0) * 0.95 / 100
    paint: { fill: "#1d4a82"; fill-opacity: 1; stroke: "#bfd6f5"; stroke-width: 0.9 }
  }
  | anchorInstances#diningTableAt { anchors: #diningTablePts::anchor(points); instance-align: true }
  | placement#diningTableRow {}
  anchors#chairPts {
    anchors-set: "points"
    anchors-points: list({ x: if m[x] == 2 && m[y] == 1 then c[x] + sz * (sn * o:nth(0) + cs * o:nth(1)) else 9999; y: c[y] + sz * (sn * o:nth(1) - cs * o:nth(0)); bearing: c[b] } for sz in list(list(a[x] for a in #scale::anchor(points)):nth(0)) for L in list(list({ x: a[x]; y: a[y]; b: a[bearing] } for a in #pick1::anchor(points))) for k in 0..count(L) / 4 - 1 for c in list(L:nth(4 * k)) for m in list(L:nth(4 * k + 1)) for sn in list(sin(c[b] * pi / 180)) for cs in list(cos(c[b] * pi / 180)) for o in list(list(-0.45, 0.23), list(0.45, 0.23), list(-0.45, 1.67), list(0.45, 1.67), list(-1.12, 0.95), list(1.12, 0.95)))
  }
  circulant#chair.rect {
    aspect-x: list(a[x] for a in #scale::anchor(points)):nth(0) * 0.46 / 100
    aspect-y: list(a[x] for a in #scale::anchor(points)):nth(0) * 0.46 / 100
    paint: { fill: "#1d4a82"; fill-opacity: 1; stroke: "#bfd6f5"; stroke-width: 0.9 }
  }
  | anchorInstances#chairAt { anchors: #chairPts::anchor(points); instance-align: true }
  | placement#chairRow {}
  /* Bedrooms: a double bed with a bedside table each side, or a single with one; a wardrobe. */
  anchors#bedDoublePts {
    anchors-set: "points"
    anchors-points: list({ x: if m[x] == 3 && m[y] == 1 then c[x] + sz * (sn * o:nth(0) + cs * o:nth(1)) else 9999; y: c[y] + sz * (sn * o:nth(1) - cs * o:nth(0)); bearing: c[b] } for sz in list(list(a[x] for a in #scale::anchor(points)):nth(0)) for L in list(list({ x: a[x]; y: a[y]; b: a[bearing] } for a in #pick1::anchor(points))) for k in 0..count(L) / 4 - 1 for c in list(L:nth(4 * k)) for m in list(L:nth(4 * k + 1)) for sn in list(sin(c[b] * pi / 180)) for cs in list(cos(c[b] * pi / 180)) for o in list(list(0, 1)))
  }
  circulant#bedDouble.rect {
    aspect-x: list(a[x] for a in #scale::anchor(points)):nth(0) * 1.6 / 100
    aspect-y: list(a[x] for a in #scale::anchor(points)):nth(0) * 2.0 / 100
    paint: { fill: "#1d4a82"; fill-opacity: 1; stroke: "#bfd6f5"; stroke-width: 0.9 }
  }
  | anchorInstances#bedDoubleAt { anchors: #bedDoublePts::anchor(points); instance-align: true }
  | placement#bedDoubleRow {}
  anchors#duvetDoublePts {
    anchors-set: "points"
    anchors-points: list({ x: if m[x] == 3 && m[y] == 1 then c[x] + sz * (sn * o:nth(0) + cs * o:nth(1)) else 9999; y: c[y] + sz * (sn * o:nth(1) - cs * o:nth(0)); bearing: c[b] } for sz in list(list(a[x] for a in #scale::anchor(points)):nth(0)) for L in list(list({ x: a[x]; y: a[y]; b: a[bearing] } for a in #pick1::anchor(points))) for k in 0..count(L) / 4 - 1 for c in list(L:nth(4 * k)) for m in list(L:nth(4 * k + 1)) for sn in list(sin(c[b] * pi / 180)) for cs in list(cos(c[b] * pi / 180)) for o in list(list(0, 1.32)))
  }
  circulant#duvetDouble.rect {
    aspect-x: list(a[x] for a in #scale::anchor(points)):nth(0) * 1.6 / 100
    aspect-y: list(a[x] for a in #scale::anchor(points)):nth(0) * 1.36 / 100
    paint: { fill: "#1d4a82"; fill-opacity: 1; stroke: "#bfd6f5"; stroke-width: 0.6 }
  }
  | anchorInstances#duvetDoubleAt { anchors: #duvetDoublePts::anchor(points); instance-align: true }
  | placement#duvetDoubleRow {}
  anchors#bedSinglePts {
    anchors-set: "points"
    anchors-points: list({ x: if m[x] == 4 && m[y] == 1 then c[x] + sz * (sn * o:nth(0) + cs * o:nth(1)) else 9999; y: c[y] + sz * (sn * o:nth(1) - cs * o:nth(0)); bearing: c[b] } for sz in list(list(a[x] for a in #scale::anchor(points)):nth(0)) for L in list(list({ x: a[x]; y: a[y]; b: a[bearing] } for a in #pick1::anchor(points))) for k in 0..count(L) / 4 - 1 for c in list(L:nth(4 * k)) for m in list(L:nth(4 * k + 1)) for sn in list(sin(c[b] * pi / 180)) for cs in list(cos(c[b] * pi / 180)) for o in list(list(-0.27, 1)))
  }
  circulant#bedSingle.rect {
    aspect-x: list(a[x] for a in #scale::anchor(points)):nth(0) * 0.95 / 100
    aspect-y: list(a[x] for a in #scale::anchor(points)):nth(0) * 2.0 / 100
    paint: { fill: "#1d4a82"; fill-opacity: 1; stroke: "#bfd6f5"; stroke-width: 0.9 }
  }
  | anchorInstances#bedSingleAt { anchors: #bedSinglePts::anchor(points); instance-align: true }
  | placement#bedSingleRow {}
  anchors#duvetSinglePts {
    anchors-set: "points"
    anchors-points: list({ x: if m[x] == 4 && m[y] == 1 then c[x] + sz * (sn * o:nth(0) + cs * o:nth(1)) else 9999; y: c[y] + sz * (sn * o:nth(1) - cs * o:nth(0)); bearing: c[b] } for sz in list(list(a[x] for a in #scale::anchor(points)):nth(0)) for L in list(list({ x: a[x]; y: a[y]; b: a[bearing] } for a in #pick1::anchor(points))) for k in 0..count(L) / 4 - 1 for c in list(L:nth(4 * k)) for m in list(L:nth(4 * k + 1)) for sn in list(sin(c[b] * pi / 180)) for cs in list(cos(c[b] * pi / 180)) for o in list(list(-0.27, 1.32)))
  }
  circulant#duvetSingle.rect {
    aspect-x: list(a[x] for a in #scale::anchor(points)):nth(0) * 0.95 / 100
    aspect-y: list(a[x] for a in #scale::anchor(points)):nth(0) * 1.36 / 100
    paint: { fill: "#1d4a82"; fill-opacity: 1; stroke: "#bfd6f5"; stroke-width: 0.6 }
  }
  | anchorInstances#duvetSingleAt { anchors: #duvetSinglePts::anchor(points); instance-align: true }
  | placement#duvetSingleRow {}
  anchors#pillowPts {
    anchors-set: "points"
    anchors-points: list({ x: if (m[x] == 3 || m[x] == 4) && m[y] == 1 then c[x] + sz * (sn * o:nth(0) + cs * o:nth(1)) else 9999; y: c[y] + sz * (sn * o:nth(1) - cs * o:nth(0)); bearing: c[b] } for sz in list(list(a[x] for a in #scale::anchor(points)):nth(0)) for L in list(list({ x: a[x]; y: a[y]; b: a[bearing] } for a in #pick1::anchor(points))) for k in 0..count(L) / 4 - 1 for c in list(L:nth(4 * k)) for m in list(L:nth(4 * k + 1)) for sn in list(sin(c[b] * pi / 180)) for cs in list(cos(c[b] * pi / 180)) for o in (if m[x] == 3 then list(list(-0.38, 0.27), list(0.38, 0.27)) else list(list(-0.27, 0.27))))
  }
  circulant#pillow.rect {
    aspect-x: list(a[x] for a in #scale::anchor(points)):nth(0) * 0.62 / 100
    aspect-y: list(a[x] for a in #scale::anchor(points)):nth(0) * 0.34 / 100
    paint: { fill: "#1d4a82"; fill-opacity: 1; stroke: "#bfd6f5"; stroke-width: 0.6 }
  }
  | anchorInstances#pillowAt { anchors: #pillowPts::anchor(points); instance-align: true }
  | placement#pillowRow {}
  anchors#bedsidePts {
    anchors-set: "points"
    anchors-points: list({ x: if (m[x] == 3 || m[x] == 4) && m[y] == 1 then c[x] + sz * (sn * o:nth(0) + cs * o:nth(1)) else 9999; y: c[y] + sz * (sn * o:nth(1) - cs * o:nth(0)); bearing: c[b] } for sz in list(list(a[x] for a in #scale::anchor(points)):nth(0)) for L in list(list({ x: a[x]; y: a[y]; b: a[bearing] } for a in #pick1::anchor(points))) for k in 0..count(L) / 4 - 1 for c in list(L:nth(4 * k)) for m in list(L:nth(4 * k + 1)) for sn in list(sin(c[b] * pi / 180)) for cs in list(cos(c[b] * pi / 180)) for o in (if m[x] == 3 then list(list(-1.06, 0.23), list(1.06, 0.23)) else list(list(0.5, 0.23))))
  }
  circulant#bedside.rect {
    aspect-x: list(a[x] for a in #scale::anchor(points)):nth(0) * 0.45 / 100
    aspect-y: list(a[x] for a in #scale::anchor(points)):nth(0) * 0.42 / 100
    paint: { fill: "#1d4a82"; fill-opacity: 1; stroke: "#bfd6f5"; stroke-width: 0.9 }
  }
  | anchorInstances#bedsideAt { anchors: #bedsidePts::anchor(points); instance-align: true }
  | placement#bedsideRow {}
  anchors#wardrobePts {
    anchors-set: "points"
    anchors-points: list({ x: if m[x] == 5 && m[y] == 1 then c[x] + sz * (sn * o:nth(0) + cs * o:nth(1)) else 9999; y: c[y] + sz * (sn * o:nth(1) - cs * o:nth(0)); bearing: c[b] } for sz in list(list(a[x] for a in #scale::anchor(points)):nth(0)) for L in list(list({ x: a[x]; y: a[y]; b: a[bearing] } for a in #pick2::anchor(points))) for k in 0..count(L) / 4 - 1 for c in list(L:nth(4 * k)) for m in list(L:nth(4 * k + 1)) for sn in list(sin(c[b] * pi / 180)) for cs in list(cos(c[b] * pi / 180)) for o in list(list(0, 0.3)))
  }
  circulant#wardrobe.rect {
    aspect-x: list(a[x] for a in #scale::anchor(points)):nth(0) * 1.8 / 100
    aspect-y: list(a[x] for a in #scale::anchor(points)):nth(0) * 0.6 / 100
    paint: { fill: "#1d4a82"; fill-opacity: 1; stroke: "#bfd6f5"; stroke-width: 0.9 }
  }
  | anchorInstances#wardrobeAt { anchors: #wardrobePts::anchor(points); instance-align: true }
  | placement#wardrobeRow {}
  anchors#railPts {
    anchors-set: "points"
    anchors-points: list({ x: if m[x] == 5 && m[y] == 1 then c[x] + sz * (sn * o:nth(0) + cs * o:nth(1)) else 9999; y: c[y] + sz * (sn * o:nth(1) - cs * o:nth(0)); bearing: c[b] } for sz in list(list(a[x] for a in #scale::anchor(points)):nth(0)) for L in list(list({ x: a[x]; y: a[y]; b: a[bearing] } for a in #pick2::anchor(points))) for k in 0..count(L) / 4 - 1 for c in list(L:nth(4 * k)) for m in list(L:nth(4 * k + 1)) for sn in list(sin(c[b] * pi / 180)) for cs in list(cos(c[b] * pi / 180)) for o in list(list(0, 0.3)))
  }
  circulant#rail.rect {
    aspect-x: list(a[x] for a in #scale::anchor(points)):nth(0) * 1.6 / 100
    aspect-y: list(a[x] for a in #scale::anchor(points)):nth(0) * 0.03 / 100
    paint: { fill: "#1d4a82"; fill-opacity: 1; stroke: "#bfd6f5"; stroke-width: 0.6 }
  }
  | anchorInstances#railAt { anchors: #railPts::anchor(points); instance-align: true }
  | placement#railRow {}
  /* Kitchen: an island where the kitchen is wide enough. */
  anchors#islandPts {
    anchors-set: "points"
    anchors-points: list({ x: if m[x] == 9 && m[y] == 1 then c[x] + sz * (sn * o:nth(0) + cs * o:nth(1)) else 9999; y: c[y] + sz * (sn * o:nth(1) - cs * o:nth(0)); bearing: c[b] } for sz in list(list(a[x] for a in #scale::anchor(points)):nth(0)) for L in list(list({ x: a[x]; y: a[y]; b: a[bearing] } for a in #pick1::anchor(points))) for k in 0..count(L) / 4 - 1 for c in list(L:nth(4 * k)) for m in list(L:nth(4 * k + 1)) for sn in list(sin(c[b] * pi / 180)) for cs in list(cos(c[b] * pi / 180)) for o in list(list(0, 0.45)))
  }
  circulant#island.rect {
    aspect-x: list(a[x] for a in #scale::anchor(points)):nth(0) * 1.8 / 100
    aspect-y: list(a[x] for a in #scale::anchor(points)):nth(0) * 0.9 / 100
    paint: { fill: "#1d4a82"; fill-opacity: 1; stroke: "#bfd6f5"; stroke-width: 0.9 }
  }
  | anchorInstances#islandAt { anchors: #islandPts::anchor(points); instance-align: true }
  | placement#islandRow {}
  /* Bathrooms: a bath, a W.C. and a basin. */
  anchors#tubPts {
    anchors-set: "points"
    anchors-points: list({ x: if m[x] == 6 && m[y] == 1 then c[x] + sz * (sn * o:nth(0) + cs * o:nth(1)) else 9999; y: c[y] + sz * (sn * o:nth(1) - cs * o:nth(0)); bearing: c[b] } for sz in list(list(a[x] for a in #scale::anchor(points)):nth(0)) for L in list(list({ x: a[x]; y: a[y]; b: a[bearing] } for a in #pick1::anchor(points))) for k in 0..count(L) / 4 - 1 for c in list(L:nth(4 * k)) for m in list(L:nth(4 * k + 1)) for sn in list(sin(c[b] * pi / 180)) for cs in list(cos(c[b] * pi / 180)) for o in list(list(0, 0.39)))
  }
  circulant#tub.rect {
    aspect-x: list(a[x] for a in #scale::anchor(points)):nth(0) * 1.7 / 100
    aspect-y: list(a[x] for a in #scale::anchor(points)):nth(0) * 0.78 / 100
    paint: { fill: "#1d4a82"; fill-opacity: 1; stroke: "#bfd6f5"; stroke-width: 0.9 }
  }
  | anchorInstances#tubAt { anchors: #tubPts::anchor(points); instance-align: true }
  | placement#tubRow {}
  anchors#tubBasinPts {
    anchors-set: "points"
    anchors-points: list({ x: if m[x] == 6 && m[y] == 1 then c[x] + sz * (sn * o:nth(0) + cs * o:nth(1)) else 9999; y: c[y] + sz * (sn * o:nth(1) - cs * o:nth(0)); bearing: c[b] } for sz in list(list(a[x] for a in #scale::anchor(points)):nth(0)) for L in list(list({ x: a[x]; y: a[y]; b: a[bearing] } for a in #pick1::anchor(points))) for k in 0..count(L) / 4 - 1 for c in list(L:nth(4 * k)) for m in list(L:nth(4 * k + 1)) for sn in list(sin(c[b] * pi / 180)) for cs in list(cos(c[b] * pi / 180)) for o in list(list(0, 0.4)))
  }
  circulant#tubBasin {
    vertices: 48
    steps: list(1)
    radius: list(a[x] for a in #scale::anchor(points)):nth(0) * 0.52 / 2
    aspect-x: 1.4 / 0.52
    filled: true
    paint: { fill: "#1d4a82"; fill-opacity: 1; stroke: "#bfd6f5"; stroke-width: 0.6 }
  }
  | anchorInstances#tubBasinAt { anchors: #tubBasinPts::anchor(points); instance-align: true }
  | placement#tubBasinRow {}
  anchors#cisternPts {
    anchors-set: "points"
    anchors-points: list({ x: if m[x] == 7 && m[y] == 1 then c[x] + sz * (sn * o:nth(0) + cs * o:nth(1)) else 9999; y: c[y] + sz * (sn * o:nth(1) - cs * o:nth(0)); bearing: c[b] } for sz in list(list(a[x] for a in #scale::anchor(points)):nth(0)) for L in list(list({ x: a[x]; y: a[y]; b: a[bearing] } for a in #pick2::anchor(points))) for k in 0..count(L) / 4 - 1 for c in list(L:nth(4 * k)) for m in list(L:nth(4 * k + 1)) for sn in list(sin(c[b] * pi / 180)) for cs in list(cos(c[b] * pi / 180)) for o in list(list(0, 0.11)))
  }
  circulant#cistern.rect {
    aspect-x: list(a[x] for a in #scale::anchor(points)):nth(0) * 0.46 / 100
    aspect-y: list(a[x] for a in #scale::anchor(points)):nth(0) * 0.2 / 100
    paint: { fill: "#1d4a82"; fill-opacity: 1; stroke: "#bfd6f5"; stroke-width: 0.9 }
  }
  | anchorInstances#cisternAt { anchors: #cisternPts::anchor(points); instance-align: true }
  | placement#cisternRow {}
  anchors#bowlPts {
    anchors-set: "points"
    anchors-points: list({ x: if m[x] == 7 && m[y] == 1 then c[x] + sz * (sn * o:nth(0) + cs * o:nth(1)) else 9999; y: c[y] + sz * (sn * o:nth(1) - cs * o:nth(0)); bearing: c[b] } for sz in list(list(a[x] for a in #scale::anchor(points)):nth(0)) for L in list(list({ x: a[x]; y: a[y]; b: a[bearing] } for a in #pick2::anchor(points))) for k in 0..count(L) / 4 - 1 for c in list(L:nth(4 * k)) for m in list(L:nth(4 * k + 1)) for sn in list(sin(c[b] * pi / 180)) for cs in list(cos(c[b] * pi / 180)) for o in list(list(0, 0.45)))
  }
  circulant#bowl {
    vertices: 48
    steps: list(1)
    radius: list(a[x] for a in #scale::anchor(points)):nth(0) * 0.52 / 2
    aspect-x: 0.38 / 0.52
    filled: true
    paint: { fill: "#1d4a82"; fill-opacity: 1; stroke: "#bfd6f5"; stroke-width: 0.9 }
  }
  | anchorInstances#bowlAt { anchors: #bowlPts::anchor(points); instance-align: true }
  | placement#bowlRow {}
  anchors#vanityPts {
    anchors-set: "points"
    anchors-points: list({ x: if m[x] == 8 && m[y] == 1 then c[x] + sz * (sn * o:nth(0) + cs * o:nth(1)) else 9999; y: c[y] + sz * (sn * o:nth(1) - cs * o:nth(0)); bearing: c[b] } for sz in list(list(a[x] for a in #scale::anchor(points)):nth(0)) for L in list(list({ x: a[x]; y: a[y]; b: a[bearing] } for a in #pick3::anchor(points))) for k in 0..count(L) / 4 - 1 for c in list(L:nth(4 * k)) for m in list(L:nth(4 * k + 1)) for sn in list(sin(c[b] * pi / 180)) for cs in list(cos(c[b] * pi / 180)) for o in list(list(0, 0.25)))
  }
  circulant#vanity.rect {
    aspect-x: list(a[x] for a in #scale::anchor(points)):nth(0) * 0.8 / 100
    aspect-y: list(a[x] for a in #scale::anchor(points)):nth(0) * 0.5 / 100
    paint: { fill: "#1d4a82"; fill-opacity: 1; stroke: "#bfd6f5"; stroke-width: 0.9 }
  }
  | anchorInstances#vanityAt { anchors: #vanityPts::anchor(points); instance-align: true }
  | placement#vanityRow {}
  anchors#washBowlPts {
    anchors-set: "points"
    anchors-points: list({ x: if m[x] == 8 && m[y] == 1 then c[x] + sz * (sn * o:nth(0) + cs * o:nth(1)) else 9999; y: c[y] + sz * (sn * o:nth(1) - cs * o:nth(0)); bearing: c[b] } for sz in list(list(a[x] for a in #scale::anchor(points)):nth(0)) for L in list(list({ x: a[x]; y: a[y]; b: a[bearing] } for a in #pick3::anchor(points))) for k in 0..count(L) / 4 - 1 for c in list(L:nth(4 * k)) for m in list(L:nth(4 * k + 1)) for sn in list(sin(c[b] * pi / 180)) for cs in list(cos(c[b] * pi / 180)) for o in list(list(0, 0.27)))
  }
  circulant#washBowl {
    vertices: 48
    steps: list(1)
    radius: list(a[x] for a in #scale::anchor(points)):nth(0) * 0.3 / 2
    aspect-x: 0.42 / 0.3
    filled: true
    paint: { fill: "#1d4a82"; fill-opacity: 1; stroke: "#bfd6f5"; stroke-width: 0.6 }
  }
  | anchorInstances#washBowlAt { anchors: #washBowlPts::anchor(points); instance-align: true }
  | placement#washBowlRow {}
  /* Kitchen and laundry units, every one that is clear but no more than two to a laundry; wardrobe shelves; the kitchen's sink in its second unit and hob in its fourth; a washing machine and a dryer in the laundry. */
  anchors#unitPts {
    anchors-set: "points"
    anchors-points: list({ x: if ok:nth(q + 0) == 1 && m[c] != 7 && (m[c] != 6 || nk < 2) then f0[ox] + f0[s] * (m[cx]) else 9999; y: f0[oy] + f0[s] * (m[cy]); bearing: m[b] } for f0 in list(var(frame)) for ok in list(list(a[x] for a in #modFit::anchor(points))) for ms in list(var(mods)) for m, q in ms for nk in list(count(list(q2 for m2, q2 in ms if q2 < q && m2[ri] == m[ri] && ok:nth(q2 + 0) == 1))))
  }
  circulant#unit.rect {
    aspect-x: list(a[x] for a in #scale::anchor(points)):nth(0) * 0.6 / 100
    aspect-y: list(a[x] for a in #scale::anchor(points)):nth(0) * 0.6 / 100
    paint: { fill: "#1d4a82"; fill-opacity: 1; stroke: "#bfd6f5"; stroke-width: 0.6 }
  }
  | anchorInstances#unitAt { anchors: #unitPts::anchor(points); instance-align: true }
  | placement#unitRow {}
  anchors#shelfPts {
    anchors-set: "points"
    anchors-points: list({ x: if ok:nth(q + 0) == 1 && m[c] == 7 then f0[ox] + f0[s] * (m[cx]) else 9999; y: f0[oy] + f0[s] * (m[cy]); bearing: m[b] } for f0 in list(var(frame)) for ok in list(list(a[x] for a in #modFit::anchor(points))) for ms in list(var(mods)) for m, q in ms for nk in list(count(list(q2 for m2, q2 in ms if q2 < q && m2[ri] == m[ri] && ok:nth(q2 + 0) == 1))))
  }
  circulant#shelf.rect {
    aspect-x: list(a[x] for a in #scale::anchor(points)):nth(0) * 0.6 / 100
    aspect-y: list(a[x] for a in #scale::anchor(points)):nth(0) * 0.46 / 100
    paint: { fill: "#1d4a82"; fill-opacity: 1; stroke: "#bfd6f5"; stroke-width: 0.6 }
  }
  | anchorInstances#shelfAt { anchors: #shelfPts::anchor(points); instance-align: true }
  | placement#shelfRow {}
  anchors#sinkPts {
    anchors-set: "points"
    anchors-points: list({ x: if ok:nth(q + 0) == 1 && m[c] == 2 && nk == 1 then f0[ox] + f0[s] * (m[cx]) else 9999; y: f0[oy] + f0[s] * (m[cy]); bearing: m[b] } for f0 in list(var(frame)) for ok in list(list(a[x] for a in #modFit::anchor(points))) for ms in list(var(mods)) for m, q in ms for nk in list(count(list(q2 for m2, q2 in ms if q2 < q && m2[ri] == m[ri] && ok:nth(q2 + 0) == 1))))
  }
  circulant#sink.rect {
    aspect-x: list(a[x] for a in #scale::anchor(points)):nth(0) * 0.46 / 100
    aspect-y: list(a[x] for a in #scale::anchor(points)):nth(0) * 0.38 / 100
    paint: { fill: "#1d4a82"; fill-opacity: 1; stroke: "#bfd6f5"; stroke-width: 0.9 }
  }
  | anchorInstances#sinkAt { anchors: #sinkPts::anchor(points); instance-align: true }
  | placement#sinkRow {}
  anchors#burnerPts {
    anchors-set: "points"
    anchors-points: list({ x: if ok:nth(q + 0) == 1 && m[c] == 2 && nk == 3 then f0[ox] + f0[s] * (m[cx] + bx) else 9999; y: f0[oy] + f0[s] * (m[cy] + bq) } for f0 in list(var(frame)) for ok in list(list(a[x] for a in #modFit::anchor(points))) for ms in list(var(mods)) for m, q in ms for nk in list(count(list(q2 for m2, q2 in ms if q2 < q && m2[ri] == m[ri] && ok:nth(q2 + 0) == 1))) for bx in list(-0.13, 0.13) for bq in list(-0.13, 0.13))
  }
  ring#burner {
    radius: list(a[x] for a in #scale::anchor(points)):nth(0) * 0.085
    filled: true
    paint: { fill: "#1d4a82"; fill-opacity: 1; stroke: "#bfd6f5"; stroke-width: 0.6 }
  }
  | anchorInstances#burnerAt { anchors: #burnerPts::anchor(points) }
  | placement#burnerRow {}
  anchors#drumPts {
    anchors-set: "points"
    anchors-points: list({ x: if ok:nth(q + 0) == 1 && m[c] == 6 && nk < 2 then f0[ox] + f0[s] * (m[cx]) else 9999; y: f0[oy] + f0[s] * (m[cy]) } for f0 in list(var(frame)) for ok in list(list(a[x] for a in #modFit::anchor(points))) for ms in list(var(mods)) for m, q in ms for nk in list(count(list(q2 for m2, q2 in ms if q2 < q && m2[ri] == m[ri] && ok:nth(q2 + 0) == 1))))
  }
  ring#drum {
    radius: list(a[x] for a in #scale::anchor(points)):nth(0) * 0.21
    filled: true
    paint: { fill: "#1d4a82"; fill-opacity: 1; stroke: "#bfd6f5"; stroke-width: 0.6 }
  }
  | anchorInstances#drumAt { anchors: #drumPts::anchor(points) }
  | placement#drumRow {}

  /* ── Room names ────────────────────────────────────────────────────────── */

  /* Whether each place is clear of the furniture and units, by room for a name; each room's name stands at its first clear place, or its middle. */
  anchors#labelFree {
    anchors-set: "points"
    anchors-points: list({ x: if all(abs(o[cx] - sp[x]) >= o[hx] + 0.75 || abs(o[cy] - sp[y]) >= o[hy] + 0.3 for o in ob) then 1 else 0; y: 0 } for ob in list(list(k for set in list(var(placed), var(mods)) for k in set)) for sp in var(label-spots))
  }
  anchors#roomPts {
    anchors-set: "points"
    anchors-points: list({ x: f0[ox] + f0[s] * (sp[x]); y: f0[oy] + f0[s] * (sp[y]) } for f0 in list(var(frame)) for fr in list(list(a[x] for a in #labelFree::anchor(points))) for ls in list(var(label-spots)) for q in 0..count(ls) / 9 - 1 for bk in list(list(k for k in 9 * q..9 * q + 8 if fr:nth(k + 0) == 1)) for sp in list(ls:nth(if count(bk) > 0 then bk:nth(0) else 9 * q)))
  }
  glyph#roomName { glyphs: var(room-names); font-size: 11; paint: { stroke: "#f2f6fc" } }
  | anchorInstances#roomNames { anchors: #roomPts::anchor(points) }
  | transform#roomNamesUp { transform-offset: { x: 0; y: 5 } }
  | placement#roomNamesRow {}
  #roomNames[instances] { slot: index; slots: count(self:all) }
  /* Each room's floor area, read by the names and the schedule. */
  anchors#areaTable { anchors-set: "points"; anchors-points: list({ x: ra; y: 0 } for ra in var(room-areas)) }
  glyph#roomArea {
    glyphs: list(round(10 * a[x]) / 10 + " m²" for a in #areaTable::anchor(points))
    font-size: 8.5
    paint: { stroke: "#8fb4e4" }
  }
  | anchorInstances#roomAreas { anchors: #roomPts::anchor(points) }
  | transform#roomAreasDown { transform-offset: { x: 0; y: -8 } }
  | placement#roomAreasRow {}
  #roomAreas[instances] { slot: index; slots: count(self:all) }
  /* The way in: an arrow outside the front door, pointing in, and the word. */
  anchors#entryMark {
    anchors-set: "points"
    anchors-points: list({ x: f0[ox] + f0[s] * (d[x] - d[nx] * 0.9); y: f0[oy] + f0[s] * (d[y] - d[ny] * 0.9); bearing: atan2(d[ny], d[nx]) * 180 / pi } for f0 in list(var(frame)) for d in var(doors) if d[ex] == 1 && d[w] == 1)
  }
  anchors#entryWord {
    anchors-set: "points"
    anchors-points: list({ x: f0[ox] + f0[s] * (d[x] - d[nx] * 1.7); y: f0[oy] + f0[s] * (d[y] - d[ny] * 1.7) - 3 } for f0 in list(var(frame)) for d in var(doors) if d[ex] == 1 && d[w] == 1)
  }
  circulant#entryArrow {
    vertices: 3
    steps: list(1)
    phase: 90
    radius: 7
    aspect-x: 0.8
    filled: true
    paint: { fill: "#e9f1fc"; fill-opacity: 1; stroke: "#e9f1fc"; stroke-width: 0.6 }
  }
  | anchorInstances#entryArrows { anchors: #entryMark::anchor(points); instance-align: true }
  | placement#entryArrowRow {}
  glyph#entryLabel { glyphs: list("ENTRANCE"); font-size: 8; paint: { stroke: "#cfe0f7" } }
  | anchorInstances#entryLabels { anchors: #entryWord::anchor(points) }
  | placement#entryLabelRow {}
  /* The dimensions' lengths, along the top and down the left. */
  anchors#dimValues {
    anchors-set: "points"
    anchors-points: list({ x: u; y: 0 } for dm in list(var(dims)) for set in list(list(dm[xd]:nth(q + 1) - dm[xd]:nth(q + 0) for q in 0..count(dm[xd]) - 2 if dm[xd]:nth(q + 1) - dm[xd]:nth(q + 0) >= 0.9), list(dm[wd])) for u in set)
  }
  anchors#dimSideValues {
    anchors-set: "points"
    anchors-points: list({ x: u; y: 0 } for dm in list(var(dims)) for set in list(list(dm[yd]:nth(q + 1) - dm[yd]:nth(q + 0) for q in 0..count(dm[yd]) - 2 if dm[yd]:nth(q + 1) - dm[yd]:nth(q + 0) >= 0.9), list(dm[dd])) for u in set)
  }
  /* ── The sheet: grid, border and title column ──────────────────────────── */

  /* A metre grid over the drawing area, on the house's own setting-out, stronger every 5 m. */
  anchors#gridPts {
    anchors-set: "points"
    anchors-points: list(pt for f0 in list(var(frame)) for k in list(k2 for k2 in -80..80 if (k2 % 5 != 0) && f0[ox] + f0[s] * k2 > -577 && f0[ox] + f0[s] * k2 < 318) for pt in list({ x: f0[ox] + f0[s] * k; y: -417 }, { x: f0[ox] + f0[s] * k; y: 417 }))
  }
  anchors#gridRowPts {
    anchors-set: "points"
    anchors-points: list(pt for f0 in list(var(frame)) for k in list(k2 for k2 in -80..80 if (k2 % 5 != 0) && f0[oy] + f0[s] * k2 > -417 && f0[oy] + f0[s] * k2 < 417) for pt in list({ x: -577; y: f0[oy] + f0[s] * k }, { x: 318; y: f0[oy] + f0[s] * k }))
  }
  anchors#gridMajorPts {
    anchors-set: "points"
    anchors-points: list(q for f0 in list(var(frame)) for k in list(k2 * 5 for k2 in -16..16) for vx in list(f0[ox] + f0[s] * k) for vy in list(f0[oy] + f0[s] * k) for set in list((if vx > -577 && vx < 318 then list({ x: vx; y: -417 }, { x: vx; y: 417 }) else list()), (if vy > -417 && vy < 417 then list({ x: -577; y: vy }, { x: 318; y: vy }) else list())) for q in set)
  }
  connect#grid {
    anchors: #gridPts::anchor(points), #gridRowPts::anchor(points)
    connect-jumps: list(1)
    connect-group: 2
    connect-wrap: false
    paint: { stroke: "#1f4679"; stroke-width: 0.5 }
  }
  | placement#gridRow {}
  connect#gridMajor {
    anchors: #gridMajorPts::anchor(points)
    connect-jumps: list(1)
    connect-group: 2
    connect-wrap: false
    paint: { stroke: "#27548d"; stroke-width: 0.8 }
  }
  | placement#gridMajorRow {}

  /* The border: a heavy rule and a fine one inside it; the title column's rules. */
  circulant#borderOuter.rect {
    aspect-x: 11.64
    aspect-y: 8.44
    filled: false
    paint: { fill-opacity: 0; stroke: "#c9dcf5"; stroke-width: 1.6 }
  }
  | placement#borderOuterRow {}
  circulant#borderInner.rect {
    aspect-x: 11.54
    aspect-y: 8.34
    filled: false
    paint: { fill-opacity: 0; stroke: "#8fb4e4"; stroke-width: 0.6 }
  }
  | placement#borderInnerRow {}
  anchors#rulePts {
    anchors-set: "points"
    anchors-points: list({ x: 322; y: -417 }, { x: 322; y: 417 }, { x: 322; y: 300 }, { x: 577; y: 300 }, { x: 322; y: 40 }, { x: 577; y: 40 }, { x: 322; y: -28 }, { x: 577; y: -28 }, { x: 322; y: -205 }, { x: 577; y: -205 }, { x: 322; y: -330 }, { x: 577; y: -330 }, { x: 449; y: -330 }, { x: 449; y: -205 })
  }
  connect#rules {
    anchors: #rulePts::anchor(points)
    connect-jumps: list(1)
    connect-group: 2
    connect-wrap: false
    paint: { stroke: "#8fb4e4"; stroke-width: 0.6 }
  }
  | placement#rulesRow {}

  /* ── Dimensions ────────────────────────────────────────────────────────── */

  /* Chains of dimensions along the top and left: the body's room walls on its north and west faces,
     then the whole house, outer face to outer face; extension lines down to the house, and a tick
     where each dimension ends. */
  anchors#dimLinePts {
    anchors-set: "points"
    anchors-points: list(list({ x: dm[ox] + dm[s] * dm[xd]:nth(0); y: dm[yt] }, { x: dm[ox] + dm[s] * dm[xd]:nth(count(dm[xd]) - 1); y: dm[yt] }, { x: dm[lx]; y: dm[yo] }, { x: dm[hx]; y: dm[yo] }, { x: dm[xt]; y: dm[oy] + dm[s] * dm[yd]:nth(0) }, { x: dm[xt]; y: dm[oy] + dm[s] * dm[yd]:nth(count(dm[yd]) - 1) }, { x: dm[xo]; y: dm[ly] }, { x: dm[xo]; y: dm[hy] }) for dm in list(var(dims)))
  }
  connect#dimLines {
    anchors: #dimLinePts::anchor(points)
    connect-jumps: list(1)
    connect-group: 2
    connect-wrap: false
    paint: { stroke: "#a9c6ef"; stroke-width: 0.7 }
  }
  | placement#dimLinesRow {}
  anchors#dimTickPts {
    anchors-set: "points"
    anchors-points: list({ x: p[x] + d * 4; y: p[y] + d * 4 } for dm in list(var(dims)) for set in list(list({ x: dm[ox] + dm[s] * u; y: dm[yt] } for u in (dm[xd])), list({ x: dm[lx]; y: dm[yo] }, { x: dm[hx]; y: dm[yo] }), list({ x: dm[xt]; y: dm[oy] + dm[s] * u } for u in (dm[yd])), list({ x: dm[xo]; y: dm[ly] }, { x: dm[xo]; y: dm[hy] })) for p in set for d in list(-1, 1))
  }
  connect#dimTicks {
    anchors: #dimTickPts::anchor(points)
    connect-jumps: list(1)
    connect-group: 2
    connect-wrap: false
    paint: { stroke: "#e9f1fc"; stroke-width: 1.2 }
  }
  | placement#dimTicksRow {}
  anchors#dimExtPts {
    anchors-set: "points"
    anchors-points: list(pt for dm in list(var(dims)) for set in list(list({ x: dm[ox] + dm[s] * u; y: dm[yt] + 4 } for u in (dm[xd])), list({ x: dm[lx]; y: dm[yo] + 4 }, { x: dm[hx]; y: dm[yo] + 4 })) for k in set for pt in list({ x: k[x]; y: dm[top] }, k))
  }
  anchors#dimExtLeftPts {
    anchors-set: "points"
    anchors-points: list(pt for dm in list(var(dims)) for set in list(list({ x: dm[xt] - 4; y: dm[oy] + dm[s] * u } for u in (dm[yd])), list({ x: dm[xo] - 4; y: dm[ly] }, { x: dm[xo] - 4; y: dm[hy] })) for k in set for pt in list({ x: dm[left]; y: k[y] }, k))
  }
  connect#dimExt {
    anchors: #dimExtPts::anchor(points), #dimExtLeftPts::anchor(points)
    connect-jumps: list(1)
    connect-group: 2
    connect-wrap: false
    paint: { stroke: "#5f8cc6"; stroke-width: 0.5 }
  }
  | placement#dimExtRow {}
  /* The lengths, in millimetres, over the middle of each; those under 0.9 m are left to the ticks. */
  anchors#dimTextPts {
    anchors-set: "points"
    anchors-points: list(pt for dm in list(var(dims)) for set in list(list({ x: dm[ox] + dm[s] * (dm[xd]:nth(q + 0) + dm[xd]:nth(q + 1)) / 2; y: dm[yt] + 8; bearing: 90 } for q in 0..count(dm[xd]) - 2 if dm[xd]:nth(q + 1) - dm[xd]:nth(q + 0) >= 0.9), list({ x: (dm[lx] + dm[hx]) / 2; y: dm[yo] + 8; bearing: 90 })) for pt in set)
  }
  glyph#dimText {
    glyphs: list(round(1000 * a[x]) + "" for a in #dimValues::anchor(points))
    font-size: 9
    paint: { stroke: "#cfe0f7" }
  }
  | anchorInstances#dimTexts { anchors: #dimTextPts::anchor(points) }
  | placement#dimTextsRow {}
  #dimTexts[instances] { slot: index; slots: count(self:all) }
  anchors#dimSideTextPts {
    anchors-set: "points"
    anchors-points: list(pt for dm in list(var(dims)) for set in list(list({ x: dm[xt] - 8; y: dm[oy] + dm[s] * (dm[yd]:nth(q + 0) + dm[yd]:nth(q + 1)) / 2; bearing: 180 } for q in 0..count(dm[yd]) - 2 if dm[yd]:nth(q + 1) - dm[yd]:nth(q + 0) >= 0.9), list({ x: dm[xo] - 8; y: (dm[ly] + dm[hy]) / 2; bearing: 180 })) for pt in set)
  }
  glyph#dimSideText {
    glyphs: list(round(1000 * a[x]) + "" for a in #dimSideValues::anchor(points))
    font-size: 9
    paint: { stroke: "#cfe0f7" }
  }
  | anchorInstances#dimSideTexts { anchors: #dimSideTextPts::anchor(points); instance-align: true }
  | placement#dimSideTextsRow {}
  #dimSideTexts[instances] { slot: index; slots: count(self:all) }

  /* ── The title column ──────────────────────────────────────────────────── */

  glyph#series {
    glyphs: list("DWELLING STUDIES  ·  PLATE " + var(plate-seed))
    font-size: 9
    paint: { stroke: "#8fb4e4" }
  }
  | transform#seriesAt { transform-offset: { x: 449; y: 384 } }
  | placement#seriesRow {}
  glyph#title { glyphs: list(var(house-name)); font-size: 25; paint: { stroke: "#f2f6fc" } }
  | transform#titleAt { transform-offset: { x: 449; y: 348 } }
  | placement#titleRow {}
  glyph#subtitle { glyphs: list("GROUND FLOOR PLAN"); font-size: 11; paint: { stroke: "#cfe0f7" } }
  | transform#subtitleAt { transform-offset: { x: 449; y: 320 } }
  | placement#subtitleRow {}
  glyph#scheduleHead { glyphs: list("ROOM SCHEDULE"); font-size: 9; paint: { stroke: "#8fb4e4" } }
  | transform#scheduleHeadAt { transform-offset: { x: 449; y: 280 } }
  | placement#scheduleHeadRow {}
  /* The schedule: every room, living rooms first, bedrooms last, its name and floor area. */
  anchors#schedulePts {
    anchors-set: "points"
    anchors-points: list({ x: 0; y: 258 - min(15, 214 / n) * q } for n in list(count(var(rooms))) for q in 0..n - 1)
  }
  glyph#scheduleName {
    glyphs: list(nm for rn in list(var(room-names)) for od in list(var(order)) for p, q in var(rooms) for nm in list(rn:nth(q + 0)) order by 100 * od:nth(p[c] + 0) + q asc)
    font-size: 9
    paint: { stroke: "#e9f1fc" }
  }
  | anchorInstances#scheduleNames { anchors: #schedulePts::anchor(points) }
  | transform#scheduleNamesAt { transform-offset: { x: 395; y: 0 } }
  | placement#scheduleNamesRow {}
  #scheduleNames[instances] { slot: index; slots: count(self:all) }
  glyph#scheduleArea {
    glyphs: list(round(10 * ar:nth(q + 0)) / 10 + " m²" for ar in list(list(a[x] for a in #areaTable::anchor(points))) for od in list(var(order)) for p, q in var(rooms) order by 100 * od:nth(p[c] + 0) + q asc)
    font-size: 9
    paint: { stroke: "#a9c6ef" }
  }
  | anchorInstances#scheduleAreas { anchors: #schedulePts::anchor(points) }
  | transform#scheduleAreasAt { transform-offset: { x: 527; y: 0 } }
  | placement#scheduleAreasRow {}
  #scheduleAreas[instances] { slot: index; slots: count(self:all) }
  glyph#areaHead { glyphs: list("TOTAL FLOOR AREA"); font-size: 9; paint: { stroke: "#8fb4e4" } }
  | transform#areaHeadAt { transform-offset: { x: 449; y: 22 } }
  | placement#areaHeadRow {}
  glyph#areaTotal {
    glyphs: list(round(10 * sum(a[x] for a in #areaTable::anchor(points))) / 10 + " m²")
    font-size: 20
    paint: { stroke: "#f2f6fc" }
  }
  | transform#areaTotalAt { transform-offset: { x: 449; y: -4 } }
  | placement#areaTotalRow {}

  /* North point: a ring, a needle and N; then a five-metre scale bar. */
  ring#compass { radius: 24; filled: false; paint: { fill-opacity: 0; stroke: "#a9c6ef"; stroke-width: 0.8 } }
  | transform#compassAt { transform-offset: { x: 449; y: -92 } }
  | placement#compassRow {}
  circulant#needle {
    vertices: 3
    steps: list(1)
    phase: 90
    radius: 20
    aspect-x: 0.32
    filled: true
    paint: { fill: "#e9f1fc"; fill-opacity: 1; stroke: "#e9f1fc"; stroke-width: 0.6 }
  }
  | transform#needleAt { transform-offset: { x: 449; y: -88 } }
  | placement#needleRow {}
  glyph#north { glyphs: list("N"); font-size: 12; paint: { stroke: "#f2f6fc" } }
  | transform#northAt { transform-offset: { x: 449; y: -52 } }
  | placement#northRow {}
  anchors#scaleBarPts {
    anchors-set: "points"
    anchors-points: list({ x: 449 + sc[x] * (q - 2); y: -160 } for sc in list(list({ x: a[x] } for a in #scale::anchor(points)):nth(0)) for q in 0..4 by 2)
  }
  anchors#scaleGapPts {
    anchors-set: "points"
    anchors-points: list({ x: 449 + sc[x] * (q - 2); y: -160 } for sc in list(list({ x: a[x] } for a in #scale::anchor(points)):nth(0)) for q in list(1, 3))
  }
  circulant#scaleBlock.rect {
    aspect-x: list(a[x] for a in #scale::anchor(points)):nth(0) / 100
    aspect-y: 0.07
    paint: { fill: "#e9f1fc"; fill-opacity: 1; stroke: "#e9f1fc"; stroke-width: 0.6 }
  }
  | anchorInstances#scaleBlocks { anchors: #scaleBarPts::anchor(points) }
  | placement#scaleBlocksRow {}
  circulant#scaleGap.rect {
    aspect-x: list(a[x] for a in #scale::anchor(points)):nth(0) / 100
    aspect-y: 0.07
    paint: { fill-opacity: 0; stroke: "#e9f1fc"; stroke-width: 0.6 }
  }
  | anchorInstances#scaleGaps { anchors: #scaleGapPts::anchor(points) }
  | placement#scaleGapsRow {}
  anchors#scaleLabelPts {
    anchors-set: "points"
    anchors-points: list({ x: 449 + sc[x] * (q - 2.5); y: -176 } for sc in list(list({ x: a[x] } for a in #scale::anchor(points)):nth(0)) for q in list(0, 1, 2, 5))
  }
  glyph#scaleLabel { glyphs: list("0", "1", "2", "5 m"); font-size: 9; paint: { stroke: "#a9c6ef" } }
  | anchorInstances#scaleLabels { anchors: #scaleLabelPts::anchor(points) }
  | placement#scaleLabelsRow {}
  #scaleLabels[instances] { slot: index; slots: count(self:all) }

  /* The drawing's particulars. */
  anchors#notePts {
    anchors-set: "points"
    anchors-points: list({ x: 386; y: -232 }, { x: 386; y: -256 }, { x: 513; y: -232 }, { x: 513; y: -256 }, { x: 386; y: -290 }, { x: 386; y: -314 }, { x: 513; y: -290 }, { x: 513; y: -314 }, { x: 449; y: -360 }, { x: 449; y: -386 })
  }
  glyph#note {
    glyphs: list("DRAWING", "A-" + (100 + var(plate-seed)), "SCALE AT A3", "1 : " + 5 * round(2857 / list(a[x] for a in #scale::anchor(points)):nth(0) / 5), "BEDROOMS", "" + count(list(p for p in var(rooms) if p[c] == 8 || p[c] == 11)), "BATHROOMS", "" + count(list(p for p in var(rooms) if p[c] == 4 || p[c] == 5)), "SINGLE STOREY", "SETTING-OUT GRID 1 M")
    font-size: 10
    paint: { stroke: "#e9f1fc" }
  }
  | anchorInstances#notes { anchors: #notePts::anchor(points) }
  | placement#notesRow {}
  #notes[instances] { slot: index; slots: count(self:all); font-size: if index % 2 == 0 && index < 8 then 8 else 12 }

  output#plan {
    items: #sheetRow, #floorRow, #wallsRow, #glassRow, #leafLinesRow, #swingsRow, #rugRow, #sofaRow, #sofaBackRow, #cushionRow, #lowTableRow, #diningTableRow, #chairRow, #bedDoubleRow, #duvetDoubleRow, #bedSingleRow, #duvetSingleRow, #pillowRow, #bedsideRow, #wardrobeRow, #railRow, #islandRow, #tubRow, #tubBasinRow, #cisternRow, #bowlRow, #vanityRow, #washBowlRow, #unitRow, #shelfRow, #sinkRow, #burnerRow, #drumRow, #roomNamesRow, #roomAreasRow, #entryArrowRow, #entryLabelRow, #dimExtRow, #dimLinesRow, #dimTicksRow, #dimTextsRow, #dimSideTextsRow, #borderOuterRow, #borderInnerRow, #rulesRow, #seriesRow, #titleRow, #subtitleRow, #scheduleHeadRow, #scheduleNamesRow, #scheduleAreasRow, #areaHeadRow, #areaTotalRow, #compassRow, #needleRow, #northRow, #scaleBlocksRow, #scaleGapsRow, #scaleLabelsRow, #notesRow
  }
}
`;export{n as default};
