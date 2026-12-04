// usage: node tools/transfer.mjs path/to/brand/transfer.js > brand/transfer.json
// we read the transfer of the logo from the brand folder of Tycho Talk, and we write it in the short form that
// backdrop.js draws

import { readFileSync } from 'node:fs';

const SPACE = 1e4;
const TIME = 100;
// in px, at the 750 px that the Earth-Moon distance takes on a wide screen, these are 0.15 for the path and 0.45
// for a hairline of a tube
const FINE = 2e-4;
const COARSE = 6e-4;

function load(file) {
  let data;
  new Function('Beeson', readFileSync(file, 'utf8'))({ trajectories: (d) => { data = d; } });
  return data;
}

// the centripetal Catmull-Rom spline through b and c, with the neighbors a and d. Tycho Talk draws the same curve
function spline(a, b, c, d, u) {
  const knot = (p, q) => Math.sqrt(Math.hypot(q[0] - p[0], q[1] - p[1])) || 1e-6;
  const t1 = knot(a, b), t2 = t1 + knot(b, c), t3 = t2 + knot(c, d), t = t1 + u * (t2 - t1);
  const mix = (p, q, ta, tb) => [0, 1].map((i) => ((tb - t) * p[i] + (t - ta) * q[i]) / (tb - ta));
  const a1 = mix(a, b, 0, t1), a2 = mix(b, c, t1, t2), a3 = mix(c, d, t2, t3);
  return mix(mix(a1, a2, 0, t2), mix(a2, a3, t1, t3), t1, t2);
}

function smooth(points, times) {
  const out = [[...points[0], times[0]]];
  for (let i = 0; i + 1 < points.length; i++) {
    const a = points[Math.max(i - 1, 0)], b = points[i], c = points[i + 1], d = points[Math.min(i + 2, points.length - 1)];
    const pieces = Math.min(24, Math.max(1, Math.ceil(Math.hypot(c[0] - b[0], c[1] - b[1]) / 0.002)));
    for (let k = 1; k <= pieces; k++) {
      const u = k / pieces;
      out.push([...(k < pieces ? spline(a, b, c, d, u) : c), times[i] + u * (times[i + 1] - times[i])]);
    }
  }
  return out;
}

// Ramer-Douglas-Peucker. a point is dropped when it is closer than the tolerance to the chord of its neighbors
function thin(points, tolerance) {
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
    if (far > tolerance) { keep[at] = 1; stack.push([i, at], [at, j]); }
  }
  return points.filter((_, k) => keep[k]);
}

// the first point is written whole and each later point as its step from the point before, in 1e-4 of the
// Earth-Moon distance and in hundredths of a second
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

const source = process.argv[2];
if (!source) throw new Error('give the path of brand/transfer.js of Tycho Talk');
const { families } = load(source);

const styles = [], paths = [];
for (const { points, t, piece, ...look } of families) {
  const key = JSON.stringify(look);
  let style = styles.findIndex((s) => JSON.stringify(s) === key);
  if (style < 0) style = styles.push(look) - 1;
  paths.push(`[${style},${packed(thin(smooth(points, t), look.weight < 1 ? COARSE : FINE)).join(',')}]`);
}

process.stdout.write(`{"space":${SPACE},"time":${TIME},\n"styles":${JSON.stringify(styles)},\n"paths":[\n${paths.join(',\n')}\n]}\n`);
