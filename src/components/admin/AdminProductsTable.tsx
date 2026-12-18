'use client'

import Link from 'next/link'
import Image from 'next/image'
import { Edit3, ExternalLink, ImageOff, Star } from 'lucide-react'
import ToggleProductButton from '@/components/admin/ToggleProductButton'
import AdminProductMobileCards, {
  type AdminProductListItem,
} from '@/components/admin/AdminProductMobileCards'
import { formatCurrency } from '@/lib/formatters'
import type { AdminToastTone } from '@/hooks/useAdminToast'

export type { AdminProductListItem }

interface AdminProductsTableProps {
  products: AdminProductListItem[]
  onFeedback: (message: string, tone?: AdminToastTone) => void
}

export default function AdminProductsTable({ products, onFeedback }: AdminProductsTableProps) {
  return (
    <>
      <AdminProductMobileCards products={products} onFeedback={onFeedback} />

      <div className="hidden md:block bg-surface border border-hairline rounded-md overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-surface-subtle border-b border-hairline text-xs uppercase font-semibold text-on-surface-muted tracking-wider">
              <tr>
                <th className="px-4 py-3.5 w-20">Foto</th>
                <th className="px-4 py-3.5">Peça &amp; Categoria</th>
                <th className="px-4 py-3.5">Cores &amp; Grade</th>
                <th className="px-4 py-3.5">Preço</th>
                <th className="px-4 py-3.5">Modalidade</th>
                <th className="px-4 py-3.5 text-center">Estoque</th>
                <th className="px-4 py-3.5 text-center">Status</th>
                <th className="px-4 py-3.5 text-right">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-hairline">
              {products.map((product) => {
                const isLowStock = product.availability === 'READY_TO_SHIP' && product.totalStock <= 3
                return (
                  <tr
                    key={product.id}
                    className={`transition-colors ${
                      product.active ? 'hover:bg-surface-subtle/60' : 'bg-surface-subtle/70 opacity-75'
                    }`}
                  >
                    <td className="px-4 py-3.5">
                      <div className="relative w-12 aspect-[3/4] bg-surface-subtle rounded-sm overflow-hidden border border-hairline flex items-center justify-center">
                        {product.imageUrl ? (
                          <Image
                            src={product.imageUrl}
                            alt={product.name}
                            fill
                            className="object-cover"
                            sizes="48px"
                          />
                        ) : (
                          <ImageOff className="w-4 h-4 text-on-surface-muted" aria-hidden="true" />
                        )}
                      </div>
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="flex items-center gap-1.5">
                        <p className="font-semibold text-on-surface">{product.name}</p>
                        {product.featured && (
                          <Star
                            className="w-3.5 h-3.5 text-accent fill-current shrink-0"
                            aria-label="Destaque na Home"
                          />
                        )}
                      </div>
                      <p className="text-xs text-on-surface-muted mt-0.5">{product.categoryName}</p>
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="flex flex-wrap items-center gap-1.5 mb-1">
                        {product.colors.length > 0 ? (
                          product.colors.map((c) => (
                            <span
                              key={c.name}
                              className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-surface-subtle border border-hairline text-xs text-on-surface"
                            >
                              <span
                                className="w-2.5 h-2.5 rounded-full border border-hairline"
                                style={{ backgroundColor: c.hex }}
                                aria-hidden="true"
                              />
                              {c.name}
                            </span>
                          ))
                        ) : (
                          <span className="text-xs text-error italic">Sem cor ativa</span>
                        )}
                      </div>
                      <p className="text-xs text-on-surface-muted">
                        Tam: {product.sizes.length > 0 ? product.sizes.join(', ') : '—'}
                      </p>
                    </td>
                    <td className="px-4 py-3.5 font-mono font-medium text-on-surface whitespace-nowrap">
                      {formatCurrency(product.price)}
                    </td>
                    <td className="px-4 py-3.5 whitespace-nowrap">
                      <span
                        className={`inline-block px-2.5 py-1 text-xs font-medium rounded-full border ${
                          product.availability === 'MADE_TO_ORDER'
                            ? 'bg-accent-subtle text-on-surface border-hairline'
                            : 'bg-surface-subtle text-primary border-hairline'
                        }`}
                      >
                        {product.availability === 'MADE_TO_ORDER' ? 'Sob encomenda' : 'Pronta entrega'}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 text-center font-mono text-xs font-semibold">
                      <span
                        className={`inline-block px-2 py-1 rounded-sm ${
                          isLowStock ? 'bg-error text-on-error' : 'text-on-surface'
                        }`}
                      >
                        {product.totalStock} un
                      </span>
                    </td>
                    <td className="px-4 py-3.5 text-center">
                      <span
                        className={`inline-block px-2.5 py-1 text-xs font-medium rounded-full border ${
                          product.active
                            ? 'bg-surface-subtle text-primary border-hairline'
                            : 'bg-surface-subtle text-on-surface-muted border-hairline'
                        }`}
                      >
                        {product.active ? 'Visível' : 'Arquivado'}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 text-right whitespace-nowrap">
                      <div className="inline-flex items-center justify-end gap-2">
                        <Link
                          href={`/produto/${product.slug}`}
                          target="_blank"
                          aria-label={`Ver ${product.name} na loja`}
                          title="Ver peça na loja"
                          className="min-w-[40px] min-h-[40px] inline-flex items-center justify-center text-on-surface-muted hover:text-primary hover:bg-surface-subtle rounded-sm transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring"
                        >
                          <ExternalLink className="w-4 h-4" aria-hidden="true" />
                        </Link>
                        <Link
                          href={`/admin/produtos/${product.id}/editar`}
                          className="min-h-[40px] inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-primary bg-surface-subtle border border-hairline hover:bg-accent-subtle rounded-sm transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring"
                        >
                          <Edit3 className="w-3.5 h-3.5" aria-hidden="true" />
                          Editar
                        </Link>
                        <ToggleProductButton
                          id={product.id}
                          name={product.name}
                          isActive={product.active}
                          onFeedback={onFeedback}
                        />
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
