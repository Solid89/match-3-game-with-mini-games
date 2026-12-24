// Draws the board, plays the steps that rules.js returns, and handles touch, sound and the cards.
import { createGame, trySwap, useItem, legalMoves, addMoves, starsFor } from './rules.js';
import { LEVEL_24 as L } from './level24.js';
import { mira } from './puppet.js';

const $ = q => document.querySelector(q), N = L.size, KEY = 'patchwork-24';
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const wait = ms => new Promise(r => setTimeout(r, calm ? ms * .5 : ms));
const store = { get() { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } }, set(o) { try { localStorage.setItem(KEY, JSON.stringify({ ...store.get(), ...o })); } catch { /* private mode: play on without saving */ } } };

const ITEMS = [['prism', 'Color Prism', 'Tap a piece to clear its color'], ['ripper', 'Seam Ripper', 'Tap a hydrangea to snip it off'], ['puff', 'Powder Puff', 'Tap the middle of a 5 by 5 puff'], ['swap', "Tailor's Swap", 'Tap the color to change']];
const names = ['p0', 'p1', 'p2', 'p3', 'p4', 'pin0', 'pin1', 'pin2', 'pin3', 'pin4', 'hydra', 'star', 'needle'], art = {};
let g, busy = false, tool = null, first = null, sel = null, hint = null, lastTouch = performance.now(), sprites = new Map(), fxs = [], dots = [], texts = [], muted = !!store.get().muted;

/* ---------- sound: soft plucks made on the spot, so there is nothing to download ---------- */
let ac;
function note(f, t = 0, d = .25, v = .12, type = 'triangle') {
  if (muted || !ac) return;
  const o = ac.createOscillator(), a = ac.createGain(), s = ac.currentTime + t;
  o.type = type; o.frequency.value = f; a.gain.setValueAtTime(0, s); a.gain.linearRampToValueAtTime(v, s + .01); a.gain.exponentialRampToValueAtTime(.001, s + d);
  o.connect(a).connect(ac.destination); o.start(s); o.stop(s + d + .02);
}
const SCALE = [392, 440, 523, 587, 659, 784, 880, 1047, 1175, 1319], sfx = {
  match: n => { note(SCALE[Math.min(n, 9)]); note(SCALE[Math.min(n + 2, 9)], .06); }, nope: () => { note(180, 0, .14, .1); note(150, .08, .16, .1); }, swap: () => note(330, 0, .08, .05),
  make: () => [523, 659, 784].forEach((f, i) => note(f, i * .05, .3)), boom: () => { note(110, 0, .35, .22, 'sine'); note(1568, .03, .3, .05); }, win: () => [523, 659, 784, 1047, 784, 1047].forEach((f, i) => note(f, i * .12, .5)), lose: () => [440, 392, 330].forEach((f, i) => note(f, i * .18, .5)), star: i => note([784, 988, 1319][i], 0, .6) };
const wake = () => { try { ac ??= new (window.AudioContext || window.webkitAudioContext)(); ac.resume(); } catch { /* no sound here */ } };

