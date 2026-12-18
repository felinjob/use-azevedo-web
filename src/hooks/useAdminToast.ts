'use client'

import { useCallback, useEffect, useRef, useState } from 'react'

export type AdminToastTone = 'success' | 'error' | 'info'

export interface AdminToastState {
  id: number
  message: string
  tone: AdminToastTone
}

export function useAdminToast(autoHideMs = 4500) {
  const [toast, setToast] = useState<AdminToastState | null>(null)
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  const dismissToast = useCallback(() => {
    if (timerRef.current) {
      clearTimeout(timerRef.current)
      timerRef.current = null
    }
    setToast(null)
  }, [])

  const showToast = useCallback(
    (message: string, tone: AdminToastTone = 'success') => {
      if (timerRef.current) {
        clearTimeout(timerRef.current)
      }
      setToast({ id: Date.now(), message, tone })
      timerRef.current = setTimeout(() => {
        setToast(null)
        timerRef.current = null
      }, autoHideMs)
    },
    [autoHideMs]
  )

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current)
    }
  }, [])

  return { toast, showToast, dismissToast }
}
