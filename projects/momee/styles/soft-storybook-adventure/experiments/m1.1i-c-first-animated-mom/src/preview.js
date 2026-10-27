'use strict';
(async () => {
  const stage = document.querySelector('#stage');
  const status = document.querySelector('#status');
  const progress = document.querySelector('#progress');
  const pause = document.querySelector('#pause');
  const replay = document.querySelector('#replay');
  const modes = [...document.querySelectorAll('[data-mode]')];
  const labels = [...document.querySelectorAll('#labels span')];
  const sizes = [160, 128, 96];
  const density = 2;
  const base = '../m1.1i-b-facial-animation/';
  const paths = { neutral: 'b0/neutral/composite.png', blink: 'b1/candidates/blink.png',
    'mouth-small': 'b1/candidates/mouth-small.png', 'mouth-wide': 'b1/candidates/mouth-wide.png' };
  let mode = 'combined';
  let running = !matchMedia('(prefers-reduced-motion: reduce)').matches;
  let offset = 0;
  let start = performance.now();
  let previous = null;
  let scene;
  let suspended = document.hidden;
  const portraits = [];
  const elapsed = () => offset + (running && !suspended ? performance.now() - start : 0);

  function controls() {
    pause.textContent = running ? 'Pause' : 'Resume';
    const done = MomMotion.sample(mode, elapsed()).ended;
    pause.disabled = done;
    status.textContent = done ? 'Finished' : running ? 'Playing' : 'Paused';
    modes.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.mode === mode)));
  }
  function begin(name) {
    mode = name;
    offset = 0;
    start = performance.now();
    running = true;
    controls();
  }

  function layout() {
    const width = stage.clientWidth;
    const height = stage.clientHeight;
    const stacked = height > 300;
    scene.scale.resize(width * density, height * density);
    portraits.forEach((portrait, i) => {
      const x = Math.round(width * (stacked ? [.5, .26, .74][i] : (i + .5) / 3));
      const y = stacked ? [174, 322, 322][i] : 195;
      portrait.setPosition(x * density, y * density);
      labels[i].style.left = x + 'px';
      labels[i].style.top = (y + 12) + 'px';
    });
  }

  function paint() {
    const pose = MomMotion.sample(mode, elapsed());
    portraits.forEach((portrait, i) => {
      if (previous?.frame !== pose.frame) portrait.setTexture(pose.frame + sizes[i]);
      portrait.setScale(1, pose.scaleY);
    });
    if (previous?.t !== pose.t) progress.value = pose.t / pose.duration;
    previous = pose;
    if (running && pose.ended) {
      offset = pose.duration;
      running = false;
      controls();
    }
  }

  try {
    if (!window.Phaser) throw new Error('Phaser 4.2.1 could not be loaded from app-momee.');
    const frames = await Promise.all(Object.entries(paths).map(async ([key, path]) => {
      const image = new Image();
      image.src = base + path;
      await image.decode();
      if (image.width !== 1122 || image.height !== 1402) throw new Error('Unexpected frame size for ' + key);
      return [key, image];
    }));
    new Phaser.Game({
      type: Phaser.CANVAS, parent: stage, width: stage.clientWidth * density,
      height: stage.clientHeight * density, backgroundColor: '#e4ece9',
      banner: false, audio: { noAudio: true }, fps: { target: 60 },
      render: { antialias: true, roundPixels: false },
      scene: {
        create() {
          scene = this;
          for (const [key, image] of frames) {
            for (const size of sizes) {
              // Apply B1's waist-up viewport once during preload.
              const cache = document.createElement('canvas');
              cache.width = Math.round(1122 * size / 1232) * density;
              cache.height = size * density;
              const ctx = cache.getContext('2d');
              ctx.imageSmoothingQuality = 'high';
              ctx.drawImage(image, 0, 15, 1122, 1232, 0, 0, cache.width, cache.height);
              this.textures.addImage(key + size, cache);
            }
          }
          frames.length = 0;
          sizes.forEach(size => portraits.push(this.add.image(0, 0, 'neutral' + size).setOrigin(.5, 1)));
          layout();
          new ResizeObserver(layout).observe(stage);
          modes.forEach(button => button.onclick = () => begin(button.dataset.mode));
          replay.disabled = false;
          replay.onclick = () => begin(mode);
          pause.onclick = () => {
            offset = elapsed();
            start = performance.now();
            running = !running;
            controls();
          };
          document.addEventListener('visibilitychange', () => {
            offset = elapsed();
            suspended = document.hidden;
            start = performance.now();
          });
          start = performance.now();
          controls();
          paint();
          // Read-only access to the displayed pose for the motion review.
          window.portraitReview = { get pose() { return { ...previous, mode, running }; },
            get positions() { return portraits.map(p => ({ x: p.x / density, y: p.y / density })); } };
        },
        update: paint
      }
    });
  } catch (error) {
    status.textContent = 'Could not open the preview. ' + error.message;
    modes.forEach(button => button.disabled = true);
  }
})();
