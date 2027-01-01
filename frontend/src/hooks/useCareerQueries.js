import { useQuery } from '@tanstack/react-query'
import { getInterviewHistory } from '../services/interview.api.js'
import { getMyResumes } from '../services/resume.api.js'
import { getUserProfile } from '../services/user.api.js'

export const careerKeys = {
  resumes: ['resumes'],
  interviews: ['interview-history'],
  profile: ['user-profile'],
  recommendations: (resumeId) => ['job-recommendations', resumeId],
  assistantJobs: (resumeId) => ['assistant-jobs', resumeId],
}

export function useResumesQuery() {
  return useQuery({ queryKey: careerKeys.resumes, queryFn: getMyResumes, select: (response) => Array.isArray(response.resume) ? response.resume : [] })
}

export function useInterviewHistoryQuery() {
  return useQuery({ queryKey: careerKeys.interviews, queryFn: getInterviewHistory, select: (response) => Array.isArray(response.interviews) ? response.interviews : [] })
}

export function useProfileQuery() {
  return useQuery({ queryKey: careerKeys.profile, queryFn: getUserProfile, select: (response) => response.user })
}
