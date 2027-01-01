import { useEffect, useRef, useState } from 'react'
import { AlertCircle, ArrowRight, Check, CloudUpload, FileText, FileUp, LoaderCircle, Plus, Trash2, X } from 'lucide-react'
import { Link } from 'react-router-dom'
import { deleteResume, getMyResumes, uploadResume } from '../../services/resume.api.js'
import { useToast } from '../../context/useToast.js'
import { useQueryClient } from '@tanstack/react-query'
import { careerKeys } from '../../hooks/useCareerQueries.js'

const MAX_BYTES = 5 * 1024 * 1024
const formatBytes = (bytes = 0) => bytes < 1024 * 1024 ? `${Math.max(1, Math.round(bytes / 1024))} KB` : `${(bytes / 1024 / 1024).toFixed(1)} MB`
const formatDate = (value) => value ? new Date(value).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' }) : 'Date unavailable'

export default function ResumeManagement() {
  const queryClient = useQueryClient()
  const [resumes, setResumes] = useState([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const [uploading, setUploading] = useState(false)
  const [progress, setProgress] = useState(0)
  const [uploadError, setUploadError] = useState('')
  const [dragging, setDragging] = useState(false)
  const [deleting, setDeleting] = useState(null)
  const [deleteBusy, setDeleteBusy] = useState(false)
  const inputRef = useRef(null)
  const toast = useToast()

  const loadResumes = async () => {
    setLoadError('')
    try {
      const response = await getMyResumes()
      setResumes(Array.isArray(response.resume) ? response.resume : [])
    } catch (error) {
      setLoadError(error.response?.data?.message || 'Your resumes could not be loaded. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    let active = true
    getMyResumes().then((response) => {
      if (active) setResumes(Array.isArray(response.resume) ? response.resume : [])
    }).catch((error) => {
      if (active) setLoadError(error.response?.data?.message || 'Your resumes could not be loaded. Please try again.')
    }).finally(() => {
      if (active) setLoading(false)
    })
    return () => { active = false }
  }, [])

  const chooseFile = async (file) => {
    if (!file) return
    setUploadError('')
    const isPdf = file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf')
    if (!isPdf) {
      setUploadError('Choose a PDF file to continue.')
      return
    }
    if (file.size > MAX_BYTES) {
      setUploadError('Your file is larger than 5 MB. Choose a smaller PDF.')
      return
    }
    setUploading(true)
    setProgress(0)
    try {
      const response = await uploadResume(file, (event) => {
        if (event.total) setProgress(Math.min(98, Math.round(event.loaded / event.total * 100)))
      })
      if (response.resume) setResumes((current) => [response.resume, ...current])
      queryClient.invalidateQueries({ queryKey: careerKeys.resumes })
      setProgress(100)
      toast(response.message || 'Resume uploaded successfully.')
    } catch (error) {
      const message = error.response?.data?.message || 'Your resume could not be uploaded. Please try again.'
      setUploadError(message)
      toast(message, 'error')
    } finally {
      setUploading(false)
      if (inputRef.current) inputRef.current.value = ''
    }
  }

  const confirmDelete = async () => {
    if (!deleting) return
    setDeleteBusy(true)
    try {
      const response = await deleteResume(deleting._id)
      setResumes((current) => current.filter((resume) => resume._id !== deleting._id))
      queryClient.invalidateQueries({ queryKey: careerKeys.resumes })
      queryClient.removeQueries({ queryKey: ['assistant-jobs', deleting._id] })
      toast(response.message || 'Resume deleted.')
      setDeleting(null)
    } catch (error) {
      const message = error.response?.data?.message || 'This resume could not be deleted. Please try again.'
      toast(message, 'error')
    } finally {
      setDeleteBusy(false)
    }
  }

  return <div className="resume-page">
    <header className="resume-page-header"><div><span className="eyebrow">YOUR DOCUMENTS</span><h1>Resume management</h1><p>Keep your career story close. Upload a PDF to get started.</p></div><Link className="button button-primary resume-analyze-cta" to="/analyzer"><FileSearchIcon /> Analyze a resume <ArrowRight size={15} /></Link></header>
    <section className={`upload-card ${dragging ? 'is-dragging' : ''}`} onDragOver={(event) => { event.preventDefault(); setDragging(true) }} onDragLeave={(event) => { if (!event.currentTarget.contains(event.relatedTarget)) setDragging(false) }} onDrop={(event) => { event.preventDefault(); setDragging(false); chooseFile(event.dataTransfer.files?.[0]) }}>
      <input ref={inputRef} className="visually-hidden" type="file" accept="application/pdf,.pdf" onChange={(event) => chooseFile(event.target.files?.[0])} />
      <span className="upload-icon"><CloudUpload size={23} /></span><div className="upload-copy"><h2>Drop your resume here</h2><p>PDF only, up to 5 MB. Your file is stored in your private workspace.</p></div>
      <button className="button button-outline upload-browse" type="button" onClick={() => inputRef.current?.click()} disabled={uploading}>{uploading ? <><span className="dark-spinner" /> Uploading…</> : <><Plus size={15} /> Choose PDF</>}</button>
      {uploading && <div className="upload-progress" aria-live="polite"><span><LoaderCircle size={14} className="spin-icon" /> Uploading and preparing your resume…</span><div className="progress-track"><i style={{ width: `${Math.max(8, progress)}%` }} /></div><small>{progress}%</small></div>}
      {uploadError && <div className="upload-error" role="alert"><AlertCircle size={15} /> {uploadError}<button aria-label="Dismiss upload error" onClick={() => setUploadError('')}><X size={14} /></button></div>}
      <span className="upload-footnote"><Check size={13} /> PDF files only <i /> Maximum 5 MB</span>
    </section>

    <section className="resume-list-section"><div className="resume-list-heading"><div><span className="eyebrow">YOUR FILES</span><h2>Uploaded resumes <span>{loading ? '…' : resumes.length}</span></h2></div>{!loading && resumes.length > 0 && <span className="resume-list-note">Stored securely in your account</span>}</div>
      {loading ? <div className="resume-skeleton-list" aria-label="Loading resumes"><i /><i /></div> : loadError ? <div className="resume-state-card resume-state-error"><AlertCircle size={18} /><div><strong>We couldn’t load your resumes.</strong><p>{loadError}</p></div><button className="button button-outline" onClick={loadResumes}>Try again</button></div> : resumes.length === 0 ? <div className="resume-empty"><span><FileUp size={22} /></span><h3>Your resume space is ready.</h3><p>Upload a PDF to keep it here and use it with the resume analyzer or interview coach.</p><button className="button button-primary" onClick={() => inputRef.current?.click()}><Plus size={15} /> Upload your first resume</button></div> : <div className="resume-file-list">{resumes.map((resume) => <article className="resume-file-card" key={resume._id}><span className="resume-file-icon"><FileText size={20} /></span><div className="resume-file-copy"><h3 title={resume.fileName}>{resume.fileName || 'Resume.pdf'}</h3><span>{formatBytes(resume.fileSize)} <i /> Uploaded {formatDate(resume.createdAt)}</span>{resume.analysis && <span className="resume-analysis-indicator"><Check size={12} /> Analysis available</span>}</div><div className="resume-file-actions"><Link to={`/analyzer?resumeId=${encodeURIComponent(resume._id)}`} className="text-link">{resume.analysis ? 'View analysis' : 'Analyze'} <ArrowRight size={14} /></Link><button className="resume-delete-button" aria-label={`Delete ${resume.fileName || 'resume'}`} onClick={() => setDeleting(resume)}><Trash2 size={16} /></button></div></article>)}</div>}
    </section>

    {deleting && <div className="dialog-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget && !deleteBusy) setDeleting(null) }}><section className="confirm-dialog" role="alertdialog" aria-modal="true" aria-labelledby="delete-title" aria-describedby="delete-copy"><span className="dialog-warning-icon"><Trash2 size={18} /></span><h2 id="delete-title">Delete this resume?</h2><p id="delete-copy"><strong>{deleting.fileName}</strong> will be removed from your account. This can’t be undone.</p><div className="dialog-actions"><button className="button button-outline" onClick={() => setDeleting(null)} disabled={deleteBusy}>Keep resume</button><button className="button button-danger" onClick={confirmDelete} disabled={deleteBusy}>{deleteBusy ? <><span className="dark-spinner" /> Deleting…</> : 'Delete resume'}</button></div></section></div>}
  </div>
}

function FileSearchIcon() {
  return <FileText size={15} />
}
