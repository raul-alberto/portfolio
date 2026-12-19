// HTML for the profile sheet and the CV. Used by the site and by cv.html (which the PDF is printed from).
import { CV_DOWNLOADS, PROFILE, PROJECTS, EDUCATION, EXPERIENCE, SKILLS, SKILL_SOURCES, CONTACT, STATUS, contactLinks, verifiedCerts } from './content.js'
import { esc } from './util.js'

const list = items => `<ul>${items.map(i => `<li>${esc(i)}</li>`).join('')}</ul>`

// The first web link of a project; hosted downloads are relative paths and mean nothing on paper.
const web = p => p.links.find(l => l.href.startsWith('https://'))

export function renderCV() {
  const P = PROFILE, certs = verifiedCerts()
  const contact = [
    P.email && `<a href="mailto:${esc(P.email)}">${esc(P.email)}</a>`,
    P.github && `<a href="${esc(P.github)}">${esc(P.github.replace('https://', ''))}</a>`,
    P.linkedin && `<a href="${esc(P.linkedin)}">linkedin.com/in/raul-alberto-7095a4401</a>`,
  ].filter(Boolean).join('<br>')
  const byArea = SKILLS.map(s => `<div><b>${esc(s.area)}:</b> ${s.items.filter(i => i[1] !== 'exploring').map(i => esc(i[0])).join(', ')}</div>`).join('')
  const exploring = SKILLS.flatMap(s => s.items.filter(i => i[1] === 'exploring').map(i => i[0]))
  return `
  <header>
    <div><h1>${esc(P.name)}</h1><p class="cv-role">${esc(P.role)}</p></div>
    <p class="cv-contact">${esc(P.location)}<br>${contact}</p>
  </header>
  <section><h2>Personal information</h2><div>
    <p>Based in ${esc(P.location)}.</p>
    <p>Languages: ${P.languages.map(([l, v]) => `${esc(l)} (${esc(v.toLowerCase())})`).join(', ')}.</p>
  </div></section>
  <section><h2>Professional summary</h2><div><p>${esc(P.summary)}</p></div></section>
  <section><h2>Education</h2><div>${EDUCATION.map(e => `<div class="cv-item">
    <h3>${esc(e.title)}</h3><p class="cv-meta">${esc(e.org)} · ${esc(e.period)} · ${esc(e.level)}</p>
    <p>Areas: ${e.areas.map(esc).join(', ')}.</p></div>`).join('')}</div></section>
  <section><h2>Professional experience</h2><div>${EXPERIENCE.map(x => `<div class="cv-item">
    <h3>${esc(x.title)}</h3><p class="cv-meta">${esc(x.org)} · ${esc(x.period)} · ${esc(x.kind)}</p>${list(x.points)}</div>`).join('')}</div></section>
  <section><h2>Technical skills</h2><div class="cv-skills">${byArea}
    <div><b>Currently exploring:</b> ${exploring.map(esc).join(', ')}</div></div></section>
  <section><h2>Selected projects</h2><div>${PROJECTS.map(p => `<div class="cv-item">
    <h3>${esc(p.title)} <span class="cv-meta">· ${esc(p.category)} · ${esc(STATUS[p.status].label)}${web(p) ? ' · ' + esc(web(p).href.replace('https://', '')) : ''}</span></h3>
    <p>${esc(p.summary)}</p></div>`).join('')}</div></section>
  ${certs.length ? `<section><h2>Certifications</h2><div>${list(certs.map(c => c.title))}</div></section>` : ''}
  <section><h2>Contact</h2><div><p>${contact}</p></div></section>`
}

