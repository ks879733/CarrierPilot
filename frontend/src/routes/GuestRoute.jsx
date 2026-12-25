import { Navigate, Outlet } from 'react-router-dom'
import { useAuth } from '../context/useAuth.js'

export default function GuestRoute() {
  const { status } = useAuth()
  if (status === 'loading') return <div className="session-loading"><span className="loading-spinner" />Checking your session…</div>
  if (status === 'authenticated') return <Navigate to="/dashboard" replace />
  return <Outlet />
}
