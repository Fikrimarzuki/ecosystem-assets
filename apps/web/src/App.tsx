import { useEffect, useState, type MouseEvent, type ReactNode } from 'react'
import {
  Activity, ArrowLeft, ArrowRight, ArrowUpRight, Castle, Check, CircleHelp, Compass, DoorOpen,
  Frame, Info, Landmark, Layers, LockKeyhole, Menu, Moon, ShieldCheck, Sparkles, Sun, X,
} from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { Badge, Button, Card, EmptyState, ErrorState, LoadingState, PageHeader } from './components'
import { usePublicCatalog, type PublicShowcase, type PublicCatalog } from './catalog'
import { useTheme } from './theme'
import { AssetExplorer, AssetPreview } from './AssetExplorer'
import { allFormats, museumRooms, originalFormats, projectName, roomUrl, showcaseUrl, type Room } from './explorer'
import { wings } from './exhibitions'
import { ShowcaseDetail } from './ShowcaseDetail'
import { EmptyPedestals, EntranceScene, Motes, RoomEmblem, StagePlaque, hueStyle } from './museum'
import { useLanguage } from './i18n'
import { ecosystemLinks } from './ecosystem'

const PRODUCT = 'Ecosystem Assets'
// Support and Gateway come from ecosystem-config via the build-time snapshot (see ecosystem.ts); never hardcoded.
const SUPPORT_URL = ecosystemLinks?.supportUrl
const GATEWAY_URL = ecosystemLinks?.gatewayUrl

type Route = string
const nav: { path: Route; label: string; icon: LucideIcon }[] = [
  { path: '/', label: 'Entrance', icon: DoorOpen },
  { path: '/explore', label: 'Gallery', icon: Frame },
  { path: '/collections', label: 'Exhibitions', icon: Landmark },
  { path: '/health', label: 'Asset Health', icon: Activity },
  { path: '/about', label: 'About', icon: Info },
]

function routeFromLocation(): Route | null {
  const path = window.location.pathname.replace(/\/$/, '') || '/'
  return nav.find(item => item.path === path)?.path ?? (/^\/collections\/[A-Za-z0-9_-]+$/.test(path) || /^\/assets\/[A-Za-z0-9_-]+\/[a-z0-9]+(?:-[a-z0-9]+)*$/.test(path) ? path : null)
}

function useRoute() {
  const [route, setRoute] = useState<Route | null>(routeFromLocation)
  useEffect(() => {
    const onPop = () => setRoute(routeFromLocation())
    window.addEventListener('popstate', onPop)
    return () => window.removeEventListener('popstate', onPop)
  }, [])
  const navigate = (path: Route) => {
    if (window.location.pathname !== path || window.location.search) window.history.pushState(null, '', path)
    setRoute(path)
    window.scrollTo({ top: 0, behavior: 'instant' })
  }
  return { route, navigate }
}

/** Ordinary anchors that use client navigation for plain left clicks only. */
function linkHandler(navigate: (path: Route) => void, path: Route, after?: () => void) {
  return (event: MouseEvent<HTMLAnchorElement>) => {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
    event.preventDefault(); navigate(path); after?.()
  }
}

const isActive = (item: typeof nav[number], route: Route | null) => route === item.path || (item.path === '/collections' && Boolean(route?.startsWith('/collections/'))) || (item.path === '/explore' && Boolean(route?.startsWith('/assets/')))

function NavItem({ item, active, navigate, close }: { item: typeof nav[number]; active: boolean; navigate: (path: Route) => void; close?: () => void }) {
  const { t } = useLanguage()
  const Icon = item.icon
  return <a href={item.path} onClick={linkHandler(navigate, item.path, close)} className={`nav-item ${active ? 'is-active' : ''}`} aria-current={active ? 'page' : undefined}>
    <Icon size={17} strokeWidth={1.8} aria-hidden="true" /><span>{t(item.label)}</span>
  </a>
}

function ExternalNavItem({ href, label, icon: Icon, close }: { href: string; label: string; icon: LucideIcon; close?: () => void }) {
  const { t } = useLanguage()
  return <a className="nav-item nav-external" href={href} onClick={close}><Icon size={17} strokeWidth={1.8} aria-hidden="true" /><span>{t(label)}</span><ArrowUpRight className="nav-external-icon" size={13} aria-hidden="true" /></a>
}

