import { useEffect, useMemo, useState } from "react";
import {
  AlertCircle,
  ArrowRight,
  BarChart3,
  Check,
  ChevronDown,
  FileSearch,
  FileText,
  Lightbulb,
  LoaderCircle,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Target,
  XCircle,
} from "lucide-react";
import { Link, useSearchParams } from "react-router-dom";
import { analyzeResume, getMyResumes } from "../../services/resume.api.js";
import { useToast } from "../../context/useToast.js";

const evaluations = [
  ["Skills", "skillsEvaluation", 25],
  ["Experience", "experienceEvaluation", 25],
  ["Projects", "projectEvaluation", 25],
  ["Education", "educationEvaluation", 10],
  ["Presentation", "presentationEvaluation", 15],
];
const arrayValue = (value) =>
  Array.isArray(value)
    ? value.filter((item) => typeof item === "string" && item.trim())
    : [];

function FeedbackList({ title, items, tone = "neutral", emptyText }) {
  if (!items.length && !emptyText) return null;
  return (
    <section className={`analysis-feedback ${tone}`}>
      <h3>{title}</h3>
      {items.length ? (
        <ul>
          {items.map((item, index) => (
            <li key={`${title}-${index}`}>{item}</li>
          ))}
        </ul>
      ) : (
        <p>{emptyText}</p>
      )}
    </section>
  );
}

