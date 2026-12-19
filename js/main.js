// Hash router and dock. Views are created on first visit; a hidden view's render loop is stopped.
import { Gallery } from './gallery.js'
import { Projects } from './projects.js'
import { About } from './about.js'
import { setMenu, openProfile } from './ui.js'
import { EXPO, gsap, fontsReady } from './util.js'

const G = gsap()
const nav = document.getElementById('nav'), pills = [...nav.querySelectorAll('.pill')]
const showNav = (instant = false) => {
  if (nav.classList.contains('on')) return; nav.classList.add('on')
  G.fromTo(nav, { opacity: 0, y: instant ? 0 : 16 }, { opacity: 1, y: 0, duration: instant ? .3 : .9, ease: EXPO })
}
const VIEWS = {
  gallery: { el: document.getElementById('view-gallery'), make: () => Gallery({ onIntroDone: () => showNav() }) },
  projects: { el: document.getElementById('view-projects'), make: () => Projects() },
  about: { el: document.getElementById('view-about'), make: () => About({ go }) },
}
let current = null, pending = null, busy = false

function go(name, instant = false) {
  if (!VIEWS[name]) name = 'gallery'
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
    if (name !== 'gallery') showNav(instant)
  }
  if (prev) G.to(prev.el, { opacity: 0, duration: .3, ease: 'power2.out', onComplete: () => { prev.inst.stop(); prev.el.classList.remove('show'); reveal() } })
  else reveal()
  if (location.hash !== '#' + name) history.replaceState(null, '', '#' + name)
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

fontsReady().then(() => {
  const start = location.hash.slice(1) || 'gallery'
  go(start, start !== 'gallery')
})
