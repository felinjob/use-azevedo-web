'use client'

import { useEffect, useMemo, useState, useSyncExternalStore } from 'react'
import { useForm, useWatch } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { ChevronLeft, ShoppingBag } from 'lucide-react'
import { createOrder } from '@/app/actions/create-order'
import AddressShippingCard from '@/components/checkout/AddressShippingCard'
import CheckoutOrderSummary from '@/components/checkout/CheckoutOrderSummary'
import CustomerFieldsCard from '@/components/checkout/CustomerFieldsCard'
import PaymentRedirectOverlay from '@/components/checkout/PaymentRedirectOverlay'
import Topbar from '@/components/layout/Topbar'
import { useCepAutofill } from '@/hooks/useCepAutofill'
import { useCouponController } from '@/hooks/useCouponController'
import { calculateShippingOptions } from '@/lib/shipping'
import { useCartStore } from '@/lib/store/cart'
import { useUIStore } from '@/lib/store/ui'
import { checkoutSchema, type CheckoutFormData } from '@/lib/validations/checkout'

const emptySubscribe = () => () => {}

export default function CheckoutPage() {
  const { items, getSubtotal, hasMadeToOrderItems } = useCartStore()
  const { openExchangePolicy } = useUIStore()
  const mounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  )
  const [isRedirecting, setIsRedirecting] = useState(false)
  const [checkoutError, setCheckoutError] = useState<string | null>(null)
  const router = useRouter()

  const {
    register,
    handleSubmit,
    control,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<CheckoutFormData>({
    resolver: zodResolver(checkoutSchema),
    defaultValues: { shipping: { price: 0, estimatedDays: 0 } },
  })

  const { zipCode, state, validZip, isLoadingCep } = useCepAutofill({ control, setValue })
  const selectedShippingMethod = useWatch({ control, name: 'shipping.method' })
  const termsAccepted = useWatch({ control, name: 'termsAccepted' })

  const subtotal = getSubtotal()
  const hasMadeToOrder = hasMadeToOrderItems()
  const maxProductionDays = useMemo(
    () => items.reduce((max, item) => Math.max(max, item.productionTimeDays || 0), 0),
    [items]
  )

  const coupon = useCouponController(subtotal)

  const shippingOptions = useMemo(() => {
    if (validZip && state) {
      return calculateShippingOptions(zipCode, state, hasMadeToOrder, maxProductionDays, subtotal, 'PIX')
    }
    return []
  }, [validZip, zipCode, state, hasMadeToOrder, maxProductionDays, subtotal])

  const selectedShipping = shippingOptions.find((opt) => opt.id === selectedShippingMethod)
  const discountAmount = coupon.appliedCoupon?.amount || 0
  const total = Math.max(0, subtotal + (selectedShipping?.price || 0) - discountAmount)

  useEffect(() => {
    if (selectedShippingMethod && selectedShipping) {
      setValue('shipping.price', selectedShipping.price)
    }
  }, [selectedShippingMethod, selectedShipping, setValue])

  const onSubmit = async (data: CheckoutFormData) => {
    setCheckoutError(null)
    try {
      const res = await createOrder({
        formData: data,
        cartItems: items,
        couponCode: coupon.appliedCoupon?.code,
      })

      if (res.success && res.redirectUrl) {
        setIsRedirecting(true)
        setTimeout(() => {
          window.location.href = res.redirectUrl!
        }, 2800)
      } else if (res.success && res.orderNumber) {
        setIsRedirecting(true)
        setTimeout(() => {
          router.push(`/pedido/${res.orderNumber}`)
        }, 2800)
      } else {
        setCheckoutError(res.error || 'Erro ao processar pedido. Tente novamente.')
      }
    } catch (err) {
      console.error(err)
      setCheckoutError('Erro inesperado ao processar o pedido. Tente novamente.')
    }
  }

  if (!mounted) return null

  if (items.length === 0) {
    return (
      <div className="min-h-screen bg-[var(--color-surface)] flex flex-col">
        <Topbar />
        <main className="flex-1 flex flex-col items-center justify-center p-4">
          <ShoppingBag className="w-16 h-16 text-[var(--color-on-surface-muted)] mb-4" aria-hidden="true" />
          <h1 className="text-2xl font-bold text-[var(--color-on-surface)] mb-2">Sua sacola está vazia</h1>
          <p className="text-[var(--color-on-surface-muted)] mb-8 text-center">
            Que tal escolher algumas peças exclusivas?
          </p>
          <Link
            href="/"
            className="min-h-[48px] inline-flex items-center bg-[var(--color-primary)] hover:bg-[var(--color-primary-hover)] text-[var(--color-on-primary)] px-8 py-3 font-semibold uppercase tracking-wider rounded-sm transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-focus-ring)]"
          >
            Explorar Coleção
          </Link>
        </main>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-[var(--color-surface)] relative">
      <PaymentRedirectOverlay isVisible={isRedirecting} />
      <Topbar />

      <header className="bg-[var(--color-surface)] border-b border-[var(--color-hairline)] py-6">
        <div className="container mx-auto px-4 md:px-8 flex items-center justify-between">
          <h1 className="text-2xl font-serif text-[var(--color-on-surface)] tracking-wide">
            USE AZEVEDO{' '}
            <span className="text-sm font-sans text-[var(--color-on-surface-muted)] font-normal uppercase tracking-widest ml-2">
              Checkout
            </span>
          </h1>
          <Link
            href="/"
            className="min-h-[44px] text-xs md:text-sm text-[var(--color-on-surface)] hover:text-[var(--color-primary)] hover:underline inline-flex items-center gap-1 font-medium scroll-mt-24 scroll-mb-24 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-focus-ring)]"
          >
            <ChevronLeft className="w-4 h-4" aria-hidden="true" />
            Voltar para a loja
          </Link>
        </div>
      </header>

      <main className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12">
          <div className="lg:col-span-7 space-y-8">
            <CustomerFieldsCard register={register} control={control} errors={errors} />
            <AddressShippingCard
              register={register}
              control={control}
              setValue={setValue}
              errors={errors}
              shippingOptions={shippingOptions}
              selectedShippingMethod={selectedShippingMethod}
              hasMadeToOrder={hasMadeToOrder}
              isLoadingCep={isLoadingCep}
            />
          </div>

          <div className="lg:col-span-5 relative">
            <CheckoutOrderSummary
              items={items}
              subtotal={subtotal}
              total={total}
              selectedShipping={selectedShipping}
              selectedShippingMethod={selectedShippingMethod}
              couponInput={coupon.couponInput}
              appliedCoupon={coupon.appliedCoupon}
              couponError={coupon.couponError}
              isValidatingCoupon={coupon.isValidatingCoupon}
              onCouponInputChange={coupon.handleCouponInputChange}
              onApplyCoupon={coupon.handleApplyCoupon}
              onRemoveCoupon={coupon.handleRemoveCoupon}
              register={register}
              termsError={errors.termsAccepted?.message}
              termsAccepted={Boolean(termsAccepted)}
              isSubmitting={isSubmitting || isRedirecting}
              checkoutError={checkoutError}
              onOpenExchangePolicy={openExchangePolicy}
              onSubmit={handleSubmit(onSubmit)}
            />
          </div>
        </div>
      </main>
    </div>
  )
}
