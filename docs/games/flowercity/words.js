// Everything written on the screen shares it: each thing asks for its place here, so no words ever land on top of other words.
// Two places: one in the middle for a title or a short message, one at the bottom for what people say, built upwards.
export function makeWords() {
  const el = {}, at = {}, T = []; let n = 0, mb = -1, B = [], foot = 0; const get = id => el[id]?.isConnected ? el[id] : el[id] = document.getElementById(id);
  const seen = { disc: e => e.classList.contains('on'), ban: e => e.classList.contains('on'), nb: e => e.classList.contains('on'), pop: e => !e.hidden, ring: e => !e.hidden, hn: () => true };
  // where the page's own boxes are, in the game's own sizes (a phone held upright turns the whole picture, so the screen's sizes are no use)
  function boxes(VW) { for (const id in seen) { const e = get(id); if (!e || !seen[id](e)) { at[id] = null; continue; } const w = e.offsetWidth, h = e.offsetHeight; let x = e.offsetLeft, y = e.offsetTop; if (id === 'nb' || id === 'hn') x -= w / 2; if (id === 'hn') y -= h / 2; if (id === 'disc' || id === 'ban') at[id] = [x + w * .1, y, x + w * .9, y + h]; else at[id] = [x, y, x + w, y + h]; } T.length = 0; for (const b of document.querySelectorAll('#touch button')) if (b.id !== 'tmap' && b.offsetWidth) T.push([b.offsetLeft, b.offsetTop, b.offsetLeft + b.offsetWidth, b.offsetTop + b.offsetHeight]); }
  const hit = (a, b, c, d, pad = 4) => B.find(q => a < q[2] + pad && c > q[0] - pad && b < q[3] + pad && d > q[1] - pad);
  return {
    begin(VW, VH, base, under) { if (under !== mb) { mb = under; document.body.style.setProperty('--mb', under + 'px'); }  if (n-- <= 0) { n = 5; boxes(VW); } B = [...T]; for (const id in at) if (at[id]) B.push(at[id]); foot = base; if (at.nb) foot = Math.min(foot, at.nb[1] - 8); },
    take(x0, y0, x1, y1) { B.push([x0, y0, x1, y1]); }, hit,
    get foot() { return foot; }, up(h) { foot -= h; }, get title() { return at.disc || at.ban; }, at,
  };
}
