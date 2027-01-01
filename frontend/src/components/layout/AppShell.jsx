import { useEffect, useState } from 'react'
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { ArrowUpRight, BriefcaseBusiness, FileSearch, FileText, History, LayoutDashboard, LogOut, Menu, MessageSquareText, Moon, PanelLeftClose, PanelLeftOpen, Settings2, Sparkles, Sun, UserRound, X } from 'lucide-react'
import BrandMark from './BrandMark.jsx'
import { useAuth } from '../../context/useAuth.js'
import { useToast } from '../../context/useToast.js'
import { useQueryClient } from '@tanstack/react-query'

const navigation = [
  { label: 'Overview', to: '/dashboard', icon: LayoutDashboard },
  { label: 'My resumes', to: '/resumes', icon: FileText },
  { label: 'Resume analyzer', to: '/analyzer', icon: FileSearch },
  { label: 'Interview practice', to: '/interview', icon: MessageSquareText },
  { label: 'Job Finder', to: '/dashboard/jobs', icon: BriefcaseBusiness },
  { label: 'Find jobs using AI', to: '/dashboard/ai-jobs', icon: Sparkles },
  { label: 'Interview history', to: '/dashboard/interview-history', icon: History },
  { label: 'Profile', to: '/profile', icon: UserRound },
  { label: 'Settings', to: '/settings', icon: Settings2 },
]

export default function AppShell() {
  const [menuOpen, setMenuOpen] = useState(false)
  const [collapsed, setCollapsed] = useState(false)
  const [theme, setTheme] = useState(() => localStorage.getItem('careerpilot-theme') === 'dark' ? 'dark' : 'light')
  const { logout } = useAuth()
  const toast = useToast()
  const queryClient = useQueryClient()
  const navigate = useNavigate()
  const location = useLocation()
  const currentPage = navigation.find(({ to }) => to === location.pathname)?.label ?? 'Overview'
  const closeMenu = () => setMenuOpen(false)
  useEffect(() => { document.documentElement.dataset.theme = theme; localStorage.setItem('careerpilot-theme', theme) }, [theme])
  useEffect(() => { const syncTheme = () => setTheme(localStorage.getItem('careerpilot-theme') === 'dark' ? 'dark' : 'light'); window.addEventListener('careerpilot:theme-change', syncTheme); return () => window.removeEventListener('careerpilot:theme-change', syncTheme) }, [])
  const onLogout = async () => {
    closeMenu()
    try {
      await logout()
      queryClient.clear()
      toast('You’ve been signed out.')
      navigate('/login', { replace: true })
    } catch (error) {
      toast(error.response?.data?.message || 'Sign out could not reach the server. Please try again.', 'error')
    }
  }

  return (
    <div className={`app-frame${collapsed ? ' sidebar-collapsed' : ''}`}>
      {menuOpen && <button className="drawer-scrim" aria-label="Close navigation" onClick={closeMenu} />}
      <aside className={`app-sidebar ${menuOpen ? 'is-open' : ''}`}>
        <div className="sidebar-top">
          <BrandMark onClick={closeMenu} />
          <button className="icon-button collapse-sidebar" aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'} title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'} onClick={() => setCollapsed((value) => !value)}>{collapsed ? <PanelLeftOpen size={17} /> : <PanelLeftClose size={17} />}</button>
          <button className="icon-button mobile-close" aria-label="Close navigation" onClick={closeMenu}><X size={20} /></button>
        </div>
        <div className="workspace-label">WORKSPACE</div>
        <nav className="side-nav" aria-label="Workspace navigation">
          {navigation.map(({ label, to, icon: Icon }) => (
            <NavLink key={to} to={to} end={to === '/dashboard'} onClick={closeMenu} className={({ isActive }) => `side-link${isActive ? ' active' : ''}`}>
              <Icon size={18} strokeWidth={1.8} />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <div className="sidebar-tip">
            <span className="tip-icon"><ArrowUpRight size={17} /></span>
            <p><strong>Your next move</strong><br />A clearer career path starts with one small step.</p>
          </div>
          <button className="sidebar-logout" onClick={onLogout}><LogOut size={15} /> Sign out</button>
          <div className="sidebar-version">CareerPilot AI <span>Preview</span></div>
        </div>
      </aside>

      <div className="app-main">
        <header className="app-topbar">
          <button className="icon-button mobile-menu" aria-label="Open navigation" onClick={() => setMenuOpen(true)}><Menu size={21} /></button>
          <div className="breadcrumb"><span>Workspace</span><span className="breadcrumb-slash">/</span><strong>{currentPage}</strong></div>
      <div className="topbar-right"><span className="status-dot" /> <span>AI workspace</span><button className="icon-button theme-toggle" onClick={() => setTheme((value) => value === 'dark' ? 'light' : 'dark')} aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`} title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}>{theme === 'dark' ? <Sun size={17} /> : <Moon size={17} />}</button><NavLink to="/profile" className="topbar-profile" aria-label="Open profile"><UserRound size={17} /></NavLink></div>
        </header>
        <main className="page-content"><Outlet /></main>
      </div>
    </div>
  )
}
