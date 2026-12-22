// A bald, faceless figure in a suit, built from signed distance functions rather than a downloaded mesh: no asset, no licence question,
// and every proportion is a number that can be tuned. Units are metres; origin at the base of the neck, +y up, +z toward the viewer.
// Pure functions only, so the same file runs in a Web Worker, in the page and in Node (for the preview renderer).

// ---------- small SDF toolkit (scalar arguments, no allocations in the hot path) ----------
const len3 = (x, y, z) => Math.sqrt(x * x + y * y + z * z)
function ell(px, py, pz, rx, ry, rz) { // ellipsoid, the usual bound
  const k0 = len3(px / rx, py / ry, pz / rz), k1 = len3(px / (rx * rx), py / (ry * ry), pz / (rz * rz))
  return k1 === 0 ? -Math.min(rx, ry, rz) : k0 * (k0 - 1) / k1
}
function cap(px, py, pz, ax, ay, az, bx, by, bz, r) { // capsule
  const pax = px - ax, pay = py - ay, paz = pz - az, bax = bx - ax, bay = by - ay, baz = bz - az
  const h = Math.max(0, Math.min(1, (pax * bax + pay * bay + paz * baz) / (bax * bax + bay * bay + baz * baz)))
  return len3(pax - bax * h, pay - bay * h, paz - baz * h) - r
}
function rbox(px, py, pz, bx, by, bz, r) { // rounded box
  const qx = Math.abs(px) - bx + r, qy = Math.abs(py) - by + r, qz = Math.abs(pz) - bz + r
  return len3(Math.max(qx, 0), Math.max(qy, 0), Math.max(qz, 0)) + Math.min(Math.max(qx, qy, qz), 0) - r
}
const sph = (px, py, pz, cx, cy, cz, r) => len3(px - cx, py - cy, pz - cz) - r
function smin(a, b, k) { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k * .25 }
const smax = (a, b, k) => -smin(-a, -b, k)
const sstep = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t) }
const lerp = (a, b, t) => a + (b - a) * t

// ---------- anatomy ----------
// Head proportions follow an adult male; the face is deliberately smooth, with no eyes, nose or mouth, and the head is bald.
const CR = { x: 0, y: .212, z: -.016 }           // cranium centre
const CRR = { x: .075, y: .082, z: .097 }         // cranium radii

function skin(x, y, z) {
  const ax = Math.abs(x) // the face is symmetric; mirror once
  let d = ell(x - CR.x, y - CR.y, z - CR.z, CRR.x, CRR.y, CRR.z)
  d = smin(d, ell(x, y - .150, z - .016, .061, .08, .072), .03)                       // mid and lower face: a long oval
  d = smin(d, cap(ax, y, z, .05, .128, -.012, .02, .083, .047, .013), .02)            // jaw line: narrow, tapering to the chin
  d = smin(d, ell(x, y - .084, z - .056, .022, .019, .018), .016)                     // chin
  // ears: tilted back a little, with the bowl pressed in
  const ey = y - .155, ez = z + .012, c = Math.cos(-.16), s = Math.sin(-.16), ry = ey * c - ez * s, rz = ey * s + ez * c
  const ex = ax - .072 + rz * .4
  let ear = ell(ex, ry, rz, .008, .028, .017)
  ear = smax(ear, -ell(ex - .006, ry + .002, rz - .002, .005, .019, .01), .004)
  d = smin(d, ear, .008)
  // neck, with the larynx
  d = smin(d, cap(x, y, z, 0, -.06, -.014, 0, .15, -.03, .05), .03)
  d = smin(d, sph(x, y, z, 0, .09, .036, .011), .012)
  return d
}

