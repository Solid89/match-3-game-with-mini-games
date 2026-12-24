import test from 'node:test'; import assert from 'node:assert/strict';
import { createGame, trySwap, useItem, findMatches, legalMoves, addMoves, throwWebs, giveUp, isDone, cellAt, starsOf, starsFor } from '../js/rules.js'; import { AREAS, PLACES, LOOK, NEW_AT, areaOf } from '../js/areas.js'; import { SHAPES } from './shapes.mjs';
import { LEVELS, COUNT } from '../js/levels.js'; import { rng } from './bot.mjs'; import { PATHS } from '../js/paths-data.js'; import { solve, reach, gateFor, glide, route, occupied } from '../js/paths-rules.js'; import { read, write, restore, blank, heal, pack } from '../js/save.js'; import { PRIZE } from '../js/rewards-list.js';
const LEVEL_24 = { n: 24, size: 7, moves: 22, goals: { c0: 20, hydra: 18 }, hydraStart: 8, hydraMax: 8, hydraChance: .1, stars: [2000, 5500, 8500], items: { prism: 3, ripper: 3, puff: 3, swap: 3 } };
let id = 1e6;
// Letters: 0-4 pieces, H hydrangea, a-e horizontal needles, p-t pincushions, * quilt star
function board(rows, seed = 1) {
  const g = createGame(LEVEL_24, rng(seed));
  g.grid = rows.flatMap(r => [...r].map(ch => ({ id: id++, ob: { H: 'hydra', L: 'lamb', W: 'web', X: 'chest', Z: 'hole' }[ch] || null, ...(ch === 'W' ? { under: 4 } : ch === 'X' ? { hp: 2, max: 2 } : {}),
    sp: ch === '*' ? 'star' : 'abcde'.includes(ch) ? 'h' : 'pqrst'.includes(ch) ? 'pin' : null,
    k: 'H*LWXZ'.includes(ch) ? -1 : 'abcde'.includes(ch) ? 'abcde'.indexOf(ch) : 'pqrst'.includes(ch) ? 'pqrst'.indexOf(ch) : +ch })));
  return g;
}
const at = (r, c) => r * 7 + c, first = s => s.find(x => x.type === 'clear'), ids = s => first(s).gone.map(x => x.i);
// A quiet board: no match and nothing touching
const Q = ['0123401', '2340123', '4012340', '1234012', '3401234', '0123401', '2340123'];
const quiet = (edits = {}) => { const r = Q.map(x => [...x]); for (const [k, v] of Object.entries(edits)) { const [y, x] = k.split(','); [...v].forEach((ch, j) => r[y][+x + j] = ch); } return r.map(x => x.join('')); };

