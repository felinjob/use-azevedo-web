'use client'

import Image from 'next/image'
import type { UseFormRegister } from 'react-hook-form'
import PaymentSection from '@/components/checkout/PaymentSection'
import type { AppliedCoupon } from '@/hooks/useCouponController'
import { formatCurrency } from '@/lib/formatters'
import type { ShippingOption } from '@/lib/shipping'
import type { CartItem } from '@/lib/store/cart'
import type { CheckoutFormData } from '@/lib/validations/checkout'

interface CheckoutOrderSummaryProps {
  items: CartItem[]
  subtotal: number
  total: number
  selectedShipping: ShippingOption | undefined
  selectedShippingMethod: CheckoutFormData['shipping']['method'] | undefined
  couponInput: string
  appliedCoupon: AppliedCoupon | null
  couponError: string
  isValidatingCoupon: boolean
  onCouponInputChange: (value: string) => void
  onApplyCoupon: () => void
  onRemoveCoupon: () => void
  register: UseFormRegister<CheckoutFormData>
  termsError: string | undefined
  termsAccepted: boolean
  isSubmitting: boolean
  checkoutError: string | null
  onOpenExchangePolicy: () => void
  onSubmit: () => void
}

const FOCUS_RING_CLASS =
  'scroll-mt-24 scroll-mb-24 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-focus-ring)]'

/**
 * Coluna de resumo do pedido: itens, cupom, totais em `tabular-nums`, termos e pagamento.
 */
