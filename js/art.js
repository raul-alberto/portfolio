// Original illustrations for each project and interest, drawn on a 16:9 canvas.
// They are diagrams of how each project works, not screenshots, and every surface that shows one says so.
// draw(ctx, t): logical space is 1600x900; t (seconds) drives the small hover animations.

const C = {
  bg: '#111113', bg2: '#151517', ink: '#ededeb', mute: '#8a8a88', dim: 'rgba(237,237,235,.16)', faint: 'rgba(237,237,235,.07)',
  violet: '#896ede', deep: '#361968', red: '#f64763',
}
const SANS = 'Geist, system-ui, sans-serif', SERIF = 'Newsreader, Georgia, serif'

const rr = (c, x, y, w, h, r) => { c.beginPath(); c.roundRect(x, y, w, h, r) }
const line = (c, pts, stroke, width = 2, dash = []) => {
  c.save(); c.setLineDash(dash); c.strokeStyle = stroke; c.lineWidth = width; c.beginPath()
  pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.stroke(); c.restore()
}
const text = (c, s, x, y, font, color, align = 'left', track = 0) => {
  c.font = font; c.fillStyle = color; c.textAlign = align; c.textBaseline = 'alphabetic'
  if ('letterSpacing' in c) c.letterSpacing = track + 'px'
  c.fillText(s, x, y)
  if ('letterSpacing' in c) c.letterSpacing = '0px'
}
const box = (c, x, y, w, h, { fill = '#18181b', stroke = C.dim, r = 14, dash = [], width = 2 } = {}) => {
  rr(c, x, y, w, h, r); if (fill) { c.fillStyle = fill; c.fill() }
  if (stroke) { c.save(); c.setLineDash(dash); c.strokeStyle = stroke; c.lineWidth = width; c.stroke(); c.restore() }
}
const dot = (c, x, y, r, fill) => { c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fillStyle = fill; c.fill() }
const arrowHead = (c, x, y, ang, size, color) => {
  c.save(); c.translate(x, y); c.rotate(ang); c.beginPath(); c.moveTo(0, 0); c.lineTo(-size, -size * .55); c.lineTo(-size, size * .55); c.closePath()
  c.fillStyle = color; c.fill(); c.restore()
}
// a dot travelling along a polyline, phase 0..1
const along = (pts, p) => {
  const seg = []; let L = 0
  for (let i = 1; i < pts.length; i++) { const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); seg.push(d); L += d }
  let k = (((p % 1) + 1) % 1) * L
  for (let i = 0; i < seg.length; i++) {
    if (k <= seg[i]) { const f = k / seg[i]; return [pts[i][0] + (pts[i + 1][0] - pts[i][0]) * f, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * f] }
    k -= seg[i]
  }
  return pts[pts.length - 1]
}

function base(c, { glow = true, num, kind = 'Project', title } = {}) {
  c.fillStyle = glow ? C.bg : C.bg2; c.fillRect(0, 0, 1600, 900)
  if (glow) {
    let g = c.createRadialGradient(1320, 120, 0, 1320, 120, 950)
    g.addColorStop(0, 'rgba(54,25,104,.62)'); g.addColorStop(1, 'rgba(54,25,104,0)'); c.fillStyle = g; c.fillRect(0, 0, 1600, 900)
    g = c.createRadialGradient(160, 900, 0, 160, 900, 700)
    g.addColorStop(0, 'rgba(137,110,222,.10)'); g.addColorStop(1, 'rgba(137,110,222,0)'); c.fillStyle = g; c.fillRect(0, 0, 1600, 900)
  }
  c.strokeStyle = 'rgba(255,255,255,.028)'; c.lineWidth = 1; c.beginPath()
  for (let x = 50; x < 1600; x += 50) { c.moveTo(x + .5, 0); c.lineTo(x + .5, 900) }
  for (let y = 50; y < 900; y += 50) { c.moveTo(0, y + .5); c.lineTo(1600, y + .5) }
  c.stroke()
  const tag = (num ? num + '  ·  ' : '') + kind.toUpperCase()
  text(c, tag, 64, 96, `500 24px ${SANS}`, C.mute, 'left', 4)
  if (title) text(c, title, 64, 836, `500 40px ${SANS}`, C.ink, 'left', -.6)
}

