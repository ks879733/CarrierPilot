import { useEffect, useRef, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  ChevronDown,
  ChevronRight,
  CircleHelp,
  ClipboardCheck,
  FileText,
  MessageSquareText,
  Printer,
  RotateCcw,
  Sparkles,
  Target,
} from "lucide-react";
import { Link } from "react-router-dom";
import { getMyResumes } from "../../services/resume.api.js";
import {
  startInterview,
  submitInterviewAnswer,
} from "../../services/interview.api.js";
import { useToast } from "../../context/useToast.js";
import { useQueryClient } from "@tanstack/react-query";
import { careerKeys } from "../../hooks/useCareerQueries.js";

const list = (value) =>
  Array.isArray(value)
    ? value.filter((entry) => typeof entry === "string" && entry.trim())
    : [];

function CustomSelect({ id, value, options, onChange }) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef(null);

  useEffect(() => {
    if (!open) return undefined;

    const closeOnOutsideClick = (event) => {
      if (!containerRef.current?.contains(event.target)) setOpen(false);
    };
    const closeOnEscape = (event) => {
      if (event.key === "Escape") setOpen(false);
    };

    document.addEventListener("mousedown", closeOnOutsideClick);
    document.addEventListener("keydown", closeOnEscape);
    return () => {
      document.removeEventListener("mousedown", closeOnOutsideClick);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, [open]);

  const selected = options.find((option) => option.value === value);

  return (
    <div className="custom-select" ref={containerRef}>
      <button
        id={id}
        type="button"
        className="custom-select-trigger"
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen((current) => !current)}
      >
        <span>{selected?.label || ""}</span>
        <ChevronDown size={14} aria-hidden="true" />
      </button>
      {open && (
        <div className="custom-select-menu" role="listbox" aria-labelledby={id}>
          {options.map((option) => (
            <button
              type="button"
              role="option"
              aria-selected={option.value === value}
              className={`custom-select-option ${
                option.value === value ? "is-selected" : ""
              }`}
              key={option.value}
              onClick={() => {
                onChange(option.value);
                setOpen(false);
              }}
            >
              <span>{option.label}</span>
              {option.value === value && <Check size={14} aria-hidden="true" />}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export function InterviewReport({ report, onStartAgain }) {
  const score =
    typeof report?.overallScore === "number" &&
    Number.isFinite(report.overallScore)
      ? report.overallScore
      : null;
  return (
    <section className="interview-report" id="interview-report">
      <div className="report-topline">
        <span className="report-complete">
          <Check size={14} /> INTERVIEW COMPLETE
        </span>
        <button
          className="button button-outline print-report"
          onClick={() => window.print()}
        >
          <Printer size={14} /> Print report
        </button>
      </div>
      <div className="report-hero">
        <span className="report-star">
          <Sparkles size={19} />
        </span>
        <span className="eyebrow">YOUR PRACTICE, REFLECTED</span>
        <h1>Interview report</h1>
        <p>
          {report?.performance || "The completed interview report is ready."}
        </p>
        <div className="report-score-block">
          <strong>{score ?? "—"}</strong>
          <span>
            OVERALL SCORE
            <br />
            OUT OF 100
          </span>
        </div>
      </div>
      <div className="report-grid">
        {[
          ["Strengths", "strengths", "report-positive"],
          ["Areas to develop", "weaknesses", "report-caution"],
          ["Improvements", "improvements", "report-suggestion"],
          ["Recommendations", "recommendations", "report-neutral"],
        ].map(([title, key, tone]) => (
          <section className={`report-section ${tone}`} key={key}>
            <h2>{title}</h2>
            {list(report?.[key]).length ? (
              <ul>
                {list(report[key]).map((item, index) => (
                  <li key={`${key}-${index}`}>{item}</li>
                ))}
              </ul>
            ) : (
              <p>No {title.toLowerCase()} were included in the report.</p>
            )}
          </section>
        ))}
      </div>
      <div className="report-actions">
        <button className="button button-primary" onClick={onStartAgain}>
          <RotateCcw size={15} /> Start another practice
        </button>
        <Link className="text-link" to="/dashboard">
          Return to overview <ArrowRight size={14} />
        </Link>
      </div>
    </section>
  );
}

export default function Interview() {
  const queryClient = useQueryClient();
  const [resumes, setResumes] = useState([]);
  const [loadingResumes, setLoadingResumes] = useState(true);
  const [resumeError, setResumeError] = useState("");
  const [form, setForm] = useState({
    resumeId: "",
    interviewType: "technical",
    difficulty: "medium",
    totalQuestions: "5",
  });
  const [session, setSession] = useState(null);
  const [answer, setAnswer] = useState("");
  const [evaluation, setEvaluation] = useState(null);
  const [nextQuestion, setNextQuestion] = useState(null);
  const [report, setReport] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const toast = useToast();

  useEffect(() => {
    let active = true;
    getMyResumes()
      .then((response) => {
        if (!active) return;
        const list = Array.isArray(response.resume) ? response.resume : [];
        setResumes(list);
        setForm((current) => ({ ...current, resumeId: list[0]?._id || "" }));
      })
      .catch((requestError) => {
        if (active)
          setResumeError(
            requestError.response?.data?.message ||
              "Your resumes could not be loaded.",
          );
      })
      .finally(() => {
        if (active) setLoadingResumes(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const start = async (event) => {
    event.preventDefault();
    setError("");
    setBusy(true);
    try {
      const response = await startInterview({
        ...form,
        totalQuestions: Number(form.totalQuestions),
      });
      queryClient.invalidateQueries({ queryKey: careerKeys.interviews });
      setSession({
        id: response.interviewId,
        question: response.question,
        questionNumber: response.questionNumber,
        totalQuestions: Number(form.totalQuestions),
        interviewType: form.interviewType,
        difficulty: form.difficulty,
      });
      setEvaluation(null);
      setNextQuestion(null);
      setReport(null);
      setAnswer("");
      toast(response.message || "Your interview practice has started.");
    } catch (requestError) {
      const message =
        requestError.response?.data?.message ||
        "The interview could not start. Please try again.";
      setError(message);
      toast(message, "error");
    } finally {
      setBusy(false);
    }
  };

  const submitAnswer = async (event) => {
    event.preventDefault();
    if (!answer.trim() || !session) return;
    setError("");
    setBusy(true);
    try {
      const response = await submitInterviewAnswer(session.id, answer.trim());
      setEvaluation(response.evaluation || null);
      setAnswer("");
      if (response.finalReport) {
        setReport(response.finalReport);
        queryClient.invalidateQueries({ queryKey: careerKeys.interviews });
        setNextQuestion(null);
      } else if (response.nextQuestion) {
        setNextQuestion({
          question: response.nextQuestion,
          questionNumber: response.questionNumber,
          totalQuestions: response.totalQuestions || session.totalQuestions,
        });
      }
      toast(response.message || "Your answer has been evaluated.");
    } catch (requestError) {
      const message =
        requestError.response?.data?.message ||
        "Your answer could not be evaluated. Please try again.";
      setError(message);
      toast(message, "error");
    } finally {
      setBusy(false);
    }
  };

  const continueToNext = () => {
    if (!nextQuestion) return;
    setSession((current) => ({
      ...current,
      question: nextQuestion.question,
      questionNumber: nextQuestion.questionNumber,
      totalQuestions: nextQuestion.totalQuestions,
    }));
    setNextQuestion(null);
    setEvaluation(null);
  };

  const reset = () => {
    setSession(null);
    setReport(null);
    setEvaluation(null);
    setNextQuestion(null);
    setError("");
    setAnswer("");
  };

  if (report)
    return (
      <div className="interview-page">
        <Link className="back-to-workspace" to="/dashboard">
          <ArrowLeft size={15} /> Back to overview
        </Link>
        <InterviewReport report={report} onStartAgain={reset} />
      </div>
    );

  if (session) {
    const progress =
      session.totalQuestions > 0
        ? Math.min(100, (session.questionNumber / session.totalQuestions) * 100)
        : 0;
    return (
      <div className="interview-page">
        <Link className="back-to-workspace" to="/dashboard">
          <ArrowLeft size={15} /> Back to overview
        </Link>
        <div className="session-page">
          <header className="session-heading">
            <span className="session-agent-icon">
              <MessageSquareText size={19} />
            </span>
            <div>
              <span className="eyebrow">AI MOCK INTERVIEW</span>
              <h1>Stay with the question.</h1>
            </div>
            <button
              className="session-exit"
              onClick={() => {
                if (
                  window.confirm(
                    "Leave this interview? This in-progress session cannot be restored from the current backend.",
                  )
                )
                  reset();
              }}
            >
              Leave practice
            </button>
          </header>
          <div className="session-meta">
            <span>{session.interviewType} interview</span>
            <i />
            <span>{session.difficulty} difficulty</span>
            <span className="session-count">
              Question {session.questionNumber} of {session.totalQuestions}
            </span>
          </div>
          <div className="session-progress">
            <div>
              <span>Interview progress</span>
              <strong>{Math.round(progress)}%</strong>
            </div>
            <div className="session-progress-track">
              <i style={{ width: `${progress}%` }} />
            </div>
          </div>
          <section className="question-card">
            <div className="question-label">
              <span>
                <CircleHelp size={16} /> QUESTION {session.questionNumber}
              </span>
              <span>Take a moment to think</span>
            </div>
            <h2>{session.question}</h2>
            {!evaluation && (
              <form className="answer-form" onSubmit={submitAnswer}>
                <label htmlFor="interview-answer">Your answer</label>
                <textarea
                  id="interview-answer"
                  value={answer}
                  onChange={(event) => setAnswer(event.target.value)}
                  rows={7}
                  maxLength={5000}
                  placeholder="Share your answer in your own words…"
                  disabled={busy}
                  required
                />
                <div className="answer-footer">
                  <span>{answer.length} / 5000</span>
                  <button
                    className="button button-primary"
                    disabled={busy || !answer.trim()}
                  >
                    {busy ? (
                      <>
                        <span className="button-spinner" /> Evaluating…
                      </>
                    ) : (
                      <>
                        Submit answer <ArrowRight size={15} />
                      </>
                    )}
                  </button>
                </div>
              </form>
            )}
            {error && (
              <div className="form-error interview-error" role="alert">
                {error}
              </div>
            )}
          </section>
          {evaluation && (
            <section className="evaluation-result">
              <div className="result-heading">
                <span className="result-check">
                  <Check size={17} />
                </span>
                <div>
                  <span className="eyebrow">ANSWER FEEDBACK</span>
                  <h2>One answer at a time.</h2>
                </div>
                <div className="answer-score">
                  <strong>
                    {typeof evaluation.score === "number"
                      ? evaluation.score
                      : "—"}
                  </strong>
                  <span> / 10</span>
                </div>
              </div>
              <p className="result-feedback">
                {evaluation.feedback ||
                  "No written feedback was included for this answer."}
              </p>
              <div className="result-lists">
                {[
                  ["Strengths", evaluation.strengths, "positive"],
                  ["Things to improve", evaluation.improvements, "caution"],
                ].map(([title, items, tone]) => (
                  <div className={`result-list ${tone}`} key={title}>
                    <h3>{title}</h3>
                    {list(items).length ? (
                      <ul>
                        {list(items).map((item, index) => (
                          <li key={`${title}-${index}`}>{item}</li>
                        ))}
                      </ul>
                    ) : (
                      <p>No items were included.</p>
                    )}
                  </div>
                ))}
              </div>
              {nextQuestion && (
                <div className="next-question-note">
                  <span>
                    <Sparkles size={15} />
                  </span>
                  <div>
                    <strong>Your next prompt is ready.</strong>
                    <small>
                      The interviewer selected it based on your response.
                    </small>
                  </div>
                  <button
                    className="button button-primary"
                    onClick={continueToNext}
                  >
                    Continue <ChevronRight size={15} />
                  </button>
                </div>
              )}
            </section>
          )}
          <div className="session-note">
            <Target size={15} />
            <span>
              This is a practice space. Pause, reflect, and answer at a pace
              that works for you.
            </span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="interview-page">
      <Link className="back-to-workspace" to="/dashboard">
        <ArrowLeft size={15} /> Back to overview
      </Link>
      <header className="interview-page-header">
        <span className="eyebrow">
          <Sparkles size={13} /> PRACTICE WITH ROOM TO THINK
        </span>
        <h1>AI Mock Interview</h1>
        <p>
          Choose a setup that feels right. You’ll get one question at a time and
          feedback on each answer.
        </p>
      </header>
      <div className="interview-setup-layout">
        <form className="interview-setup-card" onSubmit={start}>
          <div className="setup-form-heading">
            <span className="setup-form-icon">
              <ClipboardCheck size={18} />
            </span>
            <div>
              <h2>Set up your practice</h2>
              <p>You can focus on your experience, one question at a time.</p>
            </div>
          </div>
          <div className="interview-form-fields">
            <div className="form-field interview-wide">
              <label htmlFor="interview-resume">Resume</label>
              <div className="setup-select-wrap">
                <FileText size={16} />
                <select
                  id="interview-resume"
                  value={form.resumeId}
                  onChange={(event) =>
                    setForm({ ...form, resumeId: event.target.value })
                  }
                  disabled={loadingResumes || resumes.length === 0}
                  required
                >
                  <option value="">
                    {loadingResumes
                      ? "Loading your resumes…"
                      : "Choose a resume"}
                  </option>
                  {resumes.map((resume) => (
                    <option key={resume._id} value={resume._id}>
                      {resume.fileName || "Resume"}
                    </option>
                  ))}
                </select>
              </div>
              {resumeError ? (
                <small className="setup-field-error">{resumeError}</small>
              ) : (
                !loadingResumes &&
                resumes.length === 0 && (
                  <small>
                    You’ll need to upload a resume before starting an interview.
                  </small>
                )
              )}
            </div>
            <div className="form-field">
              <label htmlFor="interview-type">Interview type</label>
              <div className="setup-select-wrap">
                <MessageSquareText size={15} />
                <CustomSelect
                  id="interview-type"
                  value={form.interviewType}
                  options={[
                    { value: "technical", label: "Technical" },
                    { value: "hr", label: "HR" },
                    { value: "project", label: "Project" },
                  ]}
                  onChange={(interviewType) =>
                    setForm({ ...form, interviewType })
                  }
                />
              </div>
            </div>
            <div className="form-field">
              <label htmlFor="interview-difficulty">Difficulty</label>
              <div className="setup-select-wrap">
                <Target size={15} />
                <CustomSelect
                  id="interview-difficulty"
                  value={form.difficulty}
                  options={[
                    { value: "easy", label: "Easy" },
                    { value: "medium", label: "Medium" },
                    { value: "hard", label: "Hard" },
                  ]}
                  onChange={(difficulty) =>
                    setForm({ ...form, difficulty })
                  }
                />
              </div>
            </div>
            <div className="form-field interview-wide">
              <label htmlFor="interview-total">
                Number of questions <span>{form.totalQuestions}</span>
              </label>
              <input
                id="interview-total"
                className="question-range"
                type="range"
                min="1"
                max="10"
                value={form.totalQuestions}
                onChange={(event) =>
                  setForm({ ...form, totalQuestions: event.target.value })
                }
              />
              <div className="range-labels">
                <span>1 question</span>
                <span>10 questions</span>
              </div>
            </div>
          </div>
          {error && (
            <div className="form-error" role="alert">
              {error}
            </div>
          )}
          <button
            className="button button-primary interview-start-button"
            disabled={busy || loadingResumes || !resumes.length}
          >
            {busy ? (
              <>
                <span className="button-spinner" /> Preparing your first
                question…
              </>
            ) : (
              <>
                Start practice <ArrowRight size={16} />
              </>
            )}
          </button>
        </form>
        <aside className="interview-setup-aside">
          <span className="aside-spark">
            <Sparkles size={18} />
          </span>
          <h2>A little preparation goes a long way.</h2>
          <p>
            Your interviewer uses your selected resume to create questions. You
            can take your time, and feedback is shown after each answer.
          </p>
          <div className="aside-detail">
            <Check size={14} />
            <span>
              Questions are generated for your chosen interview type and
              difficulty.
            </span>
          </div>
          <div className="aside-detail">
            <Check size={14} />
            <span>Follow-up prompts may be created based on your answer.</span>
          </div>
          <div className="aside-detail">
            <Check size={14} />
            <span>Your final report is based on the answers you submit.</span>
          </div>
        </aside>
      </div>
    </div>
  );
}
