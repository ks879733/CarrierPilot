import api from './api.js'

export async function startInterview(details) {
  const response = await api.post('/agents/interview/start', details)
  return response.data
}

export async function submitInterviewAnswer(interviewId, answer) {
  const response = await api.post(`/agents/interview/${interviewId}/answer`, { answer })
  return response.data
}

export async function getInterviewHistory() {
  const response = await api.get('/agents/interview/history')
  return response.data
}

export async function getInterviewDetails(interviewId) {
  const response = await api.get(`/agents/interview/${encodeURIComponent(interviewId)}`)
  return response.data
}

export async function deleteInterview(interviewId) {
  const response = await api.delete(`/agents/interview/${encodeURIComponent(interviewId)}`)
  return response.data
}