/* ---------- projects ---------- */
function clipPatch(c, t) {
  // clipboard holding a patch
  box(c, 150, 200, 400, 520, { fill: '#17171a', r: 22 })
  box(c, 290, 176, 120, 50, { fill: '#232327', stroke: C.dim, r: 12 })
  const rows = [['', .55], ['-', .7], ['-', .5], ['+', .78], ['+', .62], ['', .4], ['', .66], ['+', .5]]
  rows.forEach(([s, w], i) => {
    const y = 290 + i * 50, col = s === '-' ? 'rgba(246,71,99,.55)' : s === '+' ? C.violet : C.dim
    if (s) text(c, s, 190, y + 13, `500 28px ${SANS}`, col)
    rr(c, 228, y, 280 * w, 14, 7); c.fillStyle = s ? col : C.faint; c.fill()
  })
  // flow: clipboard -> preview -> confirm -> files
  const path = [[560, 460], [1250, 460]]
  line(c, path, C.dim, 2, [6, 10])
  for (let k = 0; k < 3; k++) { const [x, y] = along(path, t * .22 + k / 3); dot(c, x, y, 6, C.violet) }
  // preview node
  dot(c, 770, 460, 78, '#141417'); c.beginPath(); c.arc(770, 460, 78, 0, Math.PI * 2); c.strokeStyle = C.violet; c.lineWidth = 2; c.stroke()
  text(c, 'Δ', 770, 486, `italic 300 76px ${SERIF}`, C.ink, 'center')
  text(c, 'preview', 770, 590, `400 24px ${SANS}`, C.mute, 'center')
  // confirm shield
  c.save(); c.translate(1010, 460); c.beginPath(); c.moveTo(0, -84); c.lineTo(70, -56); c.lineTo(62, 26); c.quadraticCurveTo(40, 70, 0, 88)
  c.quadraticCurveTo(-40, 70, -62, 26); c.lineTo(-70, -56); c.closePath(); c.fillStyle = '#141417'; c.fill(); c.strokeStyle = C.ink; c.lineWidth = 2; c.stroke()
  line(c, [[-28, 2], [-6, 26], [32, -22]], C.violet, 6); c.restore()
  text(c, 'confirm', 1010, 590, `400 24px ${SANS}`, C.mute, 'center')
  // files with a verified backup behind them
  box(c, 1300, 290, 210, 270, { fill: null, stroke: C.dim, dash: [8, 8], r: 16 })
  box(c, 1270, 320, 210, 270, { fill: '#18181b', stroke: C.ink, r: 16 })
  for (let i = 0; i < 5; i++) { rr(c, 1300, 370 + i * 36, [150, 110, 160, 90, 130][i], 12, 6); c.fillStyle = i === 2 ? C.violet : C.faint; c.fill() }
  text(c, 'backup + SHA-256', 1405, 640, `400 24px ${SANS}`, C.mute, 'center')
}

function ctxSlim(c, t) {
  const cols = 14, rowsN = 9, s = 26, g = 10, x0 = 130, y0 = 200
  const pick = new Set([17, 46, 47, 75, 104])
  const sweep = (t * 3) % (cols + 6)
  for (let r = 0; r < rowsN; r++) for (let q = 0; q < cols; q++) {
    const i = r * cols + q, sel = pick.has(i), near = Math.max(0, 1 - Math.abs(q - sweep) / 2)
    rr(c, x0 + q * (s + g), y0 + r * (s + g), s, s, 5)
    c.fillStyle = sel ? C.violet : `rgba(237,237,235,${.06 + near * .1})`; c.fill()
  }
  text(c, 'project files', x0, y0 + rowsN * (s + g) + 40, `400 24px ${SANS}`, C.mute)
  // funnel
  const fx = x0 + cols * (s + g) + 20
  line(c, [[fx, y0], [fx + 200, 410], [fx + 360, 410]], C.dim, 2)
  line(c, [[fx, y0 + rowsN * (s + g) - g], [fx + 200, 470], [fx + 360, 470]], C.dim, 2)
  text(c, 'rank · follow imports', fx + 60, 300, `400 22px ${SANS}`, C.mute)
  // package
  const px = 1080
  box(c, px, 230, 390, 470, { fill: '#17171a', stroke: C.ink, r: 18 })
  rr(c, px, 230, 390, 56, [18, 18, 0, 0]); c.fillStyle = '#1f1f23'; c.fill()
  text(c, 'context.md', px + 28, 268, `500 24px ${SANS}`, C.ink)
  const L = [['skeleton', .6], ['balanced', .8], ['', .5], ['full', .7], ['', .45], ['', .62]]
  L.forEach(([lab, w], i) => {
    const y = 322 + i * 46; rr(c, px + 28, y, 330 * w, 14, 7); c.fillStyle = lab ? C.violet : C.faint; c.globalAlpha = lab ? .8 : 1; c.fill(); c.globalAlpha = 1
  })
  text(c, 'token budget', px + 28, 640, `400 22px ${SANS}`, C.mute)
  rr(c, px + 28, 656, 334, 12, 6); c.fillStyle = C.faint; c.fill()
  rr(c, px + 28, 656, 334 * (.58 + .04 * Math.sin(t * 2)), 12, 6); c.fillStyle = C.violet; c.fill()
  text(c, 'redacted · offline', px + 390, 740, `400 22px ${SANS}`, C.mute, 'right')
}

