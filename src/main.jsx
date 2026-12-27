import { useEffect, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { MotionConfig, motion, useReducedMotion, useScroll, useSpring, useTransform } from 'framer-motion'
import { ArrowDown, ArrowDownRight, ArrowRight, ArrowUp, ArrowUpRight, Asterisk, Github, Pause, Play, X } from 'lucide-react'
import '@fontsource-variable/manrope'
import '@fontsource/instrument-serif/latin-400-italic.css'
import { featuredProjects, profile, projectIndex } from './portfolio'
import './styles.css'

const base = import.meta.env.BASE_URL
const art = (name) => `${base}art/${name}`
const sections = [['work', 'Work'], ['about', 'About'], ['contact', 'Contact']]
const ease = [0.22, 1, 0.36, 1]

function ExternalLink({ href, children, ...props }) {
  return <a href={href} target="_blank" rel="noreferrer" {...props}>{children}</a>
}

function Brand() {
  return <a className="brand" href="#top" aria-label="Muhammed Anas O, home"><Asterisk aria-hidden="true" /><span>anas<span className="brand-period">.</span></span></a>
}

function Header() {
  const [active, setActive] = useState(null)

  useEffect(() => {
    let frame
    function locate() {
      if (window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2) {
        setActive('contact')
        return
      }
      const threshold = window.innerHeight * 0.42
      const current = [...sections].reverse().find(([id]) => document.getElementById(id).getBoundingClientRect().top <= threshold)
      setActive(current?.[0] ?? null)
    }
    function queueLocation() {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(locate)
    }
    locate()
    window.addEventListener('scroll', queueLocation, { passive: true })
    window.addEventListener('resize', queueLocation)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll', queueLocation)
      window.removeEventListener('resize', queueLocation)
    }
  }, [])

  return (
    <header className="site-header">
      <div className="nav-wrap">
        <Brand />
        <nav className="glass nav-dock" aria-label="Main navigation">
          {sections.map(([id, label]) => (
            <a key={id} href={`#${id}`} aria-current={active === id ? 'location' : undefined}>{label}</a>
          ))}
        </nav>
        <ExternalLink className="glass header-link" href={profile.github} aria-label="Anas on GitHub">
          <Github size={17} aria-hidden="true" /><span>GitHub</span><ArrowUpRight size={15} aria-hidden="true" />
        </ExternalLink>
      </div>
    </header>
  )
}

function Hero() {
  const hero = useRef(null)
  const image = useRef(null)
  const canvas = useRef(null)
  const reducedMotion = useReducedMotion()
  const [paused, setPaused] = useState(false)
  const [unavailable, setUnavailable] = useState(false)
  const { scrollYProgress } = useScroll({ target: hero, offset: ['start start', 'end start'] })
  const scroll = useSpring(scrollYProgress, { stiffness: 135, damping: 29, restDelta: 0.001 })
  const y = useTransform(scroll, [0, 1], [0, 52])
  const motionEnabled = !reducedMotion && !paused

  useEffect(() => {
    if (!motionEnabled || unavailable) return
    let stopped = false
    let dispose
    const artwork = image.current
    const surface = canvas.current
    const container = hero.current
    Promise.all([artwork.decode(), import('./hero-scene')])
      .then(([, scene]) => {
        if (!stopped) dispose = scene.mountHeroScene(surface, artwork, container)
      })
      .catch(() => {
        if (!stopped) setUnavailable(true)
      })
    return () => {
      stopped = true
      dispose?.()
    }
  }, [motionEnabled, unavailable])

  return (
    <section className="hero layout" ref={hero} aria-labelledby="hero-title">
      <motion.div className="hero-art" style={motionEnabled ? { y } : undefined} aria-hidden="true">
        <img ref={image} src={art('glass-loop.webp')} alt="" fetchPriority="high" />
        <canvas ref={canvas} />
      </motion.div>
      <div className="hero-wash" />
      <motion.div className="hero-copy" initial={reducedMotion ? false : { y: 16, opacity: 0.75 }} animate={{ y: 0, opacity: 1 }} transition={{ duration: 0.75, ease }}>
        <p className="eyebrow hero-eyebrow"><span className="name-dot" />{profile.name}</p>
        <h1 id="hero-title">Code with <em>curiosity.</em></h1>
        <p className="hero-description">Full-stack developer and aspiring software engineer. I build web apps and explore what AI can bring to them.</p>
        <a className="button primary" href="#work">Explore my work <ArrowDownRight size={19} aria-hidden="true" /></a>
      </motion.div>
      {!reducedMotion && (
        <button className="glass motion-control" type="button" aria-pressed={paused} aria-label={paused ? 'Resume hero motion' : 'Pause hero motion'} onClick={() => setPaused(!paused)}>
          {paused ? <Play size={15} aria-hidden="true" /> : <Pause size={15} aria-hidden="true" />}<span>{paused ? 'Resume motion' : 'Pause motion'}</span>
        </button>
      )}
    </section>
  )
}

function Reveal({ children, className }) {
  const reducedMotion = useReducedMotion()
  return (
    <motion.div className={className} initial={reducedMotion ? false : { opacity: 0.72, y: 19 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.15 }} transition={{ duration: 0.64, ease }}>
      {children}
    </motion.div>
  )
}

