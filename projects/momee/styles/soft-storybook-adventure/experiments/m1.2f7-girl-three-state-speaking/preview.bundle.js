var FamilyFace = (function(exports) {
	Object.defineProperty(exports, Symbol.toStringTag, { value: "Module" });
	//#region ../m1.2f0-shared-family-facial-animation-contract/src/fixture.ts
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
	const clips$1 = {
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
	//#region ../m1.2f0-shared-family-facial-animation-contract/src/facial.ts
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
	//#region ../m1.2f1-girl-facial-registration/girl.ts
	const character$3 = {
		"name": "Girl B",
		"canonical": {
			"path": "../m1.2d1-girl-shape-first-gouache/originals/B.png",
			"sha256": "3b62e4fd53aa34360abca199553c132a5b8b04e813167fdc3d42b6c5a4d0ad61"
		},
		"registeredNeutral": {
			"path": "neutral/registered.png",
			"sha256": "d12177246a0de9b5c367fbc00ff3290db6dc34c7934a0eb1e17f231aaba32fc6"
		},
		"canvas": [1055, 1491],
		"crop": {
			"x": 136,
			"y": 111,
			"width": 737,
			"height": 1289
		},
		"sole": [504.5, 1400],
		"heights": [
			206,
			176,
			132
		],
		"eyes": [{
			"x": 0,
			"y": 0,
			"mask": {
				"path": "masks/eyes.png",
				"sha256": "21abb1d2c86129ce7c5e35faae5d9a2bfb415cfa06fb0cb599c8fa2a8deb90db"
			}
		}],
		"mouth": [{
			"x": 0,
			"y": 0,
			"mask": {
				"path": "masks/mouth.png",
				"sha256": "25e1e835f034dc6282a2b6e2d3adaa573e2475fbebd5c16a860a1a98e17699a7"
			}
		}],
		"frames": { "open/resting": {
			"path": "neutral/registered.png",
			"sha256": "d12177246a0de9b5c367fbc00ff3290db6dc34c7934a0eb1e17f231aaba32fc6"
		} }
	};
	//#endregion
	//#region ../m1.2f3-girl-blink-animation/src/browser.ts
	const fromF1 = (asset) => ({
		...asset,
		path: "../m1.2f1-girl-facial-registration/" + asset.path
	});
	const neutral = fromF1(character$3.registeredNeutral);
	const character$2 = {
		...character$3,
		canonical: fromF1(character$3.canonical),
		registeredNeutral: neutral,
		eyes: character$3.eyes.map((region) => ({
			...region,
			mask: fromF1(region.mask)
		})),
		mouth: character$3.mouth.map((region) => ({
			...region,
			mask: fromF1(region.mask)
		})),
		frames: {
			"open/resting": neutral,
			"closed/resting": {
				path: "../m1.2f2-girl-closed-eye-artwork/registered-closed.png",
				sha256: "4deeaa173dc9267a25ce3f29205f523601a02e8fd2a2856b125c20d05cf358de"
			}
		}
	};
	clips$1.blink, clips$1.auto;
	//#endregion
	//#region ../m1.2f5-girl-two-state-speaking/src/browser.ts
	const f4 = "../m1.2f4-girl-resting-mouth-artwork/";
	const rest = {
		path: f4 + "registered-resting-mouth.png",
		sha256: "3d3e4263ede9a1bcf8db49311ba721623e176a1ae95db15c1d70fc0395848085"
	};
	const character$1 = {
		...character$2,
		registeredNeutral: rest,
		frames: {
			"open/resting": rest,
			"closed/resting": {
				path: f4 + "registered-blink-resting-mouth.png",
				sha256: "5294541259916fcca8af4577ee832722a710c9c3eb6c44e9c0c8f7e17f40767e"
			},
			"open/ordinary": resolveFrame(character$2, "open/resting"),
			"closed/ordinary": resolveFrame(character$2, "closed/resting")
		}
	};
	const ordinaryBeats = clips$1.long.beats.map(({ start, end }) => ({
		start,
		end
	}));
	const modes = {
		rest: {
			duration: 0,
			beats: [],
			blink: "none"
		},
		short: {
			...clips$1.short,
			beats: clips$1.short.beats.slice(0, 1)
		},
		long: {
			...clips$1.long,
			beats: ordinaryBeats
		},
		combined: {
			...clips$1.combined,
			beats: ordinaryBeats
		},
		blink: clips$1.blink,
		auto: clips$1.auto
	};
	//#endregion
	//#region src/browser.ts
	const f6 = "../m1.2f6-girl-small-open-mouth-artwork/";
	const character = {
		...character$1,
		frames: {
			...character$1.frames,
			"open/expressive": resolveFrame(character$1, "open/ordinary"),
			"closed/expressive": resolveFrame(character$1, "closed/ordinary"),
			"open/ordinary": {
				path: f6 + "registered-small-open.png",
				sha256: "e190b1e125758503e3ab5c4e4be277f4b211d31d528fc6d0186cddfede2baf47"
			},
			"closed/ordinary": {
				path: f6 + "registered-blink-small-open.png",
				sha256: "ba5b77ce10817bcb43f4ae0694a3bb84e9b9e7ae4b9954ecfadf3ce8aa8c47c7"
			}
		}
	};
	const clips = {
		...clips$1,
		short: modes.short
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
