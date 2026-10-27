import { useEffect, useState, type MouseEvent } from 'react'
import { ArrowLeft, ArrowUpRight, Box, Download, LockKeyhole, Mail, ScrollText } from 'lucide-react'
import { AssetPreview } from './AssetExplorer'
import type { PublicCatalog, PublicShowcase } from './catalog'
import { Badge, Button, Card, EmptyState } from './components'
import { exhibitionFor } from './exhibitions'
import { originalFormats, previewFormats, projectName, roomUrl, showcaseUrl } from './explorer'
import { RoomEmblem, StagePlaque, hueStyle, stageLabels } from './museum'
import { requestAssetHref } from './request'
import { useLanguage } from './i18n'

function formatBytes(bytes: number) { return bytes < 1024 ? `${bytes} B` : bytes < 1048576 ? `${(bytes / 1024).toFixed(1)} KB` : `${(bytes / 1048576).toFixed(1)} MB` }

const originalKinds = { source: 'Source master', export: 'Production export', original: 'Original file', concept: 'Concept file' } as const

/** Formats a browser cannot display directly; the gallery shows an approved render for these. */
const nonPreviewable = new Set(['blend', 'kra', 'glb', 'gltf', 'fbx', 'psd', 'obj'])

export function ShowcaseDetail({ catalog, showcase, navigate }: { catalog: PublicCatalog; showcase?: PublicShowcase; navigate: (path: string) => void }) {
  const { t } = useLanguage()
  const [selected, setSelected] = useState(0)
  useEffect(() => setSelected(0), [showcase?.id])
  if (!showcase) return <Card className="page-panel"><EmptyState title={t('Showcase not found')} description={t('This asset has not been approved for public display.')} action={<Button onClick={() => navigate('/explore')}>{t('Explore showcases')}</Button>} /></Card>
  const media = showcase.media[selected] || showcase.media[0]
  const request = requestAssetHref(showcase)
  const room = exhibitionFor(showcase.projectId)
  const related = (showcase.relatedShowcaseIds || []).map(id => catalog.showcases.find(item => item.id === id)).filter((item): item is PublicShowcase => Boolean(item))
  const sameRoom = catalog.showcases.filter(item => item.projectId === showcase.projectId && item.id !== showcase.id && !related.includes(item)).slice(0, 3)
  const originals = showcase.originals || []
  const sourceOnly = originals.some(item => nonPreviewable.has(item.format))
  const go = (event: MouseEvent<HTMLAnchorElement>, path: string) => {
    if (event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
    event.preventDefault(); navigate(path)
  }
  const RelatedLink = ({ item }: { item: PublicShowcase }) => <a className="related-card" href={showcaseUrl(item)} onClick={event => go(event, showcaseUrl(item))}><AssetPreview media={item.media[0]} /><span><strong>{item.title}</strong><small>{projectName(item.projectId)} · {item.category}</small></span><ArrowUpRight size={15} /></a>
  return <div className="detail-page" style={hueStyle(room?.hue ?? 230)}>
    <nav className="detail-trail" aria-label={t('Breadcrumb')}>
      <a href="/explore" onClick={event => go(event, '/explore')}><ArrowLeft size={15} /> {t('Gallery')}</a>
      <span aria-hidden="true">/</span>
      <a href={roomUrl(showcase.projectId)} onClick={event => go(event, roomUrl(showcase.projectId))}>{room ? t(room.room) : projectName(showcase.projectId)}</a>
    </nav>
    <header className="detail-header">
      <div><p className="eyebrow">{projectName(showcase.projectId).toUpperCase()} · {showcase.category.toUpperCase()}</p><h1>{showcase.title}</h1><p className="page-description">{showcase.description}</p></div>
      <div className="detail-header-badges"><StagePlaque stage={showcase.stage} /><Badge tone={showcase.publication === 'downloadable' ? 'success' : 'accent'}>{t(showcase.publication === 'downloadable' ? 'Downloadable' : 'Showcase only')}</Badge></div>
    </header>
    <div className="detail-layout">
      <div className="detail-main">
        <figure className="detail-visual">
          <div className="detail-frame"><div className="detail-preview"><AssetPreview media={media} /></div></div>
          {media?.caption && <figcaption className="detail-caption">{media.caption}</figcaption>}
        </figure>
        {showcase.media.length > 1 && <div className="detail-thumbnails" role="group" aria-label={t('Gallery images')}>{showcase.media.map((item,index) => <button type="button" key={item.key} aria-label={`${t('Show image {number}', { number: index + 1 })}${item.caption ? `: ${item.caption}` : ''}`} aria-pressed={selected === index} onClick={() => setSelected(index)}><AssetPreview media={item} /><span>{item.caption || t('View {number}', { number: index + 1 })}</span></button>)}</div>}
        {showcase.history?.length ? <section className="history-panel" aria-labelledby="history-heading">
          <p className="eyebrow"><ScrollText size={14} aria-hidden="true" /> {t('CREATIVE HISTORY')}</p><h2 id="history-heading">{t('Milestone notes')}</h2>
          <ol className="history-timeline">{showcase.history.map((note, index) => <li key={`${note.label}-${index}`}><span className="history-marker" aria-hidden="true" /><div><strong>{note.label}{note.date && <time dateTime={note.date}>{note.date}</time>}</strong><p>{note.note}</p></div></li>)}</ol>
        </section> : null}
        {related.length > 0 && <section className="detail-related"><p className="eyebrow">{t('KEEP EXPLORING')}</p><h2>{t('Related work')}</h2><div className="related-grid">{related.map(item => <RelatedLink key={item.id} item={item} />)}</div></section>}
        {sameRoom.length > 0 && <section className="detail-related"><p className="eyebrow">{t('IN THE SAME EXHIBITION')}</p><h2>{t('More from this room')}</h2><div className="related-grid">{sameRoom.map(item => <RelatedLink key={item.id} item={item} />)}</div></section>}
      </div>
      <aside className="detail-aside">
        <Card className="detail-panel exhibit-label">
          {room && <a className="exhibit-room" href={roomUrl(room.projectId)} onClick={event => go(event, roomUrl(room.projectId))}><RoomEmblem emblem={room.emblem} size={40} /><span><small>{t('Exhibition')}</small><strong>{t(room.room)}</strong></span></a>}
          <p className="eyebrow">{t('ABOUT THIS WORK')}</p><h2>{t('At a glance')}</h2>
          <dl>
            <div><dt>{t('Project')}</dt><dd>{projectName(showcase.projectId)}</dd></div>
            <div><dt>{t('Category')}</dt><dd>{showcase.category}</dd></div>
            {showcase.stage && <div><dt>{t('Stage')}</dt><dd>{t(stageLabels[showcase.stage])}</dd></div>}
            <div><dt>{t('Preview formats')}</dt><dd>{previewFormats(showcase).join(', ') || t('None')}</dd></div>
            {originals.length > 0 && <div><dt>{t('Original formats')}</dt><dd>{originalFormats(showcase).join(', ')}</dd></div>}
            <div><dt>{t('Gallery views')}</dt><dd>{showcase.media.length}</dd></div>
            {media?.dimensions && <div><dt>{t('Selected image')}</dt><dd>{media.dimensions.width} × {media.dimensions.height}</dd></div>}
          </dl>
          {showcase.tags?.length ? <div className="asset-tags">{showcase.tags.map(tag => <span key={tag}>{tag}</span>)}</div> : null}
        </Card>
        {originals.length > 0 && <Card className="detail-panel originals-panel">
          <p className="eyebrow"><Box size={14} aria-hidden="true" /> {t('ORIGINAL FILES')}</p><h2>{t('Kept in the vault')}</h2>
          <ul className="originals-list">{originals.map(item => <li key={item.key}><span className="format-chip format-chip-original">{item.format.toUpperCase()}</span><span><strong>{item.label}</strong><small>{t(originalKinds[item.kind])} · {formatBytes(item.bytes)}</small></span><LockKeyhole size={15} aria-label={t('Not downloadable')} /></li>)}</ul>
          <p className="originals-note">{sourceOnly ? t('Browsers cannot open Blender, Krita or 3D model files directly. The gallery shows approved renders and screenshots; the original files stay private.') : t('Original files are catalogued here but are not published.')}</p>
        </Card>}
        <Card className="detail-panel detail-access"><p className="eyebrow">{t('ACCESS')}</p><h2>{t(showcase.publication === 'downloadable' ? 'Approved downloads' : 'Request this asset')}</h2>
          <p>{t('Requests are reviewed individually. Sending a request does not guarantee access or permission to reuse this work.')}</p>
          {showcase.publication === 'downloadable' && <div className="detail-downloads">{showcase.downloads.map(file => <a key={file.key} href={file.url} download={`${showcase.slug}-${file.key}.${file.format}`}><Download size={16} /><span>{file.label || file.format.toUpperCase()}</span><small>{formatBytes(file.bytes)}</small></a>)}</div>}
          {request ? <a className="ui-button ui-button-primary detail-request" href={request}><Mail size={17} /> {t('Request Asset')}</a> : <><button className="ui-button ui-button-secondary detail-request" type="button" disabled>{t('Request Asset')}</button><small className="detail-contact-pending">{t('Public contact address is being configured.')}</small></>}
        </Card>
      </aside>
    </div>
  </div>
}