test('new boards have no matches, a legal move and 8 hydrangeas', () => {
  for (let s = 0; s < 200; s++) { const g = createGame(LEVEL_24, rng(s)); assert.equal(findMatches(g).length, 0); assert.ok(legalMoves(g).length); assert.equal(g.grid.filter(p => p.ob).length, 8); assert.equal(g.moves, 22); }
});
test('a swap with no match costs nothing', () => {
  const g = board(quiet()), before = [...g.grid]; const s = trySwap(g, at(0, 0), at(0, 1));
  assert.deepEqual(s.map(x => x.type), ['nope']); assert.equal(g.moves, 22); assert.deepEqual(g.grid, before);
});
test('far swaps and row wrap are refused', () => {
  const g = board(quiet());
  assert.deepEqual(trySwap(g, 0, 2), []); assert.deepEqual(trySwap(g, 6, 7), []);
});
test('match 3 clears, counts flowers and collects a hydrangea beside it', () => {
  const g = board(quiet({ '3,0': '0010', '2,2': '0', '2,1': 'H' })); g.rng = rng(5); // move the 0 above into the gap
  const s = trySwap(g, at(2, 2), at(3, 2)), c = first(s);
  assert.ok(c.gone.some(x => x.p.ob === 'hydra')); assert.ok(c.goals.c0 <= 17); assert.equal(c.goals.hydra, 17); assert.equal(g.moves, 21);
});
test('a piece can trade places with a hydrangea when that makes a match, and picks it', () => {
  for (const flip of [0, 1]) {
    const g = board(quiet({ '3,0': '00H', '2,2': '0' })), s = trySwap(g, ...(flip ? [at(3, 2), at(2, 2)] : [at(2, 2), at(3, 2)]));
    assert.equal(g.moves, 21); assert.ok(first(s).gone.some(x => x.p.ob && x.i === at(2, 2))); assert.equal(first(s).goals.hydra, 17);
  }
  const g = board(quiet({ '3,3': 'H*', '5,3': 'HH' }));   // no match: slides back, free, even beside a quilt star
  for (const [a, b] of [[at(3, 3), at(3, 4)], [at(3, 3), at(3, 2)], [at(5, 3), at(5, 4)]]) assert.deepEqual(trySwap(g, a, b).map(x => x.type), ['nope']);
  assert.equal(g.moves, 22);
});
const makes = (rows, a, b) => { const g = board(rows); return first(trySwap(g, a, b)).made; };
test('4 in a row makes a needle where you swapped', () => { const m = makes(quiet({ '3,0': '00104', '2,2': '0' }), at(2, 2), at(3, 2)); assert.equal(m[0].p.sp, 'v'); assert.equal(m[0].i, at(3, 2)); assert.equal(m[0].p.k, 0); });
test('5 in a row makes a quilt star', () => { assert.equal(makes(quiet({ '3,0': '00100', '2,2': '0' }), at(2, 2), at(3, 2))[0].p.sp, 'star'); });
test('an L makes a pincushion', () => { assert.equal(makes(quiet({ '3,0': '001', '2,2': '0', '4,2': '0', '5,2': '0' }), at(2, 2), at(3, 2)).some(m => m.p.sp === 'pin'), true); });
test('a needle clears its row, a pincushion 3 by 3', () => {
  let g = board(quiet({ '3,0': 'a010', '2,2': '0' })); const i = ids(trySwap(g, at(2, 2), at(3, 2))); for (let c = 0; c < 7; c++) assert.ok(i.includes(at(3, c)));
  g = board(quiet({ '3,0': '0p10', '2,2': '0' })); const j = ids(trySwap(g, at(2, 2), at(3, 2))); for (let r = 2; r < 5; r++) for (let c = 0; c < 3; c++) assert.ok(j.includes(at(r, c)));
});
test('combinations', () => {
  const run = v => { const g = board(quiet({ '3,3': v })); return new Set(ids(trySwap(g, at(3, 3), at(3, 4)))); };
  assert.equal(run('ab').size, 13); assert.equal(run('pq').size >= 20, true); assert.equal(run('ap').size, 33); assert.equal(run('**').size, 49);
  const g = board(quiet({ '3,3': '*2' })), twos = g.grid.filter(p => p.k === 2).length; assert.equal(ids(trySwap(g, at(3, 3), at(3, 4))).length, twos + 1);
  const h = board(quiet({ '3,3': '*c' })), n = h.grid.filter(p => p.k === 2).length, s = trySwap(h, at(3, 3), at(3, 4)); assert.equal(s[1].made.length, n - 1); assert.ok(ids(s).length > n);
});
test('a special caught in a blast goes off once', () => {
  const g = board(quiet({ '3,0': 'a010', '2,2': '0', '3,5': 'q' })), s = first(trySwap(g, at(2, 2), at(3, 2)));
  assert.equal(s.fx.length, 2); assert.equal(new Set(s.gone.map(x => x.p.id)).size, s.gone.length);
});
test('items: right target spends one and no move, wrong target spends nothing', () => {
  let g = board(quiet({ '3,3': 'H' })); assert.deepEqual(useItem(g, 'prism', at(3, 3)), []); assert.deepEqual(useItem(g, 'ripper', 0), []); assert.deepEqual(useItem(g, 'swap', 0, 0), []); assert.deepEqual(g.items, LEVEL_24.items);
  assert.ok(ids(useItem(g, 'ripper', at(3, 3))).includes(at(3, 3))); assert.equal(g.items.ripper, 2); assert.equal(g.moves, 22); assert.equal(g.goals.hydra, 17);
  g = board(quiet()); assert.equal(ids(useItem(g, 'puff', at(3, 3))).length, 25);
  g = board(quiet()); assert.equal(ids(useItem(g, 'puff', 0)).length, 9);
  g = board(quiet()); const z = g.grid.filter(p => p.k === 0).length; assert.equal(ids(useItem(g, 'prism', 0)).length, z);
  g = board(quiet()); const s = useItem(g, 'swap', 0, 1); assert.ok(s[0].grid.every(p => p.k !== 0));
  g.items.puff = 0; assert.deepEqual(useItem(g, 'puff', 3), []);
});
test('meeting the goals on the last move wins', () => {
  const g = board(quiet({ '3,0': '0010', '2,2': '0' })); g.moves = 1; g.goals = { c0: 3, hydra: 0 };
  const s = trySwap(g, at(2, 2), at(3, 2)); assert.equal(s.at(-1).type, 'won'); assert.equal(g.status, 'won'); assert.deepEqual(trySwap(g, 0, 1), []);
});
test('running out loses, and extra moves carry on', () => {
  const g = board(quiet({ '3,0': '0010', '2,2': '0' })); g.moves = 1; const s = trySwap(g, at(2, 2), at(3, 2)); assert.equal(s.at(-1).type, 'lost'); addMoves(g, 5); assert.equal(g.moves, 5); assert.equal(g.status, 'play');
});
test('a stuck board reshuffles, keeping hydrangeas and specials', () => {
  let seen = 0;
  for (let s = 0; s < 400 && !seen; s++) { // play random boards crowded with hydrangeas until one sticks
    const g = createGame({ ...LEVEL_24, moves: 60, hydraMax: 34, hydraStart: 25, hydraChance: .6, goals: { c0: 900, hydra: 900 } }, rng(s));
    while (g.status === 'play') { const m = legalMoves(g); assert.ok(m.length); const st = trySwap(g, ...m[0]); const k = st.findIndex(x => x.type === 'shuffle');
      if (k > 0) { seen++; const f = x => st[x].grid.map((p, i) => p.ob ? i : -1).join(); assert.equal(f(k), f(k - 1)); const sp = x => st[x].grid.filter(p => p.sp).length; assert.ok(sp(k) >= sp(k - 1)); assert.equal(st[k].moves, st[k - 1].moves); } }
  }
  assert.ok(seen);
});
test('300 random games always end, with a full board and unique pieces', () => {
  for (let s = 0; s < 300; s++) { const r = rng(s), g = createGame(LEVEL_24, r); let n = 0;
    while (g.status === 'play') { const m = legalMoves(g); trySwap(g, ...m[Math.floor(r() * m.length)]); assert.ok(++n <= 22); assert.ok(g.grid.every(Boolean)); assert.equal(new Set(g.grid.map(p => p.id)).size, 49); assert.equal(findMatches(g).length, 0); } }
});

