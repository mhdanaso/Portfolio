import { useRef, useState } from 'react'
import { ArrowRight, RotateCcw, Route, Sparkles } from 'lucide-react'

const size = 6
const cells = Array.from({ length: size * size }, (_, index) => index)
const initialWalls = [8, 14, 15, 16, 22, 27]
const end = cells.length - 1

function findPath(walls) {
  const queue = [0]
  const previous = new Map([[0, null]])
  for (let cursor = 0; cursor < queue.length; cursor++) {
    const current = queue[cursor]
    if (current === end) break
    const row = Math.floor(current / size)
    const col = current % size
    const neighbors = [
      row > 0 ? current - size : -1, row < size - 1 ? current + size : -1,
      col > 0 ? current - 1 : -1, col < size - 1 ? current + 1 : -1,
    ]
    for (const next of neighbors) {
      if (next < 0 || walls.has(next) || previous.has(next)) continue
      previous.set(next, current)
      queue.push(next)
    }
  }
  if (!previous.has(end)) return []
  const path = []
  for (let node = end; node !== null; node = previous.get(node)) path.unshift(node)
  return path
}

function PathLab() {
  const [walls, setWalls] = useState(new Set(initialWalls))
  const [path, setPath] = useState(null)
  const [focus, setFocus] = useState(1)
  const grid = useRef([])
  const toggle = (index) => {
    const changed = new Set(walls)
    if (changed.has(index)) changed.delete(index)
    else changed.add(index)
    setWalls(changed)
    setPath(null)
  }
  function moveFocus(event, index) {
    const offsets = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -size, ArrowDown: size }
    if (!(event.key in offsets)) return
    event.preventDefault()
    let next = Math.min(end - 1, Math.max(1, index + offsets[event.key]))
    setFocus(next)
    grid.current[next]?.focus()
  }

  return <article className="lab-card path-lab">
    <div className="lab-card-head"><span className="lab-icon"><Route size={24} /></span><span className="lab-kind">Algorithms · BFS</span></div>
    <h3>Find a way through.</h3>
    <p>Place obstacles and find the shortest route in a six-by-six grid.</p>
    <div className="path-board" aria-label="Pathfinding grid">
      {cells.map(index => {
        const endpoint = index === 0 || index === end
        const blocked = walls.has(index)
        const routed = path?.includes(index)
        return endpoint ? <span key={index} className="path-cell endpoint" aria-label={index === 0 ? 'Start' : 'Finish'}>{index === 0 ? 'S' : 'F'}</span> :
          <button key={index} ref={element => { grid.current[index] = element }} className={'path-cell ' + (blocked ? 'blocked' : routed ? 'routed' : '')}
            type="button" aria-label={'Row ' + (Math.floor(index / size) + 1) + ', column ' + (index % size + 1) + (blocked ? ', obstacle' : ', open')}
            aria-pressed={blocked} tabIndex={focus === index ? 0 : -1} onFocus={() => setFocus(index)} onKeyDown={event => moveFocus(event, index)}
            onClick={() => toggle(index)} style={routed ? { '--route-delay': path.indexOf(index) * 40 + 'ms' } : undefined} />
      })}
    </div>
    <div className="lab-actions"><button className="button lab-primary" onClick={() => setPath(findPath(walls))}>Find route <ArrowRight size={16} /></button>
      <button className="button lab-secondary" onClick={() => { setWalls(new Set(initialWalls)); setPath(null) }}><RotateCcw size={15} /> Reset</button></div>
    <p className="lab-result" aria-live="polite">{path === null ? 'Tap a cell to add or remove an obstacle.' : path.length ? 'Shortest route: ' + (path.length - 1) + ' moves.' : 'No route. Try removing an obstacle.'}</p>
  </article>
}

const training = {
  'Product issue': ['application crashes error bug', 'checkout failing payment broken', 'server timeout loading error', 'button does not work problem'],
  'Account access': ['forgot password login account', 'reset email access locked', 'sign in authentication credentials', 'account verification login'],
  'General question': ['how guide documentation help', 'pricing plan information cost', 'hello question features', 'can you explain usage information'],
}
const words = input => input.toLowerCase().match(/[a-z]+/g) || []

function classify(input) {
  const vocabulary = new Set(Object.values(training).flatMap(samples => samples.flatMap(words)))
  const tokens = words(input).filter(word => vocabulary.has(word))
  if (!tokens.length) return null
  const scores = Object.entries(training).map(([label, samples]) => {
    const terms = samples.flatMap(words)
    const score = tokens.reduce((sum, token) => sum + Math.log((terms.filter(word => word === token).length + 1) / (terms.length + vocabulary.size)), 0)
    return { label, score }
  })
  const largest = Math.max(...scores.map(item => item.score))
  const total = scores.reduce((sum, item) => sum + Math.exp(item.score - largest), 0)
  return scores.map(item => ({ label: item.label, weight: Math.exp(item.score - largest) / total })).sort((a, b) => b.weight - a.weight)
}

function SignalLab() {
  const [input, setInput] = useState('My application crashes on checkout')
  const [result, setResult] = useState(undefined)
  return <article className="lab-card ai-lab">
    <div className="lab-card-head"><span className="lab-icon"><Sparkles size={24} /></span><span className="lab-kind">Machine learning · Naive Bayes</span></div>
    <h3>Make sense of a signal.</h3>
    <p>Try a tiny text classifier trained on example support requests.</p>
    <form className="classifier-form" onSubmit={event => { event.preventDefault(); setResult(classify(input)) }}>
      <label htmlFor="signal-input">Example issue</label>
      <textarea id="signal-input" maxLength={280} rows={3} value={input} onChange={event => { setInput(event.target.value); setResult(undefined) }} placeholder="Describe an issue…" required />
      <div className="example-buttons">{['I forgot my password', 'The payment button fails', 'What plans are available?'].map(example => <button type="button" key={example} onClick={() => { setInput(example); setResult(undefined) }}>{example}</button>)}</div>
      <button type="submit" className="button lab-primary">Classify text <ArrowRight size={16} /></button>
    </form>
    <div className="signal-result" aria-live="polite">
      {result === undefined ? <p className="lab-result">Enter a message and classify it to see the prediction.</p> : result === null ? <p>No known terms in this message. Try an example above.</p> :
        result.map(item => <div className="score-row" key={item.label}><span>{item.label}</span><div className="score-track"><div style={{ width: Math.round(item.weight * 100) + '%' }} /></div><b>{Math.round(item.weight * 100)}%</b></div>)}
    </div>
    <p className="lab-foot">Local demonstration model · sample training data.</p>
  </article>
}

export default function Playground() {
  return <section className="lab-section" id="lab" aria-labelledby="lab-title">
    <div className="layout">
      <div className="section-heading lab-heading"><div><p className="kicker">The lab</p><h2 id="lab-title">Play with ideas.</h2></div><p>Two small experiments in code and machine learning. Try them right here.</p></div>
      <div className="lab-grid"><PathLab /><SignalLab /></div>
    </div>
  </section>
}

