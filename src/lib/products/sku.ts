import type { ParsedVariantForm } from '@/lib/validations/product'

export interface PreparedVariantPayload {
  id?: string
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

export function normalizeHex(hex?: string): string {
  const clean = (hex || '').trim()
  if (/^#[0-9A-Fa-f]{6}$/.test(clean)) return clean.toUpperCase()
  if (/^[0-9A-Fa-f]{6}$/.test(clean)) return `#${clean.toUpperCase()}`
  return '#141414'
}

export function generateUniqueSku(slug: string, color: string, size: string): string {
  const slugPrefix =
    (slug || 'PECA').replace(/[^a-zA-Z0-9]/g, '').substring(0, 5).toUpperCase() || 'PECA'
  const colorPrefix =
    (color || 'COR')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-zA-Z0-9]/g, '')
      .substring(0, 3)
      .toUpperCase() || 'COR'
  const randomSuffix = Math.random().toString(36).substring(2, 7).toUpperCase()
  return `UA-${slugPrefix}-${colorPrefix}-${size}-${randomSuffix}`
}

export function prepareVariantPayloads(
  slug: string,
  variants: ParsedVariantForm[]
): PreparedVariantPayload[] {
  const usedSkus = new Set<string>()

  return variants
    .filter((variant) => variant.size?.trim() && variant.color?.trim())
    .map((variant) => {
      const cleanColor = variant.color.trim()
      const cleanSize = variant.size.trim()
      const cleanHex = normalizeHex(variant.colorHex)

      let finalSku = variant.sku?.trim().toUpperCase()
      if (!finalSku || usedSkus.has(finalSku)) {
        finalSku = generateUniqueSku(slug, cleanColor, cleanSize)
      }
      usedSkus.add(finalSku)

      return {
        ...(variant.id ? { id: variant.id } : {}),
        size: cleanSize,
        color: cleanColor,
        colorHex: cleanHex,
        sku: finalSku,
        stockQuantity: Math.max(0, Number(variant.stockQuantity) || 0),
        bustCm: variant.bustCm ? Number(variant.bustCm) : null,
        waistCm: variant.waistCm ? Number(variant.waistCm) : null,
        hipCm: variant.hipCm ? Number(variant.hipCm) : null,
        lengthCm: variant.lengthCm ? Number(variant.lengthCm) : null,
      }
    })
}
