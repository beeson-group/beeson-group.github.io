// the drawing behind the page is made of three families of planar periodic orbits of the CR3BP in the
// Earth-Moon rotating frame: the Lyapunov families about the libration points L1 and L2, and the distant
// retrograde orbits about the Moon. this script computes them and prints orbits.svg, in nondimensional
// units scaled by 1000. run it with `node tools/orbits.mjs > orbits.svg`. Node is the only requirement

// MU is the Earth-Moon mass ratio, to the precision of a textbook table
const MU = 0.01215;

// the state s is x, y, vx, vy, and deriv returns its time derivative
function deriv([x, y, vx, vy]) {
  const r1 = Math.hypot(x + MU, y) ** 3;
  const r2 = Math.hypot(x - 1 + MU, y) ** 3;
  return [
    vx,
    vy,
    2 * vy + x - ((1 - MU) * (x + MU)) / r1 - (MU * (x - 1 + MU)) / r2,
    -2 * vx + y - ((1 - MU) * y) / r1 - (MU * y) / r2,
  ];
}

function rk4(s, h) {
  const add = (a, b, c) => a.map((v, i) => v + c * b[i]);
  const k1 = deriv(s);
  const k2 = deriv(add(s, k1, h / 2));
  const k3 = deriv(add(s, k2, h / 2));
  const k4 = deriv(add(s, k3, h));
  return s.map((v, i) => v + (h / 6) * (k1[i] + 2 * k2[i] + 2 * k3[i] + k4[i]));
}

// the step is shortened near either body, hence a close passage of the Moon stays accurate
function stepSize(s) {
  const d = Math.min(Math.hypot(s[0] - 1 + MU, s[1]), Math.hypot(s[0] + MU, s[1]));
  return Math.min(2e-3, 2e-3 * (d / 0.1) ** 1.5);
}

// integrates from a perpendicular crossing of the x-axis at x0 to the next crossing of the x-axis.
// returns the state at this crossing as end, and the points passed on the way as path
function halfOrbit(x0, vy0) {
  let s = [x0, 0, 0, vy0];
  const path = [[x0, 0]];
  for (let n = 0; n < 2e6; n++) {
    const h = stepSize(s);
    const next = rk4(s, h);
    if (n > 5 && s[1] * next[1] < 0) {
      // the crossing lies inside the last step, and bisection on the length of this step locates it
      let lo = 0;
      let hi = h;
      for (let i = 0; i < 60; i++) {
        const mid = (lo + hi) / 2;
        if (rk4(s, mid)[1] * s[1] > 0) lo = mid;
        else hi = mid;
      }
      const end = rk4(s, hi);
      path.push([end[0], 0]);
      return { end, path };
    }
    s = next;
    path.push([s[0], s[1]]);
  }
  throw new Error('the orbit did not return to the x-axis');
}

// an orbit that is symmetric about the x-axis crosses it at a right angle twice. hence Newton's method
// changes vy0 until vx is zero at the second crossing, with the slope taken by a finite difference.
// the tolerance on vx is above the error of the fixed-step integrator, which is near 1e-10
function correct(x0, guess) {
  let vy0 = guess;
  for (let i = 0; i < 40; i++) {
    const f = halfOrbit(x0, vy0).end[2];
    if (Math.abs(f) < 1e-8) return vy0;
    const d = 1e-6;
    const slope = (halfOrbit(x0, vy0 + d).end[2] - f) / d;
    vy0 -= Math.max(-0.05, Math.min(0.05, f / slope));
  }
  throw new Error(`the corrector did not converge at x0 = ${x0}`);
}

// continues a family through the crossings x0 given in crossings. the guess of vy0 for each member is
// extrapolated from the two members before it. firstGuess(x0) serves the first member, and the second
// member takes it scaled by the correction that the first member needed. the corrector can land on a
// member of another family that passes through the same x0, hence the second crossing of each member
// has to lie between lo and hi
function family(crossings, firstGuess, [lo, hi]) {
  const members = [];
  for (const x0 of crossings) {
    const n = members.length;
    let guess = firstGuess(x0);
    if (n === 1) guess *= members[0].vy0 / firstGuess(members[0].x0);
    if (n > 1) {
      const [a, b] = members.slice(-2);
      guess = b.vy0 + ((b.vy0 - a.vy0) * (x0 - b.x0)) / (b.x0 - a.x0);
    }
    const vy0 = correct(x0, guess);
    const { end, path } = halfOrbit(x0, vy0);
    if (end[0] < lo || end[0] > hi) throw new Error(`the member at x0 = ${x0} left its family`);
    members.push({ x0, vy0, path });
  }
  return members;
}

