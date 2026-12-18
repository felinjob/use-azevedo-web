'use client'

import { useMemo, useState } from 'react'
import { Search, X, ShoppingBag } from 'lucide-react'
import AdminOrdersTable, { type AdminOrderListItem } from '@/components/admin/AdminOrdersTable'
import AdminOrderStats from '@/components/admin/AdminOrderStats'
import AdminToast from '@/components/admin/AdminToast'
import { useAdminToast } from '@/hooks/useAdminToast'
import { ORDER_TABS, matchesOrderTab, type OrderTabKey } from '@/lib/admin-order-helpers'

interface AdminOrdersClientProps {
  initialOrders: AdminOrderListItem[]
  stats: {
    totalOrders: number
    inProduction: number
    waitingDispatch: number
    totalRevenue: number
  }
}

export default function AdminOrdersClient({ initialOrders, stats }: AdminOrdersClientProps) {
  const [activeTab, setActiveTab] = useState<OrderTabKey>('ALL')
  const [search, setSearch] = useState('')
  const { toast, showToast, dismissToast } = useAdminToast()

  const tabCounts = useMemo(() => {
    const counts: Record<OrderTabKey, number> = {
      ALL: initialOrders.length,
      PENDING: 0,
      PAID: 0,
      IN_PRODUCTION: 0,
      DISPATCH_READY: 0,
      MOTOBOY_RJ: 0,
      DELIVERED: 0,
      CANCELED: 0,
    }
    for (const o of initialOrders) {
      if (o.status === 'PENDING') counts.PENDING += 1
      if (o.status === 'PAID') counts.PAID += 1
      if (o.status === 'IN_PRODUCTION') counts.IN_PRODUCTION += 1
      if (o.status === 'READY_FOR_PICKUP' || o.status === 'DISPATCHED') counts.DISPATCH_READY += 1
      if (o.shippingType === 'MOTOBOY_RJ') counts.MOTOBOY_RJ += 1
      if (o.status === 'DELIVERED') counts.DELIVERED += 1
      if (o.status === 'CANCELED') counts.CANCELED += 1
    }
    return counts
  }, [initialOrders])

  const filteredOrders = useMemo(() => {
    const q = search.trim().toLowerCase()
    return initialOrders.filter((o) => {
      if (!matchesOrderTab(o, activeTab)) return false
      if (!q) return true
      return (
        o.orderNumber.toLowerCase().includes(q) ||
        o.serialized.customer.name.toLowerCase().includes(q) ||
        o.serialized.customer.phone.toLowerCase().includes(q)
      )
    })
  }, [initialOrders, activeTab, search])

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-serif text-on-surface">Gestão de Pedidos</h1>
        <p className="text-on-surface-muted text-sm mt-1">
          Acompanhe as peças vendidas, entregas Motoboy RJ e status de produção.
        </p>
      </div>

      <AdminOrderStats stats={stats} />

      <div className="bg-surface-subtle border border-hairline rounded-md p-4 space-y-3">
        <div className="relative">
          <Search
            className="w-4 h-4 text-on-surface-muted absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar por número do pedido, cliente ou telefone..."
            aria-label="Buscar pedidos"
            className="w-full min-h-[44px] pl-10 pr-10 py-2 bg-surface border border-hairline rounded-sm text-base sm:text-sm text-on-surface placeholder:text-on-surface-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring"
          />
          {search && (
            <button
              type="button"
              onClick={() => setSearch('')}
              aria-label="Limpar busca de pedidos"
              className="min-w-[40px] min-h-[40px] inline-flex items-center justify-center absolute right-1 top-1/2 -translate-y-1/2 text-on-surface-muted hover:text-on-surface rounded-sm"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          )}
        </div>

        <div role="tablist" aria-label="Filtrar pedidos por status ou logística" className="flex flex-wrap gap-2">
          {ORDER_TABS.map((tab) => {
            const selected = activeTab === tab.key
            return (
              <button
                key={tab.key}
                type="button"
                role="tab"
                aria-selected={selected}
                onClick={() => setActiveTab(tab.key)}
                className={`min-h-[40px] px-3.5 py-1.5 rounded-full text-xs font-medium border transition-colors cursor-pointer inline-flex items-center gap-1.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring ${
                  selected
                    ? 'bg-primary text-on-primary border-primary'
                    : 'bg-surface text-on-surface border-hairline hover:bg-accent-subtle'
                }`}
              >
                <span>{tab.label}</span>
                <span
                  className={`font-mono text-[11px] px-1.5 py-0.5 rounded-full ${
                    selected ? 'bg-on-primary/15 text-on-primary' : 'bg-surface-subtle text-on-surface-muted'
                  }`}
                >
                  {tabCounts[tab.key]}
                </span>
              </button>
            )
          })}
        </div>
      </div>

      {filteredOrders.length > 0 ? (
        <AdminOrdersTable orders={filteredOrders} onFeedback={showToast} />
      ) : (
        <div className="bg-surface-subtle border border-hairline rounded-md px-6 py-12 text-center space-y-3">
          <ShoppingBag className="w-8 h-8 text-on-surface-muted mx-auto" aria-hidden="true" />
          <div className="space-y-1">
            <p className="font-serif text-lg text-on-surface">
              {initialOrders.length === 0 ? 'Nenhum pedido registrado até o momento' : 'Nenhum pedido encontrado nesta aba'}
            </p>
            <p className="text-sm text-on-surface-muted">
              {initialOrders.length === 0
                ? 'Assim que uma cliente finalizar uma compra, o pedido aparecerá aqui.'
                : 'Limpe a busca ou selecione outra aba de status.'}
            </p>
          </div>
          {initialOrders.length > 0 && (
            <button
              type="button"
              onClick={() => {
                setActiveTab('ALL')
                setSearch('')
              }}
              className="min-h-[44px] inline-flex items-center px-5 py-2.5 bg-surface text-on-surface border border-hairline text-sm font-medium rounded-sm hover:bg-accent-subtle transition-colors cursor-pointer"
            >
              Ver todos os pedidos
            </button>
          )}
        </div>
      )}

      <AdminToast toast={toast} onDismiss={dismissToast} />
    </div>
  )
}
