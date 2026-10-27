import type { PublicShowcase } from './catalog'
import { exhibitionFor, exhibitions, type Exhibition } from './exhibitions'

export type Sort = 'name-asc' | 'name-desc' | 'size-asc' | 'size-desc'
export type View = 'grid' | 'list'
export interface ExplorerState { q: string; project: string; category: string; format: string; sort: Sort; view: View }
export const defaultExplorerState: ExplorerState = { q: '', project: '', category: '', format: '', sort: 'name-asc', view: 'grid' }
const sorts: Sort[] = ['name-asc', 'name-desc', 'size-asc', 'size-desc']

export function parseExplorerQuery(search: string): ExplorerState {
  const params = new URLSearchParams(search)
  const sort = params.get('sort') as Sort
  const view = params.get('view') as View
  return {
    q: (params.get('q') || '').slice(0, 200),
    project: params.get('project') || '',
    category: params.get('category') || '',
    format: params.get('format') || '',
    sort: sorts.includes(sort) ? sort : 'name-asc',
    view: view === 'list' ? 'list' : 'grid',
  }
}

export function serializeExplorerQuery(state: ExplorerState): string {
  const params = new URLSearchParams()
  for (const key of ['q', 'project', 'category', 'format'] as const) if (state[key]) params.set(key, state[key])
  if (state.sort !== 'name-asc') params.set('sort', state.sort)
  if (state.view !== 'grid') params.set('view', state.view)
  return params.toString()
}

export function projectName(id: string): string {
  const known = exhibitionFor(id)
  if (known) return known.name
  return id.length <= 2 ? id.toUpperCase() : id.replace(/([a-z])([A-Z])/g, '$1 $2').replace(/[-_]+/g, ' ').replace(/\b\w/g, char => char.toUpperCase())
}
export function showcaseUrl(showcase: PublicShowcase): string { return `/assets/${showcase.projectId}/${showcase.slug}` }
export function roomUrl(projectId: string): string { return `/collections/${projectId}` }
export function previewFormats(showcase: PublicShowcase): string[] { return [...new Set(showcase.media.map(item => item.format.toUpperCase()))].sort() }
export function originalFormats(showcase: PublicShowcase): string[] { return [...new Set((showcase.originals || []).map(item => item.format.toUpperCase()))].sort() }
/** Every format a showcase presents: approved previews plus catalogued originals (which are never served). */
export function allFormats(showcase: PublicShowcase): string[] { return [...new Set([...showcase.media.map(item => item.format), ...(showcase.originals || []).map(item => item.format)])].sort() }
export function showcaseSize(showcase: PublicShowcase): number { return showcase.media.reduce((sum, item) => sum + item.bytes, 0) }

export function selectShowcases(showcases: PublicShowcase[], state: ExplorerState, lockedProject?: string): PublicShowcase[] {
  const words = state.q.toLocaleLowerCase().trim().split(/\s+/).filter(Boolean)
  return showcases.filter(showcase => {
    if ((lockedProject && showcase.projectId !== lockedProject) || (!lockedProject && state.project && showcase.projectId !== state.project) ||
      (state.category && showcase.category !== state.category) || (state.format && !allFormats(showcase).includes(state.format))) return false
    const haystack = [showcase.title, showcase.description, projectName(showcase.projectId), exhibitionFor(showcase.projectId)?.room || '', ...(showcase.tags || []),
      ...showcase.media.map(item => item.caption || ''), ...(showcase.originals || []).map(item => `${item.label} ${item.format}`)].join(' ').toLocaleLowerCase()
    return words.every(word => haystack.includes(word))
  }).sort((a, b) => {
    const name = a.title.localeCompare(b.title) || a.id.localeCompare(b.id)
    if (state.sort === 'name-desc') return -name
    if (state.sort === 'size-asc') return showcaseSize(a) - showcaseSize(b) || name
    if (state.sort === 'size-desc') return showcaseSize(b) - showcaseSize(a) || name
    return name
  })
}

export function projectCollections(showcases: PublicShowcase[]) {
  const groups = new Map<string, PublicShowcase[]>()
  for (const showcase of showcases) groups.set(showcase.projectId, [...(groups.get(showcase.projectId) || []), showcase])
  return [...groups].sort(([a], [b]) => projectName(a).localeCompare(projectName(b))).map(([id, entries]) => ({
    id, name: projectName(id), entries,
    categories: [...new Set(entries.map(item => item.category))].sort(),
    formats: [...new Set(entries.flatMap(item => [...item.media,...item.downloads].map(file => file.format.toUpperCase())))].sort(),
    preview: entries.flatMap(item => item.media).find(file => ['png','svg','ico','jpg','jpeg','webp','gif','avif'].includes(file.format)),
  }))
}

export interface Room extends Exhibition { entries: PublicShowcase[] }

/** The museum map: every registered room, plus a plain room for any project with approved work but no registry entry. */
export function museumRooms(showcases: PublicShowcase[]): Room[] {
  const byProject = new Map<string, PublicShowcase[]>()
  for (const showcase of showcases) byProject.set(showcase.projectId, [...(byProject.get(showcase.projectId) || []), showcase])
  const rooms: Room[] = exhibitions.map(item => ({ ...item, entries: byProject.get(item.projectId) || [] }))
  for (const [projectId, entries] of byProject) if (!exhibitionFor(projectId)) {
    rooms.push({ projectId, name: projectName(projectId), room: projectName(projectId), tagline: '', wing: 'marks', hue: 220, emblem: 'crest', entries })
  }
  return rooms
}
