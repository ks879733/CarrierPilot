import { Eye, EyeOff, LockKeyhole } from 'lucide-react'
import { useState } from 'react'

export default function PasswordField({ id = 'password', value, onChange, autoComplete = 'current-password', minLength = 8 }) {
  const [visible, setVisible] = useState(false)
  return (
    <div className="form-field">
      <label htmlFor={id}>Password</label>
      <div className="input-wrap"><LockKeyhole size={17} /><input id={id} name="password" type={visible ? 'text' : 'password'} value={value} onChange={onChange} autoComplete={autoComplete} minLength={minLength} required /><button type="button" className="password-toggle" aria-label={visible ? 'Hide password' : 'Show password'} onClick={() => setVisible((current) => !current)}>{visible ? <EyeOff size={17} /> : <Eye size={17} />}</button></div>
      {autoComplete === 'new-password' && <small>Use at least 8 characters.</small>}
    </div>
  )
}
