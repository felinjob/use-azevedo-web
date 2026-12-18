'use client'

import { cn } from '@/lib/utils'

const MAX_VISIBLE_SWATCHES = 4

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

  const visibleColors = colors.slice(0, MAX_VISIBLE_SWATCHES)
  const remainingCount = Math.max(0, colors.length - MAX_VISIBLE_SWATCHES)

  return (
    <div className="relative z-10 mt-1 flex w-full min-w-0 flex-col gap-1">
      <div className="flex items-center gap-1" role="group" aria-label="Cores disponíveis">
        {visibleColors.map(([colorName, colorHex]) => {
          const isSelected = activeColor === colorName
          return (
            <button
              key={colorName}
              type="button"
              onClick={() => onSelectColor(colorName)}
              title={colorName}
              aria-label={`Cor ${colorName}`}
              aria-pressed={isSelected}
              className="group/swatch w-8 h-8 sm:w-7 sm:h-7 inline-flex items-center justify-center rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-focus-ring)] cursor-pointer"
            >
              <span
                aria-hidden="true"
                className={cn(
                  'w-4 h-4 rounded-full border transition-transform motion-reduce:transition-none motion-reduce:transform-none',
                  isSelected
                    ? 'ring-1 ring-offset-1 ring-offset-[var(--color-surface)] ring-[var(--color-primary)] border-[var(--color-surface)] scale-110'
                    : 'border-[var(--color-hairline)] group-hover/swatch:scale-110'
                )}
                style={{ backgroundColor: colorHex }}
              />
            </button>
          )
        })}
        {remainingCount > 0 && (
          <span
            className="text-xs font-mono text-[var(--color-on-surface-muted)] pl-0.5 tabular-nums"
            aria-label={`Mais ${remainingCount} ${remainingCount === 1 ? 'cor disponível' : 'cores disponíveis'}`}
          >
            +{remainingCount}
          </span>
        )}
      </div>
      {activeColor && (
        <p className="text-xs text-[var(--color-on-surface-muted)] truncate">
          {activeColor}
        </p>
      )}
    </div>
  )
}
