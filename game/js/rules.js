// Match-3 rules. No drawing here: every action returns steps, each with a snapshot of the board.
// A piece is {id, k: color 0-4 or -1, sp: null|'h'|'v'|'pin'|'star', ob: null or an obstacle} and is never changed in place.
// Obstacles: hydra (picked by a match beside it), lamb (walks home at the bottom), chest (hp 1-3), web (over a piece),
// hedge (2 by 2, four cells share a gid; may hide a cow or a gift), hole (not part of the board).
export const COLORS = 5;
let nextId = 1;
const piece = (k, sp = null, ob = null, more) => ({ id: nextId++, k, sp, ob, ...more });
const pick = (g, a) => a[Math.floor(g.rng() * a.length)];
const color = g => Math.floor(g.rng() * (g.level.colors || COLORS));
const solid = p => p?.ob === 'hole' || p?.ob === 'hedge';          // never falls
const tough = p => p && (p.ob === 'hydra' || p.ob === 'web' || p.ob === 'chest' || p.ob === 'hedge');   // cleared by a match beside it
const movable = p => p && !p.ob;

export function createGame(level, rng = Math.random) {
  const n = level.size || 7, map = (level.map || Array(n).fill('.'.repeat(n))).join('');
  const g = { level, rng, n, grid: [], moves: level.moves || 0, score: 0, items: { ...level.items }, goals: { ...level.goals }, made: { hydra: 0, lamb: 0 }, prizes: 0, status: 'play',
    moths: (level.moths || []).map((hp, i, a) => ({ id: i, hp, max: hp, queen: !!level.queen && i === a.length - 1 })) };
  for (let t = 0; t < 500; t++) {
    g.made = { hydra: 0, lamb: 0 }; g.grid = Array(n * n).fill(null);
    [...map].forEach((ch, i) => {
      const one = ch === 'H' ? 'hydra' : ch === 'L' ? 'lamb' : null;
      if (one) { g.grid[i] = piece(-1, null, one); g.made[one]++; }
      else if (ch === '#') g.grid[i] = piece(-1, null, 'hole');
      else if ('123'.includes(ch)) g.grid[i] = piece(-1, null, 'chest', { hp: +ch, max: +ch });
      else if ('ACG'.includes(ch)) [0, 1, n, n + 1].forEach((d, part) => { g.grid[i + d] = piece(-1, null, 'hedge', { gid: i, part, hp: 4, inside: { C: 'cow', G: 'gift' }[ch] || null }); });
    });
    if (level.hydraStart) { const spots = g.grid.flatMap((p, i) => !p && i >= n * 2 ? [i] : []); for (let j = 0; j < level.hydraStart; j++) { const i = spots.splice(Math.floor(g.rng() * spots.length), 1)[0]; g.grid[i] = piece(-1, null, 'hydra'); g.made.hydra++; } }
    [...map].forEach((ch, i) => { if (g.grid[i]) return; let k; do k = color(g); while (run(g, i, k)); g.grid[i] = ch === 'W' ? piece(-1, null, 'web', { under: k }) : piece(k); });
    if (legalMoves(g).length) return g;
  }
  shuffle(g, []); return g;
}
const run = (g, i, k) => { const c = i % g.n, at = j => g.grid[j]?.k === k; return (c > 1 && at(i - 1) && at(i - 2)) || (i >= g.n * 2 && at(i - g.n) && at(i - 2 * g.n)); };

export function neighbors(g, i) {
  const c = i % g.n, o = [];
  if (i >= g.n) o.push(i - g.n);
  if (i < g.n * (g.n - 1)) o.push(i + g.n);
  if (c) o.push(i - 1);
  if (c < g.n - 1) o.push(i + 1);
  return o;
}
const row = (g, i) => { const r = i - i % g.n; return Array.from({ length: g.n }, (_, c) => r + c); };
const col = (g, i) => Array.from({ length: g.n }, (_, r) => r * g.n + i % g.n);
function square(g, i, d) {
  const o = [], r = Math.floor(i / g.n), c = i % g.n;
  for (let y = Math.max(0, r - d); y <= Math.min(g.n - 1, r + d); y++)
    for (let x = Math.max(0, c - d); x <= Math.min(g.n - 1, c + d); x++) o.push(y * g.n + x);
  return o;
}
const ofColor = (g, k) => g.grid.flatMap((p, i) => p && p.k === k ? [i] : []);

