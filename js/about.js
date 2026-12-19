// View 03: chrome sensor head, liquid-glass reveal, lens "nova" on click, and the endless horizontal track whose lines
// move out of the head's way (keep-out oval) and settle back. Mechanics ported from the reference; model and copy are new.
import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { PROFILE, STOPS, contactLinks } from './content.js'
import { openCV } from './ui.js'
import { REDUCED, gsap, esc } from './util.js'

export function About({ go }) {
  const G = gsap()
  const host = document.getElementById('a-cv')
  let o = host.clientWidth, h = host.clientHeight; const dpr = Math.min(devicePixelRatio, 2)
  const INK = '#ededeb', BGC = 0x0c0c0d
  const g = { rotationSensitivity: 1, rotationSpeed: .08, maxRotationX: .5, maxRotationY: .55, floatAmplitude: .16, floatSpeed: 1.4, bobLerp: .08, posZ: -1,
    glowColor: '#896ede', glowRadius: 1.09, glowSpread: .262, glowFalloff: 3, glowBrightness: .3,
    lensZoom: .5, lensDispersion: 1.64, lensGlow: 11, blueRingColor: '#5b3fb0', whiteGlowIntensity: .26, novaSize: 4, blueRingIntensity: .85, ringRadius: .49, ringWidth: .08,
    edgeRingColor: '#896ede', edgeRingIntensity: .9, edgeRingWidth: .06, edgeRingSoftness: 1, rimStart: .85, rimTangential: 0, rimInward: .2344, rimFreq1: 3, rimFreq2: 7,
    totalDuration: 4, scaleEase: 'expo.out', explosionScale: 10, dissolveStartScale: 6.14, dissolveDuration: .9, dissolveEase: 'sine.inOut',
    revealDuration: 3.4, revealDelay: .8, revealEase: 'power2.out', revealBand: .97, revealEdgeNoise: .95, revealTint: '#b9a6ff', modelSizePx: 190,
    wrapZoneRadiusX: 3.4, wrapZoneRadiusY: 4.05, wrapTextLerp: .14, wrapPadding: .35 }
  const J = () => o <= 1024, K = () => o <= 640, Q = 14
  const c = { x: 0, y: 0, z: 0 }
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, powerPreference: 'high-performance' })
  renderer.setSize(o, h); renderer.setPixelRatio(dpr); renderer.outputColorSpace = THREE.SRGBColorSpace; renderer.setClearColor(BGC, 1)
  renderer.domElement.setAttribute('aria-hidden', 'true'); renderer.domElement.style.touchAction = 'none'; host.appendChild(renderer.domElement)
  const v = new THREE.Scene(), w = new THREE.PerspectiveCamera(45, o / h, .1, 100); w.position.set(0, 0, 13)
  const rt = new THREE.WebGLRenderTarget(o * dpr, h * dpr, { minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, type: THREE.HalfFloatType })

  // studio environment: neutral softboxes plus one violet panel for the blue-violet reflections
  const pm = new THREE.PMREMGenerator(renderer); const envS = new THREE.Scene(); envS.background = new THREE.Color(0x0a0a0b)
  const panel = (bw, bh, x, y, z, ry = 0, rx = 0, col = [1, 1, 1]) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(bw, bh), new THREE.MeshBasicMaterial({ color: new THREE.Color(...col), side: THREE.DoubleSide })); m.position.set(x, y, z); m.rotation.set(rx, ry, 0); envS.add(m) }
  panel(14, 5, 0, 6, 0, 0, Math.PI / 2, [1.1, 1.1, 1.1]); panel(3.2, 10, -6, 0, 1, Math.PI / 2, 0, [.62, .5, 1.05]); panel(2.4, 10, 6, 0, -1, -Math.PI / 2, 0, [.85, .85, .85])
  panel(12, 2.2, 0, -1.5, -6, 0, 0, [.5, .45, .7]); panel(5, 4, 3, 2.5, 6, Math.PI, 0, [.8, .8, .8]); panel(14, 6, 0, -6, 0, 0, -Math.PI / 2, [.2, .18, .3])
  v.environment = pm.fromScene(envS, .02).texture

  // ---------- lens disc (nova), violet ----------
  const T = `varying vec2 vUv;varying vec4 vClipPos;void main(){vUv=uv;vec4 clip=projectionMatrix*modelViewMatrix*vec4(position,1.0);vClipPos=clip;gl_Position=clip;}`
  const Cf = `#define PI 3.14159265
  uniform sampler2D uBg;uniform vec2 uRes;uniform float uProgress;uniform vec2 uCursorUV;uniform float uZoom,uDispersion,uGlow;uniform vec3 uBlueColor;uniform float uWhiteGlow,uBlueRing,uNovaSize,uRingRadius,uRingWidth,uDiscScreenRadius,uRimStart,uRimTangential,uRimInward,uRimFreq1,uRimFreq2,uDissolve,uEdgeRingOn;
  uniform vec3 uEdgeRingColor;uniform float uEdgeRingIntensity,uEdgeRingWidth,uEdgeRingSoftness;varying vec2 vUv;varying vec4 vClipPos;
  void main(){vec2 c=vUv-.5;float dist=length(c);float r2=dot(c,c);float mask=smoothstep(.5,.464,dist);if(mask<.001)discard;
    vec2 screenUV=(vClipPos.xy/vClipPos.w)*.5+.5;float kDistort=1.-smoothstep(0.,.8,uDissolve);float kGlow=1.-smoothstep(0.,.6,uDissolve);
    float asp=uRes.x/max(uRes.y,1.);vec2 aspV=vec2(asp,1.);vec2 offUV=screenUV-uCursorUV;vec2 offset=offUV*aspV;
    float nd=clamp(length(offset)/max(uDiscScreenRadius,.0001),0.,1.);float pull=uZoom*.30*(nd*nd)*kDistort;float rimStrength=smoothstep(uRimStart,1.,nd);
    vec2 radialDir=normalize(offset+1e-6);vec2 tangentDir=vec2(-radialDir.y,radialDir.x);float angle=atan(offset.y,offset.x);float fluidWave=sin(angle*uRimFreq1)*.55+sin(angle*uRimFreq2)*.25;
    vec2 rimOff=(tangentDir*fluidWave*rimStrength*uDiscScreenRadius*uRimTangential*kDistort)/aspV;vec2 rimPull=(-radialDir*rimStrength*uDiscScreenRadius*uRimInward*kDistort)/aspV;
    float rimMask=smoothstep(.60,1.,nd);float dispTotal=uDispersion*.004*rimMask*kDistort;vec2 baseUV=uCursorUV+offUV*(1.-pull)+rimOff+rimPull;vec2 dispDir=(radialDir*length(offUV)*dispTotal);
    vec3 ca=vec3(0.);vec3 caW=vec3(0.);for(int si=0;si<8;si++){float t=float(si)/7.;vec2 sUV=baseUV+dispDir*(t-.5);vec3 s=texture2D(uBg,sUV).rgb;
      float wr=exp(-pow((t-0.)/.38,2.));float wg=exp(-pow((t-.5)/.38,2.));float wb=exp(-pow((t-1.)/.38,2.));ca+=s*vec3(wr,wg,wb);caW+=vec3(wr,wg,wb);}
    vec3 col=ca/max(caW,vec3(.001));
    col*=mix(1.,mix(.91,1.,smoothstep(0.,.38,dist)),kDistort);
    float gs=max(uNovaSize*uGlow*.003,.004);float nova=exp(-r2/gs)+exp(-r2/(gs*7.))*.18;nova*=uWhiteGlow*(uGlow/17.)*1.15*kGlow;col+=vec3(nova);
    float tR=clamp(uRingRadius,.1,.49);float rW=max(uRingWidth,.003);float ring=exp(-pow((dist-tR)/rW,2.));ring*=uBlueRing*(uGlow/17.)*1.8*kGlow;
    float ringAura=exp(-pow((dist-tR)/(rW*6.),2.))*.28*uBlueRing*(uGlow/17.)*kGlow;col+=uBlueColor*(ring+ringAura);col+=vec3(exp(-pow((dist-.483)/.007,2.))*.95*kGlow);
    if(uEdgeRingOn>.5){float eR=.478;float eW=max(uEdgeRingWidth,.002);float eRing=exp(-pow((dist-eR)/eW,2.));
      float eHalo=exp(-pow((dist-eR)/(eW*(1.+uEdgeRingSoftness*7.)),2.))*.35*clamp(uEdgeRingSoftness,0.,1.);col+=uEdgeRingColor*(eRing+eHalo)*uEdgeRingIntensity*kGlow;}
    float glassA=min(mix(.86,.98,smoothstep(0.,.44,dist))+nova*.4,1.);glassA=mix(glassA,1.,smoothstep(0.,.35,uDissolve));glassA*=1.-smoothstep(.8,1.,uDissolve);
    gl_FragColor=vec4(col,mask*glassA*uProgress);
    #include <colorspace_fragment>
  }`
  const B = { uBg: { value: rt.texture }, uRes: { value: new THREE.Vector2(o, h) }, uProgress: { value: 1 }, uCursorUV: { value: new THREE.Vector2(.5, .5) }, uZoom: { value: g.lensZoom }, uDispersion: { value: g.lensDispersion },
    uGlow: { value: g.lensGlow }, uBlueColor: { value: new THREE.Color(g.blueRingColor) }, uWhiteGlow: { value: g.whiteGlowIntensity }, uBlueRing: { value: g.blueRingIntensity },
    uNovaSize: { value: g.novaSize }, uRingRadius: { value: g.ringRadius }, uRingWidth: { value: g.ringWidth }, uDiscScreenRadius: { value: 0 }, uRimStart: { value: g.rimStart },
    uRimTangential: { value: g.rimTangential }, uRimInward: { value: g.rimInward }, uRimFreq1: { value: g.rimFreq1 }, uRimFreq2: { value: g.rimFreq2 }, uDissolve: { value: 0 }, uEdgeRingOn: { value: 1 },
    uEdgeRingColor: { value: new THREE.Color(g.edgeRingColor) }, uEdgeRingIntensity: { value: g.edgeRingIntensity }, uEdgeRingWidth: { value: g.edgeRingWidth }, uEdgeRingSoftness: { value: g.edgeRingSoftness } }
  const disc = new THREE.Mesh(new THREE.CircleGeometry(1, 128), new THREE.ShaderMaterial({ uniforms: B, vertexShader: T, fragmentShader: Cf, transparent: true, depthWrite: true, depthTest: true }))
  disc.position.set(0, 0, -8); disc.scale.setScalar(0); disc.renderOrder = -1; v.add(disc)

  // ---------- model: liquid-glass reveal + restrained hover glow (shader patch from the reference) ----------
  const S = { uReveal: { value: 0 }, uTime: { value: 0 }, uRevealMinY: { value: -2 }, uRevealMaxY: { value: 2 }, uRevealBand: { value: g.revealBand }, uEdgeNoise: { value: g.revealEdgeNoise },
    uMousePos: { value: new THREE.Vector3(0, 0, -100) }, uHover: { value: 0 }, uGlowColor: { value: new THREE.Color(g.glowColor) }, uTint: { value: new THREE.Color(g.revealTint) } }
  const NOISE = `float hash13(vec3 p3){p3=fract(p3*.1031);p3+=dot(p3,p3.zyx+31.32);return fract((p3.x+p3.y)*p3.z);}
    float vnoise(vec3 p){vec3 i=floor(p);vec3 f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(hash13(i),hash13(i+vec3(1,0,0)),f.x),mix(hash13(i+vec3(0,1,0)),hash13(i+vec3(1,1,0)),f.x),f.y),mix(mix(hash13(i+vec3(0,0,1)),hash13(i+vec3(1,0,1)),f.x),mix(hash13(i+vec3(0,1,1)),hash13(i+vec3(1,1,1)),f.x),f.y),f.z);}`
  const patch = m => {
    m.onBeforeCompile = sh => {
      Object.assign(sh.uniforms, S)
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWPos;').replace('#include <project_vertex>', '#include <project_vertex>\nvWPos=(modelMatrix*vec4(transformed,1.0)).xyz;')
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
      uniform float uReveal,uTime,uRevealMinY,uRevealMaxY,uRevealBand,uEdgeNoise,uHover;uniform vec3 uMousePos,uGlowColor,uTint;varying vec3 vWPos;${NOISE}`)
        .replace('void main() {', `void main() {
      float rvGlass=0.,rvEdge=0.;
      if(uReveal<.9999){float span=(uRevealMaxY-uRevealMinY)+2.*uRevealBand;float front=uRevealMinY-uRevealBand+span*uReveal;
        float wave=vnoise(vec3(vWPos.x*2.4,vWPos.z*2.4,uTime*.9))-.5;rvEdge=vWPos.y+wave*uEdgeNoise*(1.-uReveal)-front;if(rvEdge>0.)discard;rvGlass=smoothstep(-uRevealBand,0.,rvEdge);}`)
        .replace('#include <dithering_fragment>', `#include <dithering_fragment>
      {vec3 cc=gl_FragColor.rgb;float dd=distance(vWPos,uMousePos);float gg=smoothstep(${g.glowRadius.toFixed(3)},${(g.glowRadius * g.glowSpread).toFixed(4)},dd);
       gg=pow(gg,${g.glowFalloff.toFixed(1)})*uHover*${g.glowBrightness.toFixed(2)};cc+=uGlowColor*gg;
       if(rvGlass>.001){vec3 liq=cc*1.15+uTint*.35;cc=mix(cc,liq,rvGlass);float line=pow(smoothstep(-uRevealBand*.28,0.,rvEdge),3.);cc+=uGlowColor*line*(.8+.2*sin(uTime*6.+vWPos.x*4.))*1.4;}
       gl_FragColor.rgb=cc;}`)
    }
  }
  const chrome = new THREE.MeshPhysicalMaterial({ color: 0xffffff, metalness: 1, roughness: .08, envMapIntensity: 1 }); patch(chrome)
  const satin = new THREE.MeshPhysicalMaterial({ color: 0xd9d6e6, metalness: 1, roughness: .32, envMapIntensity: .9 }); patch(satin)
  const visorM = new THREE.MeshPhysicalMaterial({ color: 0x040405, metalness: .3, roughness: .1, clearcoat: 1, clearcoatRoughness: .04, envMapIntensity: .9 }); patch(visorM)
  const eyeM = new THREE.MeshBasicMaterial({ color: 0xf1eeff }); patch(eyeM)
  const tipM = new THREE.MeshBasicMaterial({ color: 0xf64763 }); patch(tipM)

  // An original sensor head: rounded chrome block, dark glass visor with two light bars, ring-mounted side modules,
  // an offset mast with a small red tip, stacked neck discs and a rotating halo. Abstract, not a mascot.
  const ef = new THREE.Group(); const core = new THREE.Group(); ef.add(core)
  const head = new THREE.Mesh(new RoundedBoxGeometry(1.9, 1.58, 1.62, 8, .34), chrome); core.add(head)
  const brow = new THREE.Mesh(new RoundedBoxGeometry(1.3, .07, .08, 2, .03), satin); brow.position.set(0, .5, .81); core.add(brow)
  const visor = new THREE.Mesh(new RoundedBoxGeometry(1.36, .5, .14, 6, .07), visorM); visor.position.set(0, .06, .79); core.add(visor)
  const eyes = new THREE.Group(); core.add(eyes)
  ;[-1, 1].forEach(s => { const e = new THREE.Mesh(new RoundedBoxGeometry(.3, .085, .03, 3, .04), eyeM); e.position.set(.3 * s, .07, .87); eyes.add(e) })
  const eyeMeshes = eyes.children.slice(); const eyeBaseY = 1
  for (let i = 0; i < 3; i++) { const vent = new THREE.Mesh(new RoundedBoxGeometry(.5 - i * .1, .04, .04, 2, .02), visorM); vent.position.set(0, -.42 - i * .09, .8); core.add(vent) }
  ;[-1, 1].forEach(s => {
    const mod = new THREE.Mesh(new THREE.CylinderGeometry(.34, .34, .16, 64), satin); mod.rotation.z = Math.PI / 2; mod.position.set(.99 * s, .02, 0); core.add(mod)
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(.22, .22, .18, 64), visorM); cap.rotation.z = Math.PI / 2; cap.position.set(1.02 * s, .02, 0); core.add(cap)
    const ring = new THREE.Mesh(new THREE.TorusGeometry(.4, .028, 24, 96), chrome); ring.rotation.y = Math.PI / 2; ring.position.set(1.08 * s, .02, 0); core.add(ring)
  })
  const mast = new THREE.Mesh(new THREE.CylinderGeometry(.018, .028, .52, 16), chrome); mast.position.set(.52, 1.05, -.25); core.add(mast)
  const tip = new THREE.Mesh(new THREE.SphereGeometry(.045, 24, 16), tipM); tip.position.set(.52, 1.33, -.25); core.add(tip)
  ;[[.46, .09, -.93, satin], [.5, .07, -1.03, visorM], [.42, .08, -1.12, chrome]].forEach(([r, hh, y, m]) => { const d = new THREE.Mesh(new THREE.CylinderGeometry(r, r, hh, 64), m); d.position.y = y; core.add(d) })
  const halo = new THREE.Mesh(new THREE.TorusGeometry(.82, .035, 24, 160), chrome); halo.position.set(0, -1.32, 0); halo.rotation.x = Math.PI / 2 * .92; ef.add(halo)
  const bb0 = new THREE.Box3().setFromObject(ef); const ctr = bb0.getCenter(new THREE.Vector3()); core.position.sub(ctr); halo.position.sub(ctr)
  ef.userData.halfH = bb0.getSize(new THREE.Vector3()).y / 2; ef.userData.baseX = 0; ef.userData.initialY = 0; ef.position.set(0, 0, g.posZ); v.add(ef)
  const hitOff = { rx: 0, ry: 0, rz: 0, py: 0 }

  // ---------- text ----------
  const SERIF = 'Newsreader, serif', GROT = 'Geist, sans-serif'
  const wrapLines = (text, font, max) => {
    const x = document.createElement('canvas').getContext('2d'); x.font = font; const ws = text.split(/\s+/).filter(Boolean), l = []; let n = ''
    for (const e of ws) { const t = n ? n + ' ' + e : e; x.measureText(t).width <= max || !n ? n = t : (l.push(n), n = e) } return n && l.push(n), l.length ? l : ['']
  }
  let F = null, I = { pxToWorld: 0 }, headHalfW = 0
  const visAt = z => 2 * Math.tan(THREE.MathUtils.degToRad(w.fov / 2)) * (w.position.z - z)
  const modelPx = () => g.modelSizePx * (J() ? .85 : o <= 1440 ? .92 : 1)
  // Headline: two lines above the head, one below, then role and location, so the head never covers the words.
  const buildHead = () => {
    const [l1, l2, l3] = PROFILE.statement
    let size = K() ? 46 : 72; const sub = K() ? 13 : 14
    const x = document.createElement('canvas').getContext('2d'); x.font = `300 ${size}px ${SERIF}`
    const widest = Math.max(...PROFILE.statement.map(s => x.measureText(s).width)); if (widest > o - 2 * Q) size = Math.floor(size * (o - 2 * Q) / widest)
    const lh = 1.12 * size, gap = Math.max(26, size * .45), bot = modelPx()
    let total = 3 * lh + 2 * gap + bot + 72
    if (total > h - 150) { const k = Math.max(.55, (h - 150 - bot - 72) / (3 * lh + 2 * gap)); size = Math.floor(size * k); total = 3 * 1.12 * size + 2 * gap + bot + 72 }
    const L = 1.12 * size
    const f = visAt(-8) / h, TD = renderer.getPixelRatio(), cv = document.createElement('canvas'); cv.width = Math.ceil(o * TD); cv.height = Math.ceil(h * TD)
    const R = cv.getContext('2d'); R.scale(TD, TD); R.fillStyle = INK; R.textBaseline = 'middle'; R.textAlign = 'center'
    const mid = h / 2, E = `300 ${size}px ${SERIF}`, Ei = `italic 300 ${size}px ${SERIF}`
    if ('letterSpacing' in R) R.letterSpacing = `${-.015 * size}px`
    R.font = E; R.fillText(l1, o / 2, mid - bot / 2 - gap - L * 1.5); R.fillText(l2, o / 2, mid - bot / 2 - gap - L * .5)
    R.font = Ei; R.fillText(l3, o / 2, mid + bot / 2 + gap + L * .5)
    if ('letterSpacing' in R) R.letterSpacing = '0px'
    R.font = `500 ${sub}px ${GROT}`; R.fillText(PROFILE.role, o / 2, mid + bot / 2 + gap + L + 34)
    R.font = `italic 400 ${sub + 2}px ${SERIF}`; R.fillStyle = '#8a8a88'; R.fillText(`Based in ${PROFILE.location}.`, o / 2, mid + bot / 2 + gap + L + 56)
    R.font = E; headHalfW = Math.min(o / 2, Math.max(...PROFILE.statement.map(s => R.measureText(s).width)) / 2)
    const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.generateMipmaps = false; tex.minFilter = THREE.LinearFilter; tex.magFilter = THREE.LinearFilter
    F = new THREE.Mesh(new THREE.PlaneGeometry(o * f, h * f), new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false })); F.position.z = -8; F.renderOrder = -2; v.add(F)
    I = { pxToWorld: f }
  }
  const et = (text, font, color, u) => {
    const m0 = document.createElement('canvas').getContext('2d'); m0.font = font; const r = m0.measureText(text)
    const sl = Math.ceil(r.actualBoundingBoxLeft || 0), sr = Math.ceil(r.actualBoundingBoxRight || r.width), d = Math.max(Math.ceil(r.width), sl + sr)
    const fs = parseInt((font.match(/(\d+)px/) || [0, 16])[1], 10), mx = Math.ceil(.6 * fs), my = Math.ceil(.6 * fs), gw = d + 2 * mx, gh = fs + 2 * my
    const TD = renderer.getPixelRatio(); const cv = document.createElement('canvas'); cv.width = Math.ceil(gw * TD); cv.height = Math.ceil(gh * TD)
    const x = cv.getContext('2d'); x.scale(TD, TD); x.font = font; x.fillStyle = color; x.textBaseline = 'middle'; x.textAlign = 'left'; x.fillText(text, mx + sl, gh / 2)
    const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.generateMipmaps = false; tex.minFilter = THREE.LinearFilter; tex.magFilter = THREE.LinearFilter
    const M = new THREE.Mesh(new THREE.PlaneGeometry(gw * u, gh * u), new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false })); M.renderOrder = -2
    M.userData = { worldW: gw * u, worldH: gh * u, padXWorld: mx * u, text }; return M
  }
  let Z = [], links = [], hovLink = null, blocks = [], trackLen = 0
  const mkBlock = (lines, side, x0px, y0px, u) => {
    const G0 = new THREE.Group(); let yy = 0, maxW = 0; const centers = []
    lines.forEach((m, i) => { const fh = m.userData.fsPx; if (i > 0) yy += m.userData.gapPx; centers.push(yy + fh / 2); yy += fh; maxW = Math.max(maxW, m.userData.worldW / u - 2 * m.userData.padXWorld / u) })
    const H = yy
    lines.forEach((m, i) => { const cy = side === 'top' ? y0px + H - centers[i] : y0px - centers[i]; m.position.set(x0px * u + m.userData.worldW / 2 - m.userData.padXWorld, cy * u, 0); G0.add(m) })
    G0.position.set(0, 0, -8); v.add(G0); Z.push(G0)
    const ln = lines.map(m => { const tw = m.userData.worldW - 2 * m.userData.padXWorld; const lx0 = m.position.x - m.userData.worldW / 2 + m.userData.padXWorld; return { m, baseY: m.position.y, half: m.userData.fsPx / 2 * u, x0: lx0, x1: lx0 + tw, shift: 0 } })
    blocks.push({ g: G0, side, x0: x0px * u, x1: (x0px + maxW) * u, lines: side === 'top' ? ln.slice().reverse() : ln }); return { w: maxW, h: H }
  }
  const Lm = (m, fs, gap) => { m.userData.fsPx = fs; m.userData.gapPx = gap; return m }
  const buildTrack = () => {
    links = []; hovLink = null; blocks = []; const u = visAt(-8) / h, mob = K()
    const PW = mob ? Math.min(o - 56, 290) : 330, BAND = mob ? 64 : 78
    const GREY = '#8a8a88', H12 = `500 12px ${GROT}`
    const Tx = (txt, font, fs, gap, col = INK) => Lm(et(txt, font, col, u), fs, gap)
    const wrapT = (txt, font, fs, step, max, firstGap, col = INK) => wrapLines(txt, font, max).map((ln, i) => Tx(ln, font, fs, i === 0 ? firstGap : step - fs, col))
    const linesFor = (st, k) => {
      const head = Tx(String(k + 1).padStart(2, '0') + '   ' + st.head.toUpperCase(), H12, 12, 0, GREY)
      if (st.type === 'para') { const f = `300 24px ${SERIF}`, s = `italic 300 17px ${SERIF}`; return [head, ...wrapT(st.text, f, 24, 31, PW, 16), ...wrapT(st.support, s, 17, 23, PW, 14, GREY)] }
      if (st.type === 'quote') { const fs = mob ? 30 : 40, f = `italic 300 ${fs}px ${SERIF}`; return [head, ...wrapT('“' + st.text + '”', f, fs, Math.round(fs * 1.12), mob ? PW : 440, 16), Tx('— ' + st.support, H12, 12, 16, GREY)] }
      const f = `300 22px ${SERIF}`
      return [head, ...contactLinks().map((l, i) => { const m = Tx(l.label + '  ·  ' + l.value + (l.external ? ' ↗' : ''), f, 22, i === 0 ? 16 : 9); m.userData.url = l.href; links.push(m); return m })]
    }
    let x = o / 2 + headHalfW + (mob ? 60 : 140)
    STOPS.forEach((st, k) => { const side = k % 2 === 0 ? 'top' : 'bottom'; const r = mkBlock(linesFor(st, k), side, x, side === 'top' ? BAND : -BAND, u); x += Math.max(r.w * .62, mob ? 150 : 210) + (mob ? 60 : 96) })
    x += mob ? 140 : 260
    trackLen = (x + o / 2) * u
  }
  const disposeTree = obj => { v.remove(obj); obj.traverse(e => { if (e.isMesh) { e.geometry?.dispose(); e.material?.map?.dispose(); e.material?.dispose() } }) }
  const buildAll = () => { if (F) { disposeTree(F); F = null } Z.forEach(disposeTree); Z = []; blocks = []; buildHead(); buildTrack() }

  // accessible copy of everything drawn on the canvas
  document.getElementById('a-copy').innerHTML = `<h2>${PROFILE.statement.map(esc).join(' ')}</h2><p>${esc(PROFILE.role)}. Based in ${esc(PROFILE.location)}.</p>
    ${PROFILE.intro.map(p => `<p>${esc(p)}</p>`).join('')}
    <ol>${STOPS.filter(s => s.type !== 'links').map(s => `<li><h3>${esc(s.head)}</h3><p>${esc(s.text)}</p><p>${esc(s.support)}</p></li>`).join('')}</ol>`

  // ---------- state ----------
  const reveal = { p: 0 }; let revealTw = null; const nova = { scale: 0, dissolve: 0 }; let novaTw = null, dissolveTw = null, hit = false, hitVariant = 1, lastBlink = 0
  let asleep = false, sleepTw = null, sleepTimer = null, phase = 0; const idle = { speed: 1, amp: 1 }
  const rot = { x: 0, y: 0, z: 0 }, frozen = { x: 0, y: 0, z: 0 }; const mouseNdc = new THREE.Vector2(-100, -100); const ray = new THREE.Raycaster()
  let sc = 0, eased = 0, vel = 0, direct = false, touching = false, ty0 = 0, tTime = 0, running = false, raf = 0
  const eyeScales = () => eyeMeshes.map(m => m.scale)
  const blink = (dur = .18) => G.timeline().to(eyeScales(), { y: eyeBaseY * .1, duration: dur * .45, ease: 'power2.out' }).to(eyeScales(), { y: eyeBaseY, duration: dur * .55, ease: 'power2.out' })
  const headShake = () => G.timeline().to(hitOff, { ry: .22, duration: .09, ease: 'sine.inOut' }).to(hitOff, { ry: -.18, duration: .12, ease: 'sine.inOut' }).to(hitOff, { ry: .1, duration: .11, ease: 'sine.inOut' }).to(hitOff, { ry: 0, duration: .18, ease: 'sine.out' })
  const sleep = () => {
    if (asleep || J() || hit || novaTw || dissolveTw || reveal.p < 1 || !running || REDUCED) return; asleep = true
    G.to(eyeScales(), { y: eyeBaseY * .2, duration: 1.1, ease: 'power2.inOut' })
    sleepTw = G.to(c, { x: .38, y: 0, z: .1, duration: 1.4, ease: 'power2.inOut' }); G.to(idle, { speed: .35, amp: 1.6, duration: 1.6, ease: 'power2.inOut' })
  }
  const wake = () => {
    if (!asleep) return; asleep = false; sleepTw && sleepTw.kill(); sleepTw = null; G.killTweensOf(idle); G.to(idle, { speed: 1, amp: 1, duration: .8, ease: 'power2.out' })
    G.killTweensOf(eyeScales()); eyeMeshes.forEach(m => (m.scale.y = eyeBaseY)); if (!hit) headShake()
  }
  const armSleep = () => { sleepTimer && clearTimeout(sleepTimer); sleepTimer = setTimeout(sleep, 3e4) }
  ;['mousemove', 'wheel', 'pointerdown', 'touchstart', 'keydown'].forEach(e => window.addEventListener(e, () => { if (running) { if (asleep) wake(); armSleep() } }, { passive: true }))
  window.addEventListener('mousemove', e => {
    if (!running || J()) return; const r = renderer.domElement.getBoundingClientRect(); mouseNdc.set((e.clientX - r.left) / o * 2 - 1, -((e.clientY - r.top) / h) * 2 + 1)
    const rx = (e.clientX - (r.left + r.width / 2)) / (innerWidth / 2), sy = (e.clientY - (r.top + r.height / 2)) / (innerHeight / 2)
    if (!asleep) { c.x = THREE.MathUtils.clamp(sy * g.rotationSensitivity, -g.maxRotationX, g.maxRotationX); c.y = THREE.MathUtils.clamp(rx * g.rotationSensitivity, -g.maxRotationY, g.maxRotationY); c.z = .2 * rx }
  })
  const cvs = renderer.domElement
  const hint = document.getElementById('a-hint'); let hintGone = false; const hideHint = () => { if (hintGone) return; hintGone = true; G.to(hint, { opacity: 0, duration: .5 }) }
  window.addEventListener('wheel', e => { if (!running || document.querySelector('.lb:not([hidden]),.sheet:not([hidden]),.cvd:not([hidden])') || e.target.closest?.('.menu')) return; e.preventDefault(); direct = false; vel = 0; sc += Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY; hideHint() }, { passive: false })
  let tx0 = 0
  cvs.addEventListener('touchstart', e => { if (e.touches.length !== 1) { touching = false; return } touching = true; direct = true; ty0 = e.touches[0].clientY; tx0 = e.touches[0].clientX; tTime = performance.now(); vel = 0 }, { passive: true })
  cvs.addEventListener('touchmove', e => {
    if (!touching || e.touches.length !== 1) return; e.cancelable && e.preventDefault()
    const y = e.touches[0].clientY, xx = e.touches[0].clientX, dy = ty0 - y, dx = tx0 - xx, d = Math.abs(dx) > Math.abs(dy) ? dx : dy; ty0 = y; tx0 = xx; hideHint()
    const n = performance.now(), dt = Math.max(1, n - tTime); tTime = n; vel = d / dt * 16; sc += d
  }, { passive: false })
  cvs.addEventListener('touchend', e => { if (e.touches.length === 0) { touching = false; direct = false } }, { passive: true })
  window.addEventListener('keydown', e => {
    if (!running || document.querySelector('.lb:not([hidden]),.sheet:not([hidden]),.cvd:not([hidden])')) return
    const d = { ArrowRight: 160, ArrowDown: 160, ArrowLeft: -160, ArrowUp: -160, PageDown: o * .6, PageUp: -o * .6 }[e.key]
    if (d !== undefined && !e.target.closest?.('button,a')) { e.preventDefault(); direct = false; vel = 0; sc += d; hideHint() }
  })
  const ndcOf = (cx, cy) => { const r = cvs.getBoundingClientRect(); return new THREE.Vector2((cx - r.left) / o * 2 - 1, -((cy - r.top) / h) * 2 + 1) }
  const hitLink = (cx, cy) => { if (!links.length) return null; ray.setFromCamera(ndcOf(cx, cy), w); const s = ray.intersectObjects(links, false); return s.length ? s[0].object : null }
  const fire = () => {
    if (asleep) return wake(); if (hit || novaTw || dissolveTw || reveal.p < .8) return; if (reveal.p < 1) { revealTw && revealTw.kill(); reveal.p = 1 }
    hit = true; frozen.x = ef.rotation.x; frozen.y = ef.rotation.y; frozen.z = ef.rotation.z
    nova.scale = 0; nova.dissolve = 0; disc.scale.setScalar(0); B.uDissolve.value = 0; let started = false
    const dissolve = () => {
      started = true; dissolveTw = G.to(nova, { dissolve: 1, duration: g.dissolveDuration, ease: g.dissolveEase, onUpdate() { B.uDissolve.value = nova.dissolve },
        onComplete() { novaTw && (novaTw.kill(), novaTw = null); dissolveTw = null; nova.scale = 0; nova.dissolve = 0; disc.scale.setScalar(0); B.uDissolve.value = 0 } })
    }
    novaTw = G.to(nova, { scale: g.explosionScale, duration: g.totalDuration, ease: g.scaleEase, onUpdate() { disc.scale.setScalar(nova.scale); !started && nova.scale >= g.dissolveStartScale && dissolve() }, onComplete() { started || dissolve() } })
    const tl = G.timeline({ onComplete: () => { headShake(); hit = false; hitVariant = hitVariant === 1 ? 2 : 1 } })
    G.killTweensOf(eyeScales())
    if (hitVariant === 1) tl.to(hitOff, { rx: -.45, py: .18, duration: .16, ease: 'power3.out' }).to(eyeScales(), { y: eyeBaseY * .15, duration: .12 }, 0).to(hitOff, { rx: 0, py: 0, duration: .9, ease: 'elastic.out(1,.45)' }).to(eyeScales(), { y: eyeBaseY, duration: .4, ease: 'power2.out' }, '-=.6')
    else tl.to(hitOff, { ry: Math.PI * 2, duration: 1.1, ease: 'power3.inOut' }).to(hitOff, { rz: .25, duration: .2, ease: 'power2.out' }, .1).to(hitOff, { rz: 0, duration: .6, ease: 'elastic.out(1,.5)' }, .5).set(hitOff, { ry: 0 })
  }
  cvs.addEventListener('click', e => {
    const lm = hitLink(e.clientX, e.clientY), url = lm && lm.userData.url
    if (url) { if (url === '#cv') openCV(); else if (url.startsWith('#')) go(url.slice(1)); else if (url.startsWith('mailto:')) location.href = url; else window.open(url, '_blank', 'noopener,noreferrer'); return }
    ray.setFromCamera(ndcOf(e.clientX, e.clientY), w); if (!REDUCED && ray.intersectObject(ef, true).length) fire()
  })
  cvs.addEventListener('pointermove', e => {
    const t = hitLink(e.clientX, e.clientY); let cur = t ? 'pointer' : 'default'
    if (t !== hovLink) { hovLink && G.to(hovLink.material, { opacity: 1, duration: .45, ease: 'expo.out', overwrite: true }); hovLink = t; t && G.to(t.material, { opacity: .55, duration: .45, ease: 'expo.out', overwrite: true }) }
    ray.setFromCamera(ndcOf(e.clientX, e.clientY), w); if (ray.intersectObject(ef, true).length) cur = 'pointer'; cvs.style.cursor = cur
  })

  const clock = new THREE.Clock(); let elapsed = 0; const box3 = new THREE.Box3()
  const loop = () => {
    if (!running) return; raf = requestAnimationFrame(loop); const t = Math.min(clock.getDelta(), .05); elapsed += t; const a = elapsed
    if (!hit && !asleep && reveal.p >= .8 && a - lastBlink > 3 + 2 * Math.random()) { lastBlink = a; if (!REDUCED) blink() }
    const k = 1 - Math.pow(1 - g.rotationSpeed, 60 * t), kb = 1 - Math.pow(1 - g.bobLerp, 60 * t)
    if (hit) { rot.x = frozen.x; rot.y = frozen.y; rot.z = frozen.z } else { rot.x = THREE.MathUtils.lerp(rot.x, c.x, k); rot.y = THREE.MathUtils.lerp(rot.y, c.y, k); rot.z = THREE.MathUtils.lerp(rot.z, c.z, k) }
    ef.rotation.set(rot.x + hitOff.rx, rot.y + hitOff.ry, rot.z + hitOff.rz)
    ef.position.x = THREE.MathUtils.lerp(ef.position.x, ef.userData.baseX, k)
    phase += t * g.floatSpeed * idle.speed
    ef.position.y = THREE.MathUtils.lerp(ef.position.y, ef.userData.initialY + (REDUCED ? 0 : Math.sin(phase) * g.floatAmplitude * idle.amp * reveal.p) + hitOff.py, kb)
    if (!REDUCED) halo.rotation.z += t * .35
    ray.setFromCamera(mouseNdc, w); const n = ray.intersectObject(ef, true)
    S.uHover.value = THREE.MathUtils.lerp(S.uHover.value, +(n.length > 0), n.length > 0 ? .1 : .05); if (n.length) S.uMousePos.value.copy(n[0].point)
    const vh = visAt(ef.position.z); ef.scale.setScalar(((modelPx() / h) * vh) / (2 * ef.userData.halfH))
    S.uReveal.value = reveal.p; S.uTime.value = a
    if (reveal.p < 1) { ef.updateMatrixWorld(true); box3.setFromObject(ef); S.uRevealMinY.value = box3.min.y; S.uRevealMaxY.value = box3.max.y + .25 * g.revealBand }
    // infinite horizontal track + vertical make-space around the head
    if (blocks.length && trackLen > 0) {
      const tl = trackLen, aa = I.pxToWorld
      if (!touching && Math.abs(vel) > .05) { sc += vel; vel *= .95 } else if (!touching) vel = 0
      direct ? (eased = sc) : (eased += (sc - eased) * .12)
      const i = -eased * aa, half = tl / 2, wrap = x => ((((x + half) % tl) + tl) % tl) - half
      F && (F.position.x = wrap(i))
      const mul = innerWidth <= 640 ? .7875 : 1, rxz = g.wrapZoneRadiusX * mul, ryz = g.wrapZoneRadiusY * mul
      for (const b of blocks) {
        const cxw = (b.x0 + b.x1) / 2, now = wrap(cxw + i); b.g.position.x = now - cxw
        const gx = b.g.position.x, top = b.side === 'top'; let prev = 0
        // each line is pushed off the head's oval by where its own text sits; inner lines lead, outer lines follow
        b.lines.forEach((L, k2) => {
          const a0 = L.x0 + gx, a1 = L.x1 + gx, near = (a0 <= 0 && a1 >= 0) ? 0 : Math.min(Math.abs(a0), Math.abs(a1)), q = near / rxz; let need = 0
          if (q < 1) { const ez = ryz * Math.sqrt(1 - q * q) + g.wrapPadding; need = top ? Math.max(0, ez - (L.baseY - L.half)) : Math.min(0, -ez - (L.baseY + L.half)) }
          need = top ? Math.max(need, prev) : Math.min(need, prev)
          L.shift = REDUCED ? need : THREE.MathUtils.lerp(L.shift, need, Math.max(.1, g.wrapTextLerp - k2 * .012))
          L.shift = top ? Math.max(L.shift, prev) : Math.min(L.shift, prev)
          prev = L.shift; L.m.position.y = L.baseY + L.shift
        })
      }
    }
    B.uDiscScreenRadius.value = nova.scale / visAt(disc.position.z)
    if (nova.scale > 0) { disc.visible = false; ef.visible = false; renderer.setRenderTarget(rt); renderer.render(v, w); disc.visible = true; ef.visible = true; renderer.setRenderTarget(null) }
    renderer.render(v, w)
  }
  const resize = () => {
    const no = host.clientWidth, nh = host.clientHeight; if (!no || !nh) return; const changed = no !== o || nh !== h; o = no; h = nh
    w.aspect = o / h; w.updateProjectionMatrix(); renderer.setSize(o, h); rt.setSize(o * dpr, h * dpr); B.uRes.value.set(o, h)
    if (changed || !F) buildAll()
  }
  window.addEventListener('resize', () => { if (running) resize() })
  const ready = document.fonts ? document.fonts.ready : Promise.resolve()
  let built = false, firstStart = true
  return {
    start() {
      running = true; clock.getDelta()
      ready.then(() => { if (!built) { built = true; buildAll() } resize() })
      revealTw && revealTw.kill()
      if (REDUCED) reveal.p = 1
      else if (firstStart) { reveal.p = 0; revealTw = G.to(reveal, { p: 1, duration: g.revealDuration, delay: g.revealDelay, ease: g.revealEase }) }
      firstStart = false
      armSleep(); raf = requestAnimationFrame(loop)
      hintGone = false; G.fromTo(hint, { opacity: 0, x: -8 }, { opacity: 1, x: 0, duration: REDUCED ? 0 : .9, delay: REDUCED ? 0 : 1.6, ease: 'expo.out' })
    },
    stop() { running = false; cancelAnimationFrame(raf); sleepTimer && clearTimeout(sleepTimer); if (asleep) wake() },
  }
}
