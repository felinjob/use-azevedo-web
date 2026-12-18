'use server'

import prisma from '@/lib/prisma'
import { revalidatePath, revalidateTag } from 'next/cache'
import { CACHE_TAGS } from '@/lib/cache/catalog-cache'
import { createClient } from '@/lib/supabase/server'

const UNAUTHORIZED_ERROR = 'Unauthorized: Acesso restrito a administradores.'

function revalidateCouponRoutes() {
  revalidateTag(CACHE_TAGS.coupons, { expire: 0 })
  revalidatePath('/admin/cupons')
  revalidatePath('/checkout')
}

export async function createCoupon(data: {
  code: string
  discountType: 'PERCENTAGE' | 'FIXED'
  discountValue: number
  minOrderValue?: number
  maxUses?: number
  expiresAt?: Date
}) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    return { success: false, error: UNAUTHORIZED_ERROR }
  }

  try {
    const coupon = await prisma.coupon.create({
      data: {
        code: data.code.toUpperCase().trim(),
        discountType: data.discountType,
        discountValue: data.discountValue,
        minOrderValue: data.minOrderValue || null,
        maxUses: data.maxUses || null,
        expiresAt: data.expiresAt || null,
      },
    })

    revalidateCouponRoutes()

    return { success: true, coupon }
  } catch (error: unknown) {
    if (error && typeof error === 'object' && 'code' in error && error.code === 'P2002') {
      return { success: false, error: 'Já existe um cupom com este código.' }
    }
    console.error('Error creating coupon:', error)
    return { success: false, error: 'Erro ao criar cupom.' }
  }
}

export async function toggleCouponStatus(id: string, isActive: boolean) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    return { success: false, error: UNAUTHORIZED_ERROR }
  }

  try {
    await prisma.coupon.update({
      where: { id },
      data: { isActive },
    })

    revalidateCouponRoutes()

    return { success: true }
  } catch (error: unknown) {
    console.error('Error updating coupon:', error)
    return { success: false, error: 'Erro ao atualizar cupom.' }
  }
}

export async function deleteCoupon(id: string) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    return { success: false, error: UNAUTHORIZED_ERROR }
  }

  try {
    await prisma.coupon.delete({
      where: { id },
    })

    revalidateCouponRoutes()

    return { success: true }
  } catch (error: unknown) {
    console.error('Error deleting coupon:', error)
    return { success: false, error: 'Erro ao excluir cupom.' }
  }
}
