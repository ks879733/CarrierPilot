import api from './api.js'

export async function getJobRecommendations(resumeId) {
  const response = await api.get(`/agents/jobs/recommendations/${encodeURIComponent(resumeId)}`)
  return response.data
}

export async function searchJobsWithAssistant(resumeId) {
  const response = await api.post('/agents/jobs/assistant/search', { resumeId })
  return response.data
}

export async function getJobDetails(jobId) {
  const response = await api.get(`/agents/jobs/${encodeURIComponent(jobId)}`)
  return response.data
}

export async function saveJob(jobId) {
  const response = await api.post(`/agents/jobs/save/${encodeURIComponent(jobId)}`)
  return response.data
}

export async function removeSavedJob(jobId) {
  const response = await api.delete(`/agents/jobs/save/${encodeURIComponent(jobId)}`)
  return response.data
}

export async function syncMultipleJobs() {
  const response = await api.post('/agents/jobs/sync-multiple')
  return response.data
}
