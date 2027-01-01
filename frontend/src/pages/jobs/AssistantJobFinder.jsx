import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Activity, ArrowUpRight, BriefcaseBusiness, ChevronDown, FileText, MapPin, RefreshCw, Search, Sparkles, Target } from 'lucide-react'
import { Link } from 'react-router-dom'
import { searchJobsWithAssistant } from '../../services/job.api.js'
import { careerKeys, useResumesQuery } from '../../hooks/useCareerQueries.js'

const stages = ['Understanding your resume', 'Identifying relevant skills', 'Generating job search queries', 'Searching opportunities across the web', 'Matching jobs with your profile', 'Preparing personalized recommendations']
const list = (value) => Array.isArray(value) ? value.filter((item) => typeof item === 'string' && item.trim()) : []
const show = (value) => typeof value === 'string' && value.trim()

function JobResult({ job, index }) {
  const score = Number.isFinite(job.matchScore) ? Math.max(0, Math.min(100, job.matchScore)) : null
  const skills = list(job.matchingSkills)
  const missing = list(job.missingSkills)
  return <article className="assistant-job-card">
    <div className="assistant-job-top"><span className="assistant-job-index">{String(index + 1).padStart(2, '0')}</span><div className="assistant-job-title"><h3>{job.title || 'Untitled role'}</h3>{show(job.companyInformation?.companyName) && <p>{job.companyInformation.companyName}</p>}</div>{score !== null && <span className={`assistant-match ${score >= 75 ? 'high' : score >= 50 ? 'mid' : 'low'}`}><Target size={14} /> {score}% match</span>}</div>
    {show(job.content) && <p className="assistant-job-description">{job.content}</p>}
    <div className="assistant-job-meta">{show(job.location) && <span><MapPin size={14} />{job.location}</span>}{show(job.source) && <span><BriefcaseBusiness size={14} />{job.source}</span>}</div>
    {(skills.length > 0 || missing.length > 0) && <div className="assistant-skill-groups">{skills.length > 0 && <div><strong>Matching skills</strong><div className="assistant-chips">{skills.map((skill) => <span className="skill-chip matched" key={skill}>{skill}</span>)}</div></div>}{missing.length > 0 && <div><strong>Other resume skills</strong><div className="assistant-chips">{missing.map((skill) => <span className="skill-chip" key={skill}>{skill}</span>)}</div></div>}</div>}
    <div className="assistant-job-actions">{show(job.url) && <a className="button button-outline" href={job.url} target="_blank" rel="noreferrer">Source <ArrowUpRight size={14} /></a>}{show(job.applicationUrl) && <a className="button button-primary" href={job.applicationUrl} target="_blank" rel="noreferrer">Apply now <ArrowUpRight size={14} /></a>}</div>
  </article>
}

export default function AssistantJobFinder() {
  const [resumeId, setResumeId] = useState('')
  const resumesQuery = useResumesQuery()
  const searchQuery = useQuery({ queryKey: careerKeys.assistantJobs(resumeId), queryFn: () => searchJobsWithAssistant(resumeId), enabled: false, staleTime: 5 * 60_000, gcTime: 30 * 60_000, retry: false })
  const resumes = resumesQuery.data || []
  const loading = resumesQuery.isPending
  const busy = searchQuery.isFetching
  const result = searchQuery.data?.data || null
  const error = resumesQuery.isError ? 'Your resumes could not be loaded.' : searchQuery.isError ? searchQuery.error?.response?.data?.message || 'The job search agent could not return results. Try again.' : ''
  const runSearch = () => { if (resumeId) searchQuery.refetch() }
  const jobs = Array.isArray(result?.jobs) ? result.jobs : []
  return <div className="assistant-finder-page">
    <header className="assistant-finder-hero"><div><span className="eyebrow"><Sparkles size={14} /> CAREERPILOT AGENT</span><h1>Find jobs using AI</h1><p>Your agent reads your resume, searches the web, and brings relevant opportunities together.</p></div><span className="assistant-hero-mark"><Search size={22} /></span></header>
    <section className="assistant-search-panel"><div className="assistant-panel-copy"><span className="assistant-select-icon"><FileText size={18} /></span><div><h2>Choose your resume</h2><p>Search results are grounded in the resume you select.</p></div></div>
      {loading ? <div className="select-skeleton" /> : resumesQuery.isError ? <div className="analyzer-inline-error">{error} <button className="text-link" onClick={() => resumesQuery.refetch()}>Try again</button></div> : resumes.length ? <div className="assistant-search-controls"><label className="analyzer-select-wrap"><FileText size={16} /><select value={resumeId} onChange={(event) => setResumeId(event.target.value)} aria-label="Select a resume"><option value="">Select a resume</option>{resumes.map((resume) => <option key={resume._id} value={resume._id}>{resume.fileName || 'Resume'}</option>)}</select><ChevronDown size={15} /></label><button className="button button-primary" disabled={!resumeId || busy} onClick={runSearch}>{busy ? <><span className="button-spinner" /> Finding jobs…</> : result ? <><RefreshCw size={15} /> Refresh search</> : <><Sparkles size={15} /> Find jobs using AI</>}</button></div> : <div className="assistant-no-resumes"><p>Upload a resume to start your personalized search.</p><Link className="text-link" to="/resumes">Manage resumes <ArrowUpRight size={14} /></Link></div>}
    </section>
    {busy && <section className="assistant-processing" aria-live="polite"><div className="assistant-processing-icon"><Activity size={20} /></div><div><span className="eyebrow">YOUR AI JOB FINDING AGENT IS WORKING</span><h2>Finding roles that fit your experience</h2><div className="assistant-stage-list">{stages.map((stage, index) => <span key={stage} className={index === 0 ? 'active' : ''}><i />{stage}</span>)}</div></div></section>}
    {searchQuery.isError && <section className="assistant-state error"><Sparkles size={18} /><div><h2>Search couldn’t be completed</h2><p>{error}</p></div><button className="button button-outline" onClick={runSearch}>Retry search</button></section>}
    {result && !busy && <section className="assistant-results"><div className="assistant-results-heading"><div><span className="eyebrow">PERSONALIZED RESULTS</span><h2>{Number.isFinite(result.totalJobs) ? `${result.totalJobs} opportunities found` : 'Job opportunities'}</h2><p>Recommendations returned by the job search agent.</p></div>{list(result.searchQueries).length > 0 && <details className="assistant-queries"><summary><Search size={14} /> Search queries <ChevronDown size={14} /></summary><ul>{list(result.searchQueries).map((query) => <li key={query}>{query}</li>)}</ul></details>}</div>
      {jobs.length ? <div className="assistant-job-list">{jobs.map((job, index) => <JobResult key={`${job.url || job.applicationUrl || job.title}-${index}`} job={job} index={index} />)}</div> : <div className="assistant-state"><BriefcaseBusiness size={20} /><div><h2>No recommendations returned</h2><p>The agent did not find matching opportunities for this resume.</p></div></div>}</section>}
    {!resumeId && !loading && resumes.length > 0 && <div className="assistant-state"><Target size={20} /><div><h2>Start with a resume</h2><p>Select a resume to run a personalized search across the web.</p></div></div>}
  </div>
}
