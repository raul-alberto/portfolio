// Overlays: project detail, profile sheet, CV, dock menu. One layer stack handles Escape, focus and restore.
import { PROFILE, PROJECTS, STATUS } from './content.js'
import { makeArt } from './art.js'
import { renderCV, renderProfile, downloadMenuHTML } from './cv.js'
import { esc, chipsHTML, statusHTML, REDUCED, EXPO, gsap } from './util.js'

const stack = []
const FOCUSABLE = 'a[href],button:not([disabled]),[tabindex]:not([tabindex="-1"])'

function open(el, { enter, exit, focus }) {
  if (stack.some(l => l.el === el)) return
  const layer = { el, exit, back: document.activeElement }
  stack.push(layer)
  el.hidden = false
  enter(REDUCED ? 0 : 1)
  requestAnimationFrame(() => (focus ? el.querySelector(focus) : el.querySelector(FOCUSABLE))?.focus({ preventScroll: true }))
}
export function closeTop() {
  const layer = stack.pop(); if (!layer) return false
  layer.exit(REDUCED ? 0 : 1, () => { layer.el.hidden = true })
  layer.back?.focus?.({ preventScroll: true })
  return true
}
export const anyOpen = () => stack.length > 0
const closeEl = el => { while (stack.some(l => l.el === el)) closeTop() }

window.addEventListener('keydown', e => {
  if (e.key === 'Escape' && closeDl(true)) { e.stopImmediatePropagation(); return }
  if (e.key === 'Escape' && stack.length) { e.stopImmediatePropagation(); closeTop(); return }
  if (e.key !== 'Tab' || !stack.length) return
  const el = stack[stack.length - 1].el, f = [...el.querySelectorAll(FOCUSABLE)].filter(n => n.offsetParent !== null)
  if (!f.length) return
  if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus() }
  else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus() }
}, true)

/* ---------- project detail ---------- */
// A hosted file downloads under its own name; anything else opens in a new tab.
const linkHTML = (l, i = 0) => l.download
  ? `<a class="btn${i === 0 ? ' primary' : ''}" href="${esc(l.href)}" download="${esc(l.download)}">${esc(l.label)} ↓${l.meta ? `<span class="meta">${esc(l.meta)}</span>` : ''}</a>`
  : `<a class="btn" href="${esc(l.href)}" target="_blank" rel="noopener noreferrer">${esc(l.label)} ↗</a>`
