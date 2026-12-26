import { useEffect, useState } from "react";
import {
  ArrowRight,
  BriefcaseBusiness,
  CalendarDays,
  Check,
  Clock3,
  FileSearch,
  FileText,
  MapPin,
  MessageSquareText,
  Sparkles,
  Target,
  UserRound,
} from "lucide-react";
import { Link } from "react-router-dom";
import { getMyResumes } from "../services/resume.api.js";
import { useAuth } from "../context/useAuth.js";

const dayPart = () => {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 18) return "Good afternoon";
  return "Good evening";
};

const dateLabel = (date) => {
  if (!date) return "Date unavailable";
  const parsed = new Date(date);
  return Number.isNaN(parsed.getTime())
    ? "Date unavailable"
    : parsed.toLocaleDateString(undefined, {
        month: "short",
        day: "numeric",
        year: "numeric",
      });
};

export default function Dashboard() {
  const { user } = useAuth();
  const [resumes, setResumes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [resumeError, setResumeError] = useState("");

  useEffect(() => {
    let active = true;
    getMyResumes()
      .then((response) => {
        if (active)
          setResumes(Array.isArray(response.resume) ? response.resume : []);
      })
      .catch((error) => {
        if (active)
          setResumeError(
            error.response?.data?.message ||
              "Resume information could not be loaded.",
          );
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const firstName = user?.fullName?.trim().split(/\s+/)[0] || "there";
  const latestResume = resumes[0];
  const score = latestResume?.analysis?.overallScore;
  const validScore = typeof score === "number" && Number.isFinite(score);
  const recent = resumes.slice(0, 3);

  return (
    <div className="dashboard-page">
      <section className="dash-welcome">
        <div>
          <span className="eyebrow">
            <Sparkles size={13} /> YOUR CAREER WORKSPACE
          </span>
          <h1>
            {dayPart()}, {firstName}.
          </h1>
          <p>
            Take a breath. You can make progress one thoughtful step at a time.
          </p>
        </div>
        <Link to="/profile" className="dash-profile-link">
          <span className="dash-avatar">
            {firstName.slice(0, 1).toUpperCase()}
          </span>
          <span>
            <small>YOUR PROFILE</small>
            <strong>{user?.fullName || "Your account"}</strong>
          </span>
          <ArrowRight size={15} />
        </Link>
      </section>

      <section className="dash-metrics" aria-label="Career overview">
        <article className="metric-card">
          <span className="metric-icon violet">
            <FileText size={18} />
          </span>
          <div>
            <span className="metric-label">RESUMES</span>
            <strong>
              {loading ? (
                <i className="metric-skeleton" />
              ) : resumeError ? (
                "—"
              ) : (
                resumes.length
              )}
            </strong>
            <small>
              {resumeError
                ? "Unavailable right now"
                : resumes.length
                  ? "Ready in your workspace"
                  : "Add your first resume"}
            </small>
          </div>
          <Link to="/resumes" aria-label="Manage resumes">
            <ArrowRight size={16} />
          </Link>
        </article>
        <article className="metric-card">
          <span className="metric-icon blue">
            <FileSearch size={18} />
          </span>
          <div>
            <span className="metric-label">LATEST RESUME SCORE</span>
            <strong>
              {loading ? (
                <i className="metric-skeleton" />
              ) : validScore ? (
                <>
                  {score}
                  <small className="score-outof"> / 100</small>
                </>
              ) : (
                "—"
              )}
            </strong>
            <small>
              {validScore
                ? "Based on your latest analysis"
                : latestResume
                  ? "Analyze a resume to see a score"
                  : "Upload a resume to begin"}
            </small>
          </div>
          <Link to="/analyzer" aria-label="Open resume analyzer">
            <ArrowRight size={16} />
          </Link>
        </article>
        <article className="metric-card">
          <span className="metric-icon mint">
            <MessageSquareText size={18} />
          </span>
          <div>
            <span className="metric-label">INTERVIEW PRACTICE</span>
            <strong>—</strong>
            <small>History isn’t available from the API yet</small>
          </div>
          <span className="metric-soon">Track soon</span>
        </article>
      </section>

      <section className="dash-main-grid">
        <div className="dash-panel quick-panel">
          <div className="panel-heading">
            <div>
              <span className="eyebrow">MAKE A LITTLE PROGRESS</span>
              <h2>Quick actions</h2>
            </div>
            <Sparkles size={17} />
          </div>
          <div className="quick-list">
            <Link to="/resumes" className="quick-action">
              <span className="quick-icon purple">
                <FileText size={17} />
              </span>
              <span>
                <strong>Manage your resume</strong>
                <small>Upload or organize your documents</small>
              </span>
              <ArrowRight size={15} />
            </Link>
            <Link to="/analyzer" className="quick-action">
              <span className="quick-icon blue">
                <FileSearch size={17} />
              </span>
              <span>
                <strong>Review your resume</strong>
                <small>Get structured feedback and suggestions</small>
              </span>
              <ArrowRight size={15} />
            </Link>
            <Link to="/interview" className="quick-action">
              <span className="quick-icon peach">
                <MessageSquareText size={17} />
              </span>
              <span>
                <strong>Practice an interview</strong>
                <small>Build confidence at your own pace</small>
              </span>
              <ArrowRight size={15} />
            </Link>
          </div>
        </div>

        <div className="dash-panel profile-panel">
          <div className="panel-heading">
            <div>
              <span className="eyebrow">YOUR DETAILS</span>
              <h2>Profile snapshot</h2>
            </div>
            <Link
              to="/profile"
              className="panel-icon-link"
              aria-label="Edit profile"
            >
              <ArrowRight size={16} />
            </Link>
          </div>
          <div className="profile-snapshot">
            <div className="snapshot-avatar">
              {firstName.slice(0, 1).toUpperCase()}
            </div>
            <div className="snapshot-name">
              <strong>{user?.fullName || "Add your name"}</strong>
              <span>{user?.email || "Email unavailable"}</span>
            </div>
          </div>
          <div className="snapshot-detail">
            <UserRound size={15} />
            <span>Phone</span>
            <strong>{user?.phone || "Add a phone number"}</strong>
          </div>
          <div className="snapshot-detail">
            <MapPin size={15} />
            <span>Location</span>
            <strong>{user?.profile?.location || "Add your location"}</strong>
          </div>
          <Link to="/profile" className="snapshot-edit">
            Complete your profile <ArrowRight size={14} />
          </Link>
        </div>
      </section>

      <section className="dash-lower-grid">
        <div className="dash-panel activity-panel">
          <div className="panel-heading">
            <div>
              <span className="eyebrow">YOUR RECENT WORK</span>
              <h2>Recent activity</h2>
            </div>
            <CalendarDays size={17} />
          </div>
          {resumeError ? (
            <div className="dash-inline-error">
              {resumeError}{" "}
              <button onClick={() => window.location.reload()}>
                Try again
              </button>
            </div>
          ) : loading ? (
            <div className="activity-loading">
              <i />
              <i />
              <i />
            </div>
          ) : recent.length ? (
            <div className="activity-list">
              {recent.map((resume) => (
                <div className="activity-row" key={resume._id}>
                  <span className="activity-file">
                    <FileText size={16} />
                  </span>
                  <span className="activity-copy">
                    <strong>{resume.fileName || "Resume"}</strong>
                    <small>
                      {resume.analysis ? "Resume analyzed" : "Resume uploaded"}
                    </small>
                  </span>
                  <span className="activity-date">
                    <Clock3 size={12} />
                    {dateLabel(resume.updatedAt || resume.createdAt)}
                  </span>
                  <span className="activity-check">
                    <Check size={14} />
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <div className="dash-empty">
              <span>
                <FileText size={19} />
              </span>
              <strong>No recent activity yet</strong>
              <p>Upload your resume to start building your workspace.</p>
              <Link to="/resumes" className="text-link">
                Add a resume <ArrowRight size={14} />
              </Link>
            </div>
          )}
        </div>

        <div className="dash-panel agents-panel">
          <div className="panel-heading">
            <div>
              <span className="eyebrow">SUPPORT WHEN YOU NEED IT</span>
              <h2>Your AI agents</h2>
            </div>
            <Sparkles size={17} />
          </div>
          <div className="agent-overview-row">
            <span className="agent-overview-icon purple">
              <FileSearch size={16} />
            </span>
            <span>
              <strong>Resume Analyzer</strong>
              <small>Resume feedback and evaluation</small>
            </span>
            <span className="agent-live">Available</span>
          </div>
          <div className="agent-overview-row">
            <span className="agent-overview-icon blue">
              <MessageSquareText size={16} />
            </span>
            <span>
              <strong>Interview Coach</strong>
              <small>Interview questions and feedback</small>
            </span>
            <span className="agent-live">Available</span>
          </div>
          <Link className="coming-note" to="/dashboard/jobs">
            <BriefcaseBusiness size={15} />
            <span>
              <strong>Explore job opportunities</strong>
              <small>
                Find roles matched to your resume and skills.
              </small>
            </span>
          </Link>
        </div>
      </section>

      <section className="dash-encouragement">
        <span className="encouragement-icon">
          <Target size={18} />
        </span>
        <div>
          <strong>You don’t have to figure it all out today.</strong>
          <p>
            Choose one small step that feels useful. Your workspace will be here
            when you need it.
          </p>
        </div>
        <Link to="/profile" aria-label="Review your profile">
          <ArrowRight size={17} />
        </Link>
      </section>
    </div>
  );
}
