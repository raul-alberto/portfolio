// The command line. A visitor's input is only ever looked up in the COMMANDS table below: nothing is evaluated,
// nothing reaches a shell, and every piece of text that is echoed back goes through esc().
import { PROFILE, PROJECTS, CV_DOWNLOADS, contactLinks } from './content.js'
import { openProject, openProfile, openCV, anyOpen } from './ui.js'
import { esc, REDUCED, PREFERS_REDUCED, setMotion } from './util.js'

export function Console({ go, replayIntro, canReplay }) {
  const root = document.getElementById('cmd'), out = document.getElementById('cmd-out'), form = document.getElementById('cmd-form')
  const input = document.getElementById('cmd-in'), btn = document.getElementById('cmdBtn')
  const history = []; let hIdx = 0, mode = 'hidden'

  const cv = CV_DOWNLOADS.find(d => d.file)
  const profileAt = id => {
    openProfile()
    requestAnimationFrame(() => requestAnimationFrame(() => document.getElementById(id)?.scrollIntoView({ block: 'start' })))
  }
  const findProject = q => {
    q = q.replace(/[^a-z0-9]+/g, '')
    return PROJECTS.find(p => p.id.replace(/-/g, '') === q) || PROJECTS.find(p => p.title.toLowerCase().replace(/[^a-z0-9]+/g, '').startsWith(q))
  }
  const projectList = () => `<ul class="cmd-list">${PROJECTS.map(p => `<li><button type="button" data-cmd="open ${esc(p.id)}">${esc(p.id)}</button><span>${esc(p.title)}</span></li>`).join('')}</ul>`

  // name: [description, run(args) -> html shown under the echo]
  const COMMANDS = {
    help: ['List these commands', () => `<p class="cmd-h">Available commands</p><ul class="cmd-list">${Object.entries(COMMANDS).filter(([k]) => k !== 'intro' || canReplay()).map(([k, [d]]) =>
      `<li><button type="button" data-cmd="${k}">${k}</button><span>${esc(d)}</span></li>`).join('')}</ul>`],
    whoami: ['A short introduction', () => `<p>${esc(PROFILE.summary)}</p><p class="cmd-m">${esc(PROFILE.location)} · ${esc(PROFILE.availability)}</p>`],
    home: ['Back to the portrait', () => (go('home'), '<p class="cmd-m">Home.</p>')],
    gallery: ['Projects and interests on a sphere', () => (go('gallery'), '<p class="cmd-m">Opening the gallery.</p>')],
    projects: ['All projects', () => (go('projects'), `<p class="cmd-m">Opening projects. Open one directly with <code>open &lt;name&gt;</code>:</p>${projectList()}`)],
    open: ['Open a project, e.g. open pennypath', a => {
      if (!a) return `<p>Which one?</p>${projectList()}`
      const p = findProject(a)
      if (!p) return `<p>No project called “${esc(a)}”.</p>${projectList()}`
      openProject(p.id); return `<p class="cmd-m">Opening ${esc(p.title)}.</p>`
    }],
    about: ['Interests and approach', () => (go('about'), '<p class="cmd-m">Opening about.</p>')],
    skills: ['Technical skills, and where each was used', () => (profileAt('pr-skills'), '<p class="cmd-m">Profile · Technical skills.</p>')],
    experience: ['Work experience', () => (profileAt('pr-experience'), '<p class="cmd-m">Profile · Experience.</p>')],
    education: ['Education', () => (profileAt('pr-education'), '<p class="cmd-m">Profile · Education.</p>')],
    contact: ['Email, GitHub and LinkedIn', () => (profileAt('pr-contact'), `<ul class="cmd-links">${contactLinks().filter(l => l.href !== '#cv').map(l =>
      `<li><a href="${esc(l.href)}"${l.external ? ' target="_blank" rel="noopener noreferrer"' : ''}>${esc(l.value)}</a><span>${esc(l.label)}</span></li>`).join('')}</ul>`)],
    cv: ['View the CV · cv download saves the PDF', a => {
      if (a === 'download' && cv) {
        const l = document.createElement('a'); l.href = cv.file; l.download = cv.saveAs; document.body.appendChild(l); l.click(); l.remove()
        return `<p class="cmd-m">Downloading ${esc(cv.saveAs)}.</p>`
      }
      openCV(); return `<p class="cmd-m">Opening the CV.${cv ? ` To save it: <a href="${esc(cv.file)}" download="${esc(cv.saveAs)}">${esc(cv.saveAs)}</a>` : ''}</p>`
    }],
    motion: ['Animation · motion full, motion reduced or motion system', a => {
      const now = `<p class="cmd-m">Animation is ${REDUCED ? 'reduced' : 'full'}${PREFERS_REDUCED ? ' · your system asks for reduced motion' : ''}.</p>`
      if (!a) return now
      if (!['full', 'reduced', 'system'].includes(a)) return `<p class="cmd-m">Try motion full, motion reduced or motion system.</p>`
      setMotion(a === 'system' ? null : a); return '<p class="cmd-m">Reloading.</p>'
    }],
    intro: ['Replay the introduction', () => (replayIntro(), '<p class="cmd-m">From the top.</p>')],
    clear: ['Clear this panel', () => { out.replaceChildren(); return null }],
  }
  const ALIASES = { '?': 'help', ls: 'projects', man: 'help', cls: 'clear', resume: 'cv', email: 'contact', work: 'experience' }

  const dist = (a, b) => { // edit distance, for "did you mean"
    const d = Array.from({ length: a.length + 1 }, (_, i) => [i])
    for (let j = 1; j <= b.length; j++) d[0][j] = j
    for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1))
    return d[a.length][b.length]
  }

  function print(cmdText, html) {
    const e = document.createElement('div'); e.className = 'cmd-entry'
    e.innerHTML = `<p class="cmd-echo"><span aria-hidden="true">›</span> ${esc(cmdText)}</p>${html}`
    out.appendChild(e)
    while (out.children.length > 6) out.firstElementChild.remove()
    root.classList.add('has-out')
    out.scrollTop = out.scrollHeight
  }

  function run(raw) {
    const text = raw.trim().replace(/^[/$>›]\s*/, '').replace(/\s+/g, ' ').slice(0, 64)
    if (!text) return
    if (history[history.length - 1] !== text) history.push(text)
    hIdx = history.length
    const [word, ...rest] = text.toLowerCase().split(' ')
    const name = COMMANDS[word] ? word : ALIASES[word]
    root.classList.add('used')
    if (!name || (name === 'intro' && !canReplay())) {
      const near = Object.keys(COMMANDS).map(k => [k, dist(word, k)]).sort((a, b) => a[1] - b[1])[0]
      const hint = near && near[1] <= 2 ? `Did you mean <button type="button" class="cmd-k" data-cmd="${near[0]}">${near[0]}</button>?` : 'Type <button type="button" class="cmd-k" data-cmd="help">help</button> to see what you can do here.'
      print(text, `<p>Command not found: <code>${esc(word)}</code>. ${hint}</p>`)
      return
    }
    const html = COMMANDS[name][1](rest.join(' '))
    if (html !== null) print(text, html)
  }

  form.addEventListener('submit', e => { e.preventDefault(); const v = input.value; input.value = ''; run(v); syncCaret() })
  input.addEventListener('keydown', e => {
    if (e.key === 'ArrowUp' && history.length) { e.preventDefault(); hIdx = Math.max(0, hIdx - 1); input.value = history[hIdx] }
    else if (e.key === 'ArrowDown' && history.length) { e.preventDefault(); hIdx = Math.min(history.length, hIdx + 1); input.value = history[hIdx] || '' }
    else if (e.key === 'Escape' && mode === 'float') { e.preventDefault(); e.stopPropagation(); setMode('hidden'); btn.focus() }
    else if (e.key === 'Escape') input.blur()
  })
  const syncCaret = () => root.classList.toggle('typing', input.value.length > 0)
  input.addEventListener('input', syncCaret)
  // command words in the output and the hint are buttons that run themselves: easier on a phone keyboard
  root.addEventListener('click', e => {
    const b = e.target.closest('[data-cmd]'); if (!b) return
    run(b.dataset.cmd); if (matchMedia('(pointer: fine)').matches) input.focus({ preventScroll: true })
  })

  function setMode(m) {
    // a hidden field cannot hold focus: hand it to the dock button that brings the command line back
    if (m === 'hidden' && document.activeElement === input && btn.offsetParent) btn.focus({ preventScroll: true })
    mode = m; root.dataset.mode = m
    btn.setAttribute('aria-expanded', m === 'float')
  }
  btn.addEventListener('click', () => {
    if (mode === 'home') { input.focus(); return }
    setMode(mode === 'float' ? 'hidden' : 'float'); if (mode === 'float') input.focus()
  })
  // "/" opens the command line from anywhere, like a search field
  addEventListener('keydown', e => {
    if (e.key !== '/' || e.ctrlKey || e.metaKey || e.altKey || anyOpen() || /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName)) return
    if (mode === 'hidden' && root.dataset.allow !== 'no') setMode('float')
    if (mode !== 'hidden') { e.preventDefault(); input.focus() }
  })
  document.addEventListener('pointerdown', e => { if (mode === 'float' && !root.contains(e.target) && !btn.contains(e.target)) setMode('hidden') })

  return {
    // home: part of the page; float: opened over another view; hidden: during the intro and elsewhere until asked for
    setView(view, introActive) { root.dataset.allow = introActive ? 'no' : 'yes'; setMode(introActive ? 'hidden' : view === 'home' ? 'home' : mode === 'float' ? 'float' : 'hidden') },
    focus() { input.focus({ preventScroll: true }) },
    run,
  }
}
