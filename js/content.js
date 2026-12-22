// Single source of truth for every fact on the site, the CV page and the CV PDF.
// Rule: nothing here without evidence. Sources are noted next to each block.
// A value set to null is hidden everywhere it would appear.

export const PROFILE = {
  name: 'Raul Alberto',
  role: 'IT Systems & Software Development',
  location: 'São Miguel, Azores, Portugal',
  headline: 'Engineering ideas into systems.',
  statement: ['Curious by nature.', 'Technical by practice.', 'Always building.'],
  availability: 'Open to learning, meaningful projects and new opportunities.',
  // Source: work/portfolio/src/data/portfolioData.ts (the owner's previous public portfolio).
  email: 'raul.b.c.alberto@gmail.com',
  github: 'https://github.com/raul-alberto', // checked: profile responds publicly
  linkedin: 'https://www.linkedin.com/in/raul-alberto-7095a4401/',
  languages: [['Portuguese', 'Native'], ['English', 'Fluent']],
  intro: [
    "I'm Raul Alberto, an IT systems and software development enthusiast from São Miguel, Azores.",
    'My interests revolve around software development, Linux, networking, databases, infrastructure, automation, and cybersecurity.',
    'I enjoy building practical tools, exploring new technologies, understanding how systems work, and turning ideas into functional projects.',
    "I'm particularly interested in the relationship between software engineering, systems administration, and cybersecurity.",
    'For me, learning technology means more than understanding how something works. It means experimenting with it, building something useful, and learning from the process.',
  ],
  summary:
    'Entry-level IT technician with a Level 4 qualification in computer systems from ENTA and a 600-hour IT support internship at Lotaçor. ' +
    'I build small open-source command-line tools in Go and am learning infrastructure automation through a personal DevSecOps lab.',
}

// Status vocabulary. `tone` drives the colour of the status mark.
// "Download CV" menu. An entry with `file: null` is shown as unavailable and links nowhere.
// pt:   the owner's Portuguese CV (Europass), an unchanged copy of RAUL-PT-CV.pdf.
// ca:   the owner's Canadian resume, an unchanged copy of RAUL-CA-CV.pdf.
// both: only offered when pt, ca and this ZIP all have a file. Rebuild it with `python scripts/build-cv-zip.py` after replacing either PDF.
export const CV_DOWNLOADS = [
  { id: 'pt', label: 'Portugal — CV', format: 'PDF', file: 'cv/Raul-Alberto-CV-Portugal.pdf', saveAs: 'Raul-Alberto-CV-Portugal.pdf' },
  { id: 'ca', label: 'Canada — Resume', format: 'PDF', file: 'cv/Raul-Resume-Canada.pdf', saveAs: 'Raul-Resume-Canada.pdf' },
  { id: 'both', label: 'Download Both', format: 'ZIP', file: 'cv/Raul-Alberto-CV-Portugal-Canada.zip', saveAs: 'Raul-Alberto-CV-Portugal-Canada.zip' },
]

export const STATUS = {
  prerelease: { label: 'Pre-release', tone: 'violet' },
  public: { label: 'Public', tone: 'violet' },
  academic: { label: 'Academic', tone: 'mute' },
  internship: { label: 'Internship', tone: 'mute' },
  development: { label: 'In development', tone: 'red' },
  validation: { label: 'In validation', tone: 'red' },
  functional: { label: 'Functionally validated', tone: 'violet' },
  download: { label: 'Downloadable', tone: 'violet' },
}

