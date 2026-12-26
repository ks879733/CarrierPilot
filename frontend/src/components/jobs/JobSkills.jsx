import { Check, Plus } from 'lucide-react'

export default function JobSkills({ matchingSkills = [], missingSkills = [] }) {
  return (
    <div className="job-skills-grid">
      <section className="job-skill-group">
        <h3><Check size={13} /> Skills you match</h3>
        {matchingSkills.length ? <div className="job-skill-list">{matchingSkills.map((skill) => <span className="job-skill matched" key={skill}>{skill}</span>)}</div> : <span className="job-no-skills">No matching skills listed</span>}
      </section>
      <section className="job-skill-group">
        <h3><Plus size={13} /> Skills to build</h3>
        {missingSkills.length ? <div className="job-skill-list">{missingSkills.map((skill) => <span className="job-skill missing" key={skill}>{skill}</span>)}</div> : <span className="job-no-skills">No additional skills listed</span>}
      </section>
    </div>
  )
}
