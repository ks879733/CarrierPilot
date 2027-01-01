import { useCallback, useEffect, useMemo, useState } from 'react'
import { ArrowRight, BriefcaseBusiness, CircleAlert, FileSearch, RefreshCw, Search, Sparkles } from 'lucide-react'
import { Link } from 'react-router-dom'
import { getMyResumes } from '../../services/resume.api.js'
import { getJobDetails, getJobRecommendations, removeSavedJob, saveJob, syncMultipleJobs } from '../../services/job.api.js'
import { useToast } from '../../context/useToast.js'
import JobCard from '../../components/jobs/JobCard.jsx'
import JobDetailsModal from '../../components/jobs/JobDetailsModal.jsx'
import JobFilters from '../../components/jobs/JobFilters.jsx'
import ResponsiveSelect from '../../components/jobs/ResponsiveSelect.jsx'
import { useQueryClient } from '@tanstack/react-query'
import { careerKeys } from '../../hooks/useCareerQueries.js'

const messageFor = (error, fallback) => error.response?.data?.message || (error.response ? `${fallback} (HTTP ${error.response.status})` : `${fallback} Check that the backend is running and try again.`)
const syncFailure = (response) => {
  const summary = response?.data?.summary
  if (!response?.success || !summary) return response?.message || 'The job synchronization did not complete.'
  const failedSearches = (summary.searches || []).filter((search) => search.error)
  return failedSearches.length ? `Some job searches failed: ${failedSearches.map((search) => search.query).join(', ')}.` : ''
}