// `media` lists real artefacts only; projects without one use their illustration, which is always labelled
// as an illustration, never as a screenshot. `gallery` is several real screenshots shown as tabs in the
// project detail. A link with `download` is a file hosted on this site and is saved under that name.
export const PROJECTS = [
  {
    id: 'clip-patch',
    title: 'Clip-Patch',
    category: 'Developer Tool / CLI',
    period: '2026',
    status: 'prerelease',
    statusNote: 'v0.1.0 tagged, MIT licence',
    summary:
      'A cross-platform command-line tool that reads AI-generated patches from the clipboard, previews every change and writes only after confirmation, with verified backups and rollback on failure.',
    details: [
      'Accepts SEARCH / REPLACE blocks and unified diffs, detected automatically, from the clipboard or standard input.',
      'Shows a diff of every change first; nothing is written until the change is confirmed, and --dry-run stops after the preview.',
      'Creates and verifies backups with a manifest, re-checks SHA-256 fingerprints, stages writes and rolls back on failure.',
      'Treats paths in a patch as untrusted: traversal, absolute paths, symlinks and .git are rejected.',
      'Preserves UTF-8 BOM, CRLF/LF line endings and the final-newline state.',
      'Go standard library only, no network access. CI runs on Windows, Linux and macOS.',
    ],
    tech: ['Go 1.21+', 'CLI', 'SHA-256', 'GitHub Actions', 'Windows · Linux · macOS'],
    links: [
      { label: 'Repository', href: 'https://github.com/raul-alberto/clip-patch' },
      { label: 'Release v0.1.0', href: 'https://github.com/raul-alberto/clip-patch/releases/tag/v0.1.0' },
    ],
    media: { src: 'assets/media/clip-patch-demo.png', w: 973, h: 802, caption: 'Real terminal output: a SEARCH / REPLACE patch detected, previewed and applied.' },
  },
  {
    id: 'pennypath',
    title: 'PennyPath',
    category: 'Personal Finance / Excel Product',
    period: '2026',
    status: 'download',
    statusNote: 'Blank workbook and demo, verified in Excel',
    summary:
      'A savings tracker that lives in a single Excel file. Name what you are saving for, record what goes in and out, and the dashboard shows how close you are: per goal, in total and month by month. No macros, no sign-up, and nothing leaves the file.',
    details: [
      'A Start page that onboards a first-time user in three steps, each with a live status (To do, Done, Ready) and a link to the exact place to act.',
      'A dashboard for a five-second read: saved so far, still to save, this month against last, a progress bar per goal in 5% steps, twelve months of net savings and the latest activity.',
      'Guard rails instead of guesswork: validation refuses an entry that would break a total, such as a withdrawal larger than the goal holds, with a message that says why.',
      'Every transaction explains itself: a Check column says whether it is counted and, if not, what to fix. Empty sections show a dash or a short hint, never a misleading zero.',
      'A light visual system with one meaning per colour; every text colour is above 5:1 contrast, and no figure relies on colour alone.',
      'Generated by Python and openpyxl. Checked by 100 structural tests, 115 checks run in Microsoft Excel against an independent model, and 27 validation checks typed on the keyboard.',
    ],
    note: 'Tested in Excel for Microsoft 365 on Windows. Excel for Mac, Excel on the web and LibreOffice are untested. The demo contains made-up figures only; the blank workbook is empty.',
    tech: ['Microsoft Excel', 'Python', 'openpyxl', 'Data validation', 'Conditional formatting', 'Excel automation (COM) tests'],
    links: [
      { label: 'Download the demo', href: 'downloads/PennyPath-Demo.xlsx', download: 'PennyPath-Demo.xlsx', meta: 'XLSX, 46 KB' },
      { label: 'Download blank workbook', href: 'downloads/PennyPath.xlsx', download: 'PennyPath.xlsx', meta: 'XLSX, 45 KB' },
    ],
    gallery: [
      { label: 'Start', src: 'assets/media/pennypath-start.png', w: 973, h: 971, caption: 'Start page of the demo workbook, rendered by Excel. The steps tick themselves off as data is added.' },
      { label: 'Dashboard', src: 'assets/media/pennypath-dashboard.png', w: 1009, h: 906, caption: 'Dashboard of the demo workbook, rendered by Excel. All figures are made up.' },
      { label: 'Goals', src: 'assets/media/pennypath-goals.png', w: 1491, h: 521, caption: 'Goals sheet: white cells are typed, stone cells are calculated, and the Check column explains each row.' },
      { label: 'Transactions', src: 'assets/media/pennypath-transactions.png', w: 1141, h: 681, caption: 'Transactions sheet with dropdowns, withdrawals marked in words and colour, and a status per row.' },
    ],
  },
  {
    id: 'ctx-slim',
    title: 'ctx-slim',
    category: 'AI Tooling / Developer Tool',
    period: '2026',
    status: 'public',
    statusNote: 'v0.1.0, MIT licence',
    summary:
      'An offline Go command-line utility that prepares context for AI coding assistants: it ranks the files that matter for a task and packs them into a token budget you set. It is a local tool, not an AI service.',
    details: [
      'Three commands: init creates an ignore file, plan previews the selection with reasons, pack builds the package.',
      'Deterministic ranking from paths, file:line diagnostics and identifiers in the task; the same input gives byte-identical output.',
      'Reads Go through go/parser and follows local imports to related declarations and tests; other files use labelled text analysis.',
      'Three extraction modes (skeleton, balanced, full) fitted to the budget with an offline estimator.',
      'Never reads files that look like secrets, redacts secret-looking values, and re-checks selected files against a content hash.',
      'Markdown or JSON to the clipboard, stdout or a file. Standard library only, no network code. CI on Ubuntu, Windows and macOS.',
    ],
    note: 'Model-specific tokenizer profiles are on the roadmap, not implemented.',
    tech: ['Go 1.22+', 'go/parser', 'CLI', 'File processing', 'Secret redaction'],
    links: [{ label: 'Repository', href: 'https://github.com/raul-alberto/ctx-slim' }],
    media: { src: 'assets/media/ctx-slim-plan.svg', w: 984, h: 842, caption: 'Output of ctx-slim plan on a test project, from the project README (colours added, one line reworded, one summary line removed).' },
  },
  {
    id: 'gainforge',
    title: 'Gainforge',
    category: 'Browser Extension / Web Audio',
    period: '2026',
    status: 'functional',
    statusNote: 'v0.1.1, distribution pending',
    summary:
      'A Firefox extension that makes a quiet tab louder with one slider, up to a deliberately distorted 64×. Firefox has no tab-capture API, so it attaches a Web Audio graph to the page\u2019s own media, and refuses media it cannot process safely instead of silencing the page.',
    details: [
      'One slider from 0 to 6 in quarter steps, mapped to a gain of 2^value (1× to 64×), the same law as the Chromium extension it reproduces. No limiter: the distortion at the top is intended.',
      'Manifest V3 with an event page that keeps per-tab state in storage.session, so a boost survives the background being unloaded.',
      'Asks only for activeTab, scripting and storage. Nothing runs on a page until its popup is opened.',
      'Checks for DRM, live streams and cross-origin media before attaching, because an attachment cannot be undone and would leave such a page silent.',
      'Turn off crossfades to a clean branch at unity gain, since Web Audio cannot release a media element once it is attached.',
      'An injection handshake stops a second content script from playing the audio twice. Live testing in Firefox found the two browser behaviours that made it necessary.',
      'Validated in a real Firefox 162: a scripted run opens the actual toolbar popup and measures every level at the audio output, from 1\u00d7 to the clipped 64\u00d7, through pause, seek, reload, navigation, closed tabs, an unloaded event page and every refusal. 44 of 46 checks pass: one failure is the limitation below, the other a test-page load error that also occurs without the extension.',
      '17 unit tests run the real content and background scripts against stubbed DOM, Web Audio and extension APIs in Node.',
    ],
    note: 'A Mozilla-signed 0.1.0 package exists for self-distribution, but the fixes found during validation are in 0.1.1, which is not signed yet. Not listed on addons.mozilla.org. Known limitation: a page that already sends its audio through its own Web Audio graph is heard twice. Major media sites are untested. No public repository yet.',
    tech: ['JavaScript', 'WebExtensions (MV3)', 'Web Audio API', 'Firefox', 'node:test'],
    links: [],
    media: { src: 'assets/media/gainforge-popup-states.png', w: 1920, h: 860, caption: 'The real popup in three states, rendered from the extension\u2019s own files in Firefox with the browser API stubbed. Labels added.' },
  },
  {
    id: 'traffic-light',
    title: 'Smart Traffic Light',
    category: 'Embedded Systems / IoT',
    period: 'ENTA',
    status: 'academic',
    statusNote: 'Final academic project',
    summary:
      'An intelligent traffic-light prototype exploring speed detection, embedded electronics, and automated traffic signalling.',
    details: [
      'Speed estimated from the transit time between two infrared sensors placed a known distance apart.',
      'LED signal logic and a buzzer driven by an Arduino.',
      'An AI Thinker ESP32-CAM was used as part of the prototype.',
    ],
    note: 'Final project at ENTA. Not every planned feature was fully integrated, and no source code or recordings are published.',
    tech: ['Arduino', 'Infrared sensors', 'LEDs', 'Buzzer', 'ESP32-CAM'],
    links: [],
  },
  {
    id: 'ironclad',
    title: 'Ironclad',
    category: 'DevSecOps / Infrastructure',
    period: '2026 —',
    status: 'development',
    statusNote: 'Phase 1, foundation',
    summary:
      'A personal infrastructure and DevSecOps laboratory built around one loop: deploy a hardened instance, detect an unauthorized change, isolate it, and replace it from a trusted image. The repository foundation exists; nothing is deployed yet.',
    details: [
      'Hash-pinned installer for shellcheck, gitleaks, uv and yamllint, with SHA-256 checks.',
      'Validation that fails closed: a missing tool is an error, never a silent pass.',
      'Six installer self-tests: corrupt archive, failed download, wrong checksum, planted binary, tampered and missing hashes.',
      'Secret scanning with gitleaks and a GitHub Actions validation workflow.',
      'KVM and libvirt feasibility inside WSL2 verified.',
    ],
    planned: [
      'Hardened images with Packer and Ansible',
      'Infrastructure as code with OpenTofu',
      'File integrity monitoring with Wazuh',
      'Automated remediation',
      'Monitoring with Prometheus, Loki and Grafana',
      'GitOps with k3s and Argo CD',
      'Pipeline scanning with Trivy and Checkov',
    ],
    tech: ['Bash', 'Make', 'gitleaks', 'shellcheck', 'GitHub Actions', 'WSL2'],
    links: [],
  },
  {
    id: 'helpdesk',
    title: 'Helpdesk System',
    category: 'Web Development / IT Support',
    period: 'Apr – Aug 2026',
    status: 'internship',
    statusNote: 'Lotaçor internship',
    summary:
      'A ticket-management web application developed in a professional IT environment, exploring helpdesk workflows and technical support organization.',
    details: [
      'Developed during the IT support internship at Lotaçor.',
      'Explores how support requests are received, prioritised, followed up and closed.',
    ],
    note: 'The code and interface remain with the employer. No repository, screenshots or internal details are published.',
    tech: ['Web development', 'Helpdesk workflows'],
    links: [],
  },
  {
    id: 'db-docs',
    title: 'Database Documentation',
    category: 'Database Administration',
    period: 'Apr – Aug 2026',
    status: 'internship',
    statusNote: 'Lotaçor internship',
    summary:
      'Technical database documentation and SQL Server-related work developed in a professional environment.',
    details: [
      'Work in Microsoft SQL Server through SQL Server Management Studio.',
      'Technical documentation of database structure so it can be understood and maintained by others.',
    ],
    note: 'Company data, schemas and documents stay private. The illustration is generic.',
    tech: ['Microsoft SQL Server', 'SSMS', 'SQL', 'Documentation'],
    links: [],
  },
]

