import { useCallback, useEffect, useState } from 'react'
import { AuthContext } from './authContext.js'
import { getCurrentUser, loginUser, logoutUser } from '../services/auth.api.js'

export default function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [status, setStatus] = useState('loading')

  useEffect(() => {
    let active = true
    getCurrentUser().then((response) => {
      if (!active) return
      setUser(response.user)
      setStatus('authenticated')
    }).catch(() => {
      if (!active) return
      setUser(null)
      setStatus('anonymous')
    })
    return () => { active = false }
  }, [])

  useEffect(() => {
    const expireSession = () => {
      setUser(null)
      setStatus('anonymous')
    }
    window.addEventListener('careerpilot:session-expired', expireSession)
    return () => window.removeEventListener('careerpilot:session-expired', expireSession)
  }, [])

  const login = useCallback(async (credentials) => {
    const response = await loginUser(credentials)
    setUser(response.user)
    setStatus('authenticated')
    return response
  }, [])

  const logout = useCallback(async () => {
    try {
      await logoutUser()
    } finally {
      setUser(null)
      setStatus('anonymous')
    }
  }, [])

  const updateUser = useCallback((updatedUser) => {
    setUser((current) => ({ ...current, ...updatedUser }))
  }, [])

  return <AuthContext.Provider value={{ user, status, login, logout, updateUser }}>{children}</AuthContext.Provider>
}