/* ---------- everything added for the 30 levels ---------- */
const hedge = (g, r, c, inside) => [0, 1, 7, 8].forEach((d, part) => { g.grid[at(r, c) + d] = { id: id++, k: -1, sp: null, ob: 'hedge', gid: at(r, c), part, hp: 4, inside }; });
const go = (edits, prep = () => {}) => { const g = board(quiet({ '3,0': '0010', '2,2': '0', ...edits })); prep(g); return [g, trySwap(g, at(2, 2), at(3, 2))]; };
test('a chest takes its hits one match at a time, then opens', () => {
  const [g, s] = go({ '4,0': 'X' }, g => { g.goals = { chest: 1, c0: 99 }; }); assert.ok(s.some(x => x.grid.some(p => p?.ob === 'chest' && p.hp === 1))); const h = board(quiet({ '3,3': 'X' })); h.goals = { chest: 1, c0: 9 };
  const w = useItem(h, 'ripper', at(3, 3)); assert.equal(first(w).goals.chest, 0); assert.equal(h.prizes, .5);
});
test('a web lets go of its piece without removing it', () => { const [, s] = go({ '4,0': 'W' }, g => { g.goals = { web: 1, c0: 99 }; }), c = first(s); assert.equal(c.grid[at(4, 0)].k, 4); assert.equal(c.grid[at(4, 0)].ob, null); assert.equal(c.goals.web, 0); });
test('webbed pieces and hedges cannot be swapped', () => { const g = board(quiet({ '3,3': 'W' })); assert.deepEqual(trySwap(g, at(3, 3), at(3, 4)).map(x => x.type), ['nope']); hedge(g, 4, 4); assert.deepEqual(trySwap(g, at(4, 3), at(4, 4)), []); });
test('a hedge takes 4 matches beside it, one hit per blast, and stays put', () => {
  const g = board(quiet()); hedge(g, 4, 2, 'gift'); g.goals = { hedge: 1, c0: 99 }; const s = useItem(g, 'puff', at(4, 2)), c = first(s); assert.equal(c.grid[at(4, 2)].hp, 3); assert.equal(c.grid[at(5, 3)].hp, 3); assert.equal(g.goals.hedge, 1);
  const t = useItem(g, 'ripper', at(5, 3)); assert.equal(first(t).goals.hedge, 0); assert.equal(g.prizes, 1); assert.equal(first(t).gone.filter(x => !x.quiet).length, 1);
});
test('freeing a cow counts once and the balloon clears the columns above', () => { const g = board(quiet()); hedge(g, 4, 2, 'cow'); g.goals = { cow: 1, c0: 999 }; const c = first(useItem(g, 'ripper', at(4, 2))); assert.equal(c.goals.cow, 0); assert.ok(c.fx.some(f => f.kind === 'balloon')); for (let r = 0; r < 4; r++) assert.ok(c.gone.some(x => x.i === at(r, 2)) && c.gone.some(x => x.i === at(r, 3))); });
test('a lamb walks home from the bottom, and nothing can hurt it', () => {
  const g = board(quiet({ '5,3': 'L' })); g.goals = { lamb: 1, c0: 99 }; g.made.lamb = 1; g.level = { ...g.level, goals: g.goals }; const s = useItem(g, 'puff', at(4, 3)); assert.ok(first(s).grid[at(5, 3)].ob === 'lamb');
  const i = s.findIndex(x => x.type === 'home'); assert.ok(i > 0); assert.equal(s[i].goals.lamb, 0);
});
test('moths: damage in order, double for big clears, everyone for a quilt star', () => {
  const L = { ...LEVEL_24, goals: {}, moths: [100, 500, 500, 500], time: 90 }; let g = createGame(L, rng(4)); g.grid = board(quiet({ '3,0': '0014', '2,2': '0' })).grid; const c = first(trySwap(g, at(2, 2), at(3, 2))); assert.equal(c.hits[0].id, 0); assert.equal(c.hits.reduce((a, h) => a + h.dmg, 0), 30); assert.equal(g.moves, 22);
  g = createGame(L, rng(4)); g.grid = board(quiet()).grid; const h = first(useItem(g, 'prism', 0)).hits; assert.equal(new Set(h.map(x => x.id)).size, 4);
});
test('the queen webs only plain pieces and always leaves a move', () => { for (let s = 0; s < 60; s++) { const g = createGame(LEVELS[30], rng(s)); for (let j = 0; j < 6; j++) throwWebs(g, 3); assert.ok(g.grid.filter(p => p.ob === 'web').length <= 10); assert.ok(legalMoves(g).length); assert.ok(g.grid.every(p => p.ob !== 'web' || p.under >= 0)); } });
test('running out of time loses, and more time carries on', () => { const g = createGame(LEVELS[7], rng(1)); giveUp(g); assert.equal(g.status, 'lost'); assert.deepEqual(trySwap(g, 0, 1), []); addMoves(g, 5); assert.equal(g.status, 'play'); });
// Plays every level badly on purpose, with items mixed in, and looks at the board after every step
const whole = (n, games, most) => {
  const L = LEVELS[n]; assert.ok(L.moves || L.time, `level ${n}`); assert.ok(L.arcade ? L.stars[1] < L.stars[2] : L.spare >= 1 && L.spare < (L.moves || L.time) * .75 && (!L.time || L.spare % 5 === 0), `level ${n}: the third star`); assert.ok(!('score' in L.goals), `level ${n}`); if (L.map) { assert.equal(L.map.length, L.size, `level ${n}`); assert.ok(L.map.every(q => q.length === L.size), `level ${n}`); }
  for (let s = 0; s < games; s++) { const r = rng(s * 31 + n), g = createGame(L, r), all = L.size ** 2, still = () => g.grid.map((p, i) => p.ob === 'hole' ? i : -1).join(), holes = still(); let k = 0; assert.ok(!g.floor || g.floor.every((f, i) => !f || g.grid[i].ob !== 'hole'), `level ${n}: a quilt square nobody can reach`);
    while (g.status === 'play' && k++ < most) {
      const m = legalMoves(g); assert.ok(m.length, `level ${n} stuck`); const st = k % 9 === 0 ? useItem(g, ['prism', 'puff', 'ripper', 'swap'][k / 9 % 4], Math.floor(r() * all), Math.floor(r() * all)) : trySwap(g, ...m[Math.floor(r() * m.length)]);
      assert.ok(g.grid.every(Boolean), `level ${n}: a gap`); assert.equal(new Set(g.grid.map(p => p.id)).size, all, `level ${n}`); if (g.status === 'play') assert.equal(findMatches(g).length, 0, `level ${n}`); assert.equal(still(), holes); assert.ok(Object.values(g.goals).every(v => v >= 0 && Number.isFinite(v)), `level ${n}`);
      if (g.status === 'play') for (const x of st) if (x.type === 'fall') assert.ok(x.grid.every(Boolean), `level ${n}`);
      for (const p of g.grid) if (p.ob === 'hedge') assert.equal(g.grid.filter(q => q.gid === p.gid && q.ob === 'hedge').length, 4);
      if (g.status === 'play') for (const ob of ['cow', 'chest', 'web', 'hedge', 'key']) if (g.goals[ob] && !L.webs) assert.ok(g.grid.some(p => ob === 'cow' ? p.inside === 'cow' : p.ob === ob || (ob === 'chest' && p.ob === 'gate')) || (ob === 'web' && L.creep), `level ${n}: ${ob} missing`);
      if (g.goals.patch) assert.equal(g.goals.patch, g.floor.reduce((a, b) => a + b, 0), `level ${n}: squares`); if (g.goals.fox) assert.equal(g.goals.fox, g.foxes.filter(f => !f.found).length, `level ${n}: foxes`);
    } }
};
const PART = process.env.PART ? process.env.PART.split('/').map(Number) : null;       // PART=1/4 plays a quarter of the levels, so four can run side by side
for (let a = 0; a < 100; a += 10) if (!PART || a / 10 % PART[1] === PART[0] - 1) test(`levels ${a * 10 + 1} to ${a * 10 + 100}: random play keeps the board whole`, () => { for (let n = a * 10 + 1; n <= a * 10 + 100; n++) whole(n, n < 31 ? 12 : 2, 40); });
test('a thousand levels in a hundred areas, each area with its own name, and never the same shape twice in a row', () => {
  assert.equal(Object.keys(LEVELS).filter(n => n <= COUNT).length, 1000); assert.equal(AREAS.length, 100); assert.equal(new Set(AREAS.map(a => a.name)).size, 100); AREAS.slice(1).forEach((a, i) => assert.notEqual(a.place, AREAS[i].place));
  for (const k in PLACES) { assert.equal(LOOK[k].length, 5); for (const f of ['', 'map-']) assert.ok(existsSync(new URL(`../img/place/${f}${k}.webp`, import.meta.url)), k); }
  let same = 0; for (let n = 22; n <= COUNT; n++) if (LEVELS[n].shape && LEVELS[n].shape === LEVELS[n - 1].shape && LEVELS[n].size === LEVELS[n - 1].size) same++; assert.ok(same === 0, `${same} repeats`); const used = new Set(); for (let n = 21; n <= COUNT; n++) if (LEVELS[n].shape) used.add(LEVELS[n].shape); assert.ok(used.size >= 40);
  for (let a = 0; a < 100; a++) { const kinds = new Set(), sh = new Set(); for (let n = a * 10 + 1; n <= a * 10 + 10; n++) { sh.add(LEVELS[n].map?.join('/')); kinds.add(Object.keys(LEVELS[n].goals).sort().map(k => k.replace(/c\d/, 'c')).join() + (LEVELS[n].twist || '')); } assert.ok(kinds.size >= 5, `area ${a + 1}: only ${kinds.size} kinds`); }
  assert.ok(SHAPES.length >= 40); assert.equal(areaOf(1000).name, AREAS[99].name);
});
test('a special that lands in a line of its color goes off, and one that lands beside another special goes off with it', () => {
  let pairs = 0; for (let n = 1; n <= 1000; n += 3) { const L = LEVELS[n], r = rng(n), g = createGame(L, r); let k = 0; while (g.status === 'play' && k++ < 25) { const m = legalMoves(g), st = trySwap(g, ...m[Math.floor(r() * m.length)]); assert.equal(findMatches(g).length && g.status === 'play' ? 1 : 0, 0); st.forEach((x, i) => { if (x.type !== 'spark') return; pairs++; assert.ok(x.grid[x.a].sp && x.grid[x.b].sp); assert.ok(st.slice(i + 1).some(y => y.type === 'clear' || y.type === 'bonus')); }); } } assert.ok(pairs > 20, `${pairs}`);
});
test('pieces fall the way the arrows point', () => { for (const dir of [0, 1, 2, 3]) { const seen = new Set(); for (let c = 0; c < 7; c++) for (let q = 0; q < 7; q++) seen.add(cellAt(7, dir, c, q)); assert.equal(seen.size, 49); const d = cellAt(7, dir, 3, 6) - cellAt(7, dir, 3, 5); assert.equal(d, [7, -1, -7, 1][dir]); } });
test('a clock that reaches zero ends the level, and more moves give it time again', () => { const L = { n: 0, size: 7, moves: 20, goals: { tick: 1 }, stars: [1, 2, 3], hydraMax: 0 }, g = createGame(L, rng(2)); g.grid[48] = { ...g.grid[48], t: 1 }; let st = []; const m = legalMoves(g).find(([a, b]) => a < 28 && b < 28); st = trySwap(g, ...m); if (g.status === 'won') return; assert.equal(g.status, 'lost'); assert.ok(st.some(x => x.type === 'rang')); addMoves(g, 5); assert.equal(g.status, 'play'); assert.ok(g.grid.find(p => p.t).t >= 5); });
test('every garden can be solved in the number of slides shown for its gold star', () => {
  assert.equal(PATHS.length, 24); assert.ok(PATHS.slice(0, 12).every(p => p.blocks.every(b => !b.only))); assert.ok(PATHS.slice(12).every(p => p.blocks.some(b => b.only)));
  for (const p of PATHS) { const path = solve(p); assert.ok(path.length <= p.best); let bs = p.blocks.map(b => ({ ...b })); for (const [i, x, y] of path) { assert.ok(reach(p, bs, i).some(s => s[0] === x && s[1] === y)); const out = !!gateFor(p, bs, bs[i], x, y); bs[i] = { ...bs[i], x, y, out }; } assert.ok(bs.every(b => b.out)); }
});
test('saving: two copies, the newest healthy one wins, and a backup comes back whole', () => {
  const m = {}, ls = { getItem: k => m[k] ?? null, setItem: (k, v) => { m[k] = v; } }, s = read(ls); s.stars[1] = 3; write(ls, s); s.stars[2] = 2; write(ls, s); assert.deepEqual(read(ls).stars, { 1: 3, 2: 2 });
  m['lane-a'] = m['lane-a'].slice(0, -9); assert.deepEqual(read(ls).stars, { 1: 3 }); m['lane-b'] = 'nonsense'; assert.deepEqual(read(ls).stars, {}); assert.deepEqual(heal({ stars: null, items: { puff: -4 }, own: 5 }).items.puff, 0);
  assert.equal(restore('nope'), false); assert.equal(restore(pack({ ...blank(), stars: { 5: 2 } })), true);
});
const LOOKS = 'rose-evening golden-market patchwork-wrap-dress teal-jumpsuit winter-coat cable-knit umbhaco umtshakazi wrap puff braids pearl-drops gold-hoops daisies berry-headband flower-clip silk-scarf gem-brooch plum-purse watch-rose watch-silver band ring-v ring-oval iqhiya intsimbi cuffs induku'.split(' ');
test('the wardrobe: everything can be won in exactly one way, with real gaps in between', () => { assert.deepEqual(Object.values(PRIZE).sort(), [...LOOKS].sort()); const at = Object.keys(PRIZE).map(Number); at.slice(1).forEach((n, i) => assert.ok(n - at[i] >= 5)); });
test('whatever is won can be worn right away with what she already owns', () => {
  const outfits = ['teal-atelier'], hair = ['curls', 'bun'], isO = k => 'rose-evening golden-market patchwork-wrap-dress teal-jumpsuit winter-coat cable-knit umbhaco umtshakazi'.split(' ').includes(k), gown = o => o === 'umbhaco' || o === 'umtshakazi';
  const files = () => outfits.flatMap(o => hair.map(h => gown(o) ? h === 'wrap' ? '' : `${o}-${h === 'bun' ? 'plain' : h}` : h === 'bun' ? '' : o === 'teal-atelier' ? { curls: 'teal-atelier', wrap: 'head-wrap', puff: 'curly-puff', braids: 'box-braids' }[h] : o + { curls: '', wrap: '-head-wrap', puff: '-puff', braids: '-braids' }[h])).filter(Boolean);
  for (const [n, k] of Object.entries(PRIZE)) { if (isO(k)) outfits.push(k); else if (['wrap', 'puff', 'braids'].includes(k)) hair.push(k); else assert.ok(files().some(f => FITS[f]?.[k]), `level ${n}: ${k} cannot be worn yet`); }
});
test('prizes: each thing is won once, on a real level', () => { const v = Object.values(PRIZE); assert.equal(new Set(v).size, v.length); assert.ok(Object.keys(PRIZE).every(n => n >= 1 && n <= COUNT)); });
/* goals, achievements, festival */
import * as GR from '../js/goals-rules.js'; import { existsSync } from 'node:fs';
const at0 = (y, m, d, h = 12) => new Date(y, m - 1, d, h).getTime();
test('three goals a day, the same all day, and only ones she can already do', () => {
  for (let won = 0; won <= 30; won++) for (let d = 20000; d < 20060; d++) { const g = GR.goalsFor(d, won); assert.equal(g.length, 3); assert.deepEqual(g, GR.goalsFor(d, won)); for (const x of g) { assert.ok(GR.DAILY[x.g[0]][x.g[1]][3] <= won); assert.ok(GR.goalOfDay(x.g)[2] > 0); } assert.equal(new Set(g.map(x => GR.goalOfDay(x.g)[0])).size, 3); }
});
test('a new day keeps what was finished: gifts, weekly count and the weekly prize', () => {
  const S = blank(); GR.rollover(S, at0(2027, 1, 13)); assert.equal(S.daily.goals.length, 3); const [k, , need] = GR.goalOfDay(S.daily.goals[0].g); S.stats[k] = need; const again = GR.rollover(S, at0(2027, 1, 13, 23)); assert.equal(again.items, 0); assert.ok(GR.doneGoal(S, S.daily.goals[0]));
  assert.equal(S.week.need, 11); const r = GR.rollover(S, at0(2027, 1, 14)); assert.equal(r.items, 2); assert.equal(S.week.n, 1); assert.equal(GR.progress(S, S.daily.goals[0]), 0); S.week.n = 11; S.week.took = 1; const m = GR.rollover(S, at0(2027, 1, 18)); assert.deepEqual(m.treasures, ['gazebo']); assert.equal(m.items, 3); assert.equal(S.week.n, 0); assert.equal(S.week.need, 15); assert.deepEqual(GR.marks(S.week), [5, 10, 15]);
  const old = blank(); GR.rollover(old, at0(2027, 1, 13)); old.week = { w: old.week.w, n: 5, got: true }; GR.rollover(old, at0(2027, 1, 13)); assert.equal(old.week.took, 3); assert.equal(GR.weekReady(old.week), false); for (let d = 1; d < 15; d++) assert.ok(GR.needFrom(20000 + d) <= (7 - (20003 + d) % 7) * 3);
});
test('weeks start on Monday', () => { const w = d => GR.weekOf(GR.dayOf(at0(2027, 1, d))); assert.equal(w(11), w(17)); assert.equal(w(18), w(17) + 1); assert.equal(GR.weekday(GR.dayOf(at0(2027, 1, 17))), 0); });
test('the festival opens Friday to Sunday, and over the winter holidays', () => {
  const o = (y, m, d, h) => GR.festival(at0(y, m, d, h)); assert.equal(o(2027, 1, 14, 23).open, false); assert.equal(o(2027, 1, 15, 0).open, true); assert.equal(o(2027, 1, 17, 23).open, true); assert.equal(o(2027, 1, 18, 0).open, false); assert.equal(o(2027, 1, 15).id, o(2027, 1, 17).id); assert.notEqual(o(2027, 1, 15).id, o(2027, 1, 22).id); assert.notEqual(o(2027, 1, 15).set, o(2027, 1, 22).set);
  assert.equal(o(2026, 12, 24).id, o(2027, 1, 2).id); assert.equal(o(2026, 12, 24).ends, at0(2027, 1, 4, 0)); for (let d = 1; d < 400; d++) { const t = at0(2027, 1, 1) + d * 864e5, f = GR.festival(t); assert.ok(f.open ? f.ends > t : f.starts > t); assert.ok(LEVELS[GR.festLevel(f.set, 3)].fest === 4); }
});
test('every treasure can be won in exactly one way, has a picture, and every achievement can be reached', () => {
  const ways = [...GR.WEEK_PRIZES, ...GR.FEST_PRIZES, ...GR.ACHIEVEMENTS.map(a => a[4]).filter(p => typeof p === 'string' && !LOOKS.includes(p))]; assert.deepEqual([...ways].sort(), Object.keys(GR.TREASURE).sort()); for (const k of ways) assert.ok(existsSync(new URL(`../img/town/${k}.webp`, import.meta.url)), k);
  const S = blank(); for (let n = 1; n <= COUNT; n++) S.stars[n] = 3; for (let i = 0; i < 24; i++) S.paths[i] = { s: 1, t: 1 }; for (let i = 0; i < 7; i++) S.repairs[i] = 0; for (let i = 0; i < 24; i++) S.letters[i] = { s: 3, t: 1 }; S.arcade = { clock: { stars: 3 } }; S.town = Object.fromEntries('abcdefghijkl'.split('').map((k, i) => [k, i])); const kinds = 'abcdefghi'.split(''); S.own.push(...kinds); for (const k of 'special quilt pieces chain hydra lamb cow chest web moth timed neat daily light fest flip triple patch fox key yarn tick flit'.split(' ')) S.stats[k] = 1e6;
  GR.ACHIEVEMENTS.forEach((a, i) => { if (a[5]) return assert.ok(!GR.ready(S, i, kinds)); assert.ok(GR.ready(S, i, kinds), a[0]); assert.ok(!GR.ready(blank(), i, kinds), a[0]); });
});
test('festival nights: random play keeps the board whole, and lanterns are always there to light', () => { for (let n = 9001; n <= 9008; n++) for (let s = 0; s < 20; s++) { const r = rng(s * 17 + n), g = createGame(LEVELS[n], r); let k = 0; while (g.status === 'play' && k++ < 60) { const m = legalMoves(g); assert.ok(m.length); trySwap(g, ...m[Math.floor(r() * m.length)]); assert.equal(new Set(g.grid.map(p => p.id)).size, 49); if (g.goals.chest) assert.ok(g.grid.some(p => p.ob === 'chest')); } } });
test('a save from the first version keeps everything and gains the new parts', () => { const old = blank(); for (const k of ['stats', 'daily', 'week', 'ach', 'treasures', 'town', 'fest']) delete old[k]; old.stars = { 1: 3 }; const S = heal(JSON.parse(JSON.stringify(old))); assert.deepEqual(S.stars, { 1: 3 }); assert.deepEqual(S.treasures, []); assert.deepEqual(S.stats, {}); GR.rollover(S, Date.now()); assert.equal(S.daily.goals.length, 3); const bad = heal({ ...old, daily: { goals: 4 }, week: 'x', fest: 7, treasures: null, town: 3 }); assert.equal(bad.daily, null); assert.equal(bad.fest, null); GR.rollover(bad, Date.now()); });
/* lessons */
import { LESSONS, practice, due, act, ITEM_AT } from '../js/lessons.js';
for (const k in LESSONS) test(`lesson "${k}" plays out just as Mira says`, () => {
  const g = practice(k); assert.ok(g); const l = LESSONS[k], all = []; for (const s of l.steps) { if (s.need) assert.equal(g.grid[s.need.i].sp, s.need.sp); all.push(...act(g, k, s)); } const gone = all.filter(x => x.type === 'clear').flatMap(x => x.gone);
  if (l.thing && !'lamb patch fox tick'.includes(k)) assert.ok(gone.some(x => x.p.ob === (k === 'cow' ? 'hedge' : k)) || k === 'hedge' && all.some(x => x.fx?.some(f => f.kind === 'rustle'))); if (k === 'lamb') assert.ok(all.some(x => x.type === 'home')); if (k === 'order') assert.ok('hv'.includes(all.find(x => x.made?.length).made[0].p.sp)); for (const [a, b] of [['patch', 'sewn'], ['fox', 'fox'], ['key', 'open'], ['yarn', 'yarn']]) if (k === a) assert.ok(all.some(x => x.fx?.some(f => f.kind === b))); for (const [a, b] of [['belt', 'belt'], ['flip', 'turn'], ['wind', 'wind'], ['creep', 'web']]) if (k === a) assert.ok(all.some(x => x.type === b), k); if (k === 'ripper') assert.ok(gone.some(x => x.p.ob === 'chest')); assert.ok(existsSync(new URL(`../img/${l.pic}.webp`, import.meta.url)));
});
test('what Mira says in a lesson is short enough for a small phone', () => { for (const l of Object.values(LESSONS)) for (const t of [l.end, ...l.steps.map(s => s.say)]) assert.ok(t.length <= 88, t); });
test('each new thing is taught before the first level that has it, never more than two at once', () => {
  const seen = {}; for (let n = 1; n <= COUNT; n++) { const d = due(LEVELS[n], seen); assert.ok(d.length <= 2, `level ${n}: ${d}`); d.forEach(k => { seen['t:' + k] = 1; }); for (const o of Object.keys(LEVELS[n].goals)) if (LESSONS[o]) assert.ok(seen['t:' + o]); }
  for (const k in LESSONS) assert.ok(seen['t:' + k] || k === 'lantern', k); assert.deepEqual(due(LEVELS[9001], { 't:match': 1 }), ['lantern']); assert.deepEqual(due(LEVELS[12], { 't:hydra': 1 }), ['match']); assert.deepEqual(Object.keys(ITEM_AT).sort(), ['prism', 'puff', 'ripper', 'swap']);
});

