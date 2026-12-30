import { useState } from 'react'
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUpRight, Download, Github, Linkedin, Mail, RotateCcw } from 'lucide-react'
import { profile, projects, projectIndex, repositoryUpdates, journeyEntries, skillGroups } from './portfolio'
import { ProjectEvidence } from './ProjectEvidence'

const base = import.meta.env.BASE_URL
const technologyProjects = new Map()
for (const project of projects) {
  for (const tool of project.stack) {
    if (!technologyProjects.has(tool)) technologyProjects.set(tool, [])
    technologyProjects.get(tool).push(project.slug)
  }
}

const sharedTechnologies = [...technologyProjects.entries()]
  .filter(([, projectSlugs]) => projectSlugs.length > 1)
  .sort(([nameA, a], [nameB, b]) => b.length - a.length || nameA.localeCompare(nameB))
  .map(([name, projectSlugs]) => ({ name, projectSlugs }))

export function BlueprintHero() {
  return <section className="plan-hero" id="top" aria-labelledby="hero-title">
    <div className="layout plan-hero-layout">
      <div className="plan-intro">
        <p className="plan-role">Software developer / MCA student</p>
        <h1 id="hero-title">Muhammed<br/>Anas O<span>.</span></h1>
        <p>I build full-stack applications and explore AI, with an interest in how software works from interface to database.</p>
        <div className="plan-hero-actions">
          <a className="button primary" href="#work">Explore the schematic <ArrowDown size={17}/></a>
          <a className="button light-button" href={base + 'muhammed-anas-resume.pdf'} download="Muhammed-Anas-O-Resume.pdf">Résumé <Download size={16}/></a>
        </div>
      </div>
      <aside className="plan-title-block" aria-label="Developer profile">
        <div className="plan-portrait-block"><img src={base + 'art/portrait-anas.jpg'} alt="Muhammed Anas O" width="1254" height="1254"/><div><strong>{profile.name}</strong><span>Kerala, India</span></div></div>
        <dl>
          <div><dt>Discipline</dt><dd>Full-stack development</dd></div>
          <div><dt>Education</dt><dd>Master of Computer Applications</dd></div>
          <div><dt>College</dt><dd>{profile.college}</dd></div>
          <div><dt>University</dt><dd>{profile.university}</dd></div>
        </dl>
        <a href={profile.github} target="_blank" rel="noreferrer" className="plan-profile-link"><Github size={16}/> mhdanaso <ArrowUpRight size={15}/></a>
      </aside>
    </div>
  </section>
}

function ProjectDetail({ project }) {
  return <div className="plan-inspector-project">
    <div>
      <p className="plan-detail-category">{project.category} / {project.year}</p>
      <h3>{project.title}</h3>
      <p>{project.description}</p>
      <ul className="plan-detail-stack" aria-label="Technology stack">{project.stack.map(tool => <li key={tool}>{tool}</li>)}</ul>
      <div className="plan-detail-actions">
        <a className="button primary" href={'#project/' + project.slug}>Case study <ArrowRight size={16}/></a>
        <a className="button light-button" href={project.repo} target="_blank" rel="noreferrer"><Github size={16}/> Source</a>
        {project.demo && <a className="button light-button" href={project.demo} target="_blank" rel="noreferrer">Live <ArrowUpRight size={15}/></a>}
      </div>
    </div>
    <div className="plan-system-flow">
      <h4>System overview</h4>
      <ol>{project.architecture.map((step, index) => <li key={step}><span>{step}</span>{index < project.architecture.length - 1 && <ArrowDown size={16} aria-hidden="true"/>}</li>)}</ol>
    </div>
  </div>
}

function TechnologyDetail({ technology }) {
  const matching = projects.filter(project => technology.projectSlugs.includes(project.slug))
  return <div className="plan-inspector-technologies">
    <h3>{technology.name}</h3>
    <p>Used in {matching.length} case studies.</p>
    <ul>{matching.map(project => <li key={project.slug}><a href={'#project/' + project.slug}><span><strong>{project.title}</strong><small>{project.category}</small></span><ArrowUpRight size={18}/></a></li>)}</ul>
  </div>
}

