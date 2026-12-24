// The Trampoline: one finger. Tap as her feet touch the mat to go higher, tap in the air to flip. Only rules here; heights are in hundredths of the screen's width.
export const G = 332, FLIP = .5, TALL = 58, SECONDS = 60, STARS = [6000, 25000, 55000], MAT = .2;
export const lowT = 1, topT = 1.9, airOf = p => lowT + (topT - lowT) * p, peakOf = p => G * airOf(p) ** 2 / 8, flipPts = n => n * 100;
const HIGH = [74, 92, 110, 128, 146, 164, 182, 200];      // where things float: how high her hands must reach
export const create = ({ free = false, learn = 0, gentle = free } = {}, rng = Math.random) => { const g = { free, gentle, learn, rng, t: SECONDS, phase: 'air', p: .15, T: airOf(.15), air: 0, h: 0, spin: 0, dir: 1, line: [], flips: 0, press: null, streak: 0, score: 0, jump: 0, stats: { flips: 0, high: 0, perfect: 0, most: 0, streak: 0 }, taught: 0, done: false, items: [] }; fill(g, true); return g; };
function fill(g, all) { HIGH.forEach((h, i) => { if (g.items.some(q => q.i === i)) return; if (all || g.rng() < .55) g.items.push({ i, h, side: i % 2 ? 1 : -1, gold: i % 3 === 2, k: Math.floor(g.rng() * 5) }); }); }
export const mult = g => 1 + Math.min(4, Math.floor(g.streak / 2)), clockOn = g => !g.free && g.learn > 1;
// side: -1 for the left half of the screen (a back flip), 1 for the right (a front flip)
export function tap(g, side = 1) {
  if (g.done || g.phase === 'oops') return null; const left = g.phase === 'mat' ? -g.air : g.T - g.air;
  if (left <= (g.gentle ? .34 : .24)) { if (g.press === null) { g.press = left; return 'press'; } return null; }
  if (g.learn === 0 || g.line.length + (g.spin ? 1 : 0) > 2) return null; g.line.push(side); return 'flip';
}
export function step(g, dt) {                           // returns what happened, for sounds and words
  const out = []; if (g.done) return out; if (clockOn(g)) g.t = Math.max(0, g.t - dt); g.air += dt;
  if (g.phase === 'oops') { if (g.air >= .7) launch(g, 0, out); return out; }
  if (g.phase === 'mat') { if (g.air >= MAT) bounce(g, out); return out; }
  g.h = Math.max(0, G * g.air * (g.T - g.air) / 2);
  if (!g.spin && g.line.length) { g.dir = g.line.shift(); g.spin = 1e-6; out.push({ e: 'spin' }); }
  if (g.spin) { g.spin += dt / FLIP; if (g.spin >= 1) { g.spin = 0; g.flips++; const pts = flipPts(g.flips) * mult(g); g.jump += pts; out.push({ e: 'flip', n: g.flips, pts }); } }
  const reach = g.h + TALL - 4; for (const q of g.items) if (reach >= q.h && !q.got) { q.got = true; const pts = (q.gold ? 100 : 25) * mult(g); g.jump += pts; out.push({ e: 'get', q, pts }); } g.items = g.items.filter(q => !q.got);
  g.stats.high = Math.max(g.stats.high, g.h); if (g.air >= g.T) land(g, out); return out;
}
function land(g, out) {
  g.h = 0; g.air = 0; const flat = g.spin > 0 && (g.spin > .82 || g.spin < .1); if (g.spin && !flat) { g.phase = 'oops'; g.streak = 0; g.jump = Math.floor(g.jump / 2); bank(g); g.spin = 0; g.line = []; g.flips = 0; g.press = null; out.push({ e: 'oops' }); return end(g, out); }
  if (g.spin > .82) { g.flips++; g.jump += flipPts(g.flips) * mult(g); } g.spin = 0; g.line = []; g.phase = 'mat'; out.push({ e: 'land' });
}
const bank = g => { g.score += g.jump; g.jump = 0; };
function bounce(g, out) {
  const w = g.gentle ? 1.7 : 1, q = g.press, how = q === null ? 'none' : q <= .09 * w && q >= -.15 * w ? 'perfect' : 'good'; g.streak = how === 'none' ? 0 : g.streak + 1; if (how === 'perfect') g.stats.perfect++;
  g.stats.streak = Math.max(g.stats.streak, g.streak); g.stats.flips += g.flips; g.stats.most = Math.max(g.stats.most, g.flips); g.jump += { none: 0, good: 20, perfect: 50 }[how] * mult(g); const pts = g.jump, flips = g.flips; bank(g); g.flips = 0; g.press = null;
  if (g.learn === 0 && how !== 'none' && ++g.taught >= 3) { g.learn = 1; out.push({ e: 'learn', n: 1 }); } else if (g.learn === 1 && flips) { g.learn = 2; out.push({ e: 'learn', n: 2 }); }
  out.push({ e: 'bounce', how, pts, flips }); if (!end(g, out)) launch(g, { none: -.1, good: .08, perfect: .18 }[how], out);
}
function launch(g, d, out) { g.p = g.phase === 'oops' ? Math.max(0, g.p - .4) : Math.min(1, Math.max(0, g.p + d)); g.T = airOf(g.p); g.phase = 'air'; g.air = 0; g.h = 0; fill(g); out.push({ e: 'up' }); }
function end(g, out) { if (clockOn(g) && g.t <= 0) { g.done = true; out.push({ e: 'done' }); return true; } return false; }
export const starsOf = score => STARS.filter(s => score >= s).length;