// Groups of touching runs of 3+: {cells, k, best: longest run, dir, cross}
export function findMatches(g) {
  const runs = [];
  for (const [step, line, dir] of [[1, g.n, 'h'], [g.n, 1, 'v']])
    for (let a = 0; a < g.n; a++)
      for (let b = 0; b < g.n;) {
        const at = j => a * line + j * step, k = g.grid[at(b)]?.k ?? -1; let e = b + 1;
        while (k >= 0 && e < g.n && g.grid[at(e)]?.k === k) e++;
        if (k >= 0 && e - b >= 3) runs.push({ k, dir, cells: Array.from({ length: e - b }, (_, j) => at(b + j)) });
        b = e;
      }
  const groups = [];
  for (const r of runs) {
    const hit = groups.filter(q => r.cells.some(i => q.cells.has(i)));
    const q = { k: r.k, cells: new Set(r.cells), runs: [r] };
    for (const h of hit) { h.cells.forEach(i => q.cells.add(i)); q.runs.push(...h.runs); groups.splice(groups.indexOf(h), 1); }
    groups.push(q);
  }
  return groups.map(q => {
    const long = q.runs.reduce((a, b) => b.cells.length > a.cells.length ? b : a);
    const count = {}; q.runs.forEach(r => r.cells.forEach(i => count[i] = (count[i] || 0) + 1));
    return { k: q.k, cells: [...q.cells], best: long.cells.length, dir: long.dir, mid: long.cells[long.cells.length >> 1],
      cross: Object.keys(count).filter(i => count[i] > 1).map(Number) };
  });
}

const swapped = (g, a, b) => { [g.grid[a], g.grid[b]] = [g.grid[b], g.grid[a]]; };
const combo = (p, q) => movable(p) && movable(q) && (p.sp === 'star' || q.sp === 'star' || (p.sp && q.sp));
const trades = p => p && (!p.ob || p.ob === 'hydra' || p.ob === 'lamb');   // may trade places when the other piece makes a match
// Does the piece now at i belong to a run of 3? Looking only here keeps the hunt for moves quick.
function lines(g, i) {
  const k = g.grid[i]?.k ?? -1; if (k < 0) return false; const c = i % g.n, r = (i - c) / g.n; let h = 1, v = 1;
  for (let x = c - 1; x >= 0 && g.grid[r * g.n + x]?.k === k; x--) h++; for (let x = c + 1; x < g.n && g.grid[r * g.n + x]?.k === k; x++) h++;
  for (let y = r - 1; y >= 0 && g.grid[y * g.n + c]?.k === k; y--) v++; for (let y = r + 1; y < g.n && g.grid[y * g.n + c]?.k === k; y++) v++;
  return h > 2 || v > 2;
}
function works(g, a, b) {
  const p = g.grid[a], q = g.grid[b];
  if (!trades(p) || !trades(q) || (p.ob && q.ob)) return false;
  if (combo(p, q)) return true;
  swapped(g, a, b); const ok = lines(g, a) || lines(g, b); swapped(g, a, b);
  return ok;
}
export function legalMoves(g) {
  const o = [];
  for (let i = 0; i < g.grid.length; i++) { if (i % g.n < g.n - 1 && works(g, i, i + 1)) o.push([i, i + 1]); if (i + g.n < g.grid.length && works(g, i, i + g.n)) o.push([i, i + g.n]); }
  return o;
}

function snap(g, steps, type, extra = {}) {
  steps.push({ type, grid: [...g.grid], score: g.score, moves: g.moves, goals: { ...g.goals }, items: { ...g.items }, ...extra });
}

