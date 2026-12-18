'use client'

import { CheckCircle2, AlertTriangle, Loader2 } from 'lucide-react'

interface ProductFormActionBarProps {
  colorsCount: number
  variantsCount: number
  isEditing: boolean
  isSaving: boolean
  isQueuePending: boolean
  isDirty: boolean
  toastMessage: string
}

export default function ProductFormActionBar({
  colorsCount,
  variantsCount,
  isEditing,
  isSaving,
  isQueuePending,
  isDirty,
  toastMessage,
}: ProductFormActionBarProps) {
  return (
    <div className="fixed bottom-0 left-0 right-0 md:left-64 bg-[var(--color-surface)]/95 backdrop-blur-md border-t border-[var(--color-hairline)] px-4 py-3 sm:px-6 md:px-8 z-40">
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3 text-xs text-[var(--color-on-surface-muted)]">
          <span className="font-mono tabular-nums">
            <strong className="text-[var(--color-on-surface)]">{colorsCount}</strong> cor(es) •{' '}
            <strong className="text-[var(--color-on-surface)]">{variantsCount}</strong> variação(ões)
          </span>

          {isDirty && !isSaving && (
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[var(--color-accent-subtle)] border border-[var(--color-accent)] text-[var(--color-on-surface)] font-medium">
              <AlertTriangle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              Alterações não salvas
            </span>
          )}

          <div aria-live="polite" role="status" className="min-h-[24px] flex items-center">
            {toastMessage && (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[var(--color-primary)] text-[var(--color-on-primary)] font-medium">
                <CheckCircle2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                {toastMessage}
              </span>
            )}
          </div>
        </div>

        <button
          type="submit"
          disabled={isSaving || isQueuePending}
          className="h-12 bg-[var(--color-primary)] hover:bg-[var(--color-primary-hover)] text-[var(--color-on-primary)] px-8 text-xs sm:text-sm font-semibold tracking-widest uppercase transition-colors disabled:opacity-70 disabled:cursor-not-allowed rounded-sm w-full sm:w-auto flex items-center justify-center gap-2 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-focus-ring)]"
        >
          {isSaving && <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />}
          {isSaving
            ? 'Salvando...'
            : isQueuePending
              ? 'Finalizando envio de fotos...'
              : isEditing
                ? 'Salvar Alterações da Peça'
                : 'Publicar Peça na Loja'}
        </button>
      </div>
    </div>
  )
}
