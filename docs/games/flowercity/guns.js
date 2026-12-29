// Weapon pictures for the wheel and the corner of the screen. Each one is drawn from simple shapes in a 100 x 50 box.
const R = (h, x, y, w, t, a = 0) => { h.save(); h.translate(x, y); h.rotate(a); h.fillRect(0, 0, w, t); h.restore(); };
const P = (h, ...p) => { h.beginPath(); for (let i = 0; i < p.length; i += 2) i ? h.lineTo(p[i], p[i + 1]) : h.moveTo(p[i], p[i + 1]); h.closePath(); h.fill(); };
const ART = {
  fist: h => { h.beginPath(); h.roundRect(30, 12, 34, 28, 9); h.fill(); h.beginPath(); h.roundRect(58, 17, 20, 19, 4); h.fill(); h.globalCompositeOperation = 'destination-out'; for (const x of [38, 46, 54]) h.fillRect(x, 11, 1.8, 14); h.fillRect(34, 26, 26, 1.8); h.globalCompositeOperation = 'source-over'; },
  bat: h => { h.save(); h.translate(50, 25); h.rotate(-.5); h.beginPath(); h.roundRect(-40, -6, 54, 12, 4); h.fill(); h.beginPath(); h.roundRect(13, -2.6, 28, 5.2, 2.5); h.fill(); h.restore(); },
  pistol: h => { P(h, 22, 13, 76, 13, 78, 24, 22, 24); P(h, 60, 24, 76, 24, 82, 43, 67, 43); R(h, 48, 24, 2.4, 9); R(h, 48, 31, 14, 2.4); R(h, 24, 10, 3, 3); },
  revolver: h => { P(h, 14, 14, 56, 14, 56, 20, 14, 20); h.beginPath(); h.roundRect(48, 12, 18, 14, 4); h.fill(); P(h, 62, 13, 74, 16, 86, 40, 74, 43, 66, 26); R(h, 52, 26, 2.4, 8); R(h, 52, 32, 14, 2.4); R(h, 15, 11, 3, 3); },
  smg: h => { P(h, 24, 13, 72, 13, 72, 25, 24, 25); R(h, 12, 16, 14, 4); P(h, 40, 25, 49, 25, 46, 45, 37, 45); P(h, 60, 25, 69, 25, 74, 41, 65, 41); R(h, 72, 14, 18, 3.4); R(h, 87, 14, 4, 15); },
  shotgun: h => { R(h, 4, 17, 58, 4); R(h, 10, 22, 42, 4); h.beginPath(); h.roundRect(22, 20, 20, 8, 2); h.fill(); P(h, 54, 15, 70, 15, 96, 26, 96, 37, 70, 26, 54, 26); },
  rifle: h => { R(h, 3, 18, 26, 3); P(h, 26, 15, 68, 15, 68, 25, 26, 25); P(h, 44, 25, 53, 25, 47, 43, 38, 41); P(h, 61, 25, 68, 25, 73, 39, 65, 39); P(h, 68, 16, 96, 17, 96, 31, 70, 23); R(h, 46, 10, 16, 3.4); R(h, 9, 13, 2.6, 6); },
  lmg: h => { R(h, 2, 17, 32, 4); P(h, 28, 12, 72, 12, 72, 25, 28, 25); h.beginPath(); h.roundRect(40, 26, 19, 15, 3); h.fill(); P(h, 64, 25, 71, 25, 75, 40, 67, 40); P(h, 72, 14, 97, 15, 97, 30, 72, 24); R(h, 12, 21, 2.4, 18, .35); R(h, 14, 21, 2.4, 18, -.35); },
  sniper: h => { R(h, 1, 19, 44, 2.8); P(h, 38, 17, 70, 17, 70, 25, 38, 25); h.beginPath(); h.roundRect(42, 8, 26, 6, 2.5); h.fill(); R(h, 48, 13, 3, 5); R(h, 60, 13, 3, 5); P(h, 66, 18, 97, 21, 97, 33, 84, 32, 78, 27, 66, 27); R(h, 16, 21, 2.2, 17, .3); },
  rocket: h => { h.beginPath(); h.roundRect(14, 14, 74, 10, 3); h.fill(); P(h, 14, 14, 3, 11, 3, 27, 14, 24); P(h, 88, 14, 97, 11, 97, 27, 88, 24); P(h, 46, 24, 54, 24, 57, 40, 49, 40); P(h, 64, 24, 71, 24, 74, 37, 67, 37); R(h, 40, 7, 8, 7); },
};
export const SLOTS = ['fist', 'pistol', 'smg', 'rifle', 'lmg', 'rocket', 'sniper', 'shotgun', 'revolver', 'bat'];
const cache = {};
// draws weapon k with its middle at x, y
export function gunPic(h, k, x, y, w, c = '#fff', a = 1) {
  const id = k + c; let p = cache[id]; if (!p) { p = cache[id] = document.createElement('canvas'); p.width = 300; p.height = 150; const q = p.getContext('2d'); q.scale(3, 3); q.fillStyle = c; (ART[k] || ART.fist)(q); }
  const g = h.globalAlpha; h.globalAlpha = g * a; h.drawImage(p, x - w / 2, y - w / 4, w, w / 2); h.globalAlpha = g;
}
