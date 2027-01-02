// The little round marks on both maps, drawn by hand so each kind of place reads at a glance
export const KINDS = { fly: ['Planes and helicopters', '#2b6fe0'], job: ['Side jobs', '#0ea79f'], free: ['Strangers', '#e0447c'], sun: ['Sunflowers', '#ffc62e'], jump: ['Stunt jumps', '#ff5a2a'], food: ['Food', '#e8772e'], shop: ['Shops', '#3d8fd6'], style: ['Clothes and hair', '#d9468f'], cash: ['Banks', '#3fae49'], care: ['Pharmacy and doctors', '#d63a3a'], fuel: ['Gas', '#8a6bd1'], park: ['Parks', '#3c9a55'], school: ['Schools', '#5a78c8'], pray: ['Places of worship', '#a58452'], more: ['Everything else', '#66757e'] };
const OF = { restaurant: 'food', fast_food: 'food', cafe: 'food', ice_cream: 'food', bakery: 'food', supermarket: 'shop', convenience: 'shop', variety_store: 'shop', greengrocer: 'shop', butcher: 'shop', mall: 'shop', shop: 'shop', houseware: 'shop', electronics: 'shop', mobile_phone: 'shop', department_store: 'shop', clothes: 'style', jewelry: 'style', hairdresser: 'style', beauty: 'style', bank: 'cash', money_lender: 'cash', pharmacy: 'care', chemist: 'care', doctors: 'care', dentist: 'care', clinic: 'care', optician: 'care', hospital: 'care', fuel: 'fuel', park: 'park', school: 'school', library: 'school', prep_school: 'school', kindergarten: 'school', place_of_worship: 'pray', worship: 'pray' };
// Few, plain groups for the big map. Each one is a switch; only the first two are on to begin with
export const GROUPS = [
  { id: 'job', n: 'Missions', k: ['job'], on: 1 },
  { id: 'free', n: 'Strangers and free stuff', k: ['free', 'sun'], on: 1 },
  { id: 'fly', n: 'Planes and helicopters', k: ['fly'], on: 1 },
  { id: 'jump', n: 'Stunt jumps', k: ['jump'] },
  { id: 'food', n: 'Food', k: ['food'] },
  { id: 'shop', n: 'Shops, banks and gas', k: ['shop', 'style', 'cash', 'care', 'fuel'] },
  { id: 'park', n: 'Parks, schools and worship', k: ['park', 'school', 'pray', 'more'] },
];
export const groupOf = k => GROUPS.find(g => g.k.includes(k)) || GROUPS[5];
export const kindOf = t => OF[t] || 'more';
export function mark(c, k, x, y, r, big) {
  c.save(); c.translate(x, y); c.scale(r / 10, r / 10); c.beginPath(); c.arc(0, 0, big ? 11.6 : 10, 0, 7); c.fillStyle = big ? '#fff' : '#0b0f12'; c.fill(); c.beginPath(); c.arc(0, 0, big ? 9.8 : 8.7, 0, 7); c.fillStyle = KINDS[k][1]; c.fill(); c.fillStyle = c.strokeStyle = k === 'sun' ? '#4a2a12' : '#fff'; c.lineWidth = 1.7; c.lineCap = c.lineJoin = 'round'; c.beginPath();
  const L = (...p) => { c.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]); };
  if (k === 'food') { L(-2.6, -5, -2.6, 5); L(-4.4, -5, -4.4, -2, -2.6, -.8, -.8, -2, -.8, -5); L(3, 5, 3, -5, 4.6, -2.6, 4.4, .6, 3, .8); c.stroke(); }
  else if (k === 'fly') { L(0, -6, 1.2, -3, 1.2, -1, 6, 2, 6, 3.4, 1.2, 2, 1, 4.2, 2.6, 5.6, -2.6, 5.6, -1, 4.2, -1.2, 2, -6, 3.4, -6, 2, -1.2, -1, -1.2, -3); c.fill(); }
  else if (k === 'shop') { L(-4.4, -1.6, 4.4, -1.6, 3.6, 5, -3.6, 5, -4.4, -1.6); c.fill(); c.beginPath(); c.arc(0, -2, 2.4, Math.PI, 0); c.stroke(); }
  else if (k === 'style') { L(-2, -4.6, -5.2, -2.6, -4, -.2, -2.8, -.8, -2.8, 5, 2.8, 5, 2.8, -.8, 4, -.2, 5.2, -2.6, 2, -4.6, 0, -3, -2, -4.6); c.fill(); }
  else if (k === 'care') { c.rect(-1.7, -5, 3.4, 10); c.rect(-5, -1.7, 10, 3.4); c.fill(); }
  else if (k === 'cash') { c.arc(0, -1.9, 2.3, -.5, Math.PI / 2, true); c.arc(0, 2.3, 2.1, -Math.PI / 2, Math.PI * .85); c.stroke(); c.beginPath(); L(0, -5.8, 0, 5.8); c.stroke(); }
  else if (k === 'fuel') { c.rect(-4, -4.6, 5, 9.4); c.fill(); c.beginPath(); L(1, -1, 3, -1, 3, 3, 4.6, 3, 4.6, -2.4, 3, -4); c.stroke(); }
  else if (k === 'park') { L(0, 1, 0, 5.4); c.stroke(); c.beginPath(); L(0, -6, 4.2, 2, -4.2, 2); c.fill(); }
  else if (k === 'school') { L(0, -4.6, 6, -1.8, 0, 1, -6, -1.8); c.fill(); c.beginPath(); L(-3.2, .6, -3.2, 3.4, 0, 4.8, 3.2, 3.4, 3.2, .6); c.stroke(); }
  else if (k === 'pray') { L(-4.6, 5, -4.6, -.4, 0, -5.4, 4.6, -.4, 4.6, 5, 1.5, 5, 1.5, 1.4, -1.5, 1.4, -1.5, 5); c.fill(); }
  else if (k === 'jump') { L(-5.4, 4.4, 4.6, 4.4, 4.6, -1.4); c.fill(); c.beginPath(); L(-3.6, -.8, 1.6, -4.6); L(-1.4, -5, 1.8, -4.8, 1, -1.8); c.stroke(); }
  else if (k === 'sun') { for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; c.moveTo(Math.cos(a) * 5.4 + 1.3, Math.sin(a) * 5.4); c.arc(Math.cos(a) * 5.4, Math.sin(a) * 5.4, 1.3, 0, 7); } c.moveTo(3, 0); c.arc(0, 0, 3, 0, 7); c.fill(); }
  else if (k === 'free') { c.arc(-1.6, -1.2, 3.4, 0, 7); c.fill(); c.beginPath(); c.arc(3, 2.4, 2.5, 0, 7); c.fill(); c.beginPath(); L(-3.6, 1, -4.6, 5, -.6, 2); c.fill(); }
  else if (k === 'job') { c.arc(0, -2.6, 2.4, 0, 7); c.fill(); c.beginPath(); c.arc(0, 5, 4.4, Math.PI, 0); c.fill(); }
  else { c.arc(0, 0, 2.6, 0, 7); c.fill(); }
  c.restore();
}
