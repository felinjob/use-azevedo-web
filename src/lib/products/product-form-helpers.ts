import { AvailabilityType } from '@prisma/client'
import {
  parseFabricAndFitMeta,
  serializeFabricAndFitMeta,
  ProductFitMeta,
} from '@/lib/fit-meta'

export interface ProductCategory {
  id: string
  name: string
}

export interface VariantFormState {
  id?: string
  colorLocalId?: string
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

export interface ProductFormState {
  id?: string
  name: string
  slug: string
  categoryId: string
  price: number
  originalPrice: number | null
  description: string
  availability: AvailabilityType
  productionTimeDays: number
  fabricDetails: string
  featured: boolean
  active: boolean
  images: string[]
  variants: VariantFormState[]
}

export interface ColorBlock {
  localId: string
  name: string
  hex: string
}

export const ALL_AVAILABLE_SIZES = [
  '44', '46', '48', '50', '52', '54', '56',
  'G1', 'G2', 'G3',
  'P', 'M', 'G', 'GG',
  'Tamanho Único',
] as const

export const NUMERIC_PLUS_SIZES = ['44', '46', '48', '50', '52', '54', '56']
export const G_PLUS_SIZES = ['G1', 'G2', 'G3']

let localIdSeed = 0

export function generateLocalId(): string {
  localIdSeed += 1
  return `color-${Date.now()}-${localIdSeed}-${Math.random().toString(36).substring(2, 6)}`
}

export function buildSku(slug: string, colorName: string, size: string): string {
  const colorSlug = (colorName || 'COR')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '')
    .substring(0, 3)
    .toUpperCase() || 'COR'
  const slugPrefix = (slug || 'NEW').replace(/[^a-zA-Z0-9]/g, '').toUpperCase().substring(0, 5) || 'NEW'
  const hash = Math.random().toString(36).substring(2, 7).toUpperCase()
  return `UA-${slugPrefix}-${colorSlug}-${size}-${hash}`
}

export function slugifyProductName(name: string): string {
  return name
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)+/g, '')
}

export function suggestCategoryId(
  name: string,
  currentCategoryId: string,
  categories: ProductCategory[],
): string {
  if (currentCategoryId && categories[0]?.id !== currentCategoryId) {
    return currentCategoryId
  }
  const lower = name.toLowerCase()
  const rules: Array<[string[], string]> = [
    [['vestido'], 'vestido'],
    [['cropped', 'blusa'], 'cropped'],
    [['conjunto', 'macaquinho'], 'conjunto'],
    [['saia', 'short', 'calça', 'calca'], 'saia'],
  ]
  for (const [keywords, target] of rules) {
    if (keywords.some(k => lower.includes(k))) {
      return categories.find(c => c.name.toLowerCase().includes(target))?.id || currentCategoryId
    }
  }
  return currentCategoryId
}

export function initializeColorAndVariantState(initialData?: ProductFormState): {
  colors: ColorBlock[]
  variants: VariantFormState[]
} {
  if (initialData && initialData.variants.length > 0) {
    const colorBlocks: ColorBlock[] = []
    const colorKeyToBlock = new Map<string, ColorBlock>()
    const hydratedVariants: VariantFormState[] = []

    for (const v of initialData.variants) {
      const cleanName = (v.color || '').trim()
      if (!cleanName) continue
      const key = cleanName.toLowerCase()
      let block = colorKeyToBlock.get(key)
      if (!block) {
        block = {
          localId: generateLocalId(),
          name: cleanName,
          hex: (v.colorHex || '#141414').trim(),
        }
        colorKeyToBlock.set(key, block)
        colorBlocks.push(block)
      }
      hydratedVariants.push({
        ...v,
        colorLocalId: block.localId,
        color: block.name,
        colorHex: block.hex,
      })
    }

    if (colorBlocks.length > 0) {
      return { colors: colorBlocks, variants: hydratedVariants }
    }
  }

  return {
    colors: [{ localId: generateLocalId(), name: 'Preto', hex: '#141414' }],
    variants: [],
  }
}

