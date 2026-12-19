// The opening: a tall, natively scrolling layer over the home scene. Its scroll position is mapped to the chapter the
// dots should show (home.js does the drawing); nothing listens to the wheel itself, so scrolling stays the browser's own.
// Escape or the Skip button jumps straight to the bust. The layer removes itself when it ends.
import { PROFILE } from './content.js'

const CHAPTERS = 3 // WELCOME. -> name -> statement -> bust

export function Intro({ home, onDone }) {
  const el = document.getElementById('intro')
  const caps = [...el.querySelectorAll('[data-cap]')], count = el.querySelector('.intro-count b')
  const hint = el.querySelector('.intro-hint'), status = el.querySelector('.intro-status'), skipBtn = el.querySelector('.intro-skip')
  el.querySelector('[data-cap="1"]').textContent = `${PROFILE.role} · ${PROFILE.location.replace(/, Portugal$/, '')}`
  el.querySelector('[data-cap="2"]').textContent = PROFILE.statement.slice(0, 2).join(' ')
  const heads = el.querySelectorAll('.intro-ch h2'); heads[1].textContent = PROFILE.name; heads[2].textContent = PROFILE.statement[2]
  let done = false, waiting = false

  const smooth = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t) }
  const onScroll = () => {
    const max = el.scrollHeight - el.clientHeight, q = max > 0 ? el.scrollTop / max : 1
    const raw = q * CHAPTERS, k = Math.min(CHAPTERS - 1, Math.floor(raw))
    // each chapter holds for a while before the next one starts to form
    const s = k + smooth(.22, .86, raw - k)
    home.setStage(s)
    caps.forEach(c => { const o = Math.max(0, 1 - Math.abs(s - +c.dataset.cap) * 2.6); c.style.opacity = o; c.style.transform = `translateY(${(1 - o) * 10}px)` })
    count.textContent = String(Math.min(CHAPTERS, Math.round(s) + 1)).padStart(2, '0')
    hint.classList.toggle('gone', q > .02)
    if (q > .995) finish()
  }
  const onKey = e => { if (e.key === 'Escape' && !document.querySelector('.sheet:not([hidden]),.cvd:not([hidden]),.lb:not([hidden])')) { e.preventDefault(); skip() } }
  const onProgress = f => { if (waiting) status.textContent = `Assembling the portrait · ${Math.round(f * 100)}%` }

  function skip() { home.assemble(); finish() }
  // the portrait is computed while the visitor reads; if they get to the end first, say how far it really is
  function finish() {
    if (done) return
    if (!home.bustReady && !home.failed) {
      if (!waiting) { waiting = true; status.hidden = false; status.textContent = 'Assembling the portrait'; home.ready.then(() => { waiting = false; status.hidden = true; finish() }) }
      return
    }
    done = true
    home.setStage(3)
    el.removeEventListener('scroll', onScroll); removeEventListener('keydown', onKey)
    el.classList.add('out')
    try { sessionStorage.setItem('intro-seen', '1') } catch {}
    setTimeout(() => { el.hidden = true; el.classList.remove('out', 'on'); el.scrollTop = 0 }, 700)
    onDone()
  }

  el.hidden = false; el.scrollTop = 0; requestAnimationFrame(() => el.classList.add('on'))
  el.addEventListener('scroll', onScroll, { passive: true }); addEventListener('keydown', onKey)
  skipBtn.onclick = skip
  home.onProgress = onProgress
  home.beginWelcome(); onScroll()
  el.focus({ preventScroll: true }) // arrow keys, Page Down and Space scroll the intro straight away
  return { skip, get active() { return !done }, progress: onProgress }
}