// Technical interests: shown on the sphere and in the About track. Never presented as projects.
export const INTERESTS = [
  { id: 'linux', title: 'Linux', text: 'Exploring the freedom and control of open systems.', support: 'Learning through configuration, experimentation, and troubleshooting.' },
  { id: 'networking', title: 'Networking', text: 'Connecting devices, services, and infrastructure.', support: 'Understanding how systems communicate.' },
  { id: 'sysadmin', title: 'Systems Administration', text: 'Understanding the infrastructure beneath the interface.', support: 'Windows, Linux, services, permissions, and configuration.' },
  { id: 'databases', title: 'Databases', text: 'Turning information into structured and reliable systems.', support: 'SQL Server, SQLite, documentation, and data management.' },
  { id: 'automation', title: 'Infrastructure & Automation', text: 'Moving from manual configuration towards repeatable systems.', support: 'Exploring automation, infrastructure as code, and GitOps.' },
  { id: 'security', title: 'Cybersecurity', text: 'Understanding risk before it becomes a problem.', support: 'Learning secure practices, validation, and defensive thinking.' },
]
const I = Object.fromEntries(INTERESTS.map(i => [i.id, i]))

// About track, in order. Interest stops reuse the INTERESTS text instead of copying it.
export const STOPS = [
  { type: 'para', head: 'About', text: 'Curiosity is where everything starts.', support: 'Learning by exploring. Improving by building.' },
  { type: 'para', head: 'Software Development', text: 'Building practical tools that solve real problems.', support: 'Small ideas. Functional systems. Continuous improvement.' },
  ...['sysadmin', 'linux', 'networking', 'databases', 'automation', 'security'].map(id => ({ type: 'para', head: I[id].title, text: I[id].text, support: I[id].support })),
  { type: 'quote', head: 'Approach', text: 'Build carefully. Understand deeply. Improve continuously.', support: 'Progress matters more than appearances.' },
  { type: 'links', head: 'Contact' },
]

