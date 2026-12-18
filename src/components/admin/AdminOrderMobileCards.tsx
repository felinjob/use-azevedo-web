'use client'

import { MessageCircle } from 'lucide-react'
import OrderRowActions from '@/components/admin/OrderRowActions'
import MarkAsPaidButton from '@/components/admin/MarkAsPaidButton'
import { formatCurrency } from '@/lib/formatters'
import { ORDER_STATUS_BADGES, getOrderWhatsAppUrl } from '@/lib/admin-order-helpers'
import type { AdminOrderListItem } from '@/components/admin/AdminOrdersTable'
import type { AdminToastTone } from '@/hooks/useAdminToast'

interface AdminOrderMobileCardsProps {
  orders: AdminOrderListItem[]
  onFeedback: (message: string, tone?: AdminToastTone) => void
}

export default function AdminOrderMobileCards({ orders, onFeedback }: AdminOrderMobileCardsProps) {
  return (
    <div className="grid grid-cols-1 gap-3 md:hidden">
      {orders.map((order) => {
        const badge = ORDER_STATUS_BADGES[order.status]
        const isMotoboy = order.shippingType === 'MOTOBOY_RJ'
        const whatsappUrl = getOrderWhatsAppUrl({
          phone: order.serialized.customer.phone,
          customerName: order.serialized.customer.name,
          orderNumber: order.orderNumber,
          shippingType: order.shippingType,
        })

        return (
          <article
            key={order.id}
            className={`bg-surface border rounded-md p-4 space-y-3 ${
              isMotoboy ? 'border-accent' : 'border-hairline'
            }`}
          >
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="font-mono font-semibold text-sm text-on-surface">{order.orderNumber}</p>
                <p className="text-xs text-on-surface-muted mt-0.5">{order.createdAtLabel}</p>
              </div>
              <span className={`px-2.5 py-1 text-xs font-semibold rounded-full border ${badge.className}`}>
                {badge.label}
              </span>
            </div>

            <div>
              <p className="font-semibold text-sm text-on-surface">{order.serialized.customer.name}</p>
              {order.serialized.address && (
                <p className="text-xs text-on-surface-muted">
                  {order.serialized.address.neighborhood}, {order.serialized.address.city}/
                  {order.serialized.address.state}
                </p>
              )}
            </div>

            {isMotoboy && (
              <div className="p-2.5 bg-accent-subtle border border-accent rounded-sm flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-on-surface">
                  Motoboy RJ • Combinar por fora
                </span>
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="min-h-[36px] inline-flex items-center gap-1 px-2.5 py-1 bg-primary text-on-primary text-xs font-semibold rounded-sm"
                >
                  <MessageCircle className="w-3.5 h-3.5" aria-hidden="true" />
                  Combinar
                </a>
              </div>
            )}

            <div className="flex items-center justify-between text-xs pt-1">
              <span className="text-on-surface-muted">
                {order.serialized.items.length} item(ns) • {order.paymentMethod}
              </span>
              <span className="font-mono font-semibold text-sm text-on-surface">
                {formatCurrency(order.total)}
              </span>
            </div>

            <div className="flex flex-wrap items-center justify-end gap-2 pt-2 border-t border-hairline">
              {order.status === 'PENDING' && (
                <MarkAsPaidButton orderNumber={order.orderNumber} onFeedback={onFeedback} />
              )}
              <OrderRowActions order={order.serialized} onFeedback={onFeedback} />
            </div>
          </article>
        )
      })}
    </div>
  )
}
