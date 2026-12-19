// View 00, home: a bust of Raul built from glowing dots. The same dots first spell out the intro (WELCOME., the name,
// "Always building.") and then fly into the bust, so the intro and the home page are one continuous scene.
// Technique adapted from the dot-portrait reference (surface sampling, additive point sprites, a light on the cursor,
// a head that turns on the neck); the figure itself is procedural, see bust-model.js.
import * as THREE from 'three'
import { REDUCED, COARSE } from './util.js'

const SCALE = 4 // the model is in metres; the scene in quarter metres, which keeps the light falloff numbers readable
const INK = new THREE.Color('#ededeb'), VIOLET = new THREE.Color('#896ede'), BG = 0x0c0c0d

// Chapters of the intro, in order. Each line is drawn into a canvas and sampled into dots.
// Copy comes from content.js: WELCOME, the name, and the last line of the profile statement.
const serif = (w, px) => `italic ${w} ${px}px Newsreader, Georgia, serif`
const sans = (w, px) => `${w} ${px}px Geist, ui-sans-serif, system-ui, sans-serif`

const VERT = `
  attribute vec3 aNormal, aAmb, aT0, aT1, aT2, aOn;
  attribute vec2 aShade;
  attribute float aPart, aRand, aKey;
  // uAmp: 1 for full motion, lower under reduced motion (same choreography, shorter flights). uBreath: idle motion on/off.
  uniform float uTime, uForm, uStage, uSize, uShine, uDirect, uAmp, uBreath, uFadeY, uGain;
  uniform vec2 uHead, uRingC, uRingR;
  uniform vec3 uLight;
  varying float vB, vA, vTint;

  mat3 rotY(float a) { float c = cos(a), s = sin(a); return mat3(c, 0., -s, 0., 1., 0., s, 0., c); }
  mat3 rotX(float a) { float c = cos(a), s = sin(a); return mat3(1., 0., 0., 0., c, s, 0., -s, c); }
  float hash(float n) { return fract(sin(n) * 43758.5453); }
  float ease(float t) { return t < .5 ? 4. * t * t * t : 1. - pow(-2. * t + 2., 3.) / 2.; }
  // Progress of one particle through one chapter change: a sweep from left to right with a little scatter.
  float seg(float s, float k, float spread) {
    return ease(clamp((s - k - (aKey * spread + aRand * .14)) / (1. - spread - .14), 0., 1.));
  }
  vec3 scatter(float r) { return vec3(hash(r * 17.1) - .5, hash(r * 31.7) - .5, hash(r * 7.3) * .8 + .2); }
  const float PI = 3.14159265;

  void main() {
    float r2 = hash(aRand * 91.7);
    // --- the bust, turned on the neck ---
    vec3 home = position, n = aNormal;
    float head = smoothstep(-.3, .3, home.y);
    mat3 turn = rotY(uHead.x * (.18 + .82 * head)) * rotX(uHead.y * head);
    vec3 pivot = vec3(0., .1, -.06);
    home = turn * (home - pivot) + pivot;
    n = turn * n;
    home += n * sin(uTime * 1.3 + aRand * 60.) * .007 * uBreath;            // breathing, each dot on its own clock
    home.y += sin(uTime * .8) * .008 * (1. - head) * uBreath;                // the shoulders rise and fall

    // --- WELCOME. forms out of the dust (uForm runs 0 -> 1 on load) ---
    float f = ease(clamp((uForm - (aKey * .42 + aRand * .12)) / .46, 0., 1.));
    vec3 p = mix(mix(aT0, aAmb, uAmp), aT0, f);
    // --- chapter changes, driven by the scroll position (uStage 0 -> 2) ---
    float e1 = seg(uStage, 0., .32), e2 = seg(uStage, 1., .32);
    p = mix(p, aT1, e1) + scatter(aRand) * sin(e1 * PI) * .5 * uAmp;
    p = mix(p, aT2, e2) + scatter(aRand + 1.) * sin(e2 * PI) * .5 * uAmp;
    p = mix(p, aAmb, uDirect);
    p += vec3(sin(uTime * .9 + aRand * 50.), cos(uTime * .7 + aRand * 40.), 0.) * .006 * uBreath;

    // --- the assembly (uStage 2 -> 3), in two beats ---
    // 1. the words break apart and gather into a ring around where he will stand, each dot at the angle of its destination;
    vec2 d = position.xy - uRingC;
    float rad = clamp(length(d / uRingR), 0., 1.);
    float ea = ease(clamp((uStage - 2. - aKey * .12 - aRand * .1) / .36, 0., 1.));
    // 2. the ring closes in: the outline first, the face last.
    float eb = ease(clamp((uStage - 2.4 - (1. - rad) * .3 - aRand * .1) / .2, 0., 1.));
    float ang = atan(d.y, d.x) + ea * (1. - eb) * .5 * uAmp;                  // the ring turns slowly while it waits
    vec3 ring = vec3(uRingC + vec2(cos(ang), sin(ang)) * uRingR * (1. + (r2 - .5) * .1), (hash(aRand * 5.3) - .5) * .5);
    ring = mix(home + (scatter(aRand + 3.) - vec3(.5, .5, .5)) * .3, ring, uAmp);
    p = mix(p, ring, ea);
    p = mix(p, home, eb) + vec3(0., 0., .7) * sin(eb * PI) * uAmp;           // they arc toward the viewer as they land

    vec4 mv = modelViewMatrix * vec4(p, 1.);
    gl_Position = projectionMatrix * mv;

    // --- light: the visitor's light, a soft key, a rim ---
    vec3 toL = uLight - p;
    float near = 1. / (1. + dot(toL, toL) * 1.5);
    float on = mix(mix(mix(aOn.x * f, aOn.y, e1), aOn.z, e2) * (1. - uDirect), 1., ea);
    float bt = (.16 + on * .78) * (1. + near * 2.2);
    float key = max(dot(n, normalize(vec3(-.5, .6, .7))), 0.);
    float facing = (viewMatrix * vec4(n, 0.)).z;
    float rim = pow(1. - abs(facing), 3.);
    float lit = max(dot(n, normalize(toL)), 0.) * near;
    float bb = (.12 + key * key * .66 + lit * 3. + rim * .26) * 1.3;
    bb *= mix(.18, 1., smoothstep(-.25, .3, facing));
    float ridge = aShade.x, open = aShade.y;
    bb *= (.3 + .7 * open * open) * (1. + ridge * .45);
    // hair, white T-shirt, its neckline, stubble (fine and a little dimmer), the dark blazer
    bb *= aPart == 1. ? .82 : aPart == 2. ? .95 : aPart == 3. ? 1.2 : aPart == 5. ? .92 : aPart == 6. ? .62 : aPart == 4. ? 1.15 : 1.;
    float band = home.y - home.x * .5 - uShine;                              // one sweep of light once he has formed
    bb += exp(-band * band * 6.) * .9;
    float b = mix(bt * (.72 + r2 * .5), bb * (.86 + r2 * .28), eb);
    b *= 1. + (sin(e1 * PI) * .35 + sin(e2 * PI) * .35 + sin(ea * PI) * .3 + sin(eb * PI) * .6 + sin(f * PI) * .6) * uAmp;
    vB = b * uGain;
    vTint = clamp(near * 1.6, 0., 1.);
    // The bust's bottom edge falls away softly instead of being cut by the frame.
    vA = mix(1., smoothstep(uFadeY, uFadeY + .7, p.y), eb);
    float size = uSize * mix((.45 + r2 * r2 * 1.25) * (.85 + on * .3), (.62 + r2 * r2 * .7) * (aPart == 1. ? .9 : aPart == 5. ? .82 : 1.), eb);
    gl_PointSize = size / -mv.z;
  }
`
const FRAG = `
  uniform vec3 uInk, uTint;
  varying float vB, vA, vTint;
  void main() {
    vec2 c = gl_PointCoord - .5;
    float r = length(c);
    if (r > .5) discard;
    float a = exp(-r * r * 16.) * vA;
    gl_FragColor = vec4(mix(uInk, uTint, vTint * .45) * vB * a, 1.);
  }
`
const DUST_VERT = `
  attribute float aRand;
  uniform float uTime, uSize, uOn;
  varying float vB;
  void main() {
    vec3 p = position;
    p.y = mod(p.y + uTime * (.03 + aRand * .05) + 6., 12.) - 6.;
    p.x += sin(uTime * .2 + aRand * 40.) * .15;
    vec4 mv = modelViewMatrix * vec4(p, 1.);
    gl_Position = projectionMatrix * mv;
    gl_PointSize = uSize * (.5 + aRand) / -mv.z;
    vB = (.08 + aRand * .14) * uOn;
  }
`
const DUST_FRAG = `
  uniform vec3 uInk;
  varying float vB;
  void main() {
    float r = length(gl_PointCoord - .5);
    if (r > .5) discard;
    gl_FragColor = vec4(uInk * vB * exp(-r * r * 16.), 1.);
  }
`
const LIGHT_VERT = `
  uniform float uSize, uOn;
  void main() {
    vec4 mv = modelViewMatrix * vec4(position, 1.);
    gl_Position = projectionMatrix * mv;
    gl_PointSize = uSize * uOn / -mv.z;
  }
`
const LIGHT_FRAG = `
  uniform vec3 uTint;
  void main() {
    float r = length(gl_PointCoord - .5) * 2.;
    float core = smoothstep(.12, .06, r);
    float glow = exp(-r * 5.) * .35 + exp(-r * 14.) * .55;
    gl_FragColor = vec4(vec3(core) + mix(vec3(1.), uTint, .55) * glow, 1.);
  }
`

