(() => {
  const screen = document.querySelector('.call-screen');
  if (!screen || matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const pace = 1.3;
  const cycle = 16 + 2 / pace;
  const animations = [];
  function animate(selector, frames) {
    const animation = screen.querySelector(selector).animate(
      frames.map(([time, styles]) => ({ offset: time / cycle, ...styles })),
      { duration: cycle * pace * 1000, iterations: Infinity }
    );
    animation.pause();
    animations.push(animation);
  }

  function show(selector, start, end, fade = .15) {
    animate(selector, [
      [0, { opacity: 0 }], [start, { opacity: 0 }],
      [start + fade, { opacity: 1 }], [end, { opacity: 1 }],
      [end + fade, { opacity: 0 }], [cycle, { opacity: 0 }]
    ]);
  }

  // Scale the demo timeline while keeping the white pause at two real seconds.
  show('.call-order', 1.6, 14.8, .001);
  show('.call-connect', 1.5, 4, .001);
  show('.call-connecting-banner', 1.6, 4, .001);
  show('.call-ending-banner', 12, 14.8, .001);
  show('.call-end', 12, 14.3, .001);
  show('.call-return', 7, 14.3, .001);
  show('.call-banner', 4, 12, .01);
  show('.call-scanned', 8.75, 14.8, .28);
  // Slide the replacement page over the banner, keeping both system bars fixed.
  animate('.call-final', [
    [14.3, { opacity: 0, transform: 'translateY(8.43%)' }],
    [14.301, { opacity: 1, transform: 'translateY(8.43%)', easing: 'cubic-bezier(.4,0,.2,1)' }],
    [14.8, { opacity: 1, transform: 'translateY(0)' }],
    [16, { opacity: 1 }], [16.1, { opacity: 0 }]
  ]);
  animate('.call-product', [
    [6.5, { opacity: 0, transform: 'translateX(18%)', easing: 'ease-out' }],
    [6.88, { opacity: 1, transform: 'translateX(0)' }],
    [14.3, { opacity: 1 }], [14.6, { opacity: 0 }]
  ]);
  const sheet = [], shade = [];
  for (const [time, open] of [[0,false],[1.6,false],[2.08,true],[5.44,true],
    [5.88,false],[9.55,false],[10,true],[13.85,true],[14.3,false],[cycle,false]]) {
    sheet.push([time, { transform: open ? 'translateY(0)' : 'translateY(101%)', easing: 'ease-in-out' }]);
    shade.push([time, { opacity: open ? 1 : 0 }]);
  }
  animate('.call-panel', sheet);
  animate('.call-dim', shade);

  const touches = [[1.5,50,84],[5.35,91.6,45.6],[6.4,24,65],[9.45,32,11.5],[11.9,79,79.7]];
  animate('.call-touch', touches.flatMap(([time,x,y]) =>
    [[-.21,0,.35],[0,1,1],[.28,0,1.8]].map(([delta,opacity,scale]) =>
      [time+delta,{ left:x+'%', top:y+'%', opacity, transform:'translate(-50%,-50%) scale('+scale+')' }]
    )
  ));
  animate('.call-scan', [
    [7.35, { opacity: 0, transform: 'scale(.9)' }],
    [7.55, { opacity: 1, transform: 'scale(1)' }],
    [8.62, { opacity: 1 }], [8.8, { opacity: 0 }]
  ]);
  animate('.call-beam', [
    [7.58, { top: '8%' }], [8.3, { top: '92%' }], [8.65, { top: '50%' }]
  ]);
  animate('.call-white', [
    [0,{opacity:1}], [.45,{opacity:0}], [15.4,{opacity:0}], [16,{opacity:1}], [cycle,{opacity:1}]
  ]);

  const clocks = screen.querySelectorAll('.call-banner, .call-time');
  const spinner = screen.querySelector('.call-spinner');
  function updateClock() {
    const seconds = animations[0].currentTime / 1000 % (cycle * pace);
    const value = '00:' + String(Math.max(0, Math.floor(seconds - 4 * pace))).padStart(2, '0');
    for (const clock of clocks) {
      if (clock.textContent !== value) clock.textContent = value;
    }
    spinner.style.visibility = seconds < 4 * pace || (seconds >= 12 * pace && seconds < 14 * pace) ? 'visible' : 'hidden';
  }
  Promise.all([...screen.querySelectorAll('img')].map(image => image.decode())).then(() => {
    let ticker;
    const observer = new IntersectionObserver(([entry]) => {
      clearInterval(ticker);
      for (const animation of animations) {
        if (entry.isIntersecting) animation.play();
        else animation.pause();
      }
      if (entry.isIntersecting) {
        updateClock();
        ticker = setInterval(updateClock, 50);
      }
    }, { threshold: .35 });
    observer.observe(screen);
  });
})();
