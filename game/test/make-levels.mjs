// Makes levels 21 to 1000 (30 is written by hand), and keeps one only when a pretend player finishes it: node game/test/make-levels.mjs [from] [to]. Writes game/js/levels-more.js. Uses every processor core.
// MISSING=1 fills gaps, REPEATS=1 remakes neighbors with the same shape, ONLY=5,6 remakes those levels, SPARE=1 works out only what the third star asks for.
import { Worker, isMainThread, workerData, parentPort } from 'node:worker_threads'; import { writeFileSync } from 'node:fs'; import { cpus } from 'node:os';
import { SHAPES } from './shapes.mjs'; import { rng, playOut, spareOf, PACE } from './bot.mjs'; import { NEW_AT } from '../js/areas.js';
const INTRO = Object.entries(NEW_AT).map(([n, k]) => [+n, k]);
const MAIN = ['color', 'hydra', 'chest', 'lamb', 'hedge', 'cow', 'web', 'patch', 'key', 'fox', 'order', 'yarn', 'tick', 'flit', 'fire'], TWIST = ['belt', 'creep', 'up', 'flip', 'tied', 'side', 'wind'], known = (k, n) => (INTRO.find(x => x[1] === k)?.[0] ?? 0) < n && !(k === 'fire' && n < 40);
const mix = (r, a) => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
// What an area is known for: four things to do and one or two twists, never the same as the area before
export function character(area) { const n = area * 10 + 1, pickFor = q => { const r = rng(q * 7919 + 13); return [mix(r, MAIN.filter(k => known(k, q * 10 + 1))), mix(r, TWIST.filter(k => known(k, q * 10 + 1)))]; }, [m, t] = pickFor(area), [pm, pt] = pickFor(area - 1), late = a => (x, y) => a.slice(0, 3).includes(x) - a.slice(0, 3).includes(y); return { main: m.sort(late(pm)).slice(0, 5), twist: t.sort((x, y) => (pt[0] === x) - (pt[0] === y)).slice(0, 2), n }; }
export function plan(n) {                               // the kind of level, before anything is placed
  const area = Math.floor((n - 1) / 10), slot = (n - 1) % 10, r = rng(n * 104729 + 7), c = character(area), neu = NEW_AT[n] || null, near = Math.floor(area * 10) + 1, theme = NEW_AT[near];
  if (n % 20 === 0) return { boss: true, queen: n % 100 === 0, twist: n > 400 && r() < .35 ? 'up' : null };
  if (neu) return { main: TWIST.includes(neu) ? 'color' : neu, twist: TWIST.includes(neu) ? neu : null, first: true };
  let main = c.main[(slot + area) % c.main.length], side = null, twist = null; if (slot === 5) main = r() < .5 && known('fire', n) ? 'fire' : n < 60 ? 'color' : 'basket';
  if (theme && (slot === 1 || slot === 3 || slot === 7)) { if (TWIST.includes(theme)) twist = theme; else main = theme; }
  if (slot > 1 && slot !== 5 && r() < .45 + Math.min(.3, n / 2000)) side = mix(r, [...c.main, 'color', 'hydra'].filter(k => k !== main && k !== 'fire'))[0];
  if (!twist && slot !== 5 && c.twist.length && r() < .36 + Math.min(.36, n / 1500)) twist = c.twist[Math.floor(r() * c.twist.length)];
  return { main, side, twist, hard: slot === 4 || slot === 8, timed: (slot === 3 || (slot === 6 && r() < .4)) && main !== 'tick' && side !== 'tick' && twist !== 'wind', easy: slot === 0 || slot === 5 };
}
const shapeOf = (n, v) => { const r = rng(Math.floor(n / 22) * 31337 + 5), order = mix(r, SHAPES.slice(0, 44)); return order[(n + v * 7) % 22 + (Math.floor(n / 22) % 2 ? 22 : 0)] || SHAPES[0]; };
export function build(n, v = 0, scale = 1) {
  const p = v > 8 && !plan(n).boss ? { ...plan(n), main: 'color', side: v > 11 ? null : 'hydra', twist: null, first: false } : plan(n), r = rng(n * 6151 + v * 977 + 3), R = m => Math.floor(r() * m), grow = Math.min(1.35, 1 + n / 2600), num = (lo, hi) => Math.max(1, Math.round((lo + r() * (hi - lo)) * scale)), many = (lo, hi) => Math.max(3, Math.round(num(lo, hi) * grow));
  const gentle = p.first || p.main === 'lamb' || p.side === 'lamb'; let shape = p.first ? SHAPES.find(q => q.name === (n % 3 ? 'square' : 'cut corners')) : shapeOf(n, v), size = p.first ? 7 : shape.sizes[R(shape.sizes.length)];
  if (p.boss) { shape = SHAPES.find(q => q.name === ['square', 'cut corners', 'round', 'ring', 'posts'][(n / 20 + v) % 5]); size = [7, 8][(n / 20) % 2]; if (!shape.sizes.includes(size)) size = shape.sizes[0]; }
  const N = size, m = Array.from({ length: N * N }, (_, i) => shape.at(N, i % N, Math.floor(i / N)) ? '.' : '#'), L = { shape: shape.name, size, goals: {}, colors: p.easy || p.first || v > 2 ? 4 : 5 }, floor = Array(N * N).fill(0);
  const X = i => i % N, Y = i => Math.floor(i / N), flip = i => Y(i) * N + N - 1 - X(i), free = i => m[i] === '.', cells = () => m.flatMap((c, i) => c === '.' ? [i] : []);
  const put = (ch, count, ok = () => true) => { let left = count; for (const i of mix(r, cells().filter(ok))) { if (!left) break; if (!free(i)) continue; m[i] = ch; left--; const j = flip(i); if (left && j !== i && free(j) && ok(j)) { m[j] = ch; left--; } } return count - left; };
  const block = (ch, count) => { let done = 0; const fits = i => X(i) < N - 1 && Y(i) < N - 1 && Y(i) > 0 && [0, 1, N, N + 1].every(d => free(i + d)); for (const i of mix(r, cells())) { if (done >= count) break; if (!fits(i)) continue; [1, N, N + 1].forEach(d => { m[i + d] = '-'; }); m[i] = ch; done++; const j = flip(i) - 1; if (done < count && fits(j)) { [1, N, N + 1].forEach(d => { m[j + d] = '-'; }); m[j] = ch; done++; } } return done; };
  const whole = () => { for (let x = 0; x < N; x++) { let seen = false, gap = false; for (let y = 0; y < N; y++) { const on = m[y * N + x] !== '#'; if (on && gap) return false; if (seen && !on) gap = true; if (on) seen = true; } } return true; };
  const colors = (k, lo, hi) => { mix(r, [0, 1, 2, 3, 4].slice(0, L.colors)).slice(0, k).forEach(c => { L.goals['c' + c] = many(lo, hi); }); };
  const F = {
    color: () => colors(p.first ? 2 : 1 + R(3), 14, 24),
    hydra: () => { L.goals.hydra = many(9, 15); L.hydraStart = 4 + R(4); L.hydraMax = 6 + R(3); },
    chest: () => { const tier = n < 150 ? '112' : n < 500 ? '1223' : '2233'; let c = 0; for (let j = 0, want = 1 + R(2); j < want; j++) c += put(tier[R(tier.length)], 2); L.goals.chest = c; },
    lamb: () => { if (!whole()) return F.hydra(); const tops = i => Y(i) === 0 || m[i - N] === '#', c = put('L', 1 + R(3), tops); L.goals.lamb = c; L.lambMax = c; },
    hedge: () => { const c = block('G', 1 + R(2)); if (c) L.goals.hedge = c; else F.hydra(); }, cow: () => { const c = block('C', 1 + R(3)); if (c) L.goals.cow = c; else F.hydra(); },
    web: () => { L.goals.web = put('W', num(8, 15)); },
    patch: () => { const all = cells().concat(m.flatMap((c, i) => !'.#DE'.includes(c) ? [i] : [])), part = p.first ? .45 : [.45, .7, 1][R(3)], two = n > 90 ? r() * .4 : 0; mix(r, all).slice(0, Math.round(all.length * part * Math.max(.5, scale))).forEach(i => { floor[i] = r() < two ? 2 : 1; const j = flip(i); if (m[j] !== '#') floor[j] ||= 1; }); L.floor = true; L.goals.patch = 0; },
    fox: () => { const ok = i => X(i) < N - 1 && Y(i) < N - 1 && [0, 1, N, N + 1].every(d => m[i + d] !== '#' && !'DE'.includes(m[i + d])), at = []; for (const i of mix(r, m.map((_, i) => i).filter(ok))) { if (at.length >= (p.first ? 2 : 2 + R(3))) break; if (at.some(j => Math.abs(X(i) - X(j)) < 2 && Math.abs(Y(i) - Y(j)) < 2)) continue; at.push(i); } m.forEach((c, i) => { if (c !== '#' && !'DE'.includes(c) && r() < .4) floor[i] = 1; }); at.forEach(i => [0, 1, N, N + 1].forEach(d => { floor[i + d] = 1; })); L.floor = true; L.foxes = at; L.goals.fox = at.length; },
    key: () => { const side = R(3), deep = 2 + (N > 7 ? R(2) : 0), inside = i => side === 0 ? Y(i) >= N - deep : side === 1 ? X(i) >= N - deep : X(i) < deep, two = n > 140 && r() < .4, second = i => side === 0 ? X(i) >= N / 2 : Y(i) >= N / 2, behind = Array(N * N).fill('.'); let c = 0; m.forEach((q, i) => { if (q === '.' && inside(i)) { m[i] = two && second(i) ? 'E' : 'D'; if (r() < .22 && c < 5) { behind[i] = n > 300 && r() < .4 ? '2' : '1'; c++; } } }); if (!c) { const i = m.findIndex(q => q === 'D'); if (i < 0) return F.color(); behind[i] = '1'; c = 1; } if (two && !m.includes('E')) return F.color(); L.goals.key = put('K', two ? 2 : 1); L.goals.chest = (L.goals.chest || 0) + c; L.behind = Array.from({ length: N }, (_, y) => behind.slice(y * N, y * N + N).join('')); },
    order: () => { L.goals.mkn = num(3, 6); if (n > 140 && r() < .7) L.goals.mkp = num(1, 3); if (n > 200 && r() < .35) { delete L.goals.mkn; L.goals.mks = 1; } L.colors = 4; },
    yarn: () => { put('Y', 3); L.goals.yarn = many(8, 14); }, tick: () => { L.tick = p.first ? 14 : Math.max(9, 13 - Math.floor(n / 250)); put('T', 2); L.goals.tick = num(4, 7); L.colors = 4; if (v > 3) L.tick += 3; }, flit: () => { put('M', 4); L.goals.flit = many(8, 13); },
    basket: () => { L.colors = 4; const k = R(3); if (k === 0) colors(3, 20, 30); else if (k === 1) { L.goals.hydra = many(12, 18); L.hydraStart = 7; L.hydraMax = 9; colors(1, 18, 26); } else { L.goals.mkn = num(2, 4); L.goals.mkp = num(1, 3); colors(1, 20, 30); } },
    fire: () => { L.colors = 4; put('N', 2); put('V', 2); put('P', 2); if (r() < .5) { L.goals.mkn = num(2, 4); colors(1, 26, 38); } else colors(2, 26, 40); },
    belt: () => { const rings = []; for (let k = 0; k < N / 2 - 1; k++) for (const [w, h] of [[N - 2 * k, N - 2 * k], [N - 2 * k, 3], [3, N - 2 * k], [5, 3], [3, 5]]) { if (w < 3 || h < 3) continue; const x0 = Math.floor((N - w) / 2), y0 = k + Math.floor((N - 2 * k - h) / 2), o = []; for (let x = 0; x < w; x++) o.push(y0 * N + x0 + x); for (let y = 1; y < h; y++) o.push((y0 + y) * N + x0 + w - 1); for (let x = w - 2; x >= 0; x--) o.push((y0 + h - 1) * N + x0 + x); for (let y = h - 2; y > 0; y--) o.push((y0 + y) * N + x0); if (o.every(i => '.TRXNVP'.includes(m[i]))) rings.push(o); } if (!rings.length) return false; const b = rings[R(rings.length)]; L.belts = [r() < .5 ? b : [...b].reverse()]; return true; },
    creep: () => { if (L.goals.web) { L.creep = 1; return true; } put('W', 4 + R(4)); L.creep = 1; L.goals.web = num(9, 16); return true; }, up: () => { L.dir = 2; return true; }, side: () => { L.dir = r() < .5 ? 1 : 3; return true; },
    flip: () => { put('R', num(6, 10)); L.flips = .1; return true; }, tied: () => { put('X', num(6, 12)); L.ties = .08; return true; }, wind: () => { L.wind = 3 + R(3); return true; } };
  if (n === 1000) { L.shape = 'square'; L.size = 7; Object.assign(L, { boss: [2, 2, 3, 3, 3, 3, 10], queen: true, webs: 2 }); put('N', 2); put('P', 2); put('V', 2); }
  else if (p.boss) { const c = 4 + R(3); L.boss = Array.from({ length: c }, (_, i) => 2 + R(2) + (i === c - 1 ? 1 : 0)); if (p.queen) { L.boss[c - 1] = 7; L.queen = true; } if (n > 60) L.webs = 1 + R(3); if (n > 100 && r() < .4) put('NVP'[R(3)], 2); if (p.twist) F[p.twist](); }
  else {
    if ((p.main === 'lamb' || p.side === 'lamb') && !whole()) { const at = SHAPES[[0, 3, 5, 12, 13, 14][R(6)]]; if (at.sizes.includes(N)) m.forEach((_, i) => { m[i] = at.at(N, X(i), Y(i)) ? '.' : '#'; }); if (whole()) L.shape = at.name; }
    F[p.main](); const small = cells().length < 30; if (p.side && !small && !(p.side === 'fox' && L.goals.patch !== undefined) && !(p.side === 'patch' && L.foxes) && Object.keys(L.goals).length < 3) { const room = Object.keys(L.goals).length; if (p.side === 'color') colors(1, 12, 20); else if (!(p.side === 'key' && (L.goals.chest || L.goals.cow || L.goals.hedge)) && !(room > 1 && ['key', 'order'].includes(p.side))) F[p.side](); }
    if (p.twist && !(L.goals.lamb && ['up', 'side', 'wind'].includes(p.twist)) && F[p.twist]()) L.twist = p.twist;
    if (!Object.keys(L.goals).length) colors(2, 14, 24);
    if (Object.keys(L.goals).length > 3) for (const k of Object.keys(L.goals)) if (/^c\d$/.test(k) && Object.keys(L.goals).length > 3) delete L.goals[k];
    if (p.timed) L.timed = 1; if (p.hard) L.hard = 1;
  }
  if (L.goals.patch !== undefined) { m.forEach((c, i) => { if ('#DE'.includes(c)) floor[i] = 0; }); L.goals.patch = floor.reduce((a, b) => a + b, 0); if (!L.goals.patch) delete L.goals.patch; }
  if (L.floor) L.floor = Array.from({ length: N }, (_, y) => floor.slice(y * N, y * N + N).map(q => q || '.').join('')); else delete L.floor;
  L.map = Array.from({ length: N }, (_, y) => m.slice(y * N, y * N + N).join('')); return L;
}
const up = (a, b) => a - b, q = (a, k) => a[Math.min(a.length - 1, Math.floor(a.length * k))];
export function finishLevel(n, avoid = [], N = 70) {
  const p = plan(n), want = p.first ? .92 : p.boss ? .74 : p.hard ? .54 : p.easy ? .86 : .77; let why = '', scale = 1;
  for (let v = 0; v < 14; v++) {
    if (v === 9) scale = 1; const L = build(n, v, scale); if (avoid.includes(L.shape)) continue; const T = { ...L, n }, runs = (lv, count, cap) => Array.from({ length: count }, (_, s) => playOut(lv, s * 7 + n, 5, cap)), o = {};
    try {
      if (L.boss) { const turns = Math.floor(90 / PACE); let lo = 20, hi = 900; for (let k = 0; k < 6; k++) { const u = (lo + hi) / 2, t = { ...T, time: 90, quiet: 1, moths: L.boss.map(w => Math.round(w * u / 10) * 10) }, w = runs(t, N / 2, turns + 1).filter(x => x.won).length; w / (N / 2) > want ? lo = u : hi = u; } o.time = 90; o.unit = Math.round((lo + hi) / 2); T.moths = L.boss.map(w => Math.max(40, Math.round(w * o.unit / 10) * 10)); }
      else {
        const ticking = L.goals.tick, first = runs({ ...T, moves: 999, time: L.timed ? 9999 : 0, quiet: 1 }, 14, 70), bad = first.filter(x => !x.won).length, mid = first.map(x => x.swaps).sort(up)[7]; if (bad > (ticking ? 5 : 1) || mid > 40 || mid < (p.first ? 4 : 7)) { scale *= mid < 7 && !bad ? 1.4 : ticking && mid < 14 ? 1 : .8; why += ` v${v}:${bad}/${mid}`; continue; }
        const need = runs({ ...T, moves: 999, time: L.timed ? 9999 : 0, quiet: 1 }, N, 90).map(x => x.won ? x.swaps : ticking ? 90 : 91).sort(up), m = q(need, want); if (m > 48 || (L.timed && m * PACE > 122)) { scale *= .82; why += ` v${v}:m${m}`; continue; } if (L.timed) o.time = Math.ceil(m * PACE / 5) * 5; else o.moves = Math.max(9, m);
      }
      const F = { ...T, ...o }, res = runs(F, N), won = res.filter(x => x.won); if (won.length < N * .3) { why += ` v${v}:won${won.length}`; continue; }
      o.spare = spareOf(F, n); return [n, { ...L, ...o }, Math.round(won.length / N * 100), v, why];
    } catch (e) { why += ` v${v}:${e.message}`; }
  }
  return [n, null, 0, 14, why];
}
if (isMainThread && process.argv[1]?.endsWith('make-levels.mjs')) {
  const [from = 21, to = 1000, step = 1] = process.argv.slice(2).map(Number), todo = []; const have = process.env.MISSING ? (await import('../js/levels-more.js')).MORE : {}; for (let n = from; n <= to; n += step) n !== 30 && !have[n] && todo.push(n);
  const redo = process.env.ONLY?.split(',').map(Number), again = process.env.REPEATS || redo ? (await import('../js/levels-more.js')).MORE : null; if (redo) { todo.length = 0; todo.push(...redo); } else if (again) { todo.length = 0; for (let n = 22; n <= 1000; n++) if (n !== 30 && n !== 31 && again[n].shape === again[n - 1]?.shape) todo.push(NEW_AT[n] || again[n].boss ? n - 1 : n); }      // same shape twice in a row: make one of them again
  const near = n => again ? [again[n - 1]?.shape, again[n + 1]?.shape] : []; const total = todo.length, out = {}, t0 = Date.now(); let done = 0; if (from > 21 || to < 1000 || step > 1 || process.env.MISSING || again || process.env.SPARE) { try { Object.assign(out, (await import('../js/levels-more.js')).MORE); } catch { /* none yet */ } }
  await Promise.all(Array.from({ length: cpus().length }, () => new Promise(end => { const w = new Worker(new URL(import.meta.url), { workerData: 1 }), next = () => todo.length ? w.postMessage([todo[0], near(todo.shift()), process.env.SPARE]) : w.terminate().then(end); w.on('message', ([n, L, win, v, why]) => { if (L) out[n] = L; done++; if (!L || process.env.SAY) console.log(n, L ? `${L.shape} ${L.size} ${JSON.stringify(L.goals)} ${L.twist || ''} ${L.moves || L.time + 's'} win ${win}% try ${v}` : 'FAILED', why.slice(0, 200)); if (done % 100 === 0) console.log(done, 'of', total, Math.round((Date.now() - t0) / 1000) + 's'); next(); }); w.on('error', e => { console.error(e); end(); }); next(); })));
  if (!process.env.DRY) writeFileSync(new URL('../js/levels-more.js', import.meta.url), '// Levels 21 to 1000, written by game/test/make-levels.mjs. Do not edit by hand.\nexport const MORE = {\n' + Object.keys(out).map(n => `${n}: ${JSON.stringify(out[n])}`).join(',\n') + '\n};\n'); console.log('finished', Math.round((Date.now() - t0) / 1000) + 's');
} else if (workerData) parentPort.on('message', async ([n, avoid, spare]) => { if (!spare) return parentPort.postMessage(finishLevel(n, avoid)); const { LEVELS } = await import('../js/levels.js'), { MORE } = await import('../js/levels-more.js'), { stars, ...L } = MORE[n]; parentPort.postMessage([n, { ...L, spare: spareOf(LEVELS[n], n) }, 0, 0, '']); });
