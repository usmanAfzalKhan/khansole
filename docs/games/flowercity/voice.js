// Spoken lines. Every voice is a small sound file made ahead of time with Kokoro (an open voice model), kept in voices/ and fetched when needed.
import { LINES } from './voices.js';
const opt = { clean: false, vol: .7 };
const DIRTY = [[/bhen ?chod\w*/gi, 'yaar'], [/ma+dar ?chod\w*/gi, 'yaar'], [/mother ?fuck\w*/gi, 'clown'], [/\bfuck(ing|in)\b/gi, 'freaking'], [/\bfuck(ed)\b/gi, 'messed'], [/\bfuck(er|ers)\b/gi, 'clown'], [/\bfuck\b/gi, 'heck'], [/bullshit/gi, 'nonsense'], [/\bshit(ty)?\b/gi, 'crap'], [/chutiy\w*/gi, 'clown'], [/gaand\w*/gi, 'butt'], [/\bass(hole)?\b/gi, 'butt'], [/\bbitch(es)?\b/gi, 'fool'], [/pudd[ia]\b/gi, 'clown'], [/teri maa ki\w*/gi, 'oh man'], [/\bdick(head)?\b/gi, 'clown'], [/\bballs\b/gi, 'nerve'], [/\bkutt?[ea]\b/gi, 'dog']];
const clean = s => { s = s.replace(/\[([^|\]]*)\|([^\]]*)\]/g, (_, a, b) => opt.girl ? b : a); return opt.clean ? DIRTY.reduce((t, [a, b]) => t.replace(a, b), s) : s; };
export const key = s => { let h = 2166136261; for (const c of s.replace(/\{\w+\}/g, '').trim()) h = Math.imul(h ^ c.codePointAt(0), 16777619); return (h >>> 0).toString(36); };
// a line has one voice, or a man's (m) and a woman's (f) when anybody in town may say it
const find = (s, f) => { const k = key(clean(s)); return LINES[k] ? k : LINES[k + (f ? 'f' : 'm')] ? k + (f ? 'f' : 'm') : null; };
const P = typeof Audio === 'undefined' ? [] : Array.from({ length: 4 }, () => new Audio()); const main = P[0];
const live = a => a && !a.paused && !a.ended;
function stop(a) { if (!a) return; a.pause(); a.onended = null; }
export const voice = {
  opt, clean, on: true, get busy() { return live(main); }, find,
  secs(s, who, f) { const k = find(s, f); return k ? LINES[k] / 10 + .35 : Math.max(1.8, s.length / 15 + .6); },
  speak(who, s, o = {}) { const k = find(s, o.f); if (!k || opt.off || opt.vol <= 0) return false; const a = o.over ? main : P.slice(1).find(q => !live(q)); if (!a) return false; stop(a); a.src = `./voices/${k}.mp3`; a.volume = Math.max(0, Math.min(1, opt.vol * 1.5 * (o.vol ?? 1))); a.onended = o.end || null; a.play().catch(() => { }); return true; },
  get any() { return P.some(live); }, hush() { stop(main); }, rest() { P.forEach(stop); },
};
if (typeof document !== 'undefined') document.addEventListener('visibilitychange', () => { if (document.hidden) voice.rest(); });
