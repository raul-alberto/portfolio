// HTML for the profile sheet and the CV download menus.
import { CV_DOWNLOADS, PROFILE, PROJECTS, EDUCATION, EXPERIENCE, SKILLS, SKILL_SOURCES, CONTACT, STATUS, contactLinks, verifiedCerts } from './content.js'
import { esc } from './util.js'

const list = items => `<ul>${items.map(i => `<li>${esc(i)}</li>`).join('')}</ul>`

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
