// Works out moves, seconds, star scores and moth health: node game/test/tune.mjs [games] writes game/js/tuned.js. Uses every processor core.
import { Worker, isMainThread, workerData, parentPort } from 'node:worker_threads'; import { writeFileSync } from 'node:fs'; import { cpus } from 'node:os';
import { LEVELS } from '../js/levels.js'; import { playOut, PACE } from './bot.mjs'; import { TUNED } from '../js/tuned.js';
const N = +process.argv[2] || 160, q = (a, p) => a[Math.min(a.length - 1, Math.floor(a.length * p))], up = (a, b) => a - b;
const target = n => n > 9000 ? .82 : n <= 3 ? .95 : n <= 6 ? .88 : LEVELS[n].hard ? .52 : LEVELS[n].boss ? .74 : .75;      // how often the casual player should win without items
function tune(n) {
  const keep = process.env.STARS && TUNED[n], L = { ...LEVELS[n], moves: 999, quiet: 1, stars: [1, 1, 1] }, o = {};     // STARS=1: only the star scores
  const runs = lv => Array.from({ length: N }, (_, s) => playOut(lv, s * 7 + n, 5));
  if (keep) { const { stars, ...rest } = keep; Object.assign(o, rest); } else if (L.boss) {                                       // time is fixed, so the moths' health is what changes
    const turns = Math.floor(90 / PACE); let lo = 20, hi = 900; o.time = 90;
    for (let k = 0; k < 7; k++) { const u = (lo + hi) / 2, t = { ...L, time: 90, moths: L.boss.map(w => Math.round(w * u / 10) * 10) }; let w = 0; const M = Math.round(N / 2); for (let s = 0; s < M; s++) w += playOut(t, s * 7 + n, 5, turns + 1).won; w / M > target(n) ? lo = u : hi = u; }
    o.unit = Math.round((lo + hi) / 2);
  } else {
    if (L.time) L.time = 9999; const need = runs(L).map(r => r.swaps).sort(up), m = q(need, target(n));
    if (L.time) o.time = Math.ceil(m * PACE / 5) * 5; else o.moves = Math.max(8, m);
  }
  const F = { ...L, quiet: 0, ...o }; if (L.boss) F.moths = L.boss.map(w => Math.max(40, Math.round(w * o.unit / 10) * 10));
  const res = runs(F), won = res.filter(r => r.won).map(r => r.score).sort(up), r100 = v => Math.round(v / 100) * 100;
  o.stars = [Math.max(100, r100(q(won, .05) * .7)), r100(q(won, .3)), r100(q(won, .68))];
  const careful = keep ? 0 : Array.from({ length: 60 }, (_, s) => playOut(F, s * 11 + 5, 12)).filter(r => r.won).length / 60;
  return [n, o, Math.round(won.length / N * 100), Math.round(careful * 100)];
}
if (isMainThread) {
  const todo = Object.keys(LEVELS).map(Number).filter(n => !LEVELS[n].arcade && (n <= 20 || n === 30 || n > 9000)).filter(n => process.argv.length < 4 || process.argv.slice(3).map(Number).includes(n)).sort((a, b) => (LEVELS[b].boss ? 1 : 0) - (LEVELS[a].boss ? 1 : 0)), out = { ...(await import('../js/tuned.js')).TUNED };
  await Promise.all(Array.from({ length: cpus().length }, () => new Promise(done => { const w = new Worker(new URL(import.meta.url), { argv: process.argv.slice(2), workerData: 1 }); const next = () => todo.length ? w.postMessage(todo.shift()) : w.terminate().then(done); w.on('message', ([n, o, a, b]) => { out[n] = o; console.log(String(n).padStart(2), 'casual', a + '%', 'careful', b + '%', JSON.stringify(o)); next(); }); w.on('error', e => { console.error(e); done(); }); next(); })));
  writeFileSync(new URL('../js/tuned.js', import.meta.url), '// Written by game/test/tune.mjs. Do not edit by hand.\nexport const TUNED = {\n' + Object.keys(out).map(n => `  ${n}: ${JSON.stringify(out[n])},`).join('\n') + '\n};\n');
} else if (workerData) parentPort.on('message', n => parentPort.postMessage(tune(n)));
