// EA6 museum map. A room is a presentation of one project. It holds no assets of its own: works appear in a
// room only after their showcase is approved in the publication authority. Copy here is public interface text.

export type Wing = 'marks' | 'worlds' | 'characters'
export type Emblem = 'crest' | 'planet' | 'quill' | 'atelier'

export interface Exhibition {
  projectId: string
  name: string
  room: string
  tagline: string
  wing: Wing
  hue: number
  emblem: Emblem
}

export const wings: { id: Wing; name: string; description: string }[] = [
  { id: 'marks', name: 'Hall of Marks', description: 'Identities, icons and the concepts that shaped them.' },
  { id: 'worlds', name: 'Observatory Wing', description: 'Planets, vessels and the worlds of the Gateway universe.' },
  { id: 'characters', name: 'Character Wing', description: 'Characters, from first model to rig and motion.' },
]

export const exhibitions: Exhibition[] = [
  { projectId: 'shared', name: 'Group 1 Family', room: 'The Founders’ Atelier', tagline: 'Where the Group 1 family was first imagined.', wing: 'marks', hue: 168, emblem: 'atelier' },
  { projectId: 'cv', name: 'CV', room: 'Hall of the Mint Crest', tagline: 'The CV identity and the decisions behind it.', wing: 'marks', hue: 160, emblem: 'crest' },
  { projectId: 'playground', name: 'Playground', room: 'The Violet Playhouse', tagline: 'The identity of the Playground experiments.', wing: 'marks', hue: 272, emblem: 'crest' },
  { projectId: 'support', name: 'Support', room: 'The Azure Lantern Room', tagline: 'The identity of Support.', wing: 'marks', hue: 200, emblem: 'crest' },
  { projectId: 'projects', name: 'Projects', room: 'The Verdant Index', tagline: 'The identity of the Projects index.', wing: 'marks', hue: 142, emblem: 'crest' },
  { projectId: 'tools', name: 'Tools', room: 'The Gilded Workshop', tagline: 'The identity of the Tools collection.', wing: 'marks', hue: 42, emblem: 'crest' },
  { projectId: 'configEcosystem', name: 'Config Ecosystem', room: 'The Teal Archive', tagline: 'The identity of the ecosystem registry.', wing: 'marks', hue: 178, emblem: 'crest' },
  { projectId: 'devtools', name: 'DevTools', room: 'The Cobalt Forge', tagline: 'The identity of DevTools.', wing: 'marks', hue: 226, emblem: 'crest' },
  { projectId: 'links', name: 'Links', room: 'The Marigold Bridge', tagline: 'The Links identity and the concepts it grew from.', wing: 'marks', hue: 38, emblem: 'crest' },
  { projectId: 'templates', name: 'Templates', room: 'The Swatch Gallery', tagline: 'The Templates identity and the concepts it grew from.', wing: 'marks', hue: 300, emblem: 'crest' },
  { projectId: 'gateway', name: 'Gateway', room: 'The Observatory of Worlds', tagline: 'Planets and a rocket from the Gateway universe.', wing: 'worlds', hue: 248, emblem: 'planet' },
  { projectId: 'scriptoria', name: 'Scriptoria', room: 'The Explorer’s Scriptorium', tagline: 'The Explorer character, from optimisation to animation.', wing: 'characters', hue: 24, emblem: 'quill' },
]

export function exhibitionFor(projectId: string): Exhibition | undefined {
  return exhibitions.find(item => item.projectId === projectId)
}
