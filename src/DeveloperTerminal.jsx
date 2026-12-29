import { useLayoutEffect, useRef, useState } from 'react'
import { ArrowRight, ArrowUpRight, ChevronDown, Code2, CornerDownLeft, FileCode, Folder, Github, Terminal as TerminalIcon } from 'lucide-react'
import { profile, projects, skillGroups } from './portfolio'

const base = import.meta.env.BASE_URL
const commands = ['help', 'whoami', 'ls', 'skills', 'cat fieldwork', 'clear']
const sections = ['work', 'about', 'contact']

function commandOutput(command) {
  const [name, ...args] = command.trim().toLowerCase().split(/\s+/)
  const argument = args.join(' ')
  const project = projects.find(item => item.slug === argument || item.title.toLowerCase() === argument)
  switch (name) {
    case 'help':
      return <ul className="terminal-help"><li><code>whoami</code><span>Developer profile</span></li><li><code>ls</code><span>Browse projects</span></li><li><code>skills</code><span>Technical stack</span></li><li><code>cat &lt;project&gt;</code><span>Read project details</span></li><li><code>open &lt;project&gt;</code><span>Open case study</span></li><li><code>cd &lt;section&gt;</code><span>Navigate to work, about or contact</span></li><li><code>github / resume</code><span>Profile and résumé links</span></li><li><code>clear</code><span>Clear output</span></li></ul>
    case 'whoami':
      return <p><strong>{profile.name}</strong><br/>{profile.role}<br/>{profile.education}<br/>{profile.college} · {profile.university}</p>
    case 'ls':
    case 'projects':
      return <ul className="terminal-projects">{projects.map(item => <li key={item.slug}><a href={'#project/' + item.slug}><Folder size={15}/> {item.slug}/ <ArrowRight size={13}/></a><span>{item.category}</span></li>)}</ul>
    case 'skills':
      return <ul className="terminal-help">{skillGroups.map(group => <li key={group.id}><code>{group.title}</code><span>{group.stack.join(', ')}</span></li>)}</ul>
    case 'cat':
      return project ? <div className="terminal-project-detail"><strong>{project.title} — {project.tagline}</strong><p>{project.description}</p><p>Stack: {project.stack.join(', ')}</p><a href={'#project/' + project.slug}>Read case study <ArrowRight size={13}/></a></div> : <p>Project not found. Try <code>ls</code> for available project names.</p>
    case 'open':
      if (project) { window.location.hash = 'project/' + project.slug; return <p>Opening {project.title}…</p> }
      return <p>Project not found. Try <code>open proofpatch</code>.</p>
    case 'cd':
      if (sections.includes(argument)) { window.location.hash = argument; return <p>Opening /{argument}…</p> }
      return <p>Available sections: {sections.join(', ')}.</p>
    case 'github':
      return <a href={profile.github} target="_blank" rel="noreferrer"><Github size={15}/> github.com/mhdanaso <ArrowRight size={13}/></a>
    case 'resume':
      return <a href={base + 'muhammed-anas-resume.pdf'} download="Muhammed-Anas-O-Resume.pdf">Download résumé <ArrowRight size={13}/></a>
    default:
      return <p>Command not found. Type <code>help</code> to see what's available.</p>
  }
}

function ProjectReadme({ project }) {
  return <div className="dev-readme">
    <div className="dev-readme-heading">
      <p className="dev-readme-meta">{project.category} / {project.year}</p>
      <h2>{project.title}</h2>
      <p>{project.description}</p>
    </div>
    <div className="dev-readme-grid">
      <div>
        <h3>Stack</h3>
        <ul className="dev-readme-stack">{project.stack.map(tool => <li key={tool}>{tool}</li>)}</ul>
      </div>
      <div>
        <h3>System overview</h3>
        <ol className="dev-readme-flow">{project.architecture.map(step => <li key={step}>{step}</li>)}</ol>
      </div>
    </div>
    <div className="dev-readme-actions">
      <a className="button primary" href={'#project/' + project.slug}>Case study <ArrowRight size={16}/></a>
      <a className="button light-button" href={project.repo} target="_blank" rel="noreferrer"><Github size={16}/> Source</a>
      {project.demo && <a className="button light-button" href={project.demo} target="_blank" rel="noreferrer">Live <ArrowUpRight size={16}/></a>}
    </div>
  </div>
}

