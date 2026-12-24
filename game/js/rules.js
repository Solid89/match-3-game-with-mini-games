// Match-3 rules. No drawing here: every action returns steps, each with a snapshot of the board.
// A piece is {id, k: color 0-4 or -1, sp: null|'h'|'v'|'pin'|'star', ob: null or an obstacle} and is never changed in place.
// Obstacles: hydra (picked by a match beside it), lamb (walks home at the bottom), chest (hp 1-3), web (over a piece),
// hedge (2 by 2, four cells share a gid; may hide a cow or a gift), hole (not part of the board), gate (a wall; one key opens each group),
// key (a match beside it picks it up), yarn (rolls away along its row and column), flit (a moth that flutters to a new place after every move).
// Pieces may also carry: t (a clock that must be cleared in time), alt (its other color, shown after the next move), tied (cannot be swapped).
// Under the pieces: g.floor (quilt squares to sew, 1 or 2 layers) and g.foxes (hiding under 2 by 2 squares of them).
// g.dir is the way things fall: 0 down, 1 left, 2 up, 3 right.
export const COLORS = 5;
let nextId = 1;
const piece = (k, sp = null, ob = null, more) => ({ id: nextId++, k, sp, ob, ...more });
const pick = (g, a) => a[Math.floor(g.rng() * a.length)];
const color = g => Math.floor(g.rng() * (g.level.colors || COLORS));
const solid = p => p?.ob === 'hole' || p?.ob === 'hedge' || p?.ob === 'gate';          // never falls
const BESIDE = ['hydra', 'key', 'yarn', 'flit'];
const tough = p => p && (BESIDE.includes(p.ob) || p.ob === 'web' || p.ob === 'chest' || p.ob === 'hedge');   // cleared by a match beside it
const movable = p => p && !p.ob;
// Line c, step r along the way things fall, as a place on the board
export const cellAt = (n, dir, c, r) => dir === 1 ? c * n + n - 1 - r : dir === 2 ? (n - 1 - r) * n + c : dir === 3 ? c * n + r : r * n + c;
export const copy = (g, more) => ({ ...g, grid: [...g.grid], goals: { ...g.goals }, made: { ...g.made }, items: { ...g.items }, floor: g.floor && [...g.floor], foxes: g.foxes?.map(f => ({ ...f })), moths: g.moths.map(m => ({ ...m })), ...more });

