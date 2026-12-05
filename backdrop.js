(() => {
  const canvas = document.querySelector('canvas.backdrop');
  const pen = canvas?.getContext('2d');
  if (!pen) return;

  const SECONDS = 12;
  const HALF = 0.6;
  const CX = 0.42;
  const SEEN = 'backdrop-traced';
  const still = matchMedia('(prefers-reduced-motion: reduce)');

  let paths = [], moon = 0, view = null, colors = {}, span = 0, clock = 0, frame = 0, last = 0;

  function unpacked(steps, space, time) {
    const n = steps.length / 3, xy = new Float32Array(2 * n), t = new Float32Array(n);
    let x = 0, y = 0, at = 0;
    for (let i = 0; i < n; i++) {
      x += steps[3 * i];
      y += steps[3 * i + 1];
      at += steps[3 * i + 2];
      xy[2 * i] = x / space;
      xy[2 * i + 1] = y / space;
      t[i] = at / time;
    }
    return { xy, t, T: t[n - 1], px: new Float32Array(2 * n), done: 0 };
  }

  function mirrored({ xy, t, T }) {
    const n = t.length, out = { xy: new Float32Array(2 * n), t: new Float32Array(n), T, px: new Float32Array(2 * n), done: 0 };
    for (let i = 0; i < n; i++) {
      out.xy[2 * i] = xy[2 * (n - 1 - i)];
      out.xy[2 * i + 1] = -xy[2 * (n - 1 - i) + 1];
      out.t[i] = T - t[n - 1 - i];
    }
    return out;
  }

  function read({ space, time, mu, tubes }) {
    moon = 1 - mu;
    const out = tubes.flatMap((steps) => {
      const tube = unpacked(steps, space, time);
      return [{ ...tube, tone: 'orange' }, { ...mirrored(tube), tone: 'violet' }];
    });
    span = Math.max(...out.map((p) => p.T));
    return out;
  }

  function palette() {
    const css = getComputedStyle(document.documentElement);
    const color = (name) => css.getPropertyValue(name).trim();
    return { orange: color('--color-accent'), violet: color('--color-mark'), text: color('--color-text') };
  }

  function fit() {
    const w = canvas.clientWidth, h = canvas.clientHeight, ratio = Math.min(devicePixelRatio || 1, 2);
    if (!w || !h) return;
    const scale = Math.min(h / (2 * HALF), 1.4 * w);
    const origin = Math.min(w / 2 - CX * scale, w - (moon + 0.22) * scale);
    view = { w, h, ratio, scale, origin };
    for (const p of paths) {
      for (let i = 0; i < p.t.length; i++) {
        p.px[2 * i] = origin + p.xy[2 * i] * scale;
        p.px[2 * i + 1] = h / 2 - p.xy[2 * i + 1] * scale;
      }
    }
    canvas.width = Math.round(w * ratio);
    canvas.height = Math.round(h * ratio);
    draw(true);
  }

  function after(p, u) {
    let lo = 1, hi = p.t.length - 1;
    while (lo < hi) {
      const mid = (lo + hi) >> 1;
      if (p.t[mid] > u) hi = mid;
      else lo = mid + 1;
    }
    return lo;
  }

  function point({ px, t }, i, u) {
    const k = Math.min(1, Math.max(0, (u - t[i - 1]) / (t[i] - t[i - 1] || 1)));
    return [px[2 * i - 2] + k * (px[2 * i] - px[2 * i - 2]), px[2 * i - 1] + k * (px[2 * i + 1] - px[2 * i - 1])];
  }

  function stroke(p, from, to) {
    const end = Math.min(to, p.T);
    if (end <= from) return;
    let i = after(p, from);
    pen.beginPath();
    pen.moveTo(...point(p, i, from));
    for (; p.t[i] < end; i++) pen.lineTo(p.px[2 * i], p.px[2 * i + 1]);
    pen.lineTo(...point(p, i, end));
    pen.stroke();
  }

  function draw(all) {
    if (!view) return;
    const { w, h, ratio, scale, origin } = view, now = clock === Infinity ? Infinity : (clock / SECONDS) * span;
    const line = Math.max(1 / ratio, (0.7 * scale) / 900);
    pen.setTransform(ratio, 0, 0, ratio, 0, 0);
    pen.lineJoin = 'round';
    if (all) {
      pen.clearRect(0, 0, w, h);
      pen.globalAlpha = 0.55;
      pen.fillStyle = colors.text;
      pen.beginPath();
      pen.arc(origin + moon * scale, h / 2, 2.6 * line, 0, 2 * Math.PI);
      pen.fill();
    }
    pen.lineWidth = line;
    pen.globalAlpha = 0.42;
    for (const p of paths) {
      pen.strokeStyle = colors[p.tone];
      stroke(p, all ? 0 : p.done, now);
      p.done = now;
    }
  }

  function tick(now) {
    clock += Math.min(0.1, (now - last) / 1000);
    last = now;
    if (clock >= SECONDS) clock = Infinity;
    draw(false);
    frame = clock === Infinity ? 0 : requestAnimationFrame(tick);
  }

  function run() {
    cancelAnimationFrame(frame);
    frame = 0;
    if (clock === Infinity || document.hidden) return;
    last = performance.now();
    frame = requestAnimationFrame(tick);
  }

  function seen() {
    try {
      const reloaded = performance.getEntriesByType('navigation')[0]?.type === 'reload';
      const before = sessionStorage.getItem(SEEN) !== null;
      sessionStorage.setItem(SEEN, '1');
      return before && !reloaded;
    } catch {
      return false;
    }
  }

  async function start() {
    try {
      paths = read(await (await fetch('/manifolds.json')).json());
    } catch {
      return;
    }
    colors = palette();
    if (seen() || still.matches) clock = Infinity;
    new ResizeObserver(fit).observe(canvas);
    document.addEventListener('visibilitychange', run);
    matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => {
      colors = palette();
      draw(true);
    });
    still.addEventListener('change', () => {
      if (still.matches) clock = Infinity;
      draw(true);
    });
    document.addEventListener('toggle', ({ target }) => {
      if (!target.open || clock === Infinity) return;
      clock = Infinity;
      draw(false);
    }, true);
    document.querySelector('a.home')?.addEventListener('click', (event) => {
      if (event.metaKey || event.ctrlKey || event.shiftKey) return;
      event.preventDefault();
      for (const fold of document.querySelectorAll('details[open]')) fold.open = false;
      scrollTo(0, 0);
      if (still.matches) return;
      clock = 0;
      draw(true);
      run();
    });
    fit();
    run();
  }

  if ('requestIdleCallback' in window) requestIdleCallback(start, { timeout: 600 });
  else setTimeout(start, 50);
})();
