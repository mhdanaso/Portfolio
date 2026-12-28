import { useRef } from 'react'
import { motion, useReducedMotion, useScroll, useSpring, useTransform } from 'framer-motion'
import { ArrowDown, ArrowRight, ArrowUpRight, Download, Github } from 'lucide-react'
import { featuredProjects, profile } from './portfolio'

const base = import.meta.env.BASE_URL
const artwork = name => base + 'art/' + name
const ease = [0.22, 1, 0.36, 1]

function PreviewWindow({ project, eager = false }) {
  return <div className="gallery-window">
    <div className="gallery-window-bar">
      <span className="gallery-window-controls" aria-hidden="true"><i/><i/><i/></span>
      <span>{project.title}</span>
      <span className="gallery-window-end" aria-hidden="true"/>
    </div>
    <img src={artwork(project.screenshot)} alt={project.title + ' interface'} width="1440" height="900" loading={eager ? 'eager' : 'lazy'} decoding="async"/>
  </div>
}

export function GalleryHero() {
  const ref = useRef(null)
  const reduce = useReducedMotion()
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] })
  const progress = useSpring(scrollYProgress, { stiffness: 100, damping: 30 })
  const y = useTransform(progress, [0, 1], [0, 65])
  const scale = useTransform(progress, [0, 1], [1, .94])
  const deck = [featuredProjects[1], featuredProjects[0], featuredProjects[2]]

  return <section className="gallery-hero" id="top" ref={ref} aria-labelledby="hero-title">
    <motion.div className="layout gallery-intro" initial={reduce ? false : { opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .8, ease }}>
      <a href="#about" className="gallery-identity">
        <img src={artwork('portrait-anas.jpg')} alt="" width="64" height="64" fetchPriority="high"/>
        <span><strong>{profile.name}</strong><small>Software developer · MCA student</small></span>
        <ArrowUpRight size={17}/>
      </a>
      <h1 id="hero-title"><span>Software, with</span><span className="gallery-headline-second">a creative instinct.</span></h1>
      <p>I build thoughtful applications, explore AI and turn ideas into experiences people can use.</p>
      <div className="gallery-hero-actions">
        <a href="#work" className="button primary">Explore my work <ArrowDown size={17}/></a>
        <a href={base + 'muhammed-anas-resume.pdf'} className="button text-button" download="Muhammed-Anas-O-Resume.pdf">Résumé <Download size={16}/></a>
        <a href={profile.github} className="gallery-github" target="_blank" rel="noreferrer" aria-label="GitHub profile"><Github size={21}/></a>
      </div>
    </motion.div>
    <div className="layout gallery-deck-shell">
      <motion.div className="gallery-deck" style={reduce ? undefined : { y, scale }} initial={reduce ? false : { opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 1, delay: .15, ease }}>
        {deck.map((project, index) => <a className={'deck-item deck-' + project.slug} key={project.slug} href={'#project/' + project.slug} aria-label={'View ' + project.title + ' case study'}>
          <div className="deck-item-title"><span>{project.title}</span><ArrowUpRight size={16}/></div>
          <PreviewWindow project={project} eager={index === 1}/>
        </a>)}
        <div className="deck-caption"><span>Selected projects</span><a href="#work">Explore the collection <ArrowDown size={15}/></a></div>
      </motion.div>
    </div>
  </section>
}

function GalleryStory({ project, index }) {
  const ref = useRef(null)
  const reduce = useReducedMotion()
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] })
  const progress = useSpring(scrollYProgress, { stiffness: 85, damping: 28 })
  const y = useTransform(progress, [0, .48, 1], [42, 0, -28])
  const scale = useTransform(progress, [0, .48, 1], [.91, 1, .96])
  const imageProgress = useTransform(progress, [0, .65], [0, 1])

  return <article className={'gallery-story story-' + project.slug} ref={ref}>
    <div className="gallery-story-panel">
      <div className="gallery-story-content">
        <div className="story-project-label"><span>{project.title}</span><span>{project.category} · {project.year}</span></div>
        <h3>{project.tagline}</h3>
        <p>{project.description}</p>
        <div className="story-actions">
          <a className="story-link" href={'#project/' + project.slug} aria-label={'Read ' + project.title + ' case study'}>View case study <ArrowRight size={19}/></a>
          <a href={project.repo} target="_blank" rel="noreferrer" className="story-source" aria-label={project.title + ' source on GitHub'}><Github size={19}/></a>
        </div>
        <ul className="story-stack" aria-label="Technologies">{project.stack.map(tool => <li key={tool}>{tool}</li>)}</ul>
      </div>
      <div className="gallery-story-visual">
        <motion.div className="story-screen" style={reduce ? undefined : { y, scale }}>
          <PreviewWindow project={project}/>
        </motion.div>
        <div className="story-features">
          {project.features.map(feature => <span key={feature}>{feature}</span>)}
        </div>
        <div className="story-progress" aria-hidden="true"><motion.span style={reduce ? { scaleX: 1 } : { scaleX: imageProgress }}/></div>
      </div>
      <div className="story-index" aria-hidden="true">{String(index + 1).padStart(2, '0')} / {String(featuredProjects.length).padStart(2, '0')}</div>
    </div>
  </article>
}

export function GalleryShowcase() {
  return <div className="gallery-stories">
    {featuredProjects.map((project, index) => <GalleryStory key={project.slug} project={project} index={index}/>)}
  </div>
}
