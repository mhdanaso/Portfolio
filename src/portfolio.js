export const profile = {
  name: 'Muhammed Anas O',
  role: 'Full-stack developer · MCA student',
  github: 'https://github.com/mhdanaso',
  email: '',
  linkedin: 'https://www.linkedin.com/in/mhdanaso/',
  education: 'Master of Computer Applications (MCA)',
  college: 'St. Joseph’s College, Devagiri',
  university: 'University of Calicut',
}

const github = profile.github

export const projects = [
  {
    slug: 'fieldwork', title: 'Fieldwork', category: 'Full stack & Web3', year: '2026',
    tagline: 'Independent work, clear agreements.',
    description: 'A community workspace for finding projects, agreeing terms, delivering work and inspecting testnet settlement receipts.',
    context: 'A community-competition prototype exploring how independent collaborators can establish clear project terms and track an agreement through delivery and settlement.',
    approach: 'Next.js and React power the public website and workspace, while Supabase Auth and PostgreSQL handle live community data. The wallet interface uses viem and a Solidity escrow contract on Base Sepolia. The repository documents owner-run payout and reviewer-resolved refund tests using test tokens.',
    features: ['Searchable project briefs and community profiles', 'Fixed-term agreement, delivery and escrow workflow', 'Public receipts for the documented testnet payout and refund'],
    architecture: ['Next.js workspace', 'viem wallet client', 'Base Sepolia escrow', 'Public receipts'],
    stack: ['Next.js', 'React', 'TypeScript', 'Supabase', 'PostgreSQL', 'Solidity', 'viem'],
    screenshot: 'fieldwork-preview.jpg', fullScreenshot: 'fieldwork-ui.png', tone: 'green',
    repo: github + '/fieldwork-platform', demo: 'https://fieldwork-platform.vercel.app',
  },
  {
    slug: 'proofpatch', title: 'ProofPatch', category: 'AI & DevOps', year: '2026',
    tagline: 'Bring clarity to incidents.',
    description: 'An evidence-first incident response workspace, built around traceable decisions and verified fixes.',
    context: 'A hackathon project exploring how operational evidence and human review can be brought into one incident response workflow.',
    approach: 'A FastAPI backend collects and organizes incident evidence, records analysis and review, and persists the incident timeline in SQLite. The frontend guides a reviewer from the first report to verification.',
    features: ['Incident intake and monitoring alerts', 'Evidence collection and supported analysis', 'Human approval and verification history'],
    architecture: ['Incident & alerts', 'FastAPI analysis', 'SQLite timeline', 'Reviewer dashboard'],
    stack: ['Python', 'FastAPI', 'SQLite', 'JavaScript'], screenshot: 'proofpatch-ui.webp', tone: 'teal',
    repo: github + '/ProofPatch', demo: 'https://patchproof-pi.vercel.app',
  },
  {
    slug: 'hirepilot', title: 'HirePilot', category: 'AI & full stack', year: '2026',
    tagline: 'Interview preparation, reimagined.',
    description: 'A role-specific mock interview platform with a Flutter candidate experience and a Django recruiter workspace.',
    context: 'Explores how candidates can practice for a particular job opening and how a recruiter can organize interview review and follow-up.',
    approach: 'The Django server coordinates job openings, questions, text response evaluation and recruiter review. A Flutter mobile client supports the candidate experience. Computer vision is explored as a prototype.',
    features: ['Role-specific mock interview questions', 'Mobile candidate workflow', 'Recruiter review and scheduling dashboard'],
    architecture: ['Flutter candidate app', 'Django API', 'Text analysis', 'Recruiter dashboard'],
    stack: ['Python', 'Django', 'Flutter', 'OpenCV'], screenshot: 'hirepilot-ui.webp', tone: 'violet',
    repo: github + '/HirePilot',
  },
  {
    slug: 'subverse', title: 'Subverse', category: 'Full-stack SaaS', year: '2026',
    tagline: 'A clearer view of recurring revenue.',
    description: 'Subscription management for customers, plans, invoices, payment records and revenue analytics.',
    context: 'A subscription-management MVP designed to bring common billing records together in a shared workspace.',
    approach: 'The React interface communicates with a protected FastAPI backend and Supabase authentication and PostgreSQL. Billing records and dashboard summaries expose the overall picture of subscriptions and invoices.',
    features: ['Customer, plan and subscription management', 'Invoices and manual payment tracking', 'Monthly recurring revenue overview'],
    architecture: ['React workspace', 'FastAPI', 'Supabase Auth', 'PostgreSQL'],
    stack: ['React', 'FastAPI', 'Supabase', 'PostgreSQL'], screenshot: 'subverse-ui.webp', tone: 'blue',
    repo: github + '/Subverse',
  },
  {
    slug: 'contactflow', title: 'ContactFlow', category: 'Full-stack CRM', year: '2026',
    tagline: 'Organize the relationships that matter.',
    description: 'A customer contact book with dedicated user and administrator tools.',
    context: 'A MERN application exploring practical contact-management workflows and role-based administration.',
    approach: 'The React client connects to a Node and Express service, with MongoDB for contact and account data. Dedicated role views help users and administrators access their functions.',
    features: ['Contact management', 'User and administrator views', 'Responsive React interface'],
    architecture: ['React client', 'Express API', 'MongoDB', 'Admin tools'],
    stack: ['React', 'Node.js', 'Express', 'MongoDB'], screenshot: 'contactflow-ui.webp', tone: 'green',
    repo: github + '/ContactFlow',
  },
  {
    slug: 'rivera-coffee', title: 'Rivera Coffee', category: 'Full-stack website', year: '2026',
    tagline: 'A small digital café experience.',
    description: 'A café website with a React frontend and a FastAPI contact form backed by SQLite.',
    context: 'A project combining a branded web experience with a functional contact-message workflow.',
    approach: 'React and Vite handle the customer-facing website. FastAPI accepts form messages and records them in a SQLite database.',
    features: ['Responsive café presentation', 'Contact submission flow', 'Persistent message storage'],
    architecture: ['React website', 'Contact form', 'FastAPI', 'SQLite'],
    stack: ['React', 'Vite', 'FastAPI', 'SQLite'], tone: 'coffee',
    repo: github + '/cafe-project',
  },
  {
    slug: 'envi-9', title: 'ENVI 9', category: 'Interactive web', year: '2026',
    tagline: 'Technology, community and experiences.',
    description: 'An interactive site for the annual computer science techfest at St. Joseph’s College, Devagiri.',
    context: 'A collaborative web project for a college technology festival, presenting its events and experiences to participants.',
    approach: 'The TypeScript and React site presents event information through responsive layouts and animated experiences.',
    features: ['Event information', 'Responsive event website', 'Animated experiences'],
    architecture: ['Event data', 'React interface', 'Motion & visuals', 'Participants'],
    stack: ['TypeScript', 'React', 'Tailwind CSS'], screenshot: 'envi-ui.webp', tone: 'violet',
    repo: 'https://github.com/MrNihalT/envi-9',
  },
]