export default function JobFinder() {
  const queryClient = useQueryClient()
  const toast = useToast()
  const [resumes, setResumes] = useState([])
  const [resumeLoading, setResumeLoading] = useState(true)
  const [resumeError, setResumeError] = useState('')
  const [resumeId, setResumeId] = useState('')
  const [recommendations, setRecommendations] = useState([])
  const [resumeSkills, setResumeSkills] = useState([])
  const [recommendationTotal, setRecommendationTotal] = useState(0)
  const [hasSearched, setHasSearched] = useState(false)
  const [findLoading, setFindLoading] = useState(false)
  const [searchStage, setSearchStage] = useState('')
  const [recommendationError, setRecommendationError] = useState('')
  const [syncLoading, setSyncLoading] = useState(false)
  const [filters, setFilters] = useState({ type: 'all', city: 'all', minScore: 0, sort: 'match' })
  const [savedJobs, setSavedJobs] = useState({})
  const [saveBusyId, setSaveBusyId] = useState('')
  const [selectedJob, setSelectedJob] = useState(null)
  const [jobDetails, setJobDetails] = useState(null)
  const [detailsLoading, setDetailsLoading] = useState(false)
  const [detailsError, setDetailsError] = useState('')

  const loadResumes = useCallback(async () => {
    setResumeLoading(true)
    setResumeError('')
    try {
      const response = await getMyResumes()
      const list = Array.isArray(response.resume) ? response.resume : []
      setResumes(list)
      setResumeId((current) => list.some((resume) => resume._id === current) ? current : list[0]?._id || '')
    } catch (error) {
      setResumeError(messageFor(error, 'Your resumes could not be loaded.'))
    } finally {
      setResumeLoading(false)
    }
  }, [])

  useEffect(() => {
    let active = true
    getMyResumes().then((response) => {
      if (!active) return
      const list = Array.isArray(response.resume) ? response.resume : []
      setResumes(list)
      setResumeId(list[0]?._id || '')
    }).catch((error) => {
      if (active) setResumeError(messageFor(error, 'Your resumes could not be loaded.'))
    }).finally(() => {
      if (active) setResumeLoading(false)
    })
    return () => { active = false }
  }, [])

  const findJobs = useCallback(async (id = resumeId) => {
    if (!id) return
    setHasSearched(true)
    setFindLoading(true)
    setSearchStage('recommendations')
    setRecommendationError('')
    try {
      const response = await queryClient.fetchQuery({ queryKey: careerKeys.recommendations(id), queryFn: () => getJobRecommendations(id), staleTime: 5 * 60_000 })
      const data = response.data || {}
      setRecommendations(Array.isArray(data.recommendations) ? data.recommendations : [])
      setResumeSkills(Array.isArray(data.resumeSkills) ? data.resumeSkills : [])
      setRecommendationTotal(Number(data.totalJobs) || 0)
      setSavedJobs({})
    } catch (error) {
      setRecommendations([])
      setResumeSkills([])
      setRecommendationTotal(0)
      const message = messageFor(error, 'Job recommendations could not be loaded.')
      setRecommendationError(message)
      toast(message, 'error')
    } finally {
      setFindLoading(false)
      setSearchStage('')
    }
  }, [queryClient, resumeId, toast])

  const refreshJobs = async () => {
    setSyncLoading(true)
    try {
      const response = await syncMultipleJobs()
      const summary = response.data?.summary
      const syncError = syncFailure(response)
      if (syncError) throw new Error(syncError)
      toast(`Job listings refreshed: ${summary.totalFetched || 0} fetched, ${summary.totalInserted || 0} new.`)
      if (resumeId) {
        await queryClient.invalidateQueries({ queryKey: careerKeys.recommendations(resumeId) })
        await findJobs(resumeId)
      }
    } catch (error) {
      toast(error.response?.data?.message || error.message || 'Job listings could not be refreshed.', 'error')
    } finally {
      setSyncLoading(false)
    }
  }

  const openDetails = async (job) => {
    setSelectedJob(job)
    setJobDetails(null)
    setDetailsError('')
    setDetailsLoading(true)
    try {
      const response = await getJobDetails(job.jobId)
      setJobDetails(response.data?.job || null)
    } catch (error) {
      const message = messageFor(error, 'Complete job details could not be loaded.')
      setDetailsError(message)
      toast(message, 'error')
    } finally {
      setDetailsLoading(false)
    }
  }

  const closeDetails = useCallback(() => {
    setSelectedJob(null)
    setJobDetails(null)
    setDetailsError('')
  }, [])

  const toggleSaved = async (job) => {
    const id = job.jobId
    if (!id || saveBusyId) return
    const currentlySaved = Boolean(savedJobs[id])
    setSaveBusyId(id)
    try {
      if (currentlySaved) {
        const response = await removeSavedJob(id)
        setSavedJobs((current) => ({ ...current, [id]: false }))
        queryClient.invalidateQueries({ queryKey: ['saved-jobs'] })
        toast(response.message || 'Saved job removed.')
      } else {
        const response = await saveJob(id)
        setSavedJobs((current) => ({ ...current, [id]: true }))
        queryClient.invalidateQueries({ queryKey: ['saved-jobs'] })
        toast(response.message || 'Job saved.')
      }
    } catch (error) {
      if (error.response?.status === 409) {
        setSavedJobs((current) => ({ ...current, [id]: true }))
        toast('This job was already saved. You can remove it with the Saved button.', 'error')
      } else {
        toast(messageFor(error, currentlySaved ? 'Saved job could not be removed.' : 'Job could not be saved.'), 'error')
      }
    } finally {
      setSaveBusyId('')
    }
  }

  const types = useMemo(() => [...new Set(recommendations.map((job) => job.type).filter(Boolean))].sort(), [recommendations])
  const cities = useMemo(() => [...new Set(recommendations.map((job) => job.city).filter((city) => city && city !== 'Not specified'))].sort(), [recommendations])
  const filteredJobs = useMemo(() => {
    const matches = recommendations.filter((job) => {
      const typeMatch = filters.type === 'all' || (job.type || '').toLowerCase() === filters.type.toLowerCase()
      const cityMatch = filters.city === 'all' || job.city === filters.city
      return typeMatch && cityMatch && (Number(job.matchScore) || 0) >= filters.minScore
    })
    if (filters.sort === 'internship') {
      return [...matches].sort((a, b) => Number((b.type || '').toLowerCase().includes('intern')) - Number((a.type || '').toLowerCase().includes('intern')) || (Number(b.matchScore) || 0) - (Number(a.matchScore) || 0))
    }
    return [...matches].sort((a, b) => (Number(b.matchScore) || 0) - (Number(a.matchScore) || 0))
  }, [recommendations, filters])

  const selectedResume = resumes.find((resume) => resume._id === resumeId)

  return (
    <div className="job-finder-page">
      <header className="job-finder-hero">
        <div className="job-finder-hero-copy">
          <span className="eyebrow"><Sparkles size={13} /> YOUR NEXT STEP</span>
          <h1>Discover your next career opportunity</h1>
          <p>Find internships and jobs that connect with your resume, skills and experience.</p>
          <div className="job-finder-hero-actions">
            <button className="button button-primary" type="button" onClick={() => findJobs()} disabled={!resumeId || findLoading || resumeLoading}>
              {findLoading ? <><span className="job-button-spinner" /> {searchStage === 'sync' ? 'Discovering latest jobs…' : 'Matching your resume…'}</> : <><Search size={15} /> Find jobs</>}
            </button>
            <button className="button button-outline" type="button" onClick={refreshJobs} disabled={syncLoading || findLoading || resumeLoading}>
              {syncLoading ? <><span className="job-button-spinner dark" /> Refreshing listings…</> : <><RefreshCw size={14} /> Refresh listings</>}
            </button>
          </div>
          {findLoading && <p className="job-search-progress" role="status">{searchStage === 'sync' ? 'Discovering the latest job opportunities…' : 'Matching synchronized jobs to your selected resume…'}</p>}
        </div>
        <div className="job-hero-visual"><span className="job-hero-orbit orbit-one" /><span className="job-hero-orbit orbit-two" /><span className="job-hero-icon"><BriefcaseBusiness size={29} /></span><span className="job-hero-spark spark-one"><Sparkles size={15} /></span><span className="job-hero-spark spark-two"><ArrowRight size={14} /></span></div>
      </header>

      <section className="job-resume-panel">
        <div className="job-resume-copy"><span className="job-resume-icon"><FileSearch size={17} /></span><span><strong>Choose a resume</strong><small>{selectedResume?.fileName || 'Recommendations are based on the resume you select.'}</small></span></div>
        <div className="job-resume-select"><span>Resume</span><ResponsiveSelect id="job-resume-select" label="Resume" value={resumeId} onChange={(value) => { setResumeId(value); setRecommendations([]); setRecommendationTotal(0); setRecommendationError(''); setHasSearched(false) }} disabled={resumeLoading || !resumes.length} options={resumes.map((resume) => ({ value: resume._id, label: resume.fileName || 'Resume' }))} /></div>
      </section>

      {resumeLoading ? <section className="job-empty-state"><span className="job-spinner" /><strong>Loading your resumes</strong><p>One moment while we check your workspace.</p></section> : resumeError ? <section className="job-empty-state job-state-error"><CircleAlert size={21} /><strong>Could not load resumes</strong><p>{resumeError}</p><button className="button button-outline" type="button" onClick={loadResumes}>Try again</button></section> : resumes.length === 0 ? <section className="job-empty-state"><span className="job-empty-icon"><FileSearch size={22} /></span><strong>Add a resume to find relevant jobs</strong><p>Your recommendations use the resume you upload to your CareerPilot workspace.</p><Link className="button button-primary" to="/resumes">Go to resume management <ArrowRight size={14} /></Link></section> : null}

      {recommendationError && !resumeLoading && resumes.length > 0 && <section className="job-inline-error" role="alert"><CircleAlert size={17} /><span><strong>Recommendations unavailable</strong><small>{recommendationError}</small></span><button type="button" onClick={() => findJobs()}>Try again</button></section>}

      {recommendations.length > 0 && <>
        <section className="job-results-summary"><div><span className="eyebrow">PERSONALIZED FOR YOU</span><h2>{recommendationTotal} {recommendationTotal === 1 ? 'opportunity' : 'opportunities'} found</h2><p>Based on {selectedResume?.fileName || 'your selected resume'}</p></div><div className="job-summary-skills"><span>Your skills</span><div>{resumeSkills.slice(0, 5).map((skill) => <span key={skill}>{skill}</span>)}{resumeSkills.length > 5 && <span>+{resumeSkills.length - 5}</span>}{!resumeSkills.length && <small>No extracted skills returned</small>}</div></div></section>
        <JobFilters {...filters} types={types} cities={cities} onChange={(key, value) => setFilters((current) => ({ ...current, [key]: value }))} onReset={() => setFilters({ type: 'all', city: 'all', minScore: 0, sort: 'match' })} />
        {findLoading ? <div className="job-card-skeletons" aria-label="Loading recommendations"><i /><i /></div> : filteredJobs.length ? <><div className="job-list-heading"><strong>{filteredJobs.length} matching {filteredJobs.length === 1 ? 'role' : 'roles'}</strong><span>Scores come from your resume analysis</span></div><div className="job-card-list">{filteredJobs.map((job) => <JobCard key={job.jobId} job={job} saved={Boolean(savedJobs[job.jobId])} saveBusy={saveBusyId === job.jobId} onSave={toggleSaved} onDetails={openDetails} />)}</div></> : <section className="job-empty-state job-no-results"><span className="job-empty-icon"><Search size={21} /></span><strong>No jobs match these filters</strong><p>Try a different location, opportunity type or match score.</p><button className="button button-outline" type="button" onClick={() => setFilters({ type: 'all', city: 'all', minScore: 0, sort: 'match' })}>Clear filters</button></section>}
      </>}

      {!recommendationError && hasSearched && !findLoading && resumes.length > 0 && recommendations.length === 0 && recommendationTotal === 0 && <section className="job-empty-state"><span className="job-empty-icon"><BriefcaseBusiness size={22} /></span><strong>No recommendations yet</strong><p>Select a resume and find jobs. If your resume is ready but no matches appear, refresh the job listings and try again.</p><button className="button button-primary" type="button" onClick={() => findJobs()} disabled={!resumeId}><Search size={14} /> Find jobs</button></section>}

      {selectedJob && <JobDetailsModal job={selectedJob} details={jobDetails} loading={detailsLoading} error={detailsError} saved={Boolean(savedJobs[selectedJob.jobId])} saveBusy={saveBusyId === selectedJob.jobId} onSave={toggleSaved} onClose={closeDetails} />}
    </div>
  )
}
