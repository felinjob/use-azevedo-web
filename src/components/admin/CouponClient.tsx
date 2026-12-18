'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Plus, Trash2, Tag, Ticket } from 'lucide-react'
import { toggleCouponStatus, deleteCoupon } from '@/app/actions/manage-coupons'
import CouponFormModal, { type SerializedCoupon } from '@/components/admin/CouponFormModal'
import AdminToast from '@/components/admin/AdminToast'
import { useAdminToast } from '@/hooks/useAdminToast'
import { formatCurrency } from '@/lib/formatters'

export default function CouponClient({ initialCoupons }: { initialCoupons: SerializedCoupon[] }) {
  const router = useRouter()
  const [coupons, setCoupons] = useState(initialCoupons)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const { toast, showToast, dismissToast } = useAdminToast()

  const handleToggle = async (id: string, code: string, currentStatus: boolean) => {
    setCoupons((prev) => prev.map((c) => (c.id === id ? { ...c, isActive: !currentStatus } : c)))
    const res = await toggleCouponStatus(id, !currentStatus)
    if (!res.success) {
      setCoupons((prev) => prev.map((c) => (c.id === id ? { ...c, isActive: currentStatus } : c)))
      showToast(res.error || 'Erro ao atualizar cupom.', 'error')
      return
    }
    router.refresh()
    showToast(`Cupom ${code} ${!currentStatus ? 'ativado' : 'desativado'}.`)
  }

  const handleDelete = async (id: string, code: string) => {
    if (
      !window.confirm(
        `Tem certeza que deseja excluir o cupom ${code}? Esta ação é irreversível e pode afetar pedidos antigos.`
      )
    ) {
      return
    }

    const previous = coupons
    setCoupons((prev) => prev.filter((c) => c.id !== id))
    const res = await deleteCoupon(id)
    if (!res.success) {
      setCoupons(previous)
      showToast(res.error || 'Erro ao excluir cupom.', 'error')
      return
    }
    router.refresh()
    showToast(`Cupom ${code} excluído.`)
  }

  return (
    <>
      <div className="flex justify-end">
        <button
          type="button"
          onClick={() => setIsModalOpen(true)}
          className="min-h-[44px] bg-primary text-on-primary px-5 py-2.5 rounded-sm text-sm font-medium hover:bg-primary-hover transition-colors inline-flex items-center gap-2 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring"
        >
          <Plus className="w-4 h-4" aria-hidden="true" />
          Novo Cupom
        </button>
      </div>

      {coupons.length === 0 ? (
        <div className="bg-surface-subtle border border-hairline rounded-md px-6 py-12 text-center space-y-3">
          <Ticket className="w-8 h-8 text-on-surface-muted mx-auto" aria-hidden="true" />
          <div className="space-y-1">
            <p className="font-serif text-lg text-on-surface">Nenhum cupom cadastrado</p>
            <p className="text-sm text-on-surface-muted">
              Crie códigos promocionais para campanhas e primeiras compras.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setIsModalOpen(true)}
            className="min-h-[44px] inline-flex items-center gap-2 px-5 py-2.5 bg-primary text-on-primary text-sm font-medium rounded-sm hover:bg-primary-hover transition-colors cursor-pointer"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            Criar primeiro cupom
          </button>
        </div>
      ) : (
        <div className="bg-surface border border-hairline rounded-md overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-surface-subtle text-on-surface-muted uppercase tracking-wider text-xs border-b border-hairline">
                <tr>
                  <th className="px-5 py-3.5 font-semibold">Código</th>
                  <th className="px-5 py-3.5 font-semibold">Desconto</th>
                  <th className="px-5 py-3.5 font-semibold">Mínimo</th>
                  <th className="px-5 py-3.5 font-semibold">Uso</th>
                  <th className="px-5 py-3.5 font-semibold">Validade</th>
                  <th className="px-5 py-3.5 font-semibold">Status</th>
                  <th className="px-5 py-3.5 font-semibold text-right">Ações</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-hairline">
                {coupons.map((c) => {
                  const isLimitReached = Boolean(c.maxUses && c.usageCount >= c.maxUses)
                  const isExpired = Boolean(c.expiresAt && new Date() > new Date(c.expiresAt))
                  return (
                    <tr key={c.id} className="hover:bg-surface-subtle/60 transition-colors">
                      <td className="px-5 py-3.5">
                        <span className="bg-surface-subtle text-on-surface font-mono font-semibold px-2.5 py-1 rounded-sm text-xs tracking-wider border border-hairline inline-flex items-center gap-1.5">
                          <Tag className="w-3.5 h-3.5 text-primary" aria-hidden="true" />
                          {c.code}
                        </span>
                      </td>
                      <td className="px-5 py-3.5 font-mono font-semibold text-primary">
                        {c.discountType === 'PERCENTAGE'
                          ? `${c.discountValue}%`
                          : formatCurrency(c.discountValue)}
                      </td>
                      <td className="px-5 py-3.5 font-mono text-on-surface-muted text-xs">
                        {c.minOrderValue ? formatCurrency(c.minOrderValue) : '—'}
                      </td>
                      <td className="px-5 py-3.5 font-mono text-xs">
                        <span className={isLimitReached ? 'text-error font-semibold' : 'text-on-surface'}>
                          {c.usageCount} {c.maxUses ? `/ ${c.maxUses}` : 'usos'}
                        </span>
                      </td>
                      <td className="px-5 py-3.5 font-mono text-xs">
                        {c.expiresAt ? (
                          <span className={isExpired ? 'text-error font-semibold' : 'text-on-surface-muted'}>
                            {new Date(c.expiresAt).toLocaleDateString('pt-BR')}
                          </span>
                        ) : (
                          <span className="text-on-surface-muted">—</span>
                        )}
                      </td>
                      <td className="px-5 py-3.5">
                        <button
                          type="button"
                          role="switch"
                          aria-checked={c.isActive}
                          aria-label={`${c.isActive ? 'Desativar' : 'Ativar'} cupom ${c.code}`}
                          onClick={() => handleToggle(c.id, c.code, c.isActive)}
                          className={`min-h-[40px] px-3 py-1.5 rounded-full text-xs font-semibold border transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring ${
                            c.isActive
                              ? 'bg-primary text-on-primary border-primary'
                              : 'bg-surface-subtle text-on-surface-muted border-hairline'
                          }`}
                        >
                          {c.isActive ? 'Ativo' : 'Inativo'}
                        </button>
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        <button
                          type="button"
                          onClick={() => handleDelete(c.id, c.code)}
                          aria-label={`Excluir cupom ${c.code}`}
                          title="Excluir Cupom"
                          className="min-w-[40px] min-h-[40px] inline-flex items-center justify-center text-on-surface-muted hover:text-error hover:bg-surface-subtle rounded-sm transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring"
                        >
                          <Trash2 className="w-4 h-4" aria-hidden="true" />
                        </button>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {isModalOpen && (
        <CouponFormModal
          onClose={() => setIsModalOpen(false)}
          onCreated={(coupon) => {
            setCoupons((prev) => [coupon, ...prev])
            setIsModalOpen(false)
            router.refresh()
            showToast(`Cupom ${coupon.code} criado com sucesso.`)
          }}
        />
      )}

      <AdminToast toast={toast} onDismiss={dismissToast} />
    </>
  )
}
