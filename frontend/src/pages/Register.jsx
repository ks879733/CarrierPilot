import { useState } from 'react'
import { AtSign, ArrowRight, Phone, UserRound } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import AuthLayout from '../components/auth/AuthLayout.jsx'
import PasswordField from '../components/auth/PasswordField.jsx'
import { registerUser } from '../services/auth.api.js'
import { useToast } from '../context/useToast.js'

function getErrorMessage(error) {
  const data = error.response?.data
  return data?.message || data?.errors?.[0] || 'We couldn’t create your account. Please try again.'
}

export default function Register() {
  const [form, setForm] = useState({ fullName: '', email: '', password: '', phone: '' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()
  const toast = useToast()
  const onChange = (event) => setForm((current) => ({ ...current, [event.target.name]: event.target.value }))

  const onSubmit = async (event) => {
    event.preventDefault()
    setError('')
    const fullName = form.fullName.trim()
    const phone = form.phone.replace(/\D/g, '')
    if (fullName.length < 3 || fullName.length > 50) return setError('Enter a name between 3 and 50 characters.')
    if (phone.length < 10 || phone.length > 15) return setError('Enter a phone number with 10 to 15 digits.')
    setLoading(true)
    try {
      await registerUser({ ...form, fullName, email: form.email.trim(), phone })
      toast('Your account is ready. Sign in to continue.')
      navigate('/login', { replace: true, state: { registered: true } })
    } catch (requestError) {
      const message = getErrorMessage(requestError)
      setError(message)
      toast(message, 'error')
    } finally {
      setLoading(false)
    }
  }

  return (
    <AuthLayout title="Make room for what’s next." description="Create your account and start building your next career move." alternate="Already have an account?" alternateLabel="Sign in" linkTo="/login">
      <form className="auth-form" onSubmit={onSubmit}>
        <div className="form-field"><label htmlFor="fullName">Full name</label><div className="input-wrap"><UserRound size={17} /><input id="fullName" name="fullName" type="text" autoComplete="name" minLength={3} maxLength={50} placeholder="Your name" value={form.fullName} onChange={onChange} required /></div></div>
        <div className="form-field"><label htmlFor="email">Email address</label><div className="input-wrap"><AtSign size={17} /><input id="email" name="email" type="email" autoComplete="email" placeholder="you@example.com" value={form.email} onChange={onChange} required /></div></div>
        <PasswordField value={form.password} onChange={onChange} autoComplete="new-password" />
        <div className="form-field"><label htmlFor="phone">Phone number</label><div className="input-wrap"><Phone size={17} /><input id="phone" name="phone" type="tel" autoComplete="tel" inputMode="numeric" placeholder="10 to 15 digits" value={form.phone} onChange={onChange} required /></div><small>Include 10–15 digits, with or without a country code.</small></div>
        {error && <div className="form-error" role="alert">{error}</div>}
        <button className="button button-primary auth-submit" type="submit" disabled={loading}>{loading ? <><span className="button-spinner" /> Creating account…</> : <>Create account <ArrowRight size={17} /></>}</button>
      </form>
    </AuthLayout>
  )
}
