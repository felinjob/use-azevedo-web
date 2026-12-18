'use client'

import { Sparkles } from 'lucide-react'

const LINK_PRESETS = [
  { label: 'Novidades', url: '/?filtro=novidades' },
  { label: 'Vestidos & Vestidos Curtos', url: '/?categoria=vestidos-e-vestidos-curtos' },
  { label: 'Croppeds & Blusas', url: '/?categoria=cropped-e-blusas' },
  { label: 'Macaquinhos & Conjuntos', url: '/?categoria=macaquinhos-e-conjuntos' },
  { label: 'Saias, Calças & Shorts', url: '/?categoria=saias-calcas-e-shorts' },
  { label: 'Pronta Entrega', url: '/?disponibilidade=READY_TO_SHIP' },
  { label: 'Sob Encomenda', url: '/?disponibilidade=MADE_TO_ORDER' },
]

interface HighlightMetadataFieldsProps {
  isHero: boolean
  isCleanArtMode: boolean
  onToggleCleanArt: (enabled: boolean) => void
  title: string
  onTitleChange: (value: string) => void
  subtitle: string
  onSubtitleChange: (value: string) => void
  showButton: boolean
  onShowButtonChange: (checked: boolean) => void
  overlay: number
  onOverlayChange: (value: number) => void
  linkUrl: string
  onLinkUrlChange: (value: string) => void
  order: number
  onOrderChange: (value: number) => void
  active: boolean
  onActiveChange: (checked: boolean) => void
}

const INPUT_CLASS =
  'w-full text-base sm:text-sm bg-surface text-on-surface border border-hairline rounded-sm px-3 py-2.5 focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring focus:border-primary'
const LABEL_CLASS = 'block text-xs font-bold uppercase tracking-wider text-on-surface mb-1'

/** Form fields for Hero text/overlay options, Story label, destination link, order, and active status. */
export default function HighlightMetadataFields(p: HighlightMetadataFieldsProps) {
  return (
    <div className="space-y-5">
      {p.isHero ? (
        <div className="bg-surface-subtle p-4 rounded-sm border border-hairline space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-hairline">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-on-surface flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-accent" />
                Textos sobre a Imagem (Opcional)
              </span>
              <p className="text-xs text-on-surface-muted mt-0.5">
                Subiu uma arte pronta? Ative &ldquo;Arte Limpa&rdquo; para exibir a imagem pura sem textos.
              </p>
            </div>
            <label className="inline-flex items-center gap-2 bg-surface px-3 py-2 rounded-sm border border-hairline cursor-pointer shrink-0">
              <input
                type="checkbox"
                checked={p.isCleanArtMode}
                onChange={(e) => p.onToggleCleanArt(e.target.checked)}
                className="w-4 h-4 accent-primary"
              />
              <span className="text-xs font-bold text-primary">Arte Limpa (Sem Textos)</span>
            </label>
          </div>

          {!p.isCleanArtMode && (
            <div className="space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label htmlFor="highlight-title" className={LABEL_CLASS}>Título do Banner (Opcional)</label>
                  <input
                    id="highlight-title"
                    type="text"
                    value={p.title}
                    onChange={(e) => p.onTitleChange(e.target.value)}
                    placeholder="Deixe em branco se não quiser título"
                    className={INPUT_CLASS}
                  />
                </div>
                <div>
                  <label htmlFor="highlight-subtitle" className={LABEL_CLASS}>Subtítulo (Opcional)</label>
                  <input
                    id="highlight-subtitle"
                    type="text"
                    value={p.subtitle}
                    onChange={(e) => p.onSubtitleChange(e.target.value)}
                    placeholder="Frase complementar opcional"
                    className={INPUT_CLASS}
                  />
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={p.showButton}
                    onChange={(e) => p.onShowButtonChange(e.target.checked)}
                    className="w-4 h-4 accent-primary"
                  />
                  <span className="text-xs font-medium text-on-surface">
                    Exibir botão &ldquo;Explorar Coleção&rdquo; sobre o banner
                  </span>
                </label>

                <div className="flex items-center gap-2">
                  <label htmlFor="highlight-overlay" className="text-xs font-semibold text-on-surface-muted">
                    Película escura ({p.overlay}%):
                  </label>
                  <input
                    id="highlight-overlay"
                    type="range"
                    min={0}
                    max={65}
                    step={5}
                    value={p.overlay}
                    onChange={(e) => p.onOverlayChange(Number(e.target.value))}
                    className="w-24 accent-primary cursor-pointer"
                  />
                </div>
              </div>
            </div>
          )}
        </div>
      ) : (
        <div>
          <label htmlFor="highlight-story-title" className={LABEL_CLASS}>Rótulo do Story (ex: Vestidos) *</label>
          <input
            id="highlight-story-title"
            type="text"
            value={p.title}
            onChange={(e) => p.onTitleChange(e.target.value)}
            placeholder="Ex: Vestidos"
            className={INPUT_CLASS}
            required
          />
        </div>
      )}

      <div>
        <label htmlFor="highlight-link-url" className={LABEL_CLASS}>Link de Destino (ao clicar no banner) *</label>
        <input
          id="highlight-link-url"
          type="text"
          value={p.linkUrl}
          onChange={(e) => p.onLinkUrlChange(e.target.value)}
          placeholder="Ex: /?filtro=novidades ou /produto/slug"
          className={INPUT_CLASS}
          required
        />
        <div className="mt-2 flex flex-wrap gap-1.5">
          {LINK_PRESETS.map((preset) => (
            <button
              key={preset.label}
              type="button"
              onClick={() => p.onLinkUrlChange(preset.url)}
              className="text-xs bg-surface-subtle hover:bg-accent-subtle text-on-surface px-2.5 py-1 min-h-7 rounded-sm border border-hairline transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring"
            >
              {preset.label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4 pt-3 border-t border-hairline">
        <div>
          <label htmlFor="highlight-order" className={LABEL_CLASS}>Ordem de Exibição</label>
          <input
            id="highlight-order"
            type="number"
            value={p.order}
            onChange={(e) => p.onOrderChange(parseInt(e.target.value, 10) || 0)}
            className={`${INPUT_CLASS} font-mono`}
            min={0}
          />
          <span className="text-xs text-on-surface-muted mt-1 block">0 aparece primeiro</span>
        </div>

        <div className="flex flex-col justify-center">
          <span className={LABEL_CLASS}>Status</span>
          <label className="flex items-center gap-2 cursor-pointer mt-1">
            <input
              type="checkbox"
              checked={p.active}
              onChange={(e) => p.onActiveChange(e.target.checked)}
              className="w-4 h-4 accent-primary"
            />
            <span className="text-xs font-medium text-on-surface">{p.active ? 'Ativo na loja' : 'Inativo (oculto)'}</span>
          </label>
        </div>
      </div>
    </div>
  )
}
