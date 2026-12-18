'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { toggleProductActive, deleteProduct } from '@/app/actions/manage-products'
import { Trash2 } from 'lucide-react'
import type { AdminToastTone } from '@/hooks/useAdminToast'

interface ToggleProductButtonProps {
  id: string
  name?: string
  isActive: boolean
  onFeedback?: (message: string, tone?: AdminToastTone) => void
}

export default function ToggleProductButton({
  id,
  name,
  isActive,
  onFeedback,
}: ToggleProductButtonProps) {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [deleting, setDeleting] = useState(false)

  const notify = (message: string, tone: AdminToastTone = 'success') => {
    if (onFeedback) {
      onFeedback(message, tone)
    }
  }

  const handleToggle = async () => {
    setLoading(true)
    const res = await toggleProductActive(id, isActive)
    setLoading(false)

    if (!res.success) {
      notify(res.error || 'Erro ao atualizar visibilidade da peça.', 'error')
      return
    }

    router.refresh()
    notify(
      isActive
        ? `"${name || 'Peça'}" arquivada do catálogo.`
        : `"${name || 'Peça'}" ativada na loja.`
    )
  }

  const handleDelete = async () => {
    const label = name ? `"${name}"` : 'esta peça'
    if (!window.confirm(`Deseja realmente excluir ${label} do catálogo?`)) return

    setDeleting(true)
    const res = await deleteProduct(id)
    setDeleting(false)

    if (!res.success) {
      notify(res.error || 'Erro ao excluir peça.', 'error')
      return
    }

    router.refresh()
    if (res.archived && res.message) {
      notify(res.message, 'info')
    } else {
      notify(`"${name || 'Peça'}" excluída do catálogo.`)
    }
  }

  return (
    <div className="inline-flex items-center gap-2">
      <button
        type="button"
        onClick={handleToggle}
        disabled={loading || deleting}
        className={`min-h-[40px] px-3.5 py-2 text-xs font-semibold rounded-sm border transition-colors disabled:opacity-50 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring ${
          isActive
            ? 'bg-accent-subtle text-on-surface border-hairline hover:bg-surface-subtle'
            : 'bg-primary text-on-primary border-primary hover:bg-primary-hover'
        }`}
      >
        {loading ? 'Salvando...' : isActive ? 'Arquivar' : 'Ativar'}
      </button>
      <button
        type="button"
        onClick={handleDelete}
        disabled={loading || deleting}
        aria-label={`Excluir ${name || 'peça'}`}
        title="Excluir peça"
        className="min-w-[40px] min-h-[40px] inline-flex items-center justify-center text-on-surface-muted hover:text-error hover:bg-surface-subtle border border-transparent hover:border-hairline rounded-sm transition-colors disabled:opacity-50 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring"
      >
        <Trash2 className="w-4 h-4" aria-hidden="true" />
      </button>
    </div>
  )
}