// Source: CV PDF (work/portfolio/public/cv/Raul-CV.pdf) and the brief.
export const EDUCATION = [
  {
    org: 'ENTA — Escola de Novas Tecnologias dos Açores',
    title: 'Técnico de Informática — Sistemas (Computer Systems Technician)',
    period: 'September 2023 – August 2026',
    level: 'EQF level 4',
    areas: ['Operating systems', 'Windows Server', 'Linux', 'Network configuration', 'Active Directory', 'Database fundamentals', 'Programming', 'IT systems administration', 'Troubleshooting'],
  },
]

export const EXPERIENCE = [
  {
    org: 'Pcbem Informática Lda',
    title: 'IT Support Technician Intern',
    kind: 'Estagiar T traineeship, 12 months',
    period: 'January 2027 – Present',
    points: [
      'On-site technical support, hardware diagnostics, custom PC assembly, and component troubleshooting.',
      'Operating system deployment (Windows 10/11), driver configuration, preventive maintenance, and thermal servicing.',
      'Customer technical assistance and peripheral/hardware product advising in a retail and workshop environment.',
    ],
  },
  {
    org: 'Lotaçor — Serviço de Lotas e Vendagem dos Açores',
    title: 'IT Support Technician Intern',
    kind: '600-hour internship',
    period: 'April 2026 – August 2026',
    points: [
      'On-site and remote end-user support, and resolution of day-to-day incidents.',
      'Diagnostics and corrective and preventive maintenance of IT equipment.',
      'SQL Server work in SQL Server Management Studio, including technical database documentation.',
      'Development of a help desk web application.',
      'Support with user access management and the documentation of technical workflows.',
    ],
  },
]

