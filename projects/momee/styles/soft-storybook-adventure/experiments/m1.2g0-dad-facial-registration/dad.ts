import type { Character, Pose } from '../m1.2f0-shared-family-facial-animation-contract/src/facial.ts'

// Paths resolve from the G0 experiment root.
export const character: Character = {
  "name": "Dad B",
  "canonical": {
    "path": "../m1.2d2-dad-shape-first-gouache/originals/B.png",
    "sha256": "7e3b67840702e6fad17e70a5d56c18da90105b284464d2d07066e19589d0b661"
  },
  "registeredNeutral": {
    "path": "neutral/registered.png",
    "sha256": "2ff649e1b1b552906e0b1126eba9690d94f0a31ed8755d7bc064bfde9474d779"
  },
  "canvas": [
    1010,
    1557
  ],
  "crop": {
    "x": 248,
    "y": 37,
    "width": 507,
    "height": 1472
  },
  "sole": [
    501.5,
    1509
  ],
  "heights": [
    299,
    255,
    191
  ],
  "eyes": [
    {
      "x": 0,
      "y": 0,
      "mask": {
        "path": "masks/eyes.png",
        "sha256": "b73524dd9333b206f54f6e38546eee82e5776fedce1b0ddb3628eb9eca1235d1"
      }
    }
  ],
  "mouth": [
    {
      "x": 0,
      "y": 0,
      "mask": {
        "path": "masks/mouth.png",
        "sha256": "993256baeb9dce83efd0f95e1ac988e6be86936caf078180b42834c5d065fed5"
      }
    }
  ],
  "frames": {
    "open/resting": {
      "path": "neutral/registered.png",
      "sha256": "2ff649e1b1b552906e0b1126eba9690d94f0a31ed8755d7bc064bfde9474d779"
    }
  }
}

export const registration = {
  "path": "evidence/registration.json",
  "sha256": "a867753209cc71488c0fd77547477cebeb87bb85ec349b99058d1f516669c788"
}
export const anatomicalEyeMasks = {
  "left": {
    "path": "masks/left.png",
    "sha256": "698c18cb1f0761be705daa841448fe85fa48c040928def4dc1ddac13e9927309"
  },
  "right": {
    "path": "masks/right.png",
    "sha256": "1e62f090bd8346c8eb68c74d1fe0df27f8f4fce6b9dc222331adc81d371d1b6a"
  }
}
export const unavailable: readonly Pose[] = ['closed/resting', 'open/ordinary', 'closed/ordinary', 'open/expressive', 'closed/expressive']
