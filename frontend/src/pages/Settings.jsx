import { useEffect, useState } from 'react'
import { Moon, Sun } from 'lucide-react'

export default function Settings() {
  const [theme, setTheme] = useState(() => localStorage.getItem('careerpilot-theme') === 'dark' ? 'dark' : 'light')
  useEffect(() => { document.documentElement.dataset.theme = theme; localStorage.setItem('careerpilot-theme', theme); window.dispatchEvent(new Event('careerpilot:theme-change')) }, [theme])
  return <div className="settings-page"><header className="settings-header"><span className="eyebrow">WORKSPACE PREFERENCES</span><h1>Settings</h1><p>Adjust how CareerPilot looks on this device.</p></header><section className="settings-card"><div className="settings-card-heading"><h2>Appearance</h2><p>Your theme preference is saved in this browser.</p></div><div className="theme-options"><button className={`theme-option ${theme === 'light' ? 'selected' : ''}`} onClick={() => setTheme('light')} aria-pressed={theme === 'light'}><Sun size={18} /><span><strong>Light</strong><small>Soft neutral surfaces</small></span></button><button className={`theme-option ${theme === 'dark' ? 'selected' : ''}`} onClick={() => setTheme('dark')} aria-pressed={theme === 'dark'}><Moon size={18} /><span><strong>Dark</strong><small>Low light workspace</small></span></button></div></section></div>
}
