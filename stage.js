// a preview is the live page of a piece of software in a frame over its still, as on the TyCHO page of
// claudiovestini.com. it is closed at first, and the page is loaded when the reader opens it. the page takes the
// pointer only after a click, hence the wheel scrolls our page and not the preview. a preview that is closed or
// out of view is taken off, and its still is shown again
(() => {
  const touch = matchMedia('(hover: none) and (pointer: coarse)').matches;

  for (const stage of document.querySelectorAll('.stage[data-preview]')) {
    const fold = stage.closest('details');
    const screen = stage.querySelector('.stage-screen');
    const cover = stage.querySelector('.stage-cover');
    let frame = null;

    function load() {
      if (frame) return;
      frame = document.createElement('iframe');
      frame.title = stage.dataset.title;
      frame.tabIndex = -1;
      frame.allow = 'fullscreen';
      frame.addEventListener('load', ({ target }) => target.classList.add('live'), { once: true });
      frame.src = stage.dataset.preview;
      screen.prepend(frame);
    }

    function rest() {
      frame?.remove();
      frame = null;
      cover.hidden = false;
    }

    if (touch) cover.firstElementChild.textContent = 'Tap to interact';
    cover.hidden = false;
    cover.addEventListener('click', () => {
      load();
      cover.hidden = true;
    });
    stage.addEventListener('mouseleave', () => {
      cover.hidden = false;
    });

    fold.addEventListener('toggle', () => {
      if (fold.open) load();
      else rest();
    });

    // on a touch screen, a preview that comes back into view is loaded again only after a tap
    new IntersectionObserver((entries) => {
      if (!entries[entries.length - 1].isIntersecting) rest();
      else if (!touch && fold.open) load();
    }).observe(screen);
  }
})();
