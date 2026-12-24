// Levels 1 to 20 and 30 by hand; the rest are in levels-more.js. Moves, seconds, what the third star asks for (spare) and moth health come from tuned.js, which game/test/tune.mjs works out by playing each level many times.
// Colors: c0 pink flower, c1 amber button, c2 teal spool, c3 blue drop, c4 purple bow.
// Map: . any piece, # not part of the board, H hydrangea, L lamb, 1 2 3 chest (bronze, silver, gold), W web,
// A hedge, G hedge hiding a gift, C hedge hiding a cow (all 2 by 2: mark the top left cell, leave - in the other three).
import { TUNED } from './tuned.js'; import { MORE } from './levels-more.js';
const cut = ['#.....#', '.......', '.......', '.......', '.......', '.......', '#.....#'],
  APPLE = ['#..##..#', '........', '........', '........', '........', '#......#', '#......#', '##.##.##'];
const open = r => Array.from({ length: 7 }, (_, i) => r[i] || '.......');
const D = {
  1: { goals: { c0: 12 }, colors: 4, tip: 'Swipe a piece to line up 3 of a kind.' },
  2: { goals: { c1: 14, c2: 14 }, colors: 4, tip: 'Match 4 in a row to make a golden needle.' },
  3: { goals: { hydra: 8 }, colors: 4, hydraStart: 5, hydraMax: 5, hydraChance: .15, tip: 'Match beside a hydrangea to pick it.' },
  4: { goals: { c3: 20, c4: 16 }, map: cut, tip: 'Match 5 in a row to make a quilt star.' },
  5: { goals: { chest: 3, c0: 14 }, map: open({ 3: '.1...1.', 5: '...1...' }), tip: 'Match beside a chest to open it.' },
  6: { goals: { lamb: 2 }, colors: 4, map: open({ 0: '...L...' }), lambMax: 1, tip: 'Clear the pieces under a lamb so it can walk down to the gate.' },
  7: { goals: { c0: 24, c1: 24 }, timed: 1, tip: 'Beat the clock! No move limit here.' },
  8: { goals: { hedge: 2, c2: 16 }, map: open({ 2: '.G-.G-.', 3: '.--.--.' }), tip: 'Match beside a hedge 4 times to clear it.' },
  9: { goals: { lamb: 2 }, map: open({ 0: '.L...L.', 3: '.A-.A-.', 4: '.--.--.' }), lambMax: 2, tip: 'Hedges block the way. Trim them first.' },
  10: { goals: {}, boss: [2, 2, 2, 3], tip: 'Moths! Every match knocks the first one back. Keep them away from the wardrobe.' },
  11: { goals: { cow: 2 }, size: 8, map: ['##....##', '#......#', '........', 'C-....C-', '--....--', '........', '#......#', '##....##'], tip: 'Free the cows. The balloon will carry them home.' },
  12: { goals: { hydra: 12, c2: 18 }, size: 8, map: APPLE, hydraStart: 6, hydraMax: 7 },
  13: { goals: { c4: 28, hydra: 8 }, size: 8, map: ['........', '........', '..#..#..', '........', '........', '..#..#..', '........', '........'], hydraStart: 4, hydraMax: 5, timed: 1 },
  14: { goals: { web: 14 }, size: 9, map: ['####.####', '###...###', '##.WWW.##', '#.WWWWW.#', '..WW.WW..', '#.W...W.#', '#.......#', '#.......#', '#.......#'], tip: 'Match beside a web to brush it away.' },
  15: { goals: { chest: 4 }, size: 9, map: ['....#....', '.2..#..2.', '....#....', '.........', '#.......#', '.........', '....#....', '.2..#..2.', '....#....'] },
  16: { goals: { cow: 3 }, size: 9, map: ['.........', '.C-...C-.', '.--...--.', '.........', '.........', '...C-....', '...--....', '#########', '#########'] },
  17: { goals: { lamb: 3 }, size: 9, map: ['##L.L.L##', '##.....##', '#.......#', '#.......#', '.........', '.A-...A-.', '.--...--.', '.........', '.........'], lambMax: 3 },
  18: { goals: { chest: 3, c3: 26 }, size: 8, map: ['###..###', '##....##', '#......#', '1..2...1', '........', '#......#', '##....##', '###..###'], timed: 1 },
  19: { goals: { hydra: 16, c1: 20 }, size: 9, map: ['.........', '.........', '##.....##', '###...###', '###...###', '###...###', '##.....##', '.........', '.........'], hydraStart: 6, hydraMax: 7, hard: 1 },
  20: { goals: {}, boss: [2, 2, 3, 2, 3, 4], webs: 2, tip: 'These moths throw webs. Match beside a web to clear it.' },
  30: { goals: {}, boss: [2, 2, 3, 3, 3, 8], queen: true, webs: 3, tip: 'The Moth Queen herself! Match beside her webs to clear them.' },
};
// The Lantern Festival: two sets of four nights, taking turns. Here 1 and 2 are lanterns to light, not chests.
const F = [
  { goals: { chest: 5 }, colors: 4, map: open({ 2: '.1...1.', 4: '.1.1.1.' }), tip: 'Match beside a lantern to light it.' },
  { goals: { chest: 6, c0: 14 }, map: open({ 1: '.1...1.', 3: '1.....1', 5: '.1...1.' }) },
  { goals: { chest: 6 }, map: open({ 2: '..2.2..', 3: '.1...1.', 4: '..2.2..' }), timed: 1 },
  { goals: { chest: 7, hydra: 6 }, map: open({ 1: '...2...', 2: '..1.1..', 3: '.2...2.', 4: '..1.1..' }), hydraStart: 4, hydraMax: 5 },
  { goals: { chest: 5 }, colors: 4, map: open({ 1: '...1...', 3: '.1.1.1.', 5: '...1...' }), tip: 'Match beside a lantern to light it.' },
  { goals: { chest: 6, c4: 14 }, map: open({ 1: '1.....1', 3: '..1.1..', 5: '1.....1' }) },
  { goals: { chest: 5, web: 6 }, map: open({ 2: '.W1.1W.', 3: '.W.2.W.', 4: '.W1.1W.' }), timed: 1 },
  { goals: { chest: 6, lamb: 1 }, map: open({ 0: '...L...', 2: '.2...2.', 4: '.2...2.', 5: '..1.1..' }), lambMax: 1 }];
F.forEach((d, i) => { D[9001 + i] = { ...d, fest: i % 4 + 1 }; });
// The Clock Tower: 9101 against the clock, 9102 with moves instead
D[9101] = { goals: {}, arcade: 'clock', endless: 1, timed: 1, stars: [7000, 14000, 24000] }; D[9102] = { goals: {}, arcade: 'slow', endless: 1, stars: [7000, 13000, 20000] };
export const nameOfLevel = L => L.arcade ? 'Clock Tower' : L.practice ? 'Practice' : L.fest ? `Lanterns ${L.fest}` : `Level ${L.n}`;
export const LEVELS = Object.fromEntries(Object.entries({ ...MORE, ...D }).map(([n, d]) => {
  const t = TUNED[n] || {}, L = { n: +n, size: 7, spare: t.spare || 0, ...d };
  if (d.timed || d.boss) L.time = d.time || t.time || (d.arcade ? 60 : 90); else L.moves = d.moves || t.moves || (d.arcade ? 25 : 20);
  if (d.boss) L.moths = d.boss.map(w => Math.max(40, Math.round(w * (d.unit || t.unit || 100) / 10) * 10));
  return [n, L];
}));
export const COUNT = 1000, LANE = 30;       // the map shows 30 levels at a time
