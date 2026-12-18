'use client'

import { AlertCircle, MapPin, Truck } from 'lucide-react'
import { Controller, type Control, type FieldErrors, type UseFormRegister, type UseFormSetValue } from 'react-hook-form'
import { applyCepMask, formatCurrency } from '@/lib/formatters'
import type { ShippingOption } from '@/lib/shipping'
import type { CheckoutFormData } from '@/lib/validations/checkout'

interface AddressShippingCardProps {
  register: UseFormRegister<CheckoutFormData>
  control: Control<CheckoutFormData>
  setValue: UseFormSetValue<CheckoutFormData>
  errors: FieldErrors<CheckoutFormData>
  shippingOptions: ShippingOption[]
  selectedShippingMethod: CheckoutFormData['shipping']['method'] | undefined
  hasMadeToOrder: boolean
  isLoadingCep: boolean
}

type AddressFieldKey = 'street' | 'number' | 'complement' | 'neighborhood' | 'city' | 'state'

interface AddressFieldConfig {
  name: AddressFieldKey
  label: string
  colSpan: string
  readOnly: boolean
  autoComplete?: string
  placeholder?: string
  center?: boolean
}

const ADDRESS_FIELDS: AddressFieldConfig[] = [
  { name: 'street', label: 'Rua / Logradouro *', colSpan: 'md:col-span-4', readOnly: true, autoComplete: 'street-address' },
  { name: 'number', label: 'Número *', colSpan: 'md:col-span-2', readOnly: false },
  { name: 'complement', label: 'Complemento', colSpan: 'md:col-span-4', readOnly: false, autoComplete: 'address-line2', placeholder: 'Apto, Bloco, Casa...' },
  { name: 'neighborhood', label: 'Bairro *', colSpan: 'md:col-span-3', readOnly: true, autoComplete: 'address-level3' },
  { name: 'city', label: 'Cidade *', colSpan: 'md:col-span-2', readOnly: true, autoComplete: 'address-level2' },
  { name: 'state', label: 'UF *', colSpan: 'md:col-span-1', readOnly: true, autoComplete: 'address-level1', center: true },
]

const FOCUS_RING = 'scroll-mt-24 scroll-mb-24 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-focus-ring)]'
const INPUT_BASE = `w-full min-h-[48px] text-base text-[var(--color-on-surface)] placeholder:text-[var(--color-on-surface-muted)] border-b border-[var(--color-hairline)] py-2 transition-colors focus:border-[var(--color-primary)] ${FOCUS_RING}`
const INPUT_EDITABLE = `${INPUT_BASE} bg-transparent`
const INPUT_READONLY = `${INPUT_BASE} bg-[var(--color-surface-subtle)] px-2 rounded-t-sm`
const LABEL_CLASS = 'block text-sm font-medium text-[var(--color-on-surface)] mb-1'
const ERROR_CLASS = 'text-[var(--color-error)] text-xs mt-1'

/**
 * Blocos de endereço com autofill via CEP e seleção de frete acessível.
 */
