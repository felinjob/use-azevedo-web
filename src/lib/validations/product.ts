import { AvailabilityType } from '@prisma/client'
import { z } from 'zod'

const optionalNullableNumber = z.number().finite().nullable().optional()

export const productIdSchema = z
  .string()
  .trim()
  .min(1, 'Identificador do produto inválido.')

export const productVariantInputSchema = z.object({
  id: z.string().trim().min(1).optional(),
  colorLocalId: z.string().optional(),
  size: z.string(),
  color: z.string(),
  colorHex: z.string().optional().default('#141414'),
  sku: z.string().optional().default(''),
  stockQuantity: z.number().finite(),
  bustCm: optionalNullableNumber,
  waistCm: optionalNullableNumber,
  hipCm: optionalNullableNumber,
  lengthCm: optionalNullableNumber,
})

export const productFormSchema = z.object({
  id: z.string().trim().min(1).optional(),
  name: z.string().trim().min(1, 'Informe o nome da peça.'),
  slug: z
    .string()
    .trim()
    .min(1, 'Informe a URL (slug) da peça.')
    .transform((val) => val.toLowerCase()),
  categoryId: z.string().trim().min(1, 'Selecione uma categoria.'),
  price: z.number().finite().min(0, 'Informe um preço válido.'),
  originalPrice: z.number().finite().min(0).nullable().optional(),
  description: z.string().transform((val) => val.trim()),
  availability: z.nativeEnum(AvailabilityType),
  productionTimeDays: z.number().finite(),
  fabricDetails: z.string().transform((val) => val.trim()),
  featured: z.boolean(),
  active: z.boolean(),
  images: z.array(z.string()),
  variants: z.array(productVariantInputSchema),
})

export type VariantFormInput = z.input<typeof productVariantInputSchema>
export type ProductFormInput = z.input<typeof productFormSchema>
export type ParsedVariantForm = z.output<typeof productVariantInputSchema>
export type ParsedProductForm = z.output<typeof productFormSchema>

export interface MutatedProductVariantRecord {
  id: string
  productId: string
  size: string
  color: string
  colorHex: string
  sku: string
  stockQuantity: number
  bustCm: number | null
  waistCm: number | null
  hipCm: number | null
  lengthCm: number | null
}

export interface MutatedProductRecord {
  id: string
  name: string
  slug: string
  description: string
  price: number
  originalPrice: number | null
  availability: AvailabilityType
  productionTimeDays: number
  fabricDetails: string
  featured: boolean
  active: boolean
  images: string[]
  categoryId: string
  variants?: MutatedProductVariantRecord[]
}

interface RawVariantLike {
  id: string
  productId: string
  size: string
  color: string
  colorHex: string
  sku: string
  stockQuantity: number
  bustCm: unknown
  waistCm: unknown
  hipCm: unknown
  lengthCm: unknown
}

export interface RawProductLike {
  id: string
  name: string
  slug: string
  description: string
  price: unknown
  originalPrice: unknown
  availability: AvailabilityType
  productionTimeDays: number
  fabricDetails: string
  featured: boolean
  active: boolean
  images: string[]
  categoryId: string
  variants?: RawVariantLike[]
}

function toNullableNumber(value: unknown): number | null {
  if (value === null || value === undefined || value === '') return null
  const num = Number(value)
  return Number.isFinite(num) ? num : null
}

export function serializeMutatedProduct(product: RawProductLike): MutatedProductRecord {
  const serialized: MutatedProductRecord = {
    id: product.id,
    name: product.name,
    slug: product.slug,
    description: product.description,
    price: Number(product.price),
    originalPrice: toNullableNumber(product.originalPrice),
    availability: product.availability,
    productionTimeDays: product.productionTimeDays,
    fabricDetails: product.fabricDetails,
    featured: product.featured,
    active: product.active,
    images: product.images,
    categoryId: product.categoryId,
  }

  if (Array.isArray(product.variants)) {
    serialized.variants = product.variants.map((variant) => ({
      id: variant.id,
      productId: variant.productId,
      size: variant.size,
      color: variant.color,
      colorHex: variant.colorHex,
      sku: variant.sku,
      stockQuantity: variant.stockQuantity,
      bustCm: toNullableNumber(variant.bustCm),
      waistCm: toNullableNumber(variant.waistCm),
      hipCm: toNullableNumber(variant.hipCm),
      lengthCm: toNullableNumber(variant.lengthCm),
    }))
  }

  return serialized
}
