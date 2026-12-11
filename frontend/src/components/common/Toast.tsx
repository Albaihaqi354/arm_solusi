import { useEffect, useState } from 'react'

interface ToastProps {
  message: string
  type?: 'error' | 'success' | 'warning'
  onClose: () => void
  duration?: number
}

export default function Toast({ message, type = 'error', onClose, duration = 4000 }: ToastProps) {
  const [visible, setVisible] = useState(true)

  useEffect(() => {
    const t = setTimeout(() => {
      setVisible(false)
      setTimeout(onClose, 300)
    }, duration)
    return () => clearTimeout(t)
  }, [duration, onClose])

  const styles = {
    error: 'bg-red-600 text-white',
    success: 'bg-green-600 text-white',
    warning: 'bg-yellow-500 text-white',
  }

  const icons = { error: '✕', success: '✓', warning: '⚠' }

  return (
    <div
      className={`fixed bottom-5 right-5 z-50 flex items-center gap-3 px-4 py-3 rounded-xl shadow-lg min-w-64 max-w-sm transition-all duration-300 ${styles[type]} ${visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-2'}`}
    >
      <span className="font-bold text-sm">{icons[type]}</span>
      <p className="text-sm flex-1">{message}</p>
      <button onClick={() => { setVisible(false); setTimeout(onClose, 300) }} className="opacity-70 hover:opacity-100 text-lg leading-none">×</button>
    </div>
  )
}

// Hook untuk pakai toast
import { useCallback } from 'react'

interface ToastState {
  message: string
  type: 'error' | 'success' | 'warning'
  id: number
}

export function useToast() {
  const [toasts, setToasts] = useState<ToastState[]>([])

  const show = useCallback((message: string, type: ToastState['type'] = 'error') => {
    const id = Date.now()
    setToasts(prev => [...prev, { message, type, id }])
  }, [])

  const remove = useCallback((id: number) => {
    setToasts(prev => prev.filter(t => t.id !== id))
  }, [])

  const ToastContainer = () => (
    <div className="fixed bottom-5 right-5 z-50 flex flex-col gap-2">
      {toasts.map(t => (
        <Toast key={t.id} message={t.message} type={t.type} onClose={() => remove(t.id)} />
      ))}
    </div>
  )

  return { show, ToastContainer }
}