/* ---------- drawing ---------- */
const cv = $('#board canvas'), cx = cv.getContext('2d'); let S = 0, C = 0, live = true;
function size() { const w = cv.clientWidth, d = Math.min(devicePixelRatio || 1, 3); if (!w) return; S = w; C = w / N; cv.width = cv.height = Math.round(w * d); cx.setTransform(cv.width / w, 0, 0, cv.width / w, 0, 0); cx.imageSmoothingQuality = 'high'; live = true; }
new ResizeObserver(size).observe(cv);
const back = t => 1 + 2.2 * (t - 1) ** 3 + 1.2 * (t - 1) ** 2, ease = t => 1 - (1 - t) ** 3;
const drop = t => t < .72 ? (t / .72) ** 2 : 1 - .07 * Math.sin((t - .72) / .28 * Math.PI);
function tween(s, to, ms, f = ease, delay = 0) { s.tw = { from: { x: s.x, y: s.y, s: s.s, a: s.a }, to, t0: performance.now() + delay, ms: Math.max(1, calm ? ms * .4 : ms), f }; live = true; }
const xy = i => ({ x: i % N, y: Math.floor(i / N) });
function sprite(p, i) { const s = { p, ...xy(i), s: 1, a: 1 }; sprites.set(p.id, s); return s; }
function draw(now) {
  requestAnimationFrame(draw);
  if (!live && now - lastTouch < 6500 && !tool) return;
  live = false; cx.clearRect(0, 0, S, S);
  for (let i = 0; i < N * N; i++) {
    const { x, y } = xy(i), m = C * .025; cx.beginPath(); cx.roundRect(x * C + m, y * C + m, C - 2 * m, C - 2 * m, C * .1); cx.fillStyle = (x + y) % 2 ? '#e4d8c8' : '#dccdb9'; cx.fill(); cx.strokeStyle = '#b79c7a55'; cx.lineWidth = 1; cx.stroke();
  }
  if (!busy && !tool && !hint && now - lastTouch > 7000 && g?.status === 'play' && $('#over').hidden) { const m = legalMoves(g); hint = m[Math.floor(Math.random() * m.length)]; }
  for (const [id, s] of sprites) {
    if (s.tw) { const { from, to, t0, ms, f } = s.tw, t = Math.min(1, Math.max(0, (now - t0) / ms)); for (const k in to) s[k] = from[k] + (to[k] - from[k]) * f(t); live = true; if (t === 1) { s.tw = null; if (s.dead) { sprites.delete(id); continue; } } }
  }
  const order = [...sprites.values()].sort((a, b) => !!a.dead - !!b.dead);
  for (const s of order) paint(s, now);
  for (const [i, c] of [[sel, '#1f7f82'], [first, '#a62f63']]) if (i !== null) { const { x, y } = xy(i); cx.beginPath(); cx.roundRect(x * C + 2, y * C + 2, C - 4, C - 4, C * .14); cx.strokeStyle = c; cx.lineWidth = 3.5; cx.stroke(); }
  fxs = fxs.filter(f => { const t = (now - f.t0) / f.ms; if (t >= 1) return false; live = true; if (t >= 0) effect(f, t); return true; });
  dots = dots.filter(d => { const t = (now - d.t0) / d.ms; if (t >= 1) return false; live = true; cx.globalAlpha = 1 - t; cx.fillStyle = d.c; cx.beginPath(); cx.arc((d.x + d.vx * t) * C, (d.y + d.vy * t + 1.1 * t * t) * C, d.r * C * (1 - t * .5), 0, 7); cx.fill(); cx.globalAlpha = 1; return true; });
  texts = texts.filter(d => { const t = (now - d.t0) / 900; if (t >= 1) return false; live = true; cx.globalAlpha = Math.min(1, 3 - 3 * t); cx.font = `800 ${C * d.s}px Alegreya,serif`; cx.textAlign = 'center'; cx.lineJoin = 'round'; const X = Math.min(S - C * .8, Math.max(C * .8, d.x * C)), Y = Math.max(C * .5, (d.y - t * .6) * C); cx.lineWidth = C * .1; cx.strokeStyle = '#5a1638'; cx.strokeText(d.v, X, Y); cx.fillStyle = '#fff0c4'; cx.fillText(d.v, X, Y); cx.globalAlpha = 1; return true; });
}
function paint(s, now) {
  const { p } = s; let X = (s.x + .5) * C, Y = (s.y + .5) * C, k = s.s * C * .9, turn = 0;
  if (hint && hint.some(i => g.grid[i] === p)) { turn = Math.sin(now / 90) * .09; k *= 1.05; live = true; }
  if (tool && !busy) { const lit = tool === 'ripper' ? p.ob : tool === 'puff' || p.k >= 0; if (!lit) cx.globalAlpha = .35; else { turn = Math.sin(now / 140 + s.x) * .03; live = true; } }
  if (s.a < 1) cx.globalAlpha *= Math.max(0, s.a);
  cx.save(); cx.translate(X, Y); cx.rotate(turn);
  cx.fillStyle = '#4a2a1a2e'; cx.beginPath(); k = Math.max(0, k); cx.ellipse(0, k * .43, k * .36, k * .08, 0, 0, 7); cx.fill();
  const put = (n, z = 1) => art[n] && cx.drawImage(art[n], -k * z / 2, -k * z / 2, k * z, k * z);
  if (p.ob) put('hydra', 1.02); else if (p.sp === 'star') put('star', 1.08); else if (p.sp === 'pin') put('pin' + p.k);
  else { put('p' + p.k, p.sp ? .9 : 1); if (p.sp) { if (p.sp === 'v') cx.rotate(Math.PI / 2); put('needle', 1.12); } }
  cx.restore(); cx.globalAlpha = 1;
}
function effect(f, t) {
  const { x, y } = xy(f.i), X = (x + .5) * C, Y = (y + .5) * C; cx.save(); cx.globalAlpha = 1 - t * t;
  if (f.kind === 'h' || f.kind === 'v') {
    cx.translate(X, Y); if (f.kind === 'v') cx.rotate(Math.PI / 2); const d = ease(t) * S;
    const gr = cx.createLinearGradient(-d, 0, d, 0); gr.addColorStop(0, '#fff0'); gr.addColorStop(.5, '#fff3c8'); gr.addColorStop(1, '#fff0'); cx.fillStyle = gr; cx.fillRect(-d, -C * .32 * (1 - t), 2 * d, C * .64 * (1 - t));
    cx.setLineDash([C * .2, C * .12]); cx.strokeStyle = '#c23a72'; cx.lineWidth = C * .06; cx.beginPath(); cx.moveTo(-d, 0); cx.lineTo(d, 0); cx.stroke();
    if (art.needle) for (const s of [1, -1]) { cx.save(); cx.scale(s, 1); cx.drawImage(art.needle, d - C * .5, -C * .5, C, C); cx.restore(); }
  } else if (f.kind === 'star') { cx.strokeStyle = '#ffe28c'; cx.lineWidth = C * .07; cx.setLineDash([C * .16, C * .1]); for (const j of f.cells || []) { const q = xy(j), e = Math.min(1, t * 2.4); cx.beginPath(); cx.moveTo(X, Y); cx.lineTo(X + (q.x - x) * C * e, Y + (q.y - y) * C * e); cx.stroke(); } }
  else { const R = { pin: 2, big: 3.4, all: 8 }[f.kind] * C * ease(t); cx.beginPath(); cx.arc(X, Y, R, 0, 7); cx.fillStyle = '#ffe9b455'; cx.fill(); cx.lineWidth = C * .16 * (1 - t); cx.strokeStyle = '#fff6da'; cx.stroke(); }
  cx.restore();
}

