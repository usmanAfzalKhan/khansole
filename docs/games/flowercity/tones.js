// The brick of each street, from Street View. The wall painter knows seven bricks:
// 0 orange brown, 1 tan, 2 dark red, 3 red, 4 dark brown, 5 light orange, 6 beige
const S = { // street: bricks, the common ones written more than once (years are when the street was photographed)
  'Heatherdale Drive': [0, 3, 5, 0], 'Morgandale Road': [1, 0, 4, 1, 3, 6], /* 2026, 2022 */ 'Pertosa Drive': [3, 3, 3, 0, 2], // 2021
  'Melissa Court': [3, 0, 4, 1, 3, 0], // 2020
  'Marotta Avenue': [3, 0, 1, 3, 5], // 2022
  'Blue Lake Avenue': [3, 2, 3, 0], // 2022
  'Olympia Crescent': [3, 0, 3, 4, 0], // 2022
  'Lake Louise Drive': [2, 3, 3, 4], // 2022
};
// streets not looked at one by one take the brick of their part of town, from one or more streets photographed there.
// [x0, z0, x1, z1, bricks, 1 = brick to the roof (no siding upstairs)]
const Z = [
  [2250, 1200, 3110, 2720, [3, 0, 1, 5, 3, 0]], // Speedwell St, Ebury Dr 2022
  [3110, 900, 3980, 2720, [2, 0, 4, 3, 0], 1], // Major William Sharpe Dr 2022
  [640, -2600, 3300, 1700, [3, 0, 3, 2, 0, 5, 3, 1]], // Lundy Village 2020-2022; north of Bovaird is a guess
  [2500, -5200, 5600, -1700, [1, 5, 6, 0, 4, 5], 1], // Toba Cres 2023
  [5600, -10300, 9300, -6500, [0, 3, 0, 5, 2, 1], 1], // Alaskan Summit Ct 2023
  [9300, -14500, 15500, -8500, [6, 1, 5, 0, 6, 4], 1], // Literacy Dr 2026
  [-1800, 2600, 2800, 5800, [6, 1, 6, 4, 5], 1], // Beacon Hill Dr 2023
  [7500, -6500, 12000, -1000, [6, 1, 5, 4, 6]], // Forsythia Rd 2018
  [3500, 2720, 7500, 6500, [0, 3, 2, 0, 5], 1], // a guess by age
];
const fr = v => v - Math.floor(v);
export function tone(b, name, r) {
  const z = Z.find(q => b.c[0] > q[0] && b.c[1] > q[1] && b.c[0] < q[2] && b.c[1] < q[3]), L = S[name] || z?.[4]; if (!L) return; if (b.sd >= 1.5 && z?.[5]) b.sd -= 2;
  const k = L[Math.floor(r * L.length)], base = Math.floor(b.sd), s = b.sd - base; let best = s, bd = 9;
  for (let i = 0; i < 80; i++) { const v = (i + .5) / 80; if (Math.floor(fr((base + v) * 5.3) * 7) !== k) continue; const d = Math.abs(v - s); if (d < bd) { bd = d; best = v; } }
  b.sd = base + best;
}
