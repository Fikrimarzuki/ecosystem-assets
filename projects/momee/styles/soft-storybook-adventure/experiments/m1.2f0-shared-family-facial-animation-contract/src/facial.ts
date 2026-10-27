// Times are active-scene milliseconds. Rectangles and anchors are native pixel edges.
export type Mouth = 'resting' | 'ordinary' | 'expressive'
export type Eye = 'open' | 'closed'
export type Pose = `${Eye}/${Mouth}`
export type Asset = { path: string, sha256: string }
export type Rect = { x: number, y: number, width: number, height: number }
export type Support = { x: number, y: number, mask: Asset }
export interface Character {
  name: string
  canonical: Asset
  registeredNeutral: Asset
  canvas: readonly [number, number]
  crop: Rect
  sole: readonly [number, number]
  heights: readonly number[]
  eyes: readonly Support[]
  mouth: readonly Support[]
  frames: Partial<Record<Pose, Asset>> & Record<'open/resting', Asset>
  blinkOverride?: { reason: string, schedule: BlinkSchedule }
}

export interface BlinkSchedule {
  hold: number
  manualStart: number
  period: number
  starts: readonly number[]
}
export const defaultBlink: BlinkSchedule = {
  hold: 115, manualStart: 150, period: 17400, starts: [1350, 5250, 10400, 14000]
}
export type Beat = { start: number, end: number, emphasis?: boolean }
export type Clip = { duration: number, beats: readonly Beat[], blink: 'none' | 'single' | 'auto' }

export function sample(clip: Clip, ms: number, blink = defaultBlink, ordinary: Mouth = 'ordinary'): Pose {
  if (ms < 0 || ms >= clip.duration) return 'open/resting'
  const phase = ms % blink.period
  const closed = clip.blink === 'single'
    ? ms >= blink.manualStart && ms < blink.manualStart + blink.hold
    : clip.blink === 'auto' && blink.starts.some(start => phase >= start && phase < start + blink.hold)
  const beat = clip.beats.find(b => ms >= b.start && ms < b.end)
  const mouth = beat ? (beat.emphasis ? 'expressive' : ordinary) : 'resting'
  return `${closed ? 'closed' : 'open'}/${mouth}`
}

// A composite is an approved registered image for the complete pair. Resolving
// both channels together prevents an eye update replacing a speaking mouth.
export function resolveFrame(character: Character, pose: Pose): Asset {
  const frame = character.frames[pose]
  if (!frame) throw new Error(`${character.name} has no registered frame for ${pose}`)
  return frame
}

export function placement(c: Character, h: number, groundX: number, groundY: number) {
  const w = Math.round(c.crop.width * h / c.crop.height)
  const x = Math.round(groundX - (c.sole[0] - c.crop.x) * w / c.crop.width)
  const y = Math.round(groundY - (c.sole[1] - c.crop.y) * h / c.crop.height) + h
  return { x, y, w, h }
}

export class Playhead {
  elapsed = 0
  paused = true
  speed = 1
  duration: number
  constructor(duration: number) { this.duration = duration }
  replay(duration = this.duration) {
    this.duration = duration
    this.elapsed = 0
    this.paused = false
  }
  advance(delta: number) {
    if (this.paused) return
    this.elapsed = Math.min(this.duration, this.elapsed + Math.max(0, delta) * this.speed)
    if (this.elapsed === this.duration) this.paused = true
  }
  toggle() {
    if (this.paused && this.elapsed === this.duration) this.elapsed = 0
    this.paused = !this.paused
  }
  seek(ms: number) {
    this.elapsed = Math.max(0, Math.min(this.duration, ms))
    this.paused = true
  }
  step(direction: -1 | 1) { this.seek(this.elapsed + direction * 1000 / 60) }
}