function Brand({ navigate }: { navigate: (path: Route) => void }) {
  const { t } = useLanguage()
  return <a className="brand" href="/" onClick={linkHandler(navigate, '/')} aria-label={t('{product} entrance', { product: PRODUCT })}>
    <span className="brand-mark" aria-hidden="true"><svg viewBox="0 0 40 40"><path d="M6 36V18a14 14 0 0 1 28 0v18" fill="none" stroke="currentColor" strokeWidth="3" /><path d="M13 36V19a7 7 0 0 1 14 0v17" fill="var(--brand-portal)" /><circle cx="20" cy="7" r="2.4" fill="var(--gilt)" /></svg></span>
    <span><strong>{PRODUCT}</strong><small>{t('FM WORK CREATIVE MUSEUM')}</small></span>
  </a>
}

function AppHeader({ route, navigate, theme, toggleTheme, menuOpen, setMenuOpen, catalogStatus }: { route: Route | null; navigate: (path: Route) => void; theme: 'light' | 'dark'; toggleTheme: () => void; menuOpen: boolean; setMenuOpen: (open: boolean) => void; catalogStatus: 'loading' | 'error' | 'ready' }) {
  const { language, setLanguage, t } = useLanguage()
  return <header className="app-header">
    <div className="header-inner">
      <Brand navigate={navigate} />
      <nav className="primary-nav" aria-label={t('Primary navigation')}>{nav.map(item => <NavItem key={item.path} item={item} active={isActive(item, route)} navigate={navigate} />)}</nav>
      <div className="header-right">
        <span className={`catalog-status status-${catalogStatus}`} title={t('Public catalog')}><span className="status-dot" /><span className="catalog-status-label">{t('Public catalog')}</span></span>
        <div className="language-switch" role="group" aria-label={t('Language')}><button type="button" lang="en" aria-pressed={language === 'en'} onClick={() => setLanguage('en')}>EN</button><button type="button" lang="id" aria-pressed={language === 'id'} onClick={() => setLanguage('id')}>ID</button></div>
        <button className="icon-button theme-button" type="button" onClick={toggleTheme} aria-label={t(theme === 'light' ? 'Switch to dark mode' : 'Switch to light mode')} title={t(theme === 'light' ? 'Dark mode' : 'Light mode')}>{theme === 'light' ? <Moon size={18} /> : <Sun size={18} />}</button>
        <button className="icon-button mobile-menu-button" type="button" aria-label={t(menuOpen ? 'Close navigation' : 'Open navigation')} aria-expanded={menuOpen} aria-controls="mobile-navigation" onClick={() => setMenuOpen(!menuOpen)}>{menuOpen ? <X size={20} /> : <Menu size={20} />}</button>
      </div>
    </div>
  </header>
}

function Plaque({ label, value, detail, icon: Icon }: { label: string; value: string; detail: string; icon: LucideIcon }) {
  return <div className="plaque stat-card"><span className="plaque-icon"><Icon size={18} strokeWidth={1.8} /></span><span className="plaque-label">{label}</span><strong>{value}</strong><small>{detail}</small></div>
}

function RoomDoor({ room, navigate, compact = false }: { room: Room; navigate: (path: Route) => void; compact?: boolean }) {
  const { t } = useLanguage()
  const open = room.entries.length > 0
  const preview = room.entries.flatMap(item => item.media)[0]
  return <a className={`room-door collection-link ${open ? 'is-open' : 'is-preparing'} ${compact ? 'room-door-compact' : ''}`} href={roomUrl(room.projectId)} onClick={linkHandler(navigate, roomUrl(room.projectId))} style={hueStyle(room.hue)}>
    <span className="door-arch" aria-hidden="true">{open && preview ? <AssetPreview media={preview} /> : <span className="door-glow"><RoomEmblem emblem={room.emblem} size={compact ? 44 : 58} /></span>}</span>
    <span className="door-plaque">
      <small>{room.name}</small>
      <strong>{t(room.room)}</strong>
      {!compact && room.tagline && <span className="door-tagline">{t(room.tagline)}</span>}
      <span className={`door-status ${open ? 'status-open' : ''}`}>{open ? t(room.entries.length === 1 ? '{count} work on display' : '{count} works on display', { count: room.entries.length }) : t('Exhibition being installed')}</span>
    </span>
  </a>
}

