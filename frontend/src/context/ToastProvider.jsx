import { useCallback, useState } from 'react'
import { Check, CircleAlert, X } from 'lucide-react'
import { ToastContext } from './toastContext.js'

export default function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([])
  const dismiss = useCallback((id) => setToasts((current) => current.filter((toast) => toast.id !== id)), [])
  const toast = useCallback((message, type = 'success') => {
    const id = `${Date.now()}-${Math.random()}`
    setToasts((current) => [...current, { id, message, type }])
    window.setTimeout(() => dismiss(id), 4200)
  }, [dismiss])

  return (
    <ToastContext.Provider value={toast}>
      {children}
      <div className="toast-stack" aria-live="polite" aria-atomic="false">
        {toasts.map(({ id, message, type }) => (
          <div key={id} className={`toast-item ${type}`} role="status">
            <span className="toast-icon">{type === 'success' ? <Check size={16} /> : <CircleAlert size={16} />}</span>
            <span>{message}</span>
            <button className="toast-dismiss" aria-label="Dismiss notification" onClick={() => dismiss(id)}><X size={15} /></button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  )
}
