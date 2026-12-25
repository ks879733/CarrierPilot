import { Sparkles } from 'lucide-react'
import { Link } from 'react-router-dom'

export default function BrandMark({ compact = false, onClick }) {
  return (
    <Link className="brand-mark" to="/" aria-label="CareerPilot AI home" onClick={onClick}>
      <span className="brand-icon"><Sparkles size={19} strokeWidth={2.2} /></span>
      {!compact && <span>CareerPilot<span className="brand-ai"> AI</span></span>}
    </Link>
  )
}
