// Garden Paths: slide each block to the gate of its own color. No drawing here.
// Puzzle: {w, h, walls: [[x, y]], blocks: [{x, y, w, h, k, key}], gates: [{side: 't'|'b'|'l'|'r', at, len, k, lock}]}
// A block with only: 'x' or 'y' moves just side to side, or just up and down.
// A block that carries a key opens the locked gate when it leaves.
export function occupied(p, blocks, skip) {
  const o = new Uint8Array(p.w * p.h); for (const [x, y] of p.walls) o[y * p.w + x] = 1;
  blocks.forEach((b, i) => { if (i !== skip && !b.out) for (let y = 0; y < b.h; y++) for (let x = 0; x < b.w; x++) o[(b.y + y) * p.w + b.x + x] = 1; });
  return o;
}
export function fits(p, o, b, x, y) {
  if (x < 0 || y < 0 || x + b.w > p.w || y + b.h > p.h) return false;
  for (let j = 0; j < b.h; j++) for (let i = 0; i < b.w; i++) if (o[(y + j) * p.w + x + i]) return false;
  return true;
}
const STEPS = { x: [[1, 0], [-1, 0]], y: [[0, 1], [0, -1]] }, stepsOf = b => STEPS[b.only] || [[1, 0], [-1, 0], [0, 1], [0, -1]];
// Every place block i can slide to, turning corners on the way
export function reach(p, blocks, i) {
  const b = blocks[i], o = occupied(p, blocks, i), seen = new Set([b.y * p.w + b.x]), list = [[b.x, b.y]];
  for (const [x, y] of list) for (const [dx, dy] of stepsOf(b)) { const X = x + dx, Y = y + dy, k = Y * p.w + X; if (!seen.has(k) && fits(p, o, b, X, Y)) { seen.add(k); list.push([X, Y]); } }
  return list;
}
// Glides a held block toward the finger, any way at all. It slides along what is in the way and lines itself up with a gap it is pushed at.
const SLACK = .1;
export function glide(p, o, b, [x, y], [gx, gy]) {
  const free = (X, Y) => { for (let j = Math.floor(Y + SLACK); j < Y + b.h - SLACK; j++) for (let i = Math.floor(X + SLACK); i < X + b.w - SLACK; i++) if (o[j * p.w + i]) return false; return true; };
  const cap = (v, m) => Math.max(-m, Math.min(m, v)); gx = Math.max(0, Math.min(p.w - b.w, gx)); gy = Math.max(0, Math.min(p.h - b.h, gy)); if (b.only === 'x') gy = y; if (b.only === 'y') gx = x;
  for (let n = 0; n < 400; n++) {
    const dx = gx - x, dy = gy - y, d = Math.hypot(dx, dy); if (d < .001) break; const k = Math.min(1, .08 / d), X = x + dx * k, Y = y + dy * k;
    if (free(X, Y)) { x = X; y = Y; continue; }
    const mx = cap(dx, .08), my = cap(dy, .08), goX = Math.abs(dx) > .001 && free(x + mx, y), goY = Math.abs(dy) > .001 && free(x, y + my);
    const rx = Math.round(x), ry = Math.round(y), wide = Math.abs(dx) >= Math.abs(dy);
    const inX = () => { if (Math.abs(dx) > .15 && Math.abs(ry - y) > .001 && free(x + mx, ry)) { y += cap(ry - y, .08); return true; } }, inY = () => { if (Math.abs(dy) > .15 && Math.abs(rx - x) > .001 && free(rx, y + my)) { x += cap(rx - x, .08); return true; } };   // a gap just beside it: ease into line
    if (wide ? goX : goY) { wide ? x += mx : y += my; continue; } if (wide ? inX() : inY()) continue;
    if (wide ? goY : goX) { wide ? y += my : x += mx; continue; } if (wide ? inY() : inX()) continue;
    break;
  }
  return [x, y];
}
// The shortest way from one place to another, cell by cell, for a finger that is quicker than the block
export function route(p, o, b, [x, y], [gx, gy]) {
  const id = (a, c) => c * p.w + a, from = { [id(x, y)]: null }, list = [[x, y]];
  for (const at of list) { if (at[0] === gx && at[1] === gy) { const way = []; for (let q = at; q; q = from[id(...q)]) way.unshift(q); return way; } for (const [dx, dy] of stepsOf(b)) { const q = [at[0] + dx, at[1] + dy]; if (fits(p, o, b, ...q) && !(id(...q) in from)) { from[id(...q)] = at; list.push(q); } } }
  return null;
}
export function gateFor(p, blocks, b, x, y) {
  const open = !blocks.some(q => q.key && !q.out);
  return p.gates.find(g => g.k === b.k && !(b.only === 'x' && 'tb'.includes(g.side)) && !(b.only === 'y' && 'lr'.includes(g.side)) && (!g.lock || open) && (g.side === 't' ? y === 0 : g.side === 'b' ? y + b.h === p.h : g.side === 'l' ? x === 0 : x + b.w === p.w)
    && ('tb'.includes(g.side) ? x >= g.at && x + b.w <= g.at + g.len : y >= g.at && y + b.h <= g.at + g.len));
}
// A short way to solve it, or null. A block that can leave always should, so those slides are taken first.
export function solve(p, cap = 60000) {
  const leave = bs => { const path = []; for (let again = true; again;) { again = false; for (let i = 0; i < bs.length; i++) if (!bs[i].out) { const at = reach(p, bs, i).find(([x, y]) => gateFor(p, bs, bs[i], x, y)); if (at) { bs = bs.map((b, j) => j === i ? { ...b, x: at[0], y: at[1], out: true } : b); path.push([i, ...at]); again = true; } } } return [bs, path]; };
  const key = bs => bs.map(b => b.out ? 'x' : b.x + b.y * p.w).join(), [b0, p0] = leave(p.blocks.map(b => ({ ...b }))), seen = new Set([key(b0)]); let layer = [[b0, p0]];
  while (layer.length) {
    const next = [];
    for (const [bs, path] of layer) {
      if (bs.every(b => b.out)) return path;
      for (let i = 0; i < bs.length; i++) if (!bs[i].out) for (const [x, y] of reach(p, bs, i).slice(1)) {
        const [n, more] = leave(bs.map((b, j) => j === i ? { ...b, x, y } : b)), k = key(n); if (seen.has(k)) continue; seen.add(k); if (seen.size > cap) return null; next.push([n, [...path, [i, x, y], ...more]]);
      }
    }
    next.sort((a, b) => a[1].length - b[1].length); layer = next;
  }
  return null;
}
