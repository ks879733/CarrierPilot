export default function JobMatchScore({ score = 0 }) {
  const safeScore = Math.max(0, Math.min(100, Number(score) || 0))
  return (
    <div className="job-match-score" aria-label={`${safeScore}% match`}>
      <span className="job-match-ring" style={{ '--match-score': `${safeScore}%` }}>
        <span>{safeScore}%</span>
      </span>
      <small>resume match</small>
    </div>
  )
}