export default function AddressShippingCard({
  register, control, setValue, errors, shippingOptions, selectedShippingMethod, hasMadeToOrder, isLoadingCep,
}: AddressShippingCardProps) {
  return (
    <>
      <section className="bg-[var(--color-surface)] p-6 md:p-8 border border-[var(--color-hairline)] rounded-md">
        <h2 className="text-lg font-bold text-[var(--color-on-surface)] mb-6 flex items-center uppercase tracking-widest">
          <MapPin className="w-5 h-5 mr-3 text-[var(--color-accent)]" aria-hidden="true" />
          Entrega e Endereço
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-6 gap-4">
          <div className="md:col-span-2">
            <label htmlFor="checkout-address-zipCode" className={LABEL_CLASS}>CEP *</label>
            <Controller
              control={control}
              name="address.zipCode"
              render={({ field: { onChange, onBlur, value, name, ref } }) => (
                <input
                  id="checkout-address-zipCode"
                  ref={ref}
                  name={name}
                  value={value || ''}
                  onBlur={onBlur}
                  onChange={(e) => onChange(applyCepMask(e.target.value))}
                  autoComplete="postal-code"
                  inputMode="numeric"
                  className={INPUT_EDITABLE}
                  placeholder="00000-000"
                  maxLength={9}
                  aria-invalid={Boolean(errors.address?.zipCode)}
                  aria-describedby={errors.address?.zipCode ? 'checkout-address-zipCode-error' : undefined}
                />
              )}
            />
            {isLoadingCep && <p className="text-xs text-[var(--color-on-surface-muted)] mt-1" aria-live="polite">Buscando endereço...</p>}
            {errors.address?.zipCode && <p id="checkout-address-zipCode-error" role="alert" className={ERROR_CLASS}>{errors.address.zipCode.message}</p>}
          </div>

          {ADDRESS_FIELDS.map((field) => {
            const id = `checkout-address-${field.name}`
            const errorId = `${id}-error`
            const error = errors.address?.[field.name]
            const inputClass = `${field.readOnly ? INPUT_READONLY : INPUT_EDITABLE}${field.center ? ' text-center' : ''}`
            return (
              <div key={field.name} className={field.colSpan}>
                <label htmlFor={id} className={LABEL_CLASS}>{field.label}</label>
                <input
                  id={id}
                  autoComplete={field.autoComplete}
                  placeholder={field.placeholder}
                  readOnly={field.readOnly}
                  {...register(`address.${field.name}`)}
                  className={inputClass}
                  aria-invalid={Boolean(error)}
                  aria-describedby={error ? errorId : undefined}
                />
                {error && <p id={errorId} role="alert" className={ERROR_CLASS}>{error.message}</p>}
              </div>
            )
          })}
        </div>
      </section>

      <section className="bg-[var(--color-surface)] p-6 md:p-8 border border-[var(--color-hairline)] rounded-md">
        <h2 className="text-lg font-bold text-[var(--color-on-surface)] mb-6 flex items-center uppercase tracking-widest">
          <Truck className="w-5 h-5 mr-3 text-[var(--color-accent)]" aria-hidden="true" />
          Opções de Frete
        </h2>

        {shippingOptions.length === 0 ? (
          <div className="text-[var(--color-on-surface-muted)] italic text-sm p-4 bg-[var(--color-surface-subtle)] border border-dashed border-[var(--color-hairline)] rounded-sm text-center">
            Digite um CEP válido acima para calcular as opções de entrega.
          </div>
        ) : (
          <div className="space-y-4">
            {hasMadeToOrder && (
              <div className="flex items-start gap-2 text-[var(--color-on-surface)] bg-[var(--color-accent-subtle)] p-4 rounded-sm border border-[var(--color-hairline)] mb-6">
                <AlertCircle className="w-5 h-5 shrink-0 mt-0.5 text-[var(--color-accent)]" aria-hidden="true" />
                <p className="text-sm">
                  <strong className="font-semibold">Atenção:</strong> Seu pedido contém peças sob encomenda. O prazo de confecção será considerado no envio.
                </p>
              </div>
            )}

            <fieldset className="space-y-4">
              <legend className="sr-only">Escolha o método de entrega</legend>
              {shippingOptions.map((option) => (
                <label
                  key={option.id}
                  htmlFor={`checkout-shipping-${option.id}`}
                  className={`flex items-center p-4 border rounded-sm cursor-pointer transition-colors scroll-mt-24 scroll-mb-24 ${
                    selectedShippingMethod === option.id
                      ? 'border-[var(--color-primary)] bg-[var(--color-surface-subtle)]'
                      : 'border-[var(--color-hairline)] hover:bg-[var(--color-surface-subtle)]/60'
                  }`}
                >
                  <input
                    id={`checkout-shipping-${option.id}`}
                    type="radio"
                    value={option.id}
                    className={`w-5 h-5 text-[var(--color-primary)] border-[var(--color-hairline)] accent-[var(--color-primary)] ${FOCUS_RING}`}
                    {...register('shipping.method', {
                      onChange: () => {
                        setValue('shipping.price', option.price)
                        setValue('shipping.estimatedDays', option.estimatedDays)
                      },
                    })}
                  />
                  <div className="ml-4 flex-1">
                    <div className="flex justify-between items-center gap-2">
                      <span className="font-semibold text-[var(--color-on-surface)]">{option.name}</span>
                      <span className="font-bold text-[var(--color-on-surface)] font-mono tabular-nums">
                        {option.id === 'MOTOBOY_RJ' ? 'A combinar com a Amanda' : option.price === 0 ? 'Grátis' : formatCurrency(option.price)}
                      </span>
                    </div>
                    <p className="text-sm text-[var(--color-on-surface-muted)] mt-1">{option.description}</p>
                  </div>
                </label>
              ))}
            </fieldset>

            {errors.shipping?.method && <p role="alert" className={ERROR_CLASS}>{errors.shipping.method.message}</p>}

            {selectedShippingMethod === 'MOTOBOY_RJ' && (
              <div className="mt-4 pt-4 border-t border-[var(--color-hairline)]">
                <label htmlFor="checkout-shipping-motoboyNotes" className={LABEL_CLASS}>Observações para o Motoboy (Opcional)</label>
                <textarea
                  id="checkout-shipping-motoboyNotes"
                  {...register('shipping.motoboyNotes')}
                  className={`w-full border border-[var(--color-hairline)] rounded-sm p-3 text-base text-[var(--color-on-surface)] placeholder:text-[var(--color-on-surface-muted)] bg-[var(--color-surface)] min-h-[88px] focus:border-[var(--color-primary)] ${FOCUS_RING}`}
                  placeholder="Deixar na portaria, campainha quebrada..."
                />
              </div>
            )}
          </div>
        )}
      </section>
    </>
  )
}
