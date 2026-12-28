import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { AnimatePresence, motion, MotionConfig, useReducedMotion, useScroll, useSpring, useTransform } from 'framer-motion'
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUpRight, Code2, Download, Github, Grid2X2, Layers3, Linkedin, Mail, PanelsTopLeft, Sparkles } from 'lucide-react'
import '@fontsource-variable/manrope'
import '@fontsource/instrument-serif/latin-400-italic.css'
import { profile, projects, featuredProjects, projectIndex, skillGroups } from './portfolio'
import { GalleryHero, GalleryShowcase } from './Gallery'
import DeveloperTerminal from './DeveloperTerminal'
import './design.css'
import './refinements.css'

const base = import.meta.env.BASE_URL
const artwork = name => base + 'art/' + name
const resume = base + 'muhammed-anas-resume.pdf'
const navItems = [['work','Work'], ['about','About'], ['contact','Contact']]
const ease = [0.22, 1, 0.36, 1]
const appearances = [
  { id: 'gallery', label: 'Gallery', icon: Grid2X2 },
  { id: 'studio', label: 'Studio', icon: PanelsTopLeft },
  { id: 'developer', label: 'Dev', icon: Code2 },
]

function initialAppearance() {
  try {
    const saved = localStorage.getItem('portfolio-appearance')
    return appearances.some(item => item.id === saved) ? saved : 'gallery'
  } catch { return 'gallery' }
}

function External({ href, children, ...props }) {
  return <a href={href} target="_blank" rel="noreferrer" {...props}>{children}</a>
}

function useRoute() {
  const [hash, setHash] = useState(window.location.hash)
  useEffect(() => {
    const change = () => setHash(window.location.hash)
    window.addEventListener('hashchange', change)
    return () => window.removeEventListener('hashchange', change)
  }, [])
  const slug = hash.startsWith('#project/') ? hash.slice(9) : null
  return { hash, project: projects.find(project => project.slug === slug) || null }
}

function Header({ project, appearance, setAppearance }) {
  const [section, setSection] = useState('')
  const { scrollYProgress } = useScroll()
  useEffect(() => {
    if (project) { setSection('work'); return }
    let frame
    function update() {
      const active = [...navItems].reverse().find(([id]) => document.getElementById(id)?.getBoundingClientRect().top <= innerHeight * 0.42)
      setSection(window.scrollY + innerHeight >= document.documentElement.scrollHeight - 3 ? 'contact' : active?.[0] || '')
    }
    function schedule() { cancelAnimationFrame(frame); frame = requestAnimationFrame(update) }
    update()
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', schedule)
    return () => { cancelAnimationFrame(frame); window.removeEventListener('scroll', schedule); window.removeEventListener('resize', schedule) }
  }, [project])
  return <header className="site-header">
    <div className="layout header-inner">
      <a className="wordmark" href="#top" aria-label="Muhammed Anas O, home"><span className="mark">{appearance === 'developer' ? <Code2 size={21}/> : <>a<span>.</span></>}</span><span className="wordmark-label">{appearance === 'developer' ? 'anas.dev' : 'Muhammed Anas O'}</span></a>
      <nav className="glass nav-dock" aria-label="Main navigation">
        {navItems.map(([id,label]) => <a key={id} href={'#' + id} aria-current={section === id ? 'location' : undefined}><span>{appearance === 'developer' ? '/' + id : label}</span></a>)}
      </nav>
      <div className="appearance-switch" role="group" aria-label="Portfolio design style">
        {appearances.map(({ id, label, icon: Icon }) => <button key={id} type="button" onClick={() => setAppearance(id)} aria-pressed={appearance === id} aria-label={`${label} design`} title={`${label} design`}><Icon size={15}/><span>{label}</span></button>)}
      </div>
    </div>
    {appearance === 'gallery' && <motion.div className="gallery-reading-progress" style={{ scaleX: scrollYProgress }} aria-hidden="true"/>}
  </header>
}

