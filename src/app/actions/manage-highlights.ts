'use server'

import prisma from '@/lib/prisma'
import { HighlightType } from '@prisma/client'
import { revalidatePath, revalidateTag } from 'next/cache'
import { CACHE_TAGS } from '@/lib/cache/catalog-cache'
import { createClient } from '@/lib/supabase/server'

const UNAUTHORIZED_ERROR = 'Unauthorized: Acesso restrito a administradores.'

export interface HighlightFormData {
  title: string
  subtitle?: string | null
  imageUrl: string
  linkUrl: string
  type: HighlightType
  order?: number
  active?: boolean
}

async function verifyAdminAuth() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) {
    throw new Error(UNAUTHORIZED_ERROR)
  }
  return user
}

function revalidateHighlightRoutes() {
  revalidateTag(CACHE_TAGS.banners, { expire: 0 })
  revalidatePath('/')
  revalidatePath('/admin/personalizacao')
}

function sanitizeHighlightError(error: unknown, fallback: string): string {
  if (error instanceof Error && error.message === UNAUTHORIZED_ERROR) {
    return UNAUTHORIZED_ERROR
  }
  return fallback
}

export async function createHighlight(data: HighlightFormData) {
  try {
    await verifyAdminAuth()

    if (data.type === 'STORY_CIRCLE' && !data.title?.trim()) {
      return { success: false, error: 'O rótulo do Story é obrigatório.' }
    }
    if (!data.imageUrl?.trim()) {
      return { success: false, error: 'A imagem é obrigatória.' }
    }
    if (!data.linkUrl?.trim()) {
      return { success: false, error: 'O link de destino é obrigatório.' }
    }

    const highlight = await prisma.bannerHighlight.create({
      data: {
        title: (data.title || '').trim(),
        subtitle: data.subtitle?.trim() || null,
        imageUrl: data.imageUrl.trim(),
        linkUrl: data.linkUrl.trim(),
        type: data.type,
        order: Number(data.order) || 0,
        active: data.active !== undefined ? data.active : true,
      },
    })

    revalidateHighlightRoutes()
    return { success: true, highlight }
  } catch (error: unknown) {
    console.error('Error creating banner highlight:', error)
    return {
      success: false,
      error: sanitizeHighlightError(error, 'Erro ao criar o destaque.'),
    }
  }
}

export async function updateHighlight(id: string, data: Partial<HighlightFormData>) {
  try {
    await verifyAdminAuth()

    const updateData: Partial<HighlightFormData> = {}
    if (data.title !== undefined) updateData.title = data.title.trim()
    if (data.subtitle !== undefined) updateData.subtitle = data.subtitle?.trim() || null
    if (data.imageUrl !== undefined) updateData.imageUrl = data.imageUrl.trim()
    if (data.linkUrl !== undefined) updateData.linkUrl = data.linkUrl.trim()
    if (data.type !== undefined) updateData.type = data.type
    if (data.order !== undefined) updateData.order = Number(data.order)
    if (data.active !== undefined) updateData.active = data.active

    const highlight = await prisma.bannerHighlight.update({
      where: { id },
      data: updateData,
    })

    revalidateHighlightRoutes()
    return { success: true, highlight }
  } catch (error: unknown) {
    console.error('Error updating banner highlight:', error)
    return {
      success: false,
      error: sanitizeHighlightError(error, 'Erro ao atualizar o destaque.'),
    }
  }
}

export async function deleteHighlight(id: string) {
  try {
    await verifyAdminAuth()

    await prisma.bannerHighlight.delete({
      where: { id },
    })

    revalidateHighlightRoutes()
    return { success: true }
  } catch (error: unknown) {
    console.error('Error deleting banner highlight:', error)
    return {
      success: false,
      error: sanitizeHighlightError(error, 'Erro ao excluir o destaque.'),
    }
  }
}

export async function toggleHighlightActive(id: string, currentStatus: boolean) {
  try {
    await verifyAdminAuth()

    await prisma.bannerHighlight.update({
      where: { id },
      data: { active: !currentStatus },
    })

    revalidateHighlightRoutes()
    return { success: true }
  } catch (error: unknown) {
    console.error('Error toggling banner highlight status:', error)
    return {
      success: false,
      error: sanitizeHighlightError(error, 'Erro ao alterar o status do destaque.'),
    }
  }
}