function traffic(c, t) {
  // road
  c.fillStyle = '#17171a'; c.fillRect(0, 560, 1600, 150)
  line(c, [[0, 635], [1600, 635]], C.dim, 3, [30, 26])
  line(c, [[0, 560], [1600, 560]], C.faint, 2); line(c, [[0, 710], [1600, 710]], C.faint, 2)
  // infrared gates
  ;[[480, 'IR 1'], [860, 'IR 2']].forEach(([x, lab]) => {
    box(c, x - 14, 400, 28, 160, { fill: '#1d1d21', stroke: C.dim, r: 8 })
    line(c, [[x, 560], [x, 710]], 'rgba(246,71,99,.7)', 3, [6, 8])
    text(c, lab, x, 380, `500 24px ${SANS}`, C.ink, 'center')
  })
  line(c, [[494, 330], [846, 330]], C.mute, 2)
  arrowHead(c, 494, 330, Math.PI, 14, C.mute); arrowHead(c, 846, 330, 0, 14, C.mute)
  text(c, 'd', 670, 316, `italic 300 40px ${SERIF}`, C.ink, 'center')
  // vehicle
  const vx = 160 + ((t * 260 + 420) % 1500) - 160
  box(c, vx, 590, 170, 64, { fill: '#232327', stroke: C.ink, r: 18 })
  dot(c, vx + 40, 660, 14, C.ink); dot(c, vx + 130, 660, 14, C.ink)
  // formula
  text(c, 'v = d / Δt', 130, 260, `italic 300 72px ${SERIF}`, C.ink)
  // signal + camera
  box(c, 1296, 300, 12, 260, { fill: '#1d1d21', stroke: null, r: 4 })
  box(c, 1252, 160, 100, 270, { fill: '#18181b', stroke: C.ink, r: 22 })
  const phase = Math.floor(t * .8) % 3
  ;['#f64763', '#d9a441', '#896ede'].forEach((col, i) => {
    dot(c, 1302, 215 + i * 80, 28, i === (t ? phase : 0) ? col : 'rgba(237,237,235,.08)')
  })
  box(c, 1380, 220, 110, 72, { fill: '#18181b', stroke: C.dim, r: 12 })
  c.beginPath(); c.arc(1435, 256, 22, 0, Math.PI * 2); c.strokeStyle = C.violet; c.lineWidth = 3; c.stroke()
  text(c, 'ESP32-CAM', 1435, 330, `400 22px ${SANS}`, C.mute, 'center')
}