/* the wardrobe */
import { FITS } from '../js/fits.js';
test('every outfit has a picture, a fitting and accessories for every hairstyle it offers', () => {
  const day = ['rose-evening', 'golden-market', 'patchwork-wrap-dress', 'teal-jumpsuit', 'winter-coat', 'cable-knit'].flatMap(o => [o, o + '-head-wrap', o + '-puff', o + '-braids']), gowns = ['umbhaco', 'umtshakazi'].flatMap(o => ['plain', 'curls', 'puff', 'braids'].map(h => o + '-' + h));
  for (const n of [...day, ...gowns, 'teal-atelier', 'head-wrap', 'curly-puff', 'box-braids']) { assert.ok(FITS[n], n); for (const e of ['', '-acc']) assert.ok(existsSync(new URL(`../img/looks/${n}${e}.webp`, import.meta.url)), n + e); }
});

test('a held block follows the finger any way, never into anything, and always rests on a place it can reach', () => {
  const p = { w: 5, h: 6, walls: [], blocks: [{ x: 0, y: 0, w: 1, h: 1, k: 0 }], gates: [] }, at = glide(p, occupied(p, p.blocks, 0), p.blocks[0], [0, 0], [2.4, 3.6]); assert.ok(Math.hypot(at[0] - 2.4, at[1] - 3.6) < .01);
  PATHS.forEach((q, n) => q.blocks.forEach((b, i) => { const r = rng(n * 31 + i), o = occupied(q, q.blocks, i), spots = reach(q, q.blocks, i).map(String); let pos = [b.x, b.y]; for (let t = 0; t < 120; t++) { pos = glide(q, o, b, pos, [r() * (q.w + 2) - 1, r() * (q.h + 2) - 1]); assert.ok(spots.includes(String(pos.map(Math.round).map(Math.abs))), `garden ${n + 1} block ${i}`); } }));
  const w = { w: 3, h: 3, walls: [[1, 0], [1, 2]], blocks: [{ x: 0, y: 0, w: 1, h: 1, k: 0 }], gates: [] }, g = glide(w, occupied(w, w.blocks, 0), w.blocks[0], [0, .7], [2, .7]); assert.ok(g[0] > 1.9, 'lines up with a gap beside it');
  assert.deepEqual(route(w, occupied(w, w.blocks, 0), w.blocks[0], [0, 0], [2, 0]), [[0, 0], [0, 1], [1, 1], [2, 1], [2, 0]]);
});
test('the last rush: specials go off, every move left is played, and it all counts', () => {
  let rushes = 0, more = 0;
  for (const n of [1, 5, 9, 10, 13, 24, 31, 121, 321, 391]) for (let s = 0; s < 25; s++) {
    const L = LEVELS[n], r = rng(s * 3 + n), g = createGame(L, r); let k = 0, st = []; while (g.status === 'play' && k++ < 200) { const m = legalMoves(g); g.timeLeft = Math.max(0, (L.time || 0) - k * 3); st = trySwap(g, ...m[Math.floor(r() * m.length)]); } if (g.status !== 'won') continue;
    const f = st.findIndex(x => x.type === 'finale'), end = st.at(-1); assert.equal(end.type, 'won'); assert.equal(end.score, g.score); assert.equal(g.moves, 0); assert.ok(!g.grid.some(p => p?.sp)); assert.equal(end.stars, 2 + (g.spared >= L.spare)); if (f >= 0 && !L.time) assert.equal(st[f].moves, g.spared); if (f < 0) continue;
    rushes++; assert.equal(st.slice(f).filter(x => x.type === 'swap').length, st[f].moves); if (g.score > st[f].score) more++; let was = 0; for (const x of st) { assert.ok(x.score === undefined || x.score >= was); was = x.score ?? was; }
  }
  assert.ok(rushes > 60 && more === rushes);
});

