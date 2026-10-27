import type { Character, Pose } from '../m1.2f0-shared-family-facial-animation-contract/src/facial.ts'

// Asset paths resolve from an F1-rooted consumer, following the F0 convention.
export const character: Character = {
  "name": "Girl B",
  "canonical": {
    "path": "../m1.2d1-girl-shape-first-gouache/originals/B.png",
    "sha256": "3b62e4fd53aa34360abca199553c132a5b8b04e813167fdc3d42b6c5a4d0ad61"
  },
  "registeredNeutral": {
    "path": "neutral/registered.png",
    "sha256": "d12177246a0de9b5c367fbc00ff3290db6dc34c7934a0eb1e17f231aaba32fc6"
  },
  "canvas": [
    1055,
    1491
  ],
  "crop": {
    "x": 136,
    "y": 111,
    "width": 737,
    "height": 1289
  },
  "sole": [
    504.5,
    1400
  ],
  "heights": [
    206,
    176,
    132
  ],
  "eyes": [
    {
      "x": 0,
      "y": 0,
      "mask": {
        "path": "masks/eyes.png",
        "sha256": "21abb1d2c86129ce7c5e35faae5d9a2bfb415cfa06fb0cb599c8fa2a8deb90db"
      }
    }
  ],
  "mouth": [
    {
      "x": 0,
      "y": 0,
      "mask": {
        "path": "masks/mouth.png",
        "sha256": "25e1e835f034dc6282a2b6e2d3adaa573e2475fbebd5c16a860a1a98e17699a7"
      }
    }
  ],
  "frames": {
    "open/resting": {
      "path": "neutral/registered.png",
      "sha256": "d12177246a0de9b5c367fbc00ff3290db6dc34c7934a0eb1e17f231aaba32fc6"
    }
  }
}

export const unavailable: readonly Pose[] = [
  'closed/resting', 'open/ordinary', 'closed/ordinary', 'open/expressive', 'closed/expressive'
]
