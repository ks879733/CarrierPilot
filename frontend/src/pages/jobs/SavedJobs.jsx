import { ArrowRight, Bookmark, CircleAlert } from 'lucide-react'
import { Link } from 'react-router-dom'

export default function SavedJobs() {
  return (
    <div className="saved-jobs-page">
      <header className="saved-jobs-header">
        <div><span className="eyebrow"><Bookmark size={13} /> YOUR OPPORTUNITIES</span><h1>Saved Jobs</h1><p>Keep track of opportunities you have bookmarked and revisit them whenever you are ready.</p></div>
        <Link className="button button-primary" to="/dashboard/jobs">Explore Jobs <ArrowRight size={14} /></Link>
      </header>
      <section className="saved-jobs-unavailable" role="status">
        <span className="saved-jobs-icon"><CircleAlert size={21} /></span>
        <h2>Your saved jobs can’t be listed yet</h2>
        <p>The backend supports saving and removing a bookmark, but it does not currently provide an endpoint to fetch your saved jobs. This page won’t show placeholder job data.</p>
        <Link className="text-link" to="/dashboard/jobs">Go to Job Finder <ArrowRight size={14} /></Link>
      </section>
    </div>
  )
}