const lb = document.getElementById('lb')
export function openProject(id) {
  const p = PROJECTS.find(x => x.id === id); if (!p) return
  const n = PROJECTS.indexOf(p) + 1
  const fig = lb.querySelector('.lb-media'); fig.innerHTML = ''; fig.classList.remove('tabbed')
  const shots = p.gallery || (p.media ? [p.media] : [])
  const cap = document.createElement('figcaption')
  if (shots.length) {
    const img = new Image(); img.decoding = 'async'
    // the screenshot opens full size in a new tab, which matters on phones
    const full = document.createElement('a'); full.target = '_blank'; full.rel = 'noopener'; full.className = 'lb-full'; full.append(img)
    const show = i => { const m = shots[i]; img.src = m.src; img.width = m.w; img.height = m.h; img.alt = m.caption; cap.textContent = m.caption; full.href = m.src; full.setAttribute('aria-label', `${m.caption} Open full size in a new tab.`) }
    show(0); fig.append(full)
    if (shots.length > 1) {
      // screenshot switcher: a tab per screen, arrow keys move between them
      const tabs = document.createElement('div'); tabs.className = 'lb-tabs'; tabs.setAttribute('role', 'tablist'); tabs.setAttribute('aria-label', `${p.title} screenshots`)
      tabs.innerHTML = shots.map((m, i) => `<button type="button" role="tab" aria-selected="${i === 0}" tabindex="${i === 0 ? 0 : -1}">${esc(m.label)}</button>`).join('')
      const btns = [...tabs.children]
      const pick = (i, focus) => { btns.forEach((b, k) => { b.setAttribute('aria-selected', k === i); b.tabIndex = k === i ? 0 : -1 }); show(i); if (focus) btns[i].focus() }
      tabs.addEventListener('click', e => { const i = btns.indexOf(e.target.closest('button')); if (i >= 0) pick(i) })
      tabs.addEventListener('keydown', e => {
        const i = btns.indexOf(document.activeElement), d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]
        if (i >= 0 && d) { e.preventDefault(); pick((i + d + btns.length) % btns.length, true) }
      })
      fig.prepend(tabs); fig.classList.add('tabbed')
      shots.slice(1).forEach(m => { new Image().src = m.src }) // warm the cache so switching is instant
    }
  } else {
    const cv = makeArt({ kind: 'project', id: p.id, title: p.title, n }, 1600); cv.setAttribute('role', 'img')
    cv.setAttribute('aria-label', `Illustration of ${p.title}`); fig.append(cv)
    cap.textContent = 'Illustration of how the project works. Not a screenshot.'
  }
  fig.append(cap)
  lb.querySelector('.lb-kicker').innerHTML = `<span>${String(n).padStart(2, '0')}</span><span>${esc(p.category)}</span><span>${esc(p.period)}</span>${statusHTML(p.status)}<span>${esc(p.statusNote)}</span>`
  lb.querySelector('#lb-title').textContent = p.title
  lb.querySelector('.lb-sum').textContent = p.summary
  lb.querySelector('.lb-body').innerHTML = `
    <div><h3>${p.status === 'development' ? 'Built so far' : 'What it does'}</h3><ol>${p.details.map(d => `<li>${esc(d)}</li>`).join('')}</ol>
      ${p.planned ? `<h3 style="margin-top:22px">Planned, not built yet</h3><ul class="chips planned">${chipsHTML(p.planned)}</ul>` : ''}</div>
    <div class="lb-side">
      <div><h3>Technologies</h3><ul class="chips">${chipsHTML(p.tech)}</ul></div>
      ${p.note ? `<p class="lb-note">${esc(p.note)}</p>` : ''}
      ${p.links.length ? `<div><h3>${p.links.every(l => l.download) ? 'Try it' : 'Links'}</h3><div class="links">${p.links.map(linkHTML).join('')}</div></div>` : ''}
    </div>`
  const card = lb.querySelector('.lb-card')
  open(lb, {
    focus: '#lb-close',
    enter: m => { gsap().fromTo(lb, { opacity: 0 }, { opacity: 1, duration: .4 * m, ease: 'power2.out' }); gsap().fromTo(card, { y: 24 * m, scale: 1 - .03 * m }, { y: 0, scale: 1, duration: .8 * m, ease: EXPO }) },
    exit: (m, done) => { gsap().to(card, { y: 16 * m, duration: .3 * m, ease: 'power2.out' }); gsap().to(lb, { opacity: 0, duration: .3 * m, ease: 'power2.out', onComplete: () => { done(); fig.innerHTML = '' } }) },
  })
  lb.querySelector('.lb-scroll').scrollTop = 0 // after open(): a hidden element ignores scrollTop
}
document.getElementById('lb-close').addEventListener('click', () => closeEl(lb))
lb.addEventListener('click', e => { if (e.target.classList.contains('lb-scroll')) closeEl(lb) })

/* ---------- profile sheet ---------- */
const sheet = document.getElementById('profile'), sheetPanel = sheet.querySelector('.sheet-scroll')
document.getElementById('profile-body').innerHTML = renderProfile()
export function openProfile() {
  open(sheet, {
    enter: m => { gsap().fromTo(sheet, { opacity: 0 }, { opacity: 1, duration: .35 * m }); gsap().fromTo(sheetPanel, { x: 60 * m }, { x: 0, duration: .7 * m, ease: EXPO }) },
    exit: (m, done) => { gsap().to(sheetPanel, { x: 60 * m, duration: .35 * m, ease: 'power2.out' }); gsap().to(sheet, { opacity: 0, duration: .35 * m, onComplete: done }) },
  })
}
sheet.addEventListener('click', e => { if (e.target === sheet) closeEl(sheet) })

/* ---------- CV ---------- */
const cvd = document.getElementById('cv')
document.getElementById('cv-body').innerHTML = renderCV()
document.getElementById('cv-actions').innerHTML =
  downloadMenuHTML('dl-cv', { primary: true, end: true }) +
  `<a class="btn" href="cv.html" target="_blank" rel="noopener">Printable page ↗</a>`