// Remove cells, setting off every special caught. Each piece leaves the board before its effect runs, so chains always end.
// Tough things take one hit per blast, however many cells of them are caught.
function blast(g, seeds, fx) {
  const queue = [...seeds], gone = [], hurt = new Set();
  while (queue.length) {
    const i = queue.shift(), p = g.grid[i];
    if (!p || p.ob === 'hole' || p.ob === 'lamb') continue;
    if (p.ob === 'hedge') {
      if (hurt.has('g' + p.gid)) continue; hurt.add('g' + p.gid);
      const cells = [0, 1, g.n, g.n + 1].map(d => p.gid + d);
      if (p.hp > 1) { cells.forEach(c => { g.grid[c] = { ...g.grid[c], hp: p.hp - 1 }; }); fx.push({ kind: 'rustle', i: p.gid, cells }); continue; }
      cells.forEach((c, part) => { gone.push({ i: c, p: g.grid[c], quiet: part > 0 }); g.grid[c] = null; });
      if (p.inside === 'gift') g.prizes++;
      if (p.inside === 'cow') { const up = []; for (let c = p.gid - g.n; c >= 0; c -= g.n) up.push(c, c + 1); fx.push({ kind: 'balloon', i: p.gid, cells: up }); queue.push(...up); }   // the balloon lifts her away and clears what's above
      continue;
    }
    if (p.ob === 'web' || p.ob === 'chest') {
      if (hurt.has(p.id)) continue; hurt.add(p.id);
      if (p.ob === 'web') { g.grid[i] = { ...piece(p.under), id: p.id }; gone.push({ i, p, stays: true }); continue; }
      if (p.hp > 1) { g.grid[i] = { ...p, hp: p.hp - 1 }; fx.push({ kind: 'rustle', i, cells: [i] }); continue; }
      g.prizes += .5;
    }
    if (!p.ob && hurt.has(p.id)) continue;                          // a piece just freed from a web stays for this blast
    g.grid[i] = null; gone.push({ i, p });
    let hit = [];
    if (p.sp === 'h') hit = row(g, i);
    if (p.sp === 'v') hit = col(g, i);
    if (p.sp === 'pin') hit = square(g, i, 1);
    if (p.sp === 'star') hit = ofColor(g, commonest(g));
    if (p.sp) { fx.push({ kind: p.sp, i, cells: hit }); queue.push(...hit); }
  }
  return gone;
}
function commonest(g) {
  const n = Array(COLORS).fill(0); g.grid.forEach(p => { if (p && p.k >= 0) n[p.k]++; });
  return n.indexOf(Math.max(...n));
}
export const goalOf = p => p.ob ? (p.ob === 'hedge' && p.inside === 'cow' ? 'cow' : p.ob) : 'c' + p.k;
function count(g, key) { if (g.goals[key]) g.goals[key]--; }
function tally(g, gone, chain, fx = []) {
  let pts = 0;
  for (const { p, quiet } of gone) { if (quiet) continue; const key = goalOf(p); count(g, key); pts += p.ob ? 60 : p.sp ? 60 : 20; }
  pts *= Math.min(chain, 5); g.score += pts *= g.mult || 1;
  return { pts, hits: g.moths.length ? sting(g, gone, fx) : [] };
}
// Moths: every piece does 10 to the one in front, double in a big clear. Pincushions reach three moths, quilt stars all of them.
function sting(g, gone, fx) {
  const n = gone.filter(x => !x.p.ob).length, hits = [], alive = () => g.moths.filter(m => m.hp > 0);
  const hurt = (m, d) => { const dmg = Math.min(d, m.hp); m.hp -= dmg; hits.push({ id: m.id, dmg, hp: m.hp }); return d - dmg; };
  for (const f of fx) { if (f.kind === 'pin' || f.kind === 'big') alive().slice(0, 3).forEach(m => hurt(m, 40)); if (f.kind === 'star' || f.kind === 'all') alive().forEach(m => hurt(m, 60)); }
  for (let d = n * 10 * (n > 3 ? 2 : 1), m; d > 0 && (m = alive()[0]);) d = hurt(m, d);
  return hits;
}

