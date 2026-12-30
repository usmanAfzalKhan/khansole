// The brick of each street, from Street View. The wall painter knows seven bricks:
// 0 orange brown, 1 tan, 2 dark red, 3 red, 4 dark brown, 5 light orange, 6 beige
const S = { // street: bricks, the common ones written more than once (years are when the street was photographed)
  'Pertosa Drive': [3, 3, 3, 0, 2], // 2021
  'Melissa Court': [3, 0, 4, 1, 3, 0], // 2020
  'Marotta Avenue': [3, 0, 1, 3, 5], // 2022
  'Blue Lake Avenue': [3, 2, 3, 0], // 2022
  'Olympia Crescent': [3, 0, 3, 4, 0], // 2022
  'Lake Louise Drive': [2, 3, 3, 4], // 2022
};
// streets not looked at one by one take the brick of their neighbourhood: around Fletcher's Creek nearly all is red and orange brown
const Z = [[640, 2, 3300, 1700, [3, 0, 3, 2, 0, 5, 3, 1]]];
const fr = v => v - Math.floor(v);
export function tone(b, name, r) {
  const L = S[name] || Z.find(q => b.c[0] > q[0] && b.c[1] > q[1] && b.c[0] < q[2] && b.c[1] < q[3])?.[4]; if (!L) return;
  const k = L[Math.floor(r * L.length)], base = Math.floor(b.sd), s = b.sd - base; let best = s, bd = 9;
  for (let i = 0; i < 80; i++) { const v = (i + .5) / 80; if (Math.floor(fr((base + v) * 5.3) * 7) !== k) continue; const d = Math.abs(v - s); if (d < bd) { bd = d; best = v; } }
  b.sd = base + best;
}
