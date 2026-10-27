# Mom in motion · M1.1i-C

**Ready for owner review.** Open [the interactive preview](index.html) directly in a desktop browser from this checkout. It uses the sibling app-momee installation of Phaser 4.2.1 and the four original registered frames from B0/B1. For review away from the workspace, play [the 12-second recording](review/combined.webm). The three portraits show the same moment at 160, 128 and 96 CSS pixels at 100% browser zoom.

Idle and Combined demo loop. Blink plays one closure. Talk plays a three-beat phrase and settles back into neutral. Pause holds the current time, Resume continues from it, and Replay starts the selected mode over. Switching modes starts a fresh clip. The preview initially pauses for the system reduced-motion preference and suspends elapsed time in a hidden tab.

## What the motion shows

| Motion | Timing and observation |
| --- | --- |
| Blink | In the combined loop the lids close at 0.90, 5.94 and 9.87 s. The designed holds are 115, 105 and 120 ms. The rendered state trace held them for 116, 100 and 134 ms on this run. The closure reads even at 96 px, and each eye reopens in place. With two eye drawings the transition into a closed lid is discrete. |
| Speech | Each beat goes neutral → small → wide → small → neutral. Small holds last 95–120 ms and wide holds last 125–185 ms. The rests between beats and a longer rest between phrases separate the openings. At 160 and 128 px both openings are distinct. At 96 px the small mouth is subtle on its own, but it gives the wide mouth a visible approach and release. Keep it as the intermediate speaking frame. This is a silent speaking gesture with no phoneme or audio track. |
| Idle | A four-second cosine cycle stretches the whole portrait vertically by up to 0.4%, anchored at the lower midpoint of the waist crop. Maximum intended crown travel is 0.64, 0.51 and 0.38 CSS px. The movement is deliberately faint at 96 px. The blouse covers unfinished neck and hair, so the torso stays attached. |
| Transitions | The eyes keep their placement during speech and the mouth stays still through a blink. The combined timeline places blinks in speech rests so it can use the four authorized poses. The switchover shows no detached face patch, exposed anatomy or sideways jump in the reviewed output. Each phrase repeats the same rhythm, which would become recognizable over longer dialogue. |

[96 px motion samples from the running scene](review/motion-samples-96.png) · [Full preview screenshot](review/preview.png)

## Rendered verification

Checked the selected H2-02 original and all four playback inputs against B1 provenance before and after the browser run. The waist-up viewport uses B1’s source rectangle (0, 15, 1122, 1232). The preview filters that rectangle into display textures once when loading. Every expression at a given size uses the same filter, dimensions and bottom-center anchor. The PNGs remain the authority for fine gouache texture. The VP9 recording adds compression.

The browser captured the complete combined loop in real time, then independently played the encoded file and analyzed 359 presented frames through 11.96 s. The painted silhouette’s detected left, right and bottom edges held at single pixel coordinates at all three sizes. The uppermost warm pixel varied within two rows. This measurement includes antialiasing and video compression. The source motion amplitude is given above.

In isolated Blink and Talk playback, the verifier sampled the rendered canvas at actual gameplay resolution and compared it to neutral. Every changed pixel fell inside the projected feature rectangles, including a two-pixel resampling allowance. Replaying each expression yielded identical sampled pixels. Together with the motion samples, this check supports stable surrounding skin, hair and clothing during facial swaps.

| Changed display pixels against neutral | 160 px | 128 px | 96 px |
| --- | ---: | ---: | ---: |
| Blink | 387 | 260 | 148 |
| Small-open | 59 | 36 | 23 |
| Wide-open | 98 | 68 | 38 |
| Outside permitted feature rectangles | 0 | 0 | 0 |

Pause, resume, replay, one-shot completion, direct-file loading, the 360 px viewport and reduced-motion startup passed in Chromium. Timeline sampling at 30, 60, 120 and 144 Hz produced the same ordered poses, including three blinks and six wide-mouth holds per combined cycle.

## Performance and Phaser reuse

One Phaser Canvas scene draws three images. Twelve size-specific textures use approximately 2.85 MiB of raw RGBA pixels, excluding engine surfaces and temporary source decodes. In headless desktop Chromium 156, 192 idle frame intervals over 3.2 seconds had a median of 16.7 ms, a 95th percentile of 17.5 ms and a maximum of 17.7 ms. Recording and pixel readbacks ran separately from that measurement. Production scenes and mobile hardware need their own measurements.

For a later Phaser scene, reuse the elapsed-time sampler and shared origin. Call the sampler once per update, switch texture only on a pose change, then apply the returned breathing scale to the anchored image. A single gameplay portrait needs only its own display size. The preview controls, simultaneous comparison views and recording harness belong to this experiment. Experimental animation approval covers this review. Production integration remains an owner decision.

## Files created

| File | Purpose |
| --- | --- |
| [index.html](index.html) | Interactive entry point |
| [src/timeline.js](src/timeline.js) | Cue times, clip lengths and breathing curve |
| [src/preview.js](src/preview.js) | Phaser rendering, shared clock, controls and responsive placement |
| [src/preview.css](src/preview.css) | Preview layout and controls |
| [checks/verify.cjs](checks/verify.cjs) | Reproducible browser capture and verification using installed Playwright. Running it from this directory with `node checks/verify.cjs` refreshes the review captures and measurements. |
| [review/combined.webm](review/combined.webm) | Combined demo, real-time VP9 capture at 30 fps |
| [review/preview.png](review/preview.png) | Screenshot of the interactive preview |
| [review/size-160.png](review/size-160.png) | 160 px gameplay screenshot |
| [review/size-128.png](review/size-128.png) | 128 px gameplay screenshot |
| [review/size-96.png](review/size-96.png) | 96 px gameplay screenshot |
| [review/motion-samples-96.png](review/motion-samples-96.png) | Actual-size blink and speech sequence sampled during playback |
| [review/verification.json](review/verification.json) | Input hashes, rendered changes, transition times, video edge ranges, cadence and control results |
| [README.md](README.md) | Review notes and file inventory |

## Workspace and method

Git status gained only this untracked experiment directory in ecosystem-assets. The four earlier untracked experiments remain. The app-momee working tree is clean. The existing ecosystem-skills changes match its preflight status.

Codex implemented and verified the local Phaser prototype. Claude Code with Fable 5.2 at high effort provided a generic timing and validation consultation with file access disabled. The ecosystem’s Phaser animation guidance and Momee visual-review guidance informed the shared pose selection and actual-size comparisons. The prototype uses existing artwork throughout.
