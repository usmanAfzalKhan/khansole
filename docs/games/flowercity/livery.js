// Police paint jobs, drawn from photos of the real cars: Peel Regional Police (Brampton), OPP (Caledon), Halton (Georgetown).
// One picture per service: both sides, the hood and the back. people.js wraps it round the car.
import { sheetOf, once } from './lean.js';
import * as THREE from '../../vendor/three/three.module.min.js';
const TAU = Math.PI * 2;
const txt = (g, s, x, y, size, col, { w = 900, sx = 1, it = 0, font = 'Arial,Helvetica,sans-serif', line, lw = 0, al = 'center' } = {}) => { g.save(); g.translate(x, y); g.scale(sx, 1); g.font = `${it ? 'italic ' : ''}${w} ${size}px ${font}`; g.textAlign = al; g.textBaseline = 'middle'; if (line) { g.strokeStyle = line; g.lineWidth = lw; g.lineJoin = 'round'; g.strokeText(s, 0, 0); } g.fillStyle = col; g.fillText(s, 0, 0); g.restore(); };
const poly = (g, P, c) => { g.fillStyle = c; g.beginPath(); P.forEach((p, i) => i ? g.lineTo(...p) : g.moveTo(...p)); g.closePath(); g.fill(); };
const leaf = (g, x, y, r, a, c) => { g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = c; g.beginPath(); for (let i = 0; i < 10; i++) { const t = i / 10 * TAU - Math.PI / 2, q = i % 2 ? r * .45 : r; g.lineTo(Math.cos(t) * q, Math.sin(t) * q); } g.closePath(); g.fill(); g.restore(); };
// the Peel badge: a blue shield with a white edge, a wreath of gold maple leaves, a small green and gold shield and a red ribbon
export function crest(g, x, y, h) {
  const s = h / 200; g.save(); g.translate(x, y); g.scale(s, s); const shape = k => { g.beginPath(); g.moveTo(-68 * k, -92 * k); g.quadraticCurveTo(0, -104 * k, 68 * k, -92 * k); g.quadraticCurveTo(84 * k, -72 * k, 80 * k, -40 * k); g.quadraticCurveTo(70 * k, 40 * k, 34 * k, 84 * k); g.quadraticCurveTo(0, 104 * k, -34 * k, 84 * k); g.quadraticCurveTo(-70 * k, 40 * k, -80 * k, -40 * k); g.quadraticCurveTo(-84 * k, -72 * k, -68 * k, -92 * k); g.closePath(); };
  shape(1); g.fillStyle = '#fff'; g.fill(); shape(.95); g.fillStyle = '#0d5cab'; g.fill(); txt(g, 'PEEL REGIONAL', 0, -72, 17, '#fff', { w: 700 }); txt(g, 'POLICE', 0, -45, 36, '#fff');
  for (let i = 0; i < 14; i++) { const t = Math.PI * (.16 + i / 13 * 1.68) + Math.PI / 2 + Math.PI * .0; leaf(g, Math.cos(t - .001) * 44, 24 + Math.sin(t) * 44 * -1, 13, t, '#f2c21c'); } g.fillStyle = '#e9e4c8'; g.beginPath(); g.moveTo(-24, -8); g.lineTo(24, -8); g.lineTo(23, 22); g.quadraticCurveTo(16, 42, 0, 50); g.quadraticCurveTo(-16, 42, -23, 22); g.closePath(); g.fill(); g.save(); g.clip(); g.fillStyle = '#3d9a46'; g.fillRect(-24, -8, 24, 26); g.fillStyle = '#2f7f3a'; g.fillRect(0, 18, 24, 34); g.fillStyle = '#7fc4e8'; g.fillRect(-24, 18, 24, 34); g.restore(); g.strokeStyle = '#1c2a1c'; g.lineWidth = 2; g.strokeRect(-1, -8, 2, 56);
  poly(g, [[-58, 50], [-20, 64], [20, 64], [58, 50], [52, 70], [18, 82], [-18, 82], [-52, 70]], '#d8322a'); txt(g, 'REGION OF PEEL', 0, 71, 11, '#f6d64a', { w: 800 }); g.restore();
}
export function haltonCrest(g, x, y, h) { const s = h / 200; g.save(); g.translate(x, y); g.scale(s, s); poly(g, [[-66, -92], [66, -92], [72, -20], [44, 60], [0, 96], [-44, 60], [-72, -20]], '#d9b23a'); poly(g, [[-58, -84], [58, -84], [63, -20], [38, 54], [0, 86], [-38, 54], [-63, -20]], '#14171c'); txt(g, 'HALTON', 0, -62, 26, '#f3e6b0'); txt(g, 'POLICE', 0, 60, 18, '#f3e6b0'); g.fillStyle = '#2f7d46'; g.beginPath(); g.arc(0, 0, 34, 0, TAU); g.fill(); leaf(g, 0, 0, 26, 0, '#e8c74a'); g.restore(); }
function oppCrest(g, x, y, h) { const s = h / 200; g.save(); g.translate(x, y); g.scale(s, s); poly(g, [[-80, -60], [0, -92], [80, -60], [0, 92]], '#c99a35'); poly(g, [[-66, -52], [0, -78], [66, -52], [0, 72]], '#10131a'); txt(g, 'O.P.P.', 0, -34, 34, '#e9c25c'); leaf(g, 0, 14, 22, 0, '#c8282c'); g.restore(); }
const flag = (g, x, y, w) => { const h = w / 2; g.fillStyle = '#fff'; g.fillRect(x, y, w, h); g.fillStyle = '#d52b1e'; g.fillRect(x, y, w * .25, h); g.fillRect(x + w * .75, y, w * .25, h); leaf(g, x + w / 2, y + h / 2, h * .36, 0, '#d52b1e'); };
// px along: 204.8 per metre. px up: 189 per metre. X(z) is measured from the front of the car whichever side you look from
const PX = 204.8, PY = 340 / 1.8;
function side(g, y0, dir, fn) { g.save(); g.beginPath(); g.rect(0, y0, 1024, 340); g.clip(); const X = z => dir > 0 ? (2.5 - z) * PX : (z + 2.5) * PX, Y = y => y0 + (1.8 - y) * PY; fn({ X, Y, d: dir, P: (L, c) => poly(g, L.map(([z, y]) => [X(z), Y(y)]), c) }); g.restore(); }
const DRAW = {
  peel(g, n) {
    g.fillStyle = '#f3f4f3'; g.fillRect(0, 0, 1024, 1024); const B = '#1f56b4', N = '#17235e';
    for (const [y0, d] of [[0, 1], [340, -1]]) side(g, y0, d, ({ X, Y, P }) => {
      P([[2.45, .98], [2.0, .99], [1.52, .93], [1.52, .74], [1.95, .80], [2.45, .82]], B); P([[2.45, .79], [1.95, .77], [1.52, .71], [1.52, .685], [1.95, .745], [2.45, .765]], '#c8262d'); // the band over the front wheel
      P([[-.62, .80], [-1.2, .95], [-1.9, 1.05], [-2.4, 1.07], [-2.4, .90], [-1.9, .89], [-1.2, .79], [-.62, .66]], B); P([[-.62, .635], [-1.2, .765], [-1.9, .865], [-2.4, .875], [-2.4, .85], [-1.9, .84], [-1.2, .74], [-.62, .61]], '#c8262d'); // and rising to the tail lamp
      const x = (X(1.02) + X(-.58)) / 2; txt(g, 'POLICE', x, Y(.735), 66, N, { sx: 1.18, it: 1, line: '#f3f4f3', lw: 5 }); txt(g, '905-453-3311', x + d * 10, Y(.51), 20, N, { w: 700 }); txt(g, 'peelpolice.ca', X(-1.75), Y(.72), 15, N, { w: 700 });
      crest(g, X(1.27), Y(.86), 64); flag(g, X(-1.72) - 15, Y(1.0), 30); txt(g, n, X(-1.86), Y(1.42), 26, N, { w: 800 }); txt(g, n, X(2.22), Y(.62), 22, N, { w: 800 });
    });
    txt(g, 'POLICE', 256, 868, 84, N, { sx: 1.15, it: 1 }); poly(g, [[0, 916], [512, 916], [512, 932], [0, 932]], B); txt(g, n, 256, 960, 26, N, { w: 800 });
    // the back: badge and number on the hatch, POLICE under it, a red and blue strip along the bumper
    const Y = y => 680 + (1.8 - y) * 191; crest(g, 768, Y(1.0), 62); txt(g, n, 600, Y(1.02), 30, N, { w: 800 }); flag(g, 912, Y(1.05), 34); for (let i = 0; i < 24; i++) { g.fillStyle = i % 2 ? '#c8262d' : B; g.fillRect(512 + i * 21.4, Y(.6), 21.4, 12); }
  },
  opp(g, n) {
    g.fillStyle = '#0d0f13'; g.fillRect(0, 0, 1024, 1024); const Go = '#d6a43a';
    for (const [y0, d] of [[0, 1], [340, -1]]) side(g, y0, d, ({ X, Y, P }) => {
      P([[1.12, .2], [1.12, 1.16], [.85, 1.24], [.2, 1.76], [-.02, 1.76], [-.02, .2]], '#f2f2ef'); const x = X(.55); txt(g, 'O.P.P.', x, Y(.88), 62, Go, { font: 'Georgia,serif', line: '#14161b', lw: 7 }); txt(g, 'ontario.ca/opp', x, Y(.62), 16, '#23262c', { w: 700 }); txt(g, '1-888-310-1122', x, Y(.52), 16, '#23262c', { w: 700 });
      txt(g, 'POLICE', X(1.72), Y(.95), 32, Go, { sx: 1.2, it: 1 }); txt(g, 'POLICE', X(-1.55), Y(1.0), 40, Go, { sx: 1.25, it: 1 }); oppCrest(g, X(-.55), Y(.84), 58); txt(g, n, X(-2.0), Y(.78), 20, '#e8e8e4', { w: 700 });
    });
    txt(g, 'POLICE', 256, 868, 76, Go, { sx: 1.2, it: 1 }); const Y = y => 680 + (1.8 - y) * 191; txt(g, 'POLICE', 768, Y(1.0), 40, Go, { sx: 1.2, it: 1 }); txt(g, n, 930, Y(.86), 22, '#e8e8e4');
  },
  halton(g, n) {
    g.fillStyle = '#101318'; g.fillRect(0, 0, 1024, 1024);
    for (const [y0, d] of [[0, 1], [340, -1]]) side(g, y0, d, ({ X, Y, P }) => {
      P([[1.12, .2], [1.12, 1.16], [.85, 1.24], [.2, 1.76], [-.85, 1.76], [-1.02, 1.14], [-1.02, .82], [-.82, .56], [-.8, .2]], '#f3f3f1'); haltonCrest(g, X(.86), Y(.78), 82); const x = X(-.1); txt(g, 'HALTON', x - (d > 0 ? 26 : 26), Y(1.0), 38, '#14161b', { sx: 1.1 }); txt(g, 'POLICE', x, Y(.74), 62, '#14161b', { sx: 1.08 }); txt(g, '9-1-1', X(-1.7), Y(.98), 24, '#f3f3f1'); txt(g, n, X(1.72), Y(1.0), 22, '#f3f3f1');
    });
    txt(g, 'POLICE', 256, 868, 78, '#f3f3f1', { sx: 1.1 }); const Y = y => 680 + (1.8 - y) * 191; haltonCrest(g, 600, Y(.98), 60); txt(g, 'POLICE', 780, Y(1.0), 46, '#f3f3f1');
  },
};
const done = {};
export function livery(k) { if (done[k]) return done[k]; const c = sheetOf(1024, 1024); DRAW[k](c.getContext('2d'), { peel: '243', opp: '5-154', halton: '3270' }[k]); const t = done[k] = once(new THREE.CanvasTexture(c)); t.flipY = false; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }
// which service covers a place
export const service = r => r === 'caledon' ? 'opp' : r === 'georgetown' ? 'halton' : 'peel';