export function openCV() {
  const doc = cvd.querySelector('.cv-doc')
  open(cvd, {
    enter: m => { gsap().fromTo(cvd, { opacity: 0 }, { opacity: 1, duration: .35 * m }); gsap().fromTo(doc, { y: 20 * m }, { y: 0, duration: .7 * m, ease: EXPO }) },
    exit: (m, done) => { gsap().to(doc, { y: 14 * m, duration: .3 * m }); gsap().to(cvd, { opacity: 0, duration: .3 * m, onComplete: done }) },
  })
  cvd.querySelector('.cvd-scroll').scrollTop = 0
}
cvd.addEventListener('click', e => { if (e.target.classList.contains('cvd-scroll')) closeEl(cvd) })

/* ---------- CV download menus ---------- */
let dlOpen = null
function setDl(dl, on, focusFirst) {
  if (on && dlOpen && dlOpen !== dl) setDl(dlOpen, false)
  dl.classList.toggle('open', on); dl.querySelector('[aria-haspopup]').setAttribute('aria-expanded', on)
  dlOpen = on ? dl : null
  if (on && focusFirst) dl.querySelector('[role=menuitem]').focus()
}
function closeDl(refocus) {
  if (!dlOpen) return false
  const d = dlOpen; setDl(d, false); if (refocus) d.querySelector('[aria-haspopup]').focus()
  return true
}
document.addEventListener('click', e => {
  const b = e.target.closest('.dl > [aria-haspopup]')
  if (b) { setDl(b.parentElement, !b.parentElement.classList.contains('open'), e.detail === 0); return }
  const item = e.target.closest('.dl-menu [role=menuitem]'); if (!item) return
  if (item.getAttribute('aria-disabled') === 'true') e.preventDefault(); else closeDl(true)
})
document.addEventListener('pointerdown', e => { if (dlOpen && !dlOpen.contains(e.target)) closeDl(false) })
document.addEventListener('keydown', e => {
  const d = e.target.closest?.('.dl'); if (!d) return
  const items = [...d.querySelectorAll('[role=menuitem]')], i = items.indexOf(document.activeElement), n = items.length
  if (e.key === 'Tab') { closeDl(false); return }
  const to = { ArrowDown: i < 0 ? 0 : (i + 1) % n, ArrowUp: i < 0 ? n - 1 : (i + n - 1) % n, Home: 0, End: n - 1 }[e.key]
  if (to === undefined || (i < 0 && (e.key === 'Home' || e.key === 'End'))) return
  e.preventDefault(); if (!d.classList.contains('open')) setDl(d, true); items[to].focus()
})

/* ---------- dock menu ---------- */
const dot = document.getElementById('dot'), menu = document.getElementById('menu')
menu.querySelector('[data-bind="availability"]').textContent = PROFILE.availability
document.getElementById('menu-links').innerHTML =
  `<a href="#about" data-route="about" role="menuitem">About <span>03</span></a>` +
  `<a href="#projects" data-route="projects" role="menuitem">Projects <span>02</span></a>` +
  (PROFILE.github ? `<a href="${esc(PROFILE.github)}" target="_blank" rel="noopener noreferrer" role="menuitem">GitHub <span>↗</span></a>` : '') +
  `<button type="button" data-open="cv" role="menuitem">CV <span>View</span></button>`
let menuOpen = false, menuTimer = 0
export function setMenu(on) {
  if (on === menuOpen) return; menuOpen = on
  dot.classList.toggle('open', on); dot.setAttribute('aria-expanded', on); dot.setAttribute('aria-label', on ? 'Close menu' : 'Open menu')
  clearTimeout(menuTimer)
  if (on) { menu.hidden = false; requestAnimationFrame(() => menu.classList.add('open')); menu.querySelector('a,button')?.focus({ preventScroll: true }) }
  else { menu.classList.remove('open'); menuTimer = setTimeout(() => { menu.hidden = true }, 300) }
}
dot.addEventListener('click', () => setMenu(!menuOpen))
document.addEventListener('pointerdown', e => { if (menuOpen && !menu.contains(e.target) && !dot.contains(e.target)) setMenu(false) })
window.addEventListener('keydown', e => { if (e.key === 'Escape' && menuOpen) { setMenu(false); dot.focus() } })

/* ---------- delegated triggers ---------- */
document.addEventListener('click', e => {
  const t = e.target.closest('[data-open],[data-project],[data-close]'); if (!t) return
  if (t.dataset.close !== undefined) { closeTop(); return }
  e.preventDefault(); setMenu(false)
  if (t.dataset.project) openProject(t.dataset.project)
  else if (t.dataset.open === 'cv') openCV()
  else if (t.dataset.open === 'profile') openProfile()
})
