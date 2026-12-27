// Each expression samples the original portrait, so motion never accumulates.
(async function animatePortrait() {
  const image = document.querySelector('img.portrait-avatar');
  if (!image) return;
  await image.decode().catch(() => {});
  if (!image.naturalWidth) return;

  const size = 384;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  canvas.className = image.className;
  canvas.setAttribute('role', 'img');
  canvas.setAttribute('aria-label', image.alt);
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  ctx.drawImage(image, 0, 0, size, size);
  const frame = ctx.getImageData(0, 0, size, size);
  const original = frame.data.slice();
  const closed = new Image();
  closed.src = image.dataset.blink;
  await closed.decode();
  ctx.drawImage(closed, 120, 151);
  const closedPixels = ctx.getImageData(0, 0, size, size).data;
  ctx.putImageData(frame, 0, 0);
  const eyelids = [];
  const smilePixels = [];
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const u = x / size, v = y / size;
      const left = u < .49;
      // The soft mask includes the crease and lower lashes, ending below the brow.
      const offsetX = (u * 1254 - (left ? 502 : 755)) / 91;
      const offsetY = (v * 1254 - 545) / 46;
      const radius = Math.hypot(offsetX, offsetY);
      if (radius < 1) {
        const mask = Math.min(1, (1-radius)/.22);
        const arch = Math.max(0, 1 - (offsetX/.73)**2);
        const top = (543 - 29*arch) * size/1254;
        const seam = (545 + 16*arch) * size/1254;
        eyelids.push({x, y, mask, top, seam});
      }
      const mx = (u - (left ? .42 : .566)) / .045;
      const my = (v - .618) / .033;
      const weight = Math.max(0, 1 - mx * mx - my * my) ** 2;
      const cheekX = (u - (left ? .365 : .64)) / .085;
      const cheekY = (v - .555) / .08;
      const cheek = Math.max(0, 1 - cheekX * cheekX - cheekY * cheekY) ** 2;
      if (weight || cheek) {
        const lift = size * (weight * (left ? .006 : .0075) + cheek * .0045);
        smilePixels.push({x, y, left, lift});
      }
    }
  }

  function sampleColumn(x, y, sourceY) {
    const row = Math.floor(sourceY);
    const mix = sourceY - row;
    const from = (row * size + x) * 4;
    const to = (y * size + x) * 4;
    for (let c = 0; c < 4; c++) {
      frame.data[to+c] = original[from+c]*(1-mix) + original[from+4*size+c]*mix;
    }
  }

  const ease = t => (1 - Math.cos(Math.PI * Math.max(0, Math.min(1, t)))) / 2;
  function paint(time) {
    const t = time % 16;
    let blink = 0;
    for (const onset of [2.4, 7.8, 13.1]) {
      blink += ease((t-onset)/.10) - ease((t-onset-.14)/.17);
    }
    const smile = ease((t-4)/1.4) - ease((t-6.1)/1.8);
    const leadingSmile = ease((t-3.78)/1.55) - ease((t-6.2)/1.85);
    frame.data.set(original);
    if (blink > 0) {
      for (const {x, y, mask, top, seam} of eyelids) {
        const travel = (seam-top)*(1-blink);
        const edge = seam-travel;
        // Bring the photographed lash line down over the iris during closure.
        const aboveEdge = Math.min(1, Math.max(0, edge-y+1));
        const blend = mask * (aboveEdge * ease(blink/.3) + (1-aboveEdge)*blink**3);
        const sourceY = y + travel * Math.exp(-((y-edge)**2)/35);
        const row = Math.floor(sourceY);
        const mix = sourceY-row;
        const index = (y*size+x)*4;
        const from = (row*size+x)*4;
        for (let c=0; c<3; c++) {
          const lid = closedPixels[from+c]*(1-mix) + closedPixels[from+size*4+c]*mix;
          frame.data[index+c] = original[index+c] + blend*(lid-original[index+c]);
        }
      }
    }
    if (smile > 0 || leadingSmile > 0) {
      for (const {x, y, left, lift} of smilePixels) {
        sampleColumn(x, y, y + lift * (left ? smile : leadingSmile));
      }
    }
    ctx.putImageData(frame, 0, 0);
  }

  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  image.replaceWith(canvas);
  let visible = false;
  let timer;
  function refresh() {
    clearInterval(timer);
    paint(0);
    if (visible && !document.hidden && !reduced.matches) {
      const start = performance.now();
      timer = setInterval(() => paint((performance.now()-start)/1000), 1000/30);
    }
  }
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    refresh();
  }).observe(canvas);
  reduced.addEventListener('change', refresh);
  document.addEventListener('visibilitychange', refresh);
})();