function FeaturedWork({ showcase, navigate }: { showcase: PublicShowcase; navigate: (path: Route) => void }) {
  const { t } = useLanguage()
  return <a className="featured-work" href={showcaseUrl(showcase)} onClick={linkHandler(navigate, showcaseUrl(showcase))}>
    <span className="featured-frame"><AssetPreview media={showcase.media[0]} /></span>
    <span className="featured-label"><small>{projectName(showcase.projectId)}</small><strong>{showcase.title}</strong><StagePlaque stage={showcase.stage} /><span className="featured-cta">{t('View asset')} <ArrowRight size={14} /></span></span>
  </a>
}

function SectionHeading({ eyebrow, title, children }: { eyebrow: string; title: string; children?: ReactNode }) {
  return <div className="section-heading"><div><p className="eyebrow">{eyebrow}</p><h2>{title}</h2></div>{children}</div>
}

function Entrance({ catalog, navigate }: { catalog: PublicCatalog; navigate: (path: Route) => void }) {
  const { t } = useLanguage()
  const rooms = museumRooms(catalog.showcases)
  const openRooms = rooms.filter(room => room.entries.length)
  const stageRank = (item: PublicShowcase) => item.stage === 'current' ? 0 : item.stage === 'milestone' ? 1 : 2
  const featured = [...catalog.showcases].sort((a, b) => stageRank(a) - stageRank(b) || b.media.length - a.media.length || a.title.localeCompare(b.title)).slice(0, 3)
  const previewFormatsAll = [...new Set(catalog.showcases.flatMap(item => item.media.map(file => file.format.toUpperCase())))].sort()
  const sourceFormatsAll = [...new Set(catalog.showcases.flatMap(originalFormats))].sort()
  return <div className="entrance">
    <section className="entrance-hero">
      <EntranceScene />
      <div className="hero-copy">
        <p className="eyebrow eyebrow-gilt"><Sparkles size={14} aria-hidden="true" /> {t('THE FM WORK CREATIVE MUSEUM')}</p>
        <h1>{t('Step through the arch.')}<br /><em>{t('Wander the made worlds.')}</em></h1>
        <p>{t('Ecosystem Assets is a living museum of identities, illustrations, 3D worlds, characters and experiments from across the FM Work ecosystem. Every work on display has been approved for public view.')}</p>
        <div className="hero-actions"><Button onClick={() => navigate('/explore')}>{t('Enter the gallery')} <ArrowRight size={17} /></Button><Button variant="secondary" onClick={() => navigate('/collections')}>{t('Tour the exhibitions')} <Compass size={16} /></Button></div>
        <p className="hero-ticket" role="status"><span>{t(catalog.showcases.length === 1 ? '{count} work on display' : '{count} works on display', { count: catalog.showcases.length })}</span><span aria-hidden="true">·</span><span>{t(openRooms.length === 1 ? '{count} exhibition open' : '{count} exhibitions open', { count: openRooms.length })}</span></p>
      </div>
    </section>

    <section className="entrance-section">
      <SectionHeading eyebrow={t('THE GRAND GALLERY')} title={t('Featured creations')}><Badge tone="accent">{t('Live public catalog')}</Badge></SectionHeading>
      {featured.length ? <div className="featured-grid">{featured.map(item => <FeaturedWork key={item.id} showcase={item} navigate={navigate} />)}</div> :
        <div className="featured-empty"><EmptyPedestals /><div className="featured-copy"><Badge>{t('Collection in progress')}</Badge><h3>{t('The pedestals are lit and waiting.')}</h3><p>{t('No showcases have been approved for public display yet. Works take their place here only after their previews and rights are approved.')}</p><Button variant="secondary" onClick={() => navigate('/about')}>{t('How works enter the museum')} <ArrowRight size={16} /></Button></div></div>}
    </section>

    <section className="entrance-section">
      <SectionHeading eyebrow={t('PROJECT EXHIBITIONS')} title={t('Choose a room')}><button className="text-link" onClick={() => navigate('/collections')}>{t('Open the museum map')} <ArrowUpRight size={15} /></button></SectionHeading>
      <div className="door-row">{(openRooms.length ? openRooms : rooms).slice(0, 6).map(room => <RoomDoor key={room.projectId} room={room} navigate={navigate} compact />)}</div>
    </section>

    <section className="entrance-section">
      <SectionHeading eyebrow={t('COLLECTION HIGHLIGHTS')} title={t('The museum at a glance')} />
      <div className="stats-grid">
        <Plaque label={t('Showcases')} value={String(catalog.showcases.length)} detail={t('Curated public entries')} icon={Frame} />
        <Plaque label={t('Exhibitions')} value={`${openRooms.length}/${rooms.length}`} detail={t('Rooms open to visitors')} icon={Castle} />
        <Plaque label={t('Preview formats')} value={String(previewFormatsAll.length)} detail={previewFormatsAll.length ? previewFormatsAll.join(', ') : t('No formats yet')} icon={Layers} />
        <Plaque label={t('Original formats')} value={String(sourceFormatsAll.length)} detail={sourceFormatsAll.length ? sourceFormatsAll.join(', ') : t('Catalogued, never served')} icon={LockKeyhole} />
      </div>
    </section>

    <section className="entrance-section paths">
      <a className="path-sign" href="/explore" onClick={linkHandler(navigate, '/explore')}><Frame size={22} aria-hidden="true" /><strong>{t('The Grand Gallery')}</strong><span>{t('Every work, searchable by project, category and format.')}</span></a>
      <a className="path-sign" href="/collections" onClick={linkHandler(navigate, '/collections')}><Landmark size={22} aria-hidden="true" /><strong>{t('Project exhibitions')}</strong><span>{t('One room per project, from first concept to current version.')}</span></a>
      <a className="path-sign" href="/about" onClick={linkHandler(navigate, '/about')}><ShieldCheck size={22} aria-hidden="true" /><strong>{t('The curator’s rule')}</strong><span>{t('Nothing is displayed without rights and publication approval.')}</span></a>
    </section>
  </div>
}

