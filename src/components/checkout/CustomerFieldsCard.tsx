'use client'

import { User } from 'lucide-react'
import { Controller, type Control, type FieldErrors, type UseFormRegister } from 'react-hook-form'
import { applyCpfMask, applyPhoneMask } from '@/lib/formatters'
import type { CheckoutFormData } from '@/lib/validations/checkout'

interface CustomerFieldsCardProps {
  register: UseFormRegister<CheckoutFormData>
  control: Control<CheckoutFormData>
  errors: FieldErrors<CheckoutFormData>
}

const INPUT_CLASS =
  'w-full min-h-[48px] text-base text-[var(--color-on-surface)] placeholder:text-[var(--color-on-surface-muted)] border-b border-[var(--color-hairline)] py-2 bg-transparent transition-colors scroll-mt-24 scroll-mb-24 focus:border-[var(--color-primary)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-focus-ring)]'

const LABEL_CLASS = 'block text-sm font-medium text-[var(--color-on-surface)] mb-1'
const ERROR_CLASS = 'text-[var(--color-error)] text-xs mt-1'

/**
 * Bloco de dados pessoais do cliente no checkout com associação explícita
 * de rótulos (`htmlFor`/`id`), `autoComplete` semântico e colagem liberada.
 */
export default function CustomerFieldsCard({
  register,
  control,
  errors,
}: CustomerFieldsCardProps) {
  return (
    <section className="bg-[var(--color-surface)] p-6 md:p-8 border border-[var(--color-hairline)] rounded-md">
      <h2 className="text-lg font-bold text-[var(--color-on-surface)] mb-6 flex items-center uppercase tracking-widest">
        <User className="w-5 h-5 mr-3 text-[var(--color-primary)]" aria-hidden="true" />
        Dados Pessoais
      </h2>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="md:col-span-2">
          <label htmlFor="checkout-customer-name" className={LABEL_CLASS}>
            Nome Completo *
          </label>
          <input
            id="checkout-customer-name"
            autoComplete="name"
            {...register('customer.name')}
            className={INPUT_CLASS}
            placeholder="Digite seu nome completo"
            aria-invalid={Boolean(errors.customer?.name)}
            aria-describedby={errors.customer?.name ? 'checkout-customer-name-error' : undefined}
          />
          {errors.customer?.name && (
            <p id="checkout-customer-name-error" role="alert" className={ERROR_CLASS}>
              {errors.customer.name.message}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="checkout-customer-email" className={LABEL_CLASS}>
            E-mail *
          </label>
          <input
            id="checkout-customer-email"
            type="email"
            autoComplete="email"
            {...register('customer.email')}
            className={INPUT_CLASS}
            placeholder="seu@email.com"
            aria-invalid={Boolean(errors.customer?.email)}
            aria-describedby={errors.customer?.email ? 'checkout-customer-email-error' : undefined}
          />
          {errors.customer?.email && (
            <p id="checkout-customer-email-error" role="alert" className={ERROR_CLASS}>
              {errors.customer.email.message}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="checkout-customer-cpf" className={LABEL_CLASS}>
            CPF *
          </label>
          <Controller
            control={control}
            name="customer.cpf"
            render={({ field: { onChange, onBlur, value, name, ref } }) => (
              <input
                id="checkout-customer-cpf"
                ref={ref}
                name={name}
                value={value || ''}
                onBlur={onBlur}
                onChange={(e) => onChange(applyCpfMask(e.target.value))}
                inputMode="numeric"
                className={INPUT_CLASS}
                placeholder="000.000.000-00"
                maxLength={14}
                aria-invalid={Boolean(errors.customer?.cpf)}
                aria-describedby={errors.customer?.cpf ? 'checkout-customer-cpf-error' : undefined}
              />
            )}
          />
          {errors.customer?.cpf && (
            <p id="checkout-customer-cpf-error" role="alert" className={ERROR_CLASS}>
              {errors.customer.cpf.message}
            </p>
          )}
        </div>

        <div className="md:col-span-2">
          <label htmlFor="checkout-customer-phone" className={LABEL_CLASS}>
            WhatsApp / Celular *
          </label>
          <Controller
            control={control}
            name="customer.phone"
            render={({ field: { onChange, onBlur, value, name, ref } }) => (
              <input
                id="checkout-customer-phone"
                ref={ref}
                name={name}
                type="tel"
                autoComplete="tel"
                inputMode="tel"
                value={value || ''}
                onBlur={onBlur}
                onChange={(e) => onChange(applyPhoneMask(e.target.value))}
                className={INPUT_CLASS}
                placeholder="(00) 00000-0000"
                maxLength={15}
                aria-invalid={Boolean(errors.customer?.phone)}
                aria-describedby={
                  errors.customer?.phone ? 'checkout-customer-phone-error' : undefined
                }
              />
            )}
          />
          {errors.customer?.phone && (
            <p id="checkout-customer-phone-error" role="alert" className={ERROR_CLASS}>
              {errors.customer.phone.message}
            </p>
          )}
        </div>
      </div>
    </section>
  )
}
