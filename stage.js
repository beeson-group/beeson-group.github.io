// a preview is the live page of a piece of software in a frame over its still, as on the TyCHO page of
// claudiovestini.com. it is closed at first, and the page is loaded when the reader opens it. the page takes the
// pointer only after a click, hence the wheel scrolls our page and not the preview. one page runs at a time: a
// preview goes back to its still when it is closed or out of view, and when another preview is started
(() => {
  const press = matchMedia('(hover: none) and (pointer: coarse)').matches ? 'Tap' : 'Click';
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  let running = null;

  for (const stage of document.querySelectorAll('.stage[data-preview]')) {
    const fold = stage.closest('details');
    const screen = stage.querySelector('.stage-screen');
    const cover = stage.querySelector('.stage-cover');
    let frame = null;

    function rest() {
      frame?.remove();
      frame = null;
      if (running === rest) running = null;
      stage.classList.remove('playing');
      cover.firstElementChild.textContent = `${press} to play`;
      cover.hidden = false;
    }

    function play() {
      if (frame) return;
      running?.();
      running = rest;
      frame = document.createElement('iframe');
      frame.title = stage.dataset.title;
      frame.tabIndex = -1;
      frame.allow = 'fullscreen';
      frame.addEventListener('load', ({ target }) => target.classList.add('live'), { once: true });
      frame.src = stage.dataset.preview;
      screen.prepend(frame);
      stage.classList.add('playing');
      cover.firstElementChild.textContent = `${press} to interact`;
    }

    rest();
    cover.addEventListener('click', () => {
      play();
      cover.hidden = true;
    });
    stage.addEventListener('mouseleave', () => {
      cover.hidden = false;
    });
    fold.addEventListener('toggle', () => {
      if (!fold.open) return rest();
      play();
      stage.scrollIntoView({ block: 'nearest', behavior: calm.matches ? 'auto' : 'smooth' });
    });
    new IntersectionObserver((entries) => {
      if (!entries[entries.length - 1].isIntersecting) rest();
    }).observe(screen);
  }
})();
