import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { AnimatePresence, motion, MotionConfig, useReducedMotion } from 'framer-motion'
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUpRight, Check, Code2, Download, Github, Grid2X2, Layers3, Linkedin, Mail, Moon, Sun, Workflow } from 'lucide-react'
import '@fontsource-variable/manrope'
import { profile, projects, projectIndex, skillGroups } from './portfolio'
import { GalleryHero, GalleryShowcase } from './Gallery'
import { BlueprintHero, BlueprintWork, BlueprintNotes, BlueprintLegend, BlueprintHistory, BlueprintContact, BlueprintCaseStudy } from './Blueprint'
import DeveloperTerminal from './DeveloperTerminal'
import { DeveloperWork, DeveloperProfile, DeveloperStack, DeveloperContact, DeveloperCaseStudy } from './DeveloperExperience'
import { ProjectEvidence } from './ProjectEvidence'
import './design.css'
import './refinements.css'
import './modes.css'
import './experiences.css'

const base = import.meta.env.BASE_URL
const artwork = name => base + 'art/' + name
const resume = base + 'muhammed-anas-resume.pdf'
const galleryNav = [['work','Work'], ['about','About'], ['contact','Contact']]
const planNav = [['work','Map'], ['about','Notes'], ['skills','Legend'], ['journey','History'], ['contact','Contact']]
const devNav = [['work','/projects'], ['about','/profile'], ['skills','/stack'], ['contact','/contact']]
const navigationFor = appearance => appearance === 'blueprint' ? planNav : appearance === 'developer' ? devNav : galleryNav
const ease = [0.22, 1, 0.36, 1]
const appearances = [
  { id: 'gallery', label: 'Gallery', name: 'Gallery', icon: Grid2X2 },
  { id: 'blueprint', label: 'Plan', name: 'Blueprint', icon: Workflow },
  { id: 'developer', label: 'Dev', name: 'Dev', icon: Code2 },
]

function initialAppearance() {
  try {
    const saved = localStorage.getItem('portfolio-appearance')
    if (saved === 'studio') return 'blueprint'
    return appearances.some(item => item.id === saved) ? saved : 'gallery'
  } catch { return 'gallery' }
}