function ProjectCard({ project, featured, onOpen }) {
  const figure = useRef(null)
  const reducedMotion = useReducedMotion()
  const { scrollYProgress } = useScroll({ target: figure, offset: ['start end', 'end start'] })
  const y = useTransform(scrollYProgress, [0, 1], [-14, 14])

  return (
    <article className={`project-card${featured ? ' project-wide' : ''}`}>
      <button className="project-button" type="button" onClick={() => onOpen(project)} aria-label={`View project details for ${project.title}`} aria-haspopup="dialog">
        <div className="project-picture" ref={figure} style={{ backgroundColor: project.color }}>
          <motion.div className="project-parallax" style={reducedMotion ? undefined : { y }}>
            <img src={art(project.image)} alt="" loading="lazy" width="1536" height="1024" />
          </motion.div>
          <span className="project-open glass"><ArrowUpRight size={21} aria-hidden="true" /></span>
        </div>
        <div className="project-copy">
          <p className="eyebrow">{project.category}</p>
          <h3>{project.title}</h3>
          <p className="project-description">{project.description}</p>
        </div>
      </button>
    </article>
  )
}

function Work({ onOpen }) {
  return (
    <section className="layout section work" id="work" aria-labelledby="work-title">
      <Reveal className="section-heading work-heading">
        <div>
          <p className="eyebrow section-label"><span />From GitHub</p>
          <h2 id="work-title">Selected <em>work.</em></h2>
        </div>
        <a className="text-link" href="#project-index">Project index <ArrowDown size={16} aria-hidden="true" /></a>
      </Reveal>
      <div className="project-grid">
        {featuredProjects.map((project, i) => <ProjectCard project={project} featured={i === 2} onOpen={onOpen} key={project.title} />)}
      </div>
      <Reveal className="project-index">
        <div id="project-index" className="index-heading">
          <h3>More projects</h3>
          <ExternalLink className="text-link" href={`${profile.github}?tab=repositories`}>All repositories <ArrowUpRight size={16} aria-hidden="true" /></ExternalLink>
        </div>
        <ul>
          {projectIndex.map((project) => (
            <li key={project.title}>
              <ExternalLink href={project.repo} className="index-link">
                <div><span className="index-title">{project.title}</span>{project.description && <p>{project.description}</p>}</div>
                <span className="index-category">{project.category}</span>
                <ArrowUpRight size={18} aria-hidden="true" />
              </ExternalLink>
            </li>
          ))}
        </ul>
      </Reveal>
    </section>
  )
}

function ProjectDialog({ project, onClose }) {
  const dialog = useRef(null)

  useEffect(() => {
    if (project && !dialog.current.open) dialog.current.showModal()
  }, [project])

  return (
    <dialog className="project-dialog" ref={dialog} aria-labelledby="dialog-title" onClose={onClose} onClick={(event) => {
      if (event.target === event.currentTarget) dialog.current.close()
    }}>
      {project && (
        <div className="dialog-content">
          <img className="dialog-art" src={art(project.image)} alt="" style={{ backgroundColor: project.color }} />
          <button className="glass dialog-close" type="button" onClick={() => dialog.current.close()} aria-label="Close project"><X size={21} aria-hidden="true" /></button>
          <div className="dialog-copy">
            <p className="eyebrow">{project.category}</p>
            <h2 id="dialog-title">{project.title}</h2>
            <p>{project.detail}</p>
            <ul className="tags" aria-label="Project technologies">{project.stack.map((tool) => <li key={tool}>{tool}</li>)}</ul>
            <div className="dialog-links">
              <ExternalLink className="button primary" href={project.repo}>View source <ArrowUpRight size={17} aria-hidden="true" /></ExternalLink>
              {project.demo && <ExternalLink className="button outline" href={project.demo}>Open demo <ArrowUpRight size={17} aria-hidden="true" /></ExternalLink>}
            </div>
          </div>
        </div>
      )}
    </dialog>
  )
}

function About() {
  return (
    <section className="layout section about" id="about" aria-labelledby="about-title">
      <Reveal className="about-panel">
        <div>
          <p className="eyebrow section-label"><span />About me</p>
          <h2 id="about-title">Hi, I’m <em>Anas.</em></h2>
        </div>
        <div className="about-copy">
          <p>I’m an MCA student, full-stack developer, and aspiring software engineer. I work across the stack, from React interfaces to Python APIs, and I’m exploring how machine learning can help solve practical problems.</p>
          <ul className="tags" aria-label="Technologies I work with">
            {['Python', 'Django', 'FastAPI', 'React', 'MERN', 'Machine learning'].map((tool) => <li key={tool}>{tool}</li>)}
          </ul>
        </div>
      </Reveal>
    </section>
  )
}

function Contact() {
  return (
    <footer className="layout contact" id="contact" aria-labelledby="contact-title">
      <div className="contact-panel">
        <Reveal className="contact-main">
          <p className="eyebrow section-label"><span />Get in touch</p>
          <h2 id="contact-title">Let’s build <em>something.</em></h2>
          <ExternalLink href={profile.github} className="glass button contact-button">
            Find me on GitHub <ArrowUpRight size={18} aria-hidden="true" />
          </ExternalLink>
        </Reveal>
        <div className="contact-bottom">
          <span>{profile.name}</span>
          <a href="#top">Back to top <ArrowUp size={14} aria-hidden="true" /></a>
        </div>
      </div>
    </footer>
  )
}

function App() {
  const [project, setProject] = useState(null)
  return (
    <MotionConfig reducedMotion="user">
      <div id="top" />
      <a className="skip-link" href="#main">Skip to content <ArrowRight size={16} aria-hidden="true" /></a>
      <Header />
      <main id="main" tabIndex={-1}>
        <Hero />
        <Work onOpen={setProject} />
        <About />
      </main>
      <Contact />
      <ProjectDialog project={project} onClose={() => setProject(null)} />
    </MotionConfig>
  )
}

createRoot(document.getElementById('root')).render(<App />)
