import api from './api.js'

export async function startInterview(details) {
  const response = await api.post('/agents/interview/start', details)
  return response.data
}

export async function submitInterviewAnswer(interviewId, answer) {
  const response = await api.post(`/agents/interview/${interviewId}/answer`, { answer })
  return response.data
}