function fall(g, steps) {
  const from = {}, top = {}, L = g.level, want = { hydra: L.goals.hydra || 0, lamb: L.goals.lamb || 0 }, here = { hydra: 0, lamb: 0 };
  g.grid.forEach(p => { if (p && p.ob in here) here[p.ob]++; });
  for (let c = 0; c < g.n; c++) {
    for (let end = g.n - 1; end >= 0; end--) {                    // each stretch between solid cells falls on its own
      if (solid(g.grid[end * g.n + c])) continue;
      let a = end; while (a > 0 && !solid(g.grid[(a - 1) * g.n + c])) a--;
      let to = end;
      for (let r = end; r >= a; r--) { const p = g.grid[r * g.n + c]; if (p) { if (to !== r) { g.grid[to * g.n + c] = p; g.grid[r * g.n + c] = null; } to--; } }
      const open = Array.from({ length: a }, (_, r) => g.grid[r * g.n + c]).every(p => p?.ob === 'hole');
      for (let r = to; r >= a; r--) {
        let p = null;
        if (g.status === 'play') for (const [ob, max, chance] of [['lamb', L.lambMax || 1, here.lamb ? .06 : .5], ['hydra', L.hydraMax ?? 6, L.hydraChance ?? .1]])
          if (!p && (ob === 'hydra' || open) && g.made[ob] < want[ob] && here[ob] < max && g.rng() < chance) { p = piece(-1, null, ob); g.made[ob]++; here[ob]++; }
        p ??= piece(color(g)); g.grid[r * g.n + c] = p; from[p.id] = r - (to - a + 1); top[p.id] = a;    // starting row, above its stretch
      }
      end = a;
    }
  }
  snap(g, steps, 'fall', { from, top });
  const home = [];
  for (let c = 0; c < g.n; c++) for (let r = g.n - 1; r >= 0; r--) { const i = r * g.n + c, p = g.grid[i]; if (p?.ob === 'hole') continue; if (p?.ob === 'lamb') { home.push({ i, p }); g.grid[i] = null; count(g, 'lamb'); g.score += 200; } break; }
  if (home.length) { snap(g, steps, 'home', { gone: home }); fall(g, steps); }
}

function settle(g, steps, moved = [], chain = 1) {
  for (let ms; (ms = findMatches(g)).length; chain++) {
    const cells = new Set(), made = [], fx = [];
    for (const m of ms) {
      m.cells.forEach(i => { cells.add(i); neighbors(g, i).forEach(j => { if (tough(g.grid[j])) cells.add(j); }); });
      const sp = m.best >= 5 ? 'star' : m.cross.length ? 'pin' : m.best === 4 ? (m.dir === 'h' ? 'v' : 'h') : null;
      if (sp) made.push({ i: moved.find(i => m.cells.includes(i)) ?? m.cross[0] ?? m.mid, p: piece(sp === 'star' ? -1 : m.k, sp) });
    }
    const gone = blast(g, cells, fx), { pts, hits } = tally(g, gone, chain, fx);
    made.forEach(({ i, p }) => { g.grid[i] = p; });
    snap(g, steps, 'clear', { gone, fx, made, pts, chain, hits });
    fall(g, steps); moved = [];
  }
}
function boom(g, steps, seeds, fx = []) {
  const gone = blast(g, seeds, fx), { pts, hits } = tally(g, gone, 1, fx);
  snap(g, steps, 'clear', { gone, fx, made: [], pts, chain: 1, hits });
  fall(g, steps); settle(g, steps, [], 2);
}

