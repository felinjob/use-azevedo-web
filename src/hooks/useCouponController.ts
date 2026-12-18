'use client'

import { useState } from 'react'
import { validateCoupon } from '@/app/actions/validate-coupon'

export interface AppliedCoupon {
  code: string
  amount: number
}

interface UseCouponControllerResult {
  couponInput: string
  appliedCoupon: AppliedCoupon | null
  couponError: string
  isValidatingCoupon: boolean
  handleCouponInputChange: (value: string) => void
  handleApplyCoupon: () => Promise<void>
  handleRemoveCoupon: () => void
}

/**
 * Controla estado, validação via Server Action e remoção de cupom no checkout.
 */
export function useCouponController(subtotal: number): UseCouponControllerResult {
  const [couponInput, setCouponInput] = useState('')
  const [appliedCoupon, setAppliedCoupon] = useState<AppliedCoupon | null>(null)
  const [couponError, setCouponError] = useState('')
  const [isValidatingCoupon, setIsValidatingCoupon] = useState(false)

  const handleCouponInputChange = (value: string) => {
    setCouponInput(value.toUpperCase())
    if (couponError) {
      setCouponError('')
    }
  }

  const handleApplyCoupon = async () => {
    if (!couponInput.trim()) return

    setIsValidatingCoupon(true)
    setCouponError('')

    try {
      const res = await validateCoupon(couponInput, subtotal)
      if (res.valid && res.code && res.discountAmount !== undefined) {
        setAppliedCoupon({ code: res.code, amount: res.discountAmount })
        setCouponInput('')
      } else {
        setCouponError(res.error || 'Cupom inválido ou inexistente.')
      }
    } catch {
      setCouponError('Erro ao validar cupom.')
    } finally {
      setIsValidatingCoupon(false)
    }
  }

  const handleRemoveCoupon = () => {
    setAppliedCoupon(null)
    setCouponInput('')
    setCouponError('')
  }

  return {
    couponInput,
    appliedCoupon,
    couponError,
    isValidatingCoupon,
    handleCouponInputChange,
    handleApplyCoupon,
    handleRemoveCoupon,
  }
}