// A dress shirt (the torso surface) with a collar and tie, under an open suit jacket.
function tee(x, y, z) {
  const ax = Math.abs(x); y -= .035                                                    // a shorter neck: the chest rises, the shoulders stay
  let d = rbox(x, y + .255, z + .012, .15, .2, .082, .07)                               // ribcage: a broad, flat front
  d = smin(d, ell(x, y + .07, z + .03, .12, .07, .07), .06)                              // upper back and collarbones
  d = smin(d, cap(ax, y, z, .03, -.01, -.028, .155, -.09, -.022, .04), .05)            // trapezius, sloping down from the neck
  d = smin(d, sph(ax, y, z, .175, -.12, -.012, .05), .05)                              // deltoids
  d = smin(d, cap(ax, y, z, .19, -.125, -.012, .205, -.495, -.026, .046), .02)             // upper arms
  d -= .004                                                                            // the fabric sits off the body
  d += .0012 * Math.sin(x * 55 + y * 38) * sstep(-.1, -.34, y)                         // a soft drape low on the chest
  return d
}
function blazer(x, y, z, t) {
  const ax = Math.abs(x)
  let d = t - .009                                                                     // a layer over the shirt
  const vh = lerp(0, .046, sstep(-.24, .03, y))                                        // the open front, a long V to the button
  d = smax(d, Math.min(vh - ax, z), .004)
  const lapel = sstep(0, .004, ax - vh) * (1 - sstep(.034, .044, ax - vh)) * sstep(-.24, -.18, y) * (1 - sstep(.02, .05, y)) * sstep(0, .02, z)
  d -= .004 * lapel                                                                    // the lapels stand off the chest
  // the collar: a band around the back and sides of the neck, rising toward the back
  const r = Math.hypot(x, z + .02), collar = Math.max(Math.abs(r - .061) - .005, y - lerp(.03, .078, sstep(.03, -.05, z)), -.01 - y, z - .02)
  return smin(d, collar, .01)
}

// The shirt collar: a band standing up around the neck, open at the front, with two points turned down onto the chest.
function collar(x, y, z) {
  const ax = Math.abs(x), r = Math.hypot(x, z + .017)
  let d = Math.max(Math.abs(r - .056) - .0035, y - .044, -.004 - y)
  d = smax(d, -Math.max(lerp(.004, .013, sstep(.044, -.004, y)) - ax, .03 - z), .002)   // the gap where it closes over the knot
  return smin(d, cap(ax, y, z, .009, .008, .05, .027, -.02, .064, .0045), .006)       // collar points
}
// The tie: a knot under the collar and a blade that lies on the shirt, widening down to a point and disappearing under the jacket.
function tie(x, y, z, t) {
  const ax = Math.abs(x), w = Math.min(lerp(.008, .02, sstep(-.01, -.17, y)), (y + .25) * .5)
  const blade = smax(t - .0065, Math.max(ax - w, y + .004, -.25 - y), .002)
  return smin(blade, ell(x, y - .01, z - .047, .011, .012, .009), .004)
}

/** Distance to the whole bust. */
export function sdf(x, y, z) {
  let d = skin(x, y, z)
  if (y < .12) { const t = tee(x, y, z); d = Math.min(d, t, blazer(x, y, z, t), collar(x, y, z), tie(x, y, z, t)) }
  return d
}

/** Which part a surface point belongs to: 0 skin, 1 tie, 2 shirt, 3 shirt collar, 6 jacket. */
export function partAt(x, y, z) {
  if (y >= .12) return 0
  const t = tee(x, y, z), parts = [[skin(x, y, z), 0], [tie(x, y, z, t), 1], [t, 2], [collar(x, y, z), 3], [blazer(x, y, z, t), 6]]
  return parts.reduce((a, b) => b[0] < a[0] ? b : a)[1]
}

function normal(x, y, z, out) {
  const e = .0006
  // tetrahedral gradient: four evaluations
  const a = sdf(x + e, y - e, z - e), b = sdf(x - e, y - e, z + e), c = sdf(x - e, y + e, z - e), d = sdf(x + e, y + e, z + e)
  const nx = a - b - c + d, ny = -a - b + c + d, nz = -a + b - c + d, l = len3(nx, ny, nz) || 1
  out[0] = nx / l; out[1] = ny / l; out[2] = nz / l
}

// Seeded random numbers, so the bust is the same on every visit.
export function rng(seed) { let s = seed >>> 0; return () => { s += 0x6D2B79F5; let t = s; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296 } }

export const BOX = { x0: -.25, x1: .25, y0: -.3, y1: .34, z0: -.15, z1: .14 }

/**
 * Sample `count` dots on the surface. Returns flat arrays:
 * pos (xyz), nor (xyz), shade (ridge -1..1, occlusion 0..1), part, rand.
 */
