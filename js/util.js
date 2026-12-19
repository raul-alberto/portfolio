import { STATUS } from './content.js'

export const REDUCED = matchMedia('(prefers-reduced-motion: reduce)').matches
export const COARSE = matchMedia('(pointer: coarse)').matches
export const EXPO = 'expo.out'
export const gsap = () => window.gsap

export const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]))
export const statusHTML = key => { const s = STATUS[key]; return `<span class="status ${s.tone}">${esc(s.label)}</span>` }
export const chipsHTML = list => list.map(t => `<li>${esc(t)}</li>`).join('')

// Text rasterised for WebGL. Same measurement rules as the reference.
export function textCanvas(text, size, font, color, track = 0) {
  const dpr = Math.min(devicePixelRatio, 2)
  const set = c => { c.font = font; c.textBaseline = 'alphabetic'; if ('letterSpacing' in c) c.letterSpacing = `${track}px` }
  const m = document.createElement('canvas').getContext('2d'); set(m)
  const mt = m.measureText(text); const w = Math.ceil(mt.width) + 2; const asc = mt.actualBoundingBoxAscent || size * .8
  const h = Math.ceil(asc + (mt.actualBoundingBoxDescent || size * .2)) + 2
  const cv = document.createElement('canvas'); cv.width = Math.max(1, w * dpr); cv.height = Math.max(1, h * dpr)
  const c = cv.getContext('2d'); c.scale(dpr, dpr); set(c); c.fillStyle = color; c.fillText(text, 1, 1 + asc)
  return { cv, w, h, asc }
}

export function fontsReady() {
  if (!document.fonts) return Promise.resolve()
  return Promise.all(['500 16px Geist', '600 16px Geist', '300 16px Newsreader', '400 16px Newsreader', 'italic 300 16px Newsreader']
    .map(f => document.fonts.load(f))).catch(() => {})
}