/* ---------- panels ---------- */
let shown = {};
function hud(o = g) {
  const put = (q, v) => { const e = $(q); if (e.textContent !== String(v)) { e.textContent = v; if (shown[q]) { e.classList.remove('pop'); void e.offsetWidth; e.classList.add('pop'); } shown[q] = 1; } };
  put('#moves b', o.moves); $('#moves').classList.toggle('low', o.moves <= 5);
  for (const [q, v] of [['#gf', o.goals.flower], ['#gh', o.goals.hydra]]) { put(q + ' b', v || '✓'); $(q).classList.toggle('done', !v); }
  const top = L.stars[2] * 1.04; $('#track i').style.width = Math.min(100, o.score / top * 100) + '%'; $('#score b').textContent = o.score.toLocaleString('en-US');
  $('#score').setAttribute('aria-label', `Score ${o.score}`);
  document.querySelectorAll('#score img').forEach((e, i) => { e.style.left = L.stars[i] / top * 100 + '%'; const lit = o.score >= L.stars[i]; if (lit && !e.classList.contains('lit')) { sfx.star(i); } e.classList.toggle('lit', lit); });
  document.querySelectorAll('.it').forEach(b => { const n = o.items[b.dataset.k]; b.querySelector('b').textContent = n; b.disabled = !n; b.setAttribute('aria-pressed', tool === b.dataset.k); });
}
$('#items').innerHTML = ITEMS.map(([k, n]) => `<button class="it cloth" data-k="${k}" aria-label="${n}" aria-pressed="false"><span><img src="img/${k}.webp" alt=""></span><b></b></button>`).join('');
document.querySelectorAll('.it').forEach(b => b.onclick = () => { if (busy || g.status !== 'play') return; wake(); setTool(tool === b.dataset.k ? null : b.dataset.k); });
function setTool(k) { tool = k; first = sel = hint = null; lastTouch = performance.now(); live = true; const t = ITEMS.find(x => x[0] === k); $('#tip').hidden = !t; if (t) $('#tip').textContent = t[2]; hud(); }
let pup = null, faceT; const FACES = {}; for (const f of ['', '-happy', '-cheering', '-surprised', '-worried']) { FACES[f] = new Image(); FACES[f].src = `img/mira${f}.webp`; }
const calmFace = () => g?.status === 'play' && g.moves <= 5 && g.goals.flower + g.goals.hydra > 0 ? '-worried' : '';
function face(f = calmFace(), ms = 0) { if (pup) pup.set(f.slice(1) || 'idle'); else { const e = $('#mira img'), s = FACES[f].src; if (e.src !== s) e.src = s; } clearTimeout(faceT); if (ms) faceT = setTimeout(() => face(), ms); }
let sayT; function say(t, f) { if (f) face(f, 1900); const e = $('#say'); e.textContent = t; e.classList.add('on'); clearTimeout(sayT); sayT = setTimeout(() => e.classList.remove('on'), 1500); if (pup) { pup.talk(Math.min(1300, 250 + t.length * 55)); pup.kick(.5); } else if (!calm) $('#mira').animate([{ transform: 'none' }, { transform: 'translateY(-4%) rotate(-2deg) scale(1.03)' }, { transform: 'rotate(1.5deg)' }, { transform: 'none' }], { duration: 520, easing: 'ease-out' }); }
function fly(gone) {
  if (calm) return; const b = cv.getBoundingClientRect(), c = b.width / N; let n = 0;
  for (const { i, p } of gone) { const to = p.ob ? '#gh' : p.k === 0 ? '#gf' : null; if (!to || $(to).classList.contains('done') || n > 9) continue; const e = new Image(); e.className = 'fly'; e.src = `img/${p.ob ? 'hydra' : 'p0'}.webp`; const t = $(to + ' img').getBoundingClientRect(), { x, y } = xy(i), X = b.left + x * c, Y = b.top + y * c;
    Object.assign(e.style, { left: X + 'px', top: Y + 'px', width: c + 'px' }); document.body.append(e);
    e.animate([{ transform: 'none' }, { transform: `translate(${(t.left - X) * .3}px,${(t.top - Y) * .6}px) scale(1.15)`, offset: .5 }, { transform: `translate(${t.left - X + (t.width - c) / 2}px,${t.top - Y + (t.width - c) / 2}px) scale(${t.width / c})` }], { duration: 560, delay: n++ * 35, easing: 'ease-in-out', fill: 'both' }).onfinish = () => e.remove(); }
}
const CLOTH = ['#ec5f90', '#f0a52c', '#279391', '#3aa0ee', '#a648b5'];
function burst(i, p) { if (calm) return; const { x, y } = xy(i), c = p.ob ? '#9d7fd0' : CLOTH[p.k] || '#ffe28c', now = performance.now(); for (let j = 0; j < 7; j++) { const a = Math.random() * 6.3, v = .4 + Math.random() * .8; dots.push({ x: x + .5, y: y + .5, vx: Math.cos(a) * v, vy: Math.sin(a) * v - .4, r: .04 + Math.random() * .06, c: j % 3 ? c : '#fff3c8', t0: now, ms: 420 + Math.random() * 240 }); } }