function StudioHero() {
  const hero = useRef(null)
  const reduce = useReducedMotion()
  const { scrollYProgress } = useScroll({ target: hero, offset: ['start start','end start'] })
  const smooth = useSpring(scrollYProgress, { stiffness: 100, damping: 28 })
  const drift = useTransform(smooth, [0,1], [0, 38])
  return <section className="hero" id="top" ref={hero} aria-labelledby="hero-title">
    <div className="layout hero-inner">
      <motion.div className="hero-copy" initial={reduce ? false : { opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .8, ease }}>
        <p className="hero-role"><span className="status-dot"/> Full-stack developer & MCA student</p>
        <h1 id="hero-title">Muhammed<br/>Anas O<span className="accent-period">.</span></h1>
        <p className="hero-statement">Engineering with<br className="desktop-break"/> <em>a creative instinct.</em></p>
        <p className="hero-description">I build thoughtful software, explore machine learning and bring ambitious ideas to life on the web.</p>
        <div className="hero-actions">
          <a className="button primary" href="#work">Explore my work <ArrowDown size={17}/></a>
          <a className="button text-button" href={resume} download="Muhammed-Anas-O-Resume.pdf">Résumé <Download size={16}/></a>
        </div>
        <div className="hero-social"><External href={profile.github} aria-label="GitHub"><Github size={19}/></External><External href={profile.linkedin} aria-label="LinkedIn"><Linkedin size={19}/></External><a href="#about">More about me <ArrowUpRight size={15}/></a></div>
      </motion.div>
      <motion.div className="hero-visual" style={reduce ? undefined : { y: drift }} initial={reduce ? false : { opacity: 0, scale: .97 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: .85, ease }}>
        <div className="portrait-card">
          <div className="portrait-top"><span>ANAS O.</span><span>Kerala, India</span></div>
          <div className="portrait-frame"><img src={artwork('portrait-anas.jpg')} alt="Muhammed Anas O" width="1254" height="1254" fetchPriority="high" /></div>
          <div className="portrait-bottom"><span><strong>MCA student</strong><small>St. Joseph’s College, Devagiri</small></span><a className="portrait-arrow" href="#about" aria-label="About Muhammed Anas O"><ArrowUpRight size={23}/></a></div>
        </div>
      </motion.div>
    </div>
    <div className="layout hero-footer"><span>Software engineering <span>·</span> AI <span>·</span> Creative development</span><a href="#work">Selected projects <ArrowDown size={16}/></a></div>
  </section>
}

function DeveloperHero() {
  return <section className="dev-hero" id="top" aria-labelledby="hero-title">
    <div className="layout">
      <div className="dev-identity">
        <div className="dev-profile">
          <img src={artwork('portrait-anas.jpg')} alt="Muhammed Anas O" width="96" height="96"/>
          <div><p className="dev-path"><span>~/</span> portfolio <span>/</span> README.md</p><h1 id="hero-title">Muhammed Anas O<span>.</span></h1><p>Full-stack developer · MCA student</p></div>
        </div>
        <div className="dev-identity-links"><External href={profile.github} className="button light-button"><Github size={17}/> GitHub</External><a href={resume} className="button light-button" download="Muhammed-Anas-O-Resume.pdf"><Download size={17}/> Résumé</a></div>
      </div>
      <DeveloperTerminal/>
      <div className="dev-hero-bottom"><span>Software engineering · AI · Web development</span><a href="#work">Browse projects <ArrowDown size={16}/></a></div>
    </div>
  </section>
}

function SectionHeading({ id, title, eyebrow, children }) {
  const reduce = useReducedMotion()
  return <motion.div className="section-heading" initial={reduce ? false : { y: 18, opacity: .65 }} whileInView={{ y: 0, opacity: 1 }} viewport={{ once: true, amount: .25 }} transition={{ duration: .65, ease }}>
    <div>{eyebrow && <p className="kicker">{eyebrow}</p>}<h2 id={id}>{title}</h2></div>{children && <div className="section-heading-side">{children}</div>}
  </motion.div>
}

