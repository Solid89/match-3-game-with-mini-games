// The 30 levels. Moves, seconds, star scores and moth health come from tuned.js, which game/test/tune.mjs works out by playing each level many times.
// Colors: c0 pink flower, c1 amber button, c2 teal spool, c3 blue drop, c4 purple bow.
// Map: . any piece, # not part of the board, H hydrangea, L lamb, 1 2 3 chest (bronze, silver, gold), W web,
// A hedge, G hedge hiding a gift, C hedge hiding a cow (all 2 by 2: mark the top left cell, leave - in the other three).
import { TUNED } from './tuned.js';
const cut = ['#.....#', '.......', '.......', '.......', '.......', '.......', '#.....#'], glass = ['.......', '.......', '#.....#', '#.....#', '#.....#', '.......', '.......'],
  ring = ['.......', '.......', '.......', '...#...', '.......', '.......', '.......'], gem = ['##...##', '#.....#', '.......', '.......', '.......', '#.....#', '##...##'];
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
  11: { goals: { cow: 2 }, map: open({ 3: 'C-...C-', 4: '--...--' }), tip: 'Free the cows. The balloon will carry them home.' },
  12: { goals: { hydra: 10, c2: 16 }, map: gem, hydraStart: 5, hydraMax: 6 },
  13: { goals: { c4: 24, hydra: 7 }, hydraStart: 4, hydraMax: 5, timed: 1 },
  14: { goals: { web: 12 }, map: open({ 2: '.WWWWW.', 3: '.W...W.', 4: '.WWWWW.' }), tip: 'Match beside a web to brush it away.' },
  15: { goals: { chest: 4 }, map: open({ 1: '.2...2.', 5: '.2...2.' }) },
  16: { goals: { cow: 3 }, map: open({ 1: 'C-...C-', 2: '--...--', 4: '..C-...', 5: '..--...' }) },
  17: { goals: { lamb: 3 }, map: open({ 0: 'L..L..L', 4: 'A-...A-', 5: '--...--' }), lambMax: 3 },
  18: { goals: { chest: 3, c3: 22 }, map: open({ 3: '1..2..1' }), timed: 1 },
  19: { goals: { hydra: 14, c1: 18 }, map: glass, hydraStart: 6, hydraMax: 7, hard: 1 },
  20: { goals: {}, boss: [2, 2, 3, 2, 3, 4], webs: 2, tip: 'These moths throw webs. Match beside a web to clear it.' },
  21: { goals: { lamb: 2, web: 8 }, map: open({ 0: '..L.L..', 3: '.WW.WW.', 4: '.WW.WW.' }), lambMax: 2 },
  22: { goals: { cow: 2, c0: 18 }, map: open({ 4: 'C-...C-', 5: '--...--' }), timed: 1 },
  23: { goals: { c0: 22, c2: 22, c4: 22 }, map: ring },
  24: { goals: { c0: 20, hydra: 18 }, hydraStart: 8, hydraMax: 8 },
  25: { goals: { chest: 3 }, map: open({ 2: '.3...3.', 4: '...3...' }) },
  26: { goals: { cow: 2, hydra: 10 }, map: open({ 2: '.C-....', 3: '.--.C-.', 4: '....--.' }), hydraStart: 3, hydraMax: 6 },
  27: { goals: { lamb: 3 }, map: open({ 0: '.L.L.L.' }), lambMax: 3, timed: 1 },
  28: { goals: { web: 14, hedge: 1 }, map: open({ 1: '.WWWWW.', 2: '.WG-.W.', 3: '.W--.W.', 4: '.WWWWW.' }) },
  29: { goals: { chest: 2, cow: 1, lamb: 2 }, map: open({ 0: '.L...L.', 2: '...C-..', 3: '3..--.3' }), lambMax: 2, hard: 1 },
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
F.forEach((d, i) => { D[101 + i] = { ...d, fest: i % 4 + 1 }; });
// The Clock Tower: 201 against the clock, 202 with moves instead
D[201] = { goals: {}, arcade: 'clock', endless: 1, timed: 1, stars: [7000, 14000, 24000] }; D[202] = { goals: {}, arcade: 'slow', endless: 1, stars: [7000, 13000, 20000] };
export const nameOfLevel = L => L.arcade ? 'Clock Tower' : L.practice ? 'Practice' : L.fest ? `Lanterns ${L.fest}` : `Level ${L.n}`;
export const LEVELS = Object.fromEntries(Object.entries(D).map(([n, d]) => {
  const t = TUNED[n] || {}, L = { n: +n, size: 7, stars: t.stars || [1, 5000, 8000], ...d };
  if (d.timed || d.boss) L.time = t.time || (d.arcade ? 60 : 90); else L.moves = t.moves || (d.arcade ? 25 : 20);
  if (d.boss) L.moths = d.boss.map(w => Math.max(40, Math.round(w * (t.unit || 100) / 10) * 10));
  return [n, L];
}));
export const COUNT = 30;
export const AREAS = [['Frostfair', 1, 10], ['Orchard Hollow', 11, 20], ['Thimblewood', 21, 30]];
