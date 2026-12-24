// A pretend player. It looks at a few moves and takes the best it sees, judging only the first clear, as a person can. It never uses items.
import { copy, createGame, trySwap, legalMoves, starsFor, throwWebs, goalOf } from '../js/rules.js';
export function rng(s) { return () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
export const PACE = 3.3;                       // seconds a swap takes on timed levels, watching the pieces fall included
function worth(g, mv, r) {
  const h = copy(g, { rng: r, level: { ...g.level, quiet: 1, peek: 1 } }), f = trySwap(h, ...mv).find(x => x.type === 'clear'); if (!f) return 0;
  let v = f.made.length * 5 + f.fx.filter(x => x.kind === 'rustle').length * 5;
  const lambs = g.grid.flatMap((p, i) => p.ob === 'lamb' ? [i] : []);
  for (const { i, p, quiet } of f.gone) if (!quiet) { v += 1 + (g.goals[goalOf(p)] ? 3 : 0); if (g.goals.lamb && lambs.some(l => l % g.n === i % g.n && i > l)) v += 5; }
  for (const x of f.fx) v += { sewn: 4 * (x.cells?.length || 0), fox: 20, open: 25, yarn: 6 }[x.kind] || 0;
  for (const { p } of f.gone) if (p.t) v += p.t < 4 ? 40 : 8;
  return v;
}
// The third star: how many moves, or seconds in steps of 5, are left over in two wins out of three
export function spareOf(level, seed, N = 90) {
  const left = Array.from({ length: N }, (_, s) => playOut({ ...level, quiet: 1 }, s * 13 + seed, 5, 90)).filter(r => r.won).map(r => r.spared).sort((a, b) => a - b), v = left[Math.floor(left.length / 3)] || 0;
  return level.time ? Math.max(5, Math.floor(v / 5) * 5) : Math.max(1, v);
}
export function playOut(level, seed, look, cap = 400) {
  const r = rng(seed), g = createGame(level, r); let swaps = 0;
  while (g.status === 'play' && swaps < cap) {
    const m = legalMoves(g); let best = -1, mv = m[0]; if (!m.length) break;
    for (let j = 0; j < look; j++) { const c = m[Math.floor(r() * m.length)], v = worth(g, c, rng(j)); if (v > best) { best = v; mv = c; } }
    g.timeLeft = Math.max(0, (level.time || 0) - swaps * PACE); trySwap(g, ...mv); swaps++;
    if (level.webs && swaps % 4 === 0) throwWebs(g, level.webs);
    if (level.time && g.status === 'play' && swaps * PACE >= level.time) break;
  }
  return { won: g.status === 'won', swaps, spared: g.spared, stars: g.status === 'won' ? starsFor(g) : 0 };
}
