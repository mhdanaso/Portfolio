import { useState } from 'react'
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUpRight, Code2, Download, FileCode, FileText, Folder, Github, Linkedin, Mail, Search } from 'lucide-react'
import { profile, projects, projectIndex, journeyEntries, skillGroups } from './portfolio'
import { ProjectEvidence } from './ProjectEvidence'

const base = import.meta.env.BASE_URL
const entries = [...projects, ...projectIndex.filter(project => !project.slug)]

function RepositoryRow({ entry }) {
  return <article className="dev-repo-row">
    <div className="dev-repo-icon" aria-hidden="true">{entry.slug ? <Folder size={20}/> : <Code2 size={20}/>}</div>
    <div className="dev-repo-description">
      <h3><a href={entry.slug ? '#project/' + entry.slug : entry.repo} target={entry.slug ? undefined : '_blank'} rel={entry.slug ? undefined : 'noreferrer'}>{entry.title}</a></h3>
      {entry.description && <p>{entry.description}</p>}
      <ul className="dev-repo-stack">{(entry.stack || [entry.category]).slice(0, 4).map(tool => <li key={tool}>{tool}</li>)}</ul>
    </div>
    <div className="dev-repo-actions">
      {entry.slug && <a href={'#project/' + entry.slug} aria-label={'Case study for ' + entry.title}><FileText size={16}/><span>Read</span></a>}
      <a href={entry.repo} target="_blank" rel="noreferrer" aria-label={'Source for ' + entry.title}><Github size={16}/><span>Source</span></a>
      {entry.demo && <a href={entry.demo} target="_blank" rel="noreferrer" aria-label={'Live project ' + entry.title}><ArrowUpRight size={16}/><span>Live</span></a>}
    </div>
  </article>
}

export function DeveloperWork() {
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState('all')
  const search = query.trim().toLowerCase()
  const results = entries.filter(entry =>
    (filter === 'all' || (filter === 'case' ? Boolean(entry.slug) : !entry.slug)) &&
    [entry.title, entry.description, entry.category, ...(entry.stack || [])].filter(Boolean).join(' ').toLowerCase().includes(search)
  )

  return <section className="dev-directory-section" id="work" aria-labelledby="work-title">
    <div className="layout">
      <div className="dev-section-title"><p className="dev-path"><span>~/</span> portfolio</p><h2 id="work-title">Repository index<span className="accent-period">.</span></h2></div>
      <div className="dev-repository-index" id="archive">
        <div className="dev-repo-toolbar">
          <label className="dev-search"><Search size={19}/><input value={query} onChange={event => setQuery(event.target.value)} placeholder="Search projects, technologies…" aria-label="Search repositories" type="search"/></label>
          <div className="dev-repo-filters" role="group" aria-label="Filter repositories">{[['all','All'],['case','Case studies'],['repo','Source only']].map(([value,label]) => <button key={value} type="button" aria-pressed={filter === value} onClick={() => setFilter(value)}>{label}</button>)}</div>
        </div>
        <div className="dev-repo-status"><span aria-live="polite">{results.length} {results.length === 1 ? 'project' : 'projects'}</span><a href={profile.github + '?tab=repositories'} target="_blank" rel="noreferrer">GitHub repositories <ArrowUpRight size={15}/></a></div>
        <div className="dev-repo-list">{results.length ? results.map(entry => <RepositoryRow key={entry.repo} entry={entry}/>) : <p className="dev-repo-empty">No projects match your search.</p>}</div>
      </div>
    </div>
  </section>
}

export function DeveloperProfile() {
  return <section className="dev-document-section" id="about" aria-labelledby="about-title">
    <div className="layout">
      <div className="dev-section-title"><p className="dev-path"><span>~/</span> profile</p><h2 id="about-title">About<span className="accent-period">.</span></h2></div>
      <div className="dev-profile-document">
        <div className="dev-document-bar"><FileText size={17}/><span>README.md</span></div>
        <div className="dev-profile-content">
          <div className="dev-profile-identity">
            <img src={base + 'art/portrait-anas.jpg'} width="1254" height="1254" loading="lazy" decoding="async" alt="Muhammed Anas O"/>
            <div><h3>{profile.name}</h3><p>{profile.role}</p><a href={profile.github} target="_blank" rel="noreferrer"><Github size={16}/> @mhdanaso</a></div>
          </div>
          <div className="dev-profile-copy"><h3>Overview</h3><p>I build full-stack applications and explore backend engineering, interface development, machine learning and smart-contract workflows.</p><p>Currently pursuing the Master of Computer Applications at {profile.college}, under the {profile.university}.</p><a className="button light-button" href={base + 'muhammed-anas-resume.pdf'} download="Muhammed-Anas-O-Resume.pdf">Download résumé <Download size={16}/></a></div>
        </div>
        <div className="dev-history" id="journey"><h3>Education & project history</h3><ol>{journeyEntries.map(entry => <li key={entry.title}><span>{entry.period}</span><div><h4>{entry.title}</h4><p>{entry.detail}</p></div></li>)}</ol></div>
      </div>
    </div>
  </section>
}