function GalleryPage({ catalog, navigate }: { catalog: PublicCatalog; navigate: (path: Route) => void }) {
  const { t } = useLanguage()
  return <><div className="hall-banner"><Motes count={8} /><PageHeader eyebrow={t('THE GRAND GALLERY')} title={t('Explore assets')} description={t('Discover creative work through its story, project, and approved previews.')} aside={<Badge tone="accent">{t('{count} showcased', { count: catalog.showcases.length })}</Badge>} /></div><AssetExplorer showcases={catalog.showcases} navigate={item => navigate(showcaseUrl(item))} /></>
}

function ExhibitionsPage({ catalog, navigate }: { catalog: PublicCatalog; navigate: (path: Route) => void }) {
  const { t } = useLanguage()
  const rooms = museumRooms(catalog.showcases)
  const open = rooms.filter(room => room.entries.length).length
  return <>
    <div className="hall-banner"><Motes count={8} /><PageHeader eyebrow={t('THE MUSEUM MAP')} title={t('Exhibitions')} description={t('Each project has its own room. Walk the wings, open a door, and follow a work from first concept to its current form.')} aside={<Badge tone="accent">{t('{count} published', { count: open })}</Badge>} /></div>
    {wings.map(wing => {
      const wingRooms = rooms.filter(room => room.wing === wing.id)
      if (!wingRooms.length) return null
      return <section className="wing" key={wing.id} aria-labelledby={`wing-${wing.id}`}>
        <div className="wing-heading"><h2 id={`wing-${wing.id}`}>{t(wing.name)}</h2><p>{t(wing.description)}</p></div>
        <div className="room-grid">{wingRooms.map(room => <RoomDoor key={room.projectId} room={room} navigate={navigate} />)}</div>
      </section>
    })}
    {open === 0 && <p className="map-note"><Info size={16} aria-hidden="true" /> {t('Rooms open as their first works are approved. Draft and private work stays out of view.')}</p>}
  </>
}

