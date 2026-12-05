(() => {
  const canvas = document.querySelector('canvas.backdrop');
  const pen = canvas?.getContext('2d');
  if (!pen) return;

  const SECONDS = 18;
  const COLUMN = 1072;
  const SEEN = 'backdrop-traced';
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  const pool = document.createElement('canvas');
  const poolPen = pool.getContext('2d');

  let paths = [], bodies = [], view = null, colors = {}, span = 0, clock = 0, frame = 0, last = 0;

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

  function read({ space, time, mu, points, orbits, tubes }) {
    bodies = [[-mu, 5], [1 - mu, 2.6], [points[0], 1.6], [points[1], 1.6]];
    const out = orbits.map((steps) => ({ ...unpacked(steps, space, time), tone: 'text', alpha: 0.8, weight: 1.3, thick: true }));
    for (const [ends, ...steps] of tubes) {
      const tube = unpacked(steps, space, time), fade = ends ? 0.3 * tube.T : 0;
      out.push({ ...tube, tone: 'orange', alpha: 0.42, weight: 1, tail: fade });
      out.push({ ...mirrored(tube), tone: 'violet', alpha: 0.42, weight: 1, lead: fade });
    }
    span = Math.max(...out.map((p) => p.T));
    return out;
  }

  function palette() {
    const css = getComputedStyle(document.documentElement);
    const color = (name) => css.getPropertyValue(name).trim();
    return { orange: color('--color-accent'), violet: color('--color-mark'), text: color('--color-text'), body: color('--color-subtle') };
  }

  function fit() {
    const w = canvas.clientWidth, h = canvas.clientHeight, ratio = Math.min(devicePixelRatio || 1, 2);
    if (!w || !h) return;
    const margin = (w - Math.min(w, COLUMN)) / 2, tall = h / 2.5;
    const beside = Math.min(w / 2 - margin / 2, (w / 2 - 8) / 1.21), wide = margin > 120 && beside >= tall;
    const scale = wide ? beside : Math.max(Math.min(1.75 * w, 600), tall);
    const origin = w / 2 - bodies[wide ? 0 : 1][0] * scale;
    view = { w, h, ratio, scale, origin };
    for (const p of paths) {
      for (let i = 0; i < p.t.length; i++) {
        p.px[2 * i] = origin + p.xy[2 * i] * scale;
        p.px[2 * i + 1] = h / 2 - p.xy[2 * i + 1] * scale;
      }
    }
    for (const c of [canvas, pool]) {
      c.width = Math.round(w * ratio);
      c.height = Math.round(h * ratio);
    }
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

  function shade(p, u) {
    return Math.min(1, p.lead ? u / p.lead : 1, p.tail ? (p.T - u) / p.tail : 1) ** 2;
  }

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
      const k = shade(p, (u + v) / 2);
      if (k < 1) {
        c.stroke();
        c.globalAlpha = p.alpha * k;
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

  function draw(all) {
    if (!view) return;
    const { w, h, ratio, scale, origin } = view, now = clock === Infinity ? Infinity : (clock / SECONDS) * span;
    poolPen.setTransform(ratio, 0, 0, ratio, 0, 0);
    if (all) poolPen.clearRect(0, 0, w, h);
    pen.setTransform(ratio, 0, 0, ratio, 0, 0);
    pen.clearRect(0, 0, w, h);
    pen.lineCap = pen.lineJoin = poolPen.lineJoin = 'round';

    for (const p of paths) {
      if (p.thick) continue;
      poolPen.strokeStyle = colors[p.tone];
      poolPen.lineWidth = p.weight;
      poolPen.globalAlpha = p.alpha;
      stroke(poolPen, p, all ? 0 : p.done, now);
      p.done = now;
    }
    pen.drawImage(pool, 0, 0, w, h);

    pen.fillStyle = colors.body;
    for (const [x, radius] of bodies) {
      pen.beginPath();
      pen.arc(origin + x * scale, h / 2, radius, 0, 2 * Math.PI);
      pen.fill();
    }

    for (const p of paths) {
      pen.strokeStyle = pen.fillStyle = colors[p.tone];
      if (p.thick) {
        pen.lineWidth = p.weight;
        pen.globalAlpha = p.alpha;
        stroke(pen, p, 0, now);
      }
      if (now > 0 && now < p.T) {
        const [x, y] = point(p, after(p, now), now);
        pen.globalAlpha = Math.min(1, 2 * p.alpha * shade(p, now));
        pen.beginPath();
        pen.arc(x, y, p.thick ? 2.2 : 1.4, 0, 2 * Math.PI);
        pen.fill();
      }
    }
    pen.globalAlpha = 1;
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
    fit();
    run();
  }

  if ('requestIdleCallback' in window) requestIdleCallback(start, { timeout: 600 });
  else setTimeout(start, 50);
})();