export default function ResumeAnalyzer() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [resumes, setResumes] = useState([]);
  const [selectedId, setSelectedId] = useState(
    searchParams.get("resumeId") || "",
  );
  const [analysis, setAnalysis] = useState(null);
  const [loadingResumes, setLoadingResumes] = useState(true);
  const [analyzing, setAnalyzing] = useState(false);
  const [pageError, setPageError] = useState("");
  const [analysisError, setAnalysisError] = useState("");
  const toast = useToast();

  useEffect(() => {
    let active = true;
    getMyResumes()
      .then((response) => {
        if (!active) return;
        const list = Array.isArray(response.resume) ? response.resume : [];
        setResumes(list);
        const requestedId = searchParams.get("resumeId");
        const selected =
          list.find((resume) => resume._id === requestedId) || list[0];
        if (selected) {
          setSelectedId(selected._id);
          setAnalysis(selected.analysis || null);
          if (requestedId !== selected._id)
            setSearchParams({ resumeId: selected._id }, { replace: true });
        }
      })
      .catch((error) => {
        if (active)
          setPageError(
            error.response?.data?.message ||
              "Your resumes could not be loaded.",
          );
      })
      .finally(() => {
        if (active) setLoadingResumes(false);
      });
    return () => {
      active = false;
    };
  }, [searchParams, setSearchParams]);

  const selectedResume = useMemo(
    () => resumes.find((resume) => resume._id === selectedId),
    [resumes, selectedId],
  );
  const selectResume = (id) => {
    setSelectedId(id);
    setAnalysis(resumes.find((resume) => resume._id === id)?.analysis || null);
    setAnalysisError("");
    if (id) setSearchParams({ resumeId: id });
  };

  const runAnalysis = async (regenerate = false) => {
    if (!selectedId) return;
    setAnalyzing(true);
    setAnalysisError("");
    try {
      const response = await analyzeResume(selectedId, regenerate);
      setAnalysis(response.analysis);
      setResumes((current) =>
        current.map((resume) =>
          resume._id === selectedId
            ? { ...resume, analysis: response.analysis }
            : resume,
        ),
      );
      toast(
        response.cached
          ? "Your saved analysis is ready."
          : "Resume analysis is ready.",
      );
    } catch (error) {
      const message =
        error.response?.data?.message ||
        "The resume could not be analyzed. Please try again.";
      setAnalysisError(message);
      toast(message, "error");
    } finally {
      setAnalyzing(false);
    }
  };

  const score = analysis?.overallScore;
  const scoreIsValid = typeof score === "number" && Number.isFinite(score);
  const normalizedScore = scoreIsValid ? Math.max(0, Math.min(100, score)) : 0;
  return (
    <div className="analyzer-page">
      <header className="analyzer-header">
        <div>
          <span className="eyebrow">
            <Sparkles size={13} /> A CLEARER LOOK AT YOUR RESUME
          </span>
          <h1>Resume Analyzer</h1>
          <p>Thoughtful, structured feedback based on the resume you choose.</p>
        </div>
        <div className="analyzer-privacy">
          <ShieldCheck size={16} /> Your resume stays in your workspace
        </div>
      </header>
      <section className="analyzer-select-card">
        <div className="analyzer-select-copy">
          <span className="analyzer-select-icon">
            <FileSearch size={19} />
          </span>
          <div>
            <h2>Choose a resume to review</h2>
            <p>The analysis uses the PDF you uploaded to CareerPilot.</p>
          </div>
        </div>
        {loadingResumes ? (
          <div className="select-skeleton" />
        ) : pageError ? (
          <div className="analyzer-inline-error">
            <AlertCircle size={15} />
            {pageError}
          </div>
        ) : resumes.length ? (
          <div className="analyzer-select-controls">
            <label className="analyzer-select-wrap">
              <FileText size={16} />
              <select
                aria-label="Select a resume"
                value={selectedId}
                onChange={(event) => selectResume(event.target.value)}
              >
                {resumes.map((resume) => (
                  <option key={resume._id} value={resume._id}>
                    {resume.fileName || "Resume"}
                  </option>
                ))}
              </select>
              <ChevronDown size={15} />
            </label>
            <button
              className="button button-primary analyze-button"
              onClick={() => runAnalysis(false)}
              disabled={analyzing || !selectedId}
            >
              {analyzing ? (
                <>
                  <span className="button-spinner" /> Analyzing…
                </>
              ) : (
                <>
                  <Sparkles size={15} />{" "}
                  {analysis ? "View analysis" : "Analyze resume"}{" "}
                  <ArrowRight size={14} />
                </>
              )}
            </button>
          </div>
        ) : (
          <div className="analyzer-empty-inline">
            <p>Upload a resume first to get a real analysis.</p>
            <Link to="/resumes" className="text-link">
              Go to resume management <ArrowRight size={14} />
            </Link>
          </div>
        )}
        {selectedResume && (
          <div className="selected-resume-meta">
            <span>
              <FileText size={13} /> {selectedResume.fileName}
            </span>
            <span>
              {selectedResume.analysis ? (
                <>
                  <Check size={12} /> Existing analysis available
                </>
              ) : (
                "Not analyzed yet"
              )}
            </span>
          </div>
        )}
      </section>

      {analyzing && (
        <section className="ai-processing-card" aria-live="polite">
          <div className="processing-spark">
            <Sparkles size={21} />
          </div>
          <div>
            <strong>Giving your resume a thoughtful review</strong>
            <p>
              Looking at skills, experience, projects, education, and
              presentation…
            </p>
          </div>
          <LoaderCircle size={18} className="spin-icon" />
        </section>
      )}
      {analysisError && (
        <div className="analyzer-error" role="alert">
          <AlertCircle size={17} />
          <span>{analysisError}</span>
          <button
            aria-label="Dismiss analysis error"
            onClick={() => setAnalysisError("")}
          >
            <XCircle size={17} />
          </button>
        </div>
      )}

      {analysis && !analyzing && (
        <section className="analysis-results" aria-live="polite">
          <div className="analysis-title-row">
            <div>
              <span className="eyebrow">YOUR RESULTS</span>
              <h2>Resume review</h2>
              <p>
                {selectedResume?.fileName || "Selected resume"} <i /> Backend
                generated feedback
              </p>
            </div>
            <button
              className="button button-outline regenerate-button"
              onClick={() => runAnalysis(true)}
              disabled={analyzing}
            >
              <RefreshCw size={14} /> Regenerate analysis
            </button>
          </div>
          <div className="analysis-overview">
            <div className="score-card">
              <div
                className="score-ring"
                style={{ "--score": `${normalizedScore}%` }}
              >
                <div>
                  <strong>{scoreIsValid ? score : "—"}</strong>
                  <span>OUT OF 100</span>
                </div>
              </div>
              <div className="score-caption">
                <h3>Overall score</h3>
                <p>
                  {analysis.summary ||
                    "A full summary wasn’t included in this analysis."}
                </p>
              </div>
            </div>
            <div className="category-card">
              <div className="category-card-heading">
                <span className="category-card-icon">
                  <BarChart3 size={17} />
                </span>
                <div>
                  <h3>Evaluation breakdown</h3>
                  <p>Scores from your resume review</p>
                </div>
              </div>
              <div className="category-bars">
                {evaluations.map(([label, key, maximum]) => {
                  const value = analysis[key]?.score;
                  const valid =
                    typeof value === "number" && Number.isFinite(value);
                  const percent = valid
                    ? Math.max(0, Math.min(100, (value / maximum) * 100))
                    : 0;
                  return (
                    <div className="category-bar-row" key={key}>
                      <span>{label}</span>
                      <div className="category-track">
                        <i style={{ width: `${percent}%` }} />
                      </div>
                      <strong>{valid ? `${value} / ${maximum}` : "—"}</strong>
                    </div>
                  );
                })}
              </div>
              <p className="category-note">
                Each category is shown against its maximum score.
              </p>
            </div>
          </div>

          <div className="analysis-feedback-grid">
            <FeedbackList
              title="Strengths"
              items={arrayValue(analysis.strengths)}
              tone="positive"
              emptyText="No strengths were returned."
            />
            <FeedbackList
              title="Areas to improve"
              items={arrayValue(analysis.weaknesses)}
              tone="caution"
              emptyText="No weaknesses were returned."
            />
            <FeedbackList
              title="Suggestions"
              items={arrayValue(analysis.suggestions)}
              tone="suggestion"
              emptyText="No suggestions were returned."
            />
            <FeedbackList
              title="Missing information"
              items={arrayValue(analysis.missingInformation)}
              tone="neutral"
              emptyText="No missing information was identified."
            />
          </div>

          <section className="analysis-detail-section">
            <div className="analysis-section-heading">
              <span className="analysis-section-icon">
                <Target size={17} />
              </span>
              <div>
                <h2>Detailed evaluation</h2>
                <p className="text-sm text-8xl">
                  Open a section to see the feedback for that part of your
                  resume.
                </p>
              </div>
            </div>
            <div className="evaluation-list">
              <details className="evaluation-item" open>
                <summary>
                  <span className="evaluation-number">01</span>
                  <span className="evaluation-summary">
                    <strong>Skills evaluation</strong>
                    <small>What stands out and what may be missing</small>
                  </span>
                  <span className="evaluation-score">
                    {typeof analysis.skillsEvaluation?.score === "number"
                      ? `${analysis.skillsEvaluation.score} / 25`
                      : "—"}
                  </span>
                  <ChevronDown size={16} />
                </summary>
                <div className="evaluation-body">
                  <FeedbackList
                    title="Strong skills"
                    items={arrayValue(analysis.skillsEvaluation?.strongSkills)}
                    tone="positive"
                    emptyText="No strong skills were listed."
                  />
                  <FeedbackList
                    title="Missing skills"
                    items={arrayValue(analysis.skillsEvaluation?.missingSkills)}
                    tone="caution"
                    emptyText="No missing skills were listed."
                  />
                  <FeedbackList
                    title="Suggestions"
                    items={arrayValue(analysis.skillsEvaluation?.suggestions)}
                    tone="suggestion"
                    emptyText="No skill suggestions were returned."
                  />
                </div>
              </details>
              {evaluations.slice(1).map(([label, key], index) => (
                <details className="evaluation-item" key={key}>
                  <summary>
                    <span className="evaluation-number">
                      {String(index + 2).padStart(2, "0")}
                    </span>
                    <span className="evaluation-summary">
                      <strong>{label} evaluation</strong>
                      <small>Specific feedback from the analyzer</small>
                    </span>
                    <span className="evaluation-score">
                      {typeof analysis[key]?.score === "number"
                        ? `${analysis[key].score} / ${label === "Education" ? "10" : label === "Presentation" ? "15" : "25"}`
                        : "—"}
                    </span>
                    <ChevronDown size={16} />
                  </summary>
                  <div className="evaluation-body">
                    <FeedbackList
                      title={`${label} feedback`}
                      items={arrayValue(analysis[key]?.feedback)}
                      emptyText="No specific feedback was returned for this section."
                    />
                  </div>
                </details>
              ))}
            </div>
          </section>
          <div className="analysis-disclaimer">
            <Lightbulb size={15} />
            <p className="text-sm text-3xl">
              This feedback reflects the resume information available to the
              analyzer. Use your judgment when deciding what to change.
            </p>
          </div>
        </section>
      )}

      {!analysis &&
        !loadingResumes &&
        !pageError &&
        resumes.length > 0 &&
        !analyzing && (
          <div className="analyzer-prompt">
            <span>
              <FileSearch size={22} />
            </span>
            <h2>Your feedback starts with a review.</h2>
            <p>
              Choose a resume above, then select <strong>Analyze resume</strong>
              . Your results will appear here once the backend finishes
              processing.
            </p>
          </div>
        )}
    </div>
  );
}
