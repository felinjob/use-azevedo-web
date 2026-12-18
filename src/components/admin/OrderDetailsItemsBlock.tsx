import { Package } from 'lucide-react'
import { formatCurrency } from '@/lib/formatters'
import type { SerializedOrderItem } from '@/components/admin/OrderDetailsModal'

export default function OrderDetailsItemsBlock({ items }: { items: SerializedOrderItem[] }) {
  return (
    <div>
      <h4 className="text-xs font-semibold uppercase tracking-wider text-on-surface-muted mb-2.5 flex items-center gap-1.5">
        <Package className="w-4 h-4 text-primary" aria-hidden="true" />
        Peças para Separação / Confecção ({items.length})
      </h4>
      <div className="border border-hairline rounded-sm divide-y divide-hairline bg-surface-subtle">
        {items.map((item) => (
          <div key={item.id} className="p-3.5 flex items-center justify-between gap-4">
            <div>
              <p className="font-semibold text-sm text-on-surface">
                {item.quantity}x {item.productName}
              </p>
              <div className="flex flex-wrap items-center gap-2 mt-1">
                <span className="text-xs bg-surface border border-hairline px-2 py-0.5 rounded-sm font-medium text-on-surface">
                  Tam: {item.variantSize}
                </span>
                <span className="text-xs bg-surface border border-hairline px-2 py-0.5 rounded-sm text-on-surface">
                  Cor: {item.variantColor}
                </span>
                {item.isMadeToOrder && (
                  <span className="text-xs font-medium bg-accent-subtle text-on-surface border border-hairline px-2 py-0.5 rounded-full">
                    Sob Encomenda
                  </span>
                )}
              </div>
            </div>
            <div className="text-right font-mono font-medium text-sm text-on-surface whitespace-nowrap">
              {formatCurrency(item.totalPrice)}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
