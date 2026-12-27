import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { AnimatePresence, motion, MotionConfig, useReducedMotion, useScroll, useSpring, useTransform } from 'framer-motion'
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUpRight, Braces, ChevronLeft, ChevronRight, Download, Github, Layers3, Linkedin, Mail, Pause, Play, RotateCcw, Sparkles } from 'lucide-react'
import '@fontsource-variable/manrope'
import '@fontsource/instrument-serif/latin-400-italic.css'
import { profile, projects, featuredProjects, projectIndex, skillGroups } from './portfolio'
import Playground from './Playground'
import './styles.css'

const base = import.meta.env.BASE_URL
const artwork = name => base + 'art/' + name
const resume = base + 'muhammed-anas-resume.pdf'
const navItems = [['work','Work'], ['about','About'], ['lab','Lab'], ['contact','Contact']]
const ease = [0.22, 1, 0.36, 1]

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

function Header({ project }) {
  const [section, setSection] = useState('')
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
      <a className="wordmark" href="#top" aria-label="Muhammed Anas O, home"><span className="mark"><Braces size={22} /></span><span>anas<span className="mark-dot">.</span></span></a>
      <nav className="glass nav-dock" aria-label="Main navigation">
        {navItems.map(([id,label]) => <a key={id} href={'#' + id} aria-current={section === id ? 'location' : undefined}>{section === id && <motion.span className="nav-active" layoutId="nav-active" transition={{ type: 'spring', stiffness: 360, damping: 34 }} /> }<span>{label}</span></a>)}
      </nav>
      <a className="glass header-cta" href="#contact"><span>Let’s talk</span><ArrowUpRight size={17} /></a>
    </div>
  </header>
}

function Hero() {
  const stage = useRef(null)
  const canvas = useRef(null)
  const atlasLabels = useRef([])
  const scene = useRef(null)
  const hero = useRef(null)
  const reduce = useReducedMotion()
  const [ready, setReady] = useState(false)
  const [paused, setPaused] = useState(Boolean(reduce))
  const [selected, setSelected] = useState(0)
  const activeProject = featuredProjects[selected]
  const { scrollYProgress } = useScroll({ target: hero, offset: ['start start','end start'] })
  const smooth = useSpring(scrollYProgress, { stiffness: 110, damping: 27 })
  const drift = useTransform(smooth, [0,1], [0, 75])

  useEffect(() => {
    let canceled = false
    import('./hero-scene').then(({ mountHeroScene }) => {
      if (canceled) return
      try {
        scene.current = mountHeroScene(canvas.current, stage.current, atlasLabels.current, setReady)
        scene.current.pause(Boolean(reduce))
      } catch (error) { console.warn('3D scene unavailable', error); setReady(false) }
    }).catch(error => { console.warn('3D scene could not load', error); setReady(false) })
    return () => { canceled = true; scene.current?.dispose(); scene.current = null }
  }, [reduce])

  function toggleMotion() {
    setPaused(value => { scene.current?.pause(!value); return !value })
  }
  return <section className="hero" id="top" ref={hero} aria-labelledby="hero-title">
    <div className="layout hero-inner">
      <motion.div className="hero-copy" initial={reduce ? false : { opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .8, ease }}>
        <p className="hero-role"><span className="status-dot" /> Full-stack developer & MCA student</p>
        <h1 id="hero-title">Muhammed<br/>Anas O<span className="accent-period">.</span></h1>
        <p className="hero-statement">I build software that<br className="desktop-break"/> makes ideas <em>real.</em></p>
        <p className="hero-description">From full-stack products to AI experiments, I’m exploring the intersection of engineering, design and human curiosity.</p>
        <div className="hero-actions">
          <a className="button primary" href="#work">Explore my work <ArrowDown size={18} /></a>
          <a className="button glass secondary" href={resume} download="Muhammed-Anas-O-Resume.pdf"><Download size={17} /> Résumé</a>
        </div>
      </motion.div>
      <motion.div className="sculpture-area atlas-area" style={reduce ? undefined : { y: drift }}>
        <div className="sculpture-glow" />
        <div className="sculpture-title"><div><p>Interactive portfolio</p><h2>Project atlas.</h2></div><span>Three.js · WebGL</span></div>
        <div className="sculpture-stage" ref={stage} data-ready={ready ? 'true' : 'false'}>
          <div className="atlas-fallback" aria-hidden="true"><span/><span/><span/></div>
          <canvas ref={canvas} aria-hidden="true" />
          {featuredProjects.map((project,index) => <button key={project.slug} ref={element => { atlasLabels.current[index] = element }} type="button" className={'atlas-node atlas-node-' + index} aria-pressed={selected === index} onClick={() => { setSelected(index); scene.current?.select(index) }}><span className="node-dot"/><span>{project.title}</span></button>)}
        </div>
        <div className="sculpture-controls">
          <span className="sculpture-label"><span className="tiny-orbit" /> {ready ? 'Drag to orbit' : 'Select a project'}</span>
          {ready && <div className="glass scene-dock" role="group" aria-label="Sculpture controls">
            <button type="button" aria-label="Rotate atlas left" onClick={() => scene.current?.rotate(-.45)}><ChevronLeft size={18} /></button>
            <button type="button" aria-label={paused ? 'Resume atlas motion' : 'Pause atlas motion'} aria-pressed={paused} onClick={toggleMotion}>{paused ? <Play size={17} /> : <Pause size={17} />}</button>
            <button type="button" aria-label="Rotate atlas right" onClick={() => scene.current?.rotate(.45)}><ChevronRight size={18} /></button>
            <button type="button" aria-label="Reset atlas view" onClick={() => scene.current?.reset()}><RotateCcw size={16} /></button>
          </div>}
        </div>
        <div className="atlas-selection" aria-live="polite"><div><p>{activeProject.category}</p><h3>{activeProject.title}</h3><span>{activeProject.tagline}</span></div><a className="atlas-case-link" href={'#project/' + activeProject.slug} aria-label={'Open ' + activeProject.title + ' case study'}>Case study <ArrowUpRight size={17}/></a></div>
      </motion.div>
      <div className="hero-footer"><span>Full stack <span className="separator">/</span> AI <span className="separator">/</span> Creative code</span><a href="#work" aria-label="Scroll to featured work"><span className="scroll-line" />Scroll to explore</a></div>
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
  const [imageFailed, setImageFailed] = useState(false)
  return <div className={'project-visual tone-' + project.tone + (detail ? ' detail-visual' : '')}>
    {project.screenshot && !failed ? <div className="product-window">
      <div className="window-chrome"><span>{project.title}</span><span className="window-dots" aria-hidden="true"><i/><i/><i/></span></div>
      <img src={artwork(project.screenshot)} alt={project.title + ' project interface'} width="1440" height="900" loading={detail ? 'eager' : 'lazy'} onError={() => setFailed(true)} />
    </div> : project.image && !imageFailed ? <img className="cover-art" src={artwork(project.image)} alt="" width="1536" height="1024" loading="lazy" onError={() => setImageFailed(true)} /> :
      <div className="diagram-cover"><span className="diagram-mark"><Layers3 size={42} /></span><h3>{project.title}</h3><Architecture project={project} compact /></div>}
    <span className="visual-caption">{project.screenshot && !failed ? 'Product interface' : project.image && !imageFailed ? 'Editorial artwork' : 'System overview'}</span>
  </div>
}

