// Progress. Two copies are kept, written in turn, each with a check number; the newest healthy one is used.
const KEYS = ['lane-a', 'lane-b'];
const check = s => { let h = 5381; for (let i = 0; i < s.length; i++) h = (h * 33 ^ s.charCodeAt(i)) >>> 0; return h.toString(36); };
export const pack = o => { const s = JSON.stringify(o); return check(s) + '|' + s; };
export function unpack(t) { try { const i = t.indexOf('|'), s = t.slice(i + 1); return i > 0 && check(s) === t.slice(0, i) ? JSON.parse(s) : null; } catch { return null; } }
export const blank = () => ({ v: 1, n: 0, stars: {}, best: {}, losses: {}, items: { prism: 3, ripper: 3, puff: 3, swap: 3 }, own: ['teal-atelier', 'curls'], look: { outfit: 'teal-atelier', hair: 'curls', acc: [] }, seen: {}, repairs: {}, paths: {}, stats: {}, daily: null, week: null, ach: {}, treasures: [], town: {}, fest: null, letters: {}, letter: null, arcade: {}, muted: false, game: null });
// Old or half-damaged saves are filled in from a blank one, so a new version never loses anything
export function heal(o) {
  const b = blank(); if (!o || typeof o !== 'object') return b; const r = { ...b, ...o };
  for (const k of ['stars', 'best', 'losses', 'seen', 'repairs', 'paths', 'look', 'stats', 'ach', 'town', 'letters', 'arcade']) r[k] = { ...b[k], ...(o[k] && typeof o[k] === 'object' ? o[k] : {}) };
  r.items = Object.fromEntries(Object.keys(b.items).map(k => [k, Math.max(0, Math.floor(+(o.items?.[k] ?? b.items[k]) || 0))])); r.own = [...new Set([...b.own, ...(Array.isArray(o.own) ? o.own : [])])]; if (!Array.isArray(r.look.acc)) r.look.acc = []; if (!Array.isArray(r.treasures)) r.treasures = [];
  if (!Array.isArray(r.daily?.goals) || typeof r.daily.base !== 'object' || !r.daily.base) r.daily = null; if (typeof r.week?.n !== 'number') { r.week = null; r.daily = null; } if (typeof r.fest?.step !== 'number') r.fest = null; r.n = +r.n || 0; return r;
}
export function read(ls) {
  const all = KEYS.map(k => { try { return unpack(ls.getItem(k) || ''); } catch { return null; } }).filter(Boolean).sort((a, b) => b.n - a.n);
  if (all.length) return heal(all[0]);
  const s = blank(); try { const old = JSON.parse(ls.getItem('patchwork-24')); if (old) { s.muted = !!old.muted; if (old.best) s.best[24] = old.best; } } catch { /* nothing from the first test level */ }
  return s;
}
export function write(ls, s) { s.n++; try { ls.setItem(KEYS[s.n % 2], pack(s)); return true; } catch { return false; } }

const ls = (() => { try { return window.localStorage; } catch { return { getItem() { return null; }, setItem() {} }; } })();
export const S = typeof window === 'undefined' ? blank() : read(ls);
export const save = () => write(ls, S);
export function restore(text) { const o = unpack(text.trim()); if (!o) return false; const n = S.n; Object.assign(S, heal(o)); S.n = Math.max(n, S.n); save(); return true; }
export const starCount = () => Object.values(S.stars).reduce((a, b) => a + b, 0);
export const nextLevel = () => { let n = 1; while (S.stars[n]) n++; return n; };
