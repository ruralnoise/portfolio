const strip = document.querySelector('.project-strip');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
let wheelFrame = 0;
let wheelTarget = 0;
let lastFrameTime = 0;

function stopWheelScroll() {
  cancelAnimationFrame(wheelFrame);
  wheelFrame = 0;
}

function animateWheelScroll(now) {
  const remaining = wheelTarget - strip.scrollLeft;
  if (Math.abs(remaining) <= 1 || reducedMotion.matches) {
    strip.scrollLeft = wheelTarget;
    wheelFrame = 0;
    return;
  }

  const progress = 1 - Math.exp(-(now - lastFrameTime) / 45);
  strip.scrollLeft += Math.sign(remaining) * Math.max(1, Math.abs(remaining) * progress);
  lastFrameTime = now;
  wheelFrame = requestAnimationFrame(animateWheelScroll);
}

strip.addEventListener('wheel', event => {
  const mode = event.deltaMode;
  if (event.ctrlKey || event.shiftKey || Math.abs(event.deltaX) >= Math.abs(event.deltaY)) {
    stopWheelScroll();
    return;
  }
  if (!event.cancelable) return;
  if (event.target === strip && (event.clientX < strip.firstElementChild.getBoundingClientRect().left ||
      event.clientX >= strip.lastElementChild.getBoundingClientRect().right)) return;

  const unit = mode === 1 ? 16 : mode === 2 ? strip.clientWidth : 1;
  const maxScroll = strip.scrollWidth - strip.clientWidth;
  const position = Math.min(maxScroll, Math.max(0, wheelFrame ? wheelTarget : strip.scrollLeft));
  // At fractional scales, scrollLeft can stop just short of the rounded edge.
  const distanceToEdge = event.deltaY > 0 ? maxScroll - position : position;
  if (distanceToEdge <= 1) return;
  const nextPosition = position + event.deltaY * unit;
  const target = Math.min(maxScroll, Math.max(0, nextPosition));

  event.preventDefault();
  wheelTarget = target;
  if (reducedMotion.matches) {
    stopWheelScroll();
    strip.scrollLeft = target;
  } else if (!wheelFrame) {
    lastFrameTime = performance.now();
    wheelFrame = requestAnimationFrame(animateWheelScroll);
  }
  if (target !== nextPosition) {
    const pageScale = mode === 2 ? window.innerHeight / unit : 1;
    window.scrollBy({ top: (nextPosition - target) * pageScale, behavior: 'instant' });
  }
}, {passive: false});

window.addEventListener('resize', stopWheelScroll);

let start = null;
let suppressClick = false;
strip.addEventListener('dragstart', event => event.preventDefault());
strip.addEventListener('pointerdown', event => {
  stopWheelScroll();
  suppressClick = false;
  if (event.pointerType === 'mouse' && event.button === 0) {
    start = {x: event.clientX, scroll: strip.scrollLeft};
  }
});
strip.addEventListener('pointermove', event => {
  if (!start || !event.buttons) return;
  const distance = event.clientX - start.x;
  if (!suppressClick && Math.abs(distance) < 5) return;
  suppressClick = true;
  strip.setPointerCapture(event.pointerId);
  strip.classList.add('is-dragging');
  strip.scrollLeft = start.scroll - distance;
});
function endDrag() {
  start = null;
  strip.classList.remove('is-dragging');
}
window.addEventListener('pointerup', endDrag);
window.addEventListener('pointercancel', endDrag);
strip.addEventListener('click', event => {
  if (suppressClick && event.detail) event.preventDefault();
  suppressClick = false;
});
