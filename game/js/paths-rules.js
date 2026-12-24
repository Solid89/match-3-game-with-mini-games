// Garden Paths: slide each block to the gate of its own color. No drawing here.
// Puzzle: {w, h, walls: [[x, y]], blocks: [{x, y, w, h, k, key}], gates: [{side: 't'|'b'|'l'|'r', at, len, k, lock}]}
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
// Every place block i can slide to, turning corners on the way
export function reach(p, blocks, i) {
  const b = blocks[i], o = occupied(p, blocks, i), seen = new Set([b.y * p.w + b.x]), list = [[b.x, b.y]];
  for (const [x, y] of list) for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const X = x + dx, Y = y + dy, k = Y * p.w + X; if (!seen.has(k) && fits(p, o, b, X, Y)) { seen.add(k); list.push([X, Y]); } }
  return list;
}
export function gateFor(p, blocks, b, x, y) {
  const open = !blocks.some(q => q.key && !q.out);
  return p.gates.find(g => g.k === b.k && (!g.lock || open) && (g.side === 't' ? y === 0 : g.side === 'b' ? y + b.h === p.h : g.side === 'l' ? x === 0 : x + b.w === p.w)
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