function Architecture({ project, compact = false }) {
  return <div className={'architecture' + (compact ? ' compact' : '')} aria-label={'Simplified architecture for ' + project.title}>
    {!compact && <p className="architecture-caption"><Layers3 size={17} /> System overview</p>}
    <div className="architecture-flow">{project.architecture.map((item, index) => <div className="architecture-step" key={item}>
      <span className="architecture-node">{item}</span>{index < project.architecture.length - 1 && <ArrowRight className="flow-arrow" size={16} aria-hidden="true" />}
    </div>)}</div>
  </div>
}

function ProjectVisual({ project, detail = false, parallax }) {
  const [failed, setFailed] = useState(false)
  const [imageFailed, setImageFailed] = useState(false)
  return <div className={'project-visual tone-' + project.tone + (detail ? ' detail-visual' : '')}>
    {project.screenshot && !failed ? <motion.div className="product-window" style={parallax ? { y: parallax } : undefined}>
      <div className="window-chrome"><span>{project.title}</span><span className="window-dots" aria-hidden="true"><i/><i/><i/></span></div>
      <img src={artwork(project.screenshot)} alt={project.title + ' project interface'} width="1440" height="900" loading={detail ? 'eager' : 'lazy'} onError={() => setFailed(true)} />
    </motion.div> : project.image && !imageFailed ? <img className="cover-art" src={artwork(project.image)} alt="" width="1536" height="1024" loading="lazy" onError={() => setImageFailed(true)} /> :
      <div className="diagram-cover"><span className="diagram-mark"><Layers3 size={42} /></span><h3>{project.title}</h3><Architecture project={project} compact /></div>}
  </div>
}

function ProjectCard({ project, lead }) {
  const ref = useRef(null)
  const reduce = useReducedMotion()
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end','end start'] })
  const y = useTransform(scrollYProgress, [0, 1], [-14, 14])
  return <article className={'project-card' + (lead ? ' lead-project' : '')} ref={ref}>
    <a className="project-card-link" href={'#project/' + project.slug} aria-label={'View ' + project.title + ' case study'}>
      <div className="project-visual-wrap"><ProjectVisual project={project} parallax={reduce ? undefined : y}/><span className="glass project-arrow"><ArrowUpRight size={21} /></span></div>
      <div className="project-meta"><p className="project-category">{project.category} · {project.year}</p><h3>{project.title}</h3><p className="project-tagline">{project.tagline}</p><p>{project.description}</p><ul className="project-tech">{project.stack.slice(0, 3).map(tool => <li key={tool}>{tool}</li>)}</ul><span className="project-more">View case study <ArrowRight size={16} /></span></div>
    </a>
  </article>
}

function Work({ appearance }) {
  const [filter, setFilter] = useState('all')
  const filtered = filter === 'all' ? projectIndex : projectIndex.filter(project => (filter === 'case') === Boolean(project.slug))
  return <section id="work" className="work-section" aria-labelledby="work-title">
    <div className="layout">
      <SectionHeading id="work-title" title={appearance === 'developer' ? <>~/projects<span className="accent-period">/</span></> : <>Selected work<span className="accent-period">.</span></>} eyebrow={appearance === 'gallery' ? undefined : 'Projects'}><p>{appearance === 'gallery' ? 'Real projects. From concept to implementation.' : 'From the first line of code to the final experience. A selection of things I’ve built.'}</p></SectionHeading>
      {appearance === 'gallery' ? <GalleryShowcase/> : <div className="project-grid">{featuredProjects.map((project, index) => <ProjectCard key={project.slug} project={project} lead={index === 0} />)}</div>}
      <div className="archive" id="archive">
        <div className="archive-header"><h3>Beyond the spotlight</h3><div className="filter-control" role="group" aria-label="Filter additional projects">{[['all','All work'],['case','Case studies'],['source','Repositories']].map(([value,label]) => <button key={value} onClick={() => setFilter(value)} aria-pressed={filter === value}>{label}</button>)}</div></div>
        <div className="archive-list">{filtered.map(project => <a className="archive-row" key={project.title} href={project.slug ? '#project/' + project.slug : project.repo} target={project.slug ? undefined : '_blank'} rel={project.slug ? undefined : 'noreferrer'}>
          <div><h4>{project.title}</h4>{project.description && <p>{project.description}</p>}</div><span>{project.category}</span><ArrowUpRight size={19} /></a>)}</div>
        <External href={profile.github + '?tab=repositories'} className="archive-link">All repositories on GitHub <ArrowUpRight size={17} /></External>
      </div>
    </div>
  </section>
}

