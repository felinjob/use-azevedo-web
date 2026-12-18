'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { markOrderAsPaid } from '@/app/actions/mark-order-paid'
import { Check } from 'lucide-react'
import type { AdminToastTone } from '@/hooks/useAdminToast'

interface MarkAsPaidButtonProps {
  orderNumber: string
  onFeedback?: (message: string, tone?: AdminToastTone) => void
}

export default function MarkAsPaidButton({ orderNumber, onFeedback }: MarkAsPaidButtonProps) {
  const router = useRouter()
  const [isLoading, setIsLoading] = useState(false)

  const handleMarkAsPaid = async () => {
    if (
      !window.confirm(
        'Tem certeza que deseja marcar este pedido como PAGO manualmente? Esta ação dará baixa no estoque automaticamente.'
      )
    ) {
      return
    }

    setIsLoading(true)
    const res = await markOrderAsPaid(orderNumber)
    setIsLoading(false)

    if (!res.success) {
      onFeedback?.(res.error || 'Erro ao dar baixa manual no pedido.', 'error')
      return
    }

    router.refresh()
    onFeedback?.(`Pedido ${orderNumber} marcado como PAGO.`)
  }

  return (
    <button
      type="button"
      onClick={handleMarkAsPaid}
      disabled={isLoading}
      className="min-h-[40px] inline-flex items-center justify-center gap-1.5 px-3 py-2 bg-surface-subtle text-primary border border-hairline hover:bg-accent-subtle transition-colors text-xs font-semibold rounded-sm disabled:opacity-50 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring"
      title="Marcar como Pago"
    >
      {isLoading ? (
        'Salvando...'
      ) : (
        <>
          <Check className="w-3.5 h-3.5" aria-hidden="true" />
          Baixa Manual
        </>
      )}
    </button>
  )
}
