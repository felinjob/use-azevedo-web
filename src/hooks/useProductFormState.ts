'use client'

import { useState, useEffect, useMemo, useCallback, useRef } from 'react'
import { useRouter } from 'next/navigation'
import { createProduct, updateProduct } from '@/app/actions/manage-products'
import { ProductFitMeta } from '@/lib/fit-meta'
import {
  ColorBlock,
  ProductCategory,
  ProductFormState,
  VariantFormState,
  buildSku,
  createInitialProductState,
  generateLocalId,
  slugifyProductName,
  suggestCategoryId,
  validateAndBuildProductPayload,
} from '@/lib/products/product-form-helpers'

export type ProductFormTab = 'basico' | 'cores-fotos' | 'grade-estoque'

interface UseProductFormStateParams {
  categories: ProductCategory[]
  initialData?: ProductFormState
}

function serializeSnapshot(
  formData: ProductFormState,
  fitMeta: ProductFitMeta,
  colors: ColorBlock[],
): string {
  return JSON.stringify({ formData, fitMeta, colors })
}

export function useProductFormState({
  categories,
  initialData,
}: UseProductFormStateParams) {
  const router = useRouter()
  const isEditing = Boolean(initialData)

  const [initialState] = useState(() =>
    createInitialProductState(categories, initialData),
  )

  const [activeTab, setActiveTab] = useState<ProductFormTab>('basico')
  const [formData, setFormData] = useState<ProductFormState>(initialState.formData)
  const [fitMeta, setFitMeta] = useState<ProductFitMeta>(initialState.fitMeta)
  const [colors, setColors] = useState<ColorBlock[]>(initialState.colors)

  const [isSaving, setIsSaving] = useState(false)
  const [error, setError] = useState('')
  const [toastMessage, setToastMessage] = useState('')
  const [queueStatus, setQueueStatus] = useState({
    isPending: false,
    completed: 0,
    total: 0,
    urls: [] as string[],
  })

  const [savedSnapshot, setSavedSnapshot] = useState(() =>
    serializeSnapshot(initialState.formData, initialState.fitMeta, initialState.colors),
  )

  const currentSnapshot = useMemo(
    () => serializeSnapshot(formData, fitMeta, colors),
    [formData, fitMeta, colors],
  )
  const isDirty = currentSnapshot !== savedSnapshot

  const redirectTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => {
    return () => {
      if (redirectTimerRef.current) clearTimeout(redirectTimerRef.current)
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current)
    }
  }, [])

  useEffect(() => {
    if (!isDirty || isSaving) return
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      e.preventDefault()
      e.returnValue = ''
    }
    window.addEventListener('beforeunload', handleBeforeUnload)
    return () => window.removeEventListener('beforeunload', handleBeforeUnload)
  }, [isDirty, isSaving])

  const showToast = useCallback((message: string) => {
    setToastMessage(message)
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current)
    toastTimerRef.current = setTimeout(() => {
      setToastMessage('')
    }, 5000)
  }, [])

  const handleNameChange = useCallback(
    (name: string) => {
      if (!isEditing) {
        const slug = slugifyProductName(name)
        setFormData(prev => ({
          ...prev,
          name,
          slug,
          categoryId: suggestCategoryId(name, prev.categoryId, categories),
        }))
      } else {
        setFormData(prev => ({ ...prev, name }))
      }
    },
    [isEditing, categories],
  )

  const addColor = useCallback(
    (preset?: { name: string; hex: string }) => {
      const newLocalId = generateLocalId()
      let chosenName = preset?.name || 'Nova Cor'
      const chosenHex = preset?.hex || '#0B3B24'

      const existingNames = new Set(colors.map(c => c.name.trim().toLowerCase()))
      if (existingNames.has(chosenName.toLowerCase())) {
        let counter = 2
        while (existingNames.has(`${chosenName.toLowerCase()} ${counter}`)) {
          counter += 1
        }
        chosenName = `${chosenName} ${counter}`
      }

      setColors(prev => [...prev, { localId: newLocalId, name: chosenName, hex: chosenHex }])
    },
    [colors],
  )

  const removeColor = useCallback(
    (localId: string) => {
      const colorToRemove = colors.find(c => c.localId === localId)
      if (!colorToRemove) return

      const variantsOfColor = formData.variants.filter(v => v.colorLocalId === localId)
      if (variantsOfColor.length > 0) {
        const confirmed = window.confirm(
          `Remover a cor "${colorToRemove.name || 'Sem nome'}" e seus ${variantsOfColor.length} tamanho(s) vinculados?`,
        )
        if (!confirmed) return
      }

      if (colors.length <= 1) {
        const freshId = generateLocalId()
        setColors([{ localId: freshId, name: 'Preto', hex: '#141414' }])
        setFormData(prev => ({ ...prev, variants: [] }))
        return
      }

      setFormData(prev => ({
        ...prev,
        variants: prev.variants.filter(v => v.colorLocalId !== localId),
      }))
      setColors(prev => prev.filter(c => c.localId !== localId))
    },
    [colors, formData.variants],
  )

  const updateColorInfo = useCallback(
    (localId: string, field: 'name' | 'hex', value: string) => {
      setColors(prev =>
        prev.map(c => (c.localId === localId ? { ...c, [field]: value } : c)),
      )
      setFormData(prev => ({
        ...prev,
        variants: prev.variants.map(v => {
          if (v.colorLocalId === localId) {
            return field === 'name' ? { ...v, color: value } : { ...v, colorHex: value }
          }
          return v
        }),
      }))
    },
    [],
  )

  const applyPresetToColorBlock = useCallback(
    (localId: string, presetName: string, presetHex: string) => {
      setColors(prev =>
        prev.map(c =>
          c.localId === localId ? { ...c, name: presetName, hex: presetHex } : c,
        ),
      )
      setFormData(prev => ({
        ...prev,
        variants: prev.variants.map(v =>
          v.colorLocalId === localId
            ? { ...v, color: presetName, colorHex: presetHex }
            : v,
        ),
      }))
    },
    [],
  )

  const toggleSizeForColor = useCallback(
    (colorBlock: ColorBlock, size: string) => {
      setFormData(prev => {
        const existingIndex = prev.variants.findIndex(
          v => v.colorLocalId === colorBlock.localId && v.size === size,
        )
        if (existingIndex >= 0) {
          return {
            ...prev,
            variants: prev.variants.filter((_, idx) => idx !== existingIndex),
          }
        }
        const defaultStock = prev.availability === 'READY_TO_SHIP' ? 2 : 10
        return {
          ...prev,
          variants: [
            ...prev.variants,
            {
              colorLocalId: colorBlock.localId,
              size,
              color: colorBlock.name,
              colorHex: colorBlock.hex,
              sku: buildSku(prev.slug, colorBlock.name, size),
              stockQuantity: defaultStock,
              bustCm: null,
              waistCm: null,
              hipCm: null,
              lengthCm: null,
            },
          ],
        }
      })
    },
    [],
  )

  const selectSizeGroupForColor = useCallback(
    (colorBlock: ColorBlock, sizeList: string[]) => {
      setFormData(prev => {
        const existingSizes = new Set(
          prev.variants
            .filter(v => v.colorLocalId === colorBlock.localId)
            .map(v => v.size),
        )
        const defaultStock = prev.availability === 'READY_TO_SHIP' ? 2 : 10
        const additions: VariantFormState[] = sizeList
          .filter(size => !existingSizes.has(size))
          .map(size => ({
            colorLocalId: colorBlock.localId,
            size,
            color: colorBlock.name,
            colorHex: colorBlock.hex,
            sku: buildSku(prev.slug, colorBlock.name, size),
            stockQuantity: defaultStock,
            bustCm: null,
            waistCm: null,
            hipCm: null,
            lengthCm: null,
          }))
        return { ...prev, variants: [...prev.variants, ...additions] }
      })
    },
    [],
  )

  const setBatchStockForColor = useCallback((localId: string, stock: number) => {
    const cleanStock = Math.max(0, stock)
    setFormData(prev => ({
      ...prev,
      variants: prev.variants.map(v =>
        v.colorLocalId === localId ? { ...v, stockQuantity: cleanStock } : v,
      ),
    }))
  }, [])

  const handleVariantChange = useCallback(
    (
      colorLocalId: string,
      size: string,
      field: keyof VariantFormState,
      value: string | number | null,
    ) => {
      setFormData(prev => ({
        ...prev,
        variants: prev.variants.map(v =>
          v.colorLocalId === colorLocalId && v.size === size
            ? { ...v, [field]: value }
            : v,
        ),
      }))
    },
    [],
  )

  const handleSubmit = useCallback(
    async (e?: React.FormEvent) => {
      if (e) e.preventDefault()
      if (queueStatus.isPending || isSaving) return
      setIsSaving(true)
      setError('')

      try {
        const payload = validateAndBuildProductPayload({
          formData,
          fitMeta,
          colors,
          queueUrls: queueStatus.urls,
        })

        const res = isEditing
          ? await updateProduct(payload.id!, payload)
          : await createProduct(payload)

        if (!res.success) {
          throw new Error(res.error)
        }

        const syncedFormData: ProductFormState = {
          ...formData,
          images: payload.images,
          variants: payload.variants,
        }
        setFormData(syncedFormData)
        setSavedSnapshot(serializeSnapshot(syncedFormData, fitMeta, colors))
        setIsSaving(false)

        showToast(
          isEditing
            ? 'Alterações da peça salvas com sucesso.'
            : 'Peça publicada na loja com sucesso.',
        )
        router.refresh()

        if (!isEditing) {
          redirectTimerRef.current = setTimeout(() => {
            router.push('/admin/produtos')
          }, 500)
        }
      } catch (err: unknown) {
        setError(err instanceof Error ? err.message : 'Erro ao salvar o produto.')
        setIsSaving(false)
        window.scrollTo({ top: 0, behavior: 'smooth' })
      }
    },
    [colors, fitMeta, formData, isEditing, isSaving, queueStatus.isPending, queueStatus.urls, router, showToast],
  )

  return {
    isEditing,
    activeTab,
    setActiveTab,
    formData,
    setFormData,
    fitMeta,
    setFitMeta,
    colors,
    isSaving,
    error,
    toastMessage,
    setToastMessage,
    isDirty,
    queueStatus,
    setQueueStatus,
    handleNameChange,
    addColor,
    removeColor,
    updateColorInfo,
    applyPresetToColorBlock,
    toggleSizeForColor,
    selectSizeGroupForColor,
    setBatchStockForColor,
    handleVariantChange,
    handleSubmit,
  }
}
