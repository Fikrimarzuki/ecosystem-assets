import type { Character } from '../../m1.2f0-shared-family-facial-animation-contract/src/facial.ts'
import { clips as familyClips } from '../../m1.2f0-shared-family-facial-animation-contract/src/fixture.ts'
import { character as previous, modes as previousModes } from '../../m1.2f5-girl-two-state-speaking/src/browser.ts'
import { resolveFrame } from '../../m1.2f0-shared-family-facial-animation-contract/src/facial.ts'
export { placement, Playhead, resolveFrame, sample } from '../../m1.2f0-shared-family-facial-animation-contract/src/facial.ts'

const f6 = '../m1.2f6-girl-small-open-mouth-artwork/'
export const character: Character = {
  ...previous,
  frames: {
    ...previous.frames,
    'open/expressive': resolveFrame(previous, 'open/ordinary'),
    'closed/expressive': resolveFrame(previous, 'closed/ordinary'),
    'open/ordinary': {path: f6+'registered-small-open.png', sha256:'e190b1e125758503e3ab5c4e4be277f4b211d31d528fc6d0186cddfede2baf47'},
    'closed/ordinary': {path: f6+'registered-blink-small-open.png', sha256:'ba5b77ce10817bcb43f4ae0694a3bb84e9b9e7ae4b9954ecfadf3ce8aa8c47c7'}
  }
}
// F5 uses one beat in its short reply. F0's long fixture already accents beat five.
export const clips = { ...familyClips, short: previousModes.short }
