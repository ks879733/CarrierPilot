import { useState } from 'react'
import { ArrowLeft, Check, Mail, MapPin, Phone, Save, UserRound } from 'lucide-react'
import { Link } from 'react-router-dom'
import { updateUserProfile } from '../services/user.api.js'
import { useAuth } from '../context/useAuth.js'
import { useToast } from '../context/useToast.js'
import { useQueryClient } from '@tanstack/react-query'
import { careerKeys, useProfileQuery } from '../hooks/useCareerQueries.js'

export default function Profile() {
  const { user, updateUser } = useAuth()
  useProfileQuery()
  const queryClient = useQueryClient()
  const toast = useToast()
  const [form, setForm] = useState({ fullName: user?.fullName || '', phone: user?.phone || '', bio: user?.profile?.bio || '', location: user?.profile?.location || '' })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [saved, setSaved] = useState(false)

  const onChange = (event) => {
    setSaved(false)
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }))
  }

  const onSubmit = async (event) => {
    event.preventDefault()
    setError('')
    const payload = { fullName: form.fullName.trim(), phone: form.phone.trim(), bio: form.bio.trim(), location: form.location.trim() }
    if (payload.fullName.length < 3 || payload.fullName.length > 50) return setError('Name must be between 3 and 50 characters.')
    if (!/^\d{10,15}$/.test(payload.phone)) return setError('Phone number must contain 10 to 15 digits.')
    if (payload.bio.length > 500) return setError('Bio can be up to 500 characters.')
    if (payload.location.length > 100) return setError('Location can be up to 100 characters.')
    setLoading(true)
    try {
      const response = await updateUserProfile(payload)
      updateUser(response.user)
      queryClient.setQueryData(careerKeys.profile, response.user)
      setSaved(true)
      toast('Your profile has been updated.')
    } catch (requestError) {
      const message = requestError.response?.data?.errors?.[0] || requestError.response?.data?.message || 'Your profile could not be saved. Please try again.'
      setError(message)
      toast(message, 'error')
    } finally {
      setLoading(false)
    }
  }

  const initial = form.fullName.trim().charAt(0).toUpperCase() || '?'
  return <div className="profile-page">
    <Link className="back-to-workspace" to="/dashboard"><ArrowLeft size={15} /> Back to overview</Link>
    <header className="profile-page-header"><div><span className="eyebrow">YOUR CAREERPILOT ACCOUNT</span><h1>Profile settings</h1><p>Keep your details up to date. You choose what to share with your workspace.</p></div></header>
    <div className="profile-layout"><aside className="profile-identity-card"><span className="identity-avatar">{initial}</span><h2>{form.fullName || 'Your name'}</h2><span className="identity-email">{user?.email}</span><div className="identity-rule" /><div className="identity-status"><span className="identity-status-dot" /> Account active</div><p>Your profile details help personalize your CareerPilot workspace.</p></aside>
      <section className="profile-form-card"><div className="profile-form-heading"><span className="profile-form-icon"><UserRound size={18} /></span><div><h2>Personal information</h2><p>Update your account details and profile.</p></div></div><form onSubmit={onSubmit} className="profile-form"><div className="profile-fields"><div className="form-field"><label htmlFor="profile-name">Full name</label><div className="input-wrap"><UserRound size={16} /><input id="profile-name" name="fullName" value={form.fullName} onChange={onChange} minLength={3} maxLength={50} autoComplete="name" required /></div></div><div className="form-field"><label htmlFor="profile-email">Email address</label><div className="input-wrap input-readonly"><Mail size={16} /><input id="profile-email" value={user?.email || ''} readOnly aria-describedby="email-note" /></div><small id="email-note">Email address is managed by your account.</small></div><div className="form-field"><label htmlFor="profile-phone">Phone number</label><div className="input-wrap"><Phone size={16} /><input id="profile-phone" name="phone" type="tel" inputMode="numeric" autoComplete="tel" value={form.phone} onChange={onChange} required /></div><small>Use 10 to 15 digits.</small></div><div className="form-field"><label htmlFor="profile-location">Location <span className="optional-label">Optional</span></label><div className="input-wrap"><MapPin size={16} /><input id="profile-location" name="location" value={form.location} onChange={onChange} maxLength={100} autoComplete="address-level2" placeholder="City, region" /></div></div><div className="form-field bio-field"><label htmlFor="profile-bio">A little about you <span className="optional-label">Optional</span></label><textarea id="profile-bio" name="bio" value={form.bio} onChange={onChange} maxLength={500} rows={4} placeholder="Share a little about your work and what you’re aiming for." /><small>{form.bio.length} / 500 characters</small></div></div>{error && <div className="form-error" role="alert">{error}</div>}<div className="profile-form-actions">{saved && <span className="saved-indicator"><Check size={14} /> Saved</span>}<button type="submit" className="button button-primary" disabled={loading}>{loading ? <><span className="button-spinner" /> Saving…</> : <><Save size={15} /> Save changes</>}</button></div></form></section>
    </div>
  </div>
}
