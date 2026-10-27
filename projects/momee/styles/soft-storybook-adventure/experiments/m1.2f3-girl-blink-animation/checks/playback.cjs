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
    const w = Math.round(737 * h / 1289);
    for (const col of [10, 247, 484]) {
      const x = col + Math.round((226 - w) / 2) + Math.floor(w / 2) - 75;
      const y = rowY + 24 + 4;
      const eyes = [[], []];
      const split = 75-Math.floor(w/2)+(575-136)*w/737;
      for (let i = 0; i < open.length; i += 4) {
        const offset = i / 4;
        for (let c = 0; c < 3; c++) {
          const delta = shut[i+c] - open[i+c];
          if (Math.abs(delta) >= 25) eyes[Number(offset%150 >= split)].push([4*((y+Math.floor(offset/150))*720+x+offset%150)+c, open[i+c], delta]);
        }
      }
      for(const samples of eyes){
        if(!samples.length) throw Error("Missing eye samples");
        cells.push({ samples, denominator: samples.reduce((sum, a) => sum + a[2]*a[2], 0) });
      }
    }
    rowY += h + 43;
    sheetY += band + 33;
  }
  const transitions = [];
  let frames = 0, disagreements = 0;
  const strip=context(5*155,112);
  const blinkFrames=[];
  function capture() {
    // Magnify the bedroom face from the actual 132 px standing-height movie cell.
    const tile=context(155,90);
    tile.imageSmoothingEnabled=false;
    tile.drawImage(video,581,544,49,38,28,7,98,76);
    return tile.canvas;
  }
  let previousTile, lastState;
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
      const current=states[0], tile=capture();
      if(lastState==='neutral' && current==='closed' && !blinkFrames.length){
        blinkFrames.push(previousTile,tile);
      } else if(current==='neutral' && lastState==='closed' && blinkFrames.length===2){
        blinkFrames.push(previousTile,tile);
      } else if(current==='neutral' && blinkFrames.length===4) blinkFrames.push(tile);
      previousTile=tile; lastState=current;
      frames++;
      if (!states.every(value => value === states[0])) disagreements++;
      if (transitions.at(-1)?.state !== states[0]) transitions.push({state: states[0], mediaMs: Math.round(metadata.mediaTime*1000)});
      video.requestVideoFrameCallback(sample);
    }
    video.requestVideoFrameCallback(sample);
    video.play().catch(reject);
  });
  video.remove();
  if(blinkFrames.length!==5) throw Error('Missing recorded transition');
  strip.fillStyle='#fffaf2'; strip.fillRect(0,0,775,112);
  strip.fillStyle='#493a30'; strip.font='14px sans-serif';
  for(const [j,title] of ['Before closure','First closed','Last closed','First reopened','Following frame'].entries()){
    strip.drawImage(blinkFrames[j],155*j,3);strip.fillText(title,155*j+8,106);
  }
  return { strip:strip.canvas.toDataURL(), eyeRegions:cells.length, presentedFramesSampled: frames, framesWithCellDisagreement: disagreements, transitions };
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
      assert.equal(results[name].eyeRegions,18);
      fs.writeFileSync(path.join(review,name+'-transitions.png'),Buffer.from(results[name].strip.split(',')[1],'base64'));
      delete results[name].strip;
      assert.equal(results[name].framesWithCellDisagreement, 0);
      assert.deepEqual(results[name].transitions.map(t => t.state), name === 'normal'
        ? ['neutral','closed','neutral','closed','neutral'] : ['neutral','closed','neutral']);
    }
    await page.goto(require('node:url').pathToFileURL(path.join(review,'../index.html')).href);
    await page.waitForFunction(()=>window.blinkReview?.sprites.length===9);
    results.replay=await page.evaluate(async ()=>{
      const api=blinkReview;
      document.querySelector('#manual').click(); api.seek(200);
      document.querySelector('#replay').click();
      const start=api.state;
      while(!api.state.paused)await new Promise(r=>api.scene.game.events.once('postrender',r));
      return {start,end:api.state};
    });
    assert.equal(results.replay.start.elapsed,0);assert.equal(results.replay.start.paused,false);
    assert.equal(results.replay.end.elapsed,950);assert.equal(results.replay.end.frame,'neutral');
    fs.writeFileSync(path.join(review, 'decoded-playback.json'), JSON.stringify(results, null, 2) + '\n');
    console.log(results);
  } finally {
    await browser.close();
  }
})().catch(err => { console.error(err); process.exitCode = 1; });
