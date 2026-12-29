// Shared by the home page and the games: finds an Xbox or PlayStation controller
// and always returns it in the standard button order.
export const NAMES = {
  xbox: { label: 'Xbox controller', a: 'A', b: 'B', x: 'X', y: 'Y', lt: 'LT', rt: 'RT', lb: 'LB', rb: 'RB', menu: 'Menu button', view: 'View' },
  ps: { label: 'PlayStation controller', a: 'Cross', b: 'Circle', x: 'Square', y: 'Triangle', sign: { a: '✕', b: '○', x: '□', y: '△' }, lt: 'L2', rt: 'R2', lb: 'L1', rb: 'R1', menu: 'Options button', view: 'Create' },
};
const isPS = id => /054c|dualsense|dualshock|playstation|ps[345]|^wireless controller/i.test(id);
let last = -1;
export function readPad() {
  let all = [];
  try { all = [...navigator.getGamepads()].filter(g => g && g.connected && g.buttons.length >= 8 && g.axes.length >= 2); } catch { return null; }
  if (!all.length) { last = -1; return null; }
  // with several connected, follow the one being pressed
  const g = all.find(p => p.buttons.some(b => b.value > .4)) || all.find(p => p.index === last) || all[0];
  last = g.index;
  const kind = isPS(g.id) ? 'ps' : 'xbox';
  let v = g.buttons.map(b => b.value), axes = [...g.axes];
  if (g.mapping !== 'standard' && kind === 'ps' && g.axes.length >= 6) {
    // Firefox and some Bluetooth drivers: square, cross, circle, triangle; sticks on 0 1 2 5; d-pad as one axis
    const h = g.axes[9], dir = h === undefined || h > 1.1 || h < -1.1 ? -1 : Math.round((h + 1) * 3.5), r = v;
    v = [r[1], r[2], r[0], r[3], r[4], r[5], r[6], r[7], r[8], r[9], r[10], r[11],
      +[7, 0, 1].includes(dir), +[3, 4, 5].includes(dir), +[5, 6, 7].includes(dir), +[1, 2, 3].includes(dir)].map(n => n || 0);
    axes = [g.axes[0], g.axes[1], g.axes[2], g.axes[5]];
  }
  while (v.length < 16) v.push(0);
  while (axes.length < 4) axes.push(0);
  return { kind, names: NAMES[kind], v, axes, raw: g };
}
