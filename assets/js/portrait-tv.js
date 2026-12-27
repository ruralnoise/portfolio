const portrait = document.querySelector('.portrait-tv');
const screen = portrait.querySelector('canvas');
const brush = screen.getContext('2d');
const sheet = new Image();
sheet.src = '../assets/img/portrait-clay-stable.png';
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const size = screen.width;
const noise = brush.createImageData(size, size);
const frames = [0,1,2,3,4,4,5,6,7,8,9,10,7,8,9,10,11,12,13,14,15];
let pending = 0;
let frame = 0;

function drawFrame(width = size, height = size) {
  const tile = sheet.naturalWidth / 4;
  brush.drawImage(sheet, (frame % 4)*tile+2, Math.floor(frame/4)*tile+2,
    tile-4, tile-4, (size-width)/2, (size-height)/2, width, height);
}

function drawNoise() {
  for (let i=0; i<noise.data.length; i+=4) {
    const gray = 42 + Math.random()*155;
    noise.data[i] = noise.data[i+1] = noise.data[i+2] = gray;
    noise.data[i+3] = 255;
  }
  brush.putImageData(noise, 0, 0);
}

function enter() {
  cancelAnimationFrame(pending);
  if (!portrait.matches(':hover') || !sheet.complete || !sheet.naturalWidth) return;
  screen.hidden = false;
  frame = 0;
  if (reduced.matches) { drawFrame(); return; }
  const start = performance.now();
  function play(now) {
    const elapsed = now-start;
    if (elapsed < 145) drawNoise();
    else {
      const index = Math.min(frames.length-1, Math.floor((elapsed-145)/125));
      frame = frames[index];
      drawFrame();
      if (index === frames.length-1) return;
    }
    pending = requestAnimationFrame(play);
  }
  play(start);
}

function leave() {
  cancelAnimationFrame(pending);
  if (screen.hidden || reduced.matches) { screen.hidden = true; return; }
  const start = performance.now();
  function collapse(now) {
    const t = Math.min(1, (now-start)/330);
    brush.fillStyle = '#141414';
    brush.fillRect(0,0,size,size);
    const height = Math.max(2, size*(1-Math.min(1,t/.58))**2);
    const width = size*(1-Math.max(0,(t-.58)/.42));
    if (height > 2) drawFrame(width,height);
    else {
      brush.fillStyle = '#f1f0df';
      brush.fillRect((size-width)/2,size/2-1,width,2);
    }
    if (t < 1) pending = requestAnimationFrame(collapse);
    else screen.hidden = true;
  }
  collapse(start);
}
sheet.addEventListener('load', enter);
portrait.addEventListener('pointerenter', event => { if (event.pointerType !== 'touch') enter(); });
portrait.addEventListener('pointerleave', leave);
