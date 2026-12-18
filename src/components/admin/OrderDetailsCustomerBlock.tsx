'use client'

import { useState } from 'react'
import { Copy, MapPin, MessageCircle, User } from 'lucide-react'
import type { SerializedOrderDetails } from '@/components/admin/OrderDetailsModal'
import type { AdminToastTone } from '@/hooks/useAdminToast'

interface OrderDetailsCustomerBlockProps {
  order: SerializedOrderDetails
  whatsappUrl: string
  onFeedback?: (message: string, tone?: AdminToastTone) => void
}

export default function OrderDetailsCustomerBlock({
  order,
  whatsappUrl,
  onFeedback,
}: OrderDetailsCustomerBlockProps) {
  const [copied, setCopied] = useState(false)

  const handleCopyAddress = () => {
    if (!order.address) return
    const text = `${order.customer.name}\n${order.address.street}, ${order.address.number}${
      order.address.complement ? ` - ${order.address.complement}` : ''
    }\n${order.address.neighborhood} - ${order.address.city}/${order.address.state}\nCEP: ${
      order.address.zipCode
    }`
    navigator.clipboard.writeText(text)
    setCopied(true)
    onFeedback?.('Endereço copiado para a área de transferência.', 'info')
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      <div className="p-4 border border-hairline rounded-sm bg-surface-subtle space-y-1.5">
        <h4 className="text-xs font-semibold uppercase tracking-wider text-on-surface-muted flex items-center gap-1.5">
          <User className="w-3.5 h-3.5 text-primary" aria-hidden="true" />
          Dados da Cliente
        </h4>
        <p className="text-sm font-semibold text-on-surface">{order.customer.name}</p>
        <p className="text-xs text-on-surface-muted">
          CPF: <span className="font-mono text-on-surface">{order.customer.cpf}</span>
        </p>
        <p className="text-xs text-on-surface-muted">E-mail: {order.customer.email}</p>
        <div className="pt-2">
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="min-h-[40px] inline-flex items-center gap-1.5 bg-primary hover:bg-primary-hover text-on-primary text-xs font-semibold px-3.5 py-2 rounded-sm transition-colors"
          >
            <MessageCircle className="w-3.5 h-3.5" aria-hidden="true" />
            WhatsApp ({order.customer.phone})
          </a>
        </div>
      </div>

      <div className="p-4 border border-hairline rounded-sm bg-surface-subtle space-y-1.5">
        <div className="flex items-center justify-between gap-2">
          <h4 className="text-xs font-semibold uppercase tracking-wider text-on-surface-muted flex items-center gap-1.5">
            <MapPin className="w-3.5 h-3.5 text-primary" aria-hidden="true" />
            Endereço de Entrega
          </h4>
          {order.address && (
            <button
              type="button"
              onClick={handleCopyAddress}
              className="min-h-[36px] px-2 text-xs font-semibold text-primary hover:underline inline-flex items-center gap-1 cursor-pointer"
            >
              <Copy className="w-3.5 h-3.5" aria-hidden="true" />
              {copied ? 'Copiado!' : 'Copiar'}
            </button>
          )}
        </div>
        {order.address ? (
          <div className="text-xs text-on-surface space-y-1 leading-relaxed">
            <p className="font-semibold">
              {order.address.street}, {order.address.number}
              {order.address.complement ? ` — ${order.address.complement}` : ''}
            </p>
            <p className="text-on-surface-muted">
              {order.address.neighborhood} • {order.address.city}/{order.address.state}
            </p>
            <p className="font-mono font-semibold">CEP: {order.address.zipCode}</p>
          </div>
        ) : (
          <p className="text-xs text-on-surface-muted italic">Retirada no local / Sem endereço</p>
        )}
        {order.motoboyNotes && (
          <div className="mt-2 p-2.5 bg-accent-subtle border border-hairline rounded-sm text-xs text-on-surface">
            <strong>Obs. Entrega:</strong> {order.motoboyNotes}
          </div>
        )}
      </div>
    </div>
  )
}
