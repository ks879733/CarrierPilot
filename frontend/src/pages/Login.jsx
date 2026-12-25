import { useState } from 'react'
import { AtSign, ArrowRight } from 'lucide-react'
import { useLocation, useNavigate } from 'react-router-dom'
import AuthLayout from '../components/auth/AuthLayout.jsx'
import PasswordField from '../components/auth/PasswordField.jsx'
import { useAuth } from '../context/useAuth.js'
import { useToast } from '../context/useToast.js'

function getErrorMessage(error) {
  return error.response?.data?.message || 'We couldn’t sign you in. Please try again.'
}

export default function Login() {
  const [form, setForm] = useState({ email: '', password: '' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const { login } = useAuth()
  const toast = useToast()
  const navigate = useNavigate()
  const location = useLocation()

  const onChange = (event) => setForm((current) => ({ ...current, [event.target.name]: event.target.value }))
  const onSubmit = async (event) => {
    event.preventDefault()
    setError('')
    setLoading(true)
    try {
      await login({ email: form.email.trim(), password: form.password })
      toast('Welcome back.')
      navigate(location.state?.from?.pathname || '/dashboard', { replace: true })
    } catch (requestError) {
      const message = getErrorMessage(requestError)
      setError(message)
      toast(message, 'error')
    } finally {
      setLoading(false)
    }
  }

  return (
    <AuthLayout title="Welcome back." description="Sign in to pick up where your career journey left off." alternate="New to CareerPilot?" alternateLabel="Create an account" linkTo="/register">
      <form className="auth-form" onSubmit={onSubmit}>
        <div className="form-field"><label htmlFor="email">Email address</label><div className="input-wrap"><AtSign size={17} /><input id="email" name="email" type="email" autoComplete="email" placeholder="you@example.com" value={form.email} onChange={onChange} required /></div></div>
        <PasswordField value={form.password} onChange={onChange} />
        {error && <div className="form-error" role="alert">{error}</div>}
        <button className="button button-primary auth-submit" type="submit" disabled={loading}>{loading ? <><span className="button-spinner" /> Signing you in…</> : <>Sign in <ArrowRight size={17} /></>}</button>
      </form>
    </AuthLayout>
  )
}
