// How each plaza really looks, noted down from street level pictures: [x, z, how far it reaches, look, when the picture was taken].
// wall: main colour. pier and foot: brick or stone between the shops and under the glass. roof: canopy (flat, hangs over), mansard (sloped shingles), gable, cap (plain edge).
// tower: every so many shops a taller piece. awn: awning colour, or 'stripe'. band: colour of the strip the signs sit on.
export const PLAZAS = [
  [975, 340, 34, { wall: '#8e949b', pier: '#8d7d6c', foot: '#8d7d6c', roof: 'canopy', cap: '#5b6269' }, '2019-09'],
  [937, 411, 34, { wall: '#8f4634', pier: '#7a3b2c', foot: '#6d3527', roof: 'cap', cap: '#3a3c3f', arch: 1 }, '2019-09'],
  [815, 283, 40, { wall: '#cbbfa9', pier: '#b9ab94', foot: '#8d7d6c', roof: 'cap', cap: '#a99c86' }, '2019-09'],
  [773, 304, 16, { wall: '#cfc8ba', pier: '#c2b9a8', foot: '#a89e8c', roof: 'cap', cap: '#8f8676', awn: '#1d1e20' }, '2019-09'],
  [697, 350, 40, { wall: '#d6c8ac', pier: '#55555a', foot: '#55555a', big: '#5a5a5f', roof: 'cap', cap: '#4a4b4f', awn: '#1d1e20' }, '2019-09'],
  [823, 478, 30, { wall: '#d5c094', pier: '#8f3f30', foot: '#8f3f30', roof: 'canopy', cap: '#6e6a60' }, '2022-05'],
  [803, 422, 38, { wall: '#d5c094', pier: '#8f3f30', foot: '#8f3f30', roof: 'canopy', cap: '#6e6a60' }, '2018-10'],
  [770, 465, 52, { wall: '#d5c094', pier: '#8f3f30', foot: '#8f3f30', roof: 'canopy', cap: '#6e6a60' }, '2021-05'],
  [1050, 205, 66, { wall: '#c3a987', pier: '#874834', foot: '#874834', band: '#a5684c', roof: 'cap', cap: '#5a4a40' }, '2022-05'],
  [307, 1418, 13, { wall: '#8a4634', pier: '#7a3b2c', foot: '#6d3527', roof: 'mansard', cap: '#6b5647', tower: 1 }, '2022-07'],
  [339, 1441, 36, { wall: '#a69781', pier: '#8f8271', foot: '#8f8271', band: '#5e2a28', roof: 'gable', cap: '#6f6353' }, '2022-07'],
  [345, -1505, 45, { wall: '#dccdae', pier: '#8f4634', foot: '#a89a84', roof: 'cap', cap: '#b7a583' }, '2022-05'],
  [222, -1458, 62, { wall: '#8f4a36', pier: '#7d3f2f', foot: '#6d3527', band: '#4a3a34', roof: 'cap', cap: '#4b443e' }, '2019-02'],
  [-780, -452, 52, { wall: '#ab8562', pier: '#80624a', foot: '#6f5a48', roof: 'cap', cap: '#5c4a3b', tower: 4, awn: 'stripe', towerC: '#cbb392' }, '2022-05'],
  [1625, -248, 90, { wall: '#d9b48a', pier: '#94503a', foot: '#94503a', band: '#d9b48a', roof: 'mansard', cap: '#6a5747', tower: 3, towerC: '#dccbab' }, '2022-08'],
  [850, -480, 48, { wall: '#ddd0b6', pier: '#8a4a38', foot: '#8a4a38', roof: 'cap', cap: '#2b332f' }, '2022-05'],
  [2021, -1477, 60, { wall: '#d8d6d0', pier: '#a9826a', foot: '#a9826a', big: '#dcdad4', roof: 'cap', cap: '#c4c1b9' }, '2022-05'],
  [2146, -1298, 16, { wall: '#a9622f', pier: '#8d5128', foot: '#6d4a34', roof: 'cap', cap: '#4a5054' }, '2025-03'],
  [4975, -4830, 62, { wall: '#c9ac79', pier: '#b89a68', foot: '#b5a789', roof: 'round', cap: '#d9c79f' }, '2018-10'],
  [4873, -4879, 22, { wall: '#8d4c38', pier: '#7d3a2c', foot: '#7d3a2c', roof: 'cap', cap: '#4a2c24', awn: '#a81f24' }, '2016-09'],
  [2083, -1211, 14, { wall: '#3b3d40', pier: '#9a5a32', foot: '#55575a', roof: 'cap', cap: '#26282a' }, '2026-06'],
  [2118, -1178, 16, { wall: '#9a9b98', pier: '#85868a', foot: '#6d6e70', roof: 'cap', cap: '#6d6e70' }, '2026-06'],
  [-822, -2162, 48, { wall: '#c9b58f', pier: '#8c4a38', foot: '#8c4a38', band: '#7b4434', roof: 'gable', cap: '#5f6a5c' }, '2022-05'],
  [208, 1121, 30, { wall: '#d8c7a4', pier: '#8e4a38', foot: '#c9b48e', roof: 'cap', cap: '#b7a27c' }, '2022-07'],
  [289, 1127, 40, { wall: '#93503c', pier: '#cbb78f', foot: '#cbb78f', roof: 'cap', cap: '#c9b48e' }, '2022-08'],
  [611, -737, 46, { wall: '#cdb08c', pier: '#b89a78', foot: '#b89a78', roof: 'mansard', cap: '#b8453a' }, '2022-05'],
  [1483, -103, 55, { wall: '#94483a', pier: '#7f3c30', foot: '#b9b4aa', roof: 'cap', cap: '#d9d6cd', awn: '#8e2730' }, '2022-08'],
  [-1456, 759, 48, { wall: '#bdb7ac', pier: '#a7a196', foot: '#6f6c66', big: '#c4beb2', roof: 'canopy', cap: '#c8202f' }, '2018-10'],
  [297, -1361, 18, { wall: '#b9a88e', pier: '#d3121d', foot: '#a7967c', roof: 'canopy', cap: '#5d6064', tower: 1, towerC: '#d3121d' }, '2022-05'],
  [148, -1342, 26, { wall: '#b3b2ae', pier: '#8f4634', foot: '#8f4634', roof: 'cap', cap: '#8b8a86' }, '2022-05'],
  [1003, 181, 44, { wall: '#a9654c', pier: '#8c4a38', foot: '#8c4a38', band: '#d0b48c', roof: 'cap', cap: '#6b5a4c' }, '2022-05'],
  [753, 448, 60, { wall: '#d3c09a', pier: '#a8543f', foot: '#a8543f', roof: 'canopy', cap: '#7b7e80' }, '2022-05'],
  [1649, -289, 40, { wall: '#c7aa78', pier: '#94483a', foot: '#94483a', roof: 'mansard', cap: '#5a5450' }, '2018-10']
];
// a colour squeezed into one number, so a whole building can carry its plaza's wall and brick colours
export const packC = h => { const n = parseInt(h.slice(1), 16), f = v => Math.round((v & 255) / 255 * 31); return 1 + f(n >> 16) * 1024 + f(n >> 8) * 32 + f(n); };
const memo = new Map();
export function lookAt(x, z) { const k = Math.round(x) + ',' + Math.round(z); if (memo.has(k)) return memo.get(k); let r = null, bs = 1; for (const [X, Z, R, l] of PLAZAS) { const d = Math.hypot(x - X, z - Z) / R; if (d < bs) { bs = d; r = l; } } memo.set(k, r); return r; }