/* ---------- playing the steps ---------- */
const PRAISE = ['', '', 'Lovely!', 'Gorgeous!', 'Stunning!', 'Show-stopper!', 'Haute couture!'];
let misses = 0;
async function play(steps) {
  if (!steps.length) return; busy = true; hint = sel = null; $('#tip').hidden = true;
  let best = 0;
  for (const st of steps) {
    if (st.type === 'nope') { const a = sprites.get(g.grid[st.a].id), b = sprites.get(g.grid[st.b].id), A = xy(st.a), B = xy(st.b); sfx.nope(); tween(a, B, 110); tween(b, A, 110); await wait(120); tween(a, A, 130); tween(b, B, 130); await wait(140); if (g.grid[st.a].ob || g.grid[st.b].ob) say('Make a match beside the purple ones'); else if (++misses % 3 === 0) say('Line up 3 of a kind'); continue; }
    if (st.type === 'swap') { sfx.swap(); st.grid.forEach((p, i) => { const s = sprites.get(p.id), q = xy(i); if (s && (s.x !== q.x || s.y !== q.y)) tween(s, q, 150); }); hud(st); await wait(160); }
    if (st.type === 'bonus') { if (g.status === 'won') { say('Finishing touches!', '-cheering'); hud(st); } sfx.make(); reconcile(st.grid); await wait(420); }
    if (st.type === 'clear') {
      best = Math.max(best, st.chain); const big = st.fx.length > 0; pup?.kick(big ? 1.1 : .35); sfx.match(st.chain - 1 + (st.gone.length > 4 ? 1 : 0)); if (big) { sfx.boom(); navigator.vibrate?.(25); }
      st.fx.forEach((f, j) => fxs.push({ ...f, t0: performance.now() + Math.min(j, 6) * 35, ms: f.kind === 'all' ? 700 : 430 }));
      if (st.fx.some(f => 'big all pin'.includes(f.kind)) && !calm) $('#board').animate([{ transform: 'none' }, { transform: 'translate(3px,-3px)' }, { transform: 'translate(-3px,2px)' }, { transform: 'none' }], 220);
      const far = st.fx[0] ? xy(st.fx[0].i) : null; let sx = 0, sy = 0;
      for (const { i, p } of st.gone) { const s = sprites.get(p.id), q = xy(i), d = far ? Math.hypot(q.x - far.x, q.y - far.y) * 28 : 0; sx += q.x; sy += q.y; if (s) { s.dead = true; tween(s, { s: 0, a: .2 }, 210, t => t * t, d); } setTimeout(() => burst(i, p), d); }
      fly(st.gone); texts.push({ v: '+' + st.pts, x: sx / st.gone.length + .5, y: sy / st.gone.length + .5, s: Math.min(.8, .42 + st.gone.length * .02), t0: performance.now() });
      if (st.made.length) { sfx.make(); for (const { i, p } of st.made) { const s = sprite(p, i); s.s = 0; tween(s, { s: 1 }, 320, back, 60); } }
      hud(st); await wait(big ? 380 : 250);
    }
    if (st.type === 'fall') { let far = 0; st.grid.forEach((p, i) => { const q = xy(i); let s = sprites.get(p.id); if (!s) { s = sprite(p, i); s.y = st.from[p.id] ?? q.y; } const d = q.y - s.y; if (d) { far = Math.max(far, d); tween(s, q, 170 + d * 52, drop, q.x * 8); } }); await wait(200 + far * 48); }
    if (st.type === 'shuffle') { say('Shuffling the basket', '-surprised'); reconcile(st.grid); st.grid.forEach((p, i) => tween(sprites.get(p.id), xy(i), 420)); await wait(480); }
  }
  const boom = steps.some(s => s.fx?.some(f => 'big star all'.includes(f.kind)));
  if (best > 1 && g.status !== 'won') say(PRAISE[Math.min(best, 6)], best > 3 ? '-cheering' : boom ? '-surprised' : '-happy'); else if (g.status === 'play') { if (boom) say('Oh my!', '-surprised'); else if (!$('#say').classList.contains('on')) face(); }
  sprites.clear(); g.grid.forEach((p, i) => sprite(p, i)); live = true;   // the rules are the truth: line up exactly
  hud(); save(); busy = false; lastTouch = performance.now();
  if (g.status === 'won') { await wait(500); won(); } else if (g.status === 'lost') { await wait(500); lost(); }
}
function reconcile(grid) { const ids = new Set(grid.map(p => p.id)); for (const id of sprites.keys()) if (!ids.has(id)) sprites.delete(id); grid.forEach((p, i) => { if (!sprites.has(p.id)) { const s = sprite(p, i); s.s = .3; tween(s, { s: 1 }, 320, back, (i % N) * 15); } }); }

