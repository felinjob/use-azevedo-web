'use client'

import { Calendar, ShoppingBag, Tag } from 'lucide-react'

const INPUT_CLASS =
  'w-full min-h-[44px] px-3 py-2 bg-surface border border-hairline rounded-sm text-base sm:text-sm text-on-surface focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring'

export default function CouponFormFields() {
  return (
    <>
      <div>
        <label
          htmlFor="coupon-code"
          className="block text-xs font-semibold text-on-surface-muted mb-1.5 uppercase tracking-wider"
        >
          Código do Cupom
        </label>
        <div className="relative">
          <Tag
            className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-on-surface-muted pointer-events-none"
            aria-hidden="true"
          />
          <input
            id="coupon-code"
            type="text"
            name="code"
            required
            placeholder="EX: PRIMEIRACOMPRA"
            className={`${INPUT_CLASS} pl-9 uppercase font-mono`}
            onInput={(e) => {
              e.currentTarget.value = e.currentTarget.value.toUpperCase().trim()
            }}
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label
            htmlFor="coupon-type"
            className="block text-xs font-semibold text-on-surface-muted mb-1.5 uppercase tracking-wider"
          >
            Tipo
          </label>
          <select id="coupon-type" name="discountType" className={INPUT_CLASS}>
            <option value="PERCENTAGE">Porcentagem (%)</option>
            <option value="FIXED">Valor Fixo (R$)</option>
          </select>
        </div>
        <div>
          <label
            htmlFor="coupon-value"
            className="block text-xs font-semibold text-on-surface-muted mb-1.5 uppercase tracking-wider"
          >
            Valor
          </label>
          <input
            id="coupon-value"
            type="number"
            name="discountValue"
            step="0.01"
            min="0.01"
            required
            placeholder="Ex: 10"
            className={`${INPUT_CLASS} font-mono`}
          />
        </div>
      </div>

      <div>
        <label
          htmlFor="coupon-min"
          className="block text-xs font-semibold text-on-surface-muted mb-1.5 uppercase tracking-wider"
        >
          Valor Mínimo (Opcional)
        </label>
        <div className="relative">
          <ShoppingBag
            className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-on-surface-muted pointer-events-none"
            aria-hidden="true"
          />
          <input
            id="coupon-min"
            type="number"
            name="minOrderValue"
            step="0.01"
            min="0"
            placeholder="Ex: 150.00"
            className={`${INPUT_CLASS} pl-9 font-mono`}
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label
            htmlFor="coupon-max-uses"
            className="block text-xs font-semibold text-on-surface-muted mb-1.5 uppercase tracking-wider"
          >
            Limite de Usos
          </label>
          <input
            id="coupon-max-uses"
            type="number"
            name="maxUses"
            min="1"
            placeholder="Ex: 100"
            className={`${INPUT_CLASS} font-mono`}
          />
        </div>
        <div>
          <label
            htmlFor="coupon-expires"
            className="block text-xs font-semibold text-on-surface-muted mb-1.5 uppercase tracking-wider"
          >
            Validade
          </label>
          <div className="relative">
            <Calendar
              className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-on-surface-muted pointer-events-none"
              aria-hidden="true"
            />
            <input id="coupon-expires" type="date" name="expiresAt" className={`${INPUT_CLASS} pl-9`} />
          </div>
        </div>
      </div>
    </>
  )
}