// a collinear libration point is a root of the acceleration along x of a particle at rest on the x-axis
function libration(lo, hi) {
  for (let i = 0; i < 80; i++) {
    const mid = (lo + hi) / 2;
    if (deriv([lo, 0, 0, 0])[2] * deriv([mid, 0, 0, 0])[2] <= 0) hi = mid;
    else lo = mid;
  }
  return (lo + hi) / 2;
}

const moon = 1 - MU;
const L1 = libration(0.7, 0.9);
const L2 = libration(1.05, 1.3);
const range = (n, f) => Array.from({ length: n }, (_, i) => f(i / (n - 1)));

// the linear motion about a collinear libration point at x = L is an ellipse, on which vy0 at the
// crossing x0 is (w^2 + 1 + 2 c2) / 2 times L - x0, where c2 is the sum below and w the planar frequency
function linear(L) {
  const c2 = (1 - MU) / Math.abs(L + MU) ** 3 + MU / Math.abs(L - 1 + MU) ** 3;
  const w2 = (2 - c2 + Math.sqrt(9 * c2 * c2 - 8 * c2)) / 2;
  return (x0) => ((w2 + 1 + 2 * c2) / 2) * (L - x0);
}

// each family starts from the crossing on the Earth side of its center, where vy0 is positive. the
// first guesses are the linear motion about a libration point and the circular speed about the Moon
const lyapunov1 = family(range(12, (t) => L1 - 0.004 - 0.038 * t ** 1.2), linear(L1), [L1, moon]);
const lyapunov2 = family(range(11, (t) => L2 - 0.004 - 0.095 * t ** 1.2), linear(L2), [L2, 1.3]);
const circular = (x0) => Math.sqrt(MU / (moon - x0)) + moon - x0;
const dro = family(range(16, (t) => moon - 0.045 - 0.6 * t ** 1.5), circular, [moon, 2]);

// keeps the points of a path that lie farther than tolerance from the chord between the points kept
// around them, which is the method of Ramer, Douglas, and Peucker, and keeps the file small
function thin(points, tolerance) {
  const keep = new Uint8Array(points.length);
  keep[0] = keep[points.length - 1] = 1;
  const spans = [[0, points.length - 1]];
  while (spans.length) {
    const [i, j] = spans.pop();
    const [ax, ay] = points[i];
    const [bx, by] = points[j];
    const chord = Math.hypot(bx - ax, by - ay) || 1;
    let far = -1;
    let most = tolerance;
    for (let k = i + 1; k < j; k++) {
      const d = Math.abs((bx - ax) * (points[k][1] - ay) - (by - ay) * (points[k][0] - ax)) / chord;
      if (d > most) [far, most] = [k, d];
    }
    if (far > 0) spans.push([i, far], [far, j]) && (keep[far] = 1);
  }
  return points.filter((_, k) => keep[k]);
}

// the lower half of an orbit is the mirror image of the upper half
function pathData(path) {
  const half = thin(path, 2e-4);
  const whole = [...half, ...half.slice(1, -1).reverse().map(([x, y]) => [x, -y])];
  const unit = (v) => (v * 1000).toFixed(1).replace(/\.0$/, '');
  return 'M' + whole.map(([x, y]) => `${unit(x)} ${unit(-y)}`).join('L') + 'Z';
}

if (process.argv.includes('--check')) {
  for (const [name, members] of Object.entries({ lyapunov1, lyapunov2, dro }))
    for (const m of members) {
      const right = Math.max(...m.path.map((p) => p[0]));
      const top = Math.max(...m.path.map((p) => Math.abs(p[1])));
      console.error(name, m.x0.toFixed(4), m.vy0.toFixed(5), right.toFixed(4), top.toFixed(4), pathData(m.path).length);
    }
  console.error('L1', L1, 'L2', L2);
}

const group = (name, members) =>
  `<g class="${name}">${members.map((m) => `<path d="${pathData(m.path)}"/>`).join('')}</g>`;

// the colors are the violet and the orange of the logo of the group, and the gray of the Moon is
// legible on a light and on a dark page alike. the Earth, at x = -MU, is to the left of the frame
process.stdout.write(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="40 -720 1800 1440" fill="none" stroke-width="1.2">
<style>.lyapunov1,.lyapunov2{stroke:#c94fe6}.dro{stroke:#f08050}.body{fill:#888}path{vector-effect:non-scaling-stroke}</style>
${group('lyapunov1', lyapunov1)}
${group('lyapunov2', lyapunov2)}
${group('dro', dro)}
<circle class="body" cx="${(moon * 1000).toFixed(1)}" cy="0" r="3.5"/>
</svg>
`);
