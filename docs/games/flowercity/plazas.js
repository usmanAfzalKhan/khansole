import * as THREE from '../../vendor/three/three.module.min.js';
// How each plaza really looks, noted down from street level pictures: [x, z, how far it reaches, look, when the picture was taken].
// wall: main colour. pier and foot: brick or stone between the shops and under the glass. roof: canopy (flat, hangs over), mansard (sloped shingles), gable, cap (plain edge).
// tower: every so many shops a taller piece. awn: awning colour, or 'stripe'. band: colour of the strip the signs sit on.
// Neighbourhoods where the street pictures show which bricks were used: [x, z, how far, bricks]. 0 orange, 1 tan, 2 dark red, 3 red brown, 4 dark brown, 5 pinkish tan, 6 pale.
const BRICKS = [[12600, -9560, 420, [5, 0, 5, 0, 6]] /* Jun 2022 */, [-1760, -1400, 230, [2, 4, 2, 3]] /* May 2022 */, [-60, -7790, 330, [3, 2, 0, 3]] /* Jun 2026 */, [-2585, -350, 135, [1, 6, 1, 3, 6, 5], 1] /* Dake Meadows, Finegan, May 2026: stone below, arched windows */];
const hv = n => { const v = Math.sin(n * 12.9898) * 43758.5453; return v - Math.floor(v); }; // the same dice the wall shader rolls
export const brickAt = (x, z, sd) => { for (const [X, Z, R, L, ST] of BRICKS) if (Math.abs(x - X) < R && Math.hypot(x - X, z - Z) < R) { const q = L[Math.floor(sd * 997) % L.length], f = sd * 5.3 % 1; if (ST) for (let i = 0; i < 300; i++) { const s = (Math.floor(hv(sd * 9 + i) * 7) + (q + .15 + .7 * hv(sd * 5 + i * 3)) / 7) / 5.3, g = hv(s * 17); if (hv(s * 3) < .43 && hv(s * 71) < .48 && hv(s * 7) < .82 && hv(s * 31) < .73 && (g < .34 || g > .77 && g < .87)) return s; } return sd + ((q + .2 + sd * .6 % .6) / 7 - f) / 5.3; } return sd; };
export const PLAZAS = [
  // the last seven, looked up 2027-01-01
  [2086, -1111, 45, { wall: '#d0c6b2', pier: '#bbb09b', foot: '#aba08c', roof: 'cap', cap: '#a1977f' }, '2026-06'],
  [2064, -3123, 75, { wall: '#8c4636', pier: '#8c4636', foot: '#7c3d2f', band: '#a5242c', roof: 'mansard', cap: '#6a4d40', tower: 4, towerC: '#8c4636' }, '2026-06'],
  [7706, -7902, 75, { wall: '#b9ab8c', pier: '#8d8474', foot: '#8d8474', roof: 'mansard', cap: '#857c68', tower: 5, towerC: '#b9ab8c' }, '2026-05'],
  [6767, 3125, 45, { wall: '#96604a', pier: '#96604a', foot: '#b6a78e', roof: 'cap', cap: '#b6a78e' }, '2026-05'],
  [7854, -3065, 75, { wall: '#9a5a42', pier: '#9a5a42', foot: '#8a4f39', band: '#a8937a', roof: 'gable', cap: '#4a4b4e' }, '2026-05'],
  [7956, -3213, 70, { wall: '#d3c8b0', pier: '#c4b89c', foot: '#b0714b', roof: 'cap', cap: '#b3a88e' }, '2026-05'],
  [7447, 2050, 62, { wall: '#7e4134', pier: '#7e4134', foot: '#6f382d', band: '#1d8a4a', roof: 'mansard', cap: '#1d8a4a' }, '2021-01'],
  [8172, 3122, 48, { wall: '#1f5a3c', pier: '#a4503a', foot: '#a4503a', band: '#1f5a3c', roof: 'cap', cap: '#8f4634' }, '2021-01'],
  [9763, -683, 75, { wall: '#9aa1a8', pier: '#8b929a', foot: '#7c838b', roof: 'cap', cap: '#6d747c' }, '2020-09'],
  [7504, 2236, 42, { wall: '#9c4a35', pier: '#9c4a35', foot: '#8a402e', roof: 'mansard', cap: '#8f5540' }, '2023-09'],
  [3229, -2272, 26, { wall: '#d9c8a6', pier: '#9c4f3a', foot: '#9c4f3a', roof: 'cap', cap: '#c7b48f' }, '2023-05'],
  [3278, -2334, 26, { wall: '#d9c8a6', pier: '#9c4f3a', foot: '#9c4f3a', roof: 'cap', cap: '#c7b48f' }, '2023-05'],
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
  [-820, -379, 20, { wall: '#c9b48c', pier: '#b59d74', foot: '#a08a66', roof: 'cap', cap: '#8e8f8a', glass: 1 }, '2022-05'],
  [-780, -452, 52, { wall: '#bf946a', pier: '#a37b56', foot: '#8f8c86', roof: 'cap', cap: '#5c4a3b', tower: 4, awn: 'stripe', towerC: '#cbb392' }, '2022-05'],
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
  [1649, -289, 40, { wall: '#c7aa78', pier: '#94483a', foot: '#94483a', roof: 'mansard', cap: '#5a5450' }, '2018-10'],
  [5256, -6054, 105, { wall: '#d3c6a8', pier: '#bdae90', foot: '#a99a7d', roof: 'mansard', cap: '#3f8a7a', tower: 5, towerC: '#d3c6a8' }, '2026-06'],
  [10378, -6535, 62, { wall: '#c4b294', pier: '#8c7f6e', foot: '#8c7f6e', roof: 'cap', cap: '#4b4037', tower: 3, towerC: '#a8977c', awn: '#1d1e20' }, '2026-05'],
  [8000, -2085, 75, { wall: '#a4583a', pier: '#94492f', foot: '#94492f', roof: 'cap', cap: '#4a3a32' }, '2022-05'],
  [10212, -4025, 75, { wall: '#aeb4b8', pier: '#6c6660', foot: '#7a736b', roof: 'canopy', cap: '#aeb4b8' }, '2022-05'],
  [4485, 5900, 85, { wall: '#c5b08d', pier: '#8d8273', foot: '#8d8273', roof: 'cap', cap: '#6f8a7c', awn: '#8a2333', tower: 4, towerC: '#b5a488' }, '2024-06'],
  [-6940, 3945, 90, { wall: '#c9c4b8', pier: '#8a4a38', foot: '#8a4a38', roof: 'canopy', cap: '#3a3f45' }, '2026-07'],
  [8362, 2988, 75, { wall: '#a5452f', pier: '#a5452f', foot: '#8f3b29', roof: 'canopy', cap: '#4b4a48' }, '2023-03'],
  [13058, -9688, 80, { wall: '#d9bf83', pier: '#d9bf83', foot: '#b06045', band: '#b8674c', roof: 'mansard', cap: '#5a4a40', tower: 4, towerC: '#d9bf83' }, '2022-06'],
  [3173, -2392, 75, { wall: '#cdb594', pier: '#a03e2c', foot: '#b98a58', roof: 'cap', cap: '#8f7a60', awn: '#1d1e20' }, '2024-03'],
  [8775, 5214, 75, { wall: '#cbb287', pier: '#bfa67c', foot: '#a8977c', roof: 'cap', cap: '#a89068', glass: 1 }, '2022-07'],
  [8850, -4420, 75, { wall: '#7c97ad', pier: '#a08068', foot: '#a08068', roof: 'mansard', cap: '#56789a' }, '2022-05'],
  [6750, -1810, 70, { wall: '#b9ae98', pier: '#8a4634', foot: '#8a4634', roof: 'cap', cap: '#7c7260' }, '2026-05'],
  [-6282, 3870, 80, { wall: '#cbbfae', pier: '#cbbfae', foot: '#b3a897', roof: 'cap', cap: '#a89c8b' }, '2026-07'],
  [9515, -5485, 60, { wall: '#a58c74', pier: '#94795f', foot: '#94795f', roof: 'cap', cap: '#5a5048' }, '2022-06'],
  [8382, 929, 80, { wall: '#8a7f74', pier: '#4a4c50', foot: '#6b5a4c', roof: 'cap', cap: '#2e3033', tower: 3, towerC: '#a89c8c', glass: 1 }, '2021-01'],
  [7349, -9704, 80, { wall: '#a04a34', pier: '#8f4230', foot: '#8f4230', band: '#ddd2bd', roof: 'gable', cap: '#4a4a50' }, '2022-06'],
  [13225, -9600, 80, { wall: '#a2604a', pier: '#8f4f3c', foot: '#8f4f3c', band: '#d9c9a4', roof: 'cap', cap: '#8c7a62', tower: 5, towerC: '#a2604a' }, '2022-06'],
  [3235, -1935, 85, { wall: '#c9c6bd', pier: '#a9a59a', foot: '#a9a59a', band: '#ece9e0', roof: 'canopy', cap: '#3f9a78' }, '2022-05'],
  [889, -4259, 60, { wall: '#cbb391', pier: '#bda27e', foot: '#a8906c', roof: 'cap', cap: '#a88f6c' }, '2022-05'],
  [2752, 5525, 48, { wall: '#8f959a', pier: '#6d737a', foot: '#6b6660', band: '#a5c832', roof: 'none', cap: '#5c6268' }, '2026-04'], [2805, 5595, 46, { wall: '#8c8f92', pier: '#5d5650', foot: '#5d5650', band: '#4a4e52', roof: 'none', cap: '#3d4145' }, '2021-03'],
  [6346, -3107, 62, { wall: '#d3c3a0', pier: '#c19c62', foot: '#c19c62', band: '#e9e5da', roof: 'mansard', cap: '#8b7b68', awn: '#1f5f48' }, '2022-05'],
  [2764, -2679, 48, { wall: '#a2583f', pier: '#93503a', foot: '#93503a', band: '#cfc3ab', roof: 'mansard', cap: '#5f9173' }, '2022-05'],
  [4588, -800, 65, { wall: '#8a5a42', pier: '#7c4f3a', foot: '#6d4533', band: '#b3532c', roof: 'mansard', cap: '#6b5038' }, '2022-08'],
  [135, -5532, 80, { wall: '#d8c8a6', pier: '#98452f', foot: '#b3a68f', roof: 'round', cap: '#c9b78f' }, '2026-06'],
  [7990, -2100, 75, { wall: '#9c5b40', pier: '#8f5038', foot: '#8f5038', band: '#e4e0d6', roof: 'mansard', cap: '#2f2e2f' }, '2022-05'],
  [10214, -4028, 60, { wall: '#8f8677', pier: '#857c6e', foot: '#857c6e', band: '#c9c9c4', roof: 'cap', cap: '#5a5750' }, '2022-05'],
  [889, 3280, 75, { wall: '#9a4a3b', pier: '#8a4034', foot: '#b9b4a8', roof: 'cap', cap: '#b5afa1', awn: '#191a1c' }, '2023-09'],
  [2992, -2392, 32, { wall: '#b3937a', pier: '#a08468', foot: '#a08468', roof: 'mansard', cap: '#9a4f33' }, '2023-06'],
  [8076, 3084, 60, { wall: '#9b5a45', pier: '#8a4d3a', foot: '#8a4d3a', band: '#d8cfb8', roof: 'canopy', cap: '#4f7f63', tower: 4, towerC: '#9b5a45' }, '2026-05'],
  [4245, -1000, 60, { wall: '#d5d6d4', pier: '#c4c5c3', foot: '#a8aaa9', roof: 'cap', cap: '#9fa3a5' }, '2022-05'],
  [5250, -6047, 85, { wall: '#cfc4ae', pier: '#c9bda6', foot: '#c9bda6', roof: 'mansard', cap: '#3f8c7c' }, '2022-05'],
  [6906, -1845, 65, { wall: '#d3d1cb', pier: '#8f8a82', foot: '#8f8a82', band: '#dcdad3', roof: 'canopy', cap: '#8d9196' }, '2022-05'],
  [10166, -6305, 85, { wall: '#a35f4c', pier: '#96523f', foot: '#96523f', band: '#dccfae', roof: 'cap', cap: '#b9a487' }, '2022-06'],
  [3767, -1681, 75, { wall: '#96503c', pier: '#874634', foot: '#874634', band: '#6f5a4a', roof: 'mansard', cap: '#7a6350' }, '2023-05'],
  [8247, -8510, 80, { wall: '#c8b191', pier: '#b39a7c', foot: '#a48d72', roof: 'cap', cap: '#d9ccb2', awn: '#191a1c' }, '2019-08'],
  [5361, -7785, 70, { wall: '#b9b1a3', pier: '#8d8579', foot: '#8d8579', roof: 'canopy', cap: '#4b4c4e' }, '2022-05'],
  [2833, -4988, 70, { wall: '#9a6a52', pier: '#8a5c46', foot: '#8a5c46', band: '#b7683f', roof: 'cap', cap: '#e2e0da' }, '2022-05'],
  [7400, -2465, 65, { wall: '#cfcabf', pier: '#a9a397', foot: '#a9a397', roof: 'cap', cap: '#54524f' }, '2026-05'],
  [-415, 2112, 35, { wall: '#2f5a4a', pier: '#274b3e', foot: '#274b3e', roof: 'gable', cap: '#e8e6df' }, '2020-04'],
  [7218, 3664, 70, { wall: '#a9b0b6', pier: '#2f62a6', foot: '#8f959a', roof: 'cap', cap: '#1f56a0', tower: 2, towerC: '#e0702a' }, '2026-05'],
  [9037, -2388, 45, { wall: '#e9ecee', pier: '#4c5258', foot: '#4c5258', roof: 'cap', cap: '#d7dbde' }, '2026-08'],
  [4494, 1606, 40, { wall: '#c9b591', pier: '#a08c6c', foot: '#a08c6c', roof: 'canopy', cap: '#2f6fb0' }, '2022-08'],
  [4522, -6431, 80, { wall: '#b4bac0', pier: '#9aa0a6', foot: '#6f757b', roof: 'canopy', cap: '#8d9399' }, '2022-05'],
  [5731, -2512, 70, { wall: '#c6ccd2', pier: '#8f959b', foot: '#8f959b', roof: 'cap', cap: '#aeb5bc' }, '2022-05'],
  [6666, -7038, 50, { wall: '#dcdee0', pier: '#b9bec2', foot: '#a8adb2', roof: 'cap', cap: '#c9cdd0' }, '2022-05'],
  [3952, 498, 50, { wall: '#8a6a56', pier: '#7a5c49', foot: '#7a5c49', roof: 'cap', cap: '#5a4a40' }, '2016-07'],
  [60, -1232, 60, { wall: '#7d7f80', pier: '#8b8174', foot: '#8b8174', roof: 'none', cap: '#3c3f43' }, '2026-06'],
  [7857, 2845, 60, { wall: '#dcdcd5', pier: '#cfd0c9', foot: '#c4c5be', roof: 'none', cap: '#c9cac4' }, '2026-05'],
  [-834, 1856, 40, { wall: '#dedcd3', pier: '#cfccc2', foot: '#bdbab0', roof: 'none', cap: '#33363a' }, '2026-12'],
  [-6018, 3915, 30, { wall: '#d9dad6', pier: '#8a7a66', foot: '#b9bab6', roof: 'none', cap: '#8a7a66' }, '2026-06'],
  [-797, -2201, 30, { wall: '#a5583f', pier: '#a5583f', foot: '#b9ab92', band: '#1d6b3a', roof: 'cap', cap: '#d9c9a4' }, '2022-05']
];
// a colour squeezed into one number, so a whole building can carry its plaza's wall and brick colours
export const packC = h => { const n = parseInt(h.slice(1), 16), f = v => Math.round((v & 255) / 255 * 31); return 1 + f(n >> 16) * 1024 + f(n >> 8) * 32 + f(n); };
const memo = new Map();
// Downtown Brampton, building by building, from May 2026 street pictures: [x, z, floors, street level colour, brick upstairs]. 2.1 is two floors with old windows upstairs.
export const TOWN = [
  [5282, -68, 3, '#7a5c49', '#7d5e4b'], [5275, -59, 3, '#7a5c49', '#7d5e4b'], [5296, -79, 3, '#ddd8cc', '#94392e'], [5231, -65, 2.1, '#c4b496', '#a99878'], [5291, -1, 2.1, '#b9ab93', '#b9a88a'], [5310, -19, 2.1, '#3e3431', '#6b4436'], [5326, -35, 3, '#4a3a34', '#63413a'],
  [5317, 7, 3, '#b8a277', '#b39a68'], [5319, 18, 3, '#b8a277', '#a88c5c'], [5331, 23, 2.1, '#7c4535', '#8a4a38'], [5338, 34, 2.1, '#cfc4ae', '#8f4f3b'], [5266, 24, 2.1, '#b5aa98', '#b0a28a'], [5289, 46, 3, '#a4402f', '#d9ceb4'], [5251, 46, 2.1, '#c9b99e', '#c6b498'],
  [5224, 14, 2.1, '#b39b73', '#ab9266'], [5218, -13, 3, '#2c3a34', '#94453a'], [5214, -21, 3, '#2c3a34', '#94453a'], [5199, -29, 1, '#23242a', '#23242a'], [5200, -41, 3, '#e3dfd4', '#cbb78f'], [5190, -41, 2.1, '#d6d0c2', '#74503c'], [5184, -48, 2.1, '#2f7f86', '#84523c'], [5179, -53, 2.1, '#3a3634', '#6e4d3a'],
  // Main Street in Georgetown, May 2026 pictures: Shepherd's Crook, CIBC, red brick, pale siding, Heather's, Guardian, the dance studio. The last five are guessed from their neighbours
  [-8112, 4084, 3, '#1d1e20', '#9a958a'], [-8118, 4075, 1, '#5e3f35', '#5e3f35'], [-8101, 4092, 2.1, '#ece8de', '#a24f33'], [-8074, 4048, 2.1, '#34373a', '#aaa396'], [-8049, 4070, 2.1, '#b5614a', '#a3553a'], [-8163, 3945, 2.1, '#2b4a3e', '#b39a78'], [-8155, 4045, 2.1, '#e9e3d5', '#9c4a35'], [-8205, 3988, 1, '#cdbd97', '#cdbd97'], [-8189, 4010, 2.1, '#3a332e', '#7f4f3b'],
  [-8088, 4104, 2.1, '#3b2f2b', '#c0a47a'], [-8071, 4117, 2.1, '#e6e0d2', '#96503a'], [-8223, 3978, 2.1, '#443a34', '#9a5139'], [-8188, 3929, 2.1, '#2c2c2e', '#8a4c39'], [-8240, 3943, 2.1, '#d9d2c2', '#8e5a44'], [-8248, 3880, 2.1, '#cfc6b2', '#a5644a'], [-8240, 3890, 2.1, '#4a3c36', '#7f5442'], [-8019, 4111, 2.1, '#ddd5c4', '#99563f'],
  [5173, -59, 2.1, '#2b2a2a', '#84694c'], [5165, -68, 2.1, '#a28a66', '#a28a66'], [5211, 27, 2.1, '#dcd8cc', '#d6d1c4'], [5190, 36, 2.1, '#e2dfd6', '#dedad0'], [5174, 50, 2.1, '#8d5140', '#8d5140'], [5224, 84, 2.1, '#cdbb9b', '#a07a55']
];
export function town(x, z, R = 8) { if ((Math.abs(x - 5250) > 130 || Math.abs(z) > 130) && (Math.abs(x + 8130) > 140 || Math.abs(z - 4000) > 140)) return null; let r = null; for (const t of TOWN) { const d = Math.hypot(x - t[0], z - t[1]); if (d < R) { R = d; r = t; } } return r; }
export function lookAt(x, z) { const k = Math.round(x) + ',' + Math.round(z); if (memo.has(k)) return memo.get(k); const tw = town(x, z, 20); let r = tw && { wall: tw[3], pier: tw[4], foot: tw[4], roof: 'none', cap: '#5a5148' }, bs = 1; for (const [X, Z, R, l] of PLAZAS) { const d = Math.hypot(x - X, z - Z) / R; if (d < bs) { bs = d; r = l; } } memo.set(k, r); return r; }