export function DeveloperStack() {
  return <section className="dev-document-section dev-stack-section" id="skills" aria-labelledby="dev-skills-title">
    <div className="layout">
      <div className="dev-section-title"><p className="dev-path"><span>~/</span> stack</p><h2 id="dev-skills-title">Technical stack<span className="accent-period">.</span></h2></div>
      <div className="dev-stack-document">
        <div className="dev-document-bar"><Code2 size={17}/><span>stack.json</span></div>
        <div className="dev-stack-content">
          {skillGroups.map(group => <div className="dev-stack-record" key={group.id}>
            <code className="dev-stack-key">"{group.id}"</code>
            <div><ul className="dev-stack-value" aria-label={group.title + ' technologies'}>{group.stack.map(tool => <li key={tool}><code>{tool}</code></li>)}</ul><p>{group.text}</p><small>Projects: {group.examples.join(' / ')}</small></div>
          </div>)}
        </div>
      </div>
    </div>
  </section>
}

export function DeveloperContact() {
  return <footer className="dev-contact" id="contact" aria-labelledby="contact-title">
    <div className="layout">
      <div className="dev-section-title"><p className="dev-path"><span>~/</span> contact</p><h2 id="contact-title">Get in touch<span className="accent-period">.</span></h2><p>Open to software engineering projects and opportunities.</p></div>
      <div className="dev-contact-directory">
        {profile.email && <a href={'mailto:' + profile.email}><Mail size={19}/><span>Email</span><code>{profile.email}</code><ArrowUpRight size={17}/></a>}
        <a href={profile.github} target="_blank" rel="noreferrer"><Github size={19}/><span>GitHub</span><code>github.com/mhdanaso</code><ArrowUpRight size={17}/></a>
        <a href={profile.linkedin} target="_blank" rel="noreferrer"><Linkedin size={19}/><span>LinkedIn</span><code>linkedin.com/in/mhdanaso</code><ArrowUpRight size={17}/></a>
        <a href={base + 'muhammed-anas-resume.pdf'} download="Muhammed-Anas-O-Resume.pdf"><Download size={19}/><span>Résumé</span><code>PDF</code><ArrowDown size={17}/></a>
      </div>
      <div className="dev-page-footer"><span>© {new Date().getFullYear()} {profile.name}</span><a href="#top">cd ~ <ArrowUpRight size={15}/></a></div>
    </div>
  </footer>
}

export function DeveloperCaseStudy({ project, next }) {
  return <main className="dev-case-page" id="main" tabIndex={-1}>
    <div className="layout">
      <a className="dev-case-back" href="#work"><ArrowLeft size={17}/> Repository index</a>
      <div className="dev-case-repo">
        <div className="dev-document-bar"><Folder size={17}/><span>projects / {project.slug}</span><span className="dev-case-bar-end">README.md</span></div>
        <div className="dev-case-heading">
          <div><p className="dev-path">{project.category} / {project.year}</p><h1>{project.title}</h1><p>{project.description}</p></div>
          <div className="dev-case-links"><a className="button light-button" href={project.repo} target="_blank" rel="noreferrer"><Github size={17}/> Source</a>{project.demo && <a className="button primary" href={project.demo} target="_blank" rel="noreferrer">Live <ArrowUpRight size={16}/></a>}</div>
        </div>
        <div className="dev-case-document">
          <div className="dev-case-main">
            <section><h2>Context</h2><p>{project.context}</p></section>
            <section><h2>Implementation</h2><p>{project.approach}</p></section>
            {project.screenshot && <figure className="dev-case-preview"><img src={base + 'art/' + project.screenshot} alt={project.title + ' interface'} width="1440" height="900"/><figcaption>{project.title} interface{project.fullScreenshot && <a href={base + 'art/' + project.fullScreenshot} target="_blank" rel="noreferrer">Full screenshot <ArrowUpRight size={15}/></a>}</figcaption></figure>}
            <section><h2>Features</h2><ul>{project.features.map(feature => <li key={feature}>{feature}</li>)}</ul></section>
            <ProjectEvidence project={project}/>
          </div>
          <aside className="dev-case-sidebar">
            <section><h2>Dependencies</h2><ul className="dev-case-stack">{project.stack.map(tool => <li key={tool}><code>{tool}</code></li>)}</ul></section>
            <section><h2>System overview</h2><ol className="dev-case-flow">{project.architecture.map(item => <li key={item}>{item}</li>)}</ol></section>
          </aside>
        </div>
      </div>
      <a className="dev-case-next" href={'#project/' + next.slug}><FileCode size={21}/><span>Next project<strong>{next.slug}.md</strong></span><ArrowRight size={20}/></a>
    </div>
  </main>
}
