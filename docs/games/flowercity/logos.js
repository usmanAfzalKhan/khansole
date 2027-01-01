// The real signs of the chains, drawn from photos of the stores in Brampton: their marks, lettering and the panel behind.
// Each sign is a row of parts inside a strip 80 high. T = words, two = words on two lines, M = a mark.
const AB = "'Arial Black',Arial,sans-serif", RD = "'Trebuchet MS',Verdana,sans-serif", SF = 'Georgia,serif', HV = "'Helvetica Neue',Helvetica,Arial,sans-serif", SL = "Rockwell,'Roboto Slab',Georgia,serif", SC = "'Brush Script MT','Segoe Script','Dancing Script',cursive", CN = "Impact,'Saira Condensed',sans-serif", CG = "'Century Gothic','Trebuchet MS',sans-serif";
const P2 = Math.PI * 2, { sin, cos, min, max } = Math;
const T = (s, c, f = HV, w = 900, z = 58, o = 0) => ({ s, c, f, w, z, ...o });
const two = (a, b, o = 0) => ({ two: [a, b], ...o });
const M = (w, fn) => ({ w, fn });
const poly = (c, p, col) => { c.fillStyle = col; c.beginPath(); p.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.closePath(); c.fill(); };
const disc = (c, x, y, r, col) => { c.fillStyle = col; c.beginPath(); c.arc(x, y, r, 0, P2); c.fill(); };
const ring = (c, x, y, r, w, col) => { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.arc(x, y, r, 0, P2); c.stroke(); };
const oval = (c, x, y, a, b, col, r = 0) => { c.fillStyle = col; c.beginPath(); c.ellipse(x, y, a, b, r, 0, P2); c.fill(); };
const word = (c, s, x, y, font, col, e, w = 0) => { c.font = font; c.textAlign = 'center'; if (e) { c.lineWidth = w || 6; c.lineJoin = 'round'; c.strokeStyle = e; c.strokeText(s, x, y); } c.fillStyle = col; c.fillText(s, x, y); };
const LEAF = [[0, -38], [7, -25], [15, -29], [12, -10], [22, -20], [24, -14], [36, -16], [32, -5], [37, -2], [18, 14], [20, 21], [2, 18], [3, 38], [-3, 38], [-2, 18], [-20, 21], [-18, 14], [-37, -2], [-32, -5], [-36, -16], [-24, -14], [-22, -20], [-12, -10], [-15, -29], [-7, -25]];
const leaf = (c, x, y, k, col, half) => poly(c, LEAF.filter(p => !half || p[0] <= 0).map(p => [x + p[0] * k, y + p[1] * k]), col);
const box = (c, x, y, w, h, r, col) => { c.fillStyle = col; c.beginPath(); c.roundRect ? c.roundRect(x, y, w, h, r) : c.rect(x, y, w, h); c.fill(); };

