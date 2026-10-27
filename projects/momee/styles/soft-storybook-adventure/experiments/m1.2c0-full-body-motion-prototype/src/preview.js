'use strict';
(async () => {
  const stage = document.querySelector('#stage');
  const status = document.querySelector('#status');
  const progress = document.querySelector('#progress');
  const pause = document.querySelector('#pause');
  const replay = document.querySelector('#replay');
  const modes = [...document.querySelectorAll('[data-mode]')];
  const labels = [...document.querySelectorAll('#labels span')];
  const sizes = [299, 255, 191];
  const density = 2;
  const face = '../m1.2b1-full-body-facial-adaptation/';
  const paths = { neutral: '../m1.2b0-full-body-layer-preparation/composite.png', blink: face + 'b1a/blink.png',
    'mouth-small': face + 'b1b/mouth-small.png', 'mouth-wide': face + 'b1b/mouth-wide.png' };
  let mode = 'combined';
  let running = !matchMedia('(prefers-reduced-motion: reduce)').matches;
  let offset = 0;
  let start = performance.now();
  let previous = null;
  let scene;
  let suspended = document.hidden;
  const figures = [];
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
    const stacked = height > 500;
    scene.scale.resize(width * density, height * density);
    figures.forEach((figure, i) => {
      const x = Math.round(width * (stacked ? [.5, .26, .74][i] : (i + .5) / 3));
      const y = stacked ? [324, 630, 630][i] : 334;
      figure.setPosition(x * density, y * density);
      labels[i].style.left = x + 'px';
      labels[i].style.top = (y + 12) + 'px';
    });
  }

  function paint() {
    const pose = MomMotion.sample(mode, elapsed());
    figures.forEach((figure, i) => {
      if (previous?.frame !== pose.frame) figure.setTexture(pose.frame + sizes[i]);
      figure.setScale(1, pose.scaleY);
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
      image.src = path;
      await image.decode();
      if (image.width !== 1024 || image.height !== 1576) throw new Error('Unexpected frame size for ' + key);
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
              // Register the full standing crop once. Its last row is the bottom of both soles.
              const cache = document.createElement('canvas');
              cache.width = Math.round(637 * size / 1446) * density;
              cache.height = size * density;
              const ctx = cache.getContext('2d');
              ctx.imageSmoothingQuality = 'high';
              ctx.drawImage(image, 191, 64, 637, 1446, 0, 0, cache.width, cache.height);
              this.textures.addImage(key + size, cache);
            }
          }
          frames.length = 0;
          sizes.forEach(size => figures.push(this.add.image(0, 0, 'neutral' + size).setOrigin(.5, 1)));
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
          window.motionReview = { get pose() { return { ...previous, mode, running }; },
            get positions() { return figures.map(p => ({ x: p.x / density, y: p.y / density })); } };
        },
        update: paint
      }
    });
  } catch (error) {
    status.textContent = 'Could not open the preview. ' + error.message;
    modes.forEach(button => button.disabled = true);
  }
})();