function initialGalleryTheme() {
  try {
    return localStorage.getItem('portfolio-gallery-theme') === 'dark' ? 'dark' : 'light'
  } catch { return 'light' }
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

function Header({ project, appearance, setAppearance, galleryTheme, setGalleryTheme }) {
  const [section, setSection] = useState('')
  const navItems = navigationFor(appearance)
  useEffect(() => {
    if (project) { setSection('work'); return }
    let observer
    let contactObserver
    let contactVisible = false
    const intersecting = new Set()
    const update = () => {
      const active = [...navItems].reverse().find(([id]) => intersecting.has(id))
      const next = contactVisible ? 'contact' : active?.[0] || ''
      setSection(current => current === next ? current : next)
    }
    function observe() {
      observer?.disconnect()
      contactObserver?.disconnect()
      intersecting.clear()
      contactVisible = false
      observer = new IntersectionObserver(entries => {
        for (const entry of entries) {
          if (entry.isIntersecting) intersecting.add(entry.target.id)
          else intersecting.delete(entry.target.id)
        }
        update()
      }, { rootMargin: `0px 0px -${Math.round(window.innerHeight * .58)}px 0px` })
      for (const [id] of navItems) {
        const element = document.getElementById(id)
        if (element) observer.observe(element)
      }
      const contact = document.getElementById('contact')
      if (contact) {
        contactObserver = new IntersectionObserver(([entry]) => {
          contactVisible = entry.intersectionRatio >= .8
          update()
        }, { threshold: .8 })
        contactObserver.observe(contact)
      }
    }
    observe()
    window.addEventListener('resize', observe)
    return () => {
      observer.disconnect()
      contactObserver?.disconnect()
      window.removeEventListener('resize', observe)
    }
  }, [project, appearance])
  return <header className="site-header">
    <div className="layout header-inner">
      <a className="wordmark" href="#top" aria-label="Muhammed Anas O, home"><span className="mark">{appearance === 'developer' ? <Code2 size={21}/> : <>a<span>.</span></>}</span><span className="wordmark-label">{appearance === 'developer' ? 'anas.dev' : 'Muhammed Anas O'}</span></a>
      <nav className="glass nav-dock" aria-label="Main navigation">
        {navItems.map(([id,label]) => <a key={id} href={'#' + id} aria-current={section === id ? 'location' : undefined}><span>{label}</span></a>)}
      </nav>
      <div className="header-controls">
        <div className="appearance-switch" role="group" aria-label="Portfolio design style">
          {appearances.map(({ id, label, name, icon: Icon }) => <button key={id} type="button" onClick={() => setAppearance(id)} aria-pressed={appearance === id} aria-label={`${name} design`} title={`${name} design`}><Icon size={15}/><span>{label}</span></button>)}
        </div>
        {appearance === 'gallery' && <button className="gallery-theme-toggle" type="button" aria-label="Gallery dark mode" aria-pressed={galleryTheme === 'dark'} title={galleryTheme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'} onClick={() => setGalleryTheme(current => current === 'dark' ? 'light' : 'dark')}>{galleryTheme === 'dark' ? <Sun size={19}/> : <Moon size={19}/>}</button>}
      </div>
    </div>
    {appearance === 'gallery' && <div className="gallery-reading-progress" aria-hidden="true"/>}
  </header>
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
      <div className="dev-hero-bottom"><a href="#work">Browse projects <ArrowDown size={16}/></a></div>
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

function ProjectVisual({ project, detail = false }) {
  const [failed, setFailed] = useState(false)
  return <div className={'project-visual tone-' + project.tone + (detail ? ' detail-visual' : '')}>
    {project.screenshot && !failed ? <div className="product-window">
      <div className="window-chrome"><span>{project.title}</span><span className="window-dots" aria-hidden="true"><i/><i/><i/></span></div>
      <img src={artwork(project.screenshot)} alt={project.title + ' project interface'} width="1440" height="900" loading={detail ? 'eager' : 'lazy'} onError={() => setFailed(true)} />
    </div> :
      <div className="diagram-cover"><span className="diagram-mark"><Layers3 size={42} /></span><h3>{project.title}</h3><Architecture project={project} compact /></div>}
  </div>
}

function GalleryWork() {
  const [filter, setFilter] = useState('all')
  const filtered = filter === 'all' ? projectIndex : projectIndex.filter(project => (filter === 'case') === Boolean(project.slug))
  return <section id="work" className="work-section" aria-labelledby="work-title">
    <div className="layout">
      <SectionHeading id="work-title" title={<>Selected work<span className="accent-period">.</span></>}><p>Full-stack applications and machine learning projects.</p></SectionHeading>
      <GalleryShowcase/>
      <div className="archive" id="archive">
        <div className="archive-header"><h3>More projects</h3><div className="filter-control" role="group" aria-label="Filter additional projects">{[['all','All work'],['case','Case studies'],['source','Repositories']].map(([value,label]) => <button key={value} onClick={() => setFilter(value)} aria-pressed={filter === value}>{label}</button>)}</div></div>
        <div className="archive-list">{filtered.map(project => <a className="archive-row" key={project.title} href={project.slug ? '#project/' + project.slug : project.repo} target={project.slug ? undefined : '_blank'} rel={project.slug ? undefined : 'noreferrer'}>
          <div><h4>{project.title}</h4>{project.description && <p>{project.description}</p>}</div><span>{project.category}</span><ArrowUpRight size={19} /></a>)}</div>
        <External href={profile.github + '?tab=repositories'} className="archive-link">All repositories on GitHub <ArrowUpRight size={17} /></External>
      </div>
    </div>
  </section>
}

function GalleryAbout() {
  const [selected, setSelected] = useState(skillGroups[0].id)
  const group = skillGroups.find(item => item.id === selected)
  return <section id="about" className="about-section" aria-labelledby="about-title">
      <div className="layout about-grid">
        <div className="about-intro"><h2 id="about-title">Always<br/><em>learning.</em></h2><p>I’m Anas, a full-stack developer and MCA student. I build applications and explore backend engineering, user interfaces and machine learning.</p><a className="button light-button" href={resume} download="Muhammed-Anas-O-Resume.pdf">Download résumé <Download size={17} /></a></div>
      <figure className="about-portrait">
        <div className="about-portrait-photo">
          <img src={artwork('portrait-anas.jpg')} alt="Muhammed Anas O" width="1254" height="1254" loading="lazy" decoding="async"/>
        </div>
        <figcaption><strong>{profile.name}</strong><span>Developer · MCA student</span></figcaption>
      </figure>
      <div className="journey" id="journey"><h3>My journey</h3><ol>
        <li><span className="timeline-dot" /><div><p className="timeline-time">Currently</p><h4>{profile.education}</h4><p>{profile.college} · {profile.university}</p></div></li>
        <li><span className="timeline-dot" /><div><p className="timeline-time">2026</p><h4>Full-stack, AI and Web3 projects</h4><p>Fieldwork, ProofPatch, HirePilot, Subverse and machine learning experiments.</p></div></li>
        <li><span className="timeline-dot" /><div><p className="timeline-time">2026</p><h4>Collaborative web development</h4><p>ENVI 9 techfest website and other web application projects.</p></div></li>
      </ol></div>
      <div className="skill-explorer" id="skills">
        <div className="skill-intro"><h3>Technical skills</h3><p>Tools I use in my projects.</p></div>
        <div className="skill-tabs" role="group" aria-label="Technical capabilities">{skillGroups.map(item => <button key={item.id} aria-pressed={selected === item.id} onClick={() => setSelected(item.id)}>{item.title}<ArrowUpRight size={15} /></button>)}</div>
        <AnimatePresence mode="wait"><motion.div className="skill-detail" key={group.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: .18 }}>
          <h4>{group.title}</h4><p>{group.text}</p><ul className="tags">{group.stack.map(tool => <li key={tool}>{tool}</li>)}</ul><p className="used-in"><strong>Used in</strong> {group.examples.join(' · ')}</p>
        </motion.div></AnimatePresence>
      </div>
    </div>
  </section>
}

function GalleryContact() {
  return <footer id="contact" className="contact-section" aria-labelledby="contact-title">
    <div className="layout contact-inner">
      <div className="contact-main"><h2 id="contact-title">Get in<br/><em>touch.</em></h2><p>Open to conversations about software engineering, projects and opportunities.</p>
        <div className="contact-actions">{profile.email && <a href={'mailto:' + profile.email} className="button primary"><Mail size={17} /> Email me <ArrowUpRight size={17} /></a>}
          {profile.linkedin && <External href={profile.linkedin} className="button primary"><Linkedin size={18} /> LinkedIn <ArrowUpRight size={16} /></External>}
          <External href={profile.github} className="button glass secondary"><Github size={18} /> GitHub <ArrowUpRight size={16}/></External>
        </div>
      </div>
      <div className="contact-bottom"><span>© {new Date().getFullYear()} {profile.name}</span><a href={resume} download="Muhammed-Anas-O-Resume.pdf">Résumé <Download size={15}/></a><a href="#top">Back to top <ArrowUpRight size={15}/></a></div>
    </div>
  </footer>
}

function GalleryCaseStudy({ project }) {
  const next = projects[(projects.indexOf(project) + 1) % projects.length]
  return <motion.main key={project.slug} className="case-page" id="main" tabIndex={-1} initial={{ opacity: .35, y: 22 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .55, ease }}>
    <div className="layout case-layout">
      <a className="case-back" href="#work"><ArrowLeft size={17}/> All work</a>
      <div className="case-heading"><div><p className="kicker">{project.category} · {project.year}</p><h1>{project.title}<span className="accent-period">.</span></h1><p className="case-tagline">{project.tagline}</p></div><div className="case-links"><External className="button light-button" href={project.repo}><Github size={18} /> View source <ArrowUpRight size={16}/></External>{project.demo && <External className="button primary" href={project.demo}>Live project <ArrowUpRight size={16} /></External>}</div></div>
      <motion.div initial={{ scale: .975 }} animate={{ scale: 1 }} transition={{ duration: .7, ease }}><ProjectVisual project={project} detail /></motion.div>
      {project.fullScreenshot && <External className="case-full-screenshot" href={artwork(project.fullScreenshot)}>View full-page screenshot <ArrowUpRight size={16}/></External>}
      <div className="case-body"><div className="case-summary"><p className="kicker">The project</p><h2>{project.description}</h2><ul className="tags">{project.stack.map(tool => <li key={tool}>{tool}</li>)}</ul></div><div className="case-story"><h3>Context</h3><p>{project.context}</p><h3>Approach</h3><p>{project.approach}</p></div></div>
      <Architecture project={project} />
      <section className="case-features"><h2>What it includes.</h2><ul>{project.features.map(feature => <li key={feature}><span><Check size={20}/></span>{feature}</li>)}</ul></section>
      <ProjectEvidence project={project}/>
      <a className="next-project" href={'#project/' + next.slug}><div><p className="kicker">Next project</p><h2>{next.title}</h2></div><ArrowRight size={40}/></a>
    </div>
  </motion.main>
}

function App() {
  const { hash, project } = useRoute()
  const [appearance, setAppearance] = useState(initialAppearance)
  const [galleryTheme, setGalleryTheme] = useState(initialGalleryTheme)
  const lastProject = useRef(null)
  const initialRoute = useRef(true)
  const appearanceAnchor = useRef(null)
  const nextProject = project ? projects[(projects.indexOf(project) + 1) % projects.length] : null

  function changeAppearance(next) {
    if (next === appearance) return
    if (!project) {
      const active = [...navigationFor(appearance)].reverse().find(([id]) => document.getElementById(id)?.getBoundingClientRect().top < 135)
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
    document.documentElement.dataset.galleryTheme = galleryTheme
    const color = appearance === 'developer' ? '#14181f' : appearance === 'blueprint' ? '#edf3f8' : galleryTheme === 'dark' ? '#13161b' : '#f4f5f7'
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', color)
    try { localStorage.setItem('portfolio-gallery-theme', galleryTheme) } catch { /* storage may be unavailable */ }
  }, [appearance, galleryTheme])
  useLayoutEffect(() => {
    const previous = lastProject.current
    const first = initialRoute.current
    initialRoute.current = false
    lastProject.current = project
    document.title = project ? project.title + ' — Muhammed Anas O' : 'Muhammed Anas O — Developer Portfolio'
    if (project) {
      window.scrollTo({ top: 0, behavior: 'instant' })
      document.getElementById('main')?.focus({ preventScroll: true })
    } else if (first && !hash) {
      window.scrollTo({ top: 0, behavior: 'instant' })
    } else if (hash && (previous || first)) {
      document.getElementById(hash.slice(1))?.scrollIntoView({ behavior: 'instant' })
    }
  }, [project, hash])
  return <MotionConfig reducedMotion="user">
    <a className="skip-link" href="#main">Skip to content</a>
    <Header project={project} appearance={appearance} setAppearance={changeAppearance} galleryTheme={galleryTheme} setGalleryTheme={setGalleryTheme}/>
    {project ? (
      appearance === 'blueprint' ? <BlueprintCaseStudy project={project} next={nextProject} key={project.slug}/> : appearance === 'developer' ? <DeveloperCaseStudy project={project} next={nextProject} key={project.slug}/> : <GalleryCaseStudy project={project} key={project.slug}/>
    ) : <main id="main" tabIndex={-1}>
      {appearance === 'gallery' ? <><GalleryHero/><GalleryWork/><GalleryAbout/></> : appearance === 'blueprint' ? <><BlueprintHero/><BlueprintWork/><BlueprintNotes/><BlueprintLegend/><BlueprintHistory/></> : <><DeveloperHero/><DeveloperWork/><DeveloperProfile/><DeveloperStack/></>}
    </main>}
    {appearance === 'blueprint' ? <BlueprintContact/> : appearance === 'developer' ? <DeveloperContact/> : <GalleryContact/>}
  </MotionConfig>
}

createRoot(document.getElementById('root')).render(<App/>)