/* ---------- touch: swipe a piece, or tap one and then its neighbor ---------- */
let down = null;
const cell = e => { const b = cv.getBoundingClientRect(), x = Math.floor((e.clientX - b.left) / b.width * N), y = Math.floor((e.clientY - b.top) / b.height * N); return x < 0 || y < 0 || x >= N || y >= N ? -1 : y * N + x; };
const near = (a, b) => Math.abs(a % N - b % N) + Math.abs(Math.floor(a / N) - Math.floor(b / N)) === 1;
cv.addEventListener('pointerdown', e => {
  wake(); lastTouch = performance.now(); hint = null; live = true; const i = cell(e); if (i >= 0) pup?.look((i % N - 1) / 4); if (busy || i < 0 || g.status !== 'play') return;
  if (tool) return useTool(i);
  if (sel !== null && near(sel, i)) { const a = sel; sel = null; down = null; play(trySwap(g, a, i)); return; }
  sel = sel === i ? null : i; down = { i, x: e.clientX, y: e.clientY }; try { cv.setPointerCapture(e.pointerId); } catch { /* fine */ }
});
cv.addEventListener('pointermove', e => {
  if (!down || busy) return; const dx = e.clientX - down.x, dy = e.clientY - down.y; if (Math.max(Math.abs(dx), Math.abs(dy)) < C * .32) return;
  const { x, y } = xy(down.i), X = x + (Math.abs(dx) > Math.abs(dy) ? Math.sign(dx) : 0), Y = y + (Math.abs(dx) > Math.abs(dy) ? 0 : Math.sign(dy)), a = down.i; down = null; sel = null; live = true;
  if (X >= 0 && Y >= 0 && X < N && Y < N) play(trySwap(g, a, Y * N + X));
});
for (const t of ['pointerup', 'pointercancel']) cv.addEventListener(t, () => { down = null; });
function useTool(i) {
  let steps;
  if (tool === 'swap') {
    if (first === null) { if (g.grid[i].k < 0) return sfx.nope(); first = i; $('#tip').textContent = 'Now tap the color you want'; return; }
    steps = useItem(g, 'swap', first, i);
  } else steps = useItem(g, tool, i);
  if (!steps.length) { sfx.nope(); return; }
  setTool(null); play(steps);
}

