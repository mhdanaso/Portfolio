import { ArrowUpRight } from 'lucide-react'

export function ProjectEvidence({ project }) {
  if (!project.evidence?.length) return null
  return <section className="project-evidence" aria-label="Project screenshots and evidence">
    <h2>Project evidence</h2>
    <ul>{project.evidence.map(item => <li key={item.label}>
      <a href={item.image ? import.meta.env.BASE_URL + 'art/' + item.image : item.href} target="_blank" rel="noreferrer">{item.label}<ArrowUpRight size={15}/></a>
    </li>)}</ul>
  </section>
}