function RoomPage({ catalog, projectId, navigate }: { catalog: PublicCatalog; projectId: string; navigate: (path: Route) => void }) {
  const { t } = useLanguage()
  const rooms = museumRooms(catalog.showcases)
  const index = rooms.findIndex(item => item.projectId === projectId)
  const room = rooms[index]
  if (!room) return <Card className="page-panel"><EmptyState title={t('Collection not found')} description={t('This project has no public showcases.')} action={<Button onClick={() => navigate('/collections')}>{t('All collections')} <ArrowRight size={16} /></Button>} /></Card>
  const previous = rooms[(index - 1 + rooms.length) % rooms.length], next = rooms[(index + 1) % rooms.length]
  const formats = [...new Set(room.entries.flatMap(allFormats).map(format => format.toUpperCase()))].sort()
  return <div className="room-page" style={hueStyle(room.hue)}>
    <a className="text-link collection-back" href="/collections" onClick={linkHandler(navigate, '/collections')}><ArrowLeft size={15} /> {t('Museum map')}</a>
    <section className="room-hero">
      <Motes count={10} />
      <span className="room-hero-emblem"><RoomEmblem emblem={room.emblem} size={84} /></span>
      <div className="room-hero-copy">
        <p className="eyebrow">{t('PROJECT EXHIBITION')} · {room.name.toUpperCase()}</p>
        <h1>{t(room.room)}</h1>
        {room.tagline && <p className="page-description">{t(room.tagline)}</p>}
        <p className="room-facts">{t(room.entries.length === 1 ? '{count} public showcase' : '{count} public showcases', { count: room.entries.length })}{formats.length ? ` · ${formats.join(', ')}` : ''}</p>
      </div>
    </section>
    {room.entries.length ? <AssetExplorer showcases={catalog.showcases} lockedProject={room.projectId} navigate={item => navigate(showcaseUrl(item))} /> :
      <div className="gallery-empty"><EmptyPedestals /><EmptyState title={t('This exhibition is being installed')} description={t('Works from this project appear here once their previews and rights are approved.')} action={<Button variant="secondary" onClick={() => navigate('/explore')}>{t('Visit the gallery')} <ArrowRight size={16} /></Button>} /></div>}
    <nav className="room-corridor" aria-label={t('Neighbouring rooms')}>
      <a href={roomUrl(previous.projectId)} onClick={linkHandler(navigate, roomUrl(previous.projectId))} style={hueStyle(previous.hue)}><ArrowLeft size={18} aria-hidden="true" /><span><small>{t('Previous room')}</small><strong>{t(previous.room)}</strong></span></a>
      <a href={roomUrl(next.projectId)} onClick={linkHandler(navigate, roomUrl(next.projectId))} style={hueStyle(next.hue)}><span><small>{t('Next room')}</small><strong>{t(next.room)}</strong></span><ArrowRight size={18} aria-hidden="true" /></a>
    </nav>
  </div>
}

function Health({ catalog }: { catalog: PublicCatalog }) {
  const { t } = useLanguage()
  return <><PageHeader eyebrow={t('THE CURATOR’S LEDGER')} title={t('Asset Health')} description={t('A public view of the checks that keep this space clear and trustworthy.')} /><div className="info-grid"><Card className="info-card"><span className="info-icon success"><Check size={21} /></span><p className="eyebrow">{t('PUBLIC CATALOG')}</p><h2>{t('Catalog loaded')}</h2><p>{t(catalog.showcases.length === 1 ? 'The public catalog contains {count} approved showcase.' : 'The public catalog contains {count} approved showcases.', { count: catalog.showcases.length })}</p></Card><Card className="info-card"><span className="info-icon"><ShieldCheck size={21} /></span><p className="eyebrow">{t('PUBLICATION')}</p><h2>{t('Explicit by design')}</h2><p>{t('Public previews and downloadable files require separate approval.')}</p></Card><Card className="info-card"><span className="info-icon"><LockKeyhole size={21} /></span><p className="eyebrow">{t('PRIVATE WORK')}</p><h2>{t('Kept behind the boundary')}</h2><p>{t('Internal validation details and unapproved sources and review evidence stay private.')}</p></Card></div><Card className="quiet-panel"><CircleHelp size={21} /><div><strong>{t('Looking for detailed validation?')}</strong><p>{t('Technical findings are reviewed within the private repository. This public page reports only the published surface.')}</p></div></Card></>
}

function About({ catalog }: { catalog: PublicCatalog }) {
  const { t } = useLanguage()
  return <><PageHeader eyebrow={t('THE MUSEUM / ABOUT')} title={t('A home for considered assets')} description={t('Ecosystem Assets brings approved FM Work creations into one museum: identities, artwork, 3D worlds, characters and their history.')} /><div className="about-lead"><p>{t('Creative work moves through many stages. The museum shows the part that is ready to be shared: approved previews with clear context, milestone notes, and a path back to their project.')}</p><Badge tone="accent">{t('Catalog v{version}', { version: catalog.schemaVersion })}</Badge></div><div className="info-grid about-grid"><Card className="info-card"><span className="step-number">01</span><h2>{t('Create')}</h2><p>{t('Artwork is developed in project workspaces, with sources, candidates, and review material kept in their appropriate places.')}</p></Card><Card className="info-card"><span className="step-number">02</span><h2>{t('Review')}</h2><p>{t('Files are checked for format, provenance, rights, and suitability before any publication decision.')}</p></Card><Card className="info-card"><span className="step-number">03</span><h2>{t('Exhibit')}</h2><p>{t('Approved renders and screenshots tell the story of a work. Blender, Krita and other source files are catalogued but stay private; downloads need separate approval.')}</p></Card></div><Card className="about-note"><div className="about-note-icon"><LockKeyhole size={25} /></div><div><p className="eyebrow">{t('A DELIBERATE BOUNDARY')}</p><h2>{t('The museum grows through approval.')}</h2><p>{t('There are currently {count} public showcases. New work appears only after its previews and rights are resolved.', { count: catalog.showcases.length })}</p></div></Card></>
}

