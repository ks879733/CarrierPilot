import api from './api.js'

export async function getMyResumes() {
  const response = await api.get('/resume/my-resume')
  return response.data
}

export async function uploadResume(file, onUploadProgress) {
  const formData = new FormData()
  formData.append('resume', file)
  const response = await api.post('/resume/upload', formData, {
    headers: { 'Content-Type': undefined },
    onUploadProgress,
  })
  return response.data
}

export async function deleteResume(resumeId) {
  const response = await api.delete(`/resume/${resumeId}`)
  return response.data
}

export async function analyzeResume(resumeId, regenerate = false) {
  const response = await api.post(`/agents/resume/analyze/${resumeId}`, regenerate ? { regenerate: true } : {})
  return response.data
}
