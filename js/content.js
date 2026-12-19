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
// pt:   the owner's CV, an unchanged copy of Raul-PT-CV.pdf (address reduced to São Miguel, Azores, Portugal).
// ca:   not written yet. When the real resume exists, save it as cv/Raul-Resume-Canada.pdf and set `file` to that path.
// both: only offered when pt, ca and this ZIP all have a file. Build it with `python scripts/build-cv-zip.py`, then set `file`.
export const CV_DOWNLOADS = [
  { id: 'pt', label: 'Portugal — CV', format: 'PDF', file: 'cv/Raul-Alberto-CV-Portugal.pdf', saveAs: 'Raul-Alberto-CV-Portugal.pdf' },
  { id: 'ca', label: 'Canada — Resume', format: 'PDF', file: null, saveAs: 'Raul-Resume-Canada.pdf' },
  { id: 'both', label: 'Download Both', format: 'ZIP', file: null, saveAs: 'Raul-Alberto-CV-Portugal-Canada.zip' },
]

export const STATUS = {
  prerelease: { label: 'Pre-release', tone: 'violet' },
  public: { label: 'Public', tone: 'violet' },
  academic: { label: 'Academic', tone: 'mute' },
  internship: { label: 'Internship', tone: 'mute' },
  development: { label: 'In development', tone: 'red' },
  validation: { label: 'In validation', tone: 'red' },
}

// Order follows the brief. `media` lists real artefacts only; projects without one use their illustration,
// which is always labelled as an illustration, never as a screenshot.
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
    id: 'pennypath',
    title: 'PennyPath',
    category: 'Personal Finance / Spreadsheet Automation',
    period: '2026',
    status: 'validation',
    statusNote: 'Under validation and review',
    summary:
      'A structured personal finance workbook built around savings goals, transaction tracking, financial visibility, and spreadsheet automation, generated by Python and verified in Excel.',
    details: [
      'Python and openpyxl generate a single .xlsx workbook: Dashboard, Savings Goals, Transactions, Settings and a hidden Calc sheet.',
      'Formula-driven totals and goal cards that read names and status live from the goals table.',
      'Data-validation rules with enabled error alerts, tested by typing into Excel.',
      'An independent arithmetic model and verification scripts that open the workbook read-only and inspect an exported PDF.',
      'Demonstration data only: every figure in the workbook is fictional.',
    ],
    note: 'Still being validated. Not a released product.',
    tech: ['Python', 'openpyxl', 'Microsoft Excel', 'Spreadsheet automation'],
    links: [],
    media: { src: 'assets/media/pennypath-dashboard.png', w: 1159, h: 1159, caption: 'Dashboard exported from Excel. All figures are fictional demonstration data.' },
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
    ['JavaScript', 'project', 'This site'], ['SQLite', 'study'] ] },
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
