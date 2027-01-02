// Fast travel: pick a place by name, or point anywhere on the map
export const SPOTS = [
  ['Home', null, 'Your street'],
  ['Mount Pleasant GO', 345, 1130, 'The village square and the station'],
  ['Bramalea City Centre', 8251, -3465, 'The big mall. Go inside'],
  ['Downtown Brampton', 5288, 40, 'City Hall and Garden Square'],
  ['Trinity Common', 4930, -4830, 'Shops by the 410'],
  ['Georgetown Marketplace', -5975, 4060, 'The mall on Guelph Street'],
  ['Downtown Georgetown', -7850, 3900, 'Old Main Street'],
  ['Chinguacousy Park', 8920, -4319, 'Bramalea Road and Queen'],
  ['CAA Centre', 9389, 2072, 'The arena in the south'],
  ['Shoppers World', 6892, 2164, 'Main and Steeles'],
  ['Heart Lake', 2602, -5242, 'Kennedy and Sandalwood'],
  ['Brampton Civic Hospital', 6544, -6822, 'Bovaird and Bramalea'],
  ["Professor's Lake", 7424, -6744, 'The beach in the city'],
  ['Springdale', 5153, -8023, 'The library and the shops'],
  ['Gore Meadows', 10569, -12001, 'Castlemore and the far east'],
  ['Cassie Campbell', 64, -1231, 'The rec centre up Chinguacousy'],
  ['Caledon, Southfields', -114, -7839, 'Where the city stops'],
];
// X: { go(x, z, name), at(name) for home, close, here() }
export function makeTravel(X) {
  const $ = q => document.querySelector(q), css = document.createElement('style');
  css.textContent = `#mgo,#mpl{width:100%;min-height:52px;font-size:21px;text-align:left;padding:0 16px;background:#0b0f12e6}#mgo{background:var(--sun,#ffc62e);color:#14181b;font-weight:800;margin-bottom:3px}#mpl{margin-bottom:8px}
#map.places #mlist{display:block;max-height:calc(100dvh - 330px);overflow-y:auto;overscroll-behavior:contain}#map.places #mlist button{display:block;min-height:54px;padding:6px 16px;margin-bottom:3px}#map.places #mlist small{display:block;font-size:15px;font-weight:600;color:#aeb9bf}
@media(max-height:560px){#mgo,#mpl{min-height:46px;font-size:18px;margin-bottom:3px}#map.places #mcard{display:none}#map.places #mlist{max-height:calc(100dvh - 212px)}}
#trip{position:fixed;inset:0;z-index:60;background:#0b0f12;color:#fff;display:flex;flex-direction:column;justify-content:flex-end;padding:clamp(20px,6vw,90px);opacity:0;pointer-events:none;transition:opacity .22s}#trip.on{opacity:1;pointer-events:auto}#trip b{font:800 clamp(40px,8vw,96px)/.95 'Saira Condensed',sans-serif}#trip span{font:600 22px 'Saira Condensed',sans-serif;color:#c3ccd1;margin-top:10px}#trip i{position:relative;display:block;height:6px;width:min(420px,70vw);margin-top:20px;background:#ffffff22;overflow:hidden}#trip i::after{content:'';position:absolute;inset:0;width:35%;background:#ffc62e}#trip.on i::after{animation:trip 1.5s ease-in-out infinite alternate}@keyframes trip{to{transform:translateX(186%)}}`; document.head.append(css);
  const trip = document.createElement('div'); trip.id = 'trip'; trip.setAttribute('role', 'status'); trip.innerHTML = '<b></b><span></span><i></i>'; document.body.append(trip);
  const go = document.createElement('button'), pl = document.createElement('button'); go.id = 'mgo'; pl.id = 'mpl'; go.textContent = 'Fast travel here'; go.tabIndex = pl.tabIndex = -1; $('#mcard').after(go, pl);
  let open = false, sel = 0;
  const spot = i => { const s = SPOTS[i]; if (s[1] !== null) return { n: s[0], x: s[1], z: s[2] }; const h = X.home(); return { n: 'Home', x: h[0], z: h[1] }; };
  const fill = () => { $('#map').classList.toggle('places', open); pl.textContent = open ? 'Back to the map list' : 'Pick a place to go'; if (!open) { X.kinds(); return; } const L = $('#mlist'); L.innerHTML = ''; SPOTS.forEach((s, i) => { const b = document.createElement('button'), t = document.createElement('small'); b.tabIndex = -1; b.textContent = s[0]; t.textContent = s[1] === null ? s[2] : s[3]; b.append(t); if (i === sel && X.pad()) b.dataset.at = ''; b.onclick = () => { sel = i; leave(); }; b.onpointerenter = e => { if (e.pointerType === 'mouse') X.look(spot(i)); }; L.append(b); }); L.children[sel]?.scrollIntoView({ block: 'nearest' }); };
  const leave = () => { const p = spot(sel); open = false; fill(); X.go(p.x, p.z, p.n); };
  go.onclick = () => X.here(); pl.onclick = () => toggle();
  const toggle = () => { open = !open; X.tick(); fill(); if (open && X.pad()) X.look(spot(sel)); };
  return {
    get open() { return open; }, toggle, shut() { open = false; fill(); },
    act(k) { if (!open) return false; if (k === 'up' || k === 'down') { sel = (sel + (k === 'up' ? SPOTS.length - 1 : 1)) % SPOTS.length; X.tick(); fill(); X.look(spot(sel)); } else if (k === 'a' || k === 'x') leave(); else if (k === 'b' || k === 'y') toggle(); else return k === 'left' || k === 'right'; return true; },
    async show(name) { trip.children[0].textContent = name; trip.children[1].textContent = 'On the way'; trip.classList.add('on'); await new Promise(r => setTimeout(r, 260)); }, hide() { trip.classList.remove('on'); }, get on() { return trip.classList.contains('on'); },
  };
}