const SPECIAL = { N: 'h', V: 'v', P: 'pin' }, other = (g, k) => (k + 1 + Math.floor(g.rng() * ((g.level.colors || COLORS) - 1))) % (g.level.colors || COLORS);
export function createGame(level, rng = Math.random) {
  const n = level.size || 7, map = (level.map || Array(n).fill('.'.repeat(n))).join('');
  const g = { level, rng, n, grid: [], moves: level.moves || 0, score: 0, items: { ...level.items }, goals: { ...level.goals }, made: { hydra: 0, lamb: 0, flit: 0, yarn: 0 }, prizes: 0, status: 'play', dir: level.dir || 0, turn: 0, opened: 0,
    moths: (level.moths || []).map((hp, i, a) => ({ id: i, hp, max: hp, queen: !!level.queen && i === a.length - 1 })) };
  for (let t = 0; t < 500; t++) {
    g.made = { hydra: 0, lamb: 0, flit: 0, yarn: 0 }; g.grid = Array(n * n).fill(null);
    [...map].forEach((ch, i) => {
      const one = { H: 'hydra', L: 'lamb', K: 'key', Y: 'yarn', M: 'flit' }[ch];
      if (one) { g.grid[i] = piece(-1, null, one); if (one in g.made) g.made[one]++; }
      else if ('DE'.includes(ch)) g.grid[i] = piece(-1, null, 'gate', { set: ch === 'D' ? 0 : 1 });
      else if (ch === '#') g.grid[i] = piece(-1, null, 'hole');
      else if ('123'.includes(ch)) g.grid[i] = piece(-1, null, 'chest', { hp: +ch, max: +ch });
      else if ('ACG'.includes(ch)) [0, 1, n, n + 1].forEach((d, part) => { g.grid[i + d] = piece(-1, null, 'hedge', { gid: i, part, hp: 4, inside: { C: 'cow', G: 'gift' }[ch] || null }); });
    });
    if (level.hydraStart) { const spots = g.grid.flatMap((p, i) => !p && i >= n * 2 ? [i] : []); for (let j = 0; j < level.hydraStart; j++) { const i = spots.splice(Math.floor(g.rng() * spots.length), 1)[0]; g.grid[i] = piece(-1, null, 'hydra'); g.made.hydra++; } }
    [...map].forEach((ch, i) => { if (g.grid[i]) return; let k; do k = color(g); while (run(g, i, k)); g.grid[i] = ch === 'W' ? piece(-1, null, 'web', { under: k }) : piece(k, SPECIAL[ch] || null, null, ch === 'T' ? { t: level.tick || 9 } : ch === 'R' ? { alt: other(g, k) } : ch === 'X' ? { tied: 1 } : null); });
    if (legalMoves(g).length) break;
  }
  if (!legalMoves(g).length) shuffle(g, []);
  if (level.floor) g.floor = [...level.floor.join('')].map(ch => +ch || 0);
  if (level.foxes) g.foxes = level.foxes.map(i => ({ i, found: false }));
  return g;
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
const trades = p => p && !p.tied && (!p.ob || p.ob === 'key' || p.ob === 'yarn' || p.ob === 'hydra' || p.ob === 'lamb');   // may trade places when the other piece makes a match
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
  steps.push({ type, dir: g.dir, floor: g.floor && [...g.floor], grid: [...g.grid], score: g.score, moves: g.moves, goals: { ...g.goals }, items: { ...g.items }, ...extra });
}

