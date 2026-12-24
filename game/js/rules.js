// Match-3 rules. No drawing here: every action returns steps, each with a snapshot of the board.
// A piece is {id, k: color 0-4 or -1, sp: null|'h'|'v'|'pin'|'star', ob: null|'hydra'} and is never changed in place.
export const COLORS = 5;
let nextId = 1;
const piece = (k, sp = null, ob = null) => ({ id: nextId++, k, sp, ob });
const pick = (g, a) => a[Math.floor(g.rng() * a.length)];
const color = g => Math.floor(g.rng() * COLORS);

export function createGame(level, rng = Math.random) {
  const g = { level, rng, n: level.size, grid: [], moves: level.moves, score: 0, items: { ...level.items },
    goals: { ...level.goals }, hydraMade: 0, status: 'play' };
  do {
    g.hydraMade = 0;
    g.grid = Array.from({ length: g.n * g.n }, () => piece(color(g)));
    const spots = g.grid.map((_, i) => i).filter(i => i >= g.n * 2);
    for (let j = 0; j < level.hydraStart; j++) {
      const i = spots.splice(Math.floor(g.rng() * spots.length), 1)[0];
      g.grid[i] = piece(-1, null, 'hydra'); g.hydraMade++;
    }
  } while (findMatches(g).length || !legalMoves(g).length);
  return g;
}

export function neighbors(g, i) {
  const c = i % g.n, o = [];
  if (i >= g.n) o.push(i - g.n);
  if (i < g.n * (g.n - 1)) o.push(i + g.n);
  if (c) o.push(i - 1);
  if (c < g.n - 1) o.push(i + 1);
  return o;
}
const movable = p => p && !p.ob;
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
function works(g, a, b) {
  const p = g.grid[a], q = g.grid[b];
  if (!p || !q || (p.ob && q.ob)) return false;   // a hydrangea may trade places when the other piece makes a match
  if (combo(p, q)) return true;
  swapped(g, a, b); const ok = findMatches(g).some(m => m.cells.includes(a) || m.cells.includes(b)); swapped(g, a, b);
  return ok;
}
export function legalMoves(g) {
  const o = [];
  for (let i = 0; i < g.grid.length; i++) for (const j of [i + 1, i + g.n])
    if (j < g.grid.length && neighbors(g, i).includes(j) && works(g, i, j)) o.push([i, j]);
  return o;
}

function snap(g, steps, type, extra = {}) {
  steps.push({ type, grid: [...g.grid], score: g.score, moves: g.moves, goals: { ...g.goals }, items: { ...g.items }, ...extra });
}

