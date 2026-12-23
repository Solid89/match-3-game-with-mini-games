// Plays the level many times: node game/test/simulate.mjs [games]. "casual" looks at 5 moves and takes the best, "careful" looks at 12. Neither uses items.
import { createGame, trySwap, legalMoves, starsFor } from '../js/rules.js'; import { LEVEL_24 } from '../js/level24.js';
const N = +process.argv[2] || 1000;
function rng(s) { return () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
for (const [who, look] of [['casual', 5], ['careful', 12]]) {
  let wins = 0; const sc = [], st = [0, 0, 0, 0], left = [];
  for (let s = 0; s < N; s++) {
    const r = rng(s * 7 + 1), g = createGame(LEVEL_24, r);
    while (g.status === 'play') {
      const m = legalMoves(g); let best = -1, mv;
      for (let j = 0; j < look; j++) { const c = m[Math.floor(r() * m.length)];
        // judge only the first clear, as a person can: they can't see what will fall in
        const f = trySwap({ ...g, grid: [...g.grid], goals: { ...g.goals }, items: { ...g.items }, rng: rng(j) }, ...c).find(x => x.type === 'clear');
        const v = f.gone.reduce((a, x) => a + (x.p.ob ? 4 * (g.goals.hydra > 0) : x.p.k === 0 ? 1 + 2 * (g.goals.flower > 0) : 1), 0) + f.made.length * 5; if (v > best) { best = v; mv = c; } }
      trySwap(g, ...mv);
      if (g.status === 'play') left[0] = g.moves;
    }
    if (g.status === 'won') { wins++; sc.push(g.score); st[starsFor(g)]++; }
  }
  sc.sort((a, b) => a - b); const q = p => sc[Math.floor(sc.length * p)];
  console.log(who, 'wins', (wins / N * 100).toFixed(0) + '%', 'winning score 10/40/75%:', q(.1), q(.4), q(.75), 'stars 1/2/3:', st.slice(1).map(x => Math.round(x / wins * 100) + '%').join(' '));
}