// Only certificates whose award can be shown go public. Set verified: true once the certificate is confirmed.
export const CERTIFICATIONS = [
  { title: 'Google Cybersecurity Certificate', verified: false },
]

// Skills grouped by area. Each item names where it was practised, so no two items imply the same depth.
// src: 'project' (used in a listed project), 'study' (ENTA), 'work' (Lotaçor internship), 'exploring' (learning now).
export const SKILL_SOURCES = {
  project: 'Used in projects',
  study: 'Education',
  work: 'Internship',
  exploring: 'Exploring',
}
export const SKILLS = [
  { area: 'Operating Systems & Systems Administration', items: [
    ['Windows 11', 'study'], ['Windows Server', 'study'], ['Active Directory Domain Services', 'study'], ['Organizational Units', 'study'],
    ['Permissions and group management', 'study'], ['DHCP', 'study'], ['FSRM', 'study'], ['Roaming profiles', 'study'], ['Disk quotas', 'study'],
    ['Linux administration', 'study'], ['Windows and Linux troubleshooting', 'work'] ] },
  { area: 'Networking', items: [
    ['Network fundamentals', 'study'], ['DHCP scopes and exclusions', 'study'], ['Network configuration', 'study'], ['Network troubleshooting', 'work'], ['Infrastructure fundamentals', 'study'] ] },
  { area: 'Programming & Development', items: [
    ['Go', 'project', 'Clip-Patch, ctx-slim'], ['Python', 'project', 'PennyPath'], ['Bash', 'project', 'Ironclad'], ['HTML', 'study'], ['CSS', 'project', 'This site'],
    ['JavaScript', 'project', 'This site, Gainforge'], ['SQLite', 'study'] ] },
  { area: 'Database Technologies', items: [
    ['Microsoft SQL Server', 'work'], ['SQL Server Management Studio', 'work'], ['SQLite', 'study'], ['Database documentation', 'work'] ] },
  { area: 'Infrastructure & Automation', items: [
    ['WSL2', 'project', 'Ironclad'], ['GitHub Actions', 'project', 'Clip-Patch, ctx-slim, Ironclad'], ['Docker', 'exploring'], ['OpenTofu', 'exploring', 'Ironclad, planned'],
    ['Ansible', 'exploring', 'Ironclad, planned'], ['GitOps', 'exploring'], ['Argo CD', 'exploring', 'Ironclad, planned'] ] },
  { area: 'Security', items: [
    ['Cybersecurity fundamentals', 'study'], ['Gitleaks', 'project', 'Ironclad'], ['Secret redaction', 'project', 'ctx-slim'], ['Trivy', 'exploring'], ['Security scanning', 'exploring'], ['DevSecOps concepts', 'exploring'] ] },
]

export const CONTACT = {
  headline: 'Have something worth building?',
  text: 'Always interested in interesting technologies, practical challenges, and opportunities to learn and contribute.',
}

// Contact destinations that exist. Each is hidden when its value is null.
export function contactLinks() {
  return [
    PROFILE.email && { label: 'Email', value: PROFILE.email, href: 'mailto:' + PROFILE.email },
    PROFILE.github && { label: 'GitHub', value: 'github.com/raul-alberto', href: PROFILE.github, external: true },
    PROFILE.linkedin && { label: 'LinkedIn', value: 'linkedin.com/in/raul-alberto-7095a4401', href: PROFILE.linkedin, external: true },
    { label: 'CV', value: 'View CV', href: '#cv' },
  ].filter(Boolean)
}

export const verifiedCerts = () => CERTIFICATIONS.filter(c => c.verified)