function ironclad(c, t) {
  // built: Phase 1 boundary
  box(c, 110, 250, 560, 420, { fill: 'rgba(137,110,222,.05)', stroke: C.violet, r: 26 })
  text(c, 'phase 1 · built', 140, 236, `500 22px ${SANS}`, C.violet, 'left', 2)
  const built = [['repository', 300], ['pinned tools', 420], ['fail-closed checks', 540]]
  built.forEach(([lab, y], i) => {
    box(c, 160, y - 40, 460, 74, { fill: '#18181b', stroke: C.ink, r: 14 })
    dot(c, 196, y - 3, 9, i === 2 ? C.violet : C.ink)
    text(c, lab, 226, y + 6, `400 28px ${SANS}`, C.ink)
  })
  line(c, [[390, 334], [390, 380]], C.dim, 2); line(c, [[390, 454], [390, 500]], C.dim, 2)
  // planned loop
  const cx = 1150, cy = 470, R = 210
  c.save(); c.setLineDash([10, 12]); c.beginPath(); c.arc(cx, cy, R, 0, Math.PI * 2); c.strokeStyle = C.dim; c.lineWidth = 2; c.stroke(); c.restore()
  const a = t * .5 - Math.PI / 2, mx = cx + Math.cos(a) * R, my = cy + Math.sin(a) * R; dot(c, mx, my, 7, C.violet)
  ;[['image', -90], ['node', 0], ['detect', 90], ['replace', 180]].forEach(([lab, deg]) => {
    const r = deg * Math.PI / 180, x = cx + Math.cos(r) * R, y = cy + Math.sin(r) * R
    box(c, x - 88, y - 32, 176, 64, { fill: '#141417', stroke: C.mute, dash: [8, 8], r: 32 })
    text(c, lab, x, y + 9, `400 26px ${SANS}`, C.mute, 'center')
  })
  text(c, 'planned', cx, cy + 10, `italic 300 40px ${SERIF}`, C.mute, 'center')
  line(c, [[670, 460], [852, 460]], C.dim, 2, [8, 10]); arrowHead(c, 860, 460, 0, 14, C.dim)
  // legend
  line(c, [[1140, 800], [1190, 800]], C.ink, 2); text(c, 'built', 1204, 808, `400 22px ${SANS}`, C.mute)
  line(c, [[1300, 800], [1350, 800]], C.mute, 2, [8, 8]); text(c, 'planned', 1364, 808, `400 22px ${SANS}`, C.mute)
}

function pennypath(c, t) {
  // the dashboard's structure: three summary cards, a 20-segment bar per goal, net saved per month
  ;['SAVED SO FAR', 'STILL TO SAVE', 'THIS MONTH'].forEach((h, i) => {
    const x = 120 + i * 470
    box(c, x, 150, 440, 130, { fill: '#151517', r: 12 })
    text(c, h, x + 28, 196, `500 18px ${SANS}`, C.mute, 'left', 2)
    rr(c, x + 28, 222, [220, 190, 150][i], 26, 6); c.fillStyle = i === 2 ? C.violet : 'rgba(237,237,235,.5)'; c.fill()
  })
  // goal progress, fictional values from the project's demo workbook; bars round down to the step below
  const goals = [.63, .71, .39, 1, 0, .42]
  goals.forEach((p, i) => {
    const y = 360 + i * 64, on = Math.floor(p * 20), run = Math.floor(t * 10) % 24
    rr(c, 120, y - 22, [150, 120, 130, 70, 140, 120][i], 12, 6); c.fillStyle = C.dim; c.fill()
    for (let k = 0; k < 20; k++) {
      rr(c, 120 + k * 36, y, 32, 12, 2)
      c.fillStyle = k < on ? (t && k === run ? '#b6a4ee' : C.violet) : C.faint; c.fill()
    }
    text(c, Math.round(p * 100) + '%', 940, y + 12, `300 30px ${SERIF}`, C.ink, 'right')
  })
  // net saved per month (demo figures)
  const nets = [950, 600, 100, 50, 600, 450, 300, 350, 0, 450, 450, 280]
  nets.forEach((v, i) => {
    const h = v / 950 * 300 * (t ? Math.min(1, .25 + ((t * .7 + i * .04) % 1.4)) : 1)
    rr(c, 1080 + i * 33, 700 - h, 22, Math.max(h, 1), 3); c.fillStyle = i === 11 ? C.violet : 'rgba(237,237,235,.28)'; c.fill()
  })
  line(c, [[1072, 702], [1480, 702]], C.dim, 2)
  text(c, 'net saved per month', 1080, 742, `400 20px ${SANS}`, C.mute)
  text(c, 'demonstration data', 1480, 836, `400 22px ${SANS}`, C.mute, 'right')
}

