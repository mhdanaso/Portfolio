export const profile = {
  name: 'Muhammed Anas O',
  github: 'https://github.com/mhdanaso',
}

export const featuredProjects = [
  {
    title: 'ProofPatch',
    category: 'AI & DevOps',
    description: 'An incident-response workspace that brings evidence, verification, and human review into one timeline.',
    detail: 'Built during a hackathon, ProofPatch collects context from reported incidents and monitoring alerts. Its dashboard keeps the analysis, approval, and verification history together so reviewers can see what supports a decision.',
    stack: ['Python', 'FastAPI', 'SQLite'],
    image: 'proofpatch.webp',
    color: '#171334',
    repo: `${profile.github}/ProofPatch`,
    demo: 'https://patchproof-pi.vercel.app',
  },
  {
    title: 'ContactFlow',
    category: 'Full-stack CRM',
    description: 'A customer contact book with dedicated tools for users and administrators.',
    detail: 'ContactFlow brings contact management and administration into a single MERN application. Its separation of user and admin functions gives each role a dedicated place to manage its work.',
    stack: ['React', 'Node.js', 'Express', 'MongoDB'],
    image: 'contactflow.webp',
    color: '#b1c8b6',
    repo: `${profile.github}/ContactFlow`,
  },
  {
    title: 'Rivera Coffee',
    category: 'Full-stack website',
    description: 'A café website with a React frontend and a FastAPI contact form backed by SQLite.',
    detail: 'Rivera Coffee pairs a React and Vite site with a small FastAPI backend. The contact form sends messages to the API, which stores submissions in SQLite.',
    stack: ['React', 'Vite', 'FastAPI', 'SQLite'],
    image: 'cafe.webp',
    color: '#724632',
    repo: `${profile.github}/cafe-project`,
  },
]

export const projectIndex = [
  { title: 'HirePilot', category: 'Django · Flutter', description: 'Role-specific mock interviews and a recruiter review dashboard.', repo: `${profile.github}/HirePilot` },
  { title: 'Subverse', category: 'React · FastAPI · Supabase', description: 'Subscription management for plans, invoices, and billing records.', repo: `${profile.github}/Subverse` },
  { title: 'ENVI 9', category: 'TypeScript · React', description: 'An interactive website for the annual computer science techfest at St. Joseph’s College, Devagiri.', repo: 'https://github.com/MrNihalT/envi-9' },
  { title: 'Network Intrusion Detection', category: 'Python · Streamlit', description: 'A machine learning project that classifies network traffic using NSL-KDD.', repo: `${profile.github}/network-intrusion-detection` },
  { title: 'World Cup 2026', category: 'JavaScript', description: 'Match schedules, standings, venues, and live results.', repo: `${profile.github}/worldcup-project-2026` },
  { title: 'ScoreRelay', category: 'JavaScript', repo: `${profile.github}/ScoreRelay` },
  { title: 'Student Manager Sample', category: 'Python', repo: `${profile.github}/student-manager-sample` },
  { title: 'Firekart', category: 'Python', repo: `${profile.github}/firekart` },
]
