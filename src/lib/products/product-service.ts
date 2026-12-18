import { AvailabilityType, Prisma, PrismaClient } from '@prisma/client'
import { prepareVariantPayloads } from '@/lib/products/sku'
import type { ParsedProductForm, RawProductLike } from '@/lib/validations/product'

type ProductTx = Prisma.TransactionClient

function buildMasterProductData(data: ParsedProductForm) {
  return {
    name: data.name,
    slug: data.slug,
    description: data.description,
    price: Math.max(0, Number(data.price) || 0),
    originalPrice: data.originalPrice ? Number(data.originalPrice) : null,
    availability: data.availability,
    productionTimeDays:
      data.availability === AvailabilityType.MADE_TO_ORDER
        ? Math.max(1, Number(data.productionTimeDays) || 7)
        : 0,
    fabricDetails: data.fabricDetails,
    featured: Boolean(data.featured),
    active: Boolean(data.active),
    images: data.images,
    categoryId: data.categoryId,
  }
}

export async function createProductWithVariants(
  tx: ProductTx,
  data: ParsedProductForm
): Promise<RawProductLike> {
  const variantsWithSku = prepareVariantPayloads(data.slug, data.variants).map(
    (variant) => ({
      size: variant.size,
      color: variant.color,
      colorHex: variant.colorHex,
      sku: variant.sku,
      stockQuantity: variant.stockQuantity,
      bustCm: variant.bustCm,
      waistCm: variant.waistCm,
      hipCm: variant.hipCm,
      lengthCm: variant.lengthCm,
    })
  )

  return tx.product.create({
    data: {
      ...buildMasterProductData(data),
      variants: {
        create: variantsWithSku,
      },
    },
    include: {
      variants: true,
    },
  })
}

export async function updateProductWithVariants(
  tx: ProductTx,
  id: string,
  data: ParsedProductForm
): Promise<{ product: RawProductLike; previousSlug?: string }> {
  const existingProduct = await tx.product.findUnique({
    where: { id },
    select: { slug: true },
  })

  const updatedMaster = await tx.product.update({
    where: { id },
    data: buildMasterProductData(data),
  })

  const preparedVariants = prepareVariantPayloads(data.slug, data.variants)
  const keptIds = preparedVariants
    .map((variant) => variant.id)
    .filter((variantId): variantId is string => Boolean(variantId))

  // 1. Excluir fisicamente variantes removidas sem pedidos históricos vinculados
  await tx.productVariant.deleteMany({
    where: {
      productId: id,
      id: { notIn: keptIds },
      orderItems: { none: {} },
    },
  })

  // 2. Arquivar logicamente variantes removidas que já possuem OrderItem histórico
  await tx.productVariant.updateMany({
    where: {
      productId: id,
      id: { notIn: keptIds },
    },
    data: {
      color: '',
      colorHex: '',
      stockQuantity: 0,
    },
  })

  // 3. Upsert das variantes ativas submetidas
  for (const variant of preparedVariants) {
    const variantData = {
      size: variant.size,
      color: variant.color,
      colorHex: variant.colorHex,
      sku: variant.sku,
      stockQuantity: variant.stockQuantity,
      bustCm: variant.bustCm,
      waistCm: variant.waistCm,
      hipCm: variant.hipCm,
      lengthCm: variant.lengthCm,
    }

    if (variant.id) {
      await tx.productVariant.update({
        where: { id: variant.id },
        data: variantData,
      })
    } else {
      await tx.productVariant.create({
        data: {
          productId: id,
          ...variantData,
        },
      })
    }
  }

  const refreshed = await tx.product.findUnique({
    where: { id },
    include: { variants: true },
  })

  return {
    product: refreshed ?? updatedMaster,
    previousSlug: existingProduct?.slug,
  }
}

export async function archiveOrDeleteProduct(
  prismaClient: PrismaClient,
  id: string
): Promise<{ archived: boolean; product: RawProductLike }> {
  const orderItemsCount = await prismaClient.orderItem.count({
    where: { productId: id },
  })

  if (orderItemsCount > 0) {
    // Produto já possui histórico de pedidos: desativa da vitrine para preservar histórico fiscal/contábil
    const archivedProduct = await prismaClient.product.update({
      where: { id },
      data: { active: false, featured: false },
    })
    return { archived: true, product: archivedProduct }
  }

  const [, deletedProduct] = await prismaClient.$transaction([
    prismaClient.productVariant.deleteMany({ where: { productId: id } }),
    prismaClient.product.delete({ where: { id } }),
  ])

  return { archived: false, product: deletedProduct }
}

export function mapPrismaProductError(
  error: unknown,
  context: 'create' | 'update'
): string {
  if (error && typeof error === 'object' && 'code' in error && error.code === 'P2002') {
    const meta = (error as { meta?: { target?: unknown } }).meta
    const target = meta?.target || []
    const targetStr = Array.isArray(target) ? target.join(',') : String(target)

    if (targetStr.includes('sku')) {
      return context === 'create'
        ? 'Um código SKU gerado coincidiu com outro existente. Clique em salvar novamente.'
        : 'O código SKU informado já pertence a outra variante. Tente salvar novamente.'
    }

    if (targetStr.includes('slug')) {
      return context === 'create'
        ? 'Já existe uma peça cadastrada com essa URL (Slug).'
        : 'Já existe um produto cadastrado com essa URL/Slug.'
    }
  }

  if (error instanceof Error) {
    return error.message
  }

  return context === 'create' ? 'Erro ao criar o produto.' : 'Erro ao atualizar o produto.'
}
