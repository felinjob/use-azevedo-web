'use client'

import { Plus, Trash2, Sparkles } from 'lucide-react'
import ImageUploader from '../ImageUploader'
import { BRAND_COLOR_PRESETS } from '@/lib/constants'
import type { ColorBlock, VariantFormState } from '@/lib/products/product-form-helpers'

interface ProductColorsPhotosTabProps {
  images: string[]
  onImagesChange: (images: string[]) => void
  onQueueStatusChange: (isPending: boolean, completed: number, total: number, urls: string[]) => void
  colors: ColorBlock[]
  variants: VariantFormState[]
  onAddColor: (preset?: { name: string; hex: string }) => void
  onRemoveColor: (localId: string) => void
  onUpdateColorInfo: (localId: string, field: 'name' | 'hex', value: string) => void
  onApplyPreset: (localId: string, presetName: string, presetHex: string) => void
}

export default function ProductColorsPhotosTab({
  images,
  onImagesChange,
  onQueueStatusChange,
  colors,
  variants,
  onAddColor,
  onRemoveColor,
  onUpdateColorInfo,
  onApplyPreset,
}: ProductColorsPhotosTabProps) {
  return (
    <div className="space-y-6">
      <section className="bg-[var(--color-surface)] p-5 sm:p-6 border border-[var(--color-hairline)] rounded-md space-y-5">
        <div className="flex items-center justify-between border-b border-[var(--color-hairline)] pb-3">
          <h2 className="text-xl font-serif font-semibold text-[var(--color-on-surface)]">
            Galeria de Fotos
          </h2>
          <span className="text-xs font-mono tabular-nums text-[var(--color-on-surface-muted)]">
            {images.length} foto(s)
          </span>
        </div>
        <ImageUploader
          images={images}
          onChange={onImagesChange}
          onQueueStatusChange={onQueueStatusChange}
        />
      </section>

      <section className="bg-[var(--color-surface)] p-5 sm:p-6 border border-[var(--color-hairline)] rounded-md space-y-5">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-[var(--color-hairline)] pb-4">
          <div>
            <h2 className="text-xl font-serif font-semibold text-[var(--color-on-surface)]">
              Cores da Peça
            </h2>
            <p className="text-xs text-[var(--color-on-surface-muted)] mt-0.5">
              Cadastre as cores disponíveis; a grade e o estoque ficam na aba Grade &amp; Estoque.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onAddColor()}
            className="min-h-[44px] flex items-center gap-2 bg-[var(--color-primary)] hover:bg-[var(--color-primary-hover)] text-[var(--color-on-primary)] px-4 py-2.5 text-xs font-semibold uppercase tracking-wider rounded-sm transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-focus-ring)]"
          >
            <Plus className="w-4 h-4" aria-hidden="true" /> Adicionar Nova Cor
          </button>
        </div>

        <div className="bg-[var(--color-surface-subtle)] p-3.5 rounded-sm border border-[var(--color-hairline)]">
          <span className="text-xs font-semibold uppercase tracking-wider text-[var(--color-on-surface)] flex items-center gap-1.5 mb-2.5">
            <Sparkles className="w-3.5 h-3.5 text-[var(--color-accent)]" aria-hidden="true" />
            Adicionar Cor Rápida (1 Clique):
          </span>
          <div className="flex flex-wrap gap-2">
            {BRAND_COLOR_PRESETS.map(preset => (
              <button
                key={preset.name}
                type="button"
                onClick={() => onAddColor(preset)}
                className="min-h-[34px] inline-flex items-center gap-1.5 px-3 py-1 bg-[var(--color-surface)] border border-[var(--color-hairline)] rounded-full text-xs font-medium text-[var(--color-on-surface)] hover:border-[var(--color-primary)] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-focus-ring)]"
              >
                <span
                  className="w-3.5 h-3.5 rounded-full border border-[var(--color-on-surface)]/25 shrink-0"
                  style={{ backgroundColor: preset.hex }}
                  aria-hidden="true"
                />
                {preset.name}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-4">
          {colors.map((colorBlock, idx) => {
            const count = variants.filter(v => v.colorLocalId === colorBlock.localId).length
            const safeHex = /^#[0-9A-Fa-f]{6}$/.test(colorBlock.hex) ? colorBlock.hex : '#141414'
            return (
              <div
                key={colorBlock.localId}
                className="border border-[var(--color-hairline)] rounded-md p-4 bg-[var(--color-surface-subtle)] space-y-4"
              >
                <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4">
                  <div className="flex flex-wrap items-center gap-4">
                    <label
                      className="relative w-11 h-11 rounded-full border-2 border-[var(--color-surface)] ring-1 ring-[var(--color-hairline)] flex items-center justify-center cursor-pointer overflow-hidden shrink-0 focus-within:ring-2 focus-within:ring-[var(--color-focus-ring)]"
                      style={{ backgroundColor: safeHex }}
                      title="Escolher cor personalizada"
                    >
                      <span className="sr-only">Selecionar cor personalizada #{idx + 1}</span>
                      <input
                        type="color"
                        value={safeHex}
                        onChange={e => onUpdateColorInfo(colorBlock.localId, 'hex', e.target.value)}
                        className="opacity-0 absolute inset-0 w-full h-full cursor-pointer"
                      />
                    </label>
                    <div>
                      <span className="text-[11px] font-semibold uppercase tracking-wider text-[var(--color-on-surface-muted)] block">
                        Cor #{idx + 1} • {count} tamanho(s)
                      </span>
                      <span className="text-sm font-semibold text-[var(--color-on-surface)]">
                        {colorBlock.name || 'Sem nome'}
                      </span>
                    </div>

                    <div>
                      <label className="block text-[11px] font-semibold text-[var(--color-on-surface-muted)] mb-1 uppercase tracking-wider">
                        Nome da Cor *
                      </label>
                      <input
                        type="text"
                        required
                        value={colorBlock.name}
                        onChange={e => onUpdateColorInfo(colorBlock.localId, 'name', e.target.value)}
                        placeholder="Ex: Verde Esmeralda"
                        className="min-h-[40px] text-base sm:text-sm bg-[var(--color-surface)] text-[var(--color-on-surface)] border border-[var(--color-hairline)] px-3 py-1.5 w-44 rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-focus-ring)]"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-semibold text-[var(--color-on-surface-muted)] mb-1 uppercase tracking-wider">
                        Código Hex
                      </label>
                      <input
                        type="text"
                        value={colorBlock.hex}
                        onChange={e => onUpdateColorInfo(colorBlock.localId, 'hex', e.target.value)}
                        className="min-h-[40px] text-xs font-mono uppercase bg-[var(--color-surface)] text-[var(--color-on-surface)] border border-[var(--color-hairline)] px-2.5 py-1.5 w-28 rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-focus-ring)]"
                      />
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => onRemoveColor(colorBlock.localId)}
                    className="min-h-[40px] text-[var(--color-error)] hover:bg-[var(--color-error)]/10 px-3 py-1.5 rounded-sm flex items-center gap-1.5 text-xs uppercase font-semibold tracking-wider transition-colors border border-[var(--color-error)]/40 bg-[var(--color-surface)] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-focus-ring)]"
                  >
                    <Trash2 className="w-4 h-4" aria-hidden="true" />
                    {colors.length > 1 ? 'Remover Cor' : 'Limpar Cor'}
                  </button>
                </div>

                <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-[var(--color-hairline)]">
                  <span className="text-[11px] uppercase font-semibold text-[var(--color-on-surface-muted)] mr-1">
                    Trocar para:
                  </span>
                  {BRAND_COLOR_PRESETS.map(preset => {
                    const isCurrent =
                      colorBlock.name.trim().toLowerCase() === preset.name.toLowerCase()
                    return (
                      <button
                        key={preset.name}
                        type="button"
                        onClick={() => onApplyPreset(colorBlock.localId, preset.name, preset.hex)}
                        aria-label={`Trocar cor #${idx + 1} para ${preset.name}`}
                        title={`${preset.name} (${preset.hex})`}
                        className={`w-7 h-7 rounded-full border transition-transform cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-focus-ring)] ${
                          isCurrent
                            ? 'ring-2 ring-[var(--color-primary)] scale-110 border-[var(--color-surface)]'
                            : 'border-[var(--color-on-surface)]/25 hover:scale-110'
                        }`}
                        style={{ backgroundColor: preset.hex }}
                      />
                    )
                  })}
                </div>
              </div>
            )
          })}
        </div>
      </section>
    </div>
  )
}