function gainforge(c, t) {
  // slider 0..6, gain 2^v; at rest it sits on the default (2, 4x)
  const v = t ? 3 + 3 * Math.sin(t * .9 - Math.PI / 2) * .999 : 2, gx = x => 120 + x / 6 * 520
  rr(c, 120, 226, 520, 10, 5); c.fillStyle = C.faint; c.fill()
  rr(c, 120, 226, gx(v) - 120, 10, 5); c.fillStyle = C.violet; c.fill()
  dot(c, gx(v), 231, 17, C.ink)
  ;[[0, '1×'], [2, '4×'], [4, '16×'], [6, '64×']].forEach(([x, l]) => { line(c, [[gx(x), 258], [gx(x), 270]], C.dim, 2); text(c, l, gx(x), 300, `400 22px ${SANS}`, C.mute, 'center') })
  text(c, 'gain = 2^value', 120, 180, `400 24px ${SERIF}`, C.mute)
  if (v >= 4.5) text(c, 'caution', 640, 180, `500 20px ${SANS}`, C.red, 'right', 2)
  // waveform after the gain, hard-clipped at full scale
  const X0 = 760, W = 720, Y0 = 250, A = 110, g = Math.pow(2, v) * .12
  line(c, [[X0, Y0 - A], [X0 + W, Y0 - A]], C.dim, 2, [6, 8]); line(c, [[X0, Y0 + A], [X0 + W, Y0 + A]], C.dim, 2, [6, 8])
  text(c, 'full scale', X0 + W, Y0 - A - 14, `400 18px ${SANS}`, C.mute, 'right')
  const pts = []
  for (let i = 0; i <= 180; i++) { const x = i / 180, y = Math.max(-1, Math.min(1, g * Math.sin(x * Math.PI * 6 + t * 3))); pts.push([X0 + x * W, Y0 - y * A]) }
  line(c, pts, g > 1 ? C.red : C.violet, 3)
  // audio chain inside the page, with the parallel clean branch used by Turn off
  const nodes = [['media element', 120], ['GainNode', 470], ['WaveShaper ±1', 820], ['output', 1170]]
  nodes.forEach(([l, x], i) => {
    box(c, x, 470, 300, 84, { fill: '#17171a', r: 12, stroke: i === 1 || i === 2 ? C.violet : C.dim })
    text(c, l, x + 150, 522, `500 24px ${SANS}`, C.ink, 'center')
    if (i) { line(c, [[x - 50, 512], [x - 6, 512]], C.dim, 2); arrowHead(c, x - 4, 512, 0, 12, C.dim) }
  })
  line(c, [[270, 554], [270, 650], [1320, 650], [1320, 560]], C.dim, 2, [6, 8]); arrowHead(c, 1320, 558, -Math.PI / 2, 12, C.dim)
  text(c, 'clean branch at 1×, used by Turn off', 795, 690, `400 20px ${SANS}`, C.mute, 'center')
  const [px, py] = along([[420, 512], [1170, 512]], t * .3); if (t) dot(c, px, py, 6, C.violet)
}

function helpdesk(c, t) {
  const colsX = [130, 600, 1070], heads = ['New', 'In progress', 'Resolved']
  heads.forEach((h, i) => {
    text(c, h, colsX[i], 200, `500 26px ${SANS}`, C.ink)
    line(c, [[colsX[i], 222], [colsX[i] + 400, 222]], C.dim, 2)
  })
  const card = (x, y, pri, faded) => {
    box(c, x, y, 400, 104, { fill: faded ? '#151518' : '#1a1a1d', stroke: faded ? C.faint : C.dim, r: 14 })
    dot(c, x + 32, y + 36, 9, pri)
    rr(c, x + 56, y + 28, 220, 14, 7); c.fillStyle = 'rgba(237,237,235,.3)'; c.fill()
    rr(c, x + 32, y + 64, 300, 12, 6); c.fillStyle = C.faint; c.fill()
  }
  card(130, 250, C.red); card(130, 374, C.violet); card(130, 498, C.mute)
  card(600, 250, C.violet); card(600, 374, C.mute)
  card(1070, 250, C.mute, true); card(1070, 374, C.mute, true); card(1070, 498, C.violet, true); card(1070, 622, C.mute, true)
  ;[[530, 302], [1000, 302]].forEach(([x, y]) => { line(c, [[x, y], [x + 50, y]], C.dim, 2); arrowHead(c, x + 58, y, 0, 12, C.dim) })
  // a ticket moving through the queue
  const p = (t * .18) % 1, x = 130 + p * 940
  if (t) { c.globalAlpha = .85; card(x, 640, C.red); c.globalAlpha = 1 }
}

