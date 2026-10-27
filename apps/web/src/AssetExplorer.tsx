import { useEffect, useMemo, useState, type MouseEvent, type ReactNode } from 'react'
import { ArrowUpRight, ChevronDown, FileType, Grid2X2, List, Search, SlidersHorizontal, X } from 'lucide-react'
import { Badge, Button, EmptyState, Input } from './components'
import type { PublicMedia, PublicShowcase } from './catalog'
import { allFormats, defaultExplorerState, originalFormats, parseExplorerQuery, previewFormats, projectName, selectShowcases, serializeExplorerQuery, showcaseUrl, type ExplorerState } from './explorer'
import { exhibitionFor } from './exhibitions'
import { EmptyPedestals, StagePlaque, hueStyle } from './museum'
import { useLanguage } from './i18n'

const previewable = new Set(['png','svg','ico','jpg','jpeg','webp','gif','avif'])
export function AssetPreview({ media }: { media?: PublicMedia }) {
  const { t } = useLanguage()
  const [failed, setFailed] = useState(false)
  useEffect(() => setFailed(false), [media?.url])
  // Wide contact sheets and tall comparison sheets are cropped (top-left) in cards and doors, where the full sheet would be unreadable. The detail page shows them whole.
  const ratio = media?.dimensions ? media.dimensions.width / media.dimensions.height : 1
  return <div className={`asset-preview ${ratio > 1.5 || ratio < 0.9 ? 'preview-sheet' : ''} ${ratio > 1.5 ? 'preview-wide' : ''}`}>
    {media && previewable.has(media.format) && !failed ? <img src={media.url} alt="" loading="lazy" onError={() => setFailed(true)} /> :
      <span className="asset-preview-fallback" role="img" aria-label={!media ? t('No preview available') : failed ? t('Preview unavailable') : t('{format} preview unavailable', { format: media.format.toUpperCase() })}><FileType size={29} strokeWidth={1.5} /><small>{!media ? t('NO PREVIEW') : failed ? t('PREVIEW UNAVAILABLE') : media.format.toUpperCase()}</small></span>}
  </div>
}