export function BlueprintSchematic() {
  const [selection, setSelection] = useState({ kind: 'project', id: projects[0].slug })
  const selectedProject = selection?.kind === 'project' ? projects.find(project => project.slug === selection.id) : null
  const selectedTechnology = selection?.kind === 'technology' ? sharedTechnologies.find(tool => tool.name === selection.id) : null

  function select(kind, id) {
    setSelection(current => current?.kind === kind && current.id === id ? null : { kind, id })
  }

  return <div className="plan-schematic">
    <div className="plan-map-top">
      <p>Choose a project or shared technology to trace its connections.</p>
      <button type="button" className="plan-reset" onClick={() => setSelection(null)} disabled={!selection}><RotateCcw size={15}/> Reset</button>
    </div>
    <div className="plan-map-board">
      <div className="plan-map-column">
        <h3>Projects <span>{projects.length}</span></h3>
        <div className="plan-nodes plan-project-nodes" style={{ '--node-count': projects.length }}>
          {projects.map((project, index) => <button className="plan-node" type="button" key={project.slug} aria-pressed={selectedProject?.slug === project.slug} data-related={Boolean(selectedTechnology?.projectSlugs.includes(project.slug))} onClick={() => select('project', project.slug)}>
            <span className="plan-node-ref">{String(index + 1).padStart(2, '0')}</span><span><strong>{project.title}</strong><small>{project.category}</small></span><span className="plan-node-port" aria-hidden="true"/>
          </button>)}
        </div>
      </div>
      <div className="plan-wires" aria-hidden="true">
        <svg viewBox="0 0 220 360" preserveAspectRatio="none">
          {projects.flatMap((project, projectIndex) => sharedTechnologies.map((technology, technologyIndex) => {
            if (!technology.projectSlugs.includes(project.slug)) return null
            const start = (projectIndex + .5) / projects.length * 360
            const end = (technologyIndex + .5) / sharedTechnologies.length * 360
            const active = selectedProject?.slug === project.slug || selectedTechnology?.name === technology.name
            return <path className="plan-wire" data-active={active} key={project.slug + technology.name} d={`M 0 ${start} H 34 C 94 ${start}, 126 ${end}, 186 ${end} H 220`} vectorEffect="non-scaling-stroke"/>
          }))}
        </svg>
      </div>
      <div className="plan-map-column plan-technology-column">
        <h3>Shared stack <span>{sharedTechnologies.length}</span></h3>
        <div className="plan-nodes plan-technology-nodes" style={{ '--node-count': sharedTechnologies.length }}>
          {sharedTechnologies.map(technology => <button className="plan-node plan-technology-node" type="button" key={technology.name} aria-pressed={selectedTechnology?.name === technology.name} data-related={Boolean(selectedProject?.stack.includes(technology.name))} onClick={() => select('technology', technology.name)}>
            <span className="plan-node-port" aria-hidden="true"/><span><strong>{technology.name}</strong><small>{technology.projectSlugs.length} projects</small></span>
          </button>)}
        </div>
      </div>
    </div>
    <div className="plan-inspector" aria-live="polite">
      {selectedProject ? <ProjectDetail project={selectedProject}/> : selectedTechnology ? <TechnologyDetail technology={selectedTechnology}/> : <p className="plan-empty">Select a node above to inspect its connections, project details and source code.</p>}
    </div>
  </div>
}

const dateFormatter = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' })
const sheetRef = index => 'P-' + String(index + 1).padStart(2, '0')

function SheetHeading({ id, title, number, children }) {
  return <div className="plan-sheet-heading">
    <span className="plan-sheet-number" aria-hidden="true">{number}</span>
    <div><h2 id={id}>{title}</h2>{children && <p>{children}</p>}</div>
  </div>
}

function ScheduleTable({ entries, isCaseStudy }) {
  return <div className="plan-schedule">
    <table>
      <thead><tr><th scope="col">Ref</th><th scope="col">Project</th><th scope="col">Technology / type</th><th scope="col">Links</th></tr></thead>
      <tbody>{entries.map((project, index) => <tr key={project.repo}>
        <td data-label="Ref" className="plan-schedule-ref">{isCaseStudy ? sheetRef(index) : 'R-' + String(index + 1).padStart(2, '0')}</td>
        <td data-label="Project"><strong>{isCaseStudy ? <a href={'#project/' + project.slug}>{project.title}</a> : <a href={project.repo} target="_blank" rel="noreferrer">{project.title}</a>}</strong>{project.description && <p>{project.description}</p>}</td>
        <td data-label="Technology / type">{project.stack ? project.stack.join(' / ') : project.category}</td>
        <td data-label="Links"><div className="plan-schedule-links">
          {isCaseStudy && <a href={'#project/' + project.slug} aria-label={'Case study for ' + project.title}>View</a>}
          <a href={project.repo} target="_blank" rel="noreferrer" aria-label={'Source code for ' + project.title}>Source <ArrowUpRight size={13}/></a>
          {project.demo && <a href={project.demo} target="_blank" rel="noreferrer" aria-label={'Live project ' + project.title}>Live <ArrowUpRight size={13}/></a>}
        </div></td>
      </tr>)}</tbody>
    </table>
  </div>
}