function dbDocs(c) {
  const table = (x, y, w, rows, key) => {
    box(c, x, y, w, 64 + rows * 44, { fill: '#17171a', stroke: C.ink, r: 14 })
    rr(c, x, y, w, 52, [14, 14, 0, 0]); c.fillStyle = 'rgba(54,25,104,.9)'; c.fill()
    rr(c, x + 24, y + 20, w * .45, 12, 6); c.fillStyle = 'rgba(237,237,235,.7)'; c.fill()
    for (let r = 0; r < rows; r++) {
      const yy = y + 80 + r * 44
      if (r === 0 && key) { c.beginPath(); c.arc(x + 34, yy + 6, 8, 0, Math.PI * 2); c.strokeStyle = C.violet; c.lineWidth = 3; c.stroke() }
      else dot(c, x + 34, yy + 6, 5, C.dim)
      rr(c, x + 58, yy, (w - 110) * [.8, .6, .7, .5, .65][r % 5], 12, 6); c.fillStyle = C.faint; c.fill()
    }
  }
  table(130, 220, 330, 6, true); table(620, 170, 300, 4, true); table(620, 520, 300, 3, true)
  const crow = (x, y, dir) => { line(c, [[x, y], [x + 24 * dir, y - 14]], C.violet, 2); line(c, [[x, y], [x + 24 * dir, y + 14]], C.violet, 2) }
  line(c, [[460, 320], [540, 320], [540, 270], [620, 270]], C.violet, 2); crow(620, 270, -1)
  line(c, [[460, 460], [540, 460], [540, 610], [620, 610]], C.violet, 2); crow(620, 610, -1)
  // documentation page
  box(c, 1080, 160, 390, 560, { fill: '#18181b', stroke: C.dim, r: 16 })
  text(c, 'Schema reference', 1110, 222, `italic 300 36px ${SERIF}`, C.ink)
  for (let i = 0; i < 9; i++) { rr(c, 1110, 262 + i * 44, [300, 250, 320, 180, 290, 240, 310, 200, 260][i], 12, 6); c.fillStyle = i % 4 === 0 ? 'rgba(137,110,222,.6)' : C.faint; c.fill() }
  text(c, 'generic illustration', 1470, 790, `400 22px ${SANS}`, C.mute, 'right')
}

