import { useEffect } from 'react'
import { CalendarDays, CircleAlert, Clock3, FileText, X } from 'lucide-react'
import { InterviewReport } from '../../pages/interview/Interview.jsx'

const label = (value) => value ? `${value.charAt(0).toUpperCase()}${value.slice(1)}` : 'Not provided'
const dateLabel = (value) => {
  if (!value) return 'Date unavailable'
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? 'Date unavailable' : date.toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' })
}
const strings = (value) => Array.isArray(value) ? value.filter((item) => typeof item === 'string' && item.trim()) : []

export default function InterviewHistoryDetails({ interview, loading, error, onClose, onStartAgain }) {
  useEffect(() => {
    const closeOnEscape = (event) => { if (event.key === 'Escape') onClose() }
    window.addEventListener('keydown', closeOnEscape)
    return () => window.removeEventListener('keydown', closeOnEscape)
  }, [onClose])

  return (
    <div className="history-modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose() }}>
      <section className="history-details-modal" role="dialog" aria-modal="true" aria-labelledby="history-detail-title">
        <button className="history-modal-close" type="button" aria-label="Close interview details" onClick={onClose}><X size={18} /></button>
        {loading ? <div className="history-detail-state"><span className="history-spinner" /><strong>Loading interview details</strong><p>Getting the saved interview report.</p></div> : error ? <div className="history-detail-state history-detail-error" role="alert"><CircleAlert size={22} /><strong>Interview details unavailable</strong><p>{error}</p></div> : interview && <>
          <header className="history-detail-header">
            <span className="eyebrow"><FileText size={13} /> INTERVIEW DETAILS</span>
            <h2 id="history-detail-title">{label(interview.interviewType)} interview</h2>
            <div className="history-detail-meta"><span>{label(interview.difficulty)} difficulty</span><span className={`history-status ${interview.status === 'completed' ? 'completed' : 'in-progress'}`}>{label(interview.status)}</span><span><CalendarDays size={13} />{dateLabel(interview.createdAt)}</span></div>
          </header>

          <section className="history-question-list">
            <div className="history-section-heading"><h3>Questions and answers</h3><span>{Array.isArray(interview.questions) ? interview.questions.length : 0} recorded</span></div>
            {Array.isArray(interview.questions) && interview.questions.length ? interview.questions.map((item, index) => <article className="history-question-card" key={`${interview._id}-question-${index}`}>
              <div className="history-question-title"><span>Question {index + 1}</span>{typeof item.evaluation?.score === 'number' && <strong>{item.evaluation.score} / 10</strong>}</div>
              <h4>{item.question || 'Question text unavailable'}</h4>
              <span className="history-answer-label">Your answer</span>
              <p>{item.userAnswer || 'No answer was recorded.'}</p>
              {item.evaluation && <div className="history-evaluation"><strong>AI feedback</strong>{item.evaluation.feedback && <p>{item.evaluation.feedback}</p>}
                {strings(item.evaluation.strengths).length > 0 && <div><span>Strengths</span><ul>{strings(item.evaluation.strengths).map((strength, strengthIndex) => <li key={`strength-${strengthIndex}`}>{strength}</li>)}</ul></div>}
                {strings(item.evaluation.improvements).length > 0 && <div><span>Improvements</span><ul>{strings(item.evaluation.improvements).map((improvement, improvementIndex) => <li key={`improvement-${improvementIndex}`}>{improvement}</li>)}</ul></div>}
              </div>}
            </article>) : <p className="history-no-questions">No question details were saved for this interview.</p>}
          </section>

          {interview.finalReport && <InterviewReport report={interview.finalReport} onStartAgain={onStartAgain} />}
          {interview.status === 'in-progress' && <div className="history-progress-note"><Clock3 size={16} /><span><strong>This interview is still in progress.</strong><small>The backend saved the answers shown above. The current session cannot be resumed from this history view.</small></span></div>}
        </>}
      </section>
    </div>
  )
}
