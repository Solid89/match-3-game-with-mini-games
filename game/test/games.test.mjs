// Secret Letters, the Trampoline and the Clock Tower: node --test game/test/games.test.mjs
import test from 'node:test'; import assert from 'node:assert/strict'; import { rng } from './bot.mjs';
import { NOTES, letter, rowsOf, ROWS, isLetter, mostUseful, starsFor as lettersStars } from '../js/letters-rules.js'; import * as T from '../js/tramp-rules.js';
test('every letter fits the painted paper, and its code is fair', () => {
  assert.equal(NOTES.length, 24); assert.equal(new Set(NOTES.map(n => n[0])).size, 24);
  NOTES.forEach(([t], i) => {
    const L = letter(i), up = t.toUpperCase(); assert.deepEqual(L, letter(i)); assert.ok(L.rows.length <= 6, `${i} ${L.rows.length}`); assert.equal(L.rows.flat().join(' '), up); assert.match(up, /^[A-Z ,.]+$/);
    L.rows.forEach((r, k) => { const n = r.join('').length * 1 - r.join('').replace(/[A-Z]/g, '').length * .6 + (r.length - 1) * .6; assert.ok(n <= ROWS[k] + 1e-9, `${i} row ${k} ${n}`); });
    assert.equal(new Set(Object.values(L.code)).size, L.kinds.length); assert.ok(L.kinds.every(c => isLetter(c) && L.code[c] >= 1 && L.code[c] <= 26)); assert.ok(L.given.length >= 2 && L.given.length < L.kinds.length - 3); assert.ok(L.given.every(c => L.kinds.includes(c)));
    const found = [...L.given]; while (found.length < L.kinds.length) { const c = mostUseful(L, found); assert.ok(c && !found.includes(c)); found.push(c); } assert.equal(mostUseful(L, found), undefined);
  });
  assert.equal(lettersStars(0, 0), 3); assert.equal(lettersStars(2, 0), 3); assert.equal(lettersStars(1, 1), 2); assert.equal(lettersStars(9, 4), 1);
});
// A pretend jumper: how far off her taps are (seconds), how many flips she dares, how often she forgets to tap
export function jump(seed, off, dare, miss, o = { learn: 2 }) {
  const r = rng(seed), g = T.create(o, r); let aim = null, plan = 0, t = 0; const ev = {};
  while (!g.done && t < 200) {
    const left = g.phase === 'mat' ? -g.air : g.T - g.air; if (g.phase === 'air' && aim === null) { aim = r() < miss ? -9 : (r() + r() + r() - 1.5) * off; plan = Math.min(dare, Math.floor((g.T - .2 - r() * .15) / T.FLIP)); }
    if (g.phase === 'air' && plan > 0 && g.air > .1 && left > .4) { if (T.tap(g) === 'flip') plan--; } if (aim > -9 && aim !== null && left <= aim && g.press === null) { T.tap(g); }
    for (const e of T.step(g, 1 / 60)) { ev[e.e] = (ev[e.e] || 0) + 1; if (e.e === 'up') aim = null; } t += 1 / 60; assert.ok(Number.isFinite(g.score) && g.h >= 0 && g.p >= 0 && g.p <= 1 && g.items.length <= 8);
  } return { g, ev, t };
}
const mid = a => a.sort((x, y) => x - y)[Math.floor(a.length / 2)], many = (...a) => mid(Array.from({ length: 80 }, (_, s) => jump(s, ...a).g.score));
test('the trampoline: better timing and more flips win more stars, and each star is within reach', () => {
  const [a, b, c] = T.STARS, kid = many(.45, 0, .4), first = many(.3, 1, .25), fair = many(.2, 2, .1), good = many(.1, 3, .02); console.log('trampoline scores', { kid, first, fair, good });
  assert.ok(kid < first && first < fair && fair < good); assert.ok(first >= a && first < c); assert.ok(fair >= b && fair < c * 1.1); assert.ok(good >= c);
});
test('the trampoline: tapping wildly does worse than timing, and the round always ends', () => {
  const g = T.create({ learn: 2 }, rng(3)); let t = 0; while (!g.done && t < 90) { T.tap(g); T.step(g, 1 / 60); t += 1 / 60; } assert.ok(g.done && t < 64); assert.ok(g.score < T.STARS[1], String(g.score));
  const z = T.create({ learn: 2 }, rng(4)); t = 0; while (!z.done && t < 90) { T.step(z, 1 / 60); t += 1 / 60; } assert.ok(z.done); assert.ok(z.p === 0 && z.score < T.STARS[0]);
});
test('the trampoline lesson waits for three timed bounces and a flip before the clock starts', () => {
  const g = T.create({}, rng(1)); const seen = []; let t = 0; while (t < 40 && g.learn < 2) { const left = g.phase === 'mat' ? -g.air : g.T - g.air; if (g.learn === 1 && g.phase === 'air' && g.air > .05 && !g.spin && !g.flips && !g.line.length) T.tap(g); if (left <= .02) T.tap(g); for (const e of T.step(g, 1 / 60)) if (e.e === 'learn') seen.push(e.n); t += 1 / 60; assert.equal(g.t, T.SECONDS); }
  assert.deepEqual(seen, [1, 2]); T.step(g, .1); assert.ok(g.t < T.SECONDS); const f = T.create({ free: true, learn: 2 }); for (let i = 0; i < 6000; i++) T.step(f, 1 / 60); assert.equal(f.done, false); assert.equal(f.t, T.SECONDS);
});
