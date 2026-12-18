'use client'

import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react'
import type { AdminToastState } from '@/hooks/useAdminToast'

interface AdminToastProps {
  toast: AdminToastState | null
  onDismiss: () => void
}

export default function AdminToast({ toast, onDismiss }: AdminToastProps) {
  return (
    <div
      aria-live="polite"
      aria-atomic="true"
      className="fixed bottom-4 right-4 left-4 sm:left-auto sm:max-w-md z-50 pointer-events-none"
    >
      {toast && (
        <div
          key={toast.id}
          role="status"
          className={`pointer-events-auto flex items-center gap-3 px-4 py-3 rounded-md border shadow-lg transition-all ${
            toast.tone === 'error'
              ? 'bg-error text-on-error border-error'
              : toast.tone === 'info'
                ? 'bg-surface-subtle text-on-surface border-hairline'
                : 'bg-primary text-on-primary border-primary'
          }`}
        >
          {toast.tone === 'error' ? (
            <AlertCircle className="w-5 h-5 shrink-0" aria-hidden="true" />
          ) : toast.tone === 'info' ? (
            <Info className="w-5 h-5 shrink-0 text-primary" aria-hidden="true" />
          ) : (
            <CheckCircle2 className="w-5 h-5 shrink-0" aria-hidden="true" />
          )}
          <p className="text-sm font-medium flex-1 leading-snug">{toast.message}</p>
          <button
            type="button"
            onClick={onDismiss}
            aria-label="Fechar notificação"
            className="min-w-[40px] min-h-[40px] inline-flex items-center justify-center rounded-sm hover:opacity-80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      )}
    </div>
  )
}
