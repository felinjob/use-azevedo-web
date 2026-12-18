'use server'

import { revalidatePath, revalidateTag } from 'next/cache'
import prisma from '@/lib/prisma'
import { CACHE_TAGS } from '@/lib/cache/catalog-cache'
import { createClient } from '@/lib/supabase/server'
import {
  archiveOrDeleteProduct,
  createProductWithVariants,
  mapPrismaProductError,
  updateProductWithVariants,
} from '@/lib/products/product-service'
import {
  productFormSchema,
  productIdSchema,
  serializeMutatedProduct,
  type ProductFormInput,
} from '@/lib/validations/product'

const UNAUTHORIZED_ERROR = 'Não autorizado: Acesso restrito a administradores.'

async function requireAdminUser() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  return user
}

function revalidateProductRoutes(
  productId: string,
  slugs: Array<string | null | undefined>
) {
  revalidateTag(CACHE_TAGS.products, { expire: 0 })
  revalidatePath('/admin/produtos')
  revalidatePath(`/admin/produtos/${productId}/editar`)
  revalidatePath('/')
  revalidatePath('/', 'layout')

  const uniqueSlugs = new Set(
    slugs
      .map((slug) => slug?.trim())
      .filter((slug): slug is string => Boolean(slug))
  )

  for (const slug of uniqueSlugs) {
    revalidateTag(CACHE_TAGS.product(slug), { expire: 0 })
    revalidatePath(`/produto/${slug}`)
  }
}

export async function createProduct(data: ProductFormInput) {
  const user = await requireAdminUser()
  if (!user) {
    return { success: false as const, error: UNAUTHORIZED_ERROR }
  }

  const parsed = productFormSchema.safeParse(data)
  if (!parsed.success) {
    return {
      success: false as const,
      error: parsed.error.issues[0]?.message || 'Dados do produto inválidos.',
    }
  }

  try {
    const created = await prisma.$transaction((tx) =>
      createProductWithVariants(tx, parsed.data)
    )
    const product = serializeMutatedProduct(created)

    revalidateProductRoutes(product.id, [product.slug])
    return { success: true as const, productId: product.id, product }
  } catch (error: unknown) {
    console.error('Error creating product:', error)
    return {
      success: false as const,
      error: mapPrismaProductError(error, 'create'),
    }
  }
}

export async function updateProduct(id: string, data: ProductFormInput) {
  const user = await requireAdminUser()
  if (!user) {
    return { success: false as const, error: UNAUTHORIZED_ERROR }
  }

  const parsedId = productIdSchema.safeParse(id)
  if (!parsedId.success) {
    return {
      success: false as const,
      error: parsedId.error.issues[0]?.message || 'Identificador do produto inválido.',
    }
  }

  const parsed = productFormSchema.safeParse(data)
  if (!parsed.success) {
    return {
      success: false as const,
      error: parsed.error.issues[0]?.message || 'Dados do produto inválidos.',
    }
  }

  try {
    const { product: updated, previousSlug } = await prisma.$transaction((tx) =>
      updateProductWithVariants(tx, parsedId.data, parsed.data)
    )
    const product = serializeMutatedProduct(updated)

    revalidateProductRoutes(parsedId.data, [previousSlug, product.slug])
    return { success: true as const, product }
  } catch (error: unknown) {
    console.error('Error updating product:', error)
    return {
      success: false as const,
      error: mapPrismaProductError(error, 'update'),
    }
  }
}

export async function toggleProductActive(id: string, currentStatus: boolean) {
  const user = await requireAdminUser()
  if (!user) {
    return { success: false as const, error: UNAUTHORIZED_ERROR }
  }

  const parsedId = productIdSchema.safeParse(id)
  if (!parsedId.success) {
    return {
      success: false as const,
      error: parsedId.error.issues[0]?.message || 'Identificador do produto inválido.',
    }
  }

  try {
    const updated = await prisma.product.update({
      where: { id: parsedId.data },
      data: { active: !currentStatus },
    })
    const product = serializeMutatedProduct(updated)

    revalidateProductRoutes(parsedId.data, [product.slug])
    return { success: true as const, product }
  } catch (error) {
    console.error('Error toggling product status:', error)
    return { success: false as const, error: 'Erro ao alterar o status do produto.' }
  }
}

export async function deleteProduct(id: string) {
  const user = await requireAdminUser()
  if (!user) {
    return { success: false as const, error: UNAUTHORIZED_ERROR }
  }

  const parsedId = productIdSchema.safeParse(id)
  if (!parsedId.success) {
    return {
      success: false as const,
      error: parsedId.error.issues[0]?.message || 'Identificador do produto inválido.',
    }
  }

  try {
    const { archived, product: mutated } = await archiveOrDeleteProduct(
      prisma,
      parsedId.data
    )
    const product = serializeMutatedProduct(mutated)

    revalidateProductRoutes(parsedId.data, [product.slug])

    if (archived) {
      return {
        success: true as const,
        archived: true as const,
        message:
          'Esta peça possui pedidos vinculados no histórico e foi arquivada (ocultada da loja) para preservar o registro das vendas.',
        product,
      }
    }

    return { success: true as const, archived: false as const, product }
  } catch (error) {
    console.error('Error deleting product:', error)
    return { success: false as const, error: 'Erro ao excluir a peça.' }
  }
}