export default function CheckoutOrderSummary({
  items, subtotal, total, selectedShipping, selectedShippingMethod,
  couponInput, appliedCoupon, couponError, isValidatingCoupon,
  onCouponInputChange, onApplyCoupon, onRemoveCoupon, register,
  termsError, termsAccepted, isSubmitting, checkoutError, onOpenExchangePolicy, onSubmit,
}: CheckoutOrderSummaryProps) {
  const shippingDisplay = !selectedShippingMethod
    ? '--'
    : selectedShipping?.id === 'MOTOBOY_RJ'
      ? 'A combinar com a Amanda'
      : selectedShipping?.price === 0
        ? 'Grátis'
        : formatCurrency(selectedShipping?.price || 0)

  return (
    <div className="bg-[var(--color-surface-subtle)] p-6 md:p-8 border border-[var(--color-hairline)] rounded-md sticky top-8">
      <h2 className="text-lg font-bold text-[var(--color-on-surface)] mb-6 uppercase tracking-widest border-b border-[var(--color-hairline)] pb-4">
        Resumo do Pedido
      </h2>

      <div className="max-h-[300px] overflow-y-auto mb-6 pr-2 space-y-4">
        {items.map((item) => (
          <div key={item.id} className="flex gap-4">
            <div className="relative w-16 h-20 bg-[var(--color-surface)] border border-[var(--color-hairline)] rounded-sm shrink-0 overflow-hidden">
              <Image src={item.image} alt={item.name} fill className="object-cover" />
            </div>
            <div className="flex-1 flex flex-col justify-center">
              <h3 className="text-sm font-semibold text-[var(--color-on-surface)] line-clamp-1">{item.name}</h3>
              <p className="text-xs text-[var(--color-on-surface-muted)] mt-1">
                Tamanho: {item.size} | Cor: {item.color}
              </p>
              <div className="flex justify-between items-center mt-2">
                <span className="text-xs font-medium bg-[var(--color-surface)] border border-[var(--color-hairline)] px-2 py-0.5 rounded-sm text-[var(--color-on-surface)]">
                  Qtd: {item.quantity}
                </span>
                <span className="text-sm font-bold text-[var(--color-on-surface)] font-mono tabular-nums">
                  {formatCurrency(item.price * item.quantity)}
                </span>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="border-t border-[var(--color-hairline)] pt-4 space-y-3 mb-6">
        <div className="bg-[var(--color-surface)] p-4 border border-[var(--color-hairline)] mb-4 rounded-sm">
          <label htmlFor="checkout-coupon-code" className="block text-xs font-bold text-[var(--color-on-surface)] uppercase tracking-wider mb-2">
            Cupom de Desconto
          </label>

          {appliedCoupon ? (
            <div className="flex items-center justify-between bg-[var(--color-accent-subtle)] text-[var(--color-on-surface)] px-3 py-2 border border-[var(--color-hairline)] rounded-sm">
              <span className="text-sm font-bold font-mono tracking-wide">{appliedCoupon.code}</span>
              <button
                type="button"
                onClick={onRemoveCoupon}
                className={`min-h-[44px] px-2 text-xs font-semibold text-[var(--color-primary)] hover:text-[var(--color-primary-hover)] underline uppercase cursor-pointer ${FOCUS_RING_CLASS}`}
              >
                Remover
              </button>
            </div>
          ) : (
            <div className="flex gap-2">
              <input
                id="checkout-coupon-code"
                type="text"
                placeholder="Insira seu código"
                value={couponInput}
                onChange={(e) => onCouponInputChange(e.target.value)}
                aria-invalid={Boolean(couponError)}
                aria-describedby={couponError ? 'checkout-coupon-error' : undefined}
                className={`flex-1 min-h-[44px] px-3 py-2 bg-[var(--color-surface)] border border-[var(--color-hairline)] rounded-sm text-base text-[var(--color-on-surface)] placeholder:text-[var(--color-on-surface-muted)] uppercase focus:border-[var(--color-primary)] ${FOCUS_RING_CLASS}`}
              />
              <button
                type="button"
                onClick={onApplyCoupon}
                disabled={isValidatingCoupon || !couponInput.trim()}
                className={`min-h-[44px] bg-[var(--color-primary)] hover:bg-[var(--color-primary-hover)] text-[var(--color-on-primary)] px-4 py-2 text-xs font-bold uppercase tracking-wider disabled:opacity-50 transition-colors rounded-sm cursor-pointer ${FOCUS_RING_CLASS}`}
              >
                {isValidatingCoupon ? 'Validando...' : 'Aplicar'}
              </button>
            </div>
          )}
          {couponError && (
            <p id="checkout-coupon-error" role="alert" className="text-[var(--color-error)] text-xs mt-2">
              {couponError}
            </p>
          )}
        </div>

        <div className="flex justify-between text-sm text-[var(--color-on-surface-muted)]">
          <span>Subtotal</span>
          <span className="font-mono tabular-nums text-[var(--color-on-surface)]">{formatCurrency(subtotal)}</span>
        </div>
        <div className="flex justify-between text-sm text-[var(--color-on-surface-muted)]">
          <span>Frete {selectedShipping?.name ? `(${selectedShipping.name})` : ''}</span>
          <span className="font-mono tabular-nums text-[var(--color-on-surface)]">{shippingDisplay}</span>
        </div>
        {appliedCoupon && (
          <div className="flex justify-between text-sm font-semibold text-[var(--color-primary)]">
            <span>Desconto ({appliedCoupon.code})</span>
            <span className="font-mono tabular-nums">- {formatCurrency(appliedCoupon.amount)}</span>
          </div>
        )}
        <div className="flex justify-between text-lg font-bold text-[var(--color-on-surface)] pt-3 border-t border-[var(--color-hairline)]">
          <span>Total Geral</span>
          <span className="font-mono tabular-nums">{formatCurrency(total)}</span>
        </div>
      </div>

      <div className="mb-6">
        <label htmlFor="checkout-terms-accepted" className="flex items-start gap-3 cursor-pointer py-1">
          <input
            id="checkout-terms-accepted"
            type="checkbox"
            {...register('termsAccepted')}
            aria-invalid={Boolean(termsError)}
            aria-describedby={termsError ? 'checkout-terms-accepted-error' : undefined}
            className={`mt-0.5 w-5 h-5 shrink-0 accent-[var(--color-primary)] border-[var(--color-hairline)] rounded-sm ${FOCUS_RING_CLASS}`}
          />
          <span className="text-xs text-[var(--color-on-surface-muted)] leading-relaxed">
            Declaro que li e concordo com a{' '}
            <button
              type="button"
              onClick={(e) => {
                e.preventDefault()
                onOpenExchangePolicy()
              }}
              className="underline font-semibold text-[var(--color-primary)] hover:text-[var(--color-primary-hover)] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-focus-ring)]"
            >
              Política de Trocas
            </button>{' '}
            (prazo de 5 dias após o recebimento, regras de peças não elegíveis e sem devolução de dinheiro).
          </span>
        </label>
        {termsError && (
          <p id="checkout-terms-accepted-error" role="alert" className="text-[var(--color-error)] text-xs mt-1">
            {termsError}
          </p>
        )}
      </div>

      <PaymentSection
        total={total}
        isSubmitting={isSubmitting}
        termsAccepted={termsAccepted}
        termsError={termsError}
        checkoutError={checkoutError}
        onSubmit={onSubmit}
      />
    </div>
  )
}
