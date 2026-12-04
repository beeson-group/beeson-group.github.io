// a preview is the live page of a piece of software in a frame over its still, as on the TyCHO page of
// claudiovestini.com. with a mouse the page is loaded near the viewport, and it takes the pointer only after a
// click, hence the wheel scrolls our page and not the preview. on a touch screen it is loaded after a tap. a
// preview out of view is taken off, and its still is shown again
(() => {
  const touch = matchMedia('(hover: none) and (pointer: coarse)').matches;

  for (const stage of document.querySelectorAll('.stage[data-preview]')) {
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

    new IntersectionObserver(
      (entries) => {
        if (!entries[entries.length - 1].isIntersecting) rest();
        else if (!touch) load();
      },
      { rootMargin: touch ? '0px' : '200px 0px' },
    ).observe(screen);
  }
})();
