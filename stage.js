(() => {
  const press = matchMedia('(hover: none) and (pointer: coarse)').matches ? 'Tap' : 'Click';
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const folds = [...document.querySelectorAll('details.fold')];

  for (const fold of folds) {
    const stage = fold.querySelector('.stage');
    const screen = stage.querySelector('.stage-screen');
    const cover = stage.querySelector('.stage-cover');
    const label = cover.firstElementChild;
    let frame = null;

    function rest() {
      frame?.remove();
      frame = null;
      stage.classList.remove('loading');
    }

    function play() {
      if (frame || !fold.open) return;
      frame = document.createElement('iframe');
      frame.title = stage.dataset.title;
      frame.tabIndex = -1;
      frame.allow = 'fullscreen';
      frame.addEventListener('load', ({ target }) => {
        target.classList.add('live');
        stage.classList.remove('loading');
        label.textContent = `${press} to interact`;
      }, { once: true });
      frame.src = stage.dataset.preview;
      screen.prepend(frame);
      stage.classList.add('loading');
      label.textContent = 'Loading';
      cover.hidden = false;
    }

    cover.addEventListener('click', () => {
      if (frame?.classList.contains('live')) cover.hidden = true;
    });
    stage.addEventListener('mouseleave', () => {
      cover.hidden = false;
    });
    fold.addEventListener('toggle', () => {
      if (!fold.open) return rest();
      for (const other of folds) if (other !== fold) other.open = false;
      stage.scrollIntoView({ block: 'nearest', behavior: calm.matches ? 'auto' : 'smooth' });
    });
    new IntersectionObserver((entries) => {
      if (entries[entries.length - 1].isIntersecting) play();
      else rest();
    }).observe(screen);
  }
})();
