import { useEffect } from 'react'
import { ArrowUpRight, BriefcaseBusiness, Building2, CalendarDays, CircleAlert, MapPin, X } from 'lucide-react'
import JobSkills from './JobSkills.jsx'

const display = (value) => value === null || value === undefined || value === '' ? 'Not listed' : value
const dateLabel = (value) => {
  if (!value) return 'Not listed'
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? 'Not listed' : date.toLocaleDateString(undefined, { month: 'long', day: 'numeric', year: 'numeric' })
}

export default function JobDetailsModal({ job, details, loading, error, saved, saveBusy, onSave, onClose }) {
  useEffect(() => {
    const onKeyDown = (event) => { if (event.key === 'Escape') onClose() }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [onClose])

  const item = details || job
  const applicationUrl = item?.applicationUrl || job?.applicationUrl

  return (
    <div className="job-modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose() }}>
      <section className="job-details-modal" role="dialog" aria-modal="true" aria-labelledby="job-details-title">
        <button className="job-modal-close" type="button" aria-label="Close job details" onClick={onClose}><X size={19} /></button>
        {loading ? <div className="job-details-loading" aria-live="polite"><span className="job-spinner" /><strong>Loading job details</strong><p>Getting the full listing from your workspace.</p></div> : error ? <div className="job-details-error" role="alert"><CircleAlert size={22} /><h2>Details could not be loaded</h2><p>{error}</p><p>You can still use the information shown on the recommendation card.</p></div> : null}
        <div className="job-details-content">
          <span className="eyebrow">JOB DETAILS</span>
          <h2 id="job-details-title">{item?.title || 'Job opportunity'}</h2>
          <div className="job-details-company"><Building2 size={15} />{display(item?.company)}</div>
          <div className="job-details-meta"><span><MapPin size={14} />{display(item?.city)}</span><span><BriefcaseBusiness size={14} />{display(item?.type)}</span></div>
          <div className="job-detail-facts">
            <div><span>Experience</span><strong>{display(item?.experienceYears)}</strong></div>
            <div><span>Salary</span><strong>{display(item?.salaryLakhsPerYear)}</strong></div>
            <div><span>Posted</span><strong><CalendarDays size={13} />{dateLabel(item?.posted)}</strong></div>
            <div><span>Government role</span><strong>{item?.government ? 'Yes' : 'No'}</strong></div>
          </div>
          <section className="job-required-skills"><h3>Required skills</h3>{Array.isArray(item?.skills) && item.skills.length ? <div className="job-skill-list">{item.skills.map((skill) => <span className="job-skill missing" key={skill}>{skill}</span>)}</div> : <p>Required skills were not listed by the job source.</p>}</section>
          <section className="job-required-skills"><h3>Your resume match</h3><JobSkills matchingSkills={job?.matchingSkills} missingSkills={job?.missingSkills} /></section>
          <div className="job-details-actions">
            <button className={`job-save-button${saved ? ' is-saved' : ''}`} type="button" disabled={saveBusy} onClick={() => onSave(job)}><span className={saveBusy ? 'job-mini-spinner' : ''} />{saveBusy ? 'Saving…' : saved ? 'Saved job' : 'Save job'}</button>
            {applicationUrl && <a className="button button-primary" href={applicationUrl} target="_blank" rel="noopener noreferrer">Apply now <ArrowUpRight size={14} /></a>}
          </div>
        </div>
      </section>
    </div>
  )
}
