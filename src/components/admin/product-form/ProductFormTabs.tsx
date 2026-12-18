'use client'

import { FileText, Palette, Layers } from 'lucide-react'
import type { ProductFormTab } from '@/hooks/useProductFormState'

interface ProductFormTabsProps {
  activeTab: ProductFormTab
  onTabChange: (tab: ProductFormTab) => void
  photosCount: number
  colorsCount: number
  variantsCount: number
}

const TAB_ORDER: ProductFormTab[] = ['basico', 'cores-fotos', 'grade-estoque']

export default function ProductFormTabs({
  activeTab,
  onTabChange,
  photosCount,
  colorsCount,
  variantsCount,
}: ProductFormTabsProps) {
  const tabs: Array<{
    id: ProductFormTab
    label: string
    badge?: string
    icon: typeof FileText
  }> = [
    { id: 'basico', label: 'Básico', icon: FileText },
    {
      id: 'cores-fotos',
      label: 'Cores & Fotos',
      badge: `${colorsCount} / ${photosCount}`,
      icon: Palette,
    },
    {
      id: 'grade-estoque',
      label: 'Grade & Estoque',
      badge: String(variantsCount),
      icon: Layers,
    },
  ]

  const handleKeyDown = (e: React.KeyboardEvent, currentIndex: number) => {
    let nextIndex: number | null = null
    if (e.key === 'ArrowRight') nextIndex = (currentIndex + 1) % TAB_ORDER.length
    else if (e.key === 'ArrowLeft') nextIndex = (currentIndex - 1 + TAB_ORDER.length) % TAB_ORDER.length
    else if (e.key === 'Home') nextIndex = 0
    else if (e.key === 'End') nextIndex = TAB_ORDER.length - 1

    if (nextIndex !== null) {
      e.preventDefault()
      const nextTab = TAB_ORDER[nextIndex]
      onTabChange(nextTab)
      document.getElementById(`product-tab-${nextTab}`)?.focus()
    }
  }

  return (
    <div
      role="tablist"
      aria-label="Seções do cadastro da peça"
      className="flex flex-wrap gap-2 p-1.5 bg-[var(--color-surface-subtle)] border border-[var(--color-hairline)] rounded-md"
    >
      {tabs.map((tab, index) => {
        const isSelected = activeTab === tab.id
        const Icon = tab.icon
        return (
          <button
            key={tab.id}
            id={`product-tab-${tab.id}`}
            type="button"
            role="tab"
            aria-selected={isSelected}
            aria-controls={`product-tabpanel-${tab.id}`}
            tabIndex={isSelected ? 0 : -1}
            onClick={() => onTabChange(tab.id)}
            onKeyDown={e => handleKeyDown(e, index)}
            className={`flex-1 min-w-[140px] min-h-[44px] px-4 py-2.5 rounded-sm text-sm font-medium transition-colors flex items-center justify-center gap-2 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-focus-ring)] ${
              isSelected
                ? 'bg-[var(--color-primary)] text-[var(--color-on-primary)]'
                : 'bg-transparent text-[var(--color-on-surface)] hover:bg-[var(--color-surface)]'
            }`}
          >
            <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{tab.label}</span>
            {tab.badge !== undefined && (
              <span
                className={`font-mono text-xs px-2 py-0.5 rounded-full tabular-nums ${
                  isSelected
                    ? 'bg-[var(--color-on-primary)]/15 text-[var(--color-on-primary)]'
                    : 'bg-[var(--color-surface)] text-[var(--color-on-surface-muted)] border border-[var(--color-hairline)]'
                }`}
              >
                {tab.badge}
              </span>
            )}
          </button>
        )
      })}
    </div>
  )
}
