// View 01: the sphere. Mechanics ported from the reference (Fibonacci layout, quaternion drag with inertia,
// raycast hover, expand + overview, intro: wordmark, counter, ring, spin, collapse, explode).
// Panels show original illustrations instead of the reference's third-party videos.
import * as THREE from 'three'
import { PROJECTS, INTERESTS, PROFILE, STATUS } from './content.js'
import { drawArt } from './art.js'
import { REDUCED, COARSE, EXPO, gsap, textCanvas, esc, chipsHTML, statusHTML } from './util.js'

// Seven projects and six interests; interests are spread out so the intro ring shows mostly projects.
function buildItems() {
  const P = PROJECTS.map((p, i) => ({ kind: 'project', id: p.id, title: p.title, cat: p.category, n: i + 1, data: p }))
  const I = INTERESTS.map(x => ({ kind: 'interest', id: x.id, title: x.title, cat: 'Technical interest', data: x }))
  return [P[0], P[1], P[2], I[0], P[3], P[4], I[1], P[5], P[6], I[2], I[3], I[4], I[5]]
}

export function Gallery({ onIntroDone }) {
  const G = gsap()
  const host = document.getElementById('g-cv'), root = document.getElementById('view-gallery')
  let W = host.clientWidth, H = host.clientHeight
  const scene = new THREE.Scene()
  const cam = new THREE.PerspectiveCamera(60, W / H, .1, 1000); cam.position.z = 12
  const renderer = new THREE.WebGLRenderer({ antialias: !COARSE, alpha: true, powerPreference: 'high-performance' })
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2)); renderer.setSize(W, H, false)
  renderer.domElement.style.touchAction = 'none'; host.appendChild(renderer.domElement)
  renderer.domElement.setAttribute('aria-hidden', 'true')

  const DATA = buildItems(), N = DATA.length
  const j = { radius: 250 * Math.sqrt(N / 20) * 1.22, planeSize: 128, dragSpeed: .001, wheelSpeed: 2e-4, friction: .94, smoothing: .11,
    autoSpeed: REDUCED ? 0 : .001, autoStopsOnInteract: true, spinTilt: 23, spinTiltDir: 0, expandHeightVh: 62, expandPush: 1.8, expandFade: .1,
    expandDuration: .8, expandEase: 'power4.out', preloaderSize: 260, logoOrbitRadius: 240, mobileCircleScale: .72, logoSize: 74, logoStartAngle: -90,
    logoStagger: .1, logoFadeDuration: 1, revealDelay: 1.3, circleSpin: .5, fastSpinDelay: 1.3, fastSpinMult: 7.3, fastSpinRampDur: 1,
    fastSpinRampEase: 'power2.in', collapseDelay: .8, collapseDuration: 1.15, collapseStagger: .05, collapseEase: 'power2.inOut', stackGap: 1.5,
    centerScale: 150, explodeDuration: 1, explodeEase: 'power3.out', explodeOvershoot: .1, explodeDelay: .2, spinMigrate: .004 }
  const ov = { reservedBottomPx: 300, factor: 0 }
  const pxToWorld = v => v * ((2 * cam.position.z * Math.tan(cam.fov * Math.PI / 360)) / H)

  const grp = new THREE.Group(); scene.add(grp)
  const fixed = new THREE.Group(); scene.add(fixed)
  const geo = new THREE.PlaneGeometry(1, 1)
  const fib = (i, n) => { const r = 2 / n, y = i * r - 1 + r / 2, l = Math.sqrt(1 - y * y), a = Math.PI * (3 - Math.sqrt(5)) * i; return new THREE.Vector3(Math.cos(a) * l, y, Math.sin(a) * l) }
  const setBaseScale = it => { const s = pxToWorld(j.planeSize), a = it.aspect; a >= 1 ? it.baseScale.set(s, s / a, 1) : it.baseScale.set(s * a, s, 1) }
  const TEXW = COARSE || innerWidth <= 640 ? 640 : 960

  const items = DATA.map((data, i) => {
    const mat = new THREE.MeshBasicMaterial({ transparent: true, side: THREE.DoubleSide, depthWrite: false, color: 0x1b1b1d })
    const mesh = new THREE.Mesh(geo, mat); grp.add(mesh)
    const cv = document.createElement('canvas'); cv.width = TEXW; cv.height = Math.round(TEXW * 9 / 16)
    return { mesh, data, cv, tex: null, aspect: 16 / 9, orderly: fib(i, N), index: i, basePos: new THREE.Vector3(), baseScale: new THREE.Vector3(1, 1, 1), expand: 0, collapse: 0, explode: 0, inCircle: false, ready: false }
  })
  // art is drawn one panel per frame so the counter reports real progress
  let drawn = 0
  const drawNext = () => {
    if (drawn >= items.length) return
    const it = items[drawn++]; drawArt(it.cv, it.data)
    const tex = new THREE.CanvasTexture(it.cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4; it.tex = tex
    it.mesh.material.map = tex; it.mesh.material.color.set(0xffffff); it.mesh.material.needsUpdate = true; it.ready = true
  }

  // centre wordmark
  const mk = textCanvas(PROFILE.name, 160, '600 160px Geist, sans-serif', '#ededeb', -3)
  const mkTex = new THREE.CanvasTexture(mk.cv); mkTex.colorSpace = THREE.SRGBColorSpace; mkTex.anisotropy = renderer.capabilities.getMaxAnisotropy()
  const mkMat = new THREE.MeshBasicMaterial({ map: mkTex, transparent: true, depthWrite: false, depthTest: false, opacity: 0 })
  const mark = new THREE.Mesh(geo, mkMat); mark.renderOrder = 10; mark.userData.aspect = mk.w / mk.h; fixed.add(mark)
  const sizeMark = () => { const s = pxToWorld(Math.min(j.preloaderSize, W * .6)), a = mark.userData.aspect; mark.scale.set(s, s / a, 1) }

  root.querySelectorAll('[data-bind="name"]').forEach(n => (n.textContent = PROFILE.name))
  root.querySelectorAll('[data-bind="headline"]').forEach(n => (n.textContent = PROFILE.headline))
  const sideWords = [...root.querySelectorAll('[data-side-word]')]
  const countEl = document.getElementById('g-count')
  const capEl = document.getElementById('g-cap'), capIn = capEl.querySelector('.in')
  const hintEl = document.getElementById('g-hint')
  const ovEl = document.getElementById('g-ov'), curLab = document.getElementById('curLab')
  G.set(sideWords, { yPercent: 100 }); G.set(countEl, { yPercent: 100 }); G.set(capIn, { yPercent: 110 }); G.set(ovEl, { y: 16 }); G.set(curLab, { scale: .6 })
  const curX = G.quickTo(curLab, 'x', { duration: .5, ease: 'power3.out' }), curY = G.quickTo(curLab, 'y', { duration: .5, ease: 'power3.out' })

  let wordsShown = false, wordsLocked = false
  const showWords = () => { if (wordsLocked || wordsShown) return; wordsShown = true; G.killTweensOf(sideWords); G.fromTo(sideWords, { yPercent: 100, opacity: 0 }, { yPercent: 0, opacity: 1, duration: .9, ease: EXPO, stagger: .07, delay: .5 }) }
  const hideWords = () => { wordsLocked = true; G.killTweensOf(sideWords); G.to(sideWords, { yPercent: -100, opacity: 0, duration: .75, ease: EXPO, stagger: .07 }) }
  const reShowWords = () => { G.killTweensOf(sideWords); G.fromTo(sideWords, { yPercent: 100, opacity: 0 }, { yPercent: 0, opacity: 1, duration: .9, ease: EXPO, stagger: .07, delay: .35 }) }

  let intro = true, exploded = false, collapsing = false, fastSpin = false, migrating = false
  const ramp = { v: 0 }; let circleAngle = 0; const circle = []; const timers = []
  const mScale = () => (W <= 640 ? j.mobileCircleScale : 1)
  const circlePos = (i, out) => { const r = pxToWorld(j.logoOrbitRadius) * mScale(), a = ((j.logoStartAngle + 36 * i) * Math.PI) / 180 + circleAngle; out.set(Math.cos(a) * r, Math.sin(a) * r, 0) }
  const spinAxis = new THREE.Vector3(0, 0, 1); let spinSpeed = 0; const tiltAxis = new THREE.Vector3(0, 1, 0)
  const computeTilt = () => { const e = j.spinTilt * Math.PI / 180, t = j.spinTiltDir * Math.PI / 180, r = Math.sin(e); tiltAxis.set(r * Math.cos(t), Math.cos(e), r * Math.sin(t)).normalize() }

  const resetIntro = () => {
    items.forEach(it => { it.inCircle = false; it.collapse = 0; it.explode = 0; it.mesh.visible = true; it.mesh.material.opacity = 0; it.mesh.scale.set(.01, .01, 1); it.mesh.position.set(0, 0, 0); it.mesh.renderOrder = 0 })
    circle.length = 0; for (let i = 0; i < 10 && i < items.length; i++) { const t = items[i]; circle.push(t); t.inCircle = true; circlePos(i, t.mesh.position) }
  }
  const startFast = () => { if (fastSpin) return; fastSpin = true; ramp.v = 0; G.to(ramp, { v: 1, duration: j.fastSpinRampDur, ease: j.fastSpinRampEase }) }
  const collapse = () => {
    if (collapsing) return; collapsing = true
    G.to(mkMat, { opacity: 0, duration: .6 * j.collapseDuration, ease: 'power2.inOut', onComplete: () => { mark.visible = false } })
    hideWords()
    const g = pxToWorld(j.stackGap); circle.forEach((e, i) => { e.stackZ = i * g; e.mesh.renderOrder = 20 + i })
    circle.forEach((e, i) => G.to(e, { collapse: 1, duration: j.collapseDuration, ease: j.collapseEase, delay: i * j.collapseStagger }))
  }
  const explode = () => {
    if (exploded) return; exploded = true; computeTilt(); spinAxis.copy(tiltAxis); spinSpeed = j.autoSpeed; migrating = true; fastSpin = false; ramp.v = 0
    const cs = pxToWorld(j.centerScale)
    items.forEach(t => {
      setBaseScale(t); t.expStartPos = t.mesh.position.clone(); t.expStartScale = { x: t.mesh.scale.x, y: t.mesh.scale.y }
      if (!t.inCircle) { const r = t.aspect; t.expStartScale = { x: r >= 1 ? cs : cs * r, y: r >= 1 ? cs / r : cs }; t.expStartPos = new THREE.Vector3(); t.mesh.material.opacity = 1 }
      t.explode = 0; t.mesh.visible = true; t.mesh.renderOrder = 0
    })
    let done = 0; items.forEach(e => G.to(e, { explode: 1, duration: j.explodeDuration, ease: j.explodeEase, onComplete: () => { ++done === items.length && settle(true) } }))
    onIntroDone(); reShowWords()
  }
  const settle = (keepGhost = false) => {
    timers.forEach(clearTimeout); timers.length = 0; intro = false; if (!keepGhost) migrating = false; fastSpin = false; collapsing = false; exploded = false; ramp.v = 0
    mark.visible = false; mkMat.opacity = 0
    items.forEach(e => { e.inCircle = false; e.mesh.visible = true; e.mesh.material.opacity = 1; e.mesh.renderOrder = 0; e.mesh.position.copy(e.basePos); setBaseScale(e) })
    G.to(hintEl, { opacity: 1, duration: .8, delay: .4 })
  }

  // counter follows real progress: textures drawn so far
  const counter = { n: 1 }; let counterTw = null, counterMax = 1
  const drawCount = () => { countEl.textContent = String(Math.max(1, Math.min(100, Math.round(counter.n)))).padStart(3, '0') }
  const bump = v => { if (v <= counterMax) return; counterMax = v; counterTw && counterTw.kill(); counterTw = G.to(counter, { n: v, duration: .5, ease: 'power1.out', onUpdate: drawCount }) }
  let loadingInterval = 0
  const runIntro = () => {
    resetIntro(); counter.n = 1; counterMax = 1; drawCount(); mark.visible = true
    G.to(mkMat, { opacity: 1, duration: .6, delay: .2 })
    G.fromTo(countEl, { yPercent: 100 }, { yPercent: 0, duration: .75, delay: .5, ease: 'power4.out' })
    showWords()
    loadingInterval = setInterval(() => { drawNext(); bump(Math.round(drawn / items.length * 99)) }, 70)
    const go = () => {
      clearInterval(loadingInterval); while (drawn < items.length) drawNext()
      counterTw && counterTw.kill(); counterTw = G.to(counter, { n: 100, duration: .5, ease: 'power1.out', onUpdate: drawCount, onComplete: () => G.to(countEl, { yPercent: -200, duration: .7, ease: 'power4.out' }) })
      circle.forEach((e, i) => {
        circlePos(i, e.mesh.position); const r = pxToWorld(j.logoSize) * mScale(), n = e.aspect, a = n >= 1 ? r : r * n, l = n >= 1 ? r / n : r; e.mesh.visible = true
        G.fromTo(e.mesh.material, { opacity: 0 }, { opacity: 1, duration: j.logoFadeDuration, ease: 'power3.out', delay: i * j.logoStagger })
        G.fromTo(e.mesh.scale, { x: .01, y: .01 }, { x: a, y: l, duration: j.logoFadeDuration, ease: 'back.out(1.7)', delay: i * j.logoStagger })
      })
      const t = 1e3 * j.fastSpinDelay, r = t + 1e3 * j.collapseDelay, n = r + (9 * j.collapseStagger + j.collapseDuration) * 1e3 + 1e3 * j.explodeDelay
      timers.push(setTimeout(startFast, t), setTimeout(collapse, r), setTimeout(explode, n))
    }
    timers.push(setTimeout(go, 1e3 * j.revealDelay))
  }

  const layout = () => {
    const e2 = (W >= 1025 && W <= 1440) ? .85 : W <= 1024 && W > 640 ? .8 : 1
    j.planeSize = W <= 640 ? 84 : 128 * e2; j.centerScale = j.planeSize * 150 / 90
    const mob = W <= 640; let t = null
    if (mob) { const e = (2 * cam.position.z * Math.tan(cam.fov * Math.PI / 360) * cam.aspect) / W; t = Math.max(0, ((W - 56) / 2) * e - pxToWorld(j.planeSize) / 2) }
    items.forEach(n => { const l = n.orderly.clone().normalize(), r = mob ? t : pxToWorld(j.radius * e2); n.basePos.set(l.x * r, l.y * r, l.z * r); setBaseScale(n) })
    sizeMark()
  }
  layout()

  // ---- interaction (ported) ----
  let acc = 0, accY = 0, sm = 0, smY = 0, vx = 0, vy = 0, interacted = false, prevX = 0, prevY = 0
  const q = new THREE.Quaternion(), tmpQ = new THREE.Quaternion(), inv = new THREE.Quaternion()
  const UP = new THREE.Vector3(0, 1, 0), RIGHT = new THREE.Vector3(1, 0, 0), target = new THREE.Vector3(), tmpV = new THREE.Vector3()
  let expanded = null, hovered = null, overOpen = false
  const ray = new THREE.Raycaster(), ndc = new THREE.Vector2(); const meshes = items.map(i => i.mesh)
  const pointers = new Map(); let dragging = false, lx = 0, ly = 0, sx = 0, sy = 0, path = 0, pinch = 0

  const setCaption = it => {
    const b = capIn.querySelector('b'), em = capIn.querySelector('em')
    G.killTweensOf(capIn)
    if (!it || overOpen) { G.to(capIn, { yPercent: 110, duration: .3, ease: 'power2.out' }); return }
    G.to(capIn, { yPercent: -110, duration: .22, ease: 'power2.out', onComplete: () => { b.textContent = it.data.title; em.textContent = it.data.cat; G.fromTo(capIn, { yPercent: 110 }, { yPercent: 0, duration: .6, ease: EXPO }) } })
    G.to(hintEl, { opacity: 0, duration: .3 })
  }
  const setHover = it => { if (it === hovered) return; hovered = it; if (!expanded) setCaption(it); if (!it && !expanded) G.to(hintEl, { opacity: 1, duration: .6, delay: .2 }) }
  const setCursorLabel = on => { curLab.textContent = overOpen ? 'Close' : expanded?.data.kind === 'interest' ? 'Read' : 'Overview'; G.to(curLab, { opacity: on ? 1 : 0, scale: on ? 1 : .6, duration: on ? .6 : .4, ease: 'power4.out', overwrite: 'auto' }) }

  const fillOverview = it => {
    const d = it.data
    ovEl.querySelector('.t').textContent = d.title
    if (d.kind === 'project') {
      const p = d.data
      ovEl.querySelector('.cat').textContent = p.category
      ovEl.querySelector('.meta-line').innerHTML = `${statusHTML(p.status)}<span>${esc(p.period)}</span><span>${esc(p.statusNote)}</span>`
      ovEl.querySelector('.d').textContent = p.summary
      ovEl.querySelector('.s').textContent = ''
      ovEl.querySelector('.chips').innerHTML = chipsHTML(p.tech)
      const gh = p.links.find(l => l.href.includes('github.com')), dl = p.links.find(l => l.download)
      ovEl.querySelector('.actions').innerHTML = `<button class="btn primary" type="button" data-project="${p.id}">Project details</button>` +
        (gh ? `<a class="btn" href="${esc(gh.href)}" target="_blank" rel="noopener noreferrer">GitHub ↗</a>` : '') +
        (dl ? `<a class="btn" href="${esc(dl.href)}" download="${esc(dl.download)}">${esc(dl.label)} ↓</a>` : '')
    } else {
      ovEl.querySelector('.cat').textContent = 'Technical interest'
      ovEl.querySelector('.meta-line').innerHTML = '<span>An area I am learning and practising, not a project.</span>'
      ovEl.querySelector('.d').textContent = d.data.text
      ovEl.querySelector('.s').textContent = d.data.support
      ovEl.querySelector('.chips').innerHTML = ''
      ovEl.querySelector('.actions').innerHTML = ''
    }
  }
  let overExp = false
  const openOverview = (focus = false) => {
    if (!expanded || overOpen) return; overOpen = true
    fillOverview(expanded); ovEl.hidden = false
    ov.reservedBottomPx = ovEl.offsetHeight + 96
    setCaption(null)
    G.to(ov, { factor: 1, duration: .8, ease: 'power4.out', overwrite: true })
    G.fromTo(ovEl, { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: REDUCED ? .2 : .7, delay: .08, ease: EXPO, overwrite: true })
    curLab.textContent = 'Close'
    if (focus) requestAnimationFrame(() => document.getElementById('g-ov-close').focus({ preventScroll: true }))
  }
  const closeOverview = (keepExpanded = true) => {
    if (!overOpen) return; overOpen = false
    G.to(ov, { factor: 0, duration: .8, ease: 'power4.out', overwrite: true })
    G.to(ovEl, { opacity: 0, y: 16, duration: .3, ease: 'power2.out', overwrite: true, onComplete: () => { if (!overOpen) ovEl.hidden = true } })
    curLab.textContent = 'Overview'; if (keepExpanded && expanded) setCaption(expanded)
  }
  const collapseExpanded = () => {
    if (!expanded) return; closeOverview(false); const it = expanded
    G.to(it, { expand: 0, duration: j.expandDuration, ease: j.expandEase, overwrite: true, onComplete: () => { drawArt(it.cv, it.data); it.tex.needsUpdate = true } })
    expanded = null; setCaption(hovered); setCursorLabel(false)
  }
  const expandItem = it => {
    if (expanded === it) return; if (expanded) collapseExpanded()
    expanded = it; G.to(it, { expand: 1, duration: j.expandDuration, ease: j.expandEase, overwrite: true }); setCaption(it)
  }
  document.getElementById('g-ov-close').addEventListener('click', e => { e.stopPropagation(); collapseExpanded() })

  // keyboard index (visible on focus): opens the same overview as a click
  const idx = document.getElementById('g-index').querySelector('ul')
  idx.innerHTML = items.map((it, i) => `<li><button type="button" data-i="${i}">${esc(it.data.title)} <em>${it.data.kind === 'interest' ? 'interest' : 'project'}</em></button></li>`).join('')
  idx.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b || intro) return
    interacted = true; const it = items[+b.dataset.i]; expandItem(it); openOverview(true)
  })

  const hoverAt = (cx, cy) => {
    const r = renderer.domElement.getBoundingClientRect(); ndc.x = ((cx - r.left) / r.width) * 2 - 1; ndc.y = -((cy - r.top) / r.height) * 2 + 1; ray.setFromCamera(ndc, cam)
    if (expanded) { const on = ray.intersectObject(expanded.mesh, false).length > 0; if (on !== overExp) { overExp = on; setCursorLabel(on) } renderer.domElement.style.cursor = 'pointer'; setHover(null); return }
    const h = ray.intersectObjects(meshes, false)
    if (h.length) { setHover(items.find(e => e.mesh === h[0].object)); renderer.domElement.style.cursor = 'pointer'; return }
    setHover(null); const d = Math.hypot(cx - r.left - r.width / 2, cy - r.top - r.height / 2); renderer.domElement.style.cursor = d <= 260 ? 'grab' : 'default'
  }
  const cvs = renderer.domElement
  cvs.addEventListener('wheel', e => { e.preventDefault(); if (intro || expanded) return; interacted = true; vx += e.deltaY * j.wheelSpeed }, { passive: false })
  cvs.addEventListener('pointerdown', e => {
    if (intro) return; pointers.set(e.pointerId, { x: e.clientX, y: e.clientY })
    if (pointers.size === 2) { dragging = false; const p = [...pointers.values()]; pinch = Math.hypot(p[0].x - p[1].x, p[0].y - p[1].y); return }
    dragging = true; interacted = true; lx = sx = e.clientX; ly = sy = e.clientY; path = 0; cvs.style.cursor = 'grabbing'
  })
  let pend = false, pmx = 0, pmy = 0, running = false
  const onMove = e => {
    if (!running) return
    if (e.pointerType !== 'touch') { curX(e.clientX); curY(e.clientY) }
    if (intro) return
    if (pointers.has(e.pointerId)) pointers.set(e.pointerId, { x: e.clientX, y: e.clientY })
    if (pointers.size >= 2) { const p = [...pointers.values()], t = Math.hypot(p[0].x - p[1].x, p[0].y - p[1].y), r = pinch - t; pinch = t; if (!expanded) { interacted = true; vx += r * j.wheelSpeed } return }
    if (dragging) { const dx = e.clientX - lx, dy = e.clientY - ly; lx = e.clientX; ly = e.clientY; path += Math.hypot(dx, dy); if (!expanded) { vx += dx * j.dragSpeed; vy += dy * j.dragSpeed } return }
    if (e.pointerType !== 'touch') { pmx = e.clientX; pmy = e.clientY; pend = true }
  }
  const onUp = e => {
    if (!running || intro) return; pointers.delete(e.pointerId); if (pointers.size === 1) { const p = [...pointers.values()][0]; lx = p.x; ly = p.y }
    const wasDrag = dragging; dragging = false
    if (wasDrag && e.target === cvs && Math.hypot(e.clientX - sx, e.clientY - sy) < 6 && path < 10) {
      const r = cvs.getBoundingClientRect(); ndc.x = ((e.clientX - r.left) / r.width) * 2 - 1; ndc.y = -((e.clientY - r.top) / r.height) * 2 + 1; ray.setFromCamera(ndc, cam)
      const h = ray.intersectObjects(meshes, false); const hit = h.length ? items.find(x => x.mesh === h[0].object) : null
      if (expanded) { if (hit === expanded) overOpen ? closeOverview() : openOverview(); else collapseExpanded() }
      else if (hit) { expandItem(hit); overExp = true; setCursorLabel(e.pointerType !== 'touch') }
    }
    if (e.pointerType === 'touch') { cvs.style.cursor = 'default'; return }
    hoverAt(e.clientX, e.clientY)
  }
  window.addEventListener('pointermove', onMove); window.addEventListener('pointerup', onUp); window.addEventListener('pointercancel', onUp)
  window.addEventListener('keydown', e => {
    if (!running || intro) return
    if (e.key === 'Escape') { overOpen ? closeOverview() : collapseExpanded(); return }
    if (expanded || e.target.closest?.('input,textarea')) return
    const k = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key]
    if (k) { e.preventDefault(); interacted = true; vx += k[0] * .012; vy += k[1] * .012 }
  })

  // ---- render loop ----
  let raf = 0, lastArt = 0
  const loop = now => {
    if (!running) return; raf = requestAnimationFrame(loop)
    computeTilt()
    if (!intro) { acc += vx; accY += vy }
    vx *= j.friction; vy *= j.friction; sm += (acc - sm) * j.smoothing; smY += (accY - smY) * j.smoothing
    const dx = sm - prevX, dy = smY - prevY; prevX = sm; prevY = smY
    tmpQ.setFromAxisAngle(UP, dx); q.premultiply(tmpQ); tmpQ.setFromAxisAngle(RIGHT, dy); q.premultiply(tmpQ)
    if (!intro && !migrating && j.autoSpeed && !(j.autoStopsOnInteract && interacted)) { tmpQ.setFromAxisAngle(tiltAxis, j.autoSpeed); q.premultiply(tmpQ) }
    if (migrating) {
      if (Math.abs(spinSpeed) > 1e-7) { tmpQ.setFromAxisAngle(spinAxis, spinSpeed); q.premultiply(tmpQ) }
      if (!intro) { spinAxis.lerp(tiltAxis, j.spinMigrate).normalize(); spinSpeed += (j.autoSpeed - spinSpeed) * j.spinMigrate; if (spinAxis.distanceToSquared(tiltAxis) < 1e-6 && Math.abs(spinSpeed - j.autoSpeed) < 1e-7) migrating = false }
      if (interacted && j.autoStopsOnInteract) migrating = false
    }
    q.normalize(); grp.quaternion.copy(q); inv.copy(q).invert()

    let n = 0; for (const e of items) n = Math.max(n, e.expand)
    const a = expanded ? expanded.expand : n
    const visH = 2 * cam.position.z * Math.tan(cam.fov * Math.PI / 360), o = visH / (H || 1)
    const s = ov.reservedBottomPx * o * a * ov.factor; const u = Math.max(0, visH - s); const h = (j.expandHeightVh / 100) * u
    let m = Infinity; const x = (visH * cam.aspect) / W; m = (W - (W <= 640 ? 16 : 80)) * x

    if (intro && !exploded && j.circleSpin) {
      const sp = 1 + (j.fastSpinMult - 1) * ramp.v; circleAngle += (j.circleSpin * sp * Math.PI) / 180; const cs = pxToWorld(j.centerScale)
      circle.forEach((e, r) => {
        if (collapsing) {
          circlePos(r, tmpV); const k = e.collapse, z = (e.stackZ || 0) * k; e.mesh.position.set(tmpV.x * (1 - k), tmpV.y * (1 - k), z)
          const ar = e.aspect; e.mesh.scale.set(e.s0x + ((ar >= 1 ? cs : cs * ar) - e.s0x) * k, e.s0y + ((ar >= 1 ? cs / ar : cs) - e.s0y) * k, 1)
        } else { circlePos(r, e.mesh.position); e.s0x = e.mesh.scale.x; e.s0y = e.mesh.scale.y }
      })
    }
    target.set(0, s / 2, 0).applyQuaternion(inv)
    const A = 1 + (j.expandPush - 1) * n
    for (const e of items) {
      e.mesh.quaternion.copy(inv)
      if (intro && exploded && e.expStartPos) {
        const t = e.explode, r = 1 + j.explodeOvershoot * Math.sin(Math.PI * t)
        e.mesh.position.set((e.expStartPos.x + (e.basePos.x - e.expStartPos.x) * t) * r, (e.expStartPos.y + (e.basePos.y - e.expStartPos.y) * t) * r, (e.expStartPos.z + (e.basePos.z - e.expStartPos.z) * t) * r)
        e.mesh.scale.set(e.expStartScale.x + (e.baseScale.x - e.expStartScale.x) * t, e.expStartScale.y + (e.baseScale.y - e.expStartScale.y) * t, 1); e.mesh.material.opacity = 1; continue
      }
      if (intro) continue
      const t = e.expand; let r = h; if (h * e.aspect > m) r = m / e.aspect
      const aw = r * e.aspect; e.mesh.scale.set(e.baseScale.x + (aw - e.baseScale.x) * t, e.baseScale.y + (r - e.baseScale.y) * t, 1)
      const k = t > 1e-4 ? 1 : A, px = e.basePos.x * k, py = e.basePos.y * k, pz = e.basePos.z * k
      e.mesh.position.set(px + (target.x - px) * t, py + (target.y - py) * t, pz + (target.z - pz) * t)
      e.mesh.material.opacity = t > 1e-4 ? 1 : 1 + (j.expandFade - 1) * n; e.mesh.renderOrder = t > 1e-4 ? 2 : 0
    }
    // the expanded panel's illustration animates, at 30 fps, only while it is open
    if (expanded && !REDUCED && expanded.expand > .95 && now - lastArt > 33) { lastArt = now; drawArt(expanded.cv, expanded.data, now / 1000); expanded.tex.needsUpdate = true }
    if (pend) { pend = false; hoverAt(pmx, pmy) }
    renderer.render(scene, cam)
  }
  const resize = () => { W = host.clientWidth; H = host.clientHeight; if (!W || !H) return; cam.aspect = W / H; cam.updateProjectionMatrix(); renderer.setSize(W, H, false); layout(); if (!intro) items.forEach(e => e.mesh.position.copy(e.basePos)) }
  window.addEventListener('resize', () => { if (running) resize() })

  let first = true
  return {
    start() {
      running = true; resize(); raf = requestAnimationFrame(loop)
      if (first) { first = false; if (REDUCED) { while (drawn < items.length) drawNext(); settle(); G.set(sideWords, { yPercent: 0, opacity: 1 }); onIntroDone() } else runIntro() }
    },
    stop() { running = false; cancelAnimationFrame(raf); collapseExpanded(); setCursorLabel(false); setHover(null); pointers.clear(); dragging = false },
    get busy() { return intro },
  }
}
