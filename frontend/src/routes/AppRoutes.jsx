import { Navigate, Route, Routes } from 'react-router-dom'
import AppShell from '../components/layout/AppShell.jsx'
import Landing from '../pages/Landing.jsx'
import Login from '../pages/Login.jsx'
import Register from '../pages/Register.jsx'
import Dashboard from '../pages/Dashboard.jsx'
import Profile from '../pages/Profile.jsx'
import ResumeManagement from '../pages/resume/ResumeManagement.jsx'
import ResumeAnalyzer from '../pages/resume/ResumeAnalyzer.jsx'
import Interview from '../pages/interview/Interview.jsx'
import InterviewHistory from '../pages/interview/InterviewHistory.jsx'
import JobFinder from '../pages/jobs/JobFinder.jsx'
import SavedJobs from '../pages/jobs/SavedJobs.jsx'
import AssistantJobFinder from '../pages/jobs/AssistantJobFinder.jsx'
import Settings from '../pages/Settings.jsx'
import GuestRoute from './GuestRoute.jsx'
import ProtectedRoute from './ProtectedRoute.jsx'

export default function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<Landing />} />
      <Route element={<GuestRoute />}>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
      </Route>
      <Route element={<ProtectedRoute />}>
        <Route element={<AppShell />}>
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="/settings" element={<Settings />} />
          <Route path="/resumes" element={<ResumeManagement />} />
          <Route path="/analyzer" element={<ResumeAnalyzer />} />
          <Route path="/interview" element={<Interview />} />
          <Route path="/dashboard/interview-history" element={<InterviewHistory />} />
          <Route path="/dashboard/jobs" element={<JobFinder />} />
          <Route path="/dashboard/ai-jobs" element={<AssistantJobFinder />} />
          <Route path="/dashboard/saved-jobs" element={<SavedJobs />} />
        </Route>
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
