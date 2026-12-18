'use client'

import { cn } from '@/lib/utils'

interface ProductCardColorSwatchesProps {
  colors: Array<[string, string]>
  activeColor: string
  onSelectColor: (colorName: string) => void
}

export default function ProductCardColorSwatches({
  colors,
  activeColor,
  onSelectColor,
}: ProductCardColorSwatchesProps) {
  if (colors.length === 0) return null

  return (
    <div className="flex flex-wrap items-center gap-0.5 mt-2 -ml-1">
      {colors.map(([colorName, colorHex]) => {
        const isSelected = activeColor === colorName
        return (
          <button
            key={colorName}
            type="button"
            onClick={(e) => {
              e.preventDefault()
              e.stopPropagation()
              onSelectColor(colorName)
            }}
            title={colorName}
            aria-label={`Cor ${colorName}`}
            aria-pressed={isSelected}
            className="group/swatch w-6 h-6 inline-flex items-center justify-center rounded-full focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[var(--color-focus-ring)] cursor-pointer"
          >
            <span
              aria-hidden="true"
              className={cn(
                'w-4 h-4 rounded-full border transition-transform',
                isSelected
                  ? 'ring-1 ring-offset-1 ring-[var(--color-primary)] border-white scale-110'
                  : 'border-black/25 group-hover/swatch:scale-110'
              )}
              style={{ backgroundColor: colorHex }}
            />
          </button>
        )
      })}
      {colors.length > 1 && (
        <span className="text-[10px] text-[var(--color-on-surface-muted)] ml-1">{activeColor}</span>
      )}
    </div>
  )
}