export function BlueprintWork() {
  return <section className="plan-sheet" id="work" aria-labelledby="work-title">
    <div className="layout">
      <SheetHeading id="work-title" number="01" title="Project schematic">Trace how the projects and their shared technologies connect.</SheetHeading>
      <BlueprintSchematic/>
      <div className="plan-subheading" id="archive"><h3>Project schedule</h3><span>{projects.length} case studies</span></div>
      <ScheduleTable entries={projects} isCaseStudy/>
      <div className="plan-subheading"><h3>Supporting repositories</h3><a href={profile.github + '?tab=repositories'} target="_blank" rel="noreferrer">GitHub <ArrowUpRight size={15}/></a></div>
      <ScheduleTable entries={projectIndex.filter(project => !project.slug)} isCaseStudy={false}/>
    </div>
  </section>
}

export function BlueprintNotes() {
  const notes = [
    'I’m Muhammed Anas O, an MCA student and full-stack developer based in Kerala, India.',
    'My work spans React and Next.js interfaces, Python and Node.js backends, data modeling and machine learning.',
    'Recent projects also explored smart-contract agreement workflows on Base Sepolia through Fieldwork.',
    'I currently study at St. Joseph’s College, Devagiri, under the University of Calicut.'
  ]
  return <section className="plan-sheet" id="about" aria-labelledby="about-title">
    <div className="layout">
      <SheetHeading id="about-title" number="02" title="General notes">Profile and engineering interests.</SheetHeading>
      <div className="plan-notes">
        <ol className="plan-note-list">{notes.map((note, index) => <li key={note}><span>{String(index + 1).padStart(2, '0')}</span><p>{note}</p></li>)}</ol>
        <figure className="plan-note-portrait">
          <img src={base + 'art/portrait-anas.jpg'} alt="Muhammed Anas O" width="1254" height="1254" loading="lazy" decoding="async"/>
          <figcaption>Portrait / Muhammed Anas O</figcaption>
        </figure>
      </div>
    </div>
  </section>
}

export function BlueprintLegend() {
  return <section className="plan-sheet" id="skills" aria-labelledby="plan-skills-title">
    <div className="layout">
      <SheetHeading id="plan-skills-title" number="03" title="Technology legend">Tools grouped by their engineering role.</SheetHeading>
      <div className="plan-legend-table">
        <table><thead><tr><th scope="col">Discipline</th><th scope="col">Technologies</th><th scope="col">Used in</th></tr></thead>
          <tbody>{skillGroups.map(group => <tr key={group.id}>
            <th scope="row">{group.title}</th>
            <td data-label="Technologies"><ul>{group.stack.map(tool => <li key={tool}>{tool}</li>)}</ul></td>
            <td data-label="Used in">{group.examples.join(' / ')}</td>
          </tr>)}</tbody>
        </table>
      </div>
    </div>
  </section>
}

export function BlueprintHistory() {
  return <section className="plan-sheet" id="journey" aria-labelledby="plan-history-title">
    <div className="layout">
      <SheetHeading id="plan-history-title" number="04" title="Revision history">Education, project milestones and recent public repository updates.</SheetHeading>
      <div className="plan-history-table">
        <table><thead><tr><th scope="col">Period</th><th scope="col">Development</th><th scope="col">Notes</th></tr></thead>
          <tbody>{journeyEntries.map(entry => <tr key={entry.title}><td data-label="Period">{entry.period}</td><th scope="row">{entry.title}</th><td data-label="Notes">{entry.detail}</td></tr>)}</tbody>
        </table>
      </div>
      <div className="plan-subheading"><h3>Repository updates</h3><a href={profile.github} target="_blank" rel="noreferrer">GitHub activity <ArrowUpRight size={15}/></a></div>
      <ol className="plan-update-list">{repositoryUpdates.map(update => <li key={update.repo}><time dateTime={update.date}>{dateFormatter.format(new Date(update.date + 'T00:00:00Z'))}</time><a href={update.repo} target="_blank" rel="noreferrer">{update.title}<ArrowUpRight size={15}/></a></li>)}</ol>
      <p className="plan-source-note">Most recently updated repositories in the public GitHub snapshot from 28 December 2026.</p>
    </div>
  </section>
}

