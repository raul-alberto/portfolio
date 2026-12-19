// View 02: WebGL project grid. Ported from the reference: page-space camera, frosted chip shader that blurs its own tile,
// glass lens bands at the viewport edges, scramble headline, inertia scroll, pointer bubble.
// Tiles show the project illustrations; hover animates the hovered tile only (the reference played a video there).
import * as THREE from 'three'
import { PROJECTS, STATUS, PROFILE } from './content.js'
import { drawArt } from './art.js'
import { openProject, anyOpen } from './ui.js'
import { REDUCED, COARSE, EXPO, gsap, textCanvas } from './util.js'

const TONE = { violet: '#896ede', red: '#f64763', mute: '#8a8a88' }

export function Projects() {
  const G = gsap()
  const host = document.getElementById('p-cv')
  const o = { cols: 3, tileAspect: 16 / 9, pagePadPx: 8, headTopPx: 180, headBotPx: 80, headGroteskSizePx: 16, headTeodorSizePx: 17, headLineMul: 1.2,
    colGapPx: 8, rowGapPx: 40, imgTextGapPx: 12, titleSizePx: 13, catSizePx: 14, titleCatGapPx: 5, techGapPx: 6, techSizePx: 11, chipMarginPx: 8, chipPadXPx: 8, chipPadTopPx: 6, chipPadBottomPx: 4,
    chipRadiusPx: 4, chipSizePx: 12, chipBgAlpha: .45, chipBlurPx: 40, textBlockPadPx: 6, footerTopPx: 200, footerSizePx: 13, glassBandTopPct: .08, glassBandBotPct: .08,
    glassStrength: 1, glassCurve: 1, bg: '#0c0c0d', ink: '#ededeb', mute: '#8a8a88', ease: .12, hoverEase: 'power4.out', hoverBreakpointPx: 1024 }
  const F = { title: s => `500 ${s}px Geist, sans-serif`, serif: s => `400 ${s}px Newsreader, serif`, small: s => `400 ${s}px Geist, sans-serif` }
  let p = host.clientWidth, P = host.clientHeight; const dpr = Math.min(devicePixelRatio, 2)
  const lens = !COARSE && p > 640 // the full-screen lens pass is skipped on phones and touch devices
  const scene = new THREE.Scene(); const fov = 35 * Math.PI / 180; const cam = new THREE.PerspectiveCamera(35, p / P, 1, 1e4)
  const placeCam = () => { cam.position.set(p / 2, -P / 2, P / 2 / Math.tan(fov / 2)); cam.lookAt(p / 2, -P / 2, 0); cam.aspect = p / P; cam.updateProjectionMatrix() }; placeCam()
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, powerPreference: 'high-performance' })
  renderer.setPixelRatio(dpr); renderer.setSize(p, P); renderer.outputColorSpace = THREE.SRGBColorSpace; renderer.setClearColor(new THREE.Color(o.bg), 1)
  renderer.domElement.style.touchAction = 'none'; renderer.domElement.setAttribute('aria-hidden', 'true'); host.appendChild(renderer.domElement)
  const B = new THREE.Group(); scene.add(B)
  const VS = `varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}`
  // tile: skeleton shimmer until revealed, then the illustration; hover zooms in slightly and lifts an inner violet edge
  const TILE_FS = `uniform sampler2D uTex;uniform float uOpacity,uReveal,uTime,uHover;varying vec2 vUv;
    void main(){float sweep=fract(uTime*.6);float pos=(vUv.x+vUv.y)*.5;float band=smoothstep(.18,0.,abs(pos-sweep));vec3 skel=vec3(.085)+band*.035;
    vec2 uv=(vUv-.5)*(1.-.035*uHover)+.5;vec4 c=texture2D(uTex,uv);
    vec2 e=min(vUv,1.-vUv);float edge=1.-smoothstep(0.,.035,min(e.x,e.y*1.78));c.rgb+=vec3(.537,.431,.871)*edge*.22*uHover;
    vec3 rgb=mix(skel,c.rgb,uReveal);gl_FragColor=vec4(rgb,uOpacity);}`
  const TEXT_FS = `uniform sampler2D uTex;uniform float uOpacity;varying vec2 vUv;void main(){vec4 c=texture2D(uTex,vUv);gl_FragColor=vec4(c.rgb,c.a*uOpacity);}`
  const CHIP_FS = `uniform sampler2D uTex,uSrc;uniform float uOpacity,uReveal,uRadiusPx,uBlurPx,uBgAlpha;uniform vec2 uImgSizePx,uOriginPx,uSizePx;varying vec2 vUv;
    const int TAPS=32;
    void main(){vec2 p=(vUv-.5)*uSizePx;vec2 b=uSizePx*.5-uRadiusPx;vec2 q=abs(p)-b;float sd=length(max(q,0.))+min(max(q.x,q.y),0.)-uRadiusPx;float cover=1.-smoothstep(-.5,.5,sd);if(cover<=0.)discard;
    vec2 px=uOriginPx+vec2(vUv.x,1.-vUv.y)*uSizePx;vec2 base=vec2(px.x/uImgSizePx.x,1.-px.y/uImgSizePx.y);vec2 r1=uBlurPx/uImgSizePx;vec3 acc=vec3(0.);
    for(int i=0;i<TAPS;i++){float fi=float(i);float a=fi*2.39996323;float rad=sqrt((fi+.5)/float(TAPS));vec2 dir=vec2(cos(a),sin(a))*rad;acc+=texture2D(uSrc,base+dir*r1).rgb;}
    vec3 backdrop=mix(vec3(.085),acc/float(TAPS),uReveal);vec3 glass=mix(backdrop,vec3(.05),uBgAlpha);vec4 t=texture2D(uTex,vUv);gl_FragColor=vec4(mix(glass,t.rgb,t.a),cover*uOpacity);}`
  const LENS_FS = `uniform sampler2D tDiffuse;uniform float uBandTop,uBandBot,uStrength,uCurve,uChromaticAberration;varying vec2 vUv;
    float sag(float t){t=clamp(pow(t,uCurve),0.,1.);return 1.-sqrt(1.-t*t);}
    void main(){vec2 uv=vUv;float dist=0.;
    if(uBandTop>0.&&uv.y>1.-uBandTop){float t=(uv.y-(1.-uBandTop))/uBandTop;dist=sag(t)*uBandTop*uStrength;uv.y-=dist;}
    else if(uBandBot>0.&&uv.y<uBandBot){float t=(uBandBot-uv.y)/uBandBot;dist=sag(t)*uBandBot*uStrength;uv.y+=dist;}
    uv=clamp(uv,vec2(0.),vec2(1.));
    if(dist==0.||uChromaticAberration==0.){gl_FragColor=vec4(texture2D(tDiffuse,uv).rgb,1.);}
    else{vec3 fc=vec3(0.);vec3 ws=vec3(0.);for(int i=0;i<16;i++){float t=float(i)/15.;vec3 w=vec3(smoothstep(.8,.2,t),smoothstep(0.,.5,t)*smoothstep(1.,.5,t),smoothstep(.2,.8,t));
    float shift=(t-.5)*uChromaticAberration*dist*30.;vec2 su=clamp(uv+vec2(0.,shift),vec2(0.),vec2(1.));fc+=texture2D(tDiffuse,su).rgb*w;ws+=w;}
    gl_FragColor=vec4(fc/ws,1.);}
    #include <colorspace_fragment>
    }`
  let rt = null, postScene = null, postCam = null
  if (lens) {
    rt = new THREE.WebGLRenderTarget(p * dpr, P * dpr, { samples: 4, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, colorSpace: THREE.SRGBColorSpace })
    const lensU = { tDiffuse: { value: rt.texture }, uBandTop: { value: o.glassBandTopPct }, uBandBot: { value: o.glassBandBotPct }, uStrength: { value: o.glassStrength }, uCurve: { value: o.glassCurve }, uChromaticAberration: { value: .01 } }
    postScene = new THREE.Scene(); postCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1)
    postScene.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ uniforms: lensU, vertexShader: `varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}`, fragmentShader: LENS_FS, depthTest: false, depthWrite: false })))
  }

  const place = (m, x, y, w, h) => { m.position.set(x + w / 2, -(y + h / 2), 0) }
  const texts = []
  const canvasTex = cv => { const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.minFilter = THREE.LinearFilter; t.generateMipmaps = false; return t }
  const makeText = (text, size, f, color, track = 0) => {
    const r = textCanvas(text, size, f, color, track)
    const m = new THREE.Mesh(new THREE.PlaneGeometry(r.w, r.h), new THREE.ShaderMaterial({ uniforms: { uTex: { value: canvasTex(r.cv) }, uOpacity: { value: 1 } }, vertexShader: VS, fragmentShader: TEXT_FS, transparent: true, depthWrite: false }))
    m.userData = { text, size, f, color, track, wPx: r.w, hPx: r.h, ascentPx: r.asc }; texts.push(m); return m
  }
  const redrawText = (m, shown) => {
    const u = m.userData; const r = textCanvas(shown, u.size, u.f, u.color, u.track); const old = m.material.uniforms.uTex.value
    m.material.uniforms.uTex.value = canvasTex(r.cv); old && old.dispose()
    if (Math.abs(r.w - u.wPx) > .5 || Math.abs(r.h - u.hPx) > .5) { u.wPx = r.w; u.hPx = r.h; u.ascentPx = r.asc; m.geometry.dispose(); m.geometry = new THREE.PlaneGeometry(r.w, r.h) }
  }
  const chipCanvas = (num, st) => {
    const lab = textCanvas(num + '  ' + st.label, o.chipSizePx, F.title(o.chipSizePx), '#ededeb')
    const dotW = 12, cw = lab.w + o.chipPadXPx * 2 + dotW, ch = lab.h + o.chipPadTopPx + o.chipPadBottomPx
    const cc = document.createElement('canvas'); cc.width = cw * dpr; cc.height = ch * dpr; const cx = cc.getContext('2d')
    cx.drawImage(lab.cv, (o.chipPadXPx + dotW) * dpr, o.chipPadTopPx * dpr)
    cx.fillStyle = TONE[st.tone]; cx.beginPath(); cx.arc((o.chipPadXPx + 3) * dpr, (o.chipPadTopPx + lab.asc * .62) * dpr, 3 * dpr, 0, Math.PI * 2); cx.fill()
    return { cc, cw, ch }
  }

  const ARTW = COARSE || p <= 640 ? 768 : 1024
  const blank = new THREE.DataTexture(new Uint8Array([22, 22, 24, 255]), 1, 1); blank.needsUpdate = true
  const tiles = PROJECTS.map((item, i) => {
    const u = { uTex: { value: blank }, uOpacity: { value: 1 }, uReveal: { value: 0 }, uTime: { value: 0 }, uHover: { value: 0 } }
    const mat = new THREE.ShaderMaterial({ uniforms: u, vertexShader: VS, fragmentShader: TILE_FS, transparent: true, depthWrite: false })
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), mat); B.add(mesh)
    const st = STATUS[item.status]
    const title = makeText(item.title, o.titleSizePx, F.title(o.titleSizePx), o.ink)
    const cat = makeText(item.category + ', ' + item.period, o.catSizePx, F.serif(o.catSizePx), o.mute)
    const tech = makeText(item.tech.slice(0, 4).join('  ·  '), o.techSizePx, F.small(o.techSizePx), '#6f6f6d')
    B.add(title, cat, tech)
    const { cc, cw, ch } = chipCanvas(String(i + 1).padStart(2, '0'), st)
    const cu = { uTex: { value: canvasTex(cc) }, uSrc: u.uTex, uReveal: u.uReveal, uOpacity: { value: 1 }, uImgSizePx: { value: new THREE.Vector2(1, 1) }, uOriginPx: { value: new THREE.Vector2() },
      uSizePx: { value: new THREE.Vector2(cw, ch) }, uRadiusPx: { value: o.chipRadiusPx }, uBlurPx: { value: o.chipBlurPx }, uBgAlpha: { value: o.chipBgAlpha } }
    const chip = new THREE.Mesh(new THREE.PlaneGeometry(cw, ch), new THREE.ShaderMaterial({ uniforms: cu, vertexShader: VS, fragmentShader: CHIP_FS, transparent: true, depthWrite: false })); chip.renderOrder = 3; chip.userData = { wPx: cw, hPx: ch }; B.add(chip)
    const art = document.createElement('canvas'); art.width = ARTW; art.height = Math.round(ARTW * 9 / 16)
    return { item, n: i + 1, mesh, mat, u, title, cat, tech, chip, art, top: 0, h: 0, loaded: false }
  })
  const loadTile = t => {
    if (t.loaded) return; t.loaded = true
    drawArt(t.art, { kind: 'project', id: t.item.id, title: t.item.title, n: t.n }); t.u.uTex.value = canvasTex(t.art)
    G.to(t.u.uReveal, { value: 1, duration: REDUCED ? 0 : .8, ease: 'power2.out' })
  }

  // headline + footer
  const hA = makeText('Selected work — ', o.headGroteskSizePx, F.title(o.headGroteskSizePx), o.ink, -.16)
  const hB = makeText('Tools, Systems and Experiments', o.headTeodorSizePx, F.serif(o.headTeodorSizePx), o.ink)
  const hB1 = makeText('Tools, Systems', o.headTeodorSizePx, F.serif(o.headTeodorSizePx), o.ink)
  const hB2 = makeText('and Experiments', o.headTeodorSizePx, F.serif(o.headTeodorSizePx), o.ink)
  ;[hA, hB, hB1, hB2].forEach(m => B.add(m))
  const fA = makeText(PROFILE.name + ' — Illustrations are diagrams, not screenshots', o.footerSizePx, F.serif(o.footerSizePx), o.mute)
  const fL = makeText(PROFILE.name, o.footerSizePx, F.serif(o.footerSizePx), o.mute), fR = makeText('Illustrations, not screenshots', o.footerSizePx, F.serif(o.footerSizePx), o.mute)
  ;[fA, fL, fR].forEach(m => B.add(m))

  let pageH = P
  const layout = () => {
    o.cols = p <= 640 ? 1 : p <= 1024 ? 2 : 3
    const cw = (p - 2 * o.pagePadPx - o.colGapPx * (o.cols - 1)) / o.cols, mob = p <= 640
    o.headTopPx = mob ? 120 : 180
    hB.visible = !mob; hB1.visible = mob; hB2.visible = mob
    const rows = mob ? [[hA, hB1], [hB2]] : [[hA, hB]]; const lh = Math.round(o.headTeodorSizePx * o.headLineMul)
    let base = o.headTopPx + Math.max(...rows[0].map(e => e.userData.ascentPx)), bottom = o.headTopPx
    rows.forEach((row, ri) => {
      if (ri > 0) base += lh; const tw = row.reduce((s, e) => s + e.userData.wPx, 0); let x = (p - tw) / 2
      row.forEach(e => { const y = base - e.userData.ascentPx; place(e, x, y, e.userData.wPx, e.userData.hPx); x += e.userData.wPx; bottom = Math.max(bottom, y + e.userData.hPx) })
    })
    const start = bottom + o.headBotPx; const rowBot = []; let y = start, maxY = start
    tiles.forEach((t, a) => {
      const i = a % o.cols, n = Math.floor(a / o.cols), x = o.pagePadPx + i * (cw + o.colGapPx), h = cw / o.tileAspect; if (i === 0) y = n === 0 ? start : rowBot[n - 1] + o.rowGapPx
      t.mesh.geometry.dispose(); t.mesh.geometry = new THREE.PlaneGeometry(cw, h); place(t.mesh, x, y, cw, h); t.top = y; t.h = h; t.x = x; t.w = cw
      const cy = Math.round(y + o.chipMarginPx), cxp = Math.round(x + o.chipMarginPx); const cu = t.chip.material.uniforms; cu.uImgSizePx.value.set(cw, h); cu.uOriginPx.value.set(cxp - x, cy - y)
      place(t.chip, cxp, cy, t.chip.userData.wPx, t.chip.userData.hPx)
      let f = y + h + o.imgTextGapPx; place(t.title, x, f, t.title.userData.wPx, t.title.userData.hPx); f += t.title.userData.hPx + o.titleCatGapPx
      place(t.cat, x, f, t.cat.userData.wPx, t.cat.userData.hPx); f += t.cat.userData.hPx + o.techGapPx
      place(t.tech, x, f, t.tech.userData.wPx, t.tech.userData.hPx); f += t.tech.userData.hPx + o.textBlockPadPx
      rowBot[n] = Math.max(rowBot[n] || 0, f); maxY = Math.max(maxY, f)
    })
    const fy = maxY + o.footerTopPx; fA.visible = !mob; fL.visible = mob; fR.visible = mob
    if (mob) { place(fL, o.pagePadPx, fy, fL.userData.wPx, fL.userData.hPx); place(fR, p - o.pagePadPx - fR.userData.wPx, fy, fR.userData.wPx, fR.userData.hPx); maxY = fy + fL.userData.hPx + 110 }
    else { place(fA, (p - fA.userData.wPx) / 2, fy, fA.userData.wPx, fA.userData.hPx); maxY = fy + fA.userData.hPx + 110 }
    pageH = Math.max(P, maxY)
  }
  layout()

  // scramble reveal on the headline
  const GLY = '.:·,;_'
  const scramble = (m, delay) => {
    if (REDUCED) return; const full = m.userData.text; const st = { t: 0 }; m.material.uniforms.uOpacity.value = 0
    G.to(m.material.uniforms.uOpacity, { value: 1, duration: .3, delay })
    let last = -1; G.to(st, { t: 1, duration: 1.1, delay, ease: 'power2.out', onUpdate: () => {
      const f = Math.floor(st.t * 30); if (f === last) return; last = f
      redrawText(m, [...full].map((c, i) => { if (c === ' ') return c; const k = i / full.length; return st.t > k * .7 + .3 * Math.random() ? c : GLY[(Math.random() * GLY.length) | 0] }).join(''))
    }, onComplete: () => redrawText(m, full) })
  }

  // ---- scroll (wheel, touch, keys) ----
  let ex = 0, eg = 0, eP = 0, touching = false, ty = 0, tt = 0
  const maxS = () => Math.max(0, pageH - P), clampS = v => Math.min(maxS(), Math.max(0, v))
  const cv = renderer.domElement
  window.addEventListener('wheel', e => { if (!running || anyOpen() || e.target.closest?.('.menu')) return; e.preventDefault(); eP = 0; ex = clampS(ex + e.deltaY) }, { passive: false })
  cv.addEventListener('touchstart', e => { if (e.touches.length !== 1) { touching = false; return } touching = true; ty = e.touches[0].clientY; tt = performance.now(); eP = 0 }, { passive: true })
  cv.addEventListener('touchmove', e => { if (!touching || e.touches.length !== 1) return; e.cancelable && e.preventDefault(); const y = e.touches[0].clientY, d = ty - y; ty = y; const n = performance.now(), dt = Math.max(1, n - tt); tt = n; eP = d / dt * 16; ex = clampS(ex + d) }, { passive: false })
  cv.addEventListener('touchend', e => { if (e.touches.length === 0) touching = false }, { passive: true })
  window.addEventListener('keydown', e => {
    if (!running || anyOpen()) return
    const d = { ArrowDown: 80, ArrowUp: -80, PageDown: P * .85, PageUp: -P * .85, ' ': P * .85, Home: -1e9, End: 1e9 }[e.key]
    if (d !== undefined && !e.target.closest?.('button,a')) { e.preventDefault(); eP = 0; ex = clampS(ex + d) }
  })

  // ---- hover / bubble / click ----
  const pc = document.getElementById('pCur'); G.set(pc, { xPercent: -50, yPercent: -50, opacity: 0, scale: .6 })
  const qx = G.quickTo(pc, 'x', { duration: .5, ease: 'power3.out' }), qy = G.quickTo(pc, 'y', { duration: .5, ease: 'power3.out' })
  const ray = new THREE.Raycaster(), ndc = new THREE.Vector2(), meshes = tiles.map(t => t.mesh); let hov = null
  const touch = 'ontouchstart' in window || navigator.maxTouchPoints > 0
  const pick = (cx, cy) => { const r = cv.getBoundingClientRect(); ndc.x = ((cx - r.left) / r.width) * 2 - 1; ndc.y = -((cy - r.top) / r.height) * 2 + 1; ray.setFromCamera(ndc, cam); const h = ray.intersectObjects(meshes, false); return h.length ? tiles.find(t => t.mesh === h[0].object) : null }
  const setActive = (t, on) => { if (!t) return; t.active = on; G.to(t.u.uHover, { value: on ? 1 : 0, duration: on ? .6 : .45, ease: on ? o.hoverEase : 'power2.out', overwrite: true }); if (!on) { drawArt(t.art, { kind: 'project', id: t.item.id, title: t.item.title, n: t.n }); t.u.uTex.value.needsUpdate = true } }
  const setHov = (t, bubble = true) => {
    if (t === hov) return; setActive(hov, false); hov = t
    if (t) { loadTile(t); setActive(t, true) }
    if (!touch && bubble) { G.killTweensOf(pc, 'opacity,scale'); G.to(pc, { opacity: t ? 1 : 0, scale: t ? 1 : .8, duration: t ? .75 : .6, ease: o.hoverEase }) }
    cv.style.cursor = t ? 'pointer' : 'default'
  }
  let pend = false, mx = 0, my = 0
  window.addEventListener('pointermove', e => { if (!running || e.pointerType === 'touch') return; qx(e.clientX); qy(e.clientY); mx = e.clientX; my = e.clientY; pend = true })
  let downAt = null; cv.addEventListener('pointerdown', e => { downAt = { x: e.clientX, y: e.clientY } })
  cv.addEventListener('click', e => { if (downAt && Math.hypot(e.clientX - downAt.x, e.clientY - downAt.y) > 8) return; const t = pick(e.clientX, e.clientY); if (t) openProject(t.item.id) })

  // keyboard: an off-screen button per project; focus scrolls its tile into view and highlights it
  const list = document.getElementById('p-list')
  list.innerHTML = tiles.map((t, i) => `<li><button type="button" data-project="${t.item.id}" data-i="${i}">${String(t.n).padStart(2, '0')} ${t.item.title} — ${t.item.category}, ${STATUS[t.item.status].label}</button></li>`).join('')
  list.addEventListener('focusin', e => { const b = e.target.closest('button'); if (!b) return; const t = tiles[+b.dataset.i]; ex = clampS(t.top - (P - t.h) / 2); setHov(t, false) })
  list.addEventListener('focusout', () => setHov(null, false))

  // touch and narrow screens: the tile nearest the viewport centre animates
  let mobActive = null
  const mobileSwap = () => {
    if (p > o.hoverBreakpointPx && !touch) return; const mid = eg + P / 2; let best = null, bd = 1e9
    tiles.forEach(t => { const d = Math.abs(t.top + t.h / 2 - mid); if (d < bd) { bd = d; best = t } })
    if (best !== mobActive) { setActive(mobActive, false); mobActive = best; if (best) { loadTile(best); best.active = true } }
  }

  let raf = 0, running = false, t0 = performance.now(), frames = 0, lastArt = 0
  const loop = now => {
    if (!running) return; raf = requestAnimationFrame(loop)
    if (!touching && Math.abs(eP) > .05) { ex = clampS(ex + eP); eP *= .95; if (ex <= 0 || ex >= maxS()) eP = 0 }
    eg += (ex - eg) * o.ease; if (Math.abs(ex - eg) < .01) eg = ex; B.position.y = eg
    const time = (now - t0) / 1000
    tiles.forEach(t => { t.u.uTime.value = time; if (!t.loaded && t.top < eg + P * 1.6 && t.top + t.h > eg - P * .6) loadTile(t) })
    if (pend) { pend = false; setHov(pick(mx, my)) }
    if (++frames % 10 === 0) mobileSwap()
    if (!REDUCED && now - lastArt > 33) {
      lastArt = now
      const a = hov || (mobActive && mobActive.active ? mobActive : null)
      if (a && a.loaded) { drawArt(a.art, { kind: 'project', id: a.item.id, title: a.item.title, n: a.n }, time); a.u.uTex.value.needsUpdate = true }
    }
    if (lens) { renderer.setRenderTarget(rt); renderer.render(scene, cam); renderer.setRenderTarget(null); renderer.render(postScene, postCam) }
    else renderer.render(scene, cam)
  }
  const resize = () => { p = host.clientWidth; P = host.clientHeight; if (!p || !P) return; renderer.setSize(p, P); rt && rt.setSize(p * dpr, P * dpr); placeCam(); layout(); ex = clampS(ex) }
  window.addEventListener('resize', () => { if (running) resize() })
  document.fonts && document.fonts.ready.then(() => { texts.forEach(m => redrawText(m, m.userData.text)); layout() })

  // tiles rise in on entry
  const enter = () => {
    if (REDUCED) return; scramble(hA, .15); scramble(hB, .3); scramble(hB1, .3); scramble(hB2, .4)
    tiles.forEach((t, i) => {
      const d = .35 + (i % o.cols) * .08 + Math.floor(i / o.cols) * .06
      ;[t.mat, t.chip.material, t.title.material, t.cat.material, t.tech.material].forEach(m => { m.uniforms.uOpacity.value = 0; G.to(m.uniforms.uOpacity, { value: 1, duration: .9, delay: d, ease: 'power2.out' }) })
      ;[t.mesh, t.chip, t.title, t.cat, t.tech].forEach(m => { const y = m.position.y; G.fromTo(m.position, { y: y - 60 }, { y, duration: 1.2, delay: d, ease: EXPO }) })
    })
  }
  let entered = false
  return {
    start() { running = true; resize(); raf = requestAnimationFrame(loop); if (!entered) { entered = true; enter() } },
    stop() { running = false; cancelAnimationFrame(raf); setHov(null); setActive(mobActive, false); mobActive = null; G.killTweensOf(pc, 'opacity,scale'); G.set(pc, { opacity: 0, scale: .6 }) },
  }
}
