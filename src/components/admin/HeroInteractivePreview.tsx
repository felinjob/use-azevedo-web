'use client'

import Image from 'next/image'
import {
  ArrowDown, ArrowLeft, ArrowRight, ArrowUp, Crosshair,
  Monitor, Move, RotateCcw, Smartphone, Trash2, ZoomIn, ZoomOut,
} from 'lucide-react'
import { HeroFramingConfig } from '@/lib/hero-framing'

interface HeroInteractivePreviewProps {
  cleanImageUrl: string; title: string; subtitle: string; isCleanArtMode: boolean
  framing: HeroFramingConfig; previewDevice: 'desktop' | 'mobile'
  onPreviewDeviceChange: (device: 'desktop' | 'mobile') => void
  isDragging: boolean; showAmbientBackdrop: boolean
  previewContainerRef: React.RefObject<HTMLDivElement | null>
  onPointerDown: (e: React.PointerEvent<HTMLDivElement>) => void
  onPointerMove: (e: React.PointerEvent<HTMLDivElement>) => void
  onPointerUp: (e: React.PointerEvent<HTMLDivElement>) => void
  onKeyDown: (e: React.KeyboardEvent<HTMLDivElement>) => void
  onPanBy: (dx: number, dy: number) => void; onZoomBy: (delta: number) => void
  onSetZoom: (zoom: number) => void; onSetX: (x: number) => void; onSetY: (y: number) => void
  onSetFit: (fit: 'cover' | 'contain') => void; onCenter: () => void; onReset: () => void
  onReplaceImage: () => void; onRemoveImage: () => void
}

const FOCUS = 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring'
const PAN_BTN = `min-w-8 min-h-8 inline-flex items-center justify-center rounded-sm border border-hairline bg-surface text-on-surface hover:bg-surface-subtle transition-colors cursor-pointer ${FOCUS}`
const PAN_DIRS = [
  { dx: -5, dy: 0, label: 'Mover enquadramento para esquerda', Icon: ArrowLeft },
  { dx: 0, dy: -5, label: 'Mover enquadramento para cima', Icon: ArrowUp },
  { dx: 0, dy: 5, label: 'Mover enquadramento para baixo', Icon: ArrowDown },
  { dx: 5, dy: 0, label: 'Mover enquadramento para direita', Icon: ArrowRight },
] as const