/* marks */
const td = M(74, c => { box(c, 0, 3, 74, 74, 3, '#34b233'); word(c, 'T', 25, 61, `900 58px ${SL}`, '#fff'); word(c, 'D', 48, 61, `900 58px ${SL}`, '#fff'); });
const rbc = M(64, c => {
  const sh = (k, col) => { c.fillStyle = col; c.beginPath(); c.moveTo(32 - 30 * k, 40 - 36 * k); c.lineTo(32 + 30 * k, 40 - 36 * k); c.lineTo(32 + 30 * k, 40 + 8 * k); c.quadraticCurveTo(32 + 28 * k, 40 + 28 * k, 32, 40 + 38 * k); c.quadraticCurveTo(32 - 28 * k, 40 + 28 * k, 32 - 30 * k, 40 + 8 * k); c.closePath(); c.fill(); };
  sh(1, '#fff'); sh(.93, '#0051a5'); const Y = '#ffd200'; // the lion leaning on the globe
  disc(c, 20, 21, 7.5, Y); disc(c, 20, 21, 5, '#0051a5'); disc(c, 20.5, 21, 3.6, Y); poly(c, [[25, 17], [37, 15], [47, 22], [50, 34], [47, 46], [39, 46], [42, 38], [36, 33], [31, 37], [33, 46], [25, 46], [24, 32], [19, 34], [17, 30], [24, 25]], Y); disc(c, 43, 27, 6, Y); ring(c, 15, 38, 7, 3, Y); c.strokeStyle = Y; c.lineWidth = 3; c.beginPath(); c.moveTo(49, 40); c.quadraticCurveTo(58, 34, 53, 20); c.stroke();
  word(c, 'RBC', 32, 64, `900 18px ${HV}`, '#fff');
});
const scotia = col => M(70, c => { disc(c, 37, 36, 27, col === '#fff' ? '#fff' : col); const k = col === '#fff' ? '#ec111a' : '#f6f3ec'; c.strokeStyle = k; c.lineWidth = 2.6; c.beginPath(); c.ellipse(37, 36, 12, 27, 0, 0, P2); c.moveTo(10, 36); c.lineTo(64, 36); c.moveTo(14, 23); c.quadraticCurveTo(37, 29, 60, 23); c.moveTo(14, 49); c.quadraticCurveTo(37, 43, 60, 49); c.stroke(); c.lineCap = 'round'; c.strokeStyle = k; c.lineWidth = 15; const S = () => { c.beginPath(); c.moveTo(58, 21); c.bezierCurveTo(44, 8, 22, 18, 31, 32); c.bezierCurveTo(38, 42, 58, 44, 50, 60); c.bezierCurveTo(42, 74, 20, 70, 12, 62); c.stroke(); }; S(); c.strokeStyle = col; c.lineWidth = 9; S(); c.lineCap = 'butt'; });
const bmo = M(66, c => { disc(c, 33, 40, 32, '#ed1c24'); poly(c, [[13, 47], [13, 24], [22, 24], [33, 36], [44, 24], [53, 24], [53, 47], [43, 47], [43, 37], [33, 47], [23, 37], [23, 47]], '#fff'); c.fillStyle = '#fff'; c.fillRect(13, 52, 40, 6); });
const petro = M(72, c => { box(c, 0, 4, 72, 72, 8, '#fff'); box(c, 4, 8, 64, 64, 5, '#e2231a'); c.fillStyle = '#fff'; c.fillRect(36, 8, 32, 64); leaf(c, 36, 41, .78, '#fff', 1); c.save(); c.beginPath(); c.rect(36, 8, 32, 64); c.clip(); leaf(c, 36, 41, .78, '#e2231a'); c.restore(); });
const pecten = M(78, c => { const fan = (k, col) => { c.fillStyle = col; c.beginPath(); c.moveTo(39 - 15 * k, 40 + 32 * k); c.lineTo(39 - 19 * k, 40 + 20 * k); for (let i = 0; i <= 6; i++) { const a = -Math.PI + .12 + i * (Math.PI - .24) / 6, r = (i % 1 ? 36 : 37) * k; c.lineTo(39 + cos(a) * r, 40 + 12 * k + sin(a) * 46 * k); if (i < 6) { const b = a + (Math.PI - .24) / 12; c.lineTo(39 + cos(b) * 39 * k, 40 + 12 * k + sin(b) * 49 * k); } } c.lineTo(39 + 19 * k, 40 + 20 * k); c.lineTo(39 + 15 * k, 40 + 32 * k); c.closePath(); c.fill(); }; fan(1, '#dd1d21'); fan(.84, '#fbce07'); c.strokeStyle = '#dd1d21'; c.lineWidth = 3.4; for (let i = 1; i < 7; i++) { const a = -Math.PI + .12 + i * (Math.PI - .24) / 7; c.beginPath(); c.moveTo(39 + (i - 3.5) * 2.6, 64); c.lineTo(39 + cos(a) * 31, 50 + sin(a) * 37); c.stroke(); } });
const arches = M(80, c => { c.strokeStyle = '#ffc72c'; c.lineWidth = 10; c.beginPath(); c.moveTo(7, 76); c.bezierCurveTo(9, -14, 35, -14, 40, 70); c.moveTo(40, 70); c.bezierCurveTo(45, -14, 71, -14, 73, 76); c.stroke(); });
const siren = M(78, c => { disc(c, 39, 40, 38, '#fff'); disc(c, 39, 40, 36, '#00704a'); ring(c, 39, 40, 31, 2, '#fff'); c.strokeStyle = '#fff'; c.lineWidth = 3; for (const k of [-1, 1]) for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(39 + k * (6 + i * 3), 24 + i); c.bezierCurveTo(39 + k * (18 + i * 3), 34, 39 + k * (9 + i * 4), 46, 39 + k * (16 + i * 4), 64 - i * 4); c.stroke(); } oval(c, 39, 34, 8.5, 11, '#fff'); poly(c, [[28, 22], [32, 15], [36, 19], [39, 11], [42, 19], [46, 15], [50, 22]], '#fff'); disc(c, 36, 33, 1.4, '#00704a'); disc(c, 42, 33, 1.4, '#00704a'); oval(c, 39, 58, 11, 10, '#fff'); });
const ctire = M(86, c => { c.fillStyle = '#e2231a'; c.strokeStyle = '#e2231a'; c.lineJoin = 'round'; c.lineWidth = 9; c.beginPath(); c.moveTo(8, 18); c.lineTo(78, 18); c.lineTo(43, 72); c.closePath(); c.fill(); c.stroke(); leaf(c, 43, 15, .34, '#00803c'); word(c, 'CANADIAN', 43, 38, `900 12px ${HV}`, '#fff'); word(c, 'TIRE', 43, 52, `900 13px ${HV}`, '#fff'); });
const spark = M(66, c => { c.strokeStyle = '#ffc220'; c.lineWidth = 9; c.lineCap = 'round'; for (let i = 0; i < 6; i++) { const a = i * P2 / 6 - P2 / 4; c.beginPath(); c.moveTo(33 + cos(a) * 11, 40 + sin(a) * 11); c.lineTo(33 + cos(a) * 27, 40 + sin(a) * 27); c.stroke(); } c.lineCap = 'butt'; });
const domino = M(76, c => { c.save(); c.translate(38, 40); c.rotate(-P2 / 8); box(c, -27, -27, 54, 54, 7, '#fff'); box(c, -24, -24, 48, 48, 5, '#0b648f'); box(c, -24, -24, 48, 23, 5, '#e31837'); c.fillStyle = '#fff'; c.fillRect(-24, -2, 48, 4); disc(c, 0, -13, 5, '#fff'); disc(c, -12, 13, 5, '#fff'); disc(c, 12, 13, 5, '#fff'); c.restore(); });
const dq = M(118, c => { oval(c, 62, 31, 52, 24, '#f5a01a', -.12); oval(c, 62, 50, 52, 24, '#0067b1', -.12); oval(c, 59, 41, 57, 27, '#fff', -.12); oval(c, 59, 41, 53, 24, '#ee3124', -.12); word(c, 'DQ', 59, 55, `italic 900 41px ${HV}`, '#fff'); });
const wendy = M(74, c => { disc(c, 37, 40, 36, '#e2203d'); disc(c, 37, 40, 32, '#fff'); for (const k of [-1, 1]) { c.strokeStyle = '#e2203d'; c.lineWidth = 8; c.beginPath(); c.moveTo(37 + k * 15, 38); c.quadraticCurveTo(37 + k * 32, 34, 37 + k * 27, 54); c.stroke(); disc(c, 37 + k * 18, 41, 4, '#5bb5e0'); } disc(c, 37, 36, 18, '#e2203d'); oval(c, 37, 42, 13, 14, '#f7c9a9'); poly(c, [[23, 38], [28, 27], [46, 27], [51, 38], [37, 33]], '#e2203d'); disc(c, 32, 42, 1.8, '#333'); disc(c, 42, 42, 1.8, '#333'); c.strokeStyle = '#b5202f'; c.lineWidth = 2; c.beginPath(); c.arc(37, 46, 5, .2, Math.PI - .2); c.stroke(); box(c, 24, 56, 26, 9, 3, '#5bb5e0'); });
const colonel = M(66, c => { box(c, 0, 3, 66, 74, 4, '#e4002b'); c.fillStyle = '#fff'; c.fillRect(9, 3, 9, 74); c.fillRect(48, 3, 9, 74); oval(c, 33, 34, 19, 23, '#fff'); oval(c, 33, 37, 14, 17, '#f3c6a5'); c.strokeStyle = '#111'; c.lineWidth = 2.4; c.strokeRect(21, 30, 10, 8); c.strokeRect(35, 30, 10, 8); poly(c, [[24, 46], [33, 43], [42, 46], [33, 49]], '#fff'); poly(c, [[28, 51], [38, 51], [33, 63]], '#fff'); poly(c, [[33, 63], [20, 58], [22, 71]], '#111'); poly(c, [[33, 63], [46, 58], [44, 71]], '#111'); });
const bk = M(84, c => { c.fillStyle = '#f5821f'; c.beginPath(); c.moveTo(10, 24); c.quadraticCurveTo(12, 3, 42, 3); c.quadraticCurveTo(72, 3, 74, 24); c.closePath(); c.fill(); c.beginPath(); c.moveTo(10, 58); c.lineTo(74, 58); c.quadraticCurveTo(70, 77, 42, 77); c.quadraticCurveTo(14, 77, 10, 58); c.fill(); word(c, 'BURGER', 42, 41, `900 19px ${RD}`, '#d62300'); word(c, 'KING', 42, 56, `900 19px ${RD}`, '#d62300'); });
const bell = M(72, c => { c.fillStyle = '#a77bca'; c.beginPath(); c.moveTo(36, 4); c.bezierCurveTo(58, 6, 56, 38, 70, 58); c.lineTo(2, 58); c.bezierCurveTo(16, 38, 14, 6, 36, 4); c.fill(); c.fillStyle = '#702082'; c.beginPath(); c.moveTo(42, 5); c.bezierCurveTo(58, 10, 56, 38, 70, 58); c.lineTo(36, 58); c.bezierCurveTo(50, 40, 50, 18, 42, 5); c.fill(); disc(c, 34, 66, 8, '#702082'); });
const circk = M(72, c => { ring(c, 36, 40, 28, 7, '#fff'); word(c, 'K', 36, 58, `900 48px ${HV}`, '#fff'); });
const esso = M(190, c => { oval(c, 95, 40, 94, 38, '#1c4e9d'); oval(c, 95, 40, 84, 31, '#fff'); word(c, 'Esso', 95, 59, `italic 900 56px ${HV}`, '#e4002b'); });
const pops = M(70, c => { disc(c, 35, 40, 33, '#f47a20'); ring(c, 35, 40, 27, 2.5, '#fff'); c.fillStyle = '#fff'; c.beginPath(); c.moveTo(20, 46); c.quadraticCurveTo(24, 24, 40, 26); c.lineTo(45, 19); c.lineTo(48, 27); c.lineTo(55, 31); c.lineTo(47, 34); c.quadraticCurveTo(50, 56, 32, 56); c.quadraticCurveTo(24, 55, 20, 46); c.fill(); });
const ups = M(60, c => { const s = (k, col) => { c.fillStyle = col; c.beginPath(); c.moveTo(30 - 26 * k, 40 - 30 * k); c.quadraticCurveTo(30, 40 - 42 * k, 30 + 26 * k, 40 - 30 * k); c.lineTo(30 + 26 * k, 40 + 10 * k); c.quadraticCurveTo(30 + 22 * k, 40 + 28 * k, 30, 40 + 36 * k); c.quadraticCurveTo(30 - 22 * k, 40 + 28 * k, 30 - 26 * k, 40 + 10 * k); c.fill(); }; s(1.05, '#ffb500'); s(.95, '#351c15'); word(c, 'ups', 30, 54, `900 30px ${RD}`, '#ffb500'); });
const seven = M(500, c => { c.fillStyle = '#fff'; c.fillRect(0, 3, 500, 74); c.fillStyle = '#f58220'; c.fillRect(0, 9, 500, 16); c.fillStyle = '#008061'; c.fillRect(0, 31, 500, 18); c.fillStyle = '#ee2526'; c.fillRect(0, 55, 500, 16); box(c, 312, 3, 84, 74, 0, '#008061'); box(c, 316, 6, 76, 68, 0, '#fff'); poly(c, [[326, 10], [382, 10], [382, 20], [364, 72], [348, 72], [364, 24], [326, 24]], '#f58220'); poly(c, [[360, 36], [377, 36], [364, 72], [348, 72]], '#ee2526'); word(c, 'ELEVEN', 354, 51, `900 15px ${HV}`, '#008061', '#fff', 5); });
const eagle = M(90, c => { const Y = '#fdb913'; poly(c, [[6, 10], [28, 20], [44, 36], [50, 14], [66, 4], [63, 22], [72, 20], [66, 34], [76, 34], [64, 48], [58, 56], [66, 72], [52, 64], [46, 74], [42, 60], [30, 56], [16, 44], [26, 42], [10, 30], [22, 29]], Y); });
const flag = M(64, c => { box(c, 0, 8, 64, 64, 3, '#e41c23'); poly(c, [[10, 20], [40, 20], [54, 34], [40, 48], [24, 48], [24, 62], [10, 62]], '#fff'); poly(c, [[24, 30], [38, 30], [42, 34], [38, 38], [24, 38]], '#e41c23'); });
const roof = M(86, c => { c.fillStyle = '#ee3124'; c.beginPath(); c.moveTo(4, 56); c.quadraticCurveTo(28, 44, 32, 18); c.quadraticCurveTo(46, 10, 58, 18); c.quadraticCurveTo(62, 42, 84, 50); c.quadraticCurveTo(44, 44, 4, 56); c.fill(); });
const caesar = M(54, c => { const o = '#f26b1d'; disc(c, 24, 17, 10, o); poly(c, [[14, 27], [36, 27], [42, 68], [8, 68]], o); c.strokeStyle = o; c.lineWidth = 5; c.beginPath(); c.moveTo(48, 6); c.lineTo(48, 74); c.moveTo(32, 34); c.lineTo(48, 42); c.stroke(); disc(c, 48, 14, 7, o); c.strokeStyle = '#fff'; c.lineWidth = 2.4; c.beginPath(); c.moveTo(16, 62); c.lineTo(32, 32); c.moveTo(25, 64); c.lineTo(36, 40); c.stroke(); });
const swish = col => M(70, c => { c.fillStyle = col; c.beginPath(); c.moveTo(2, 62); c.quadraticCurveTo(34, 60, 68, 14); c.quadraticCurveTo(50, 62, 20, 66); c.closePath(); c.fill(); });
const drug = M(64, c => { for (const [a, b] of [['#fff', 31], ['#0f4c9c', 26], ['#fff', 20], ['#e2231a', 15]]) disc(c, 32, 40, b, a); poly(c, [[32, 40], [64, 22], [64, 58]], '#cf1f2b'); });
const bmTri = M(66, c => { poly(c, [[33, 8], [64, 70], [2, 70]], '#d7282f'); word(c, 'M', 33, 66, `900 34px ${HV}`, '#fff'); });
const osm = M(72, c => { disc(c, 36, 40, 34, '#fff'); disc(c, 36, 40, 29, '#16171a'); poly(c, [[22, 62], [24, 28], [36, 18], [48, 28], [50, 62], [42, 60], [42, 36], [30, 36], [30, 60]], '#fff'); disc(c, 36, 42, 5, '#fff'); c.fillStyle = '#e4312b'; c.fillRect(24, 50, 24, 3); });
const gMark = M(62, c => { word(c, 'G', 31, 56, `900 60px ${HV}`, '#fff'); c.fillStyle = '#ee3124'; c.fillRect(8, 64, 46, 10); });
const mmTile = M(96, c => { box(c, 0, 5, 96, 70, 4, '#c8102e'); word(c, 'M&M', 48, 53, `700 38px ${SF}`, '#fff'); });
const shel = M(56, c => { c.strokeStyle = '#ee4b2b'; c.lineWidth = 9; c.beginPath(); c.moveTo(50, 12); c.lineTo(8, 12); c.lineTo(8, 36); c.lineTo(46, 36); c.lineTo(42, 66); c.lineTo(14, 66); c.stroke(); });
const swirl = M(64, c => { c.strokeStyle = '#7b2a90'; c.lineWidth = 9; c.beginPath(); for (let i = 0; i < 40; i++) { const a = i * .36, r = 3 + i * .68; c.lineTo(32 + cos(a) * r, 40 + sin(a) * r); } c.stroke(); });
const depot = M(76, c => { box(c, 0, 2, 76, 76, 0, '#f96302'); c.save(); c.translate(38, 40); c.rotate(-.72); word(c, 'THE HOME', 0, -5, `900 15px ${SL}`, '#fff'); word(c, 'DEPOT', 0, 16, `900 22px ${SL}`, '#fff'); c.restore(); });
const tagBB = M(44, c => { poly(c, [[4, 30], [16, 16], [42, 16], [42, 64], [4, 64]], '#fff200'); disc(c, 15, 30, 3.5, '#0046be'); });
const mroof = M(76, c => { c.strokeStyle = '#f58220'; c.lineWidth = 11; c.beginPath(); c.moveTo(4, 64); c.lineTo(28, 20); c.lineTo(40, 40); c.lineTo(54, 20); c.lineTo(70, 64); c.stroke(); });
const koro = M(70, c => { c.strokeStyle = '#da291c'; c.lineWidth = 8; c.beginPath(); c.ellipse(27, 40, 22, 27, .5, 0, P2); c.stroke(); c.beginPath(); c.ellipse(43, 40, 22, 27, -.5, 0, P2); c.stroke(); });
const bpRound = M(68, c => { disc(c, 34, 40, 33, '#d52b1e'); ring(c, 34, 40, 28, 2, '#fff'); word(c, 'bp', 34, 54, `italic 900 42px ${SF}`, '#fff'); });
const casLogo = M(118, c => { c.fillStyle = '#c8102e'; c.beginPath(); c.moveTo(0, 62); c.quadraticCurveTo(50, 78, 116, 54); c.quadraticCurveTo(50, 68, 0, 52); c.fill(); word(c, 'CAS', 59, 52, `italic 900 50px ${HV}`, '#c8102e'); });