// Remove cells, setting off every special caught. Each piece leaves the board before its effect runs, so chains always end.
function blast(g, seeds, fx) {
  const queue = [...seeds], gone = [];
  while (queue.length) {
    const i = queue.shift(), p = g.grid[i];
    if (!p) continue;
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
function tally(g, gone, chain) {
  let pts = 0;
  for (const { p } of gone) {
    if (p.ob === 'hydra') { g.goals.hydra = Math.max(0, g.goals.hydra - 1); pts += 60; }
    else { if (p.k === 0) g.goals.flower = Math.max(0, g.goals.flower - 1); pts += p.sp ? 60 : 20; }
  }
  g.score += pts * Math.min(chain, 5);
  return pts * Math.min(chain, 5);
}

function fall(g, steps) {
  const from = {};
  for (let c = 0; c < g.n; c++) {
    let to = g.n - 1;
    for (let r = g.n - 1; r >= 0; r--) {
      const p = g.grid[r * g.n + c];
      if (p) { if (to !== r) { g.grid[to * g.n + c] = p; g.grid[r * g.n + c] = null; } to--; }
    }
    for (let r = to; r >= 0; r--) {
      const here = g.grid.filter(p => p?.ob === 'hydra').length, L = g.level;
      let p;
      if (g.status === 'play' && g.hydraMade < L.goals.hydra && here < L.hydraMax && g.rng() < L.hydraChance) { p = piece(-1, null, 'hydra'); g.hydraMade++; }
      else p = piece(color(g));
      g.grid[r * g.n + c] = p; from[p.id] = r - to - 1;    // starting row, above the board
    }
  }
  snap(g, steps, 'fall', { from });
}

function settle(g, steps, moved = [], chain = 1) {
  for (let ms; (ms = findMatches(g)).length; chain++) {
    const cells = new Set(), made = [], fx = [];
    for (const m of ms) {
      m.cells.forEach(i => { cells.add(i); neighbors(g, i).forEach(j => { if (g.grid[j]?.ob === 'hydra') cells.add(j); }); });
      const sp = m.best >= 5 ? 'star' : m.cross.length ? 'pin' : m.best === 4 ? (m.dir === 'h' ? 'v' : 'h') : null;
      if (sp) made.push({ i: moved.find(i => m.cells.includes(i)) ?? m.cross[0] ?? m.mid, p: piece(sp === 'star' ? -1 : m.k, sp) });
    }
    const gone = blast(g, cells, fx), pts = tally(g, gone, chain);
    made.forEach(({ i, p }) => { g.grid[i] = p; });
    snap(g, steps, 'clear', { gone, fx, made, pts, chain });
    fall(g, steps); moved = [];
  }
}
function boom(g, steps, seeds, fx = []) {
  const gone = blast(g, seeds, fx), pts = tally(g, gone, 1);
  snap(g, steps, 'clear', { gone, fx, made: [], pts, chain: 1 });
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

function finish(g, steps) {
  if (g.goals.flower === 0 && g.goals.hydra === 0) {
    g.status = 'won';
    let left = Math.min(g.moves, 15); g.moves = 0;
    if (left) {
      const plain = g.grid.flatMap((p, i) => movable(p) && !p.sp ? [i] : []), seeds = [], made = [];
      while (left-- && plain.length) {
        const i = plain.splice(Math.floor(g.rng() * plain.length), 1)[0];
        g.grid[i] = piece(g.grid[i].k, pick(g, ['h', 'v'])); seeds.push(i); made.push({ i, p: g.grid[i] });
      }
      snap(g, steps, 'bonus', { made }); boom(g, steps, seeds);
    }
    snap(g, steps, 'won', { stars: starsFor(g) });
  } else {
    if (g.moves <= 0) { g.status = 'lost'; snap(g, steps, 'lost'); return; }
    if (!legalMoves(g).length) shuffle(g, steps);
  }
}
export const starsFor = g => Math.max(1, g.level.stars.filter(s => g.score >= s).length);

export function trySwap(g, a, b) {
  const steps = [];
  if (g.status !== 'play' || !neighbors(g, a).includes(b) ) return steps;
  if (!works(g, a, b)) { steps.push({ type: 'nope', a, b }); return steps; }
  const p = g.grid[a], q = g.grid[b], kinds = [p.sp, q.sp];
  g.moves--; swapped(g, a, b); snap(g, steps, 'swap');     // p now sits at b, q at a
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
  finish(g, steps);
  return steps;
}

// Items cost no move. A wrong target returns no steps and spends nothing.
export function useItem(g, name, i, j) {
  const p = g.grid[i], steps = [];
  if (g.status !== 'play' || !g.items[name] || !p) return steps;
  if (name === 'prism') { if (p.k < 0) return steps; }
  else if (name === 'ripper') { if (!p.ob) return steps; }
  else if (name === 'swap') { const q = g.grid[j]; if (!q || p.k < 0 || q.k < 0 || p.k === q.k) return steps; }
  else if (name !== 'puff') return steps;
  g.items[name]--;
  if (name === 'prism') { const cells = ofColor(g, p.k); boom(g, steps, cells, [{ kind: 'star', i, cells }]); }
  if (name === 'ripper') boom(g, steps, [i]);
  if (name === 'puff') { const cells = square(g, i, 2); boom(g, steps, cells, [{ kind: 'big', i, cells }]); }
  if (name === 'swap') {
    const k = g.grid[j].k, made = ofColor(g, p.k).map(c => ({ i: c, p: g.grid[c] = piece(k, g.grid[c].sp) }));
    snap(g, steps, 'bonus', { made }); settle(g, steps);
  }
  finish(g, steps);
  return steps;
}

export function addMoves(g, n) { if (g.status === 'lost') { g.moves += n; g.status = 'play'; const s = []; if (!legalMoves(g).length) shuffle(g, s); return s; } return []; }