function About() {
  const [selected, setSelected] = useState(skillGroups[0].id)
  const group = skillGroups.find(item => item.id === selected)
  return <section id="about" className="about-section" aria-labelledby="about-title">
      <div className="layout about-grid">
        <div className="about-intro"><p className="kicker">Behind the work</p><h2 id="about-title">Always<br/><em>learning.</em></h2><p>I’m Anas, a full-stack developer and MCA student. I’m drawn to software that solves real problems, and I love exploring the space between backend engineering, user interfaces and machine learning.</p><a className="button light-button" href={resume} download="Muhammed-Anas-O-Resume.pdf">Download résumé <Download size={17} /></a></div>
      <div className="journey"><h3>My journey</h3><ol>
        <li><span className="timeline-dot" /><div><p className="timeline-time">Currently</p><h4>{profile.education}</h4><p>{profile.college} · {profile.university}</p></div></li>
        <li><span className="timeline-dot" /><div><p className="timeline-time">2026</p><h4>Full-stack and AI projects</h4><p>ProofPatch, HirePilot, Subverse and machine learning experiments.</p></div></li>
        <li><span className="timeline-dot" /><div><p className="timeline-time">2026</p><h4>Collaborative web development</h4><p>ENVI 9 techfest website and other web application projects.</p></div></li>
      </ol></div>
      <div className="skill-explorer">
        <div className="skill-intro"><p className="kicker">Capabilities</p><h3>How I build.</h3><p>Explore the tools I use across a product’s layers.</p></div>
        <div className="skill-tabs" role="group" aria-label="Technical capabilities">{skillGroups.map(item => <button key={item.id} aria-pressed={selected === item.id} onClick={() => setSelected(item.id)}>{item.title}<ArrowUpRight size={15} /></button>)}</div>
        <AnimatePresence mode="wait"><motion.div className="skill-detail" key={group.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: .18 }}>
          <h4>{group.title}</h4><p>{group.text}</p><ul className="tags">{group.stack.map(tool => <li key={tool}>{tool}</li>)}</ul><p className="used-in"><strong>Used in</strong> {group.examples.join(' · ')}</p>
        </motion.div></AnimatePresence>
      </div>
    </div>
  </section>
}

function Contact() {
  return <footer id="contact" className="contact-section" aria-labelledby="contact-title">
    <div className="layout contact-inner">
      <div className="contact-main"><p className="kicker"><span className="status-dot" /> Let’s connect</p><h2 id="contact-title">Let’s build<br/><em>something.</em></h2><p>Open to conversations about software engineering, projects and opportunities.</p>
        <div className="contact-actions">{profile.email && <a href={'mailto:' + profile.email} className="button primary"><Mail size={17} /> Email me <ArrowUpRight size={17} /></a>}
          {profile.linkedin && <External href={profile.linkedin} className="button primary"><Linkedin size={18} /> LinkedIn <ArrowUpRight size={16} /></External>}
          <External href={profile.github} className="button glass secondary"><Github size={18} /> GitHub <ArrowUpRight size={16}/></External>
        </div>
      </div>
      <div className="contact-bottom"><span>© {new Date().getFullYear()} {profile.name}</span><a href={resume} download="Muhammed-Anas-O-Resume.pdf">Résumé <Download size={15}/></a><a href="#top">Back to top <ArrowUpRight size={15}/></a></div>
    </div>
  </footer>
}