export function ShowcaseCard({ showcase, view, navigate }: { showcase: PublicShowcase; view: 'grid' | 'list'; navigate: (showcase: PublicShowcase) => void }) {
  const { t } = useLanguage()
  const href = showcaseUrl(showcase)
  const room = exhibitionFor(showcase.projectId)
  const originals = originalFormats(showcase)
  const onClick = (event: MouseEvent<HTMLAnchorElement>) => {
    if (event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
    event.preventDefault(); navigate(showcase)
  }
  return <article className={`asset-card asset-card-${view}`} style={hueStyle(room?.hue ?? 230)}>
    <div className="asset-frame"><AssetPreview media={showcase.media[0]} />{showcase.media.length > 1 && <span className="frame-count">{t(showcase.media.length === 1 ? '{count} view' : '{count} views', { count: showcase.media.length })}</span>}</div>
    <div className="asset-card-body">
      <div className="asset-card-heading"><p className="eyebrow">{projectName(showcase.projectId)} · {showcase.category}</p><h2>{showcase.title}</h2></div>
      <div className="asset-card-badges"><StagePlaque stage={showcase.stage} />{showcase.publication === 'downloadable' && <Badge tone="success">{t('Downloadable')}</Badge>}</div>
      <p className="asset-card-description">{showcase.description}</p>
      <div className="format-chips" aria-label={t('Formats')}>
        {previewFormats(showcase).map(format => <span key={`p-${format}`} className="format-chip">{format}</span>)}
        {originals.map(format => <span key={`o-${format}`} className="format-chip format-chip-original" title={t('Original file, catalogued but not served')}>{format}</span>)}
      </div>
      <div className="asset-card-foot"><span>{room ? t(room.room) : projectName(showcase.projectId)}</span><a href={href} onClick={onClick} aria-label={t('View {title}', { title: showcase.title })}>{t('View asset')} <ArrowUpRight size={16} /></a></div>
    </div>
  </article>
}

const unique = (values: string[]) => [...new Set(values)].sort((a, b) => a.localeCompare(b))
function useExplorerState() {
  const [state, setState] = useState(() => parseExplorerQuery(window.location.search))
  useEffect(() => {
    const onPop = () => setState(parseExplorerQuery(window.location.search))
    window.addEventListener('popstate', onPop)
    return () => window.removeEventListener('popstate', onPop)
  }, [])
  const update = (change: Partial<ExplorerState>) => {
    const next = { ...state, ...change }
    const query = serializeExplorerQuery(next)
    window.history.pushState(null, '', `${window.location.pathname}${query ? `?${query}` : ''}`)
    setState(next)
  }
  return { state, update }
}

function FilterSelect({ label, value, onChange, children }: { label: string; value: string; onChange: (value: string) => void; children: ReactNode }) {
  return <label className="filter-select"><span className="filter-label">{label}</span><span className="select-shell"><select aria-label={label} value={value} onChange={event => onChange(event.target.value)}>{children}</select><ChevronDown size={15} aria-hidden="true" /></span></label>
}

export function AssetExplorer({ showcases, lockedProject, navigate }: { showcases: PublicShowcase[]; lockedProject?: string; navigate: (showcase: PublicShowcase) => void }) {
  const { t } = useLanguage()
  const { state, update } = useExplorerState()
  const [filtersOpen, setFiltersOpen] = useState(false)
  const scoped = useMemo(() => lockedProject ? showcases.filter(item => item.projectId === lockedProject) : showcases, [showcases, lockedProject])
  const selected = useMemo(() => selectShowcases(scoped, state, lockedProject), [scoped, state, lockedProject])
  const projects = unique(showcases.map(item => item.projectId))
  const categories = unique(scoped.map(item => item.category))
  const formats = unique(scoped.flatMap(allFormats))
  const activeCount = [(!lockedProject && state.project), state.category, state.format].filter(Boolean).length
  const active = Boolean(state.q || activeCount)
  const clear = () => update({ ...defaultExplorerState, sort: state.sort, view: state.view })
  return <>
    <section className="explorer-controls" aria-label={t('Gallery filters')}>
      <div className="explorer-bar">
        <label className="search-field"><Search size={18} aria-hidden="true" /><span className="sr-only">{t('Search public showcases')}</span><Input type="search" value={state.q} onChange={event => update({ q: event.target.value })} placeholder={t('Search titles, stories, projects, tags')} /></label>
        <button type="button" className="filter-toggle" aria-expanded={filtersOpen} aria-controls="explorer-filters" onClick={() => setFiltersOpen(open => !open)}>
          <SlidersHorizontal size={16} aria-hidden="true" /><span>{t('Filters')}</span>{activeCount > 0 && <span className="filter-count">{activeCount}</span>}
        </button>
        <div id="explorer-filters" className={`explorer-filters ${filtersOpen ? 'is-open' : ''}`}>
          {!lockedProject && <FilterSelect label={t('Project')} value={state.project} onChange={project => update({ project })}><option value="">{t('All projects')}</option>{projects.map(project => <option value={project} key={project}>{projectName(project)}</option>)}</FilterSelect>}
          <FilterSelect label={t('Category')} value={state.category} onChange={category => update({ category })}><option value="">{t('All categories')}</option>{categories.map(category => <option value={category} key={category}>{category}</option>)}</FilterSelect>
          <FilterSelect label={t('Format')} value={state.format} onChange={format => update({ format })}><option value="">{t('All formats')}</option>{formats.map(format => <option value={format} key={format}>{format.toUpperCase()}</option>)}</FilterSelect>
          <FilterSelect label={t('Sort')} value={state.sort} onChange={sort => update({ sort: sort as ExplorerState['sort'] })}><option value="name-asc">{t('Name A–Z')}</option><option value="name-desc">{t('Name Z–A')}</option><option value="size-asc">{t('Smallest preview first')}</option><option value="size-desc">{t('Largest preview first')}</option></FilterSelect>
        </div>
        <div className="view-switch" role="group" aria-label={t('View')}><button type="button" aria-label={t('Grid view')} aria-pressed={state.view === 'grid'} onClick={() => update({ view: 'grid' })}><Grid2X2 size={16} /></button><button type="button" aria-label={t('List view')} aria-pressed={state.view === 'list'} onClick={() => update({ view: 'list' })}><List size={17} /></button></div>
      </div>
      <div className="explorer-options"><span role="status">{t(selected.length === 1 ? '{count} showcase' : '{count} showcases', { count: selected.length })}</span>{active && <Button variant="ghost" onClick={clear}><X size={14} /> {t('Clear filters')}</Button>}</div>
    </section>
    {scoped.length === 0 ? <div className="gallery-empty"><EmptyPedestals /><EmptyState title={t('The gallery is taking shape')} description={t('There are no public showcases yet. Selected work will appear here after preview and rights approval.')} /></div>
      : selected.length === 0 ? <div className="gallery-empty gallery-empty-compact"><EmptyState title={t('No matching assets')} description={t('Try another search or filter. Only published showcases can appear here.')} action={<Button variant="secondary" onClick={clear}>{t('Clear filters')}</Button>} /></div>
      : <div className={`asset-results asset-results-${state.view}`}>{selected.map(item => <ShowcaseCard key={item.id} showcase={item} view={state.view} navigate={navigate} />)}</div>}
  </>
}