// Download menu used by the profile sheet and the CV dialog (behaviour lives in ui.js).
export function downloadMenuHTML(id, { primary = false, end = false } = {}) {
  const has = k => !!CV_DOWNLOADS.find(d => d.id === k)?.file
  const ok = d => d.id === 'both' ? has('pt') && has('ca') && has('both') : !!d.file
  const items = CV_DOWNLOADS.map(d => ok(d)
    ? `<a role="menuitem" tabindex="-1" href="${esc(d.file)}" download="${esc(d.saveAs)}"><span>${esc(d.label)}</span><small>${d.format}</small></a>`
    : `<span role="menuitem" tabindex="-1" aria-disabled="true" class="off"><span>${esc(d.label)}</span><small>Not available yet</small></span>`).join('')
  return `<div class="dl${end ? ' end' : ''}"><button class="btn${primary ? ' primary' : ''}" type="button" aria-haspopup="menu" aria-expanded="false" aria-controls="${id}">Download CV<svg width="9" height="9" viewBox="0 0 10 10" aria-hidden="true"><path d="M2 3.5 5 6.5 8 3.5" fill="none" stroke="currentColor" stroke-width="1.4"/></svg></button>
    <div class="dl-menu" role="menu" id="${id}" aria-label="Download CV">${items}</div></div>`
}

export function renderProfile() {
  const P = PROFILE
  const entry = (when, title, org, points) => `<div class="entry"><p class="when">${esc(when)}</p><div><h4>${esc(title)}</h4><p class="org">${esc(org)}</p>${points ? list(points) : ''}</div></div>`
  const legend = Object.entries(SKILL_SOURCES).map(([k, v]) => `<span class="sk-src ${k}">${esc(v)}</span>`).join('')
  const skills = SKILLS.map(s => `<div><h4>${esc(s.area)}</h4><ul>${s.items.map(([n, src, where]) =>
    `<li class="${src}"><i class="sk-src ${src}" aria-hidden="true"></i>${esc(n)}${where ? ` <small>${esc(where)}</small>` : ''}<span class="sr-only"> (${esc(SKILL_SOURCES[src])})</span></li>`).join('')}</ul></div>`).join('')
  const certs = verifiedCerts()
  const links = contactLinks().map(l => l.href === '#cv'
    ? `<li><button type="button" data-open="cv">${esc(l.value)} <span>CV</span></button></li>`
    : `<li><a href="${esc(l.href)}"${l.external ? ' target="_blank" rel="noopener noreferrer"' : ''}>${esc(l.value)} <span>${esc(l.label)}${l.external ? ' ↗' : ''}</span></a></li>`).join('')
  return `<div class="pr">
    <h2 id="profile-title">${esc(P.name)}</h2>
    <p class="role">${esc(P.role)}</p>
    <p class="loc">Based in ${esc(P.location)}.</p>
    <div class="intro">${P.intro.map(p => `<p>${esc(p)}</p>`).join('')}</div>
    <div class="cta"><button class="btn primary" type="button" data-open="cv">View CV</button>
      ${downloadMenuHTML('dl-profile')}</div>
    <section id="pr-experience"><h3>Experience</h3>${EXPERIENCE.map(x => entry(x.period, `${x.title} · ${x.kind}`, x.org, x.points)).join('')}</section>
    <section id="pr-education"><h3>Education</h3>${EDUCATION.map(e => entry(e.period, e.title, `${e.org} · ${e.level}`, null) + `<ul class="chips" style="margin:-6px 0 8px">${e.areas.map(a => `<li>${esc(a)}</li>`).join('')}</ul>`).join('')}</section>
    <section id="pr-skills"><h3>Technical skills</h3><p class="legend">${legend}</p><div class="sk">${skills}</div></section>
    <section><h3>Selected projects</h3><ul class="projects">${PROJECTS.map(p => `<li><button type="button" data-project="${p.id}">${esc(p.title)}</button><span class="status ${STATUS[p.status].tone}">${esc(STATUS[p.status].label)}</span></li>`).join('')}</ul></section>
    ${certs.length ? `<section><h3>Certifications</h3>${list(certs.map(c => c.title))}</section>` : ''}
    <section class="contact" id="pr-contact"><h3>Contact</h3><h2>${esc(CONTACT.headline)}</h2><p>${esc(CONTACT.text)}</p><ul>${links}</ul></section>
  </div>`
}
