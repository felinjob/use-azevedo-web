'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { OrderStatus, ShippingType } from '@prisma/client'
import { updateOrderStatus } from '@/app/actions/update-order-status'
import { Check, X, MessageCircle } from 'lucide-react'
import { ORDER_STATUS_LABELS, getOrderWhatsAppUrl } from '@/lib/admin-order-helpers'
import OrderDetailsCustomerBlock from '@/components/admin/OrderDetailsCustomerBlock'
import OrderDetailsItemsBlock from '@/components/admin/OrderDetailsItemsBlock'
import type { AdminToastTone } from '@/hooks/useAdminToast'

export interface SerializedOrderItem {
  id: string
  productName: string
  variantSize: string
  variantColor: string
  quantity: number
  unitPrice: number
  totalPrice: number
  isMadeToOrder: boolean
}

export interface SerializedOrderDetails {
  id: string
  orderNumber: string
  status: OrderStatus
  shippingType: ShippingType
  trackingCode?: string | null
  motoboyNotes?: string | null
  subtotal: number
  shippingCost: number
  discount: number
  total: number
  customer: { name: string; email: string; phone: string; cpf: string }
  address?: {
    street: string
    number: string
    complement?: string | null
    neighborhood: string
    city: string
    state: string
    zipCode: string
  } | null
  items: SerializedOrderItem[]
}

interface OrderDetailsModalProps {
  order: SerializedOrderDetails
  onClose: () => void
  onFeedback?: (message: string, tone?: AdminToastTone) => void
}

export default function OrderDetailsModal({ order, onClose, onFeedback }: OrderDetailsModalProps) {
  const router = useRouter()
  const [status, setStatus] = useState<OrderStatus>(order.status)
  const [tracking, setTracking] = useState(order.trackingCode || '')
  const [isSaving, setIsSaving] = useState(false)

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [onClose])

  const handleSave = async () => {
    setIsSaving(true)
    const res = await updateOrderStatus({ orderId: order.id, status, trackingCode: tracking })
    setIsSaving(false)
    if (res.success) {
      router.refresh()
      onFeedback?.(`Pedido ${order.orderNumber} atualizado com sucesso.`)
      onClose()
    } else {
      onFeedback?.(res.error || 'Erro ao atualizar pedido.', 'error')
    }
  }

  const isMotoboy = order.shippingType === 'MOTOBOY_RJ'
  const whatsappUrl = getOrderWhatsAppUrl({
    phone: order.customer.phone,
    customerName: order.customer.name,
    orderNumber: order.orderNumber,
    shippingType: order.shippingType,
  })

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby={`order-modal-title-${order.id}`}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-on-surface/55 backdrop-blur-xs text-left"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
    >
      <div className="bg-surface w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-lg shadow-xl border border-hairline">
        <div className="sticky top-0 bg-surface z-10 flex justify-between items-center px-6 py-4 border-b border-hairline">
          <div>
            <span className="text-xs font-medium uppercase tracking-wider text-on-surface-muted block">
              Detalhes do Pedido
            </span>
            <h3 id={`order-modal-title-${order.id}`} className="font-serif text-xl text-on-surface font-semibold">
              Pedido <span className="font-mono">{order.orderNumber}</span>
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar detalhes do pedido"
            className="min-w-[44px] min-h-[44px] inline-flex items-center justify-center rounded-sm text-on-surface-muted hover:text-on-surface hover:bg-surface-subtle transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        <div className="p-6 space-y-5">
          {isMotoboy && (
            <div className="p-3.5 bg-accent-subtle border border-accent rounded-md flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-on-surface">
                  Motoboy RJ • Combinar por fora
                </p>
                <p className="text-xs text-on-surface-muted mt-0.5">
                  Combine o valor da corrida e janela de entrega diretamente com a cliente.
                </p>
              </div>
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="min-h-[40px] inline-flex items-center justify-center gap-1.5 bg-primary hover:bg-primary-hover text-on-primary text-xs font-semibold px-3.5 py-2 rounded-sm transition-colors shrink-0"
              >
                <MessageCircle className="w-4 h-4" aria-hidden="true" />
                Combinar no WhatsApp
              </a>
            </div>
          )}

          <OrderDetailsItemsBlock items={order.items} />

          <OrderDetailsCustomerBlock order={order} whatsappUrl={whatsappUrl} onFeedback={onFeedback} />

          <div className="p-4 bg-surface-subtle border border-hairline rounded-sm space-y-4">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-on-surface">
              Atualizar Andamento do Pedido
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor={`status-select-${order.id}`} className="block text-xs font-semibold text-on-surface-muted mb-1.5 uppercase tracking-wider">
                  Status do Pedido
                </label>
                <select
                  id={`status-select-${order.id}`}
                  value={status}
                  onChange={(e) => setStatus(e.target.value as OrderStatus)}
                  className="w-full min-h-[44px] text-base sm:text-sm bg-surface border border-hairline px-3 py-2 rounded-sm text-on-surface focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring"
                >
                  {Object.entries(ORDER_STATUS_LABELS).map(([key, label]) => (
                    <option key={key} value={key}>{label}</option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor={`tracking-input-${order.id}`} className="block text-xs font-semibold text-on-surface-muted mb-1.5 uppercase tracking-wider">
                  {isMotoboy ? 'Aviso sobre o Motoboy' : 'Código de Rastreio (Correios)'}
                </label>
                <input
                  id={`tracking-input-${order.id}`}
                  type="text"
                  value={tracking}
                  onChange={(e) => setTracking(e.target.value)}
                  className="w-full min-h-[44px] text-base sm:text-sm bg-surface border border-hairline px-3 py-2 rounded-sm text-on-surface font-mono focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring"
                  placeholder={isMotoboy ? 'Ex: Saiu para entrega às 14h' : 'Ex: OA123456789BR'}
                />
              </div>
            </div>
            <div className="flex justify-end gap-3 pt-2">
              <button type="button" onClick={onClose} className="min-h-[44px] px-4 py-2 text-sm font-medium text-on-surface bg-surface border border-hairline hover:bg-accent-subtle rounded-sm transition-colors cursor-pointer">
                Fechar
              </button>
              <button type="button" onClick={handleSave} disabled={isSaving} className="min-h-[44px] bg-primary text-on-primary text-sm font-medium px-5 py-2 rounded-sm inline-flex items-center justify-center gap-1.5 hover:bg-primary-hover transition-colors disabled:opacity-50 cursor-pointer">
                <Check className="w-4 h-4" aria-hidden="true" />
                {isSaving ? 'Salvando...' : 'Salvar Status'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