/* ---------- cards ---------- */
function card(html) { $('#card').innerHTML = html; $('#over').hidden = false; $('#over>*').focus({ preventScroll: true }); }
const big = (id, t) => `<button class="big cloth" id="${id}"><span>${t}</span></button>`, close = () => { $('#over').hidden = true; lastTouch = performance.now(); live = true; };
const goalRow = (a, b) => `<div class="row"><div><img src="img/p0.webp" alt="Pink flowers">${a}</div><div><img src="img/hydra.webp" alt="Hydrangeas">${b}</div></div>`;
function start() {
  card(`<h2>Level 24</h2><p>Collect these in ${L.moves} moves</p>${goalRow(L.goals.flower, L.goals.hydra)}<p>Swipe to match 3. Match beside a hydrangea to pick it.</p>${big('go', 'Play')}`);
  $('#go').onclick = () => { wake(); close(); say("Let's sew!", '-happy'); };
}
function pause() {
  if (busy) return; setTool(null);
  card(`<h2>Paused</h2><div class="how"><img src="img/needle.webp" alt=""><span><b>4 in a row:</b> a needle clears a whole line</span><img src="img/pin0.webp" alt=""><span><b>L or T shape:</b> a pincushion blasts all around it</span><img src="img/star.webp" alt=""><span><b>5 in a row:</b> a quilt star clears one color</span></div><p>Swap two of them together for more.</p>${big('go', 'Keep playing')}<button class="link" id="mute"></button><button class="link" id="again">Start over</button>`);
  const m = () => $('#mute').textContent = muted ? 'Turn sound on' : 'Turn sound off'; m(); $('#mute').onclick = () => { muted = !muted; store.set({ muted }); m(); };
  $('#go').onclick = () => { wake(); close(); }; $('#again').onclick = () => { fresh(); close(); };
}
$('#menu').onclick = () => { if ($('#over').hidden && g.status === 'play') pause(); };
function won() {
  const n = starsFor(g), best = Math.max(g.score, store.get().best || 0); store.set({ best, losses: 0, game: null }); sfx.win();
  card(`<img class="host" src="img/mira-cheering.webp" alt="Mira cheering"><h2>Beautifully done!</h2><div class="row stars">${'<img src="img/gold-star.webp" alt="">'.repeat(3)}</div><p>Score ${g.score.toLocaleString('en-US')}<br>Best ${best.toLocaleString('en-US')}</p>${big('go', 'Play again')}`);
  $('.stars').setAttribute('aria-label', `${n} of 3 stars`); [...document.querySelectorAll('.stars img')].slice(0, n).forEach((e, i) => setTimeout(() => { e.classList.add('lit'); sfx.star(i); }, 450 + i * 350));
  $('#go').onclick = () => { fresh(); close(); };
}
function lost() {
  const losses = g.counted ? store.get().losses || 1 : (store.get().losses || 0) + 1, help = losses >= 3 && !g.helped, gift = losses >= 5; g.counted = true; store.set({ losses, game: null }); sfx.lose();
  face('-worried'); card(`<img class="host" src="img/${help || gift ? 'fox' : 'mira-worried'}.webp" alt="">${help ? '<p>The fox found you something!</p>' : ''}<h2>${g.goals.flower + g.goals.hydra <= 6 ? 'So close!' : 'Out of moves'}</h2><p>Still to collect</p>${goalRow(g.goals.flower || '✓', g.goals.hydra || '✓')}${help ? big('more', '5 more moves, free') : ''}${gift ? '<p>The fox left you an extra Powder Puff for next time.</p>' : ''}${help ? '<button class="link" id="go">Try again</button>' : big('go', 'Try again')}`);
  if (help) $('#more').onclick = () => { g.helped = true; close(); const s = addMoves(g, 5); hud(); save(); play(s); };
  $('#go').onclick = () => { fresh(gift ? { puff: 1 } : {}); close(); };
}

