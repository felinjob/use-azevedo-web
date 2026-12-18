'use client'

import { useMemo, useState } from 'react'
import Link from 'next/link'
import { Plus, Search, X, PackageOpen } from 'lucide-react'
import AdminProductsTable, { AdminProductListItem } from '@/components/admin/AdminProductsTable'
import AdminToast from '@/components/admin/AdminToast'
import { useAdminToast } from '@/hooks/useAdminToast'

type ProductFilterKey = 'all' | 'ready' | 'made_to_order' | 'low_stock' | 'archived'

const FILTER_OPTIONS: Array<{ key: ProductFilterKey; label: string }> = [
  { key: 'all', label: 'Todos' },
  { key: 'ready', label: 'Pronta entrega' },
  { key: 'made_to_order', label: 'Sob encomenda' },
  { key: 'low_stock', label: 'Estoque baixo' },
  { key: 'archived', label: 'Arquivados' },
]

function matchesFilter(product: AdminProductListItem, filter: ProductFilterKey): boolean {
  switch (filter) {
    case 'ready':
      return product.active && product.availability === 'READY_TO_SHIP'
    case 'made_to_order':
      return product.active && product.availability === 'MADE_TO_ORDER'
    case 'low_stock':
      return product.active && product.availability === 'READY_TO_SHIP' && product.totalStock <= 3
    case 'archived':
      return !product.active
    case 'all':
    default:
      return true
  }
}

export default function AdminProductsClient({
  initialProducts,
}: {
  initialProducts: AdminProductListItem[]
}) {
  const [search, setSearch] = useState('')
  const [activeFilter, setActiveFilter] = useState<ProductFilterKey>('all')
  const { toast, showToast, dismissToast } = useAdminToast()

  const counts = useMemo(() => {
    const map: Record<ProductFilterKey, number> = {
      all: initialProducts.length,
      ready: 0,
      made_to_order: 0,
      low_stock: 0,
      archived: 0,
    }
    for (const p of initialProducts) {
      if (!p.active) {
        map.archived += 1
        continue
      }
      if (p.availability === 'READY_TO_SHIP') {
        map.ready += 1
        if (p.totalStock <= 3) map.low_stock += 1
      } else if (p.availability === 'MADE_TO_ORDER') {
        map.made_to_order += 1
      }
    }
    return map
  }, [initialProducts])

  const filteredProducts = useMemo(() => {
    const q = search.trim().toLowerCase()
    return initialProducts.filter((p) => {
      if (!matchesFilter(p, activeFilter)) return false
      if (!q) return true
      return (
        p.name.toLowerCase().includes(q) ||
        p.categoryName.toLowerCase().includes(q) ||
        p.colors.some((c) => c.name.toLowerCase().includes(q))
      )
    })
  }, [initialProducts, activeFilter, search])

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-serif text-on-surface">Catálogo de Peças</h1>
          <p className="text-on-surface-muted text-sm mt-1">
            Gerencie suas peças, cores, grade de tamanhos e estoque.
          </p>
        </div>
        <Link
          href="/admin/produtos/novo"
          className="min-h-[44px] bg-primary text-on-primary px-5 py-2.5 text-sm font-medium hover:bg-primary-hover transition-colors inline-flex items-center gap-2 rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring"
        >
          <Plus className="w-4 h-4" aria-hidden="true" />
          Cadastrar Nova Peça
        </Link>
      </div>

      {/* Busca e Filtros em Pílula */}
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
            placeholder="Buscar por nome da peça, categoria ou cor..."
            aria-label="Buscar peças no catálogo"
            className="w-full min-h-[44px] pl-10 pr-10 py-2 bg-surface border border-hairline rounded-sm text-base sm:text-sm text-on-surface placeholder:text-on-surface-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring"
          />
          {search && (
            <button
              type="button"
              onClick={() => setSearch('')}
              aria-label="Limpar busca"
              className="min-w-[40px] min-h-[40px] inline-flex items-center justify-center absolute right-1 top-1/2 -translate-y-1/2 text-on-surface-muted hover:text-on-surface rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          )}
        </div>

        <div className="flex flex-wrap gap-2" role="group" aria-label="Filtrar peças do catálogo">
          {FILTER_OPTIONS.map((opt) => {
            const isSelected = activeFilter === opt.key
            return (
              <button
                key={opt.key}
                type="button"
                aria-pressed={isSelected}
                onClick={() => setActiveFilter(opt.key)}
                className={`min-h-[40px] px-3.5 py-1.5 rounded-full text-xs font-medium border transition-colors cursor-pointer inline-flex items-center gap-1.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring ${
                  isSelected
                    ? 'bg-primary text-on-primary border-primary'
                    : 'bg-surface text-on-surface border-hairline hover:bg-accent-subtle'
                }`}
              >
                <span>{opt.label}</span>
                <span
                  className={`font-mono text-[11px] px-1.5 py-0.5 rounded-full ${
                    isSelected ? 'bg-on-primary/15 text-on-primary' : 'bg-surface-subtle text-on-surface-muted'
                  }`}
                >
                  {counts[opt.key]}
                </span>
              </button>
            )
          })}
        </div>
      </div>

      {/* Lista ou Estado Vazio */}
      {filteredProducts.length > 0 ? (
        <AdminProductsTable products={filteredProducts} onFeedback={showToast} />
      ) : (
        <div className="bg-surface-subtle border border-hairline rounded-md px-6 py-12 text-center space-y-3">
          <PackageOpen className="w-8 h-8 text-on-surface-muted mx-auto" aria-hidden="true" />
          <div className="space-y-1">
            <p className="font-serif text-lg text-on-surface">
              {initialProducts.length === 0
                ? 'Nenhuma peça cadastrada no catálogo'
                : 'Nenhuma peça encontrada com esses filtros'}
            </p>
            <p className="text-sm text-on-surface-muted">
              {initialProducts.length === 0
                ? 'Cadastre a primeira peça para começar a vender na loja.'
                : 'Tente limpar a busca ou selecionar outro filtro acima.'}
            </p>
          </div>
          {initialProducts.length === 0 ? (
            <Link
              href="/admin/produtos/novo"
              className="min-h-[44px] inline-flex items-center gap-2 px-5 py-2.5 bg-primary text-on-primary text-sm font-medium rounded-sm hover:bg-primary-hover transition-colors"
            >
              <Plus className="w-4 h-4" aria-hidden="true" />
              Cadastrar Primeira Peça
            </Link>
          ) : (
            <button
              type="button"
              onClick={() => {
                setSearch('')
                setActiveFilter('all')
              }}
              className="min-h-[44px] inline-flex items-center px-5 py-2.5 bg-surface text-on-surface border border-hairline text-sm font-medium rounded-sm hover:bg-accent-subtle transition-colors cursor-pointer"
            >
              Limpar filtros
            </button>
          )}
        </div>
      )}

      <AdminToast toast={toast} onDismiss={dismissToast} />
    </div>
  )
}
