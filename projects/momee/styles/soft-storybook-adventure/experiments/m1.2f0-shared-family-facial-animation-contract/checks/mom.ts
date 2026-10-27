import type { Character } from '../src/facial.ts'

export const character: Character = {
  "name": "Mom B",
  "canonical": {
    "path": "../m1.2a-full-body-mom/selected/B.png",
    "sha256": "003dd4820d9842cf751013626133706cd1916123d9af999e4c9d0e1b82af45d0"
  },
  "registeredNeutral": {
    "path": "../m1.2b0-full-body-layer-preparation/composite.png",
    "sha256": "efc169afe117107a5953392aeb84f6d1565d7dbdab0591d75782d81ecafee2c5"
  },
  "canvas": [
    1024,
    1576
  ],
  "crop": {
    "x": 191,
    "y": 64,
    "width": 637,
    "height": 1446
  },
  "sole": [
    509.5,
    1510
  ],
  "heights": [
    299,
    255,
    191
  ],
  "eyes": [
    {
      "x": 396,
      "y": 277,
      "mask": {
        "path": "../m1.2b1-full-body-facial-adaptation/b1a/local/authorized.png",
        "sha256": "8580c4cb92013fe846677c3343f20ac391fa2ff63ca45cac5aeae373a9785dda"
      }
    }
  ],
  "mouth": [
    {
      "x": 479,
      "y": 378,
      "mask": {
        "path": "../m1.2b1-full-body-facial-adaptation/b1b/local/small-permitted.png",
        "sha256": "ad8bb7677f44e0ceda6f95d35aca1bf37cd02772ed301e7701f7346095908207"
      }
    },
    {
      "x": 479,
      "y": 378,
      "mask": {
        "path": "../m1.2b1-full-body-facial-adaptation/b1b/local/wide-permitted.png",
        "sha256": "2f8084df08744d894573f4862e430898a0caf4a908a0d05454e0efa7a48c891f"
      }
    }
  ],
  "frames": {
    "open/resting": {
      "path": "../m1.2b0-full-body-layer-preparation/composite.png",
      "sha256": "efc169afe117107a5953392aeb84f6d1565d7dbdab0591d75782d81ecafee2c5"
    },
    "closed/resting": {
      "path": "../m1.2b1-full-body-facial-adaptation/b1a/blink.png",
      "sha256": "441082d406d614b7e37c4bc3d522e0df4a0bb92f37580c7823a6b6f4ab1459ae"
    },
    "open/ordinary": {
      "path": "../m1.2b1-full-body-facial-adaptation/b1b/mouth-small.png",
      "sha256": "a44ba802bc078eac55cbf19135a2a8cb70340da58ecccb6262fe34c5af86fd05"
    },
    "open/expressive": {
      "path": "../m1.2b1-full-body-facial-adaptation/b1b/mouth-wide.png",
      "sha256": "2e76770bbff5e7173226f04a4c1960f3ca2721707ef3d5b659cc88e94f9852c4"
    }
  }
}