// Remove cells, setting off every special caught. Each piece leaves the board before its effect runs, so chains always end.
// Tough things take one hit per blast, however many cells of them are caught.
function blast(g, seeds, fx) {
  const queue = [...seeds], gone = [], hurt = new Set();
  while (queue.length) {
    const i = queue.shift(), p = g.grid[i];
    if (!p || p.ob === 'hole' || p.ob === 'lamb' || p.ob === 'gate') continue;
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
    if (p.ob === 'yarn') { hit = [...row(g, i), ...col(g, i)]; fx.push({ kind: 'yarn', i, cells: hit }); queue.push(...hit); }
    if (p.ob === 'key') { const set = g.opened++, gate = g.grid.flatMap((q, j) => q?.ob === 'gate' && q.set === set ? [j] : []); fx.push({ kind: 'open', i, cells: gate }); gate.forEach(j => { gone.push({ i: j, p: g.grid[j], quiet: true }); const ch = (g.level.behind || []).join('')[j]; g.grid[j] = '123'.includes(ch || '-') ? piece(-1, null, 'chest', { hp: +ch, max: +ch }) : ch === 'H' ? piece(-1, null, 'hydra') : null; }); }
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
const ORDER = { h: 'mkn', v: 'mkn', pin: 'mkp', star: 'mks' };
export const goalOf = p => p.ob ? (p.ob === 'hedge' && p.inside === 'cow' ? 'cow' : p.ob) : 'c' + p.k;
function count(g, key) { if (g.goals[key]) g.goals[key]--; }
// Everything cleared sews the square under it. A fox comes out when all four of its squares are done.
function sew(g, gone, fx) {
  const done = []; for (const i of new Set(gone.map(x => x.i))) if (g.floor[i]) { g.floor[i]--; count(g, 'patch'); g.score += 20; done.push(i); } if (done.length) fx.push({ kind: 'sewn', i: done[0], cells: done });
  for (const f of g.foxes || []) if (!f.found && [0, 1, g.n, g.n + 1].every(d => !g.floor[f.i + d])) { f.found = true; count(g, 'fox'); g.score += 300; fx.push({ kind: 'fox', i: f.i }); }
}
function tally(g, gone, chain, fx = []) {
  let pts = 0;
  if (g.floor) sew(g, gone, fx);
  for (const { p, quiet } of gone) { if (quiet) continue; const key = goalOf(p); count(g, key); if (p.t) count(g, 'tick'); if (p.tied) count(g, 'tied'); if (p.alt !== undefined) count(g, 'flip'); pts += p.ob ? 60 : p.sp ? 60 : 20; }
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
  const from = {}, top = {}, L = g.level, want = { hydra: L.goals.hydra || 0, lamb: L.goals.lamb || 0, flit: L.goals.flit || 0, yarn: L.goals.yarn || 0 }, here = { hydra: 0, lamb: 0, flit: 0, yarn: 0, t: 0 }, at = (c, r) => cellAt(g.n, g.dir, c, r);
  g.grid.forEach(p => { if (p && p.ob in here) here[p.ob]++; if (p?.t) here.t++; });
  for (let c = 0; c < g.n; c++) {
    for (let end = g.n - 1; end >= 0; end--) {                    // each stretch between solid cells falls on its own
      if (solid(g.grid[at(c, end)])) continue;
      let a = end; while (a > 0 && !solid(g.grid[at(c, a - 1)])) a--;
      let to = end;
      for (let r = end; r >= a; r--) { const p = g.grid[at(c, r)]; if (p) { if (to !== r) { g.grid[at(c, to)] = p; g.grid[at(c, r)] = null; } to--; } }
      const open = Array.from({ length: a }, (_, r) => g.grid[at(c, r)]).every(p => p?.ob === 'hole');
      for (let r = to; r >= a; r--) {
        let p = null;
        if (g.status === 'play') for (const [ob, max, chance] of [['lamb', L.lambMax || 1, here.lamb ? .06 : .5], ['hydra', L.hydraMax ?? 6, L.hydraChance ?? .1], ['flit', 4, .12], ['yarn', 3, .1]])
          if (!p && (ob !== 'lamb' || open) && g.made[ob] < want[ob] && here[ob] < max && g.rng() < chance) { p = piece(-1, null, ob); g.made[ob]++; here[ob]++; }
        if (!p) { const k = color(g); let more = null; if (g.status === 'play') { if (L.goals.tick && here.t < 2 && here.t < g.goals.tick && g.rng() < .1) { more = { t: (L.tick || 9) + 1 }; here.t++; } else if (L.flips && g.rng() < L.flips) more = { alt: other(g, k) }; else if (L.ties && g.rng() < L.ties) more = { tied: 1 }; } p = piece(k, null, null, more); }
        g.grid[at(c, r)] = p; from[p.id] = r - (to - a + 1); top[p.id] = a;    // starting step, before its stretch
      }
      end = a;
    }
  }
  snap(g, steps, 'fall', { from, top });
  const home = [];
  for (let c = 0; c < g.n; c++) for (let r = g.n - 1; r >= 0; r--) { const i = at(c, r), p = g.grid[i]; if (p?.ob === 'hole') continue; if (p?.ob === 'lamb') { home.push({ i, p }); g.grid[i] = null; count(g, 'lamb'); g.score += 200; } break; }
  if (home.length) { snap(g, steps, 'home', { gone: home }); fall(g, steps); }
}

function settle(g, steps, moved = [], chain = 1) {
  const fresh = [];
  for (let ms; (ms = findMatches(g)).length; chain++) {
    const cells = new Set(), made = [], fx = [];
    for (const m of ms) {
      m.cells.forEach(i => { cells.add(i); neighbors(g, i).forEach(j => { if (tough(g.grid[j])) cells.add(j); }); });
      const sp = m.best >= 5 ? 'star' : m.cross.length ? 'pin' : m.best === 4 ? (m.dir === 'h' ? 'v' : 'h') : null;
      if (sp) made.push({ i: moved.find(i => m.cells.includes(i)) ?? m.cross[0] ?? m.mid, p: piece(sp === 'star' ? -1 : m.k, sp) });
    }
    const gone = blast(g, cells, fx), { pts, hits } = tally(g, gone, chain, fx);
    made.forEach(({ i, p }) => { g.grid[i] = p; fresh.push(p.id); count(g, ORDER[p.sp]); });
    snap(g, steps, 'clear', { gone, fx, made, pts, chain, hits }); if (g.level.peek) return;     // the pretend player only looks at the first clear
    fall(g, steps); moved = [];
  }
  // A new special that comes to rest beside another special sets the two of them off together
  for (const id of fresh) { const i = g.grid.findIndex(p => p?.id === id); if (i < 0) continue; const j = neighbors(g, i).find(j => movable(g.grid[j]) && g.grid[j].sp); if (j === undefined) continue; snap(g, steps, 'spark', { a: j, b: i }); return pair(g, steps, j, i); }
}
function boom(g, steps, seeds, fx = []) {
  const gone = blast(g, seeds, fx), { pts, hits } = tally(g, gone, 1, fx);
  snap(g, steps, 'clear', { gone, fx, made: [], pts, chain: 1, hits });
  if (g.level.peek) return; fall(g, steps); settle(g, steps, [], 2);
}

function shuffle(g, steps) {
  const spots = g.grid.flatMap((p, i) => movable(p) ? [i] : []);
  for (let t = 0; !legalMoves(g).length || findMatches(g).length; t++) {
    const ps = spots.map(i => g.grid[i]);
    for (let i = ps.length - 1; i > 0; i--) { const j = Math.floor(g.rng() * (i + 1)); [ps[i], ps[j]] = [ps[j], ps[i]]; }
    // After many failed tries the mix of colors itself is the problem, so recolor plain pieces.
    spots.forEach((s, i) => { g.grid[s] = t > 60 && !ps[i].sp && !ps[i].t ? piece(color(g)) : ps[i]; });
    if (t > 200) {  // pieces may be too scattered for any match: a quilt star can always be swapped
      const s = spots.find(i => !g.grid[i].sp && neighbors(g, i).some(j => trades(g.grid[j]) && !g.grid[j].ob));
      if (s === undefined) break;
      if (!findMatches(g).length) g.grid[s] = piece(-1, 'star');
    }
  }
  snap(g, steps, 'shuffle');
}

// What the board does by itself after each move
function after(g, steps) {
  const L = g.level, brushed = steps.some(s => s.gone?.some(x => x.p.ob === 'web')), plain = p => movable(p) && !p.sp && !p.t && !p.tied; g.turn++;
  const show = (type, more) => { snap(g, steps, type, more); if (findMatches(g).length) settle(g, steps); };
  if (g.grid.some(p => p?.ob === 'flit')) { const seen = new Set(); g.grid.forEach((p, i) => { if (p?.ob !== 'flit' || seen.has(p.id)) return; seen.add(p.id); const to = neighbors(g, i).filter(j => plain(g.grid[j])); if (to.length) swapped(g, i, pick(g, to)); }); show('drift'); }
  if (g.grid.some(p => p?.alt !== undefined)) { g.grid = g.grid.map(p => p?.alt !== undefined && !p.sp ? { ...p, k: p.alt, alt: p.k } : p); show('turn'); }
  if (L.belts) { for (const b of L.belts) { const was = b.map(i => g.grid[i]); b.forEach((i, j) => { g.grid[b[(j + 1) % b.length]] = was[j]; }); } show('belt'); }
  if (L.creep && !brushed) { const webs = g.grid.filter(p => p?.ob === 'web').length, spots = webs && webs < g.grid.filter(p => p && !solid(p)).length * .4 ? g.grid.flatMap((p, i) => plain(p) && neighbors(g, i).some(j => g.grid[j]?.ob === 'web') ? [i] : []) : []; if (spots.length) { const i = pick(g, spots); g.grid[i] = piece(-1, null, 'web', { under: g.grid[i].k }); snap(g, steps, 'web'); } }
  if (L.wind && g.turn % L.wind === 0) { g.dir = (g.dir + 1) % 4; snap(g, steps, 'wind'); }
  if (!isDone(g) && g.grid.some(p => p?.t)) { let rang = -1; g.grid = g.grid.map((p, i) => { if (!p?.t) return p; if (p.t === 1) rang = i; return { ...p, t: p.t - 1 || 1 }; }); snap(g, steps, 'tick'); if (rang >= 0) { g.status = 'lost'; g.rang = true; snap(g, steps, 'rang', { i: rang }); } }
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
    g.status = 'won'; g.spared = g.level.time ? g.timeLeft ?? g.level.time : g.moves;
    if (!g.level.quiet) party(g, steps); g.moves = 0;
    snap(g, steps, 'won', { stars: starsFor(g) });
  } else {
    if (g.status === 'lost') { snap(g, steps, 'lost'); return; }
    if (!g.level.time && g.moves <= 0) { g.status = 'lost'; snap(g, steps, 'lost'); return; }
    if (!legalMoves(g).length) shuffle(g, steps);
  }
}
// Three stars: win, use no items, and finish with moves (or seconds) to spare. Extra moves from the fox give up the third.
export const starsOf = g => [g.status === 'won', !g.used, !g.extra && g.spared >= (g.level.spare || 0)], starsFor = g => starsOf(g).filter(Boolean).length;

export function trySwap(g, a, b) {
  const steps = [];
  if (g.status !== 'play' || !neighbors(g, a).includes(b) || solid(g.grid[a]) || solid(g.grid[b])) return steps;
  if (!works(g, a, b)) { steps.push({ type: 'nope', a, b }); return steps; }
  if (!g.level.time) g.moves--;
  exchange(g, steps, a, b); if (g.level.peek) return steps; if (!isDone(g)) after(g, steps); finish(g, steps);
  return steps;
}
function exchange(g, steps, a, b) {
  const p = g.grid[a], q = g.grid[b];
  swapped(g, a, b); snap(g, steps, 'swap');     // p now sits at b, q at a
  combo(p, q) ? pair(g, steps, a, b) : settle(g, steps, [b, a]);
}
// Two specials side by side, or a quilt star and any piece: the one at b leads
function pair(g, steps, a, b) {
    const p = g.grid[b], q = g.grid[a], kinds = [p.sp, q.sp], fx = []; let seeds;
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

// Items cost no move. A wrong target returns no steps and spends nothing.
export function useItem(g, name, i, j) {
  const p = g.grid[i], steps = [];
  if (g.status !== 'play' || !g.items[name] || !p || p.ob === 'hole') return steps;
  if (name === 'prism') { if (p.k < 0) return steps; }
  else if (name === 'ripper') { if (!tough(p)) return steps; }
  else if (name === 'swap') { const q = g.grid[j]; if (!q || p.k < 0 || q.k < 0 || p.k === q.k) return steps; }
  else if (name !== 'puff') return steps;
  g.items[name]--; g.used = (g.used || 0) + 1;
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

export function addMoves(g, n) { if (g.status === 'lost') { g.moves += n; g.extra = true; g.status = 'play'; g.rang = false; g.grid = g.grid.map(p => p?.t && p.t < 6 ? { ...p, t: 6 } : p); const s = []; if (!legalMoves(g).length) shuffle(g, s); return s; } return []; }
export function giveUp(g) { if (g.status === 'play') g.status = 'lost'; }        // the clock ran out, or a moth reached the clothes
// The Moth Queen throws webs over plain pieces. Never so many that the board gets stuck.
export function throwWebs(g, n) {
  const steps = []; if (g.status !== 'play') return steps;
  const spots = g.grid.flatMap((p, i) => movable(p) && !p.sp ? [i] : []); if (g.grid.filter(p => p.ob === 'web').length > 7) return steps;
  while (n-- && spots.length) { const i = spots.splice(Math.floor(g.rng() * spots.length), 1)[0], p = g.grid[i]; g.grid[i] = { ...p, k: -1, ob: 'web', under: p.k }; }
  snap(g, steps, 'web'); if (!legalMoves(g).length) shuffle(g, steps); return steps;
}
