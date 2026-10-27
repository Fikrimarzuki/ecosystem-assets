import type { Character } from './facial.ts'

export const character: Character = {
  "name": "Boy B",
  "canonical": {
    "path": "../m1.2d0-first-child-shape-first-gouache/originals/B.png",
    "sha256": "d3f26d290ff9f66efbc316344b8f5f10b90428cd1eeaf5bf779899c36ac2a580"
  },
  "registeredNeutral": {
    "path": "../m1.2e0-boy-neutral-blink-mask/neutral/registered.png",
    "sha256": "d67031ad5f02523d8fd173a0d32b67269eb71d9d58aabed22edff291d3cd1e19"
  },
  "canvas": [
    1010,
    1557
  ],
  "crop": {
    "x": 172,
    "y": 31,
    "width": 647,
    "height": 1474
  },
  "sole": [
    495.5,
    1505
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
        "path": "../m1.2e0-boy-neutral-blink-mask/masks/combined.png",
        "sha256": "34923ebd1706cee09adc6ae81dc2ceea5ad8f186bc64aa318696b969cf8bdc66"
      }
    }
  ],
  "mouth": [
    {
      "x": 0,
      "y": 0,
      "mask": {
        "path": "../m1.2e3-boy-resting-mouth-artwork/mouth-edit-mask.png",
        "sha256": "55fb62202a2e2b871cc121db495e51b2905726e53b4dafcedb91654d3b21c689"
      }
    }
  ],
  "frames": {
    "open/resting": {
      "path": "../m1.2e3-boy-resting-mouth-artwork/registered-resting-mouth.png",
      "sha256": "7751e155c025072c4ccc94b091100bba5dc29fc7717c58e1082de716aa2f5fb8"
    },
    "closed/resting": {
      "path": "../m1.2e4-boy-speaking-feasibility/composite/closed-resting.png",
      "sha256": "2878c792d92535e2ee1d6203b30bd0591a27560a562f52a72649d349be871c53"
    },
    "open/ordinary": {
      "path": "../m1.2e5-boy-small-open-mouth-artwork/registered-small-open.png",
      "sha256": "6922d8001b5b7bacf6e754d60a38fdbb1250c281eb315c56f95a4702f1f4fdbf"
    },
    "closed/ordinary": {
      "path": "../m1.2e5-boy-small-open-mouth-artwork/registered-blink-small-open.png",
      "sha256": "38a97a63e5c69c50b378189baf26c76805e4961579f938506d091c2231de6771"
    },
    "open/expressive": {
      "path": "../m1.2e0-boy-neutral-blink-mask/neutral/registered.png",
      "sha256": "d67031ad5f02523d8fd173a0d32b67269eb71d9d58aabed22edff291d3cd1e19"
    },
    "closed/expressive": {
      "path": "../m1.2e1-boy-closed-eye-artwork/registered-closed.png",
      "sha256": "8d51c529d366046ef313e55ba9768c288d3e255fac30e020d2f73f483bc82102"
    }
  }
}