export default function DeveloperTerminal() {
  const [input, setInput] = useState('')
  const [lines, setLines] = useState([])
  const [showWelcome, setShowWelcome] = useState(true)
  const [filesOpen, setFilesOpen] = useState(false)
  const [selectedProject, setSelectedProject] = useState(null)
  const [view, setView] = useState('terminal')
  const [history, setHistory] = useState([])
  const [historyIndex, setHistoryIndex] = useState(0)
  const outputRef = useRef(null)
  const projectTabRef = useRef(null)

  useLayoutEffect(() => {
    const output = outputRef.current
    if (output) output.scrollTop = output.scrollHeight
  }, [lines, view])

  useLayoutEffect(() => {
    if (view === 'project') projectTabRef.current?.focus({ preventScroll: true })
  }, [view, selectedProject])

  function showProject(project) {
    setSelectedProject(project)
    setView('project')
    setFilesOpen(false)
  }

  function run(raw) {
    const command = raw.trim()
    if (!command) return
    setHistory(items => [...items, command])
    setHistoryIndex(history.length + 1)
    setInput('')
    if (command.toLowerCase() === 'clear') {
      setShowWelcome(false)
      setLines([])
      return
    }
    const result = commandOutput(command)
    setLines(items => [...items, { command, result }])
  }

  function handleKey(event) {
    if (event.key !== 'ArrowUp' && event.key !== 'ArrowDown') return
    event.preventDefault()
    const next = Math.max(0, Math.min(history.length, historyIndex + (event.key === 'ArrowUp' ? -1 : 1)))
    setHistoryIndex(next)
    setInput(history[next] || '')
  }

  return <div className="dev-workbench">
    <div className="dev-workbench-bar"><TerminalIcon size={17}/><span>anas@portfolio ~/workspace</span><span className="dev-session"><i/> {projects.length} projects</span></div>
    <div className="dev-workbench-body">
      <aside className="dev-filetree" aria-label="Portfolio project files" data-open={filesOpen}>
        <button className="dev-filetree-toggle" type="button" aria-controls="dev-project-files" aria-expanded={filesOpen} onClick={() => setFilesOpen(value => !value)}>
          <Folder size={17}/><span>Project explorer</span><span className="dev-file-count">{projects.length} projects</span><ChevronDown size={17}/>
        </button>
        <div className="dev-files" id="dev-project-files">
          <div className="dev-filetree-title"><Folder size={15}/> workspace</div>
          <a href="#about"><FileCode size={15}/> about.md</a>
          <div className="dev-filetree-title sub"><Folder size={15}/> projects</div>
          {projects.map(project => <button className="dev-file" type="button" key={project.slug} aria-label={project.slug + '.md'} title={project.title} aria-pressed={view === 'project' && selectedProject?.slug === project.slug} onClick={() => showProject(project)}><Code2 size={15}/><span>{project.slug}</span></button>)}
          <a href="#contact"><FileCode size={15}/> contact.md</a>
        </div>
      </aside>
      <div className="dev-editor">
        <div className="dev-tabbar" role="group" aria-label="Workspace view">
          <button type="button" aria-pressed={view === 'terminal'} onClick={() => setView('terminal')}><TerminalIcon size={15}/> Terminal</button>
          {selectedProject && <button ref={projectTabRef} type="button" aria-pressed={view === 'project'} onClick={() => setView('project')}><FileCode size={15}/> {selectedProject.slug}.md</button>}
        </div>
        {view === 'project' && selectedProject ? <ProjectReadme project={selectedProject}/> : <section className="terminal-panel" aria-label="Interactive portfolio terminal">
        <div className="terminal-output" ref={outputRef} aria-live="polite" aria-relevant="additions text">
          {showWelcome && <div className="terminal-welcome">
            <p className="terminal-prompt">anas@portfolio:~$ <b>whoami</b></p>
            <p><strong>{profile.name}</strong><br/>Full-stack developer · MCA student</p>
            <p>Type <code>help</code> for commands, or open a project from the explorer.</p>
          </div>}
          {lines.map((line, index) => <div className="terminal-entry" key={index}><p className="terminal-prompt">anas@portfolio:~$ <b>{line.command}</b></p><div className="terminal-result">{line.result}</div></div>)}
        </div>
        <form className="terminal-form" onSubmit={event => { event.preventDefault(); run(input) }}>
          <label htmlFor="terminal-command" className="terminal-prompt">$</label>
          <input id="terminal-command" aria-label="Terminal command" value={input} onChange={event => setInput(event.target.value)} onKeyDown={handleKey} placeholder="help" autoComplete="off" autoCapitalize="none" spellCheck={false}/>
          <button type="submit" aria-label="Run command"><CornerDownLeft size={18}/></button>
        </form>
        <div className="terminal-commands" aria-label="Quick commands">
          {commands.map(command => <button key={command} type="button" onClick={() => run(command)}>{command}</button>)}
        </div>
      </section>}
      </div>
    </div>
    <div className="dev-workbench-footer"><span><i/> Portfolio workspace</span><span>Read-only</span></div>
  </div>
}
