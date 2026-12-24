// Finds good Garden Paths puzzles: random gardens, kept only when the solver proves they can be done. Writes game/js/paths-data.js.
import { solve, occupied, fits } from '../js/paths-rules.js'; import { rng } from './bot.mjs'; import { writeFileSync } from 'node:fs';
import { Worker, isMainThread, workerData, parentPort } from 'node:worker_threads';
const SH = [[1, 1], [2, 1], [1, 2], [2, 2], [3, 1], [1, 3], [2, 1], [1, 2]];
// how many blocks, colors, walls, a key, how many slides beyond one per block, and how many blocks move only one way
const WANT = [[3, 3, 0, 0, 1], [4, 3, 2, 0, 1], [5, 4, 2, 0, 2], [5, 4, 2, 1, 2], [6, 4, 3, 0, 3], [6, 4, 3, 1, 3], [7, 5, 3, 0, 3], [7, 5, 3, 1, 4], [8, 5, 3, 1, 4], [8, 5, 4, 1, 5], [9, 5, 4, 1, 5], [9, 5, 3, 1, 6],
  [5, 4, 1, 0, 2, 2], [6, 4, 2, 0, 2, 2], [6, 4, 2, 0, 3, 3], [7, 4, 2, 0, 3, 3], [7, 5, 2, 1, 3, 3], [7, 5, 2, 1, 4, 4], [8, 5, 2, 0, 4, 4], [8, 5, 2, 1, 4, 4], [8, 5, 2, 1, 5, 5], [9, 5, 2, 1, 5, 4], [9, 5, 2, 1, 6, 5], [9, 5, 1, 1, 7, 5]];
function make(r, [n, colors, walls, key, , ways = 0]) {
  const R = m => Math.floor(r() * m), p = { w: 5, h: 6, walls: [], blocks: [], gates: [] }; if (n > 5) { p.w = 6; p.h = 6; }
  for (let i = 0; i < walls; i++) { const x = R(p.w), y = R(p.h); if (!p.walls.some(w => w[0] === x && w[1] === y)) p.walls.push([x, y]); }
  for (let t = 0; p.blocks.length < n && t < 90; t++) { const [w, h] = SH[R(SH.length)], b = { x: R(p.w), y: R(p.h), w, h, k: p.blocks.length < colors ? p.blocks.length : R(colors) }; if (fits(p, occupied(p, p.blocks, -1), b, b.x, b.y)) p.blocks.push(b); }
  if (p.blocks.length < n) return null;
  const edge = { t: [], b: [], l: [], r: [] };
  for (let k = 0; k < colors; k++) {
    const mine = p.blocks.filter(b => b.k === k), one = k < ways ? mine[0] : null, side = 'tblr'[R(4)], L = 'tb'.includes(side) ? p.w : p.h, len = Math.max(...mine.map(b => 'tb'.includes(side) ? b.w : b.h)); let at = 0, t = 0; const spot = () => { if (!one) return R(L - len + 1); const [o, z] = 'tb'.includes(side) ? [one.x, one.w] : [one.y, one.h], lo = Math.max(0, o + z - len); return lo + R(Math.min(o, L - len) - lo + 1); }; at = spot(); if (one) one.only = 'tb'.includes(side) ? 'y' : 'x';
    while (edge[side].some(([a, l]) => at < a + l && a < at + len) && t++ < 20) at = spot(); if (t > 20) return null; edge[side].push([at, len]); p.gates.push({ side, at, len, k });
  }
  if (key) { const g = p.gates[R(colors)]; g.lock = true; const c = p.blocks.filter(b => b.k !== g.k); c[R(c.length)].key = true; }
  return p;
}
if (isMainThread) {
  const out = []; let left = WANT.length; const todo = WANT.map((_, i) => i).slice(12).reverse(), { PATHS } = await import('../js/paths-data.js'); PATHS.slice(0, 12).forEach((p, i) => { out[i] = p; });     // the first twelve stay as they are
  await Promise.all([0, 1, 2, 3].map(() => new Promise(done => { const w = new Worker(new URL(import.meta.url), { workerData: 1 }), next = () => todo.length ? w.postMessage(todo.shift()) : w.terminate().then(done); w.on('message', ([i, p]) => { out[i] = p; console.log(i + 1, 'slides', p?.best, 'blocks', p?.blocks.length); next(); }); next(); })));
  const later = out.slice(12).sort((a, b) => a.best - b.best); out.length = 12; out.push(...later); writeFileSync(new URL('../js/paths-data.js', import.meta.url), '// Written by game/test/make-paths.mjs.\nexport const PATHS = [\n' + out.map(p => '  ' + JSON.stringify(p)).join(',\n') + '\n];\n');
} else if (workerData) parentPort.on('message', i => {
  const r = rng(78 + i * 991), t0 = Date.now(); let best = null, extra = -1;
  while (Date.now() - t0 < 12000) { const p = make(r, WANT[i]); if (!p) continue; const s = solve(p, 2500); if (!s) continue; const e = s.length - p.blocks.length, goal = WANT[i][4]; if (Math.abs(e - goal) < Math.abs(extra - goal) || extra < 0) { extra = e; best = { ...p, best: s.length }; if (e === goal) break; } }
  parentPort.postMessage([i, best]);
});
