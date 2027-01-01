// The radio wheel: hold the radio button in the car, point at a station, let go.
const { PI, sin, cos, atan2, hypot, min } = Math;
export const LOOK = { 0: ['Off', '#7d858c'], 1: ['Slow Sunday', '#d9a441'], 2: ['Dhol Street', '#e2622b'], 3: ['Night Bus', '#4a78c9'], 4: ['Drip FM', '#3fa86b'], 5: ['Uncle Talk', '#a0705a'], 6: ['My music', '#f2efe6'], 7: ['Rap', '#d6323c'], 8: ['Desi Rap', '#f0a01e'], 9: ['Desi', '#2fae9a'], 10: ['Slow Fade', '#6fb7e8'], 11: ['The Hills', '#b9803f'], 12: ['Yard Vibes', '#2f9e4f'], 13: ['Demerara FM', '#d6b531'], 14: ['Hit The Boards', '#9c2f3a'], 15: ['The Basement', '#7a5bd0'], 16: ['Chaudhry Sahab', '#1f8a5b'], 17: ['Straight Talk', '#c2562e'] };
export function makeWheel(X) {
  const look = X.look || (s => LOOK[s]); let on = false, t = 0, k = 0, x = 0, y = 0, sel = 0, from = 0, L = [];
  const ang = i => -PI / 2 + i / L.length * 2 * PI;
  return {
    get open() { return on && t > .2; }, get held() { return on; }, get list() { return L; }, get sel() { return L[sel]; },
    down() { L = X.list(); from = sel = Math.max(0, L.indexOf(X.now())); on = true; t = 0; x = y = 0; },
    // a quick tap is "next station", a hold opens the wheel
    up(cancel) { if (!on) return; const w = this.open; on = false; if (cancel) return; if (!w) X.tap ? X.tap() : X.pick(L[(from + 1) % L.length]); else if (sel !== from) X.pick(L[sel]); },
    stick(a, b) { if (hypot(a, b) > .55) this.point(a, b); },
    mouse(a, b) { x += a; y += b; const l = hypot(x, y); if (l > 90) { x *= 90 / l; y *= 90 / l; } if (l > 28) this.point(x, y); },
    point(a, b) { if (!this.open) return; const n = Math.round((atan2(b, a) + PI / 2) / (2 * PI) * L.length), i = (n % L.length + L.length) % L.length; if (i !== sel) { sel = i; X.tick(); } },
    step(dt) { if (on) t += dt; k += ((this.open ? 1 : 0) - k) * min(1, dt * 14); if (k < .004) k = 0; },
    get k() { return k; }, tap() { X.tap?.(); },
    draw(h, W, H, u, txt, info) {
      if (k <= .01 || !L.length) return; const cx = W / 2, cy = H * .43, R = min(W * .4, H * .34, 215 * u) * (.88 + k * .12), r = R * .56, g = .035; h.save(); h.globalAlpha = k * .5; h.fillStyle = '#0a0f12'; h.fillRect(0, 0, W, H); h.globalAlpha = k;
      const st = PI * 2 / L.length; L.forEach((s, i) => { const a = ang(i), hot = i === sel, q = hot ? 1.07 : 1; h.beginPath(); h.arc(cx, cy, R * q, a - st / 2 + g, a + st / 2 - g); h.arc(cx, cy, r, a + st / 2 - g * 1.6, a - st / 2 + g * 1.6, true); h.closePath(); h.fillStyle = hot ? look(s)[1] : '#1a2126ee'; h.fill(); if (!hot && !X.paint) { h.beginPath(); h.arc(cx, cy, r + 4 * u, a - st / 2 + g * 1.6, a + st / 2 - g * 1.6); h.strokeStyle = look(s)[1]; h.lineWidth = 5 * u; h.stroke(); }
        const m = (R * q + r) / 2; if (X.paint) { X.paint(h, s, cx + cos(a) * m, cy + sin(a) * m, (R * q - r) * .92, hot, u, txt); return; } const w = look(s)[0].split(' '); w.forEach((p, j) => txt(p, cx + cos(a) * m, cy + sin(a) * m + (6 + (j - (w.length - 1) / 2) * 19) * u, W < 560 ? 13 : 18, '#fff', 'center', hot ? 800 : 700)); });
      h.beginPath(); h.arc(cx, cy, r - 8 * u, 0, 7); h.fillStyle = '#10161af2'; h.fill(); const [a, b, c] = info(L[sel]); const fit = (s, z, mx) => { let n = z; while (n > 11 && s.length * n * .46 * u > mx) n--; return n; }, mx = r * 1.65; txt(a, cx, cy - 16 * u, fit(a, 25, mx), X.paint ? '#fff' : look(L[sel])[1], 'center', 800); if (b) txt(b, cx, cy + 14 * u, fit(b, 21, mx), '#fff', 'center', 700); if (c) txt(c, cx, cy + 38 * u, fit(c, 16, mx), '#c4ccd1', 'center', 600); h.restore();
    },
  };
}
