'use client'

import { useState } from 'react'
import { Eye } from 'lucide-react'
import OrderDetailsModal, {
  type SerializedOrderDetails,
  type SerializedOrderItem,
} from '@/components/admin/OrderDetailsModal'
import type { AdminToastTone } from '@/hooks/useAdminToast'

export type { SerializedOrderDetails, SerializedOrderItem }

interface OrderRowActionsProps {
  order: SerializedOrderDetails
  onFeedback?: (message: string, tone?: AdminToastTone) => void
}

export default function OrderRowActions({ order, onFeedback }: OrderRowActionsProps) {
  const [isOpen, setIsOpen] = useState(false)

  return (
    <>
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        className="min-h-[40px] inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-primary bg-surface-subtle border border-hairline hover:bg-accent-subtle transition-colors rounded-sm cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring"
        title="Ver detalhes e atualizar pedido"
      >
        <Eye className="w-3.5 h-3.5" aria-hidden="true" />
        Detalhes
      </button>

      {isOpen && (
        <OrderDetailsModal
          order={order}
          onClose={() => setIsOpen(false)}
          onFeedback={onFeedback}
        />
      )}
    </>
  )
}