/* ---------- interests: quieter, outline-only, so they never read as projects ---------- */
function interestFrame(c, word) {
  base(c, { glow: false, kind: 'Interest' })
  box(c, 28, 28, 1544, 844, { fill: null, stroke: 'rgba(255,255,255,.08)', r: 26 })
  text(c, word, 64, 820, `italic 300 ${word.length > 14 ? 92 : 128}px ${SERIF}`, C.ink, 'left', -2)
}
const stroke = (c, col = 'rgba(237,237,235,.38)', w = 3) => { c.strokeStyle = col; c.lineWidth = w; c.stroke() }
const MOTIFS = {
  linux(c, t) {
    for (let i = 0; i < 4; i++) { rr(c, 1020 + i * 34, 150 + i * 34, 420 - i * 68, 420 - i * 68, 24); stroke(c, `rgba(237,237,235,${.12 + i * .08})`, 2) }
    text(c, '~ $', 1110, 380, `500 64px ${SANS}`, C.ink)
    if (Math.floor(t * 2) % 2 === 0) { c.fillStyle = C.violet; c.fillRect(1230, 330, 30, 56) }
  },
  networking(c, t) {
    const N = [[1080, 220], [1300, 170], [1440, 330], [1260, 380], [1110, 470], [1380, 540], [980, 360]]
    const E = [[0, 1], [1, 2], [2, 3], [3, 0], [3, 4], [4, 6], [6, 0], [3, 5], [5, 2], [4, 5]]
    E.forEach(([a, b]) => line(c, [N[a], N[b]], 'rgba(237,237,235,.22)', 2))
    const p = along([N[6], N[0], N[1], N[2], N[5], N[4]], t * .2); dot(c, p[0], p[1], 7, C.violet)
    N.forEach(([x, y], i) => { dot(c, x, y, i === 3 ? 16 : 11, '#151517'); c.beginPath(); c.arc(x, y, i === 3 ? 16 : 11, 0, Math.PI * 2); stroke(c, i === 3 ? C.violet : 'rgba(237,237,235,.6)', 3) })
  },
  sysadmin(c, t) {
    for (let i = 0; i < 5; i++) {
      const y = 150 + i * 88; rr(c, 1040, y, 400, 68, 12); stroke(c, 'rgba(237,237,235,.32)', 2)
      dot(c, 1080, y + 34, 7, i === Math.floor(t * 1.5) % 5 ? C.violet : 'rgba(237,237,235,.3)')
      for (let k = 0; k < 6; k++) { c.fillStyle = 'rgba(237,237,235,.12)'; c.fillRect(1250 + k * 26, y + 22, 12, 24) }
    }
  },
  databases(c) {
    for (let i = 0; i < 3; i++) {
      const y = 190 + i * 120
      c.beginPath(); c.ellipse(1240, y, 190, 48, 0, 0, Math.PI * 2); stroke(c, i === 0 ? C.violet : 'rgba(237,237,235,.32)', 3)
      if (i < 2) { line(c, [[1050, y], [1050, y + 120]], 'rgba(237,237,235,.32)', 3); line(c, [[1430, y], [1430, y + 120]], 'rgba(237,237,235,.32)', 3) }
    }
    c.beginPath(); c.ellipse(1240, 430, 190, 48, 0, 0, Math.PI); stroke(c)
  },
  automation(c, t) {
    const cx = 1240, cy = 340, R = 170, a = t * .6
    c.beginPath(); c.arc(cx, cy, R, a, a + Math.PI * .8); stroke(c, C.violet, 4)
    arrowHead(c, cx + Math.cos(a + Math.PI * .8) * R, cy + Math.sin(a + Math.PI * .8) * R, a + Math.PI * .8 + Math.PI / 2, 22, C.violet)
    c.beginPath(); c.arc(cx, cy, R, a + Math.PI, a + Math.PI * 1.8); stroke(c, 'rgba(237,237,235,.45)', 4)
    arrowHead(c, cx + Math.cos(a + Math.PI * 1.8) * R, cy + Math.sin(a + Math.PI * 1.8) * R, a + Math.PI * 1.8 + Math.PI / 2, 22, 'rgba(237,237,235,.45)')
    c.beginPath(); c.arc(cx, cy, 70, 0, Math.PI * 2); stroke(c, 'rgba(237,237,235,.22)', 2)
  },
  security(c, t) {
    for (let i = 0; i < 4; i++) {
      const s = 1 - i * .2
      c.save(); c.translate(1240, 340); c.scale(s, s)
      c.beginPath(); c.moveTo(0, -230); c.lineTo(190, -150); c.lineTo(170, 60); c.quadraticCurveTo(110, 190, 0, 240); c.quadraticCurveTo(-110, 190, -170, 60); c.lineTo(-190, -150); c.closePath()
      c.restore(); stroke(c, i === 3 ? C.violet : `rgba(237,237,235,${.14 + i * .07})`, 3)
    }
    const y = 140 + ((t * 80) % 400); line(c, [[1080, y], [1400, y]], 'rgba(137,110,222,.35)', 2)
  },
}

export const DRAW = {
  'clip-patch': clipPatch, 'ctx-slim': ctxSlim, 'traffic-light': traffic, ironclad, pennypath, gainforge, helpdesk, 'db-docs': dbDocs,
}

// Render one item into a canvas of width w (16:9). item: {kind:'project'|'interest', id, title, n}
export function drawArt(cv, item, t = 0) {
  const c = cv.getContext('2d')
  c.setTransform(cv.width / 1600, 0, 0, cv.height / 900, 0, 0)
  if (item.kind === 'interest') { interestFrame(c, item.title); MOTIFS[item.id](c, t) }
  else { base(c, { num: String(item.n).padStart(2, '0'), title: item.title }); DRAW[item.id](c, t) }
}
export function makeArt(item, w = 960, t = 0) {
  const cv = document.createElement('canvas'); cv.width = w; cv.height = Math.round(w * 9 / 16)
  drawArt(cv, item, t); return cv
}
