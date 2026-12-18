'use client'

import { AlertCircle } from 'lucide-react'
import { useProductFormState } from '@/hooks/useProductFormState'
import type {
  ProductCategory,
  ProductFormState,
  VariantFormState,
} from '@/lib/products/product-form-helpers'
import ProductFormTabs from './product-form/ProductFormTabs'
import ProductBasicTab from './product-form/ProductBasicTab'
import ProductColorsPhotosTab from './product-form/ProductColorsPhotosTab'
import ProductVariantsTab from './product-form/ProductVariantsTab'
import ProductFormActionBar from './product-form/ProductFormActionBar'

export type { ProductFormState, VariantFormState }

interface ProductFormProps {
  categories: ProductCategory[]
  initialData?: ProductFormState
}

export default function ProductForm({ categories, initialData }: ProductFormProps) {
  const {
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
  } = useProductFormState({ categories, initialData })

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-6 pb-32 scroll-mb-28">
      {error && (
        <div
          role="alert"
          className="bg-[var(--color-error)] text-[var(--color-on-error)] p-4 rounded-md flex items-start gap-3"
        >
          <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" aria-hidden="true" />
          <div className="text-sm font-medium">{error}</div>
        </div>
      )}

      <ProductFormTabs
        activeTab={activeTab}
        onTabChange={setActiveTab}
        photosCount={formData.images.length}
        colorsCount={colors.length}
        variantsCount={formData.variants.length}
      />

      <div
        role="tabpanel"
        id="product-tabpanel-basico"
        aria-labelledby="product-tab-basico"
        hidden={activeTab !== 'basico'}
      >
        {activeTab === 'basico' && (
          <ProductBasicTab
            categories={categories}
            formData={formData}
            setFormData={setFormData}
            fitMeta={fitMeta}
            setFitMeta={setFitMeta}
            onNameChange={handleNameChange}
          />
        )}
      </div>

      <div
        role="tabpanel"
        id="product-tabpanel-cores-fotos"
        aria-labelledby="product-tab-cores-fotos"
        hidden={activeTab !== 'cores-fotos'}
      >
        {activeTab === 'cores-fotos' && (
          <ProductColorsPhotosTab
            images={formData.images}
            onImagesChange={images => setFormData(prev => ({ ...prev, images }))}
            onQueueStatusChange={(isPending, completed, total, urls) =>
              setQueueStatus({ isPending, completed, total, urls })
            }
            colors={colors}
            variants={formData.variants}
            onAddColor={addColor}
            onRemoveColor={removeColor}
            onUpdateColorInfo={updateColorInfo}
            onApplyPreset={applyPresetToColorBlock}
          />
        )}
      </div>

      <div
        role="tabpanel"
        id="product-tabpanel-grade-estoque"
        aria-labelledby="product-tab-grade-estoque"
        hidden={activeTab !== 'grade-estoque'}
      >
        {activeTab === 'grade-estoque' && (
          <ProductVariantsTab
            colors={colors}
            variants={formData.variants}
            onToggleSize={toggleSizeForColor}
            onSelectSizeGroup={selectSizeGroupForColor}
            onSetBatchStock={setBatchStockForColor}
            onVariantChange={handleVariantChange}
          />
        )}
      </div>

      <ProductFormActionBar
        colorsCount={colors.length}
        variantsCount={formData.variants.length}
        isEditing={isEditing}
        isSaving={isSaving}
        isQueuePending={queueStatus.isPending}
        isDirty={isDirty}
        toastMessage={toastMessage}
      />
    </form>
  )
}
