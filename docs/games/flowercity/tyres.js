// How a car holds the road.
export function tyres(p) {
  // front and rear axle each grip, slip and let go. Everything to the right is positive. Speeds in metres a second
  const { abs, min, max, tanh, atan2, tan, cos, sin } = Math, { l, side, hand, gas, rwd, ax } = p, L = l * .57, a = L * .5, k2 = a * a * 1.3, n = 4, h = p.dt / n; let { f, s, w } = p; const v0 = abs(f);
  if (f < 0 || v0 < 1.2) { const d = p.st * .74, want = f * tan(d) / L, k = 1 - Math.exp(-p.dt * 16); w += (want - w) * k; s *= Math.exp(-p.dt * (hand ? 4 : 14)); return { f, s, w, ro: 0, d }; }
  const shift = max(-.22, min(.22, ax * .02)), gF = side * .5 * (1 - shift) * (hand ? 1.05 : 1), gR = side * .5 * (1 + shift * .55) * (hand ? .42 : 1 - rwd * gas * .46 * min(1, abs(p.st) * 1.3) * (v0 < 26 ? 1 : .4)) * 1.06, bite = x => { const u = abs(x) / .1; return tanh(1.25 * u) * (1 - .16 * min(1, max(0, (u - 1.6) / 5))) * (x < 0 ? -1 : 1); };
  const most = min(.74, L * side * .98 / max(f * f, 1) + .1), beta = atan2(s, max(f, 3)), help = abs(beta) > .1 ? (abs(beta) - .1) * (beta < 0 ? -1 : 1) * .8 : 0, d = max(-.85, min(.85, p.st * most + help)); let ro = 0;
  for (let i = 0; i < n; i++) { const u = max(f, 2.2), xF = bite(atan2(s + a * w, u) - d), xR = bite(atan2(s - a * w, u)), F = -gF * xF, R = -gR * xR; s += (F * cos(d) + R) * h; w += a * (F * cos(d) - R) / k2 * h; w -= w * (hand ? 1.1 : 1.6) * h; f += F * sin(d) * .45 * h * -1 * (F * d > 0 ? 1 : 0); ro = abs(atan2(s - a * w, u)); }
  return { f, s, w, ro, d };
}
