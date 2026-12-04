// the backdrop is the low-thrust transfer that the logo of the group shows, from an orbit about the Earth to an
// orbit about the Moon through the halo orbit at L1. we trace it once in 20 s, as on the title slide of Tycho Talk
(() => {
  const canvas = document.querySelector('canvas.backdrop');
  const pen = canvas?.getContext('2d');
  if (!pen) return;

  const SECONDS = 20;
  const COLUMN = 1072;
  const SEEN = 'backdrop-traced';
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  const tubes = document.createElement('canvas');
  const tubePen = tubes.getContext('2d');

  let paths = [], view = null, colors = {}, clock = 0, frame = 0, last = 0;

  function read({ space, time, styles, paths: packed }) {
    return packed.map(([style, ...steps]) => {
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
      return { ...styles[style], xy, t, T: t[n - 1], px: new Float32Array(2 * n), done: 0 };
    });
  }

  function palette() {
    const css = getComputedStyle(document.documentElement);
    return { orange: css.getPropertyValue('--color-accent').trim(), violet: css.getPropertyValue('--color-mark').trim() };
  }

  // the Earth is at the middle of the page, under the text. on a wide screen the Moon is in the right margin, and
  // at any size the whole path is inside the viewport
  function fit() {
    const w = canvas.clientWidth, h = canvas.clientHeight, ratio = Math.min(devicePixelRatio || 1, 2);
    if (!w || !h) return;
    const column = Math.min(w, COLUMN), margin = (w - column) / 2;
    const wide = margin > 120 ? (column / 2 + 0.55 * margin) / 0.95 : Infinity;
    const scale = Math.min(wide, (w / 2 - 10) / 1.1, (h / 2 - 12) / 0.7);
    view = { w, h, ratio, unit: Math.max(0.6, Math.min(1, scale / 500)) };
    for (const p of paths) {
      for (let i = 0; i < p.t.length; i++) {
        p.px[2 * i] = w / 2 + p.xy[2 * i] * scale;
        p.px[2 * i + 1] = h / 2 - (p.xy[2 * i + 1] + 0.09) * scale;
      }
    }
    for (const c of [canvas, tubes]) {
      c.width = Math.round(w * ratio);
      c.height = Math.round(h * ratio);
    }
    draw(true);
  }

  // the first point of a path after the time u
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

  // the piece of a path between two of its times. it is one stroke where the path is opaque, and one stroke per
  // segment after the time `fade`, from which the opacity falls to zero at the last point
  function stroke(c, p, from, to) {
    const end = Math.min(to, p.T);
    if (end <= from) return;
    const first = after(p, from);
    let [x, y] = point(p, first, from), u = from;
    c.beginPath();
    c.moveTo(x, y);
    for (let i = first; i < p.t.length; i++) {
      const stop = p.t[i] >= end, v = stop ? end : p.t[i];
      const [nx, ny] = stop ? point(p, i, end) : [p.px[2 * i], p.px[2 * i + 1]];
      const mid = (u + v) / 2;
      if (p.fade < mid) {
        c.stroke();
        c.globalAlpha = p.alpha * ((p.T - mid) / (p.T - p.fade)) ** 2;
        c.beginPath();
        c.moveTo(x, y);
        c.lineTo(nx, ny);
        c.stroke();
        c.globalAlpha = p.alpha;
        c.beginPath();
        c.moveTo(nx, ny);
      } else c.lineTo(nx, ny);
      [x, y, u] = [nx, ny, v];
      if (stop) break;
    }
    c.stroke();
  }

  // the hairlines of the tubes are kept on a canvas of their own, to which we add in each frame only what is new.
  // the path and its head are few points, hence they are drawn again in each frame
  function draw(all) {
    if (!view) return;
    const { w, h, ratio, unit } = view;
    tubePen.setTransform(ratio, 0, 0, ratio, 0, 0);
    if (all) tubePen.clearRect(0, 0, w, h);
    pen.setTransform(ratio, 0, 0, ratio, 0, 0);
    pen.clearRect(0, 0, w, h);
    pen.lineCap = pen.lineJoin = tubePen.lineJoin = 'round';

    for (const p of paths) {
      if (p.weight >= 1) continue;
      const u = clock - p.start;
      tubePen.strokeStyle = colors[p.tone];
      tubePen.lineWidth = p.weight * unit;
      tubePen.globalAlpha = p.alpha;
      stroke(tubePen, p, all ? 0 : p.done, u);
      p.done = Math.max(0, u);
    }
    pen.drawImage(tubes, 0, 0, w, h);

    for (const p of paths) {
      if (p.weight < 1) continue;
      const u = clock - p.start;
      pen.strokeStyle = pen.fillStyle = pen.shadowColor = colors[p.tone];
      pen.shadowBlur = p.glow ? 6 * unit * ratio : 0;
      pen.lineWidth = p.weight * unit;
      stroke(pen, p, 0, u);
      if (u > 0 && u < p.T) {
        const [x, y] = point(p, after(p, u), u);
        pen.beginPath();
        pen.arc(x, y, p.head * unit, 0, 2 * Math.PI);
        pen.fill();
      }
    }
    pen.shadowBlur = 0;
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

  // a visitor who comes back to the page in the same tab finds the backdrop complete, and a reload traces it again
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
      paths = read(await (await fetch('/brand/transfer.json')).json());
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
    // the trace is completed when the reader opens a preview, hence it does not run beside the page of the preview.
    // a toggle event does not bubble, and it is heard here while it is captured
    document.addEventListener('toggle', ({ target }) => {
      if (!target.open || clock === Infinity) return;
      clock = Infinity;
      draw(false);
    }, true);
    fit();
    run();
  }

  if ('requestIdleCallback' in window) requestIdleCallback(start, { timeout: 600 });
  else setTimeout(start, 50);
})();