export function BlueprintContact() {
  return <footer className="plan-contact" id="contact" aria-labelledby="contact-title">
    <div className="layout">
      <SheetHeading id="contact-title" number="05" title="Contact sheet">For project inquiries and software engineering opportunities.</SheetHeading>
      <div className="plan-contact-sheet">
        <div><h3>{profile.name}</h3><p>{profile.role}</p><p>Kerala, India</p></div>
        <div className="plan-contact-links">
          {profile.email && <a href={'mailto:' + profile.email}><Mail size={17}/><span>Email</span><strong>{profile.email}</strong><ArrowUpRight size={16}/></a>}
          <a href={profile.github} target="_blank" rel="noreferrer"><Github size={17}/><span>GitHub</span><strong>mhdanaso</strong><ArrowUpRight size={16}/></a>
          <a href={profile.linkedin} target="_blank" rel="noreferrer"><Linkedin size={17}/><span>LinkedIn</span><strong>mhdanaso</strong><ArrowUpRight size={16}/></a>
          <a href={base + 'muhammed-anas-resume.pdf'} download="Muhammed-Anas-O-Resume.pdf"><Download size={17}/><span>Résumé</span><strong>PDF</strong><ArrowDown size={16}/></a>
        </div>
      </div>
      <div className="plan-sheet-footer"><span>© {new Date().getFullYear()} {profile.name}</span><a href="#top">Return to cover <ArrowUpRight size={15}/></a></div>
    </div>
  </footer>
}

export function BlueprintCaseStudy({ project, next }) {
  const index = projects.indexOf(project)
  return <main id="main" tabIndex={-1} className="plan-case">
    <div className="layout">
      <a href="#work" className="plan-back"><ArrowLeft size={17}/> Project schematic</a>
      <div className="plan-case-title">
        <div><p className="plan-detail-category">{sheetRef(index)} / {project.year}</p><h1>{project.title}</h1><p>{project.description}</p></div>
        <div className="plan-case-meta"><span>Discipline</span><strong>{project.category}</strong><div className="plan-detail-actions"><a className="button light-button" href={project.repo} target="_blank" rel="noreferrer"><Github size={16}/> Source</a>{project.demo && <a className="button primary" href={project.demo} target="_blank" rel="noreferrer">Live <ArrowUpRight size={16}/></a>}</div></div>
      </div>
      <div className="plan-case-diagram">
        <div>
          <h2>System schematic</h2>
          <ol className="plan-case-flow">{project.architecture.map((item, index) => <li key={item}><span>{item}</span>{index < project.architecture.length - 1 && <ArrowRight size={18} aria-hidden="true"/>}</li>)}</ol>
        </div>
        <div><h2>Technology schedule</h2><ul className="plan-detail-stack">{project.stack.map(tool => <li key={tool}>{tool}</li>)}</ul></div>
      </div>
      {project.screenshot && <figure className="plan-case-figure"><img src={base + 'art/' + project.screenshot} width="1440" height="900" alt={project.title + ' interface'}/><figcaption><span>Interface reference / {project.title}</span>{project.fullScreenshot && <a href={base + 'art/' + project.fullScreenshot} target="_blank" rel="noreferrer">Full screenshot <ArrowUpRight size={15}/></a>}</figcaption></figure>}
      <div className="plan-case-notes">
        <section><h2>Context</h2><p>{project.context}</p></section>
        <section><h2>Implementation</h2><p>{project.approach}</p></section>
        <section><h2>Features</h2><ul>{project.features.map(feature => <li key={feature}>{feature}</li>)}</ul></section>
      </div>
      <ProjectEvidence project={project}/>
      <a className="plan-next-sheet" href={'#project/' + next.slug}><span>Next project / {sheetRef(projects.indexOf(next))}<strong>{next.title}</strong></span><ArrowRight size={23}/></a>
    </div>
  </main>
}
