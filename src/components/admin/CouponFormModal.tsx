'use client'

import { useEffect, useState } from 'react'
import { X } from 'lucide-react'
import { createCoupon } from '@/app/actions/manage-coupons'
import CouponFormFields from '@/components/admin/CouponFormFields'

export type SerializedCoupon = {
  id: string
  code: string
  discountType: string
  discountValue: number
  minOrderValue: number | null
  maxUses: number | null
  usageCount: number
  expiresAt: Date | null
  isActive: boolean
  createdAt: Date
  updatedAt: Date
}

interface CouponFormModalProps {
  onClose: () => void
  onCreated: (coupon: SerializedCoupon) => void
}

export default function CouponFormModal({ onClose, onCreated }: CouponFormModalProps) {
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [onClose])

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setIsSubmitting(true)
    setError('')

    const formData = new FormData(e.currentTarget)
    const code = (formData.get('code') as string) || ''
    const discountType = formData.get('discountType') as 'PERCENTAGE' | 'FIXED'
    const discountValue = Number(formData.get('discountValue'))
    const minOrderValueStr = formData.get('minOrderValue') as string
    const maxUsesStr = formData.get('maxUses') as string
    const expiresAtStr = formData.get('expiresAt') as string

    if (discountType === 'PERCENTAGE' && (discountValue <= 0 || discountValue > 100)) {
      setError('A porcentagem deve estar entre 1 e 100.')
      setIsSubmitting(false)
      return
    }

    const res = await createCoupon({
      code,
      discountType,
      discountValue,
      minOrderValue: minOrderValueStr ? Number(minOrderValueStr) : undefined,
      maxUses: maxUsesStr ? Number(maxUsesStr) : undefined,
      expiresAt: expiresAtStr ? new Date(expiresAtStr) : undefined,
    })

    setIsSubmitting(false)

    if (res.success && res.coupon) {
      onCreated({
        ...res.coupon,
        discountValue: Number(res.coupon.discountValue),
        minOrderValue: res.coupon.minOrderValue ? Number(res.coupon.minOrderValue) : null,
      })
    } else {
      setError(res.error || 'Erro desconhecido ao criar cupom.')
    }
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="coupon-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-on-surface/55 backdrop-blur-xs"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
    >
      <div className="bg-surface rounded-lg shadow-xl border border-hairline w-full max-w-md overflow-hidden">
        <div className="px-6 py-4 border-b border-hairline flex justify-between items-center bg-surface-subtle">
          <h2 id="coupon-modal-title" className="font-serif text-on-surface text-lg font-semibold">
            Novo Cupom
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar modal de novo cupom"
            className="min-w-[44px] min-h-[44px] inline-flex items-center justify-center text-on-surface-muted hover:text-on-surface rounded-sm cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {error && (
            <div role="alert" className="bg-error text-on-error text-sm p-3 rounded-md">
              {error}
            </div>
          )}

          <CouponFormFields />

          <div className="pt-4 flex justify-end gap-3 border-t border-hairline">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[44px] px-4 py-2 text-sm font-medium text-on-surface bg-surface-subtle border border-hairline hover:bg-accent-subtle rounded-sm transition-colors cursor-pointer"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="min-h-[44px] bg-primary text-on-primary px-5 py-2 rounded-sm text-sm font-medium hover:bg-primary-hover transition-colors disabled:opacity-50 cursor-pointer"
            >
              {isSubmitting ? 'Salvando...' : 'Criar Cupom'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
