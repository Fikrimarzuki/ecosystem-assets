import { useId, type CSSProperties } from 'react'
import type { ShowcaseStage } from './catalog'
import type { Emblem } from './exhibitions'
import { useLanguage } from './i18n'

export const stageLabels: Record<ShowcaseStage, string> = {
  'current': 'Current production version',
  'candidate': 'Candidate design',
  'previous-version': 'Previous version',
  'original-concept': 'Original concept',
  'experimental': 'Experimental work',
  'archived': 'Archived project asset',
  'milestone': 'Milestone work',
}

export function StagePlaque({ stage }: { stage?: ShowcaseStage }) {
  const { t } = useLanguage()
  if (!stage) return null
  return <span className={`stage-plaque stage-${stage}`}><span className="stage-gem" aria-hidden="true" />{t(stageLabels[stage])}</span>
}

/** A CSS custom property bag for a room's accent hue. */
export function hueStyle(hue: number): CSSProperties { return { '--room-hue': String(hue) } as CSSProperties }

export function RoomEmblem({ emblem, size = 56 }: { emblem: Emblem; size?: number }) {
  // Each emblem gets its own gradient so every room keeps its own hue.
  const glow = `emblem-glow-${useId().replace(/[^a-zA-Z0-9_-]/g, '')}`
  return <svg className="room-emblem" width={size} height={size} viewBox="0 0 64 64" aria-hidden="true" focusable="false">
    <defs>
      <radialGradient id={glow} cx="50%" cy="38%" r="62%"><stop offset="0" stopColor="hsl(var(--room-hue, 250) 90% 78%)" /><stop offset="1" stopColor="hsl(var(--room-hue, 250) 70% 42%)" /></radialGradient>
    </defs>
    {emblem === 'crest' && <>
      <path d="M32 5 54 13v18c0 14-9.6 23.4-22 28C19.6 54.4 10 45 10 31V13z" fill={`url(#${glow})`} />
      <path d="M32 5 54 13v18c0 14-9.6 23.4-22 28C19.6 54.4 10 45 10 31V13z" fill="none" stroke="var(--gilt)" strokeWidth="2" />
      <path d="M21 39V23l11 10 11-10v16" fill="none" stroke="#fffaf0" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
    </>}
    {emblem === 'planet' && <>
      <circle cx="32" cy="32" r="17" fill={`url(#${glow})`} />
      <ellipse cx="32" cy="34" rx="28" ry="8" fill="none" stroke="var(--gilt)" strokeWidth="2.4" transform="rotate(-16 32 34)" />
      <circle cx="26" cy="27" r="3.2" fill="#fffaf0" opacity=".85" /><circle cx="52" cy="12" r="2" fill="var(--gilt)" /><circle cx="9" cy="50" r="1.5" fill="var(--gilt)" />
    </>}
    {emblem === 'quill' && <>
      <circle cx="32" cy="32" r="26" fill={`url(#${glow})`} />
      <path d="M45 13c-13 3-22 14-24 31l4 1c2-6 6-11 11-15-3 0-6 1-8 2 4-6 10-11 17-19z" fill="#fffaf0" />
      <path d="M17 49h18" stroke="var(--gilt)" strokeWidth="2.4" strokeLinecap="round" />
    </>}
    {emblem === 'atelier' && <>
      <path d="M8 56V30a24 24 0 0 1 48 0v26z" fill={`url(#${glow})`} />
      <path d="M8 56V30a24 24 0 0 1 48 0v26" fill="none" stroke="var(--gilt)" strokeWidth="2" />
      {[20, 32, 44].map((x, i) => <circle key={x} cx={x} cy={i === 1 ? 26 : 34} r="5" fill="#fffaf0" opacity={0.95 - i * 0.12} />)}
      <path d="M14 50h36" stroke="#fffaf0" strokeWidth="3" strokeLinecap="round" />
    </>}
  </svg>
}

/** Floating light motes; purely decorative and frozen under reduced motion. */
export function Motes({ count = 14 }: { count?: number }) {
  return <div className="motes" aria-hidden="true">{Array.from({ length: count }, (_, i) => <span key={i} style={{ '--i': i, left: `${(i * 37) % 100}%`, animationDelay: `${(i * 1.7) % 9}s` } as CSSProperties} />)}</div>
}

/** The entrance scene: a great archway opening onto floating worlds. Original vector art, decorative only. */
export function EntranceScene() {
  return <div className="entrance-scene" aria-hidden="true">
    <div className="scene-sky" />
    <div className="scene-stars" />
    <div className="scene-world scene-world-one"><span className="world-ring" /></div>
    <div className="scene-world scene-world-two" />
    <div className="scene-world scene-world-three" />
    <svg className="scene-arch" viewBox="0 0 400 420" preserveAspectRatio="xMidYMax meet">
      <defs>
        <linearGradient id="portal-light" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="var(--portal-top)" /><stop offset="1" stopColor="var(--portal-bottom)" /></linearGradient>
        <linearGradient id="stone" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="var(--stone-light)" /><stop offset="1" stopColor="var(--stone-dark)" /></linearGradient>
      </defs>
      <path className="portal" d="M110 420V190a90 90 0 0 1 180 0v230z" fill="url(#portal-light)" />
      <path d="M70 420V186a130 130 0 0 1 260 0v234h-40V190a90 90 0 0 0-180 0v230z" fill="url(#stone)" />
      {Array.from({ length: 9 }, (_, i) => { const a = Math.PI * (1 - i / 8); const x = 200 + Math.cos(a) * 110; const y = 186 - Math.sin(a) * 110; return <rect key={i} x={x - 9} y={y - 14} width="18" height="28" rx="3" fill="var(--stone-seam)" transform={`rotate(${90 - (180 * i) / 8} ${x} ${y})`} opacity=".5" /> })}
      <path d="M186 64h28l-6 22h-16z" fill="var(--gilt)" />
      <rect x="52" y="400" width="296" height="20" rx="4" fill="var(--stone-dark)" />
      <g className="lantern lantern-left"><path d="M44 250h20l-3 34H47z" fill="var(--gilt)" /><circle cx="54" cy="266" r="7" fill="var(--flame)" /></g>
      <g className="lantern lantern-right"><path d="M336 250h20l-3 34h-14z" fill="var(--gilt)" /><circle cx="346" cy="266" r="7" fill="var(--flame)" /></g>
      <path className="portal-steps" d="M120 420h160l-14-16H134z" fill="var(--stone-light)" opacity=".7" />
    </svg>
    <Motes count={16} />
  </div>
}

/** Empty pedestals shown honestly when no work has been approved yet. */
export function EmptyPedestals() {
  return <div className="pedestals" aria-hidden="true">{[0, 1, 2].map(i => <div key={i} className={`pedestal pedestal-${i + 1}`}><span className="pedestal-light" /><span className="pedestal-cloth" /><span className="pedestal-base" /></div>)}</div>
}
