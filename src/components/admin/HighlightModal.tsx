'use client'

import { useEffect, useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import Image from 'next/image'
import { HighlightType } from '@prisma/client'
import { CheckCircle2, Loader2, Trash2, UploadCloud, X } from 'lucide-react'
import { createHighlight, HighlightFormData, updateHighlight } from '@/app/actions/manage-highlights'
import { compressImage } from '@/lib/compress-image'
import { buildHeroImageUrl, parseHeroImage } from '@/lib/hero-framing'
import { useHeroFramingPanZoom } from '@/hooks/useHeroFramingPanZoom'
import HeroInteractivePreview from './HeroInteractivePreview'
import HighlightMetadataFields from './HighlightMetadataFields'

interface HighlightModalProps {
  isOpen: boolean
  onClose: () => void
  initialData?: {
    id: string; title: string; subtitle?: string | null; imageUrl: string
    linkUrl: string; type: HighlightType; order: number; active: boolean
  } | null
  defaultType: HighlightType
}

const FOCUS = 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring'

/** Modal orchestrator for creating or editing Hero banners and Story circles. */
export default function HighlightModal({ isOpen, onClose, initialData, defaultType }: HighlightModalProps) {
  const router = useRouter()
  const initialHasText = Boolean(initialData?.title?.trim() || initialData?.subtitle?.trim())
  const parsedInitial = parseHeroImage(initialData?.imageUrl || '', initialData ? initialHasText : true)

  const [title, setTitle] = useState(initialData?.title || '')
  const [subtitle, setSubtitle] = useState(initialData?.subtitle || '')
  const [cleanImageUrl, setCleanImageUrl] = useState(parsedInitial.cleanUrl)
  const [isCleanArtMode, setIsCleanArtMode] = useState(initialData ? !initialHasText && !parsedInitial.framing.showButton : false)
  const [linkUrl, setLinkUrl] = useState(initialData?.linkUrl || (defaultType === 'HERO_SLIDE' ? '/?filtro=novidades' : '/?categoria=vestidos-e-vestidos-curtos'))
  const [type, setType] = useState<HighlightType>(initialData?.type || defaultType)
  const [order, setOrder] = useState<number>(initialData?.order ?? 0)
  const [active, setActive] = useState<boolean>(initialData?.active ?? true)
  const [isUploading, setIsUploading] = useState(false)
  const [isSaving, setIsSaving] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')
  const [successMessage, setSuccessMessage] = useState('')

  const fileInputRef = useRef<HTMLInputElement>(null)
  const closeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const panZoom = useHeroFramingPanZoom({ initialFraming: parsedInitial.framing })

  useEffect(() => {
    if (!isOpen) return
    const onKeyDown = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', onKeyDown)
    return () => {
      window.removeEventListener('keydown', onKeyDown)
      if (closeTimerRef.current) clearTimeout(closeTimerRef.current)
    }
  }, [isOpen, onClose])

  if (!isOpen) return null
  const isHero = type === 'HERO_SLIDE'

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    setIsUploading(true); setErrorMessage('')
    try {
      const formData = new FormData()
      formData.append('file', await compressImage(file))
      formData.append('bucket', 'banners')
      const res = await fetch('/api/upload', { method: 'POST', body: formData })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Erro ao fazer upload da imagem.')
      if (data.url) setCleanImageUrl(data.url)
    } catch (err: unknown) {
      setErrorMessage(err instanceof Error ? err.message : 'Erro ao fazer upload da imagem.')
    } finally {
      setIsUploading(false)
      if (fileInputRef.current) fileInputRef.current.value = ''
    }
  }

  const handleToggleCleanArt = (enabled: boolean) => {
    setIsCleanArtMode(enabled)
    if (enabled) { setTitle(''); setSubtitle('') }
    panZoom.setFraming((prev) => ({
      ...prev,
      overlay: enabled ? 0 : prev.overlay === 0 ? 35 : prev.overlay,
      showButton: !enabled,
    }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!isHero && !title.trim()) return setErrorMessage('Informe o rótulo do Story (ex: Vestidos).')
    if (!cleanImageUrl.trim()) return setErrorMessage('Faça o upload ou informe a URL da imagem.')
    if (!linkUrl.trim()) return setErrorMessage('Informe o link de destino.')

    setIsSaving(true); setErrorMessage(''); setSuccessMessage('')
    const payload: HighlightFormData = {
      title: isHero && isCleanArtMode ? '' : title.trim(),
      subtitle: isHero && !isCleanArtMode ? subtitle.trim() || null : null,
      imageUrl: isHero ? buildHeroImageUrl(cleanImageUrl, panZoom.framing) : cleanImageUrl.trim(),
      linkUrl: linkUrl.trim(), type, order: Number(order) || 0, active,
    }
    const result = initialData?.id ? await updateHighlight(initialData.id, payload) : await createHighlight(payload)
    setIsSaving(false)
    if (result.success) {
      setSuccessMessage(initialData ? 'Destaque atualizado com sucesso!' : 'Destaque salvo na loja com sucesso!')
      router.refresh()
      closeTimerRef.current = setTimeout(() => onClose(), 750)
    } else {
      setErrorMessage(result.error || 'Erro ao salvar o destaque.')
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-on-surface/60 backdrop-blur-xs">
      <div role="dialog" aria-modal="true" aria-labelledby="highlight-modal-title" className={`bg-surface rounded-md w-full ${isHero ? 'max-w-3xl' : 'max-w-lg'} max-h-[92vh] overflow-y-auto border border-hairline shadow-xl`}>
        <div className="flex items-center justify-between p-5 border-b border-hairline sticky top-0 bg-surface z-20">
          <div>
            <h3 id="highlight-modal-title" className="font-serif text-lg sm:text-xl text-on-surface font-semibold">{initialData ? 'Editar Destaque' : isHero ? 'Novo Banner da Capa (Hero)' : 'Novo Story Circular'}</h3>
            <p className="text-xs text-on-surface-muted mt-0.5">{isHero ? 'Ajuste o enquadramento, zoom e escolha se quer texto ou arte limpa.' : 'Círculo de categoria estilo Stories no topo da loja'}</p>
          </div>
          <button type="button" onClick={onClose} aria-label="Fechar modal" className={`min-w-9 min-h-9 inline-flex items-center justify-center rounded-full text-on-surface-muted hover:text-on-surface hover:bg-surface-subtle transition-colors cursor-pointer ${FOCUS}`}><X className="w-5 h-5" /></button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 sm:p-6 space-y-5">
          {errorMessage && <div role="alert" className="p-3 bg-error text-on-error text-xs rounded-md font-medium">{errorMessage}</div>}
          {successMessage && <div role="status" aria-live="polite" className="p-3 bg-accent-subtle border border-accent text-on-surface text-xs rounded-md font-semibold flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-primary shrink-0" /><span>{successMessage}</span></div>}

          {!initialData && (
            <div>
              <span className="block text-xs font-bold uppercase tracking-wider text-on-surface mb-1.5">Tipo de Destaque</span>
              <div className="grid grid-cols-2 gap-2">
                {(['HERO_SLIDE', 'STORY_CIRCLE'] as const).map((t) => (
                  <button key={t} type="button" onClick={() => setType(t)} className={`py-2.5 px-3 text-xs font-semibold rounded-sm border transition-colors cursor-pointer ${FOCUS} ${type === t ? 'border-primary bg-accent-subtle text-primary' : 'border-hairline text-on-surface-muted hover:bg-surface-subtle'}`}>{t === 'HERO_SLIDE' ? 'Banner Hero (Capa Principal)' : 'Story Circular'}</button>
                ))}
              </div>
            </div>
          )}

          <div>
            <span className="block text-xs font-bold uppercase tracking-wider text-on-surface mb-2">{isHero ? 'Imagem & Enquadramento da Capa *' : 'Imagem do Story *'}</span>
            <input type="file" ref={fileInputRef} onChange={handleFileUpload} accept="image/*" className="hidden" />
            {cleanImageUrl ? (
              isHero ? (
                <HeroInteractivePreview
                  cleanImageUrl={cleanImageUrl} title={title} subtitle={subtitle} isCleanArtMode={isCleanArtMode}
                  framing={panZoom.framing} previewDevice={panZoom.previewDevice} onPreviewDeviceChange={panZoom.setPreviewDevice}
                  isDragging={panZoom.isDragging} showAmbientBackdrop={panZoom.showAmbientBackdrop} previewContainerRef={panZoom.previewContainerRef}
                  onPointerDown={(e) => panZoom.handlePointerDown(e, isHero && Boolean(cleanImageUrl))}
                  onPointerMove={panZoom.handlePointerMove} onPointerUp={panZoom.handlePointerUp} onKeyDown={panZoom.handlePreviewKeyDown}
                  onPanBy={panZoom.panBy} onZoomBy={panZoom.zoomBy} onSetZoom={panZoom.setZoom} onSetX={panZoom.setX} onSetY={panZoom.setY}
                  onSetFit={panZoom.setFit} onCenter={panZoom.centerFraming}
                  onReset={() => panZoom.resetFraming(Boolean(title.trim() || subtitle.trim()), isCleanArtMode)}
                  onReplaceImage={() => fileInputRef.current?.click()} onRemoveImage={() => setCleanImageUrl('')}
                />
              ) : (
                <div className="rounded-sm border border-hairline bg-surface-subtle p-4 flex flex-col items-center">
                  <div className="relative w-24 h-24 rounded-full overflow-hidden border-2 border-primary"><Image src={cleanImageUrl} alt="Preview" fill className="object-cover" /></div>
                  <button type="button" onClick={() => setCleanImageUrl('')} className="mt-2 text-xs text-error hover:underline font-medium flex items-center gap-1 cursor-pointer"><Trash2 className="w-3.5 h-3.5" /> Remover / Trocar foto</button>
                </div>
              )
            ) : (
              <button type="button" onClick={() => fileInputRef.current?.click()} className={`w-full border-2 border-dashed border-hairline rounded-sm p-6 text-center hover:bg-surface-subtle cursor-pointer transition-colors flex flex-col items-center justify-center ${FOCUS}`}>
                {isUploading ? <span className="flex items-center gap-2 text-on-surface-muted text-xs"><Loader2 className="w-5 h-5 animate-spin" /> Enviando imagem...</span> : (
                  <><UploadCloud className="w-7 h-7 text-on-surface-muted mb-1.5" /><span className="text-xs font-semibold text-on-surface">Clique para enviar a imagem</span><span className="text-xs text-on-surface-muted mt-0.5">{isHero ? 'Ajuste zoom, posição e texto após o envio.' : 'Recomendado: Proporção quadrada (1:1)'}</span></>
                )}
              </button>
            )}
            <div className="mt-2 flex items-center gap-2">
              <label htmlFor="highlight-image-url" className="text-[11px] text-on-surface-muted uppercase font-semibold shrink-0">Ou URL:</label>
              <input id="highlight-image-url" type="url" value={cleanImageUrl} onChange={(e) => setCleanImageUrl(e.target.value)} placeholder="https://..." className={`flex-1 text-base sm:text-xs bg-surface text-on-surface border border-hairline rounded-sm px-2.5 py-1.5 focus:outline-none ${FOCUS}`} />
            </div>
          </div>

          <HighlightMetadataFields
            isHero={isHero} isCleanArtMode={isCleanArtMode} onToggleCleanArt={handleToggleCleanArt}
            title={title} onTitleChange={setTitle} subtitle={subtitle} onSubtitleChange={setSubtitle}
            showButton={panZoom.framing.showButton} onShowButtonChange={panZoom.setShowButton}
            overlay={panZoom.framing.overlay} onOverlayChange={panZoom.setOverlay}
            linkUrl={linkUrl} onLinkUrlChange={setLinkUrl} order={order} onOrderChange={setOrder}
            active={active} onActiveChange={setActive}
          />

          <div className="flex justify-end gap-2 pt-4 border-t border-hairline">
            <button type="button" onClick={onClose} className={`px-4 min-h-10 text-xs font-semibold text-on-surface bg-surface-subtle hover:bg-hairline rounded-sm transition-colors cursor-pointer ${FOCUS}`}>Cancelar</button>
            <button type="submit" disabled={isSaving || isUploading || Boolean(successMessage)} className={`bg-primary hover:bg-primary-hover text-on-primary px-5 min-h-10 text-xs font-bold uppercase tracking-wider rounded-sm transition-colors flex items-center gap-2 disabled:opacity-50 cursor-pointer ${FOCUS}`}>
              {isSaving && <Loader2 className="w-4 h-4 animate-spin" />}
              {initialData ? 'Salvar Alterações' : 'Salvar na Loja'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
