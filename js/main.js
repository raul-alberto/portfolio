// Hash router and dock. Views are created on first visit; a hidden view's render loop is stopped.
import { Gallery } from './gallery.js'
import { Projects } from './projects.js'
import { About } from './about.js'
import { Home } from './home.js'
import { Intro } from './intro.js'
import { Console } from './console.js'
import { PROFILE } from './content.js'
import { setMenu, openProfile } from './ui.js'
import { EXPO, gsap, fontsReady } from './util.js'

const G = gsap()
const nav = document.getElementById('nav'), pills = [...nav.querySelectorAll('.pill')]
const showNav = (instant = false) => {
  if (nav.classList.contains('on')) return; nav.classList.add('on')
  G.fromTo(nav, { opacity: 0, y: instant ? 0 : 16 }, { opacity: 1, y: 0, duration: instant ? .3 : .9, ease: EXPO })
}
// The intro's three chapters, drawn in dots. Copy from content.js only.
const CHAPTERS = () => [
  { text: ['WELCOME.'], font: px => `600 ${px}px Geist, ui-sans-serif, system-ui, sans-serif` },
  { text: [PROFILE.name], narrow: PROFILE.name.split(' '), font: px => `italic 400 ${px}px Newsreader, Georgia, serif` },
  { text: [PROFILE.statement[2]], narrow: PROFILE.statement[2].split(' '), font: px => `italic 400 ${px}px Newsreader, Georgia, serif` },
]
const homeEl = document.getElementById('view-home')
homeEl.querySelector('.h-name').textContent = PROFILE.name
homeEl.querySelector('.h-role').textContent = PROFILE.role
homeEl.querySelector('.h-loc').textContent = PROFILE.location.replace(/, Portugal$/, '')
let intro = null, introPending = false
const introActive = () => !!intro?.active
// Home without WebGL keeps its name, links and command line; only the portrait is missing.
function makeHome() {
  try { return Home({ lines: CHAPTERS }) } catch (err) {
    console.warn('Home: WebGL unavailable, showing the page without the portrait.', err)
    homeEl.classList.add('no-gl', 'formed'); return { start() {}, stop() {}, noGL: true }
  }
}
const formed = () => homeEl.classList.add('formed')
function playIntro() {
  const h = VIEWS.home.inst
  G.killTweensOf(nav); nav.classList.remove('on'); G.set(nav, { opacity: 0 }); homeEl.classList.remove('formed')
  intro = Intro({ home: h, onDone: () => { showNav(); cmd.setView('home', false); h.ready.then(() => setTimeout(formed, 400)); if (matchMedia('(pointer: fine)').matches) cmd.focus() } })
  cmd.setView('home', true)
}
const VIEWS = {
  home: { el: homeEl, make: makeHome },
  gallery: { el: document.getElementById('view-gallery'), make: () => Gallery({ onIntroDone: () => showNav() }) },
  projects: { el: document.getElementById('view-projects'), make: () => Projects() },
  about: { el: document.getElementById('view-about'), make: () => About({ go }) },
}
let current = null, pending = null, busy = false

function go(name, instant = false) {
  if (!VIEWS[name]) name = 'home'
  if (name !== 'home' && introActive()) intro.skip()
  setMenu(false)
  if (busy) { pending = name; return }
  if (current === name) return
  pills.forEach(p => { const on = p.dataset.route === name; p.classList.toggle('active', on); on ? p.setAttribute('aria-current', 'page') : p.removeAttribute('aria-current') })
  const next = VIEWS[name]
  try { if (!next.inst) next.inst = next.make() } catch (err) { console.error(err); fallback(); return }
  const prev = current ? VIEWS[current] : null; current = name; busy = true
  const done = () => { busy = false; if (pending && pending !== current) { const p = pending; pending = null; go(p) } else pending = null }
  const reveal = () => {
    next.el.classList.add('show'); next.inst.start()
    G.fromTo(next.el, { opacity: 0 }, { opacity: 1, duration: instant ? 0 : .5, ease: 'power2.out', onComplete: done })
    if (name !== 'gallery' && !introActive() && !introPending) showNav(instant)
    cmd.setView(name, introActive() || introPending)
    // arriving home any way but the intro: the portrait assembles out of the dust
    if (name === 'home' && !introActive() && !introPending && !next.inst.noGL) { next.inst.assemble(); next.inst.ready.then(() => setTimeout(formed, 900)) }
  }
  if (prev) G.to(prev.el, { opacity: 0, duration: .3, ease: 'power2.out', onComplete: () => { prev.inst.stop(); prev.el.classList.remove('show'); reveal() } })
  else reveal()
  if (location.hash !== '#' + name && !(name === 'home' && !location.hash)) history.replaceState(null, '', '#' + name)
}

// Without WebGL the 3D views cannot run; the profile, projects and CV stay reachable.
function fallback() {
  showNav(true); busy = false
  document.body.insertAdjacentHTML('beforeend', '<p style="position:fixed;top:16px;left:16px;right:16px;font-size:13px;color:#8a8a88">This browser could not start WebGL. The profile, projects and CV are below.</p>')
  openProfile()
}

document.addEventListener('click', e => {
  const a = e.target.closest('[data-route]'); if (!a) return
  e.preventDefault(); go(a.dataset.route)
})
window.addEventListener('hashchange', () => go(location.hash.slice(1)))

const cmd = Console({
  go,
  canReplay: () => !VIEWS.home.inst?.noGL,
  replayIntro: () => { go('home'); const h = VIEWS.home.inst; if (h.noGL || introActive()) return; h.reset(); playIntro() },
})

fontsReady().then(() => {
  const start = VIEWS[location.hash.slice(1)] ? location.hash.slice(1) : 'home'
  let seen = false; try { seen = !!sessionStorage.getItem('intro-seen') } catch {}
  // The intro plays for a visitor arriving at the front door; a deep link or a second visit goes straight in.
  introPending = start === 'home' && !location.hash && !seen
  go(start, start !== 'gallery')
  const h = VIEWS.home.inst
  if (introPending && h && !h.noGL) playIntro()
  else if (introPending) { introPending = false; showNav(true); cmd.setView('home', false) }
  introPending = false
})
