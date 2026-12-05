const MU = 0.01215058560962404;
const H = 0.004;
const NEAR = 0.15;
const EARTH_RADIUS = 0.0166;
const MOON_RADIUS = 0.0045;
const AMPLITUDES = [0.0313, 0.0408];
const PHASES = 14;
const KICK = 1e-5;
const SPAN = 14;
const BOX = { left: -1.8, right: 2.15, top: 1.35 };
const SPACE = 1e4;
const TIME = 1e3;
const TOLERANCE = 3e-4;
const GAP = 0.12;

function accel([x, y, vx, vy]) {
  const dx1 = x + MU, dx2 = x - 1 + MU;
  const r1 = Math.hypot(dx1, y), r2 = Math.hypot(dx2, y);
  const k1 = (1 - MU) / r1 ** 3, k2 = MU / r2 ** 3;
  return { d: [vx, vy, 2 * vy + x - k1 * dx1 - k2 * dx2, -2 * vx + y - k1 * y - k2 * y], near: r2 < r1 ? r2 : 0.4 * r1 };
}

function step(s) {
  const { d: k1, near } = accel(s), dt = H * Math.min(1, near / NEAR);
  const at = (k, f) => s.map((v, i) => v + f * dt * k[i]);
  const k2 = accel(at(k1, 0.5)).d, k3 = accel(at(k2, 0.5)).d, k4 = accel(at(k3, 1)).d;
  return { s: s.map((v, i) => v + (dt / 6) * (k1[i] + 2 * k2[i] + 2 * k3[i] + k4[i])), dt };
}

function lagrange(n) {
  let x = 1 - MU + (n === 1 ? -1 : 1) * Math.cbrt(MU / 3);
  for (let i = 0; i < 30; i++) {
    const d1 = x + MU, d2 = x - 1 + MU;
    const f = x - ((1 - MU) * Math.sign(d1)) / d1 ** 2 - (MU * Math.sign(d2)) / d2 ** 2;
    x -= f / (1 + (2 * (1 - MU)) / Math.abs(d1) ** 3 + (2 * MU) / Math.abs(d2) ** 3);
  }
  return x;
}

function crossing(x0, vy0) {
  let s = [x0, 0, 0, vy0], t = 0;
  for (;;) {
    const next = step(s);
    t += next.dt;
    if (t > 0.3 && next.s[1] > 0 !== s[1] > 0) {
      const back = -next.s[1] / next.s[3], { d } = accel(next.s);
      return { vx: next.s[2] + back * d[2], t: t + back };
    }
    s = next.s;
    if (t > 6) throw new Error('the orbit did not come back to the axis');
  }
}

function lyapunov(n, amplitude) {
  const xL = lagrange(n), sign = n === 1 ? -1 : 1;
  const d1 = Math.abs(xL + MU), d2 = Math.abs(xL - 1 + MU);
  const c2 = (1 - MU) / d1 ** 3 + MU / d2 ** 3, w2 = (2 - c2 + Math.sqrt(9 * c2 * c2 - 8 * c2)) / 2;
  const sizes = [];
  for (let a = 0.003; a < amplitude; a *= 1.2) sizes.push(a);
  sizes.push(amplitude);
  const members = [];
  for (const a of sizes) {
    const x0 = xL + sign * a, m = members.length;
    let v = m < 2 ? ((xL - x0) * (w2 + 1 + 2 * c2)) / 2 : members[m - 1].vy + ((members[m - 1].vy - members[m - 2].vy) * (x0 - members[m - 1].x0)) / (members[m - 1].x0 - members[m - 2].x0);
    let w = v * (1 + 1e-4), fv = crossing(x0, v), fw = crossing(x0, w);
    for (let i = 0; i < 40 && Math.abs(fw.vx) > 1e-12; i++) {
      const next = w - (fw.vx * (w - v)) / (fw.vx - fv.vx);
      [v, fv, w] = [w, fw, next];
      fw = crossing(x0, w);
    }
    members.push({ x0, vy: w, T: 2 * fw.t });
  }
  const { x0, vy, T } = members.at(-1);
  const states = [], times = [];
  let s = [x0, 0, 0, vy], t = 0;
  while (t < T) {
    states.push(s);
    times.push(t);
    const next = step(s);
    s = next.s;
    t += next.dt;
  }
  return { states, times, T };
}

function tube(s0, sign, T) {
  const speed = Math.hypot(s0[2], s0[3]);
  let s = [s0[0], s0[1], s0[2] + (sign * KICK * s0[2]) / speed, s0[3] + (sign * KICK * s0[3]) / speed], t = 0;
  const points = [[s[0], s[1], 0]];
  while (t < T) {
    const next = step(s);
    s = next.s;
    t += next.dt;
    points.push([s[0], s[1], t]);
    const [x, y] = s;
    if (Math.hypot(x + MU, y) < EARTH_RADIUS || Math.hypot(x - 1 + MU, y) < MOON_RADIUS) return { points, ends: false };
    if (x < BOX.left || x > BOX.right || Math.abs(y) > BOX.top) return { points, ends: false };
  }
  return { points, ends: true };
}

function thin(points) {
  const keep = new Uint8Array(points.length);
  keep[0] = keep[points.length - 1] = 1;
  const stack = [[0, points.length - 1]];
  while (stack.length) {
    const [i, j] = stack.pop();
    const dx = points[j][0] - points[i][0], dy = points[j][1] - points[i][1], chord = Math.hypot(dx, dy);
    let far = 0, at = -1;
    for (let k = i + 1; k < j; k++) {
      const ex = points[k][0] - points[i][0], ey = points[k][1] - points[i][1];
      const off = chord ? Math.abs(ex * dy - ey * dx) / chord : Math.hypot(ex, ey);
      if (off > far) { far = off; at = k; }
    }
    if (far <= TOLERANCE && points[j][2] - points[i][2] > GAP) at = (i + j) >> 1;
    if (at > i && (far > TOLERANCE || points[j][2] - points[i][2] > GAP)) { keep[at] = 1; stack.push([i, at], [at, j]); }
  }
  return points.filter((_, k) => keep[k]);
}

function packed(points) {
  const out = [];
  let last = [0, 0, 0];
  for (const [x, y, t] of points) {
    const now = [Math.round(x * SPACE), Math.round(y * SPACE), Math.round(t * TIME)];
    out.push(now[0] - last[0], now[1] - last[1], now[2] - last[2]);
    last = now;
  }
  return out;
}

const orbits = [], tubes = [];
for (const n of [1, 2]) {
  const { states, times, T } = lyapunov(n, AMPLITUDES[n - 1]);
  orbits.push(packed(thin([...states.map(([x, y], i) => [x, y, times[i]]), [states[0][0], states[0][1], T]])));
  for (let k = 0; k < PHASES; k++) {
    for (const sign of [1, -1]) {
      const { points, ends } = tube(states[Math.floor((k / PHASES) * states.length)], sign, SPAN);
      tubes.push([ends ? 1 : 0, ...packed(thin(points))]);
    }
  }
}

const rows = (list) => list.map((row) => `[${row.join(',')}]`).join(',\n');
process.stdout.write(`{"space":${SPACE},"time":${TIME},"mu":${MU},"points":[${lagrange(1)},${lagrange(2)}],\n"orbits":[\n${rows(orbits)}\n],\n"tubes":[\n${rows(tubes)}\n]}\n`);
