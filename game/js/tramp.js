// The Trampoline, drawn on a canvas from the owner's painted garden and the painting of Mira jumping.
import { S, save } from './save.js'; import { $, calm, define, go, sfx, note, wake, card, big, close, cardOpen, screen } from './ui.js'; import { track } from './track.js'; import { results, starBar } from './games.js';
import { create, tap, step, mult, clockOn, starsOf, STARS, G, TALL, FLIP, MAT, peakOf, SECONDS } from './tramp-rules.js';
const cv = $('#tramp canvas'), cx = cv.getContext('2d'), img = {}, get = n => img[n] ??= new Promise((ok, no) => { const i = new Image(); i.onload = () => { img['_' + n] = i; ok(i); }; i.onerror = e => { delete img[n]; no(e); }; i.src = `img/${n}.webp`; });
let g = null, on = false, last = 0, U = 4, H = 200, cam = 0, words = [], dots = [], lag = 0, squash = 1, was = 0, dip = 0, tilt = 0, hold = false; const MATY = 137.6, SKY = 135, PIC = 350.4, X0 = 49.6;      // where the mat is in the painting, in hundredths of its width
function size() { const w = cv.clientWidth, h = cv.clientHeight, d = Math.min(devicePixelRatio || 1, 2.5); if (!w) return; cv.width = Math.round(w * d); cv.height = Math.round(h * d); U = cv.width / 100; H = cv.height / U; cx.imageSmoothingQuality = 'high'; } new ResizeObserver(size).observe(cv);
const top0 = () => Math.min(MATY - H * .74, PIC - SKY - H), say = (t, x, y, s = 6.5, c = '#fff0c4') => words.push({ t, x, y, s, c, at: performance.now() });
function mira(feet, turn) {                              // painted in thin bands, so her legs fold as she lands and trail as she flies
  const m = img['_mira-jump']; if (!m) return; const h = TALL * U, w = h * m.width / m.height, N = 44, sh = m.height / N, k = squash; let y = 0; const ys = []; for (let i = 0; i < N; i++) { const t = i / N, f = t > .5 ? k : 1 - (1 - k) * .25; ys.push(y); y += h / N * f; } const full = y, mid = full * .46;
  cx.save(); cx.translate(X0 * U, feet * U - full + mid); cx.rotate(turn); cx.scale(1 + (1 - k) * .16, 1);
  for (let i = 0; i < N; i++) { const t = (i + .5) / N, off = lag * U * (t > .5 ? (t - .5) ** 2 * 22 : -((.5 - t) ** 2) * 6), b = (i + 1 < N ? ys[i + 1] : full) - ys[i]; cx.drawImage(m, 0, i * sh, m.width, Math.min(sh + 1.5, m.height - i * sh), -w / 2 + off, ys[i] - mid, w, b + 1.5 * h / m.height); }
  cx.restore();
}
const PICS = ['p0', 'p1', 'p2', 'p3', 'p4', 'gold-star'];
function draw(t) {
  const sky = img['_tramp-sky']; if (!sky) return; const feet = MATY - g.h, body = feet - TALL * .55, want = Math.max(-SKY, Math.min(top0(), body - H * .42)); cam += (want - cam) * .16; cx.setTransform(1, 0, 0, 1, 0, 0); cx.clearRect(0, 0, cv.width, cv.height); cx.translate(0, -cam * U);
  const s = sky.width / 100, y0 = Math.max(0, (cam + SKY) * s), hh = Math.min(sky.height - y0, H * s + 2); cx.drawImage(sky, 0, y0, sky.width, hh, 0, y0 / s * U - SKY * U, 100 * U, hh / s * U);
  const far = Math.min(1, g.h / 120); cx.save(); cx.beginPath(); cx.ellipse(X0 * U, MATY * U, 33 * U, 7 * U, 0, 0, 7); cx.clip(); if (dip > .02) { const r = cx.createRadialGradient(X0 * U, MATY * U, 0, X0 * U, MATY * U, 26 * U); r.addColorStop(0, `rgba(8,24,34,${.62 * dip})`); r.addColorStop(.55, `rgba(8,24,34,${.3 * dip})`); r.addColorStop(1, 'rgba(8,24,34,0)'); cx.save(); cx.translate(0, MATY * U * .74); cx.scale(1, .26); cx.fillStyle = r; cx.fillRect(0, (MATY - 40) * U, 100 * U, 80 * U); cx.restore(); }
  cx.fillStyle = `rgba(6,18,28,${.42 * (1 - far * .7)})`; cx.beginPath(); cx.ellipse(X0 * U, (MATY + dip * 2) * U, (13 - far * 5) * U, (2.9 - far) * U, 0, 0, 7); cx.fill(); cx.restore();
  if (g.phase === 'air') { const left = g.T - g.air; if (left < .62) { const k = left / .62, hot = left < .1; cx.lineWidth = (hot ? 1.5 : .9) * U; cx.strokeStyle = hot ? '#fff3c4' : `rgba(255,211,92,${1 - k * .7})`; cx.beginPath(); cx.ellipse(X0 * U, MATY * U, (14 + 18 * k) * U, (3 + 3.9 * k) * U, 0, 0, 7); cx.stroke(); } }
  for (const q of g.items) { const im = img['_' + (q.gold ? 'gold-star' : 'p' + q.k)], z = (q.gold ? 11 : 9) * U, bob = Math.sin(t / 420 + q.i) * .8, x = X0 + q.side * (q.gold ? 21 : 19); if (im) cx.drawImage(im, x * U - z / 2, (MATY - q.h + bob) * U - z / 2, z, z); }
  dots = dots.filter(d => { const k = (t - d.at) / d.ms; if (k >= 1) return false; cx.globalAlpha = 1 - k; cx.fillStyle = d.c; cx.beginPath(); cx.arc((d.x + d.vx * k) * U, (d.y + d.vy * k + 12 * k * k) * U, d.r * U, 0, 7); cx.fill(); cx.globalAlpha = 1; return true; });
  mira(feet + dip * 3, g.phase === 'oops' ? tilt : g.spin * Math.PI * 2 * g.dir + tilt);
  cx.textAlign = 'center'; cx.lineJoin = 'round'; words = words.filter(w => { const k = (t - w.at) / 1000; if (k >= 1) return false; cx.globalAlpha = Math.min(1, 3 - 3 * k); cx.font = `800 ${w.s * U}px Alegreya,serif`; const y = (Math.max(cam + 44, w.y) - k * 7) * U; cx.lineWidth = 1.3 * U; cx.strokeStyle = '#5a1638'; cx.strokeText(w.t, w.x * U, y); cx.fillStyle = w.c; cx.fillText(w.t, w.x * U, y); cx.globalAlpha = 1; return true; });
}
const puff = (x, y, c, n = 8) => { if (!calm) for (let i = 0; i < n; i++) { const a = Math.random() * 6.3, v = 5 + Math.random() * 9; dots.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 4, r: .4 + Math.random() * .7, c, at: performance.now(), ms: 420 + Math.random() * 250 }); } };
const FLIPS = ['', 'Flip!', 'Double!', 'Triple!'];
function happen(e) {
  const y = MATY - g.h - TALL;
  if (e.e === 'spin') note(330, 0, .16, .05); if (e.e === 'flip') { sfx.match(1 + e.n * 2); words = words.filter(w => w.c !== '#ffe28c'); say(FLIPS[Math.min(3, e.n)], 50, y, 6 + e.n, '#ffe28c'); } if (e.e === 'get') { sfx.star(e.q.gold ? 1 : 0); puff(X0 + e.q.side * 20, MATY - e.q.h, '#fff3c8'); }
  if (e.e === 'land') note(150 + g.p * 90, 0, .22, .16, 'sine');
  if (e.e === 'bounce') { if (e.how === 'perfect') { sfx.make(); puff(X0, MATY, '#ffe28c', 12); say('Perfect!', 50, MATY - 20); } else if (e.how === 'good') say('Good', 50, MATY - 20, 5.6); if (e.flips || e.pts > 250) say('+' + e.pts.toLocaleString('en-US'), 50, MATY - 30, 5.4, '#fff'); navigator.vibrate?.(e.how === 'perfect' ? 18 : 8); }
  if (e.e === 'oops') { sfx.nope(); say('Whoops!', 50, MATY - 46, 7.5); tilt = g.dir * 1.15; } if (e.e === 'up') note(260 + g.p * 260, 0, .3, .09, 'sine');
  if (e.e === 'learn') { sfx.home(); if (e.n === 1) tell('Now tap while I\'m up high, and I\'ll flip!'); else { S.seen.tramp = 1; save(); tell(g.free ? 'You\'ve got it! Bounce as long as you like.' : `That's it! Your ${SECONDS} seconds start now.`); setTimeout(() => screen === 'tramp' && g?.learn === 2 && tell(''), 2600); } }
  if (e.e === 'done') setTimeout(end, 700);
}
const tell = t => { $('#trampsay').hidden = !t; $('#trampsay').textContent = t; };
function hud() {
  $('#trampscore').textContent = g.score.toLocaleString('en-US'); const m = mult(g); $('#trampx').textContent = `x${m}`; $('#trampx').classList.toggle('on', m > 1); const s = starsOf(g.score); if (!g.free && s !== was) { if (s > was && s) sfx.star(s - 1); was = s; $('#trampstars').innerHTML = starBar(s); } if (!g.free) { const k = Math.ceil(g.t); if ($('#tramptime').textContent !== String(k)) { $('#tramptime').textContent = k; if (k <= 10 && k) sfx.tick(); } $('#tramptime').classList.toggle('low', k <= 10); }
}
function frame(t) {
  if (!on) return; requestAnimationFrame(frame); let dt = Math.min(.05, (t - last) / 1000); last = t; if (cardOpen() || document.hidden || hold) return draw(t);
  while (dt > 0) { const d = Math.min(dt, 1 / 60); dt -= d; for (const e of step(g, d)) happen(e); }
  const v = g.phase === 'air' ? G * (g.T / 2 - g.air) : 0; lag += ((g.spin ? g.dir * -1.3 : 0) + (calm ? 0 : Math.sin(t / 260) * .35) - lag) * .15; const need = g.phase === 'mat' ? 1 - .3 * Math.sin(Math.min(1, g.air / MAT) * Math.PI) : g.phase === 'oops' ? .74 : v > 60 ? 1.05 : v < -70 && g.h < 24 ? 1.04 : 1; squash += (need - squash) * .4; const wantDip = g.phase === 'mat' ? Math.sin(Math.min(1, g.air / MAT) * Math.PI) : g.phase === 'oops' ? .6 : 0; dip += (wantDip - dip) * .45; if (g.phase !== 'oops') tilt += ((g.spin ? 0 : Math.sin(t / 700) * .05) - tilt) * .2;
  hud(); draw(t);
}
function start(free) {
  const known = !!S.seen.tramp; g = create({ free, learn: known ? 2 : 0 }); cam = top0(); words = []; dots = []; was = -1; squash = 1; dip = tilt = lag = 0; hold = false; $('#tramp').classList.toggle('free', free); $('#tramptime').textContent = SECONDS; tell(known ? '' : 'Tap just as my feet touch the mat!'); hud(); if (!on) { on = true; last = performance.now(); requestAnimationFrame(frame); }
}
function count(o = {}) { track({ flip: g.stats.flips, ...o }, { triple: g.stats.most }); }
function end() {
  if (!g || screen !== 'tramp') return; count({ tramp: 1 }); const s = g.stats, free = g.free, stars = starsOf(g.score);
  const facts = `<p class="small">${s.flips} flip${s.flips === 1 ? '' : 's'}, ${s.perfect} perfect bounce${s.perfect === 1 ? '' : 's'}</p>`; if (free) { g.done = true; sfx.win(); card(`<h2>That was fun!</h2><p>${s.flips} flip${s.flips === 1 ? '' : 's'}, ${s.perfect} perfect</p>${big('go', 'Bounce again')}<button class="link" id="x">All games</button>`); $('#go').onclick = () => { wake(); close(); start(true); }; $('#x').onclick = () => go('games'); return; }
  results('tramp', { title: stars === 3 ? 'Sky high!' : stars ? 'What a jump!' : 'Good bouncing!', score: g.score, stars, need: STARS, facts, again: () => { close(); start(false); } });
}
function menu() {
  const b = S.arcade.tramp?.best; hold = true; card(`<img class="host" src="img/mira-jump.webp" alt=""><h2>Trampoline</h2><div class="how"><img src="img/gold-star.webp" alt=""><span><b>Tap as her feet touch</b> the mat to bounce higher</span><img src="img/star.webp" alt=""><span><b>Tap in the air</b> to flip. Land on your feet!</span></div>${b ? `<p>Best ${b.toLocaleString('en-US')}</p>` : ''}${big('go', 'Jump in')}<div class="links"><button class="link" id="slow">Just bounce, no clock</button><button class="link" id="x">Not now</button></div>`);
  $('#go').onclick = () => { wake(); close(); start(false); }; $('#slow').onclick = () => { wake(); close(); start(true); }; $('#x').onclick = () => go('games');
}
function pause() {
  if (cardOpen() || !g || g.done) return; card(`<h2>Paused</h2><p>Tap as her feet touch the mat to go higher. Tap in the air to flip.</p>${big('go', 'Keep bouncing')}<div class="links"><button class="link" id="fin">${g.free ? 'Finish' : 'Start over'}</button><button class="link" id="x">Leave</button></div>`); $('#go').onclick = () => { wake(); close(); }; $('#fin').onclick = () => { const f = g.free; close(); f ? end() : start(false); }; $('#x').onclick = () => { count(); go('games'); };
}
$('#tramp .back').onclick = pause;
const press = side => { if (!on || cardOpen() || hold || !g) return; wake(); const r = tap(g, side); if (r === 'press') puff(X0, MATY, '#fff3c8', 4); };
cv.addEventListener('pointerdown', e => { e.preventDefault(); const b = cv.getBoundingClientRect(); press(e.clientX < b.left + b.width / 2 ? -1 : 1); });
document.addEventListener('keydown', e => { if (screen !== 'tramp' || cardOpen() || e.repeat) return; if (e.key === ' ' || e.key === 'ArrowLeft' || e.key === 'ArrowRight') { e.preventDefault(); press(e.key === 'ArrowLeft' ? -1 : 1); } });
document.addEventListener('visibilitychange', () => { if (document.hidden && screen === 'tramp' && !hold) pause(); });
define('tramp', async () => { size(); g = create({ learn: 2 }); g.phase = 'mat'; g.items = []; hold = true; tell(''); hud(); try { await Promise.all(['tramp-sky', 'mira-jump', ...PICS].map(get)); } catch { if (screen === 'tramp') { go('games'); } return; } if (screen !== 'tramp') return; cam = top0(); on = true; last = performance.now(); requestAnimationFrame(frame); menu(); }, () => { on = false; });
export const dev = { get g() { return g; }, press, start, end };
