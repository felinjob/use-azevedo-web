import { PackageOpen, Clock, Truck, DollarSign } from 'lucide-react'
import { formatCurrency } from '@/lib/formatters'

interface AdminOrderStatsProps {
  stats: {
    totalOrders: number
    inProduction: number
    waitingDispatch: number
    totalRevenue: number
  }
}

export default function AdminOrderStats({ stats }: AdminOrderStatsProps) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      <div className="bg-surface-subtle p-5 border border-hairline rounded-md">
        <div className="flex items-center justify-between mb-2">
          <h2 className="text-xs font-semibold text-on-surface-muted uppercase tracking-wider">
            Total de Pedidos
          </h2>
          <PackageOpen className="text-primary w-5 h-5" aria-hidden="true" />
        </div>
        <p className="text-3xl font-serif text-on-surface">{stats.totalOrders}</p>
      </div>

      <div className="bg-surface-subtle p-5 border border-hairline rounded-md">
        <div className="flex items-center justify-between mb-2">
          <h2 className="text-xs font-semibold text-on-surface-muted uppercase tracking-wider">
            Em Confecção
          </h2>
          <Clock className="text-primary w-5 h-5" aria-hidden="true" />
        </div>
        <p className="text-3xl font-serif text-on-surface">{stats.inProduction}</p>
      </div>

      <div className="bg-surface-subtle p-5 border border-hairline rounded-md">
        <div className="flex items-center justify-between mb-2">
          <h2 className="text-xs font-semibold text-on-surface-muted uppercase tracking-wider">
            Pronto p/ Despacho
          </h2>
          <Truck className="text-primary w-5 h-5" aria-hidden="true" />
        </div>
        <p className="text-3xl font-serif text-on-surface">{stats.waitingDispatch}</p>
      </div>

      <div className="bg-surface-subtle p-5 border border-hairline rounded-md">
        <div className="flex items-center justify-between mb-2">
          <h2 className="text-xs font-semibold text-on-surface-muted uppercase tracking-wider">
            Faturamento Aprovado
          </h2>
          <DollarSign className="text-primary w-5 h-5" aria-hidden="true" />
        </div>
        <p className="text-3xl font-serif text-on-surface">{formatCurrency(stats.totalRevenue)}</p>
      </div>
    </div>
  )
}