function ProjectCard({ project, lead }) {
  const ref = useRef(null)
  const reduce = useReducedMotion()
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end','end start'] })
  const y = useTransform(scrollYProgress, [0, 1], [-14, 14])
  return <article className={'project-card' + (lead ? ' lead-project' : '')} ref={ref}>
    <a className="project-card-link" href={'#project/' + project.slug} aria-label={'View ' + project.title + ' case study'}>
      <div className="project-visual-wrap"><motion.div style={reduce ? undefined : { y }} className="project-parallax"><ProjectVisual project={project} /></motion.div><span className="glass project-arrow"><ArrowUpRight size={21} /></span></div>
      <div className="project-meta"><p className="project-category">{project.category} · {project.year}</p><h3>{project.title}</h3><p>{project.description}</p><span className="project-more">View case study <ArrowRight size={16} /></span></div>
    </a>
  </article>
}

function Work() {
  const [filter, setFilter] = useState('all')
  const filtered = filter === 'all' ? projectIndex : projectIndex.filter(project => (filter === 'case') === Boolean(project.slug))
  return <section id="work" className="work-section" aria-labelledby="work-title">
    <div className="layout">
      <SectionHeading id="work-title" title={<>Selected <em>work.</em></>} eyebrow="Featured projects"><p>Real applications spanning AI, web development and full-stack systems.</p></SectionHeading>
      <div className="project-grid">{featuredProjects.map((project, index) => <ProjectCard key={project.slug} project={project} lead={index === 0} />)}</div>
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
  const lastProject = useRef(null)
  useLayoutEffect(() => {
    const previous = lastProject.current
    lastProject.current = project
    document.title = project ? project.title + ' — Muhammed Anas O' : 'Muhammed Anas O — Developer Portfolio'
    if (project) {
      window.scrollTo({ top: 0, behavior: 'instant' })
      document.getElementById('main')?.focus({ preventScroll: true })
    } else if (previous || hash && hash !== '#top') {
      requestAnimationFrame(() => document.getElementById(hash.slice(1))?.scrollIntoView({ behavior: 'smooth' }))
    }
  }, [project, hash])
  return <MotionConfig reducedMotion="user">
    <a className="skip-link" href="#main">Skip to content</a>
    <Header project={project}/>
    {project ? <CaseStudy project={project} key={project.slug}/> : <main id="main" tabIndex={-1}><Hero/><Work/><About/><Playground/></main>}
    <Contact/>
  </MotionConfig>
}

createRoot(document.getElementById('root')).render(<App/>)

