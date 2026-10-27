var FamilyFace = (function(exports) {
	Object.defineProperty(exports, Symbol.toStringTag, { value: "Module" });
	//#region src/facial.ts
	const defaultBlink = {
		hold: 115,
		manualStart: 150,
		period: 17400,
		starts: [
			1350,
			5250,
			10400,
			14e3
		]
	};
	function sample(clip, ms, blink = defaultBlink, ordinary = "ordinary") {
		if (ms < 0 || ms >= clip.duration) return "open/resting";
		const phase = ms % blink.period;
		const closed = clip.blink === "single" ? ms >= blink.manualStart && ms < blink.manualStart + blink.hold : clip.blink === "auto" && blink.starts.some((start) => phase >= start && phase < start + blink.hold);
		const beat = clip.beats.find((b) => ms >= b.start && ms < b.end);
		const mouth = beat ? beat.emphasis ? "expressive" : ordinary : "resting";
		return `${closed ? "closed" : "open"}/${mouth}`;
	}
	function resolveFrame(character, pose) {
		const frame = character.frames[pose];
		if (!frame) throw new Error(`${character.name} has no registered frame for ${pose}`);
		return frame;
	}
	function placement(c, h, groundX, groundY) {
		const w = Math.round(c.crop.width * h / c.crop.height);
		return {
			x: Math.round(groundX - (c.sole[0] - c.crop.x) * w / c.crop.width),
			y: Math.round(groundY - (c.sole[1] - c.crop.y) * h / c.crop.height) + h,
			w,
			h
		};
	}
	var Playhead = class {
		elapsed = 0;
		paused = true;
		speed = 1;
		duration;
		constructor(duration) {
			this.duration = duration;
		}
		replay(duration = this.duration) {
			this.duration = duration;
			this.elapsed = 0;
			this.paused = false;
		}
		advance(delta) {
			if (this.paused) return;
			this.elapsed = Math.min(this.duration, this.elapsed + Math.max(0, delta) * this.speed);
			if (this.elapsed === this.duration) this.paused = true;
		}
		toggle() {
			if (this.paused && this.elapsed === this.duration) this.elapsed = 0;
			this.paused = !this.paused;
		}
		seek(ms) {
			this.elapsed = Math.max(0, Math.min(this.duration, ms));
			this.paused = true;
		}
		step(direction) {
			this.seek(this.elapsed + direction * 1e3 / 60);
		}
	};
	//#endregion
	//#region src/boy.ts
	const character = {
		"name": "Boy B",
		"canonical": {
			"path": "../m1.2d0-first-child-shape-first-gouache/originals/B.png",
			"sha256": "d3f26d290ff9f66efbc316344b8f5f10b90428cd1eeaf5bf779899c36ac2a580"
		},
		"registeredNeutral": {
			"path": "../m1.2e0-boy-neutral-blink-mask/neutral/registered.png",
			"sha256": "d67031ad5f02523d8fd173a0d32b67269eb71d9d58aabed22edff291d3cd1e19"
		},
		"canvas": [1010, 1557],
		"crop": {
			"x": 172,
			"y": 31,
			"width": 647,
			"height": 1474
		},
		"sole": [495.5, 1505],
		"heights": [
			206,
			176,
			132
		],
		"eyes": [{
			"x": 0,
			"y": 0,
			"mask": {
				"path": "../m1.2e0-boy-neutral-blink-mask/masks/combined.png",
				"sha256": "34923ebd1706cee09adc6ae81dc2ceea5ad8f186bc64aa318696b969cf8bdc66"
			}
		}],
		"mouth": [{
			"x": 0,
			"y": 0,
			"mask": {
				"path": "../m1.2e3-boy-resting-mouth-artwork/mouth-edit-mask.png",
				"sha256": "55fb62202a2e2b871cc121db495e51b2905726e53b4dafcedb91654d3b21c689"
			}
		}],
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
	};
	//#endregion
	//#region src/fixture.ts
	const short = [{
		start: 300,
		end: 445
	}, {
		start: 620,
		end: 805
	}];
	const long = [
		{
			start: 300,
			end: 455
		},
		{
			start: 625,
			end: 745
		},
		{
			start: 940,
			end: 1140
		},
		{
			start: 1275,
			end: 1415
		},
		{
			start: 1780,
			end: 1950,
			emphasis: true
		},
		{
			start: 2145,
			end: 2275
		}
	];
	const clips = {
		short: {
			duration: 1400,
			beats: short,
			blink: "none"
		},
		long: {
			duration: 2900,
			beats: long,
			blink: "none"
		},
		combined: {
			duration: 2900,
			beats: long,
			blink: "auto"
		},
		blink: {
			duration: 950,
			beats: [],
			blink: "single"
		},
		auto: {
			duration: Infinity,
			beats: [],
			blink: "auto"
		}
	};
	//#endregion
	exports.Playhead = Playhead;
	exports.character = character;
	exports.clips = clips;
	exports.placement = placement;
	exports.resolveFrame = resolveFrame;
	exports.sample = sample;
	return exports;
})({});
