// Lessons: a small practice board the first time each new thing appears. Only data and rules here; level.js shows them.
// Board letters: a-e are the five colors, . is any piece, H hydrangea, L lamb, 1-3 chest, W web, A hedge, C hedge with a cow (with - in its other three cells).
import { createGame, trySwap, useItem, findMatches, legalMoves } from './rules.js';
const at = (r, c) => r * 7 + c, rows = o => Array.from({ length: 7 }, (_, i) => o[i] || '.......');
const THREE = { 2: '...a...', 3: '.aa....' }, UP = [at(2, 3), at(3, 3)];
// at: the level it comes with. thing: shown when a level has this goal. steps: what Mira says, then a swap, an item with taps, or nothing (she just explains)
export const LESSONS = {
  match: { name: 'Match 3', pic: 'p0', at: 1, line: 'Line up 3 of the same piece to gather them.', board: THREE, steps: [{ say: 'Swipe the flower down to line up 3 of a kind.', swap: UP }], end: 'Lovely! Gather what each level asks for before your moves run out.' },
  needle: { name: 'Golden Needle', pic: 'needle', at: 2, line: '4 in a row makes a needle. Match it and it clears a whole line.', board: { 2: '.a.a...', 3: '.aa.a..', 4: '..a....' }, make: 'v',
    steps: [{ say: 'This time, line up 4 in a row.', swap: UP }, { say: 'A golden needle! It sews the way it points. Match it with 2 more flowers.', swap: [at(4, 2), at(3, 2)], glow: 'col', need: { i: at(3, 3), sp: 'v' } }], end: 'The whole line is gone! Remember: 4 in a row makes a needle.' },
  pin: { name: 'Pincushion', pic: 'pin0', at: 3, line: 'An L or T shape makes a pincushion. Match it and it blasts everything around it.', board: { 2: '...a...', 3: '.aa....', 4: '...a...', 5: '.a.a...', 6: '..a....' },
    steps: [{ say: 'Now make a corner: 3 across and 3 down that share a piece.', swap: UP }, { say: 'A pincushion! Match it with 2 more of its color.', swap: [at(6, 2), at(5, 2)], glow: 'near', need: { i: at(5, 3), sp: 'pin' } }], end: 'Boom! It cleared everything around it. An L or a T shape makes a pincushion.' },
  star: { name: 'Quilt Star', pic: 'star', at: 4, line: '5 in a row makes a quilt star. Swap it with any piece to clear that color.', board: { 2: '...a...', 3: '.aa.aa.', 4: '...b...' },
    steps: [{ say: 'The big one: line up 5 in a row.', swap: UP }, { say: 'A quilt star! It needs no match. Swap it with an amber button and watch.', swap: [at(3, 3), at(4, 3)], glow: 'color1', need: { i: at(3, 3), sp: 'star' } }], end: 'Every amber button is gone! Swap a quilt star with the color you want to clear.' },
  combo: { name: 'Double up', pic: 'pin1', at: 7, line: 'Swap two special pieces with each other for something much bigger.', board: {}, put: { [at(3, 3)]: [0, 'h'], [at(3, 4)]: [1, 'pin'] }, steps: [{ say: 'Two special pieces side by side! Swap them with each other.', swap: [at(3, 3), at(3, 4)] }], end: 'Wow! Any two special pieces can be swapped together. Try them all.' },
  hydra: { name: 'Hydrangea', pic: 'hydra', thing: 'hydra', line: 'It has no color to match. Make a match right beside it to pick it.', board: { ...THREE, 4: '..H....' }, steps: [{ say: 'Hydrangeas don\'t match each other. Make any match beside one to pick it.', swap: UP }], end: 'Picked! Any match that touches a hydrangea will do.' },
  chest: { name: 'Chest', pic: 'chest1', thing: 'chest', line: 'Matches beside it turn the lock: bronze 1, silver 2, gold 3. Chests hold extra items.', board: { ...THREE, 4: '..1....' }, steps: [{ say: 'A chest! Make a match beside it to turn the lock.', swap: UP }], end: 'Open! Bronze needs 1 match, silver 2, gold 3. There are items inside, too.' },
  lantern: { name: 'Lantern', pic: 'town/lantern', fest: 1, line: 'Make a match beside a lantern to light it.', board: { ...THREE, 4: '..1....' }, steps: [{ say: 'This lantern is dark. Make a match beside it to light it.', swap: UP }], end: 'There it goes! Two dots on a lantern mean it needs 2 matches.' },
  lamb: { name: 'Lamb', pic: 'lamb', thing: 'lamb', line: 'Clear the pieces under a lamb. At the bottom it walks home.', board: { 5: '.a.L...', 6: '..aa...' }, steps: [{ say: 'The lamb wants to go home. Clear the piece under it so it can walk out.', swap: [at(5, 1), at(6, 1)] }], end: 'Home safe! Always match below a lamb, never above.' },
  hedge: { name: 'Hedge', pic: 'hedge', thing: 'hedge', line: '4 matches beside a hedge clear it. Some hide a gift.', board: { ...THREE, 4: '..A-...', 5: '..--...' }, steps: [{ say: 'A hedge! The dots show how many matches it needs. Make one beside it.', swap: UP }], end: 'One dot gone, three to go! Any match touching the hedge counts.' },
  cow: { name: 'Cow in a hedge', pic: 'cow', thing: 'cow', hp: 1, line: 'Clear the hedge and the balloon carries the cow home.', board: { ...THREE, 4: '..C-...', 5: '..--...' }, steps: [{ say: 'There\'s a cow in this hedge! One last match beside it will set her free.', swap: UP }], end: 'Up and home! In a level it takes 4 matches to free each cow.' },
  web: { name: 'Web', pic: 'web', thing: 'web', line: 'A webbed piece is stuck. Make a match beside it to set it free.', board: { ...THREE, 4: '..W....' }, steps: [{ say: 'The piece under this web is stuck. Make a match beside it to free it.', swap: UP }], end: 'Free again! Now that piece can be moved and matched.' },
  ripper: { name: 'Seam Ripper', pic: 'ripper', item: 1, at: 5, line: 'Removes one obstacle: a chest, hedge, web or hydrangea.', board: { 3: '...3...' }, steps: [{ say: 'Something new for your basket! Tap the Seam Ripper.', item: 'ripper' }, { say: 'Now tap the golden chest. No need for 3 matches.', tap: at(3, 3) }], end: 'Snip! The Seam Ripper removes any one obstacle, and it costs no move.' },
  puff: { name: 'Powder Puff', pic: 'puff', item: 1, at: 6, line: 'Clears a big square, 5 by 5.', board: {}, steps: [{ say: 'A new item! Tap the Powder Puff.', item: 'puff' }, { say: 'Now tap the middle of the board.', tap: at(3, 3), glow: 'five' }], end: 'Poof! It clears a square 5 wide and 5 tall around your tap.' },
  prism: { name: 'Color Prism', pic: 'prism', item: 1, at: 8, line: 'Clears every piece of one color.', board: { 3: '...a...' }, steps: [{ say: 'A new item! Tap the Color Prism.', item: 'prism' }, { say: 'Now tap a pink flower to clear them all.', tap: at(3, 3), glow: 'color0' }], end: 'All the flowers at once! Save it for the color you still need.' },
  swap: { name: "Tailor's Swap", pic: 'swap', item: 1, at: 9, line: 'Changes one color into another.', board: { 3: '..a.b..' }, steps: [{ say: "The last item! Tap the Tailor's Swap.", item: 'swap' }, { say: 'Tap a pink flower: the color to change.', tap: at(3, 2), glow: 'color0' }, { say: 'Now tap an amber button: the color you want.', tap: at(3, 4), first: at(3, 2) }], end: 'Every flower became a button! Great when one color is hard to find.' },
};
export const ITEM_AT = Object.fromEntries(Object.entries(LESSONS).filter(([, l]) => l.item).map(([k, l]) => [k, l.at]));
const seeded = s => () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
export function boardFor(key, seed) {
  const l = LESSONS[key], b = rows(l.board), L = { n: 0, size: 7, moves: 999, goals: { c0: 999 }, stars: [1, 2, 3], hydraMax: 0, map: b.map(r => r.replace(/[a-e]/g, '.')), items: { prism: 9, ripper: 9, puff: 9, swap: 9 }, practice: key, fest: l.fest };
  const g = createGame(L, seeded(seed)); [...b.join('')].forEach((ch, i) => { if (/[a-e]/.test(ch)) g.grid[i] = { ...g.grid[i], k: 'abcde'.indexOf(ch) }; }); for (const i in l.put || {}) g.grid[i] = { ...g.grid[i], k: l.put[i][0], sp: l.put[i][1] };
  if (l.hp) g.grid = g.grid.map(p => p.ob === 'hedge' ? { ...p, hp: l.hp } : p); return g;
}
export const act = (g, key, s) => s.swap ? trySwap(g, ...s.swap) : s.tap === undefined || (key === 'swap' && s.first === undefined) ? [] : s.first !== undefined ? useItem(g, key, s.first, s.tap) : useItem(g, key, s.tap);
// Tries boards until the whole lesson plays out exactly as Mira describes it, with no surprise matches in between
export function practice(key) {
  for (let seed = 1; seed < 20000; seed++) {
    const g = boardFor(key, seed); if (findMatches(g).length || !legalMoves(g).length) continue; let ok = true;
    LESSONS[key].steps.forEach((s, j, all) => {
      if (!ok) return; if (s.need && g.grid[s.need.i]?.sp !== s.need.sp) { ok = false; return; } if (!s.swap && s.tap === undefined) return;
      const st = act(g, key, s); if (s.swap || j === all.length - 1) if (!st.length || st[0].type === 'nope' || st.some(x => x.type === 'shuffle')) { ok = false; return; }
      if (s.swap) { const made = st.filter(x => x.type === 'clear').flatMap(x => x.made).length; if (st.filter(x => x.type === 'clear').length !== 1 || made !== (all[j + 1]?.need ? 1 : 0)) ok = false; }
    });
    if (ok) return boardFor(key, seed);
  }
  return null;
}
// What to teach before this level: everything new in it, or, for someone who is already further along, one older lesson at a time
export function due(L, seen) {
  const all = Object.entries(LESSONS).filter(([k]) => !seen['t:' + k]), here = all.filter(([, l]) => l.fest ? L.fest : l.thing ? l.thing in L.goals && !(L.fest && l.thing === 'chest') || (l.thing === 'web' && L.webs) : l.at === L.n).map(([k]) => k);
  if (L.arcade) return seen['t:match'] ? [] : ['match'];
  if (L.fest) return seen['t:match'] ? here : ['match', ...here];
  if (here.length) return here; const old = all.find(([, l]) => l.at && l.at < L.n); return old ? [old[0]] : [];
}
