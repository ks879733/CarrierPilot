import { ArrowLeft, LockKeyhole, Sparkles } from 'lucide-react'
import { Link } from 'react-router-dom'

export default function AuthLayout({ title, description, children, alternate, alternateLabel, linkTo }) {
  return (
    <main className="auth-screen">
      <header className="auth-nav"><Link to="/" className="auth-back"><ArrowLeft size={16} /> Back to home</Link><Link to="/" className="brand-mark"><span className="brand-icon"><Sparkles size={19} /></span><span>CareerPilot<span className="brand-ai"> AI</span></span></Link><span className="auth-secure"><LockKeyhole size={13} /> Secure sign in</span></header>
      <section className="auth-card">
        <div className="auth-card-spark"><Sparkles size={18} /></div>
        <span className="eyebrow">YOUR NEXT CHAPTER</span>
        <h1>{title}</h1>
        <p className="auth-description">{description}</p>
        {children}
        <p className="auth-switch">{alternate} <Link to={linkTo}>{alternateLabel}</Link></p>
      </section>
      <footer className="auth-footer">Your career, on your terms. <span>•</span> CareerPilot AI</footer>
    </main>
  )
}
