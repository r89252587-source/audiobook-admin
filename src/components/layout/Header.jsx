import { CheckCircle, AlertCircle, XCircle } from 'lucide-react'
import { useAdminStore } from '../../store'

export function Header({ title, children }) {
  return (
    <div className="flex items-center justify-between h-14 px-6 border-b border-bg-4 flex-shrink-0">
      <h1 className="font-display font-bold text-lg text-ink-1">{title}</h1>
      <div className="flex items-center gap-2">{children}</div>
    </div>
  )
}

export function Toast() {
  const { toast } = useAdminStore()
  if (!toast) return null

  const icons = { success: CheckCircle, error: XCircle, warning: AlertCircle }
  const colors = { success: 'text-success', error: 'text-danger', warning: 'text-warning' }
  const Icon = icons[toast.type] || CheckCircle

  return (
    <div className="fixed bottom-6 right-6 z-50 fade-in">
      <div className="flex items-center gap-3 bg-bg-3 border border-bg-4 rounded-xl px-4 py-3 shadow-2xl">
        <Icon size={18} className={colors[toast.type] || colors.success} />
        <span className="text-ink-1 text-sm font-medium">{toast.message}</span>
      </div>
    </div>
  )
}

export function Loader() {
  return (
    <div className="flex items-center justify-center h-48">
      <div className="w-8 h-8 border-2 border-brand border-t-transparent rounded-full spinner" />
    </div>
  )
}

export function Empty({ text = 'No data found' }) {
  return (
    <div className="flex flex-col items-center justify-center h-48 text-ink-3">
      <p className="text-sm">{text}</p>
    </div>
  )
}

export function Confirm({ message, onConfirm, onCancel }) {
  return (
    <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center">
      <div className="card p-6 w-80 fade-in">
        <p className="text-ink-1 font-medium mb-1">Are you sure?</p>
        <p className="text-ink-2 text-sm mb-5">{message}</p>
        <div className="flex gap-2 justify-end">
          <button onClick={onCancel} className="btn-ghost">Cancel</button>
          <button onClick={onConfirm} className="btn-danger">Delete</button>
        </div>
      </div>
    </div>
  )
}