test('a daily goal from the trampoline, now gone, becomes one she can do', () => {
  const S = blank(), t = new Date(2027, 0, 13, 9).getTime(); GR.rollover(S, t); S.daily.goals[2].g = [2, 4, 1]; GR.rollover(S, t); assert.equal(GR.goalOfDay(S.daily.goals[2].g)[0], 'garden');
  S.daily.goals[2].g = [2, 4, 0]; S.stats.flip = 8; GR.rollover(S, t); assert.equal(GR.goalOfDay(S.daily.goals[2].g)[0], 'flip'); assert.ok(GR.doneGoal(S, S.daily.goals[2]));   // finished ones still pay out
  for (let d = 20000; d < 20400; d++) assert.ok(GR.goalsFor(d, 1000).every(x => GR.goalOfDay(x.g)[0] !== 'flip'));
});

test('three stars: win, use no items, and finish with moves or seconds to spare', () => {
  const near = (n, more = {}) => { const g = createGame({ ...LEVELS[n], ...more, quiet: 1 }, rng(4)); for (const k in g.goals) g.goals[k] = 0; g.moths.forEach(m => { m.hp = 1; }); return g; }, end = g => { let k = 0; while (g.status === 'play' && k++ < 30) trySwap(g, ...legalMoves(g)[0]); assert.equal(g.status, 'won'); return starsOf(g); };
  const a = near(12); a.moves = LEVELS[12].spare + 1; assert.deepEqual(end(a), [true, true, true]); assert.equal(starsFor(a), 3);
  const b = near(12); b.moves = LEVELS[12].spare; assert.deepEqual(end(b), [true, true, false]);
  const c = near(12); c.goals.c2 = 99; c.items = { puff: 1 }; assert.ok(useItem(c, 'puff', 30).length); assert.equal(c.used, 1); c.goals = { hydra: 0, c2: 0 }; assert.deepEqual(end(c), [true, false, true]);
  const d = near(12); d.status = 'lost'; addMoves(d, 40); assert.deepEqual(end(d), [true, true, false], 'free moves from the fox are not moves to spare');
  const e = near(13); e.timeLeft = LEVELS[13].spare; assert.deepEqual(end(e), [true, true, true]); const f = near(13); f.timeLeft = LEVELS[13].spare - .1; assert.deepEqual(end(f), [true, true, false]);
  const w = createGame(LEVELS[12], rng(1)); w.items = { ripper: 1 }; assert.equal(useItem(w, 'ripper', w.grid.findIndex(p => !p.ob)).length, 0); assert.ok(!w.used, 'a wrong target costs nothing');
});
test('a daily goal for points, now gone, becomes wins without items', () => {
  const S = blank(), t = new Date(2027, 0, 13, 9).getTime(); GR.rollover(S, t); S.daily.goals[0].g = [0, 1, 1]; GR.rollover(S, t); assert.equal(GR.goalOfDay(S.daily.goals[0].g)[0], 'clean');
  for (let d = 20000; d < 20400; d++) assert.ok(GR.goalsFor(d, 1000).every(x => GR.goalOfDay(x.g)[0] !== 'score'));
});