const W = '#fff';
// name: [parts, panel colour behind, options: band = panel runs the full width, wall = colour for the same sign inside a mall]
const L = {
  'tim hortons': [[T('Tim Hortons', '#c8102e', SF, 'italic 700', 66, { e: W })], 0, { wall: '#3a2620', wfg: W }],
  'rbc': [[rbc, T('RBC Royal Bank', W, HV, 700, 50)], '#002d72', { band: 1 }],
  'royal bank': [[rbc, T('RBC Royal Bank', W, HV, 700, 50)], '#002d72', { band: 1 }],
  'td': [[td, T('Canada Trust', W, HV, 700, 48)], '#00693c', { band: 1 }],
  'scotiabank': [[scotia('#d8141c'), T('Scotiabank', '#d8141c', RD, 700, 62, { e: W })]],
  'bmo': [[T('BMO', W, SF, 700, 58), bmo], '#0060a9', { band: 1 }],
  'bank of montreal': [[T('BMO', W, SF, 700, 58), bmo], '#0060a9', { band: 1 }],
  'cibc': [[M(120, c => { box(c, 0, 0, 120, 80, 0, '#8b0e28'); word(c, 'CIBC', 60, 48, `700 42px ${SF}`, '#f5c04a'); c.fillStyle = '#f5c04a'; c.beginPath(); c.moveTo(8, 62); c.quadraticCurveTo(60, 50, 114, 56); c.quadraticCurveTo(60, 56, 8, 68); c.fill(); }), T('Banking Centre', '#f5c04a', HV, 700, 40)], '#c41230', { band: 1 }],
  'national bank': [[flag, T('NATIONAL BANK', W, HV, 700, 42)], '#16323f', { band: 1 }],
  'icici': [[T('ICICI Bank', W, HV, 700, 54)], '#b5202f'],
  'money mart': [[M(300, c => { oval(c, 150, 40, 62, 39, '#d8232a'); word(c, 'Money', 150, 38, `900 41px ${AB}`, W, '#141414', 10); word(c, 'Mart', 150, 72, `900 41px ${AB}`, W, '#141414', 10); })], '#f0b323', { band: 1, rim: '#141414' }],
  'cash 4 you': [[T('CA$H 4 YOU', '#e2231a', AB, 900, 56, { e: W })], '#f3cf3a'],
  'easyfinancial': [[T('easy', '#1b75bc', SF, 700, 60), T('financial', '#6cb33f', SF, 400, 60, { g: 0 })], '#fff'],
  'subway': [[T('SUB', W, AB, 'italic 900', 60), T('WAY', '#ffc72c', AB, 'italic 900', 60, { g: 0 }), M(34, c => poly(c, [[0, 34], [14, 34], [14, 24], [34, 40], [14, 56], [14, 46], [0, 46]], '#ffc72c'))], '#008938'],
  'petro': [[petro, T('PETRO-CANADA', W, HV, 900, 50)], '#e2231a', { band: 1 }],
  'circle k': [[T('CIRCLE', W, HV, 900, 54), circk], '#da291c', { rim: '#f58220' }],
  'couche-tard': [[T('CIRCLE', W, HV, 900, 54), circk], '#da291c'],
  'esso': [[esso]],
  'on the run': [[T('On the Run', W, RD, 'italic 900', 56)], '#1c4e9d'],
  'mobil': [[T('M', '#1c4e9d', CG, 900, 62), T('o', '#e4002b', CG, 900, 62, { g: 0 }), T('bil', '#1c4e9d', CG, 900, 62, { g: 0 })], '#fff'],
  'shell': [[pecten, T('Shell', '#dd1d21', HV, 900, 56)], '#fbce07', { band: 1 }],
  'husky': [[T('Husky', W, HV, 'italic 900', 62)], '#00477f', { band: 1, rim: '#e2231a' }],
  'ultramar': [[eagle, T('Ultramar', W, HV, 'italic 900', 56)], '#0060b0', { band: 1 }],
  'pioneer': [[T('PIONEER', '#00703c', HV, 900, 54)], '#fff', { rim: '#e2231a' }],
  'canadian tire gas': [[ctire, T('GAS+', W, HV, 900, 54)], '#d6001c'],
  '7-eleven': [[seven], '#fff', { band: 1 }],
  'shoppers': [[two(T('SHOPPERS', W, HV, 900, 40), T('DRUG MART', W, HV, 900, 29)), drug], '#cf1f2b', { band: 1 }],
  'rexall': [[M(230, c => { oval(c, 115, 40, 114, 39, '#fff'); oval(c, 115, 40, 109, 35, '#10264f'); word(c, 'Rexall', 115, 59, `italic 900 54px ${SF}`, W); })]],
  'pharma plus': [[T('Pharma', '#10264f', HV, 700, 52), T('Plus', '#d8232a', HV, 700, 52, { g: 0 })]],
  'i.d.a': [[T('I\u00b7D\u00b7A', '#d8232a', AB, 900, 56, { e: W }), T('PHARMACY', W, HV, 700, 44)], '#2c2e33', { band: 1 }],
  'ida ': [[T('I\u00b7D\u00b7A', '#d8232a', AB, 900, 56, { e: W }), T('PHARMACY', W, HV, 700, 44)], '#2c2e33', { band: 1 }],
  'pharmasave': [[T('PHARMASAVE', W, HV, 900, 54)], '#d6131b', { band: 1 }],
  'guardian': [[gMark, T('Guardian', W, HV, 900, 52)], '#00704f'],
  'hasty market': [[T('Hasty Market', '#e2231a', SL, 900, 62, { e: W })]],
  'daisy mart': [[T('Daisy Mart', '#c8202c', SL, 700, 56), M(40, c => { for (let i = 0; i < 6; i++) disc(c, 20 + cos(i * 1.047) * 11, 40 + sin(i * 1.047) * 11, 7, '#c8202c'); disc(c, 20, 40, 6, '#ffd21a'); })], '#efeae0', { band: 1 }],
  'dollarama': [[T('DOLLARAMA', '#ffe200', AB, 900, 56), M(34, c => { for (const k of [0, 1, 2]) c.fillStyle = '#ffe200', c.fillRect(4 + k * 10, 16 + k * 6, 6, 48 - k * 12); })], '#00703c', { rim: '#0a4f2c' }],
  'dollar tree': [[T('DOLLAR TREE', W, AB, 'italic 900', 50), M(44, c => leaf(c, 22, 42, .5, '#e2231a'))], '#00803c'],
  'pizza pizza': [[T('pizza', W, RD, 900, 64), T('pizza', W, RD, 900, 64, { g: 14 })], '#f26522', { rim: '#fff' }],
  'pizza nova': [[T('PIZZA NOVA', '#e2231a', SL, 900, 56, { e: W })], '#1f8a3c', { band: 1 }],
  'pizza hut': [[roof, T('Pizza Hut', W, SC, 700, 66, { e: '#1a1a1a' })]],
  'pizzaiolo': [[two(T('PIZZAIOLO', W, HV, 900, 46, { e: '#1f9a46' }), T("THE PIZZA MAKER'S PIZZA", W, HV, 700, 18))], '#15171a'],
  'pizzaville': [[T('Pizzaville', W, SF, 'italic 900', 58)], '#d6131b'],
  'popular pizza': [[T('POPULAR PIZZA', W, AB, 900, 46)], '#d6131b', { band: 1 }],
  '241 pizza': [[T('2', '#e2231a', AB, 900, 62), T('4', '#00843d', AB, 900, 62, { g: 0 }), T('1', '#e2231a', AB, 900, 62, { g: 0 }), T('PIZZA', '#00843d', AB, 900, 48)], '#f6f0d8', { band: 1 }],
  "gino's": [[T("GINO'S PIZZA", '#e2231a', AB, 900, 52, { e: W })], 0],
  'little caesars': [[caesar, T('Little Caesars', '#f26b1d', SF, 900, 54, { e: W })]],
  "domino's": [[domino, T("Domino's", W, HV, 900, 56)], '#0b648f', { band: 1 }],
  'mcdonald': [[arches, T("McDonald's", W, HV, 700, 52, { e: '#4a2418' })], 0, { wall: '#27251f' }],
  'a&w': [[M(210, c => { oval(c, 105, 40, 104, 39, W); oval(c, 105, 40, 99, 35, '#f37021'); word(c, 'A&W', 105, 62, `900 58px ${AB}`, W, '#4a2412', 9); })]],
  'starbucks': [[siren, T('STARBUCKS', W, HV, 900, 52)], '#1f1f1f'],
  'second cup': [[T('Second Cup', W, CG, 700, 52)], '#1b1b1b'],
  'kfc': [[T('KFC', W, HV, 'italic 900', 66), { ...colonel, g: 24 }], '#1b1b1d'],
  'popeyes': [[T('POPEYES', '#f47a20', SF, 900, 62, { e: W }), pops]],
  'taco bell': [[bell, T('TACO BELL', W, HV, 900, 52)], '#3b1a52'],
  'burger king': [[bk, T('BURGER KING', '#d62300', RD, 900, 44)], '#f5ebdc'],
  "wendy's": [[T("Wendy's", '#e2203d', SC, 700, 74, { e: W }), wendy]],
  'dairy queen': [[dq, T('Dairy Queen', W, SC, 'italic 700', 58)], '#0b5aa5', { band: 1 }],
  "harvey's": [[T("HARVEY'S", '#f26522', SL, 900, 64, { e: W })], 0, { wall: '#3a3a30' }],
  'mr. sub': [[T('MR.SUB', '#d6131b', SL, 900, 66, { e: W })]],
  'mr. lube': [[T('MR. LUBE', '#0b3f95', AB, 900, 52), two(T('+', '#0b3f95', AB, 900, 30), T('TIRES', '#0b3f95', AB, 900, 26))], '#ffc20e', { band: 1, rim: '#0b3f95' }],
  'mary brown': [[T("Mary Brown's", W, SF, 'italic 900', 54)], '#d6131b'],
  "osmow's": [[osm, two(T("Osmow's", '#f0573a', SF, 'italic 900', 48, { e: '#ffe9c9' }), T('SHAWARMA', W, HV, 700, 22))], '#17181a'],
  'lazeez': [[T('LAZEEZ', W, HV, 900, 50), T('SHAWARMA', W, HV, 700, 40)], '#c8102e', { band: 1 }],
  "shelby's": [[shel, two(T("SHELBY'S", W, SF, 700, 50), T('LEGENDARY SHAWARMA', '#ee4b2b', HV, 700, 17))], '#26282d'],
  'barburrito': [[T('bar', '#e4312b', HV, 900, 58), T('BURRITO', '#8cc63f', HV, 900, 52, { g: 0 })], '#1e1f21'],
  'bar burrito': [[T('bar', '#e4312b', HV, 900, 58), T('BURRITO', '#8cc63f', HV, 900, 52, { g: 0 })], '#1e1f21'],
  'quesada': [[two(T('Quesada', W, HV, 900, 52), T('BURRITOS & TACOS', '#c9c4e6', HV, 700, 18))], '#1f2147'],
  'fat bastard': [[two(T('FAT BASTARD', W, CN, 400, 46), T('BURRITO CO.', W, CN, 400, 24, { b: '#d6131b' }))], '#1b1b1d', { band: 1 }],
  'burrito boyz': [[T('BURRITO', W, CN, 400, 58), T('BOYZ', '#e2231a', CN, 400, 58)], '#1b1b1d'],
  'pita pit': [[M(240, c => { oval(c, 120, 40, 119, 39, '#2a4a33'); oval(c, 120, 40, 114, 34, '#3c4246'); word(c, 'Pita Pit', 120, 58, `900 52px ${RD}`, W); })]],
  'firehouse': [[T('FIREHOUSE SUBS', W, CN, 400, 54, { e: '#111' })], '#b5121b', { rim: '#f3c11b' }],
  'booster': [[T('Booster', '#ffd21a', RD, 900, 54, { e: '#5b2a86', ew: 11 }), swirl, T('Juice', '#ffd21a', RD, 900, 54, { e: '#5b2a86', ew: 11 })]],
  'freshii': [[T('freshii', '#7ab800', CG, 700, 62)], '#fff'],
  'meltwich': [[two(T('MELTwich', '#ffc20e', RD, 900, 50), T('food co.', W, RD, 700, 24))], '#1b1b1d'],
  'thai express': [[T('THA\u00cf EXPRESS', W, HV, 700, 50)], '#1d1d1f'],
  'tha\u00ef express': [[T('THA\u00cf EXPRESS', W, HV, 700, 50)], '#1d1d1f'],
  'coco fresh': [[T('CoCo', '#f26522', RD, 900, 60, { e: W }), two(T('FRESH TEA', '#f26522', RD, 700, 26, { e: W }), T('& JUICE', '#f26522', RD, 700, 26, { e: W }))]],
  'eggsmart': [[two(T('eggsmart', W, CG, 700, 50), T('BREAKFAST  BRUNCH  LUNCH', W, HV, 700, 16))], '#2b2725'],
  'sunset grill': [[T('Sunset Grill', '#d6131b', SF, 'italic 900', 60, { e: W })]],
  'swiss chalet': [[T('SWISS CHALET', '#d6131b', SF, 900, 52, { e: W })]],
  'kelsey': [[T('KELSEYS', '#e2231a', SL, 900, 62, { e: W })]],
  "montana's": [[two(T("MONTANA'S", '#e2231a', SL, 900, 48, { e: '#f6e7c8' }), T('BBQ & BAR', '#f6e7c8', SL, 700, 24))], '#3a241a'],
  'boston pizza': [[bpRound, T('BOSTON PIZZA', '#d52b1e', SF, 900, 50, { e: W })]],
  'st. louis': [[two(T('St.Louis', '#e2231a', SF, 'italic 900', 50, { e: W }), T('BAR & GRILL', W, HV, 700, 20))], '#1b1b1d'],
  "turtle jack's": [[T("TURTLE JACK'S", '#e2231a', SF, 900, 50, { e: '#3b0d0d' })]],
  'wild wing': [[two(T('WILD WING', '#e2231a', AB, 'italic 900', 50, { e: '#141414' }), T('BAR & GRILL', W, HV, 'italic 900', 22, { e: '#141414' }))]],
  'mandarin': [[T('M A N D A R I N', '#ff5f8f', HV, 700, 46)], 0, { wall: '#2a2a2c' }],
  'the keg': [[T('THE KEG', W, SL, 700, 48), T('STEAKHOUSE + BAR', W, HV, 700, 24)], '#1d1a18'],
  'hakkalicious': [[T('hakka', W, RD, 900, 54), T('licious', '#f58220', RD, 900, 54, { g: 0 })], '#1b1b1d', { band: 1 }],
  "tinnel's": [[T("TinNel's Patties", '#c2307f', SF, 700, 54)], '#f3ecd2', { band: 1 }],
  'sector 17': [[T('SECTOR 17', '#c8202c', CN, 400, 62)]],
  'canadian tire': [[ctire, T('CANADIAN TIRE', W, HV, 900, 48, { e: '#8c2a1c' })], 0, { wall: '#d6001c' }],
  'walmart': [[T('Walmart', W, RD, 900, 62), spark], '#0053e2', { band: 1 }],
  'no frills': [[T('NO', '#111', AB, 900, 62), T('FRILLS', '#111', AB, 900, 62, { g: 2 })], '#ffe600', { band: 1 }],
  'nofrills': [[T('NO', '#111', AB, 900, 62), T('FRILLS', '#111', AB, 900, 62, { g: 2 })], '#ffe600', { band: 1 }],
  'food basics': [[two(T('food', W, RD, 700, 26), T('Basics', '#ffe600', SF, 900, 50))], '#00a04a', { band: 1 }],
  'chalo': [[two(T('CHALO!', '#2b3a2a', CG, 700, 40), T('FRESHCO', '#1b1c1a', HV, 900, 28))], '#f2e500', { band: 1 }],
  'metro': [[T('metro', '#e2231a', HV, 900, 70, { e: W })]],
  'sobeys': [[T('Sobeys', '#00834a', SF, 'italic 700', 66, { e: W })]],
  'fortinos': [[T('FORTINOS', '#b5202f', SF, 700, 58, { e: W })]],
  'rabba': [[T('RABBA', '#e2231a', SF, 900, 58, { e: '#ffe7a3' })], '#1f4a3a'],
  'm&m': [[mmTile, T('FOOD MARKET', '#1d3557', HV, 700, 44)], '#f7f5ef', { band: 1 }],
  'warraich': [[T('Warraich', '#c8202c', SF, 900, 54, { e: W }), T('Meats', '#141414', SF, 900, 54, { e: W })]],
  'lcbo': [[T('L C B O', '#f4f1ea', SF, 700, 66, { e: '#3b3330' })], 0, { wall: '#3b3330' }],
  'beer store': [[two(T('BEER', W, HV, 900, 42), T('STORE', W, HV, 900, 34))], '#202a36'],
  'the beer store': [[T('THE', '#f2a900', HV, 900, 26), two(T('BEER', W, HV, 900, 40), T('STORE', W, HV, 900, 34))], '#202a36'],
  'wine rack': [[T('WINE RACK', W, HV, 700, 54)], '#5a1a2b'],
  'pet valu': [[T('pet', W, HV, 900, 54), T('valu', '#2e9fe6', HV, 900, 54, { g: 1 }), T('your pet \u00b7 your store', W, HV, 400, 26)], '#1e2230', { band: 1 }],
  'petsmart': [[T('PET', '#e2231a', AB, 'italic 900', 56, { e: W }), T('SMART', '#1c4fa1', AB, 'italic 900', 56, { g: 0, e: W })]],
  'global pet': [[T('GLOBAL PET FOODS', W, CN, 400, 54)], '#8e1b22', { band: 1 }],
  'sleep country': [[T('SleepCountry', W, HV, 900, 58)], '#c8102e', { band: 1 }],
  'the brick': [[two(T('The', W, SF, 700, 24), T('BRICK', W, AB, 900, 52))], '#d6131b'],
  'staples': [[T('STAPLES', W, HV, 900, 60)], '#cc0000', { band: 1 }],
  'best buy': [[two(T('BEST', W, HV, 900, 38), T('BUY', W, HV, 900, 38)), tagBB], '#0046be'],
  'home depot': [[depot, T('THE HOME DEPOT', '#f96302', SL, 900, 42)], '#fff'],
  'the home depot': [[depot, T('THE HOME DEPOT', '#f96302', SL, 900, 42)], '#fff'],
  "lowe's": [[T("LOWE'S", W, HV, 900, 62)], '#012169'],
  'rona': [[T('RONA', W, HV, 900, 62), T('+', '#ffd21a', HV, 900, 62, { g: 2 })], '#004b93'],
  'sherwin': [[M(46, c => { disc(c, 23, 46, 20, W); c.fillStyle = '#d8232a'; c.beginPath(); c.moveTo(4, 46); c.quadraticCurveTo(6, 10, 30, 12); c.quadraticCurveTo(44, 20, 42, 46); c.quadraticCurveTo(23, 30, 4, 46); c.fill(); }), T('Sherwin-Williams Paints', W, HV, 900, 46)], '#0d57a6', { band: 1 }],
  'benjamin moore': [[bmTri, T('Benjamin Moore', W, HV, 700, 50, { e: '#3b3330' })], 0, { wall: '#3b3330' }],
  'dulux': [[T('Dulux', W, SF, 700, 52), T('PAINTS', W, HV, 700, 34)], '#14306b'],
  'sport chek': [[T('SPORTCHEK', W, HV, 'italic 900', 56), swish('#e4002b')], '#17181a', { band: 1 }],
  "mark's": [[T("Mark's", W, HV, 900, 62)], '#e8702a', { band: 1, rim: '#17181a' }],
  'winners': [[T('W I N N E R S', W, HV, 700, 50)], '#111'],
  'marshalls': [[T('Marshalls', W, SF, 'italic 700', 60)], '#1d3a8a'],
  'michaels': [[T('Michaels', '#d6131b', SC, 700, 76, { e: W })]],
  'party city': [[T('Party', '#e2231a', RD, 900, 54, { e: W }), T('City', '#1c5fb0', RD, 900, 54, { e: W })]],
  'giant tiger': [[T('GIANT', '#111', AB, 900, 50), T('TIGER', '#111', AB, 900, 50)], '#ffd200'],
  'canadian appliance': [[casLogo, two(T('CANADIAN APPLIANCE', '#222', HV, 700, 28), T('S O U R C E', '#222', HV, 700, 24))], '#f2ede0', { band: 1 }],
  'salvation army': [[T('THRIFT', W, AB, 900, 50), M(56, c => { const s = (k, q) => { c.fillStyle = q; c.beginPath(); c.moveTo(28 - 26 * k, 40 - 30 * k); c.lineTo(28 + 26 * k, 40 - 30 * k); c.lineTo(28 + 26 * k, 40 + 8 * k); c.lineTo(28, 40 + 34 * k); c.lineTo(28 - 26 * k, 40 + 8 * k); c.fill(); }; s(1, W); s(.86, '#e2231a'); word(c, 'S', 28, 50, `900 28px ${SF}`, W); }), T('STORE', W, AB, 900, 50)], '#123f8c', { band: 1 }],
  'the salvation army': [[T('THRIFT', W, AB, 900, 50), T('STORE', W, AB, 900, 50)], '#123f8c', { band: 1 }],
  'rogers': [[koro, T('ROGERS', '#da291c', HV, 900, 56, { e: W })]],
  'bell': [[T('Bell', W, HV, 700, 64)], '#00549a', { only: 1, band: 1 }],
  'freedom': [[T('Freedom', '#1d2f8f', HV, 900, 52), T('mobile', '#1d2f8f', HV, 700, 46)], '#fff'],
  'the ups': [[ups, T('THE UPS STORE', W, RD, 700, 46)], '#26282c', { band: 1 }],
  'first choice': [[two(T('First', '#e2231a', AB, 900, 36, { e: W }), T('Choice', '#e2231a', AB, 900, 32, { e: W })), T('HairCutters', W, SC, 700, 66, { e: '#d6131b', ew: 9 })]],
  'great clips': [[T('Great Clips', W, SF, 700, 62, { e: '#4a3a33' })], 0, { wall: '#00694f' }],
  'sally beauty': [[T('SALLY', '#d6131b', AB, 900, 58, { e: W }), two(T('BEAUTY', '#d6131b', HV, 900, 28, { e: W }), T('SUPPLY', '#d6131b', HV, 900, 28, { e: W }))]],
  'hakim optical': [[T('HAKIM OPTICAL', '#d8431c', HV, 900, 52, { e: W })]],
  'spiritleaf': [[two(T('SPIRITLEAF', W, HV, 700, 46), T('CANNABIS', W, HV, 700, 20))], '#5c6063'],
  'value buds': [[T('Value', W, HV, 900, 54), T('Buds', '#f2e500', HV, 900, 54)], '#161616'],
  'canna cabana': [[T('CANNA', W, HV, 900, 46), T('Cabana', '#ff4d4d', SC, 700, 62)], '#2b2a28'],
  'midas': [[T('MIDAS', '#ffc20e', AB, 'italic 900', 62, { e: '#141414' })]],
  'goodyear': [[T('GOOD', '#ffd21a', HV, 'italic 900', 56), T('YEAR', '#ffd21a', HV, 'italic 900', 56, { g: 2 })], '#0b3f95', { band: 1 }],
  'active green': [[T('Active Green + Ross', W, RD, 900, 46)], '#0a7a4b', { band: 1 }],
  'master mechanic': [[mroof, two(T('Master', '#0f4c9c', HV, 900, 36), T('MECHANIC', '#0f4c9c', HV, 900, 34))], '#fff'],
  'gnc': [[T('GNC', '#d6131b', HV, 900, 70, { e: W })]],
  'eb games': [[T('EB', W, HV, 'italic 900', 60), T('GAMES', '#ffd21a', HV, 'italic 900', 60)], '#1b1b1d'],
};
const keys = Object.keys(L).sort((a, b) => b.length - a.length), seen = new Map();
export function logoOf(n) {
  let r = seen.get(n); if (r !== undefined) return r; const q = n.toLowerCase().replace(/\u2019/g, "'").replace(/^(?:the )?ida\b/, 'ida ').replace(/^sportchek/, 'sport chek').replace(/^bar burrito/, 'barburrito'); r = null;
  for (const k of keys) if (q.startsWith(k) && !/[a-z]/.test(k.length > 5 ? '' : q[k.length] || '') && !(L[k][2]?.only && q !== k && !/^bell (mobility|canada|world|store)/.test(q))) { const [p, bg, o = {}] = L[k]; r = { k, p, bg: bg || 0, o }; break; }
  seen.set(n, r); return r;
}
const dark = h => { const v = parseInt(h.length < 5 ? h.slice(1).replace(/./g, '$&$&') : h.slice(1), 16); return (v >> 16) * .3 + (v >> 8 & 255) * .59 + (v & 255) * .11 < 70; };
const setFont = (c, t) => { c.font = `${t.w} ${t.z}px ${t.f}`; return c.measureText(t.s).width; };
// draws the sign in the middle of a strip; gives back how wide it came out
export function drawLogo(c, G, cx, cy, W2, H, { panel = true, clean = 0, onDark = false } = {}) {
  c.save(); c.textBaseline = 'alphabetic'; c.textAlign = 'left'; c.lineJoin = 'round';
  const ps = G.p, ws = ps.map(p => p.fn ? p.w : p.two ? max(...p.two.map(t => setFont(c, t))) : setFont(c, p)), gs = ps.map((p, i) => i ? p.g ?? 12 : 0), pad = G.bg ? 14 : 5;
  let tot = ws.reduce((a, b) => a + b, 0) + gs.reduce((a, b) => a + b, 0); const k = min(H / 80, W2 / (tot + pad * 2)), full = G.o.band ? W2 / k : tot + pad * 2;
  c.translate(cx, cy); c.scale(k, k); c.translate(0, -40);
  if (G.bg && panel) { const t = 0, hh = 80; if (G.o.rim) { c.fillStyle = G.o.rim; c.fillRect(-full / 2, t, full, hh); c.fillStyle = G.bg; c.fillRect(-full / 2 + (G.o.band ? 0 : 5), t + 6, full - (G.o.band ? 0 : 10), hh - 12); } else { c.fillStyle = G.bg; c.fillRect(-full / 2, t, full, hh); } }
  let x = -tot / 2; const put = (t, X, y) => { setFont(c, t); let col = G.o.wfg && onDark ? G.o.wfg : t.c; if (onDark && !G.bg && dark(col)) col = '#fff'; if (t.b) { const w = c.measureText(t.s).width; c.fillStyle = t.b; c.fillRect(X - 6, y - t.z * .9, w + 12, t.z * 1.12); } if (t.e && !(clean && !t.ew)) { c.lineWidth = t.ew || t.z * .14; c.strokeStyle = t.e; c.strokeText(t.s, X, y); } c.fillStyle = col; c.fillText(t.s, X, y); };
  ps.forEach((p, i) => { x += gs[i]; if (p.fn) { c.save(); c.translate(x, 0); p.fn(c); c.restore(); } else if (p.two) { const [a, b] = p.two, h = (a.z + b.z) * .78 + 5, y = 40 - h / 2 + a.z * .78; c.textAlign = 'left'; put(a, x + (ws[i] - setFont(c, a)) / 2, y); put(b, x + (ws[i] - setFont(c, b)) / 2, y + b.z * .78 + 5); } else { c.textAlign = 'left'; put(p, x, 40 + p.z * .36); } x += ws[i]; c.textAlign = 'left'; });
  c.restore(); return full * k;
}
