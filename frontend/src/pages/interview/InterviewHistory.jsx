import { useCallback, useEffect, useMemo, useState } from 'react'
import { ArrowRight, CalendarDays, CircleAlert, FileText, History, MessageSquareText, RotateCcw, Trash2 } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import { deleteInterview, getInterviewDetails, getInterviewHistory } from '../../services/interview.api.js'
import { useToast } from '../../context/useToast.js'
import InterviewHistoryDetails from '../../components/interview/InterviewHistoryDetails.jsx'

const dateLabel = (value) => {
  if (!value) return 'Date unavailable'
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? 'Date unavailable' : date.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })
}
const label = (value) => value ? `${value.charAt(0).toUpperCase()}${value.slice(1)}` : 'Not provided'
const errorMessage = (error, fallback) => error.response?.data?.message || (error.response ? `${fallback} (HTTP ${error.response.status})` : `${fallback} Check your connection and try again.`)

export default function InterviewHistory() {
  const toast = useToast()
  const navigate = useNavigate()
  const [interviews, setInterviews] = useState([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const [selected, setSelected] = useState(null)
  const [details, setDetails] = useState(null)
  const [detailsLoading, setDetailsLoading] = useState(false)
  const [detailsError, setDetailsError] = useState('')
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [deleteBusy, setDeleteBusy] = useState(false)

  const loadHistory = useCallback(async () => {
    setLoading(true)
    setLoadError('')
    try {
      const response = await getInterviewHistory()
      setInterviews(Array.isArray(response.interviews) ? response.interviews : [])
    } catch (error) {
      setLoadError(errorMessage(error, 'Interview history could not be loaded.'))
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    let active = true
    getInterviewHistory().then((response) => {
      if (active) setInterviews(Array.isArray(response.interviews) ? response.interviews : [])
    }).catch((error) => {
      if (active) setLoadError(errorMessage(error, 'Interview history could not be loaded.'))
    }).finally(() => {
      if (active) setLoading(false)
    })
    return () => { active = false }
  }, [])

  const completedCount = useMemo(() => interviews.filter((interview) => interview.status === 'completed').length, [interviews])

  const openDetails = async (interview) => {
    setSelected(interview)
    setDetails(null)
    setDetailsError('')
    setDetailsLoading(true)
    try {
      const response = await getInterviewDetails(interview._id)
      setDetails(response.interview || null)
      if (!response.interview) setDetailsError('The server did not return this interview.')
    } catch (error) {
      setDetailsError(errorMessage(error, 'Interview details could not be loaded.'))
    } finally {
      setDetailsLoading(false)
    }
  }

  const closeDetails = useCallback(() => {
    setSelected(null)
    setDetails(null)
    setDetailsError('')
  }, [])

  const confirmDelete = async () => {
    if (!deleteTarget || deleteBusy) return
    setDeleteBusy(true)
    try {
      const response = await deleteInterview(deleteTarget._id)
      setInterviews((current) => current.filter((interview) => interview._id !== deleteTarget._id))
      if (selected?._id === deleteTarget._id) closeDetails()
      toast(response.message || 'Interview history deleted.')
      setDeleteTarget(null)
    } catch (error) {
      toast(errorMessage(error, 'Interview history could not be deleted.'), 'error')
    } finally {
      setDeleteBusy(false)
    }
  }

  return <div className="interview-history-page">
    <header className="interview-history-header">
      <div><span className="eyebrow"><History size={13} /> YOUR PRACTICE JOURNEY</span><h1>Interview history</h1><p>Review your past practice sessions, answers and feedback.</p></div>
      <Link className="button button-primary" to="/interview"><MessageSquareText size={15} /> Start an interview <ArrowRight size={14} /></Link>
    </header>

    <section className="history-metrics" aria-label="Interview history summary">
      <article><span className="history-metric-icon"><FileText size={17} /></span><div><small>TOTAL INTERVIEWS</small><strong>{loading ? '—' : loadError ? '—' : interviews.length}</strong></div></article>
      <article><span className="history-metric-icon completed"><MessageSquareText size={17} /></span><div><small>COMPLETED</small><strong>{loading ? '—' : loadError ? '—' : completedCount}</strong></div></article>
    </section>

    <section className="history-list-section">
      <div className="history-list-heading"><div><span className="eyebrow">YOUR SESSIONS</span><h2>Past interviews</h2></div>{!loading && !loadError && <span>{interviews.length} {interviews.length === 1 ? 'session' : 'sessions'}</span>}</div>
      {loading ? <div className="history-card-skeletons" aria-label="Loading interview history"><i /><i /><i /></div> : loadError ? <div className="history-empty-state history-fetch-error" role="alert"><CircleAlert size={22} /><strong>History could not be loaded</strong><p>{loadError}</p><button className="button button-outline" type="button" onClick={loadHistory}><RotateCcw size={14} /> Try again</button></div> : interviews.length === 0 ? <div className="history-empty-state"><span className="history-empty-icon"><MessageSquareText size={22} /></span><strong>No interviews yet</strong><p>Start your first AI mock interview to track your preparation and performance.</p><Link className="button button-primary" to="/interview">Start interview <ArrowRight size={14} /></Link></div> : <div className="history-card-list">{interviews.map((interview) => <article className="history-card" key={interview._id}>
        <span className="history-card-icon"><MessageSquareText size={18} /></span>
        <div className="history-card-main"><div className="history-card-title"><h3>{label(interview.interviewType)} interview</h3><span className={`history-status ${interview.status === 'completed' ? 'completed' : 'in-progress'}`}>{label(interview.status)}</span></div>
          <div className="history-card-meta"><span>{label(interview.difficulty)} difficulty</span><span><MessageSquareText size={12} />{interview.totalQuestions ?? '—'} questions</span><span><CalendarDays size={12} />{dateLabel(interview.createdAt)}</span>{interview.resume?.fileName && <span><FileText size={12} />{interview.resume.fileName}</span>}</div>
          {interview.status === 'completed' && typeof interview.finalReport?.overallScore === 'number' && <span className="history-score">Overall score <strong>{interview.finalReport.overallScore} / 100</strong></span>}
        </div>
        <div className="history-card-actions"><button className="button button-outline" type="button" onClick={() => openDetails(interview)}>View details <ArrowRight size={13} /></button><button className="history-delete-button" type="button" aria-label={`Delete ${label(interview.interviewType)} interview from ${dateLabel(interview.createdAt)}`} onClick={() => setDeleteTarget(interview)}><Trash2 size={15} /></button></div>
      </article>)}</div>}
    </section>

    {selected && <InterviewHistoryDetails interview={details || selected} loading={detailsLoading} error={detailsError} onClose={closeDetails} onStartAgain={() => navigate('/interview')} />}
    {deleteTarget && <div className="history-dialog-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget && !deleteBusy) setDeleteTarget(null) }}><section className="history-delete-dialog" role="alertdialog" aria-modal="true" aria-labelledby="history-delete-title" aria-describedby="history-delete-copy"><span className="history-delete-icon"><Trash2 size={18} /></span><h2 id="history-delete-title">Delete this interview?</h2><p id="history-delete-copy">This interview history entry and its saved answers and report will be permanently deleted.</p><div><button className="button button-outline" type="button" onClick={() => setDeleteTarget(null)} disabled={deleteBusy}>Keep history</button><button className="button button-danger" type="button" onClick={confirmDelete} disabled={deleteBusy}>{deleteBusy ? <><span className="dark-spinner" /> Deleting…</> : 'Delete interview'}</button></div></section></div>}
  </div>
}