function CaseStudy({ project }) {
  const next = projects[(projects.indexOf(project) + 1) % projects.length]
  return <motion.main key={project.slug} className="case-page" id="main" tabIndex={-1} initial={{ opacity: .35, y: 22 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .55, ease }}>
    <div className="layout case-layout">
      <a className="case-back" href="#work"><ArrowLeft size={17}/> All work</a>
      <div className="case-heading"><div><p className="kicker">{project.category} · {project.year}</p><h1>{project.title}<span className="accent-period">.</span></h1><p className="case-tagline">{project.tagline}</p></div><div className="case-links"><External className="button light-button" href={project.repo}><Github size={18} /> View source <ArrowUpRight size={16}/></External>{project.demo && <External className="button primary" href={project.demo}>Live project <ArrowUpRight size={16} /></External>}</div></div>
      <motion.div initial={{ scale: .975 }} animate={{ scale: 1 }} transition={{ duration: .7, ease }}><ProjectVisual project={project} detail /></motion.div>
      <div className="case-body"><div className="case-summary"><p className="kicker">The project</p><h2>{project.description}</h2><ul className="tags">{project.stack.map(tool => <li key={tool}>{tool}</li>)}</ul></div><div className="case-story"><h3>Context</h3><p>{project.context}</p><h3>Approach</h3><p>{project.approach}</p></div></div>
      <Architecture project={project} />
      <section className="case-features"><h2>What it includes.</h2><ul>{project.features.map(feature => <li key={feature}><span><Sparkles size={21}/></span>{feature}</li>)}</ul></section>
      <a className="next-project" href={'#project/' + next.slug}><div><p className="kicker">Next project</p><h2>{next.title}</h2></div><ArrowRight size={40}/></a>
    </div>
  </motion.main>
}

function App() {
  const { hash, project } = useRoute()
  const [appearance, setAppearance] = useState(initialAppearance)
  const lastProject = useRef(null)
  const appearanceAnchor = useRef(null)

  function changeAppearance(next) {
    if (next === appearance) return
    if (!project) {
      const active = [...navItems].reverse().find(([id]) => document.getElementById(id)?.getBoundingClientRect().top < 135)
      appearanceAnchor.current = active?.[0] || 'top'
    }
    setAppearance(next)
  }

  useLayoutEffect(() => {
    document.documentElement.dataset.appearance = appearance
    try { localStorage.setItem('portfolio-appearance', appearance) } catch { /* storage may be unavailable */ }
    const anchor = appearanceAnchor.current
    appearanceAnchor.current = null
    if (anchor === 'top') window.scrollTo({ top: 0, behavior: 'instant' })
    else if (anchor) document.getElementById(anchor)?.scrollIntoView({ behavior: 'instant' })
  }, [appearance])
  useLayoutEffect(() => {
    const previous = lastProject.current
    lastProject.current = project
    document.title = project ? project.title + ' — Muhammed Anas O' : 'Muhammed Anas O — Developer Portfolio'
    if (project) {
      window.scrollTo({ top: 0, behavior: 'instant' })
      document.getElementById('main')?.focus({ preventScroll: true })
    } else if (previous || hash) {
      requestAnimationFrame(() => document.getElementById(hash.slice(1))?.scrollIntoView({ behavior: previous ? 'instant' : 'smooth' }))
    }
  }, [project, hash])
  return <MotionConfig reducedMotion="user">
    <a className="skip-link" href="#main">Skip to content</a>
    <Header project={project} appearance={appearance} setAppearance={changeAppearance}/>
    {project ? <CaseStudy project={project} key={project.slug}/> : <main id="main" tabIndex={-1}>{appearance === 'gallery' ? <GalleryHero/> : appearance === 'studio' ? <StudioHero/> : <DeveloperHero/>}<Work appearance={appearance}/><About/></main>}
    <Contact/>
  </MotionConfig>
}

createRoot(document.getElementById('root')).render(<App/>)