function shuffle(g, steps) {
  const spots = g.grid.flatMap((p, i) => movable(p) ? [i] : []);
  for (let t = 0; !legalMoves(g).length || findMatches(g).length; t++) {
    const ps = spots.map(i => g.grid[i]);
    for (let i = ps.length - 1; i > 0; i--) { const j = Math.floor(g.rng() * (i + 1)); [ps[i], ps[j]] = [ps[j], ps[i]]; }
    // After many failed tries the mix of colors itself is the problem, so recolor plain pieces.
    spots.forEach((s, i) => { g.grid[s] = t > 60 && !ps[i].sp ? piece(color(g)) : ps[i]; });
    if (t > 200) {  // pieces may be too scattered for any match: a quilt star can always be swapped
      const s = spots.find(i => !g.grid[i].sp && neighbors(g, i).some(j => movable(g.grid[j])));
      if (s === undefined) break;
      if (!findMatches(g).length) g.grid[s] = piece(-1, 'star');
    }
  }
  snap(g, steps, 'shuffle');
}

export const isDone = g => g.level.endless ? false : g.moths.length ? g.moths.every(m => m.hp <= 0) : Object.values(g.goals).every(v => v === 0);
// The last rush: every special on the board goes off, each move left makes the best match there is, and whatever that made goes off too
const spare = g => g.level.time ? Math.min(Math.floor((g.timeLeft || 0) / 4), 12) : g.moves;
function party(g, steps) {
  const pop = () => { for (let n = 0, i; n < 40 && (i = g.grid.findIndex(p => p?.sp)) >= 0; n++) boom(g, steps, [i]); };
  g.moves = spare(g); if (!g.moves && !g.grid.some(p => p?.sp)) return; snap(g, steps, 'finale'); pop();
  while (g.moves > 0) { if (!legalMoves(g).length) shuffle(g, steps); const m = bestMove(g); if (!m) break; g.moves--; exchange(g, steps, ...m); }
  pop();
}
export function bestMove(g) {
  const worth = { h: 100, v: 100, pin: 160, star: 260 }; let top = -1, best = null;
  for (const [a, b] of legalMoves(g)) {
    const p = g.grid[a], q = g.grid[b]; let v = 0;
    if (combo(p, q)) v = 200 + (worth[p.sp] || 0) * 2 + (worth[q.sp] || 0) * 2;
    else { swapped(g, a, b); for (const m of findMatches(g)) { v += m.cells.length * 20 + (m.best >= 5 ? worth.star : m.cross.length ? worth.pin : m.best === 4 ? worth.h : 0); for (const i of m.cells) v += worth[g.grid[i].sp] || 0; } swapped(g, a, b); }
    if (v > top) { top = v; best = [a, b]; }
  }
  return best;
}
function finish(g, steps) {
  if (isDone(g)) {
    g.status = 'won';
    if (!g.level.quiet) party(g, steps); g.moves = 0;
    snap(g, steps, 'won', { stars: starsFor(g) });
  } else {
    if (!g.level.time && g.moves <= 0) { g.status = 'lost'; snap(g, steps, 'lost'); return; }
    if (!legalMoves(g).length) shuffle(g, steps);
  }
}
export const starsFor = g => Math.max(1, g.level.stars.filter(s => g.score >= s).length);