// The bust is computed in a worker (about 1-2 s of maths); without module workers it is built here, a little later.
function loadBust(count, onProgress) {
  const local = () => new Promise((res, rej) => setTimeout(() => import('./bust-model.js').then(m => res(m.buildBust(count, 7, onProgress))).catch(rej), 50))
  let w
  try { w = new Worker(new URL('./bust-worker.js', import.meta.url), { type: 'module' }) } catch { return local() }
  return new Promise((res, rej) => {
    w.onmessage = ({ data }) => { if (data.bust) { w.terminate(); res(data.bust) } else onProgress(data.progress) }
    w.onerror = e => { e.preventDefault(); w.terminate(); local().then(res, rej) }
    w.postMessage({ count })
  })
}

// Pixels of a line of type, as points in a w x h box centred on (0, 0); y up.
function typePoints(lines, font, boxW, boxH, want) {
  const cv = document.createElement('canvas'), c = cv.getContext('2d', { willReadFrequently: true })
  const px = 220, lh = px * 1.02
  c.font = font(px)
  const widths = lines.map(l => c.measureText(l).width)
  const W = Math.ceil(Math.max(...widths)) + 20, H = Math.ceil(lh * lines.length + px * .35)
  cv.width = W; cv.height = H
  c.font = font(px); c.fillStyle = '#fff'; c.textBaseline = 'alphabetic'; c.textAlign = 'center'
  lines.forEach((l, i) => c.fillText(l, W / 2, px * .92 + i * lh))
  const d = c.getImageData(0, 0, W, H).data, filled = []
  for (let y = 0; y < H; y += 2) for (let x = 0; x < W; x += 2) if (d[(y * W + x) * 4 + 3] > 140) filled.push(x, y)
  const k = Math.min(boxW / W, boxH / H), out = new Float32Array(want * 3), cnt = filled.length / 2
  for (let i = 0; i < want; i++) {
    const j = Math.floor(Math.random() * cnt) * 2
    out[i * 3] = (filled[j] + Math.random() * 2 - W / 2) * k
    out[i * 3 + 1] = (H / 2 - filled[j + 1] - Math.random() * 2) * k
    out[i * 3 + 2] = (Math.random() - .5) * .04
  }
  // sort by x so the sweep of every transition runs left to right through the letters and on into the bust
  const idx = Array.from({ length: want }, (_, i) => i).sort((a, b) => out[a * 3] - out[b * 3])
  const sorted = new Float32Array(want * 3)
  idx.forEach((s, i) => { sorted[i * 3] = out[s * 3]; sorted[i * 3 + 1] = out[s * 3 + 1]; sorted[i * 3 + 2] = out[s * 3 + 2] })
  return sorted
}

