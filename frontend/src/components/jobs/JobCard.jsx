import { ArrowUpRight, Bookmark, Building2, MapPin, Sparkles } from 'lucide-react'
import JobMatchScore from './JobMatchScore.jsx'
import JobSkills from './JobSkills.jsx'

const label = (value, fallback = 'Not listed') => value || fallback

export default function JobCard({ job, saved, saveBusy, onSave, onDetails }) {
  return (
    <article className="job-card">
      <div className="job-card-top">
        <div className="job-card-heading">
          <span className="job-company-mark"><Building2 size={18} /></span>
          <div className="job-title-block">
            <h2>{label(job.title, 'Untitled role')}</h2>
            <span className="job-company">{label(job.company)}</span>
          </div>
        </div>
        <JobMatchScore score={job.matchScore} />
      </div>

      <div className="job-meta-row">
        <span><MapPin size={14} />{label(job.city)}</span>
        <span className="job-type-pill">{label(job.type)}</span>
        <span className="job-match-note"><Sparkles size={13} />Matched to your resume</span>
      </div>

      <JobSkills matchingSkills={job.matchingSkills} missingSkills={job.missingSkills} />

      <div className="job-card-actions">
        <button className="button button-outline" type="button" onClick={() => onDetails(job)}>View details <ArrowUpRight size={14} /></button>
        <div className="job-card-secondary-actions">
          <button className={`job-save-button${saved ? ' is-saved' : ''}`} type="button" onClick={() => onSave(job)} disabled={saveBusy} aria-pressed={saved}>
            {saveBusy ? <span className="job-mini-spinner" /> : <Bookmark size={15} fill={saved ? 'currentColor' : 'none'} />}
            {saved ? 'Saved' : 'Save job'}
          </button>
          {job.applicationUrl && <a className="button button-primary" href={job.applicationUrl} target="_blank" rel="noopener noreferrer">Apply now <ArrowUpRight size={14} /></a>}
        </div>
      </div>
    </article>
  )
}
