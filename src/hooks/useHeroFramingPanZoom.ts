import { useRef, useState } from 'react'
import { DEFAULT_HERO_FRAMING, HeroFramingConfig } from '@/lib/hero-framing'

const PAN_STEP = 5
const ZOOM_STEP = 5
const MIN_ZOOM = 70
const MAX_ZOOM = 180

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value))
}

interface UseHeroFramingPanZoomOptions {
  initialFraming: HeroFramingConfig
}

/**
 * Manages Hero banner framing state, drag-to-pan pointer gestures,
 * and WCAG 2.5.7 equivalent directional/keyboard pan & zoom controls.
 */
export function useHeroFramingPanZoom({ initialFraming }: UseHeroFramingPanZoomOptions) {
  const [framing, setFraming] = useState<HeroFramingConfig>(initialFraming)
  const [previewDevice, setPreviewDevice] = useState<'desktop' | 'mobile'>('desktop')
  const [isDragging, setIsDragging] = useState(false)

  const dragStartRef = useRef<{
    clientX: number
    clientY: number
    startX: number
    startY: number
  } | null>(null)
  const previewContainerRef = useRef<HTMLDivElement>(null)

  const panBy = (dx: number, dy: number) => {
    setFraming((prev) => ({
      ...prev,
      x: clamp(Math.round(prev.x + dx), 0, 100),
      y: clamp(Math.round(prev.y + dy), 0, 100),
    }))
  }

  const zoomBy = (delta: number) => {
    setFraming((prev) => ({
      ...prev,
      zoom: clamp(Math.round(prev.zoom + delta), MIN_ZOOM, MAX_ZOOM),
    }))
  }

  const setX = (x: number) => setFraming((prev) => ({ ...prev, x: clamp(x, 0, 100) }))
  const setY = (y: number) => setFraming((prev) => ({ ...prev, y: clamp(y, 0, 100) }))
  const setZoom = (zoom: number) =>
    setFraming((prev) => ({ ...prev, zoom: clamp(zoom, MIN_ZOOM, MAX_ZOOM) }))
  const setFit = (fit: 'cover' | 'contain') =>
    setFraming((prev) => ({
      ...prev,
      fit,
      zoom: fit === 'contain' ? 100 : prev.zoom,
    }))
  const setOverlay = (overlay: number) =>
    setFraming((prev) => ({ ...prev, overlay: clamp(overlay, 0, 65) }))
  const setShowButton = (showButton: boolean) =>
    setFraming((prev) => ({ ...prev, showButton }))

  const centerFraming = () => {
    setFraming((prev) => ({ ...prev, x: 50, y: 50 }))
  }

  const resetFraming = (hasText: boolean, isCleanArtMode: boolean) => {
    setFraming({
      ...DEFAULT_HERO_FRAMING,
      overlay: hasText ? 35 : 0,
      showButton: !isCleanArtMode,
    })
  }

  const handlePointerDown = (
    e: React.PointerEvent<HTMLDivElement>,
    enabled: boolean
  ) => {
    if (!enabled) return
    e.currentTarget.setPointerCapture(e.pointerId)
    setIsDragging(true)
    dragStartRef.current = {
      clientX: e.clientX,
      clientY: e.clientY,
      startX: framing.x,
      startY: framing.y,
    }
  }

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDragging || !dragStartRef.current || !previewContainerRef.current) return
    const rect = previewContainerRef.current.getBoundingClientRect()
    if (rect.width === 0 || rect.height === 0) return

    const deltaXPercent = ((e.clientX - dragStartRef.current.clientX) / rect.width) * 100
    const deltaYPercent = ((e.clientY - dragStartRef.current.clientY) / rect.height) * 100

    setFraming((prev) => ({
      ...prev,
      x: clamp(Math.round(dragStartRef.current!.startX - deltaXPercent), 0, 100),
      y: clamp(Math.round(dragStartRef.current!.startY - deltaYPercent), 0, 100),
    }))
  }

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDragging) return
    e.currentTarget.releasePointerCapture(e.pointerId)
    setIsDragging(false)
    dragStartRef.current = null
  }

  const handlePreviewKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    const step = e.shiftKey ? 1 : PAN_STEP
    switch (e.key) {
      case 'ArrowLeft':
        e.preventDefault()
        panBy(-step, 0)
        break
      case 'ArrowRight':
        e.preventDefault()
        panBy(step, 0)
        break
      case 'ArrowUp':
        e.preventDefault()
        panBy(0, -step)
        break
      case 'ArrowDown':
        e.preventDefault()
        panBy(0, step)
        break
      case '+':
      case '=':
        e.preventDefault()
        zoomBy(ZOOM_STEP)
        break
      case '-':
        e.preventDefault()
        zoomBy(-ZOOM_STEP)
        break
    }
  }

  return {
    framing,
    setFraming,
    previewDevice,
    setPreviewDevice,
    isDragging,
    previewContainerRef,
    showAmbientBackdrop: framing.fit === 'contain' || framing.zoom < 100,
    panBy,
    zoomBy,
    setX,
    setY,
    setZoom,
    setFit,
    setOverlay,
    setShowButton,
    centerFraming,
    resetFraming,
    handlePointerDown,
    handlePointerMove,
    handlePointerUp,
    handlePreviewKeyDown,
  }
}