export function trySwap(g, a, b) {
  const steps = [];
  if (g.status !== 'play' || !neighbors(g, a).includes(b) || solid(g.grid[a]) || solid(g.grid[b])) return steps;
  if (!works(g, a, b)) { steps.push({ type: 'nope', a, b }); return steps; }
  if (!g.level.time) g.moves--;
  exchange(g, steps, a, b); finish(g, steps);
  return steps;
}
function exchange(g, steps, a, b) {
  const p = g.grid[a], q = g.grid[b], kinds = [p.sp, q.sp];
  swapped(g, a, b); snap(g, steps, 'swap');     // p now sits at b, q at a
  if (!combo(p, q)) settle(g, steps, [b, a]);
  else {
    const fx = []; let seeds;
    const plain = () => { g.grid[a] = { ...g.grid[a], sp: null }; g.grid[b] = { ...g.grid[b], sp: null }; };
    const line = s => s === 'h' || s === 'v';
    if (p.sp === 'star' && q.sp === 'star') { plain(); seeds = g.grid.map((_, i) => i); fx.push({ kind: 'all', i: b, cells: seeds }); }
    else if (kinds.includes('star')) {
      const other = p.sp === 'star' ? q : p, star = p.sp === 'star' ? b : a;
      g.grid[star] = { ...g.grid[star], sp: null };
      const same = ofColor(g, other.k); seeds = [star, ...same]; fx.push({ kind: 'star', i: star, cells: same });
      if (other.sp) {
        const made = same.filter(i => !g.grid[i].sp).map(i => ({ i, p: g.grid[i] = piece(other.k, other.sp === 'pin' ? 'pin' : pick(g, ['h', 'v'])) }));
        snap(g, steps, 'bonus', { made });
      }
    } else if (kinds.every(line)) { plain(); seeds = [...row(g, b), ...col(g, b)]; fx.push({ kind: 'h', i: b }, { kind: 'v', i: b }); }
    else if (kinds.every(s => s === 'pin')) { plain(); seeds = square(g, b, 2); fx.push({ kind: 'big', i: b, cells: seeds }); }
    else {
      plain(); const near = square(g, b, 1);
      seeds = near.flatMap(i => i % g.n === b % g.n ? row(g, i) : []).concat(near.flatMap(i => Math.floor(i / g.n) === Math.floor(b / g.n) ? col(g, i) : []));
      near.forEach(i => { if (i % g.n === b % g.n) fx.push({ kind: 'h', i }); if (Math.floor(i / g.n) === Math.floor(b / g.n)) fx.push({ kind: 'v', i }); });
    }
    boom(g, steps, [a, b, ...seeds], fx);
  }
}

// Items cost no move. A wrong target returns no steps and spends nothing.
export function useItem(g, name, i, j) {
  const p = g.grid[i], steps = [];
  if (g.status !== 'play' || !g.items[name] || !p || p.ob === 'hole') return steps;
  if (name === 'prism') { if (p.k < 0) return steps; }
  else if (name === 'ripper') { if (!tough(p)) return steps; }
  else if (name === 'swap') { const q = g.grid[j]; if (!q || p.k < 0 || q.k < 0 || p.k === q.k) return steps; }
  else if (name !== 'puff') return steps;
  g.items[name]--;
  if (name === 'prism') { const cells = ofColor(g, p.k); boom(g, steps, cells, [{ kind: 'star', i, cells }]); }
  if (name === 'ripper') {                                           // the whole obstacle, whatever it had left
    (p.ob === 'hedge' ? [0, 1, g.n, g.n + 1].map(d => p.gid + d) : [i]).forEach(c => { if (g.grid[c].hp) g.grid[c] = { ...g.grid[c], hp: 1 }; }); boom(g, steps, [i]);
  }
  if (name === 'puff') { const cells = square(g, i, 2); boom(g, steps, cells, [{ kind: 'big', i, cells }]); }
  if (name === 'swap') {
    const k = g.grid[j].k, made = ofColor(g, p.k).map(c => ({ i: c, p: g.grid[c] = piece(k, g.grid[c].sp) }));
    snap(g, steps, 'bonus', { made }); settle(g, steps);
  }
  finish(g, steps);
  return steps;
}

export function addMoves(g, n) { if (g.status === 'lost') { g.moves += n; g.status = 'play'; const s = []; if (!legalMoves(g).length) shuffle(g, s); return s; } return []; }
export function giveUp(g) { if (g.status === 'play') g.status = 'lost'; }        // the clock ran out, or a moth reached the clothes
// The Moth Queen throws webs over plain pieces. Never so many that the board gets stuck.
export function throwWebs(g, n) {
  const steps = []; if (g.status !== 'play') return steps;
  const spots = g.grid.flatMap((p, i) => movable(p) && !p.sp ? [i] : []); if (g.grid.filter(p => p.ob === 'web').length > 7) return steps;
  while (n-- && spots.length) { const i = spots.splice(Math.floor(g.rng() * spots.length), 1)[0], p = g.grid[i]; g.grid[i] = { ...p, k: -1, ob: 'web', under: p.k }; }
  snap(g, steps, 'web'); if (!legalMoves(g).length) shuffle(g, steps); return steps;
}
