import { character as registered } from '../../m1.2f1-girl-facial-registration/girl.ts'
import type { Asset, Character } from '../../m1.2f0-shared-family-facial-animation-contract/src/facial.ts'
import { clips } from '../../m1.2f0-shared-family-facial-animation-contract/src/fixture.ts'
export { placement, Playhead, resolveFrame, sample } from '../../m1.2f0-shared-family-facial-animation-contract/src/facial.ts'

const fromF1 = (asset: Asset): Asset => ({
  ...asset, path: '../m1.2f1-girl-facial-registration/' + asset.path
})
const neutral = fromF1(registered.registeredNeutral)
export const character: Character = {
  ...registered,
  canonical: fromF1(registered.canonical),
  registeredNeutral: neutral,
  eyes: registered.eyes.map(region => ({ ...region, mask: fromF1(region.mask) })),
  mouth: registered.mouth.map(region => ({ ...region, mask: fromF1(region.mask) })),
  frames: {
    'open/resting': neutral,
    'closed/resting': {
      path: '../m1.2f2-girl-closed-eye-artwork/registered-closed.png',
      sha256: '4deeaa173dc9267a25ce3f29205f523601a02e8fd2a2856b125c20d05cf358de'
    }
  }
}
export const modes = { manual: clips.blink, auto: clips.auto }
