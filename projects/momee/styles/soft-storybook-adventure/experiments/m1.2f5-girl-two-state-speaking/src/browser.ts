import type { Character, Clip } from '../../m1.2f0-shared-family-facial-animation-contract/src/facial.ts'
import { resolveFrame } from '../../m1.2f0-shared-family-facial-animation-contract/src/facial.ts'
import { clips } from '../../m1.2f0-shared-family-facial-animation-contract/src/fixture.ts'
import { character as blink } from '../../m1.2f3-girl-blink-animation/src/browser.ts'
export { placement, Playhead, resolveFrame, sample } from '../../m1.2f0-shared-family-facial-animation-contract/src/facial.ts'

const f4 = '../m1.2f4-girl-resting-mouth-artwork/'
const rest = {path: f4+'registered-resting-mouth.png', sha256:'3d3e4263ede9a1bcf8db49311ba721623e176a1ae95db15c1d70fc0395848085'}

export const character: Character = {
  ...blink,
  registeredNeutral: rest,
  frames: {
    'open/resting': rest,
    'closed/resting': {path: f4+'registered-blink-resting-mouth.png', sha256:'5294541259916fcca8af4577ee832722a710c9c3eb6c44e9c0c8f7e17f40767e'},
    'open/ordinary': resolveFrame(blink,'open/resting'),
    'closed/ordinary': resolveFrame(blink,'closed/resting')
  }
}

// Keep the six F0 time windows. Girl has one verified opening, including on beat five.
const ordinaryBeats = clips.long.beats.map(({start,end}) => ({start,end}))
export const modes = {
  rest: { duration: 0, beats: [], blink: 'none' },
  short: { ...clips.short, beats: clips.short.beats.slice(0,1) },
  long: { ...clips.long, beats: ordinaryBeats },
  combined: { ...clips.combined, beats: ordinaryBeats },
  blink: clips.blink,
  auto: clips.auto
} satisfies Record<string,Clip>