/* ---------- saving: a level in progress comes back after the app closes ---------- */
function save() { if (g.status === 'play') { const { level, rng, ...rest } = g; store.set({ game: rest }); } }
function fresh(extra = {}) { g = createGame(L); for (const k in extra) g.items[k] += extra[k]; setTool(null); load(); save(); }
function load() { face(); sprites.clear(); fxs = []; dots = []; texts = []; g.grid.forEach((p, i) => { const s = sprite(p, i), { y } = xy(i); s.y = y - N; tween(s, { y }, 480, drop, (N - y) * 30); }); shown = {}; hud(); lastTouch = performance.now(); }
async function loading() {
  const files = [...names.map(n => `img/${n}.webp`), ...Object.values(FACES).map(i => i.src), 'img/bg.webp', 'img/fox.webp', 'img/gold-star.webp', ...ITEMS.map(i => `img/${i[0]}.webp`)], t0 = performance.now(); let n = 0;
  await Promise.all(files.map((src, j) => new Promise(done => { const i = new Image(); i.onload = i.onerror = () => { if (j < names.length && i.width) art[names[j]] = i; const p = Math.round(++n / files.length * 100); $('#bar').style.setProperty('--p', p); $('#bar').setAttribute('aria-valuenow', p); done(); }; i.src = src; })));
  try { const c = $('#mira canvas'); c.hidden = false; pup = await mira(c); $('#mira').classList.add('live'); } catch { $('#mira canvas').hidden = true; /* keep the still picture */ }
  await wait(Math.max(450, 1300 - (performance.now() - t0)));   // long enough to see, never long enough to mind
  $('#load').classList.add('gone'); setTimeout(() => $('#load').remove(), 500);
}
await loading();
const old = store.get().game;
if (old?.grid?.length === N * N && old.grid.every(p => p && Number.isInteger(p.id)) && old.status === 'play' && old.moves > 0) {
  // New pieces must never reuse a saved id, so saved ones move to negative numbers.
  g = { ...old, level: L, rng: Math.random, grid: old.grid.map((p, i) => ({ ...p, id: -1 - i })) }; load(); say('Welcome back!', '-happy');
} else { fresh(); start(); }
document.addEventListener('gesturestart', e => e.preventDefault());
requestAnimationFrame(draw);
if (location.hostname === 'localhost') window.dev = { say, trySwap, useItem, get g() { return g; }, get busy() { return busy; }, legalMoves, play, hud };