/** Interactive Hero banner framing preview with drag-to-pan and WCAG 2.5.7 directional/keyboard controls. */
export default function HeroInteractivePreview({
  cleanImageUrl, title, subtitle, isCleanArtMode, framing, previewDevice,
  onPreviewDeviceChange, isDragging, showAmbientBackdrop, previewContainerRef,
  onPointerDown, onPointerMove, onPointerUp, onKeyDown, onPanBy, onZoomBy,
  onSetZoom, onSetX, onSetY, onSetFit, onCenter, onReset, onReplaceImage, onRemoveImage,
}: HeroInteractivePreviewProps) {
  const fitBtn = (active: boolean) =>
    `px-2.5 py-1.5 min-h-8 text-[11px] font-semibold rounded-sm border transition-colors cursor-pointer ${FOCUS} ${
      active ? 'bg-primary text-on-primary border-primary' : 'bg-surface text-on-surface border-hairline hover:bg-surface-subtle'
    }`

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-end gap-1 bg-surface-subtle p-1 rounded-sm border border-hairline w-fit ml-auto">
        {(['desktop', 'mobile'] as const).map((dev) => (
          <button
            key={dev}
            type="button"
            onClick={() => onPreviewDeviceChange(dev)}
            className={`flex items-center gap-1 px-2.5 py-1 min-h-7 text-[11px] font-semibold rounded-sm transition-colors cursor-pointer ${FOCUS} ${
              previewDevice === dev ? 'bg-surface text-on-surface border border-hairline' : 'text-on-surface-muted hover:text-on-surface'
            }`}
          >
            {dev === 'desktop' ? <Monitor className="w-3.5 h-3.5" /> : <Smartphone className="w-3.5 h-3.5" />}
            {dev === 'desktop' ? 'Preview Computador' : 'Preview Celular'}
          </button>
        ))}
      </div>

      <div className="border border-hairline rounded-md overflow-hidden bg-[var(--color-primary-deep)]">
        <div
          ref={previewContainerRef}
          tabIndex={0}
          role="region"
          aria-label="Preview interativo do banner. Use as setas do teclado ou os botões direcionais para ajustar o enquadramento."
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
          onKeyDown={onKeyDown}
          className={`relative mx-auto overflow-hidden select-none ${FOCUS} ${
            previewDevice === 'desktop' ? 'w-full aspect-[16/7]' : 'w-[280px] sm:w-[320px] aspect-[4/5]'
          } ${isDragging ? 'cursor-grabbing' : 'cursor-grab'}`}
        >
          {showAmbientBackdrop && (
            <Image src={cleanImageUrl} alt="" fill className="object-cover scale-110 blur-xl opacity-50 pointer-events-none" sizes="600px" />
          )}
          <div
            className="absolute inset-0 w-full h-full transition-transform duration-75 ease-out pointer-events-none"
            style={{ transform: `scale(${framing.zoom / 100})`, transformOrigin: `${framing.x}% ${framing.y}%` }}
          >
            <Image
              src={cleanImageUrl}
              alt={title || 'Preview da Capa'}
              fill
              className={framing.fit === 'contain' ? 'object-contain' : 'object-cover'}
              style={{ objectPosition: `${framing.x}% ${framing.y}%` }}
              sizes="800px"
            />
          </div>
          {!isCleanArtMode && framing.overlay > 0 && (
            <div className="absolute inset-0 bg-[var(--color-primary-deep)] pointer-events-none transition-opacity" style={{ opacity: framing.overlay / 100 }} />
          )}
          {!isCleanArtMode && (title.trim() || subtitle.trim() || framing.showButton) && (
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[var(--color-primary-deep)]/95 via-[var(--color-primary-deep)]/70 to-transparent pt-12 pb-4 px-4 sm:pb-5 sm:px-6 pointer-events-none">
              <div className="text-left max-w-md">
                {title.trim() && <h4 className="font-serif text-lg sm:text-2xl font-semibold text-on-primary mb-1.5 leading-tight">{title}</h4>}
                {subtitle.trim() && <p className="text-xs sm:text-sm text-on-primary mb-3 leading-snug line-clamp-2">{subtitle}</p>}
                {framing.showButton && (
                  <span className="inline-block rounded-sm bg-surface text-primary px-3.5 py-2 uppercase tracking-[0.14em] text-[10px] font-semibold">
                    Explorar Coleção
                  </span>
                )}
              </div>
            </div>
          )}
          <div className="absolute top-2.5 left-2.5 bg-[var(--color-primary-deep)]/90 text-[var(--color-accent-on-dark)] text-[10px] px-2.5 py-1 rounded-sm flex items-center gap-1.5 pointer-events-none font-mono tabular-nums">
            <Move className="w-3 h-3" />
            <span>({framing.x}%, {framing.y}%)</span>
          </div>
          <div className="absolute top-2.5 right-2.5 flex items-center gap-1.5 z-10">
            <button type="button" onClick={(e) => { e.stopPropagation(); onReplaceImage() }} className={`bg-surface/95 hover:bg-surface text-on-surface text-[10px] font-bold uppercase tracking-wider px-2.5 min-h-8 rounded-sm border border-hairline cursor-pointer ${FOCUS}`}>
              Trocar Foto
            </button>
            <button type="button" onClick={(e) => { e.stopPropagation(); onRemoveImage() }} aria-label="Remover imagem" className={`bg-error hover:opacity-90 text-on-error min-w-8 min-h-8 inline-flex items-center justify-center rounded-sm cursor-pointer ${FOCUS}`}>
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        <div className="bg-surface-subtle p-4 border-t border-hairline space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[11px] font-bold uppercase tracking-wider text-on-surface">Encaixe:</span>
              <button type="button" onClick={() => onSetFit('cover')} className={fitBtn(framing.fit === 'cover')}>Preencher Tudo</button>
              <button type="button" onClick={() => onSetFit('contain')} className={fitBtn(framing.fit === 'contain')}>Arte Inteira</button>
            </div>
            <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Controles direcionais de enquadramento">
              {PAN_DIRS.map(({ dx, dy, label, Icon }) => (
                <button key={label} type="button" onClick={() => onPanBy(dx, dy)} aria-label={label} className={PAN_BTN}>
                  <Icon className="w-3.5 h-3.5" />
                </button>
              ))}
              <button type="button" onClick={onCenter} className={`min-h-8 px-2.5 text-[11px] font-semibold rounded-sm border border-hairline bg-surface text-on-surface hover:bg-surface-subtle inline-flex items-center gap-1 cursor-pointer ${FOCUS}`}>
                <Crosshair className="w-3 h-3" /> Centralizar
              </button>
              <button type="button" onClick={onReset} className={`min-h-8 px-2.5 text-[11px] font-semibold rounded-sm border border-hairline bg-surface text-on-surface-muted hover:text-on-surface hover:bg-surface-subtle inline-flex items-center gap-1 cursor-pointer ${FOCUS}`}>
                <RotateCcw className="w-3 h-3" /> Resetar
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="bg-surface p-2.5 rounded-sm border border-hairline">
              <div className="flex items-center justify-between text-[11px] font-bold text-on-surface mb-1.5">
                <span className="flex items-center gap-1">
                  {framing.zoom < 100 ? <ZoomOut className="w-3.5 h-3.5" /> : <ZoomIn className="w-3.5 h-3.5" />} Zoom
                </span>
                <span className="font-mono text-primary">{framing.zoom}%</span>
              </div>
              <div className="flex items-center gap-2">
                <button type="button" onClick={() => onZoomBy(-5)} aria-label="Diminuir zoom" className="min-w-7 min-h-7 bg-surface-subtle hover:bg-hairline rounded-sm text-xs font-bold flex items-center justify-center cursor-pointer">-</button>
                <input type="range" aria-label="Zoom da imagem" min={70} max={180} step={2} value={framing.zoom} onChange={(e) => onSetZoom(Number(e.target.value))} className="flex-1 accent-primary cursor-pointer" />
                <button type="button" onClick={() => onZoomBy(5)} aria-label="Aumentar zoom" className="min-w-7 min-h-7 bg-surface-subtle hover:bg-hairline rounded-sm text-xs font-bold flex items-center justify-center cursor-pointer">+</button>
              </div>
            </div>
            <div className="bg-surface p-2.5 rounded-sm border border-hairline">
              <div className="flex items-center justify-between text-[11px] font-bold text-on-surface mb-1.5">
                <span>Posição Vertical</span>
                <span className="font-mono text-primary">{framing.y}%</span>
              </div>
              <input type="range" aria-label="Posição vertical" min={0} max={100} value={framing.y} onChange={(e) => onSetY(Number(e.target.value))} className="w-full accent-primary cursor-pointer" />
            </div>
            <div className="bg-surface p-2.5 rounded-sm border border-hairline">
              <div className="flex items-center justify-between text-[11px] font-bold text-on-surface mb-1.5">
                <span>Posição Horizontal</span>
                <span className="font-mono text-primary">{framing.x}%</span>
              </div>
              <input type="range" aria-label="Posição horizontal" min={0} max={100} value={framing.x} onChange={(e) => onSetX(Number(e.target.value))} className="w-full accent-primary cursor-pointer" />
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
