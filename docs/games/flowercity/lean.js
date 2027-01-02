// Phones have far less room than a computer: an iPhone closes the page when a game holds too much at once.
// SMALL is how big the drawn sheets of signs are made. If the page was closed by the phone last time, everything gets one size lighter.
const store = { get(k) { try { return localStorage.getItem(k); } catch { return null; } }, set(k, v) { try { v === null ? localStorage.removeItem(k) : localStorage.setItem(k, v); } catch { } } };
// how strong the graphics are: 0 basic, 1 normal, 2 a real graphics card. Set once when the game opens
export const POWER = { v: 1, hot: false /* a top phone */, name: '' }; export const gauge = (name, phone) => { const s = String(name), q = /[?&]power=(\d)/.exec(location.search), n = +(/adreno[^0-9]*(\d{3})/i.exec(s)?.[1] || 0), soft = /swiftshader|basic render|llvmpipe|software/i.test(s); POWER.name = s; POWER.soft = soft; POWER.hot = phone && (n >= 730 || /xclipse 9|immortalis|mali-g7[1-9]\d|apple/i.test(s) && devicePixelRatio >= 3); POWER.v = q ? +q[1] : phone || soft ? 0 : /\b[rg]tx\b|radeon (rx|pro)|quadro|apple m\d|arc\(tm\)|intel.*\barc\b/i.test(s) ? 2 : /intel|uhd|iris|mali|adreno|basic render/i.test(s) ? 0 : 1; return POWER.v; };
export const PHONE = matchMedia('(hover: none) and (pointer: coarse)').matches || /[?&]phone/.test(location.search);
const was = +store.get('fc-open') || 0; if (PHONE && was && Date.now() - was < 60000) store.set('fc-tiny', '1'); store.set('fc-open', null);
// a phone from before about 2020, or one with little memory, starts light straight away instead of after a crash
const OLDP = PHONE && (typeof DecompressionStream !== 'function' || !HTMLScriptElement.supports?.('importmap') || navigator.deviceMemory <= 3);
export const TINY = OLDP || PHONE && store.get('fc-tiny') === '1', SMALL = TINY ? .25 : PHONE ? .5 : 1;
export const tiny = () => store.set('fc-tiny', '1');
// while the game is on screen it signs in every few seconds, and signs out when you leave it. No sign out means the phone closed it
if (PHONE) { const inn = () => { if (!document.hidden) store.set('fc-open', String(Date.now())); }, out = () => store.set('fc-open', null); inn(); setInterval(inn, 5000); addEventListener('pagehide', out); document.addEventListener('visibilitychange', () => document.hidden ? out() : inn()); }
// a canvas with the right size for this device. You still draw on it as if it were w by h
export const sheetOf = (w, h) => { const c = document.createElement('canvas'); c.width = Math.round(w * SMALL); c.height = Math.round(h * SMALL); if (SMALL !== 1) c.getContext('2d').scale(SMALL, SMALL); return c; };
// once the graphics chip has a shape that never changes, the copy on this side is let go, corner list included. Only for shapes nobody reads again
// (name the parts somebody still changes in keep: a fence that breaks needs its corners). A part that was let go can never be sent again: that used to stop the whole picture
export function drop(g, keep = '') { const go = function () { this.array = new this.array.constructor(0); Object.defineProperty(this, 'needsUpdate', { set() { }, configurable: true }); }; for (const k in g.attributes) if (k !== keep) g.attributes[k].onUpload(go); g.index?.onUpload(go); return g; }
// once the graphics chip has the picture, the drawing itself is thrown away: it was kept twice
export const once = t => { t.onUpdate = () => { const c = t.image; t.onUpdate = null; if (c?.getContext) setTimeout(() => { c.width = c.height = 1; }, 0); }; return t; };