export function createInitialProductState(
  categories: ProductCategory[],
  initialData?: ProductFormState,
) {
  const mapped = initializeColorAndVariantState(initialData)
  const parsedFabric = parseFabricAndFitMeta(initialData?.fabricDetails)

  const formData: ProductFormState = {
    id: initialData?.id,
    name: initialData?.name || '',
    slug: initialData?.slug || '',
    categoryId: initialData?.categoryId || categories[0]?.id || '',
    price: initialData?.price ?? 0,
    originalPrice: initialData?.originalPrice ?? null,
    description: initialData?.description || '',
    availability: initialData?.availability || 'READY_TO_SHIP',
    productionTimeDays: initialData?.productionTimeDays ?? 7,
    fabricDetails: parsedFabric.fabricText || '',
    featured: initialData?.featured ?? false,
    active: initialData?.active ?? true,
    images: initialData?.images || [],
    variants: mapped.variants,
  }

  const fitMeta: ProductFitMeta = {
    stretch: parsedFabric.fitMeta.stretch || '',
    fitStyle: parsedFabric.fitMeta.fitStyle || '',
    highlights: parsedFabric.fitMeta.highlights || [],
  }

  return { formData, fitMeta, colors: mapped.colors }
}

export function validateAndBuildProductPayload(params: {
  formData: ProductFormState
  fitMeta: ProductFitMeta
  colors: ColorBlock[]
  queueUrls: string[]
}): ProductFormState {
  const { formData, fitMeta, colors, queueUrls } = params

  if (!formData.name.trim()) {
    throw new Error('Informe o nome da peça na aba Básico.')
  }
  if (!formData.slug.trim()) {
    throw new Error('Informe o slug / link da página na aba Básico.')
  }
  if (!formData.description.trim()) {
    throw new Error('Informe a descrição da peça na aba Básico.')
  }
  if (!formData.categoryId) {
    throw new Error('Selecione uma categoria para a peça na aba Básico.')
  }

  const validImages = [...formData.images, ...queueUrls].filter(
    img =>
      Boolean(
        img &&
          typeof img === 'string' &&
          img.trim().length > 0 &&
          !img.includes('undefined') &&
          !img.includes('null'),
      ),
  )

  if (validImages.length === 0) {
    throw new Error('Adicione pelo menos uma foto da peça antes de salvar.')
  }

  const seenColorNames = new Set<string>()
  for (const c of colors) {
    const cleanColorName = c.name.trim()
    if (!cleanColorName) {
      throw new Error('Todas as cores adicionadas precisam ter um nome (ex: Preto, Verde Esmeralda).')
    }
    const lower = cleanColorName.toLowerCase()
    if (seenColorNames.has(lower)) {
      throw new Error(`A cor "${cleanColorName}" está duplicada. Mantenha apenas um bloco para cada cor.`)
    }
    seenColorNames.add(lower)

    const sizesForThisColor = formData.variants.filter(v => v.colorLocalId === c.localId)
    if (sizesForThisColor.length === 0) {
      throw new Error(
        `A cor "${cleanColorName}" não tem nenhum tamanho selecionado. Clique nos tamanhos disponíveis (ex: 44, 46, 48...) ou remova essa cor.`,
      )
    }
  }

  const colorById = new Map(colors.map(c => [c.localId, c]))
  const syncedVariants: VariantFormState[] = formData.variants
    .filter(v => v.colorLocalId && colorById.has(v.colorLocalId))
    .map(v => {
      const block = colorById.get(v.colorLocalId!)!
      return {
        ...v,
        color: block.name.trim(),
        colorHex: block.hex.trim() || '#141414',
      }
    })

  if (syncedVariants.length === 0) {
    throw new Error('É necessário adicionar pelo menos uma cor e selecionar seus tamanhos.')
  }

  return {
    ...formData,
    fabricDetails: serializeFabricAndFitMeta(formData.fabricDetails, fitMeta),
    images: validImages,
    variants: syncedVariants,
  }
}