export const featuredProjects = projects.slice(0, 4)
export const projectIndex = [
  ...projects.slice(featuredProjects.length),
  { title: 'Portfolio', category: 'React · Vite', description: 'Source code for my interactive developer portfolio and its design modes.', repo: github + '/Portfolio' },
  { title: 'Network Intrusion Detection', category: 'Python · Streamlit', description: 'Machine learning classification of network traffic using NSL-KDD.', repo: github + '/network-intrusion-detection' },
  { title: 'World Cup 2026', category: 'JavaScript', description: 'Schedules, standings, venues and live results.', repo: github + '/worldcup-project-2026', demo: 'https://worldcup-project-2026.vercel.app' },
  { title: 'ScoreRelay', category: 'JavaScript', repo: github + '/ScoreRelay' },
  { title: 'Student Manager Sample', category: 'Python', repo: github + '/student-manager-sample' },
  { title: 'Firekart', category: 'Python', repo: github + '/firekart' },
]

export const skillGroups = [
  { id: 'frontend', title: 'Frontend', stack: ['React', 'Next.js', 'TypeScript', 'JavaScript', 'Flutter'], text: 'Building responsive interfaces and bringing data to life through thoughtful interaction.', examples: ['Fieldwork', 'Subverse', 'HirePilot', 'ENVI 9'] },
  { id: 'backend', title: 'Backend', stack: ['Python', 'FastAPI', 'Django', 'Node.js', 'Express'], text: 'Connecting products to reliable APIs, business logic and persistent state.', examples: ['ProofPatch', 'HirePilot', 'Rivera Coffee'] },
  { id: 'data', title: 'Data', stack: ['PostgreSQL', 'Supabase', 'MongoDB', 'SQLite'], text: 'Modeling, querying and protecting the information an application depends on.', examples: ['Fieldwork', 'Subverse', 'ContactFlow', 'ProofPatch'] },
  { id: 'ai', title: 'AI & ML', stack: ['scikit-learn', 'TensorFlow', 'OpenCV', 'Python'], text: 'Experimenting with classification, natural language and computer vision workflows.', examples: ['Network Intrusion Detection', 'HirePilot'] },
  { id: 'web3', title: 'Web3', stack: ['Solidity', 'viem', 'Base Sepolia', 'Hardhat'], text: 'Building wallet-aware interfaces and testing smart-contract agreement and settlement flows.', examples: ['Fieldwork'] },
]

// Latest public repository update dates from the GitHub profile snapshot.
export const repositoryUpdates = [
  { title: 'Portfolio', date: '2026-12-28', repo: github + '/Portfolio' },
  { title: 'Fieldwork', date: '2026-12-28', repo: github + '/fieldwork-platform' },
  { title: 'HirePilot', date: '2026-12-21', repo: github + '/HirePilot' },
  { title: 'Subverse', date: '2026-10-31', repo: github + '/Subverse' },
  { title: 'Rivera Coffee', date: '2026-10-26', repo: github + '/cafe-project' },
  { title: 'ProofPatch', date: '2026-10-24', repo: github + '/ProofPatch' },
]

export const journeyEntries = [
  { period: 'Current', title: profile.education, detail: profile.college + ' · ' + profile.university },
  { period: '2026', title: 'Full-stack, AI and Web3 projects', detail: 'Fieldwork, ProofPatch, HirePilot, Subverse and machine learning experiments.' },
  { period: '2026', title: 'Collaborative web development', detail: 'ENVI 9 techfest website and other web application projects.' },
]