export function buildBust(count, seed = 7, onProgress = null) {
  const R = rng(seed), n = [0, 0, 0]
  // 1. Candidates: random points near the surface, projected onto it with a few Newton steps along the gradient.
  const CAND = count * 3, cp = new Float32Array(CAND * 3), cn = new Float32Array(CAND * 3), cpart = new Uint8Array(CAND)
  let got = 0
  while (got < CAND) {
    // nearly half the candidates come from around the head; the rest from the whole bust
    const head = R() < .45
    let x = head ? lerp(-.11, .11, R()) : lerp(BOX.x0, BOX.x1, R()), y = head ? lerp(.05, BOX.y1, R()) : lerp(BOX.y0, BOX.y1, R()), z = lerp(BOX.z0, BOX.z1, R())
    let d = sdf(x, y, z)
    if (Math.abs(d) > .03) continue
    for (let i = 0; i < 4 && Math.abs(d) > 1e-5; i++) { normal(x, y, z, n); x -= n[0] * d; y -= n[1] * d; z -= n[2] * d; d = sdf(x, y, z) }
    if (Math.abs(d) > 2e-4 || y < BOX.y0 || y > BOX.y1) continue
    normal(x, y, z, n)
    const part = partAt(x, y, z)
    // The camera sees the front: thin out what faces away, keep a little for depth when the head turns.
    const keep = n[2] < -.35 ? .3 : n[2] < 0 ? .6 : 1
    if (R() > keep) continue
    cp.set([x, y, z], got * 3); cn.set(n, got * 3); cpart[got] = part; got++
    if (onProgress && got % 4096 === 0) onProgress(got / CAND * .7) // sampling is ~70% of the work
  }
  // 2. Even it out with a voxel cap, so convex areas that catch more candidates do not glow brighter than the rest.
  const VOX = .011, cells = new Map(), cell = new Int32Array(CAND)
  for (let i = 0; i < CAND; i++) {
    const k = (Math.floor(cp[i * 3] / VOX) + 512) * 1048576 + (Math.floor(cp[i * 3 + 1] / VOX) + 512) * 1024 + (Math.floor(cp[i * 3 + 2] / VOX) + 512)
    let id = cells.get(k); if (id === undefined) { id = cells.size; cells.set(k, id) } cell[i] = id
  }
  // Detail areas get a higher share: the smooth face, the collar and the tie read best with more dots.
  const weight = i => {
    const y = cp[i * 3 + 1], z = cp[i * 3 + 2], p = cpart[i]
    if (p === 3) return 1.8
    if (p === 1) return 1.4
    if (p === 0 && y > .07 && z > .02) return 2
    if (p === 6) return .3
    if (p === 2) return .9
    return 1
  }
  const order = Array.from({ length: CAND }, (_, i) => i)
  for (let i = CAND - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [order[i], order[j]] = [order[j], order[i]] }
  // parts weighted under 1 are thinned per point, so large low-detail areas (the blazer) cannot crowd out the face
  const thin = new Float32Array(CAND).map(() => R())
  const per = new Map(), keep = []
  let cap0 = 1
  for (;; cap0++) {
    per.clear(); keep.length = 0
    for (const i of order) { const w = weight(i); if (w < 1 && thin[i] > w) continue; const c = cell[i], lim = Math.max(1, Math.round(cap0 * w)), u = per.get(c) || 0; if (u < lim) { per.set(c, u + 1); keep.push(i) } }
    if (keep.length >= count || cap0 > 40) break
  }
  keep.length = Math.min(keep.length, count)
  const N = keep.length
  const pos = new Float32Array(N * 3), nor = new Float32Array(N * 3), shade = new Float32Array(N * 2), part = new Float32Array(N), rand = new Float32Array(N)
  // 3. Shading read off the distance field: occlusion from steps along the normal, convexity from the Laplacian.
  onProgress && onProgress(.72)
  for (let d = 0; d < N; d++) {
    if (onProgress && d % 4096 === 0) onProgress(.72 + d / N * .27)
    const i = keep[d], x = cp[i * 3], y = cp[i * 3 + 1], z = cp[i * 3 + 2], nx = cn[i * 3], ny = cn[i * 3 + 1], nz = cn[i * 3 + 2]
    let ao = 0, w = 1
    for (let k = 1; k <= 5; k++) { const h = .006 * k; ao += (h - sdf(x + nx * h, y + ny * h, z + nz * h)) * w; w *= .6 }
    const e = .008, lap = (sdf(x + e, y, z) + sdf(x - e, y, z) + sdf(x, y + e, z) + sdf(x, y - e, z) + sdf(x, y, z + e) + sdf(x, y, z - e)) / (e * e)
    pos.set([x, y, z], d * 3); nor.set([nx, ny, nz], d * 3)
    shade[d * 2] = Math.tanh((lap - 26) / 70)
    shade[d * 2 + 1] = Math.max(0, Math.min(1, 1 - ao * 34))
    part[d] = cpart[i]; rand[d] = R()
  }
  return { pos, nor, shade, part, rand, count: N }
}