export default function App() {
  const { t, language } = useLanguage()
  const { route, navigate } = useRoute()
  const { theme, toggleTheme } = useTheme()
  const { state, retry } = usePublicCatalog()
  const [menuOpen, setMenuOpen] = useState(false)
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => { if (event.key === 'Escape') setMenuOpen(false) }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])
  useEffect(() => {
    const title = route?.startsWith('/collections/') ? projectName(route.slice('/collections/'.length)) : route?.startsWith('/assets/') && state.status === 'ready' ? state.catalog.showcases.find(item => showcaseUrl(item) === route)?.title || 'Showcase' : nav.find(item => item.path === route)?.label ?? 'Page not found'
    document.title = `${t(title)} — ${PRODUCT}`
    document.querySelector('meta[name="description"]')?.setAttribute('content', t('A fantasy museum of approved FM Work creations: identities, artwork, 3D worlds and characters.'))
  }, [route, state, language])
  const page = route === null ? <Card className="page-panel"><EmptyState title={t('Page not found')} description={t('This room is not part of Ecosystem Assets.')} action={<Button onClick={() => navigate('/')}>{t('Back to the entrance')} <ArrowRight size={16} /></Button>} /></Card>
    : state.status === 'loading' ? <LoadingState /> : state.status === 'error' ? <ErrorState message={state.message} retry={retry} />
    : route === '/' ? <Entrance catalog={state.catalog} navigate={navigate} />
    : route === '/explore' ? <GalleryPage catalog={state.catalog} navigate={navigate} />
    : route === '/collections' ? <ExhibitionsPage catalog={state.catalog} navigate={navigate} />
    : route.startsWith('/collections/') ? <RoomPage catalog={state.catalog} projectId={route.slice('/collections/'.length)} navigate={navigate} />
    : route.startsWith('/assets/') ? <ShowcaseDetail catalog={state.catalog} showcase={state.catalog.showcases.find(item => showcaseUrl(item) === route)} navigate={navigate} />
    : route === '/health' ? <Health catalog={state.catalog} /> : <About catalog={state.catalog} />
  return <><a className="skip-link" href="#main-content">{t('Skip to content')}</a>
    <div className="app-shell">
      <AppHeader route={route} navigate={navigate} theme={theme} toggleTheme={toggleTheme} menuOpen={menuOpen} setMenuOpen={setMenuOpen} catalogStatus={state.status} />
      {menuOpen && <nav id="mobile-navigation" className="mobile-navigation" aria-label={t('Mobile navigation')}>{nav.map(item => <NavItem key={item.path} item={item} active={isActive(item, route)} navigate={navigate} close={() => setMenuOpen(false)} />)}{SUPPORT_URL && <ExternalNavItem href={SUPPORT_URL} label="Support" icon={CircleHelp} close={() => setMenuOpen(false)} />}{GATEWAY_URL && <ExternalNavItem href={GATEWAY_URL} label="More projects" icon={Layers} close={() => setMenuOpen(false)} />}</nav>}
      <main id="main-content" tabIndex={-1} className="main-content"><div className="content-container page-transition" key={route ?? 'missing'}>{page}</div></main>
      <footer className="app-footer"><div className="footer-inner"><span className="footer-brand">© {new Date().getFullYear()} FM Work · {PRODUCT}</span><span>{t('Thoughtfully organized, intentionally published.')}</span><nav className="footer-links" aria-label={t('INFORMATION')}>{SUPPORT_URL && <a href={SUPPORT_URL}>{t('Support')} <ArrowUpRight size={13} aria-hidden="true" /></a>}{GATEWAY_URL && <a href={GATEWAY_URL}>{t('More projects')} <ArrowUpRight size={13} aria-hidden="true" /></a>}</nav></div></footer>
    </div></>
}
