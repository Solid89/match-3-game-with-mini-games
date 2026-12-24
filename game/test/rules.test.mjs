import test from 'node:test'; import assert from 'node:assert/strict';
import { createGame, trySwap, useItem, findMatches, legalMoves, addMoves } from '../js/rules.js';
import { LEVEL_24 } from '../js/level24.js';
export function rng(s) { return () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
let id = 1e6;
// Letters: 0-4 pieces, H hydrangea, a-e horizontal needles, p-t pincushions, * quilt star
function board(rows, seed = 1) {
  const g = createGame(LEVEL_24, rng(seed));
  g.grid = rows.flatMap(r => [...r].map(ch => ({ id: id++, ob: ch === 'H' ? 'hydra' : null,
    sp: ch === '*' ? 'star' : 'abcde'.includes(ch) ? 'h' : 'pqrst'.includes(ch) ? 'pin' : null,
    k: 'H*'.includes(ch) ? -1 : 'abcde'.includes(ch) ? 'abcde'.indexOf(ch) : 'pqrst'.includes(ch) ? 'pqrst'.indexOf(ch) : +ch })));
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
  assert.ok(c.gone.some(x => x.p.ob === 'hydra')); assert.ok(c.goals.flower <= 17); assert.equal(c.goals.hydra, 17); assert.equal(g.moves, 21);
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
  const g = board(quiet({ '3,0': '0010', '2,2': '0' })); g.moves = 1; g.goals = { flower: 3, hydra: 0 };
  const s = trySwap(g, at(2, 2), at(3, 2)); assert.equal(s.at(-1).type, 'won'); assert.equal(g.status, 'won'); assert.deepEqual(trySwap(g, 0, 1), []);
});
test('running out loses, and extra moves carry on', () => {
  const g = board(quiet({ '3,0': '0010', '2,2': '0' })); g.moves = 1; const s = trySwap(g, at(2, 2), at(3, 2)); assert.equal(s.at(-1).type, 'lost'); addMoves(g, 5); assert.equal(g.moves, 5); assert.equal(g.status, 'play');
});
test('a stuck board reshuffles, keeping hydrangeas and specials', () => {
  let seen = 0;
  for (let s = 0; s < 400 && !seen; s++) { // play random boards crowded with hydrangeas until one sticks
    const g = createGame({ ...LEVEL_24, moves: 60, hydraMax: 34, hydraStart: 25, hydraChance: .6, goals: { flower: 900, hydra: 900 } }, rng(s));
    while (g.status === 'play') { const m = legalMoves(g); assert.ok(m.length); const st = trySwap(g, ...m[0]); const k = st.findIndex(x => x.type === 'shuffle');
      if (k > 0) { seen++; const f = x => st[x].grid.map((p, i) => p.ob ? i : -1).join(); assert.equal(f(k), f(k - 1)); const sp = x => st[x].grid.filter(p => p.sp).length; assert.ok(sp(k) >= sp(k - 1)); assert.equal(st[k].moves, st[k - 1].moves); } }
  }
  assert.ok(seen);
});
test('300 random games always end, with a full board and unique pieces', () => {
  for (let s = 0; s < 300; s++) { const r = rng(s), g = createGame(LEVEL_24, r); let n = 0;
    while (g.status === 'play') { const m = legalMoves(g); trySwap(g, ...m[Math.floor(r() * m.length)]); assert.ok(++n <= 22); assert.ok(g.grid.every(Boolean)); assert.equal(new Set(g.grid.map(p => p.id)).size, 49); assert.equal(findMatches(g).length, 0); } }
});
