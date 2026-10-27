const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const { chromium } = require('playwright-core');

const review = path.resolve(__dirname, '../review');
function dataURL(file, mime) {
  return 'data:' + mime + ';base64,' + fs.readFileSync(path.join(review, file)).toString('base64');
}

// Decode the saved movies at their recorded speed. Infer eye state from image
// contrast so this check is independent of Phaser's frame and event telemetry.
async function inspectMovie({ movie, sheet }) {
  const reference = new Image();
  reference.src = sheet;
  await reference.decode();
  function context(width, height) {
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    return canvas.getContext('2d', { willReadFrequently: true });
  }
  const refs = context(reference.width, reference.height);
  refs.drawImage(reference, 0, 0);
  const video = document.createElement('video');
  video.muted = true;
  video.src = movie;
  document.body.append(video);
  const pixels = context(720, 680);
  const cells = [];
  let sheetY = 32, rowY = 28;
  for (const h of [206, 176, 132]) {
    const band = h + 8;
    const open = refs.getImageData(24, sheetY, 150, band).data;
    const shut = refs.getImageData(206, sheetY, 150, band).data;
    const w = Math.round(647 * h / 1474);
    for (const col of [10, 247, 484]) {
      const x = col + Math.round((226 - w) / 2) + Math.floor(w / 2) - 75;
      const y = rowY + 24 + 4;
      const samples = [];
      for (let i = 0; i < open.length; i += 4) {
        const offset = i / 4;
        for (let c = 0; c < 3; c++) {
          const delta = shut[i+c] - open[i+c];
          if (Math.abs(delta) >= 25) samples.push([4*((y+Math.floor(offset/150))*720+x+offset%150)+c, open[i+c], delta]);
        }
      }
      cells.push({ samples, denominator: samples.reduce((sum, a) => sum + a[2]*a[2], 0) });
    }
    rowY += h + 43;
    sheetY += band + 33;
  }
  const transitions = [];
  let frames = 0, disagreements = 0;
  await new Promise((resolve, reject) => {
    const timeout = setTimeout(() => reject(Error('Movie playback timeout')), 15000);
    video.onended = () => { clearTimeout(timeout); resolve(); };
    video.onerror = () => reject(Error('Cannot decode movie'));
    function sample(now, metadata) {
      pixels.drawImage(video, 0, 0);
      const data = pixels.getImageData(0, 0, 720, 680).data;
      const states = cells.map(({samples, denominator}) => {
        const sum = samples.reduce((total, [k, base, delta]) => total + (data[k]-base)*delta, 0);
        return sum / denominator > .5 ? 'closed' : 'neutral';
      });
      frames++;
      if (!states.every(value => value === states[0])) disagreements++;
      if (transitions.at(-1)?.state !== states[0]) transitions.push({state: states[0], mediaMs: Math.round(metadata.mediaTime*1000)});
      video.requestVideoFrameCallback(sample);
    }
    video.requestVideoFrameCallback(sample);
    video.play().catch(reject);
  });
  video.remove();
  return { presentedFramesSampled: frames, framesWithCellDisagreement: disagreements, transitions };
}

(async () => {
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage();
    const results = {};
    for (const name of ['normal', 'slow']) {
      results[name] = await page.evaluate(inspectMovie, {
        movie: dataURL(name + '.webm', 'video/webm'),
        sheet: dataURL('neutral-closed-neutral.png', 'image/png')
      });
      assert.equal(results[name].framesWithCellDisagreement, 0);
      assert.deepEqual(results[name].transitions.map(t => t.state), name === 'normal'
        ? ['neutral','closed','neutral','closed','neutral'] : ['neutral','closed','neutral']);
    }
    fs.writeFileSync(path.join(review, 'decoded-playback.json'), JSON.stringify(results, null, 2) + '\n');
    console.log(results);
  } finally {
    await browser.close();
  }
})().catch(err => { console.error(err); process.exitCode = 1; });