export function Home({ lines, onProgress = () => {}, onFormed = () => {} }) {
  const host = document.getElementById('h-cv')
  const dprMax = Math.min(devicePixelRatio, 2)
  let dpr = dprMax
  const N = COARSE || Math.min(innerWidth, innerHeight) < 700 ? 15000 : 34000
  const renderer = new THREE.WebGLRenderer({ antialias: false, powerPreference: 'high-performance' }) // throws without WebGL
  renderer.setPixelRatio(dpr); renderer.setClearColor(BG, 1)
  renderer.domElement.setAttribute('aria-hidden', 'true')
  host.appendChild(renderer.domElement)
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(30, 1, .1, 60)
  const tn = Math.tan(THREE.MathUtils.degToRad(15))

  // ---------- geometry: one buffer, every target the dots will visit ----------
  const g = new THREE.BufferGeometry()
  const attr = (name, size) => { const a = new THREE.BufferAttribute(new Float32Array(N * size), size); g.setAttribute(name, a); return a }
  const aPos = attr('position', 3), aNor = attr('aNormal', 3), aShade = attr('aShade', 2), aPart = attr('aPart', 1)
  const aAmb = attr('aAmb', 3), aT = [attr('aT0', 3), attr('aT1', 3), attr('aT2', 3)], aOn = attr('aOn', 3)
  const aRand = attr('aRand', 1), aKey = attr('aKey', 1)
  for (let i = 0; i < N; i++) { aRand.array[i] = Math.random(); aKey.array[i] = i / N; aShade.array[i * 2 + 1] = 1 }

  const U = {
    uTime: { value: 0 }, uForm: { value: 0 }, uStage: { value: 0 }, uSize: { value: 13 * dpr }, uShine: { value: 99 },
    uDirect: { value: 0 }, uAmp: { value: REDUCED ? .25 : 1 }, uBreath: { value: REDUCED ? 0 : 1 }, uRingC: { value: new THREE.Vector2(0, .3) }, uRingR: { value: new THREE.Vector2(1.3, 1.55) }, uFadeY: { value: -1.35 }, uGain: { value: N < 20000 ? 1.25 : 1 }, uHead: { value: new THREE.Vector2() },
    uLight: { value: new THREE.Vector3(-1.4, 1.4, 1.6) }, uInk: { value: INK }, uTint: { value: VIOLET },
  }
  const pts = new THREE.Points(g, new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG, uniforms: U, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }))
  pts.frustumCulled = false; scene.add(pts)

  const LU = { uSize: { value: 150 * dpr }, uOn: { value: 0 }, uTint: { value: VIOLET } }
  const lg = new THREE.BufferGeometry(); lg.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, 0], 3))
  const light = new THREE.Points(lg, new THREE.ShaderMaterial({ vertexShader: LIGHT_VERT, fragmentShader: LIGHT_FRAG, uniforms: LU, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }))
  light.frustumCulled = false; scene.add(light)

  const DN = N > 20000 ? 700 : 320, dp = new Float32Array(DN * 3), dr = new Float32Array(DN)
  for (let i = 0; i < DN; i++) { dp.set([(Math.random() - .5) * 14, (Math.random() - .5) * 12, -7 + 7 * Math.random()], i * 3); dr[i] = Math.random() }
  const dg = new THREE.BufferGeometry(); dg.setAttribute('position', new THREE.BufferAttribute(dp, 3)); dg.setAttribute('aRand', new THREE.BufferAttribute(dr, 1))
  const DU = { uTime: U.uTime, uSize: { value: 18 * dpr }, uOn: { value: 0 }, uInk: U.uInk }
  const dust = new THREE.Points(dg, new THREE.ShaderMaterial({ vertexShader: DUST_VERT, fragmentShader: DUST_FRAG, uniforms: DU, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }))
  dust.frustumCulled = false; scene.add(dust)

  // ---------- framing ----------
  let w = 1, h = 1, halfH = 1.4, target = new THREE.Vector3()
  const frame = () => {
    w = host.clientWidth || innerWidth; h = host.clientHeight || innerHeight
    renderer.setSize(w, h, false); camera.aspect = w / h
    const portrait = camera.aspect < .8
    // Desktop: crown near the top, shoulders cut by the bottom edge. Portrait: keep the shoulders, sit him high.
    halfH = Math.max(1.42, (portrait ? .8 : 1.2) / camera.aspect)
    target.set(0, portrait ? .25 - (halfH - 1.42) * .2 : .26, 0)
    camera.position.set(0, target.y, halfH / tn); camera.lookAt(target); camera.updateProjectionMatrix()
    U.uFadeY.value = portrait ? -1.3 : target.y - halfH - .15
    // the ring the words gather into before he forms: just around him, never off screen
    U.uRingC.value.set(0, target.y + .05); U.uRingR.value.set(Math.min(1.35, halfH * camera.aspect * .86), Math.min(1.5, halfH * .78))
    // a further camera draws smaller dots; keep them reading at the same weight, and a little heavier when there are fewer
    const sz = Math.pow(halfH / 1.42, .75) * (N < 20000 ? 1.2 : 1)
    U.uSize.value = 13 * dpr * sz; LU.uSize.value = 150 * dpr * sz; DU.uSize.value = 18 * dpr
  }

  // ---------- the words ----------
  const layoutText = () => {
    const halfW = halfH * camera.aspect, portrait = camera.aspect < .8
    const boxW = 2 * halfW * (portrait ? .86 : .62), boxH = 2 * halfH * (portrait ? .3 : .34)
    const K = Math.round(N * .6), stride = N / K
    lines().forEach((ch, c) => {
      const pts = typePoints(portrait ? ch.narrow || ch.text : ch.text, ch.font, boxW, boxH, K)
      const T = aT[c].array, on = aOn.array
      for (let i = 0; i < N; i++) { T[i * 3] = aAmb.array[i * 3]; T[i * 3 + 1] = aAmb.array[i * 3 + 1]; T[i * 3 + 2] = aAmb.array[i * 3 + 2]; on[i * 3 + c] = 0 }
      const lift = target.y + halfH * (portrait ? .12 : .06)
      for (let j = 0; j < K; j++) {
        const i = Math.min(N - 1, Math.floor(j * stride))
        T[i * 3] = pts[j * 3]; T[i * 3 + 1] = pts[j * 3 + 1] + lift; T[i * 3 + 2] = pts[j * 3 + 2]; on[i * 3 + c] = 1
      }
      aT[c].needsUpdate = true
    })
    aOn.needsUpdate = true
  }
  const layoutAmbient = () => {
    const halfW = halfH * camera.aspect
    for (let i = 0; i < N; i++) {
      const z = -3.5 + Math.random() * 4.5, s = (halfH / tn - z) * tn / halfH // spread wider the deeper it sits
      aAmb.array.set([(Math.random() - .5) * 2.3 * halfW * s, target.y + (Math.random() - .5) * 2.2 * halfH * s, z], i * 3)
    }
    aAmb.needsUpdate = true
  }

  // ---------- the bust: sorted by x so the last sweep carries the letters across into him ----------
  let bustReady = false, failed = false
  let progressCb = onProgress
  const ready = loadBust(N, f => progressCb(f)).then(b => {
    const order = Array.from({ length: b.count }, (_, i) => i).sort((a, c) => b.pos[a * 3] - b.pos[c * 3])
    for (let i = 0; i < N; i++) {
      const s = order[Math.min(b.count - 1, Math.floor(i * b.count / N))]
      aPos.array[i * 3] = b.pos[s * 3] * SCALE; aPos.array[i * 3 + 1] = b.pos[s * 3 + 1] * SCALE; aPos.array[i * 3 + 2] = b.pos[s * 3 + 2] * SCALE
      aNor.array.set(b.nor.subarray(s * 3, s * 3 + 3), i * 3); aShade.array.set(b.shade.subarray(s * 2, s * 2 + 2), i * 2); aPart.array[i] = b.part[s]
    }
    for (const a of [aPos, aNor, aShade, aPart]) a.needsUpdate = true
    bustReady = true; progressCb(1)
  }).catch(err => { console.error('Home: the portrait could not be built.', err); failed = true })

  // ---------- pointer: a light that follows, a head that turns toward it ----------
  const pointer = new THREE.Vector2(), headV = new THREE.Vector2(), tmp = new THREE.Vector2()
  let lastMove = -1, touch = false
  // The light lives on a plane just in front of his face, exactly under the pointer (ray from the camera through it).
  const ray = new THREE.Raycaster(), plane = new THREE.Plane(new THREE.Vector3(0, 0, 1), -.95), want = new THREE.Vector3(-1.4, 1.4, .95)
  const REST = new THREE.Vector3(-1.5, 1.5, .95) // where the light waits under reduced motion
  const onMove = e => {
    pointer.set(e.clientX / w * 2 - 1, -(e.clientY / h) * 2 + 1)
    touch = e.pointerType === 'touch'; lastMove = performance.now()
  }
  const onLeave = () => { lastMove = -1 }
  const onOut = e => { if (!e.relatedTarget) onLeave() } // the pointer left the window

  // ---------- state the intro drives ----------
  let stageTarget = 0, stage = 0, formStart = 0, shineAt = 0, formed = false, tween = null

  const t0 = performance.now()
  let raf = 0, running = false, prev = t0, slow = 0, frames = 0
  const loop = now => {
    raf = requestAnimationFrame(loop)
    const dt = Math.min(.05, (now - prev) / 1000); prev = now
    const t = (now - t0) / 1000
    // adaptive quality: a slow GPU drops to 1x pixels once, after a short settle
    if (++frames > 30 && frames < 150) { slow += dt > .028 ? 1 : 0; if (frames === 149 && slow > 60 && dpr > 1) { dpr = 1; renderer.setPixelRatio(1); frame() } }
    const k = r => 1 - Math.exp(-dt * r)
    U.uTime.value = REDUCED ? 0 : t
    if (formStart) U.uForm.value = Math.min(1, (now - formStart) / (REDUCED ? 1600 : 2600))
    // the bust can only be reached once it exists
    const cap = bustReady ? 3 : 2
    if (tween) { // a timed assembly (skip, deep link, return visit): no scroll to drive it
      if (bustReady) { const x = Math.min(1, (now - tween.t0) / tween.dur); stage = tween.from + (3 - tween.from) * (x < .5 ? 4 * x * x * x : 1 - (-2 * x + 2) ** 3 / 2); if (x === 1) tween = null }
      else tween.t0 = now
    } else {
      // scroll-driven: follow the scroll position with a short ease, so wheel steps do not stutter
      const to = Math.min(stageTarget, cap)
      stage += (to - stage) * k(6); if (Math.abs(stage - to) < .0015) stage = to
    }
    U.uStage.value = stage
    if (!formed && stage > 2.995) { formed = true; shineAt = now; onFormed() } else if (formed && stage < 2.9) formed = false
    if (shineAt && !REDUCED) { const s = (now - shineAt) / 2400; U.uShine.value = s > 1 ? 99 : 2.2 - (1 - (1 - s) ** 2) * 5.6; if (s > 1) shineAt = 0 }
    // light and head
    const idle = lastMove < 0 || (touch && now - lastMove > 1600)
    if (idle && REDUCED) { want.copy(REST); headV.lerp(tmp.set(0, 0), k(2)) }
    else if (idle) {
      // nobody at the controls: the light wanders and he glances around, slowly
      want.set(1.6 * Math.sin(.31 * t), .9 + .7 * Math.cos(.23 * t), .95)
      headV.lerp(tmp.set(.16 * Math.sin(.21 * t) + .05 * Math.sin(.53 * t), .05 * Math.cos(.17 * t)), k(1.2))
    } else {
      ray.setFromCamera(pointer, camera); ray.ray.intersectPlane(plane, want)
      // turn toward the pointer: left/right is yaw, up/down is pitch; smoothed, never snapped
      headV.lerp(tmp.set(.62 * pointer.x * (REDUCED ? .6 : 1), .28 * pointer.y * (REDUCED ? .6 : 1)), k(2.6))
    }
    U.uLight.value.lerp(want, k(6)); light.position.copy(U.uLight.value)
    U.uHead.value.set(headV.x, -headV.y)
    LU.uOn.value += ((idle && stage < 2.5 ? .55 : 1) * Math.min(1, U.uForm.value * 1.5) - LU.uOn.value) * k(3)
    DU.uOn.value += (1 - DU.uOn.value) * k(.6)
    renderer.render(scene, camera)
  }

  const ro = new ResizeObserver(() => { const pw = w; frame(); if (Math.abs(w - pw) > 1 && !formed) { layoutAmbient(); layoutText() } })
  frame(); layoutAmbient(); layoutText()
  // ?debug exposes read-only state for the browser tests
  if (/[?&]debug\b/.test(location.search)) window.__home = { get stage() { return stage }, get form() { return U.uForm.value }, get head() { return [headV.x, headV.y] }, get light() { return U.uLight.value.toArray() }, get pointer() { return pointer.toArray() } }

  return {
    ready,
    get bustReady() { return bustReady },
    get failed() { return failed },
    set onProgress(fn) { progressCb = fn },
    // the intro sets where the scroll is; the dots follow with a short ease so wheel steps do not stutter
    setStage(s) { stageTarget = Math.max(0, Math.min(3, s)) },
    beginWelcome() { if (!formStart) formStart = performance.now() },
    // straight to the bust, assembling out of the dust (deep links, skip, the intro already seen)
    // Mid-intro (skip) the words fast-forward through the remaining chapters into him instead of vanishing.
    assemble() {
      if (!formed && !formStart) { U.uDirect.value = 1; U.uForm.value = 1; formStart = 1 }
      stageTarget = 3
      if (stage < 2.995) tween = { from: stage, t0: performance.now(), dur: (REDUCED ? 1800 : 3400) * Math.max(.5, (3 - stage) / 3) }
    },
    get stage() { return stage },
    // replay: back to the dust, ready for WELCOME
    reset() { stage = stageTarget = 0; formStart = 0; tween = null; U.uForm.value = 0; U.uDirect.value = 0; formed = false; U.uStage.value = 0; frame(); layoutAmbient(); layoutText() },
    start() {
      if (running) return; running = true
      addEventListener('pointermove', onMove); addEventListener('pointerdown', onMove); document.addEventListener('mouseout', onOut)
      ro.observe(host); prev = performance.now(); raf = requestAnimationFrame(loop)
    },
    stop() {
      running = false; cancelAnimationFrame(raf); ro.disconnect()
      removeEventListener('pointermove', onMove); removeEventListener('pointerdown', onMove); document.removeEventListener('mouseout', onOut)
    },
  }
}
