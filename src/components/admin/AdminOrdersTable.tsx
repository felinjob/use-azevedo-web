'use client'

import { OrderStatus } from '@prisma/client'
import { MessageCircle } from 'lucide-react'
import OrderRowActions, { type SerializedOrderDetails } from '@/components/admin/OrderRowActions'
import MarkAsPaidButton from '@/components/admin/MarkAsPaidButton'
import AdminOrderMobileCards from '@/components/admin/AdminOrderMobileCards'
import { formatCurrency } from '@/lib/formatters'
import { ORDER_STATUS_BADGES, getOrderWhatsAppUrl } from '@/lib/admin-order-helpers'
import type { AdminToastTone } from '@/hooks/useAdminToast'

export interface AdminOrderListItem {
  id: string
  orderNumber: string
  createdAtLabel: string
  status: OrderStatus
  shippingType: SerializedOrderDetails['shippingType']
  trackingCode: string | null
  total: number
  paymentMethod: string
  hasMadeToOrder: boolean
  serialized: SerializedOrderDetails
}

interface AdminOrdersTableProps {
  orders: AdminOrderListItem[]
  onFeedback: (message: string, tone?: AdminToastTone) => void
}

export default function AdminOrdersTable({ orders, onFeedback }: AdminOrdersTableProps) {
  return (
    <>
      <AdminOrderMobileCards orders={orders} onFeedback={onFeedback} />

      <div className="hidden md:block bg-surface border border-hairline rounded-md overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-surface-subtle border-b border-hairline text-xs uppercase font-semibold text-on-surface-muted tracking-wider">
              <tr>
                <th className="px-4 py-3.5">Pedido</th>
                <th className="px-4 py-3.5">Cliente &amp; Cidade</th>
                <th className="px-4 py-3.5">Peças</th>
                <th className="px-4 py-3.5">Logística</th>
                <th className="px-4 py-3.5">Total</th>
                <th className="px-4 py-3.5">Status</th>
                <th className="px-4 py-3.5 text-right">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-hairline">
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
                  <tr
                    key={order.id}
                    className={`transition-colors ${
                      isMotoboy ? 'bg-accent-subtle/35 hover:bg-accent-subtle/55' : 'hover:bg-surface-subtle/60'
                    }`}
                  >
                    <td className="px-4 py-3.5 whitespace-nowrap">
                      <p className="font-mono font-semibold text-on-surface">{order.orderNumber}</p>
                      <p className="text-xs text-on-surface-muted mt-0.5">{order.createdAtLabel}</p>
                    </td>
                    <td className="px-4 py-3.5">
                      <p className="font-semibold text-on-surface">{order.serialized.customer.name}</p>
                      {order.serialized.address && (
                        <p className="text-xs text-on-surface-muted">
                          {order.serialized.address.neighborhood}, {order.serialized.address.city}/
                          {order.serialized.address.state}
                        </p>
                      )}
                    </td>
                    <td className="px-4 py-3.5 max-w-xs">
                      <div className="space-y-1">
                        {order.serialized.items.map((item) => (
                          <p key={item.id} className="text-xs text-on-surface leading-snug">
                            <span className="font-semibold">{item.quantity}x</span> {item.productName}{' '}
                            <span className="text-on-surface-muted">
                              ({item.variantSize} • {item.variantColor})
                            </span>
                          </p>
                        ))}
                      </div>
                      {order.hasMadeToOrder && (
                        <span className="inline-block mt-1.5 px-2 py-0.5 bg-accent-subtle text-on-surface border border-hairline text-[11px] font-medium rounded-full">
                          Sob Encomenda
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3.5 whitespace-nowrap">
                      {isMotoboy ? (
                        <div className="space-y-1.5">
                          <span className="inline-block px-2.5 py-1 text-xs font-semibold rounded-full bg-accent-subtle text-on-surface border border-accent">
                            Motoboy RJ • Combinar por fora
                          </span>
                          <div>
                            <a
                              href={whatsappUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
                            >
                              <MessageCircle className="w-3.5 h-3.5" aria-hidden="true" />
                              Combinar no WhatsApp
                            </a>
                          </div>
                        </div>
                      ) : (
                        <span className="inline-block px-2.5 py-1 text-xs font-medium rounded-full bg-surface-subtle text-on-surface border border-hairline">
                          {order.shippingType === 'PICKUP' ? 'Retirada' : 'Correios'}
                        </span>
                      )}
                      {order.trackingCode && (
                        <p className="text-xs font-mono text-on-surface-muted mt-1">{order.trackingCode}</p>
                      )}
                    </td>
                    <td className="px-4 py-3.5 whitespace-nowrap">
                      <p className="font-mono font-semibold text-on-surface">{formatCurrency(order.total)}</p>
                      <p className="text-xs text-on-surface-muted mt-0.5">{order.paymentMethod}</p>
                    </td>
                    <td className="px-4 py-3.5 whitespace-nowrap">
                      <span className={`inline-block px-2.5 py-1 text-xs font-semibold rounded-full border ${badge.className}`}>
                        {badge.label}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 text-right whitespace-nowrap">
                      <div className="inline-flex items-center justify-end gap-2">
                        {order.status === 'PENDING' && (
                          <MarkAsPaidButton orderNumber={order.orderNumber} onFeedback={onFeedback} />
                        )}
                        <OrderRowActions order={order.serialized} onFeedback={onFeedback} />
                      </div>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </div>
    </>
  )
}