// Garden Square at Main and Queen: the silver louvred canopy with the big screen under it, and the clock dome on the old post office
export function square(out, piece) {
  const X = 5251, Z = -36, ry = .34, at = (g, x, y, z, c, e = .11) => out.push(piece(g.translate(x, y, z).rotateY(ry).translate(X, 0, Z), c, e)), box = (w, h, d) => new THREE.BoxGeometry(w, h, d);
  for (const x of [-6.5, 6.5]) at(new THREE.CylinderGeometry(.2, .26, 9.4, 8), x, 4.7, -1, '#7d8387'); at(box(.3, .3, 6), -6.5, 9.3, 0, '#8d9296'); at(box(.3, .3, 6), 6.5, 9.3, 0, '#8d9296');
  for (let i = 0; i < 13; i++) { const a = (i / 12 - .5) * 1.3; at(box(17, .1, .42).rotateX(.5), 0, 9.2 + Math.cos(a) * 1.5 - .6, i * .62 - 3.7, '#c9ced1'); }
  at(box(10.4, 5.4, .5), 0, 5, -.9, '#1b1d20'); at(box(9.8, 4.8, .1), 0, 5, -.62, '#b23a5a', .3); at(box(9.8, 1.3, .06), 0, 3.4, -.56, '#24304e', .3); at(box(4.6, 1.5, .06), -1.6, 5.8, -.56, '#efe6ea', .3); at(box(11, 1.9, .9), 0, 1.4, -.9, '#3a3d40');
  const C = 5279, D = -57, put = (g, y, c) => out.push(piece(g.translate(C, y, D), c, .11)); put(box(4.4, 2.6, 4.4), 12.6, '#7d5e4b'); put(box(4.8, .3, 4.8), 14, '#5a5148'); put(new THREE.CylinderGeometry(1.75, 1.9, 2.2, 8), 15.2, '#8a6b57'); put(new THREE.SphereGeometry(1.95, 12, 6, 0, 7, 0, Math.PI / 2), 16.3, '#4d5356'); put(new THREE.CylinderGeometry(.06, .1, 2, 5), 19, '#4d5356');
  for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + .785, g = new THREE.CylinderGeometry(.8, .8, .12, 14).rotateX(Math.PI / 2).translate(0, 0, 1.86).rotateY(a); put(g, 15.3, '#f2eee2'); }
}
