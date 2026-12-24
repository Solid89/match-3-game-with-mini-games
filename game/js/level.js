// A level being played: draws the board, plays the steps that rules.js returns, and handles touch, the clock and the moths.
import { createGame, trySwap, useItem, legalMoves, addMoves, starsFor, starsOf, giveUp, throwWebs, goalOf, isDone, copy } from './rules.js';
import { LEVELS, nameOfLevel } from './levels.js';
import { LESSONS, practice, due, act, ITEM_AT } from './lessons.js';
import { areaOf, LOOK } from './areas.js';
import { S, save, nextLevel } from './save.js';
import { $, $$, calm, wait, sfx, wake, big, card, close, cardOpen, screen, define, go, setMuted } from './ui.js';
import { face as mira } from './wear.js';
import { won as reward } from './rewards.js'; import { track } from './track.js'; import { festWon } from './festival.js'; import { results } from './games.js';

let N = 7; const ITEMS = [['prism', 'Color Prism', 'Tap a piece to clear its color'], ['ripper', 'Seam Ripper', 'Tap an obstacle to snip it away'], ['puff', 'Powder Puff', 'Tap the middle of a 5 by 5 puff'], ['swap', "Tailor's Swap", 'Tap the color to change']];
export const PICS = { light: 'town/lantern', c0: 'p0', c1: 'p1', c2: 'p2', c3: 'p3', c4: 'p4', hydra: 'hydra', lamb: 'lamb', cow: 'cow', hedge: 'hedge', web: 'web', moth: 'moth-small', patch: 'patch', fox: 'fox', key: 'key', yarn: 'yarn', flit: 'moth-small', tick: 'clock-goal', tied: 'tie', flip: 'swap', mkn: 'needle', mkp: 'pin0', mks: 'star' };
const LABEL = { light: 'lanterns to light', c0: 'pink flowers', c1: 'amber buttons', c2: 'teal spools', c3: 'blue drops', c4: 'purple bows', hydra: 'hydrangeas', lamb: 'lambs', cow: 'cows', hedge: 'hedges', web: 'webs', chest: 'chests', moth: 'moths', patch: 'quilt squares', fox: 'foxes', key: 'keys', yarn: 'balls of yarn', flit: 'fluttering moths', tick: 'clocks', tied: 'stitched pieces', flip: 'turning pieces', mkn: 'needles to make', mkp: 'pincushions to make', mks: 'quilt stars to make' };
const names = ['p0', 'p1', 'p2', 'p3', 'p4', 'pin0', 'pin1', 'pin2', 'pin3', 'pin4', 'hydra', 'star', 'needle', 'lamb', 'cow', 'chest1', 'chest2', 'chest3', 'hedge', 'web', 'town/lantern', 'patch', 'patch2', 'cloth0', 'cloth1', 'lock', 'yarn', 'tie', 'clock', 'key', 'moth-small', 'fox'], art = {};
export const FILES = [...names, 'queen', 'balloon', 'form', 'gold-star', 'clock-goal', ...ITEMS.map(i => i[0])].map(n => `img/${n}.webp`);
export const gotImage = (src, i) => { const n = src.slice(4, -5); if (names.includes(n)) art[n] = i; if (n === 'town/lantern') art.unlit = dim(i); };
function dim(i) { const c = document.createElement('canvas'), x = c.getContext('2d'); c.width = c.height = Math.max(i.naturalWidth, i.naturalHeight); x.drawImage(i, (c.width - i.naturalWidth) / 2, (c.height - i.naturalHeight) / 2); x.globalCompositeOperation = 'source-atop'; x.fillStyle = '#33204a66'; x.fillRect(0, 0, c.width, c.height); return c; }   // a lantern before it is lit
let L = LEVELS[1], g, busy = false, tool = null, first = null, sel = null, hint = null, lastTouch = performance.now(), sprites = new Map(), fxs = [], dots = [], texts = [], pup = null, alive = 0, drill = null, spot = null;
const chestPic = () => 'chest' + ((L.map || []).join('').match(/[123]/)?.[0] || 1), pic = k => k === 'chest' ? L.fest ? PICS.light : chestPic() : PICS[k], label = k => LABEL[k === 'chest' && L.fest ? 'light' : k];
const now = () => performance.now(), pace = () => L.arcade ? .6 : party ? Math.max(.38, .8 - party++ * .012) : 1, beat = ms => wait(ms * pace());

/* ---------- drawing ---------- */
const cv = $('#board canvas'), cx = cv.getContext('2d'); let W = 0, C = 0, live = true;
function size() { const w = cv.clientWidth, d = Math.min(devicePixelRatio || 1, 3); if (!w) return; W = w; C = w / N; cv.width = cv.height = Math.round(w * d); cx.setTransform(cv.width / w, 0, 0, cv.width / w, 0, 0); cx.imageSmoothingQuality = 'high'; live = true; }
new ResizeObserver(size).observe(cv);
const back = t => 1 + 2.2 * (t - 1) ** 3 + 1.2 * (t - 1) ** 2, ease = t => 1 - (1 - t) ** 3;
const drop = t => t < .72 ? (t / .72) ** 2 : 1 - .07 * Math.sin((t - .72) / .28 * Math.PI);
function tween(s, to, ms, f = ease, delay = 0) { if (!s) return; s.tw = { from: { x: s.x, y: s.y, s: s.s, a: s.a }, to, t0: now() + delay, ms: Math.max(1, (calm ? ms * .4 : ms) * pace()), f }; live = true; }
const xy = i => ({ x: i % N, y: Math.floor(i / N) });
const lineOf = (dir, i) => dir % 2 ? Math.floor(i / N) : i % N, along = (dir, c, r) => dir === 1 ? { x: N - 1 - r, y: c } : dir === 2 ? { x: c, y: N - 1 - r } : dir === 3 ? { x: r, y: c } : { x: c, y: r };   // where step r of line c is, for each way of falling
const flat = p => p.ob === 'hole' || (p.ob === 'hedge' && p.part);   // nothing to draw
function sprite(p, i) { const s = { p, ...xy(i), s: 1, a: 1, id: p.id }; sprites.set(p.id, s); return s; }
function draw(t) {
  requestAnimationFrame(draw); if (screen !== 'level' || !g || !W) return;
  if (!live && t - lastTouch < 6500 && !tool) return;
  live = false; cx.clearRect(0, 0, W, W); const [T0, T1] = (LOOK[place] || LOOK.village);
  for (let i = 0; i < N * N; i++) {
    if (g.grid[i]?.ob === 'hole') continue;
    const { x, y } = xy(i), m = C * .025; cx.beginPath(); cx.roundRect(x * C + m, y * C + m, C - 2 * m, C - 2 * m, C * .1); cx.fillStyle = (x + y) % 2 ? T0 : T1; cx.fill(); cx.strokeStyle = '#b79c7a55'; cx.lineWidth = 1; cx.stroke();
  }
  ground(t);
  if (!busy && !tool && !hint && !drill && !spot && t - lastTouch > 7000 && g.status === 'play' && !cardOpen()) { const m = legalMoves(g); hint = m[Math.floor(Math.random() * m.length)] || null; }
  for (const [id, s] of sprites) if (s.tw) { const { from, to, t0, ms, f } = s.tw, k = Math.min(1, Math.max(0, (t - t0) / ms)); for (const q in to) s[q] = from[q] + (to[q] - from[q]) * f(k); live = true; if (k === 1) { s.tw = null; if (s.dead) sprites.delete(id); } }
  for (const s of [...sprites.values()].sort((a, b) => !!a.dead - !!b.dead || (b.p.ob === 'hedge') - (a.p.ob === 'hedge'))) paint(s, t);
  const lit = drill && !busy ? drill.glow : spot?.cells; if (lit?.length) { live = true; cx.lineWidth = 2.5; cx.strokeStyle = `rgba(226,138,20,${.55 + Math.sin(t / 200) * .35})`; for (const i of lit) { const { x, y } = xy(i); cx.beginPath(); cx.roundRect(x * C + 2, y * C + 2, C - 4, C - 4, C * .12); cx.fillStyle = '#ffcf4a3d'; cx.fill(); cx.stroke(); } }
  for (const [i, c] of [[sel, '#1f7f82'], [first, '#a62f63']]) if (i !== null) { const { x, y } = xy(i); cx.beginPath(); cx.roundRect(x * C + 2, y * C + 2, C - 4, C - 4, C * .14); cx.strokeStyle = c; cx.lineWidth = 3.5; cx.stroke(); }
  fxs = fxs.filter(f => { const k = (t - f.t0) / f.ms; if (k >= 1) return false; live = true; if (k >= 0) effect(f, k); return true; });
  dots = dots.filter(d => { const k = (t - d.t0) / d.ms; if (k >= 1) return false; live = true; if (k < 0) return true; cx.globalAlpha = 1 - k; cx.fillStyle = d.c; cx.beginPath(); cx.arc((d.x + d.vx * k) * C, (d.y + d.vy * k + 1.1 * k * k) * C, d.r * C * (1 - k * .5), 0, 7); cx.fill(); cx.globalAlpha = 1; return true; });
  texts = texts.filter(d => { const k = (t - d.t0) / 900; if (k >= 1) return false; live = true; cx.globalAlpha = Math.min(1, 3 - 3 * k); cx.font = `800 ${C * d.s}px Alegreya,serif`; cx.textAlign = 'center'; cx.lineJoin = 'round'; const X = Math.min(W - C * .8, Math.max(C * .8, d.x * C)), Y = Math.max(C * .5, (d.y - k * .6) * C); cx.lineWidth = C * .1; cx.strokeStyle = '#5a1638'; cx.strokeText(d.v, X, Y); cx.fillStyle = '#fff0c4'; cx.fillText(d.v, X, Y); cx.globalAlpha = 1; return true; });
}
// Everything that lies under the pieces: foxes, then the quilt squares on top of them, then ribbon belts
let floor = null, foxes = [], place = 'village';
function ground(t) {
  for (const f of foxes) if (!f.found && art.fox) { const { x, y } = xy(f.i), h = C * 1.86, w = h * art.fox.width / art.fox.height; cx.drawImage(art.fox, (x + 1) * C - w / 2, (y + 1) * C - h / 2, w, h); }
  floor?.forEach((n, i) => { if (!n) return; const { x, y } = xy(i), im = art[n > 1 ? 'patch2' : 'patch']; if (im) cx.drawImage(im, x * C, y * C, C, C); });
  for (const b of L.belts || []) {
    const mid = i => { const { x, y } = xy(i); return [(x + .5) * C, (y + .5) * C]; }; cx.lineJoin = 'round'; cx.beginPath(); b.forEach((i, j) => cx[j ? 'lineTo' : 'moveTo'](...mid(i))); cx.closePath();
    for (const [w, c] of [[.9, '#8a5a1c'], [.84, '#a62f63'], [.62, '#c0487a']]) { cx.lineWidth = C * w; cx.strokeStyle = c; cx.stroke(); }
    if (!calm) live = true; const k = calm ? 0 : t / 1400 % 1; cx.strokeStyle = '#ffe3a1cc'; cx.lineWidth = C * .055; cx.lineCap = 'round';
    b.forEach((i, j) => { const [x, y] = mid(i), [u, v] = mid(b[(j + 1) % b.length]), a = Math.atan2(v - y, u - x); cx.save(); cx.translate(x + (u - x) * k, y + (v - y) * k); cx.rotate(a); for (const s of [-1, 1]) { cx.beginPath(); cx.moveTo(-C * .1, s * C * .36); cx.lineTo(C * .02, s * C * .28); cx.lineTo(-C * .1, s * C * .2); cx.stroke(); } cx.restore(); });
  }
}
function badge(n, X, Y, r) { cx.drawImage(art.clock, X - r, Y - r, r * 2, r * 2); cx.fillStyle = n < 4 ? '#c3201f' : '#5a1638'; cx.font = `800 ${r * 1.05}px Alegreya,serif`; cx.textAlign = 'center'; cx.textBaseline = 'middle'; cx.fillText(n, X, Y + r * .11); cx.textBaseline = 'alphabetic'; }
function pips(n, max, X, Y, r) { if (max < 2) return; for (let i = 0; i < max; i++) { cx.beginPath(); cx.arc(X + (i - (max - 1) / 2) * r * 2.6, Y, r, 0, 7); cx.fillStyle = i < n ? '#ffe28c' : '#5a163866'; cx.fill(); cx.lineWidth = r * .5; cx.strokeStyle = '#5a1638'; cx.stroke(); } }
function paint(s, t) {
  const { p } = s; if (flat(p)) return; let X = (s.x + .5) * C, Y = (s.y + .5) * C, k = s.s * C * .9, turn = 0;
  const shake = s.shake && t - s.shake < 320 ? Math.sin((t - s.shake) / 18) * (1 - (t - s.shake) / 320) : 0; if (shake) live = true;
  if (hint && hint.some(i => g.grid[i] === p)) { turn = Math.sin(t / 90) * .09; k *= 1.05; live = true; }
  const only = busy ? null : drill ? drill.focus : spot?.focus; if (only) { const i = Math.round(s.y) * N + Math.round(s.x); if (!only.includes(i) && !(p.ob === 'hedge' && only.includes(p.gid))) cx.globalAlpha = .34; }
  if (tool && !busy && !drill) { const lit = tool === 'ripper' ? p.ob && p.ob !== 'lamb' : tool === 'puff' || p.k >= 0; if (!lit) cx.globalAlpha = .35; else { turn = Math.sin(t / 140 + s.x) * .03; live = true; } }
  if (s.a < 1) cx.globalAlpha *= Math.max(0, s.a);
  if (s.top !== undefined && !p.ob?.startsWith('hed')) { const d = s.dir || 0, r = d === 1 ? N - 1 - s.x : d === 2 ? N - 1 - s.y : d === 3 ? s.x : s.y; if (r < s.top) cx.globalAlpha *= Math.max(0, 1 - (s.top - r) * 1.6); }          // slips out from under a hedge
  if (p.ob === 'gate') { const im = art['cloth' + p.set]; if (im) cx.drawImage(im, X - C / 2, Y - C / 2, C, C); if (s.lock && art.lock) cx.drawImage(art.lock, X - C * .42, Y - C * .42, C * .84, C * .84); cx.globalAlpha = 1; return; }
  if (p.ob === 'hedge') { X = (s.x + 1) * C; Y = (s.y + 1) * C; k = s.s * C * 1.96; }
  cx.save(); cx.translate(X + shake * C * .06, Y); cx.rotate(turn + shake * .05); k = Math.max(0, k);
  cx.fillStyle = '#4a2a1a2e'; cx.beginPath(); cx.ellipse(0, k * .43, k * .36, k * .08, 0, 0, 7); cx.fill();
  const put = (n, z = 1) => art[n] && cx.drawImage(art[n], -k * z / 2, -k * z / 2, k * z, k * z);
  if (p.ob === 'hedge') { if (p.inside === 'cow' && art.cow) { const b = k * (.42 + (4 - p.hp) * .05); cx.drawImage(art.cow, -b / 2, -b * .78 + Math.sin(t / 500) * k * .012, b, b); } cx.globalAlpha *= p.inside === 'cow' ? .55 + p.hp * .1125 : 1; put('hedge'); cx.globalAlpha = 1; pips(p.hp, 4, 0, k * .36, k * .035); }
  else if (p.ob === 'chest') { if (L.fest) put('unlit', 1.04); else put('chest' + p.max, 1.02); pips(p.hp, p.max, 0, k * .4, k * .06); }
  else if (p.ob === 'web') { put('p' + p.under, .86); put('web', 1.12); }
  else if (p.ob === 'lamb') { cx.translate(0, -Math.abs(Math.sin(t / 380 + s.x)) * k * .02); put('lamb', 1.06); if (screen === 'level') live = live || !calm; }
  else if (p.ob === 'yarn') { cx.rotate(Math.sin(t / 700 + s.x * 2) * .1); live = live || !calm; put('yarn', 1.04); }
  else if (p.ob === 'key') { const h = k * 1.02, w = h * art.key.width / art.key.height; cx.rotate(.32 + Math.sin(t / 500) * .05); live = live || !calm; cx.drawImage(art.key, -w / 2, -h / 2, w, h); }
  else if (p.ob === 'flit') { cx.translate(0, Math.sin(t / 260 + s.x + s.y) * k * .05); live = live || !calm; put('moth-small', 1.16); }
  else if (p.ob) put('hydra', 1.02); else if (p.sp === 'star') put('star', 1.08); else if (p.sp === 'pin') put('pin' + p.k);
  else { put('p' + p.k, p.sp ? .9 : 1); if (p.sp) { if (p.sp === 'v') cx.rotate(Math.PI / 2); put('needle', 1.12); } }
  if (p.tied) put('tie', 1.06);
  if (p.alt !== undefined && !p.sp) { const r = k * .25, im = art['p' + p.alt]; cx.beginPath(); cx.arc(k * .3, k * .3, r, 0, 7); cx.fillStyle = '#fff8e8'; cx.fill(); cx.lineWidth = k * .045; cx.strokeStyle = '#a62f63'; cx.stroke(); if (im) cx.drawImage(im, k * .3 - r * .78, k * .3 - r * .78, r * 1.56, r * 1.56); }
  if (p.t && art.clock) { const low = p.t < 4 && !calm ? 1 + Math.sin(t / 110) * .06 : 1; if (p.t < 4) live = true; badge(p.t, k * .24, k * .22, k * .33 * low); }
  cx.restore(); cx.globalAlpha = 1;
}
function effect(f, t) {
  if ('rustle balloon sewn fox open'.includes(f.kind)) return;
  if (f.kind === 'yarn') { effect({ ...f, kind: 'h' }, t); return effect({ ...f, kind: 'v' }, t); }
  const { x, y } = xy(f.i), X = (x + .5) * C, Y = (y + .5) * C; cx.save(); cx.globalAlpha = 1 - t * t;
  if (f.kind === 'h' || f.kind === 'v') {
    cx.translate(X, Y); if (f.kind === 'v') cx.rotate(Math.PI / 2); const d = ease(t) * W;
    const gr = cx.createLinearGradient(-d, 0, d, 0); gr.addColorStop(0, '#fff0'); gr.addColorStop(.5, '#fff3c8'); gr.addColorStop(1, '#fff0'); cx.fillStyle = gr; cx.fillRect(-d, -C * .32 * (1 - t), 2 * d, C * .64 * (1 - t));
    cx.setLineDash([C * .2, C * .12]); cx.strokeStyle = '#c23a72'; cx.lineWidth = C * .06; cx.beginPath(); cx.moveTo(-d, 0); cx.lineTo(d, 0); cx.stroke();
    if (art.needle) for (const s of [1, -1]) { cx.save(); cx.scale(s, 1); cx.drawImage(art.needle, d - C * .5, -C * .5, C, C); cx.restore(); }
  } else if (f.kind === 'star') { cx.strokeStyle = '#ffe28c'; cx.lineWidth = C * .07; cx.setLineDash([C * .16, C * .1]); for (const j of f.cells || []) { const q = xy(j), e = Math.min(1, t * 2.4); cx.beginPath(); cx.moveTo(X, Y); cx.lineTo(X + (q.x - x) * C * e, Y + (q.y - y) * C * e); cx.stroke(); } }
  else { const R = { pin: 2, big: 3.4, all: 8 }[f.kind] * C * ease(t); cx.beginPath(); cx.arc(X, Y, R, 0, 7); cx.fillStyle = '#ffe9b455'; cx.fill(); cx.lineWidth = C * .16 * (1 - t); cx.strokeStyle = '#fff6da'; cx.stroke(); }
  cx.restore();
}

/* ---------- panels ---------- */
let shown = {};
const put = (e, v) => { if (e.textContent !== String(v)) { const was = e.textContent; e.textContent = v; if (was) { e.classList.remove('pop'); void e.offsetWidth; e.classList.add('pop'); } } };
function setGoals() {
  $('#aims>div').firstChild.data = L.arcade ? 'Next star' : 'Goals'; if (L.arcade) { $('#aims').dataset.n = 1; $('#aims ul').innerHTML = '<li id="nextstar"><img src="img/gold-star.webp" alt=""><b></b></li>'; return; }
  const keys = L.boss ? ['moth'] : Object.keys(L.goals); $('#aims').dataset.n = keys.length;
  $('#aims ul').innerHTML = keys.map(k => `<li data-g="${k}"><img src="img/${pic(k)}.webp" alt="${label(k)} left"><b></b></li>`).join('');
}
// What each star asks for. The third is a number of moves, or seconds on a timed level
const spareWords = l => l.time ? `${l.spare} seconds left` : l.spare === 1 ? '1 move left' : `${l.spare} moves left`, starWords = l => ['Win', 'No items', spareWords(l)];
function three(moves, over) {                          // the stars she can still win stay bright; the first lights up at the end
  if (L.arcade || L.practice) return; const on = g.status === 'won' ? starsOf(g) : [false, !g.used, !g.extra && (L.time ? left : moves) >= L.spare]; if (!over) on[0] = false;
  $$('#three li').forEach((e, i) => { if (e.classList.contains('on') === on[i]) return; e.classList.toggle('on', on[i]); if (i) e.classList.toggle('lost', !on[i]); });
}
function hud(o = g) {
  if (L.arcade) { const e = $('#nextstar b'); if (e) e.textContent = (L.stars.find(s => o.score < s) || o.score).toLocaleString('en-US'); } else for (const li of $$('#aims li')) { const k = li.dataset.g, v = k === 'moth' ? g.moths.filter(m => m.hp > 0).length : o.goals[k]; put($('b', li), v || '✓'); li.classList.toggle('done', !v); }
  if (!L.time) { put($('#moves b'), o.moves); $('#moves').classList.toggle('low', o.moves <= 5); }
  three(o.moves, o === g); items0(o); if (!L.arcade) return; const top = L.stars[2] * 1.04; $('#track i').style.width = Math.min(100, o.score / top * 100) + '%'; $('#score b').textContent = o.score.toLocaleString('en-US'); $('#score').setAttribute('aria-label', `Score ${o.score}`);
  $$('#score>img').forEach((e, i) => { e.style.left = L.stars[i] / top * 100 + '%'; const lit = o.score >= L.stars[i]; if (lit && !e.classList.contains('lit') && shown.s) sfx.star(i); e.classList.toggle('lit', lit); }); shown.s = 1;
}
function items0(o) {
  $$('.it').forEach(b => { const k = b.dataset.k, n = o.items[k], shut = !drill && ITEM_AT[k] > nextLevel(); $('b', b).textContent = drill ? '' : shut ? 'Level ' + ITEM_AT[k] : n; b.classList.toggle('shut', shut); b.disabled = shut || !n || (!!drill && drill.item !== k && tool !== k); b.setAttribute('aria-pressed', tool === b.dataset.k); });
}
$('#items').innerHTML = ITEMS.map(([k, n]) => `<button class="it cloth" data-k="${k}" aria-label="${n}" aria-pressed="false"><span><img src="img/${k}.webp" alt=""></span><b></b></button>`).join('');
$$('.it').forEach(b => { b.onclick = () => { if (busy || spot || g.status !== 'play') return; wake(); if (drill) { if (drill.item !== b.dataset.k) return; sfx.tap(); setTool(b.dataset.k); return forward(); } setTool(tool === b.dataset.k ? null : b.dataset.k); }; });
/* the Clock Tower's rush bar: 45 pieces fill it, then 8 seconds of double points */
let fever = 0, hot = 0, queued = null; const FULL = 45;
function rush(n = 0) {
  if (!L.arcade) return; if (!hot && n) { fever = Math.min(FULL, fever + n); if (fever >= FULL) { hot = L.time ? 8 : 4; g.mult = 2; sfx.unlock(); say('Double points!', 'cheering'); } }
  const k = hot ? hot / (L.time ? 8 : 4) : fever / FULL; $('#rush i').style.width = k * 100 + '%'; $('#rush').classList.toggle('hot', hot > 0); $('#rush span').textContent = hot ? 'Double points!' : 'Rush';
}
function cool(n) { if (!hot) return; hot = Math.max(0, hot - n); if (!hot) { fever = 0; g.mult = 1; } rush(); }
function setTool(k) { tool = k; first = sel = hint = null; lastTouch = now(); live = true; const t = ITEMS.find(x => x[0] === k); $('#tip').hidden = !t || !!drill; if (t) $('#tip').textContent = t[2]; hud(); }
let faceT; const worry = () => g?.status === 'play' && !isDone(g) && (L.time ? left < 11 : g.moves <= 5) ? 'worried' : 'idle';
function face(f = worry(), ms = 0) { pup?.set(f); clearTimeout(faceT); if (ms) faceT = setTimeout(() => face(), ms); }
let sayT; function say(t, f) { if (f) face(f, 1900); if (drill) return; const e = $('#say'); e.textContent = t; e.classList.add('on'); clearTimeout(sayT); sayT = setTimeout(() => e.classList.remove('on'), 1700); pup?.kick(.5); }
const boxOf = i => { const b = cv.getBoundingClientRect(), c = b.width / N, { x, y } = xy(i); return { X: b.left + x * c, Y: b.top + y * c, c }; };
function floating(src, X, Y, w, frames, opt) { const e = new Image(); e.className = 'fly'; e.src = src; Object.assign(e.style, { left: X + 'px', top: Y + 'px', width: w + 'px' }); document.body.append(e); e.animate(frames, opt).onfinish = () => e.remove(); }
function fly(gone) {
  if (calm) return; let n = 0;
  for (const { i, p, quiet } of gone) {
    const to = quiet ? null : $(`#aims li[data-g="${goalOf(p)}"]`); if (!to || to.classList.contains('done') || n > 9 || goalOf(p) === 'cow' || (L.fest && p.ob === 'chest')) continue;
    const { X, Y, c } = boxOf(i), t = $('img', to).getBoundingClientRect(), k = t.width / c;
    floating(`img/${pic(goalOf(p))}.webp`, X, Y, c, [{ transform: 'none' }, { transform: `translate(${(t.left - X) * .3}px,${(t.top - Y) * .6}px) scale(1.15)`, offset: .5 }, { transform: `translate(${t.left - X + (t.width - c) / 2}px,${t.top - Y + (t.width - c) / 2}px) scale(${k})` }], { duration: 560, delay: n++ * 35, easing: 'ease-in-out', fill: 'both' });
  }
}
function found(i) { const { X, Y, c } = boxOf(i), to = $('#aims li[data-g="fox"]')?.getBoundingClientRect(); sfx.home(); say('Found you, fox!', 'cheering'); floating('img/fox.webp', X + c * .3, Y, c * 1.5, [{ transform: 'none' }, { transform: 'scale(1.35)', offset: .35 }, { transform: to ? `translate(${to.left - X - c * .5}px,${to.top - Y}px) scale(.3)` : 'scale(.3)' }], { duration: calm ? 500 : 1100, easing: 'ease-in-out', fill: 'both' }); }
function stitch(cells) { if (calm) return; const to = $('#aims li[data-g="patch"]:not(.done)'); cells.forEach((i, j) => { const { X, Y, c } = boxOf(i); if (!to || j > 7) return; const t = $('img', to).getBoundingClientRect(); floating('img/patch.webp', X, Y, c, [{ transform: 'none' }, { transform: `translate(${t.left - X}px,${t.top - Y}px) scale(${t.width / c}) rotate(180deg)` }], { duration: 620, delay: j * 40, easing: 'ease-in', fill: 'both' }); }); }
function aim(d) { $('#board').dataset.dir = d || (L.wind ? 0 : ''); }                // arrows on the frame show which way things fall
function glow(i) { const { X, Y, c } = boxOf(i); sfx.home(); floating('img/town/lantern.webp', X + c * .2, Y, c * .6, [{ transform: 'none', filter: 'brightness(1.4) drop-shadow(0 0 10px #ffc34d)' }, { transform: `translate(${c * .3}px,${-(Y + c * 3)}px)`, filter: 'brightness(1.4) drop-shadow(0 0 16px #ffc34d)' }], { duration: calm ? 900 : 2300, easing: 'cubic-bezier(.4,0,.8,.7)', fill: 'both' }); }   // lit, it floats up into the night
function lift(i) {                                      // the balloon carries a cow up and away
  const { X, Y, c } = boxOf(i), up = -(Y + c * 5), o = { duration: calm ? 900 : 2100, easing: 'cubic-bezier(.45,0,.7,.6)', fill: 'both' }; sfx.home(); say('Up, up and home!', 'happy');
  const path = k => [{ transform: 'none' }, { transform: `translate(${c * .2}px,${-c * .5}px)`, offset: .25 }, { transform: `translate(${-c * k}px,${up}px)` }];
  floating('img/cow.webp', X + c * .55, Y + c * .55, c * 1.05, path(.4), o); floating('img/balloon.webp', X + c * .05, Y - c * 1.35, c * 2, path(.4), o);
}
const CLOTH = ['#ec5f90', '#f0a52c', '#279391', '#3aa0ee', '#a648b5'];
function burst(i, p) { if (calm) return; const { x, y } = xy(i), c = p.ob ? { hedge: '#4f9a3a', web: '#fff6e2', chest: '#e2a93b' }[p.ob] || '#9d7fd0' : CLOTH[p.k] || '#ffe28c'; for (let j = 0; j < 7; j++) { const a = Math.random() * 6.3, v = .4 + Math.random() * .8; dots.push({ x: x + .5, y: y + .5, vx: Math.cos(a) * v, vy: Math.sin(a) * v - .4, r: .04 + Math.random() * .06, c: j % 3 ? c : '#fff3c8', t0: now(), ms: 420 + Math.random() * 240 }); } }

/* ---------- playing the steps ---------- */
const PRAISE = ['', '', 'Lovely!', 'Gorgeous!', 'Stunning!', 'Show-stopper!', 'Haute couture!'];
let misses = 0, party = 0, skip = false;     // party: the last rush after a win. It gets quicker, and a tap jumps to the end
$('#level').addEventListener('pointerdown', () => { if (party) skip = true; });
const freshen = grid => grid.forEach(p => { const s = p && sprites.get(p.id); if (s && !s.dead) s.p = p; });     // same piece, new state: a hedge with fewer leaves, a piece freed from its web
function tally(steps) {                                // everything one move did, for goals and achievements
  const o = {}, add = (k, n = 1) => { o[k] = (o[k] || 0) + n; }; let chain = 0; const down = new Set();
  for (const st of steps) {
    if (st.type === 'finale') break;                   // the last rush is only for show
    if (st.type === 'home') add('lamb', st.gone.length); if (st.type !== 'clear') continue; chain = Math.max(chain, st.chain || 0);
    for (const { p, quiet } of st.gone) if (!quiet) { const k = goalOf(p); if (k === 'c-1') continue; add(k === 'chest' && L.fest ? 'light' : k); if (k[0] === 'c' && k.length === 2) add('pieces'); }
    for (const { p } of st.made) { add('special'); if (p.sp === 'star') add('quilt'); } for (const h of st.hits || []) if (h.hp <= 0) down.add(h.id);
  }
  if (down.size) add('moth', down.size); if (chain) track(o, { chain });
}
async function play(steps) {
  if (!steps.length) return; const me = alive; busy = true; if (L.arcade && !L.time && steps.some(s => s.type === 'swap')) cool(1); if (!drill) { S.items = { ...g.items }; keep(); tally(steps); } hint = sel = null;   // saved at once, so closing mid-fall loses nothing
  $('#tip').hidden = true; let best = 0;
  for (const st of steps) {
    if (me !== alive) return; if (skip) break;
    if (st.type === 'finale') { party = 1; sfx.home(); say(st.moves ? 'Every stitch counts!' : 'Finishing touches!', 'cheering'); $('#tip').hidden = false; $('#tip').textContent = 'Tap to skip'; $('#tip').classList.add('skip'); await wait(650); continue; }
    if (party && L.time && st.type === 'swap') { left = st.moves * 4; clock(); }
    if (st.type === 'nope') { const a = sprites.get(g.grid[st.a].id), b = sprites.get(g.grid[st.b].id), A = xy(st.a), Bq = xy(st.b); sfx.nope(); tween(a, Bq, 110); tween(b, A, 110); await beat(120); tween(a, A, 130); tween(b, Bq, 130); await beat(140); const o = g.grid[st.a].ob || g.grid[st.b].ob; if (o) say({ gate: 'This part is locked. Find the key', key: 'Make a match beside the key', yarn: 'Make a match beside the yarn', flit: 'Make a match beside the moth', hydra: 'Make a match beside the purple ones', lamb: 'Clear a path down for the lamb', web: 'Make a match beside the web' }[o] || 'Make a match beside it'); else if (g.grid[st.a].tied || g.grid[st.b].tied) say('Stitched down! Bring matches to it'); else if (++misses % 3 === 0) say('Line up 3 of a kind'); continue; }
    if (st.type === 'swap') { sfx.swap(); st.grid.forEach((p, i) => { const s = sprites.get(p.id), q = xy(i); if (s && (s.x !== q.x || s.y !== q.y)) tween(s, q, 150); }); hud(st); await beat(160); }
    if (st.type === 'bonus') { sfx.make(); reconcile(st.grid); await beat(420); }
    if (st.type === 'web') { sfx.nope(); reconcile(st.grid); freshen(st.grid); st.grid.forEach(p => { if (p.ob === 'web') sprites.get(p.id).shake = now(); }); live = true; await beat(260); }
    if (st.type === 'clear') {
      best = Math.max(best, st.chain); const loud = st.fx.filter(f => !'rustle sewn'.includes(f.kind)), boom = loud.length > 0; pup?.kick(boom ? 1.1 : .35); sfx.match(st.chain - 1 + (st.gone.length > 4 ? 1 : 0)); if (boom) { sfx.boom(); navigator.vibrate?.(25); }
      st.fx.forEach((f, j) => fxs.push({ ...f, t0: now() + Math.min(j, 6) * 35, ms: f.kind === 'all' ? 700 : 430 }));
      for (const f of st.fx) { if (f.kind === 'rustle') { const s = sprites.get(st.grid[f.i]?.id); if (s) s.shake = now(); } if (f.kind === 'balloon') lift(f.i); if (f.kind === 'fox') found(f.i); if (f.kind === 'open') { sfx.unlock(); say('Open sesame!', 'cheering'); } if (f.kind === 'sewn') stitch(f.cells); }
      floor = st.floor || floor;
      if (st.fx.some(f => 'big all pin'.includes(f.kind)) && !calm) $('#board').animate([{ transform: 'none' }, { transform: 'translate(3px,-3px)' }, { transform: 'translate(-3px,2px)' }, { transform: 'none' }], 220);
      const far = loud[0] ? xy(loud[0].i) : null; let sx = 0, sy = 0;
      for (const { i, p, stays } of st.gone) { const s = sprites.get(p.id), q = xy(i), d = far ? Math.hypot(q.x - far.x, q.y - far.y) * 28 : 0; sx += q.x; sy += q.y; if (s && !stays) { s.dead = true; tween(s, { s: 0, a: .2 }, 210, t => t * t, d); } setTimeout(() => burst(i, p), d); }
      if (L.fest) st.gone.forEach(({ i, p }) => p.ob === 'chest' && glow(i)); freshen(st.grid); fly(st.gone); if (st.pts && L.arcade) texts.push({ v: '+' + st.pts, x: sx / st.gone.length + .5, y: sy / st.gone.length + .5, s: Math.min(.8, .42 + st.gone.length * .02), t0: now() });
      if (L.arcade) { rush(st.gone.length); const plus = L.time ? st.made.reduce((a, { p }) => a + (p.sp === 'star' ? 3 : p.sp === 'pin' ? 2 : 1), 0) : 0; if (plus) { left += plus; whole = Math.max(whole, left); const q = xy(st.made[0].i); texts.push({ v: `+${plus} s`, x: q.x + .5, y: q.y, s: .7, t0: now() }); } }
      if (st.made.length) { sfx.make(); for (const { i, p } of st.made) { const s = sprite(p, i); s.s = 0; tween(s, { s: 1 }, 320, back, 60); } }
      const ids = new Set(st.grid.filter(Boolean).map(p => p.id)); for (const s of sprites.values()) if (!ids.has(s.id) && !s.dead) { s.dead = true; tween(s, { s: 0 }, 120); }
      if (st.hits?.length) strike(st.hits, st.gone); hud(st); await beat(boom ? 380 : 250);
    }
    if (st.type === 'spark') { say('They found each other!', 'surprised'); for (const i of [st.a, st.b]) { const s = sprites.get(st.grid[i].id); if (s) { s.shake = now(); tween(s, { s: 1.18 }, 180); } } await beat(260); }
    if (st.type === 'belt') { sfx.swap(); st.grid.forEach((p, i) => { const s = p && sprites.get(p.id), q = xy(i); if (s && (s.x !== q.x || s.y !== q.y)) tween(s, q, 260); }); await beat(280); }
    if (st.type === 'drift') { st.grid.forEach((p, i) => { const s = p && sprites.get(p.id), q = xy(i); if (s && (s.x !== q.x || s.y !== q.y)) tween(s, q, 300); }); await beat(310); }
    if (st.type === 'turn') { const up = st.grid.filter(p => p?.alt !== undefined).map(p => sprites.get(p.id)); up.forEach(s => tween(s, { s: .12 }, 110)); await beat(115); freshen(st.grid); up.forEach(s => tween(s, { s: 1 }, 200, back)); await beat(150); }
    if (st.type === 'tick') { freshen(st.grid); live = true; if (st.grid.some(p => p?.t && p.t < 4)) sfx.tick(); }
    if (st.type === 'rang') { sfx.boom(); say('Ring! Ring!', 'worried'); const s = sprites.get(st.grid[st.i].id); if (s) { s.shake = now(); tween(s, { s: 1.4 }, 300, back); } await beat(620); }
    if (st.type === 'wind') { sfx.unlock(); aim(st.dir); say(['Falling down', 'Falling to the left', 'Falling up', 'Falling to the right'][st.dir] + '!', 'surprised'); await beat(420); }
    if (st.type === 'home') { sfx.home(); say('Home safe!', 'happy'); for (const { i, p } of st.gone) { const s = sprites.get(p.id), q = xy(i); if (s) { s.dead = true; tween(s, { y: q.y + 1.1, a: 0 }, 420, t => t * t); } } fly(st.gone); hud(st); await beat(360); }
    if (st.type === 'fall') { let far = 0; st.grid.forEach((p, i) => { const q = xy(i); let s = sprites.get(p.id); if (!s) { s = sprite(p, i); if (st.from[p.id] !== undefined) { Object.assign(s, along(st.dir, lineOf(st.dir, i), st.from[p.id])); s.top = st.top[p.id] || 0; s.dir = st.dir; } } const d = Math.abs(q.y - s.y) + Math.abs(q.x - s.x); if (d) { far = Math.max(far, d); tween(s, q, 170 + d * 52, drop, lineOf(st.dir, i) * 8); } }); await beat(200 + far * 48); }
    if (st.type === 'shuffle') { say('Shuffling the basket', 'surprised'); reconcile(st.grid); st.grid.forEach((p, i) => tween(sprites.get(p.id), xy(i), 420)); await beat(480); }
  }
  if (me !== alive) return; if (party) { if (skip) { fxs = []; texts = []; } party = 0; skip = false; $('#tip').hidden = true; $('#tip').classList.remove('skip'); if (L.time) { left = 0; clock(); } }
  const boom = steps.some(s => s.fx?.some(f => 'big star all'.includes(f.kind)));
  if (best > 1 && g.status !== 'won') say(PRAISE[Math.min(best, 6)], best > 3 ? 'cheering' : boom ? 'surprised' : 'happy'); else if (g.status === 'play') { if (boom) say('Oh my!', 'surprised'); else if (!$('#say').classList.contains('on')) face(); }
  settle1(); live = true;   // the rules are the truth: line up exactly
  if (!drill) { S.items = { ...g.items }; keep(); } busy = false; hud(); lastTouch = now(); if (drill) return forward();
  if (queued) { const [a, b] = queued; queued = null; if (g.status === 'play' && legalMoves(g).some(m => m.includes(a) && m.includes(b))) return attempt(a, b); }
  if (g.status === 'won') { await beat(L.boss ? 900 : 500); if (me === alive) finish(); } else if (g.status === 'lost') { await beat(500); if (me === alive) lost(); } else meet();
}
function settle1() { sprites.clear(); g.grid.forEach((p, i) => sprite(p, i)); floor = g.floor; foxes = g.foxes || []; aim(g.dir); locks(); }
function locks() { for (const set of [0, 1]) { const all = g.grid.flatMap((p, i) => p?.ob === 'gate' && p.set === set ? [i] : []); if (!all.length) continue; const m = all.map(xy), x = m.reduce((a, q) => a + q.x, 0) / m.length, y = m.reduce((a, q) => a + q.y, 0) / m.length, near = all.sort((a, b) => Math.hypot(xy(a).x - x, xy(a).y - y) - Math.hypot(xy(b).x - x, xy(b).y - y))[0]; sprites.get(g.grid[near].id).lock = true; } }
function reconcile(grid) { const ids = new Set(grid.map(p => p.id)); for (const id of sprites.keys()) if (!ids.has(id)) sprites.delete(id); grid.forEach((p, i) => { if (!sprites.has(p.id)) { const s = sprite(p, i); s.s = .3; tween(s, { s: 1 }, 320, back, (i % N) * 15); } }); }

/* ---------- the clock and the moths ---------- */
let left = 0, tick = 0, web = 0, whole = 0;
const RING = 2 * Math.PI * 46;
setInterval(() => {
  const t = now(), dt = Math.min(1, (t - tick) / 1000); tick = t;
  if (screen !== 'level' || !L.time || !g || g.status !== 'play' || cardOpen() || spot || drill || document.hidden) return;
  const was = left; left = Math.max(0, left - dt); g.timeLeft = left; clock(); march(); cool(dt);
  if (Math.ceil(left) !== Math.ceil(was) && left <= 10 && left > 0) { sfx.tick(); if (Math.ceil(left) === 10) say(L.boss ? 'Hold them back!' : 'Ten seconds!', 'worried'); }
  if (busy) return;
  if (left <= 0) { giveUp(g); busy = true; keep(); if (L.boss) march(true); setTimeout(() => { busy = false; lost(); }, L.boss ? 900 : 350); return; }
  if (L.webs && (web += dt) > 13) { web = 0; say(L.queen ? 'The Queen is throwing webs!' : 'Watch out, webs!', 'surprised'); play(throwWebs(g, L.webs)); }
}, 100);
function clock() {
  put($('#moves b'), Math.ceil(left)); $('#moves').classList.toggle('low', left <= 10);
  three(0, g.status === 'won' && !busy); const r = $('#ring .go'), k = Math.min(1, left / whole); r.style.strokeDashoffset = RING * (1 - k); $('#ring').dataset.c = left <= 10 ? 'red' : k < .5 ? 'gold' : 'green';
}
// Moths walk around the edge: along the top, down the right side, then back to the wardrobe in the bottom corner
const lane = p => { const d = Math.max(-.2, p) * 3; return d <= 1 ? [d * 100, 0, 1] : d <= 2 ? [100, (d - 1) * 100, 1] : [100 - (d - 2) * 100, 100, -1]; };
let marchers = [];
function setMoths() {
  $('#lane').hidden = !L.boss; $('#board').classList.toggle('boss', !!L.boss); marchers = []; $('#moths').innerHTML = '';
  if (L.boss) g.moths.forEach(m => { const e = document.createElement('div'); e.className = 'moth' + (m.queen ? ' queen' : ''); e.innerHTML = `<img src="img/${m.queen ? 'queen' : 'moth-small'}.webp" alt="${m.queen ? 'Moth Queen' : 'Moth'}"><b></b>`; $('#moths').append(e); marchers.push({ m, e, p: 0, push: 0 }); });
  march();
}
function march(rush) {
  if (!L.boss) return; const up = marchers.filter(q => q.m.hp > 0), front = 1 - left / whole;
  marchers.forEach(q => {
    const i = up.indexOf(q); q.e.classList.toggle('gone', i < 0); if (i < 0) return;
    q.push *= .93; const goal = rush ? 1 : Math.min(.97, front * .97 - i * .115); q.p += (goal - q.p) * (rush ? 1 : .12); const [x, y, s] = lane(Math.max(q.p - q.push, -.02 - i * .001));
    q.e.style.left = x + '%'; q.e.style.top = y + '%'; q.e.style.setProperty('--s', s); q.e.hidden = !rush && goal < -.03; $('b', q.e).textContent = q.m.hp;
  });
}
function strike(hits, gone) {
  sfx.hit(); const from = gone[0] ? boxOf(gone[0].i) : null, done = new Set();
  for (const h of hits) {
    const q = marchers.find(x => x.m.id === h.id); if (!q) continue; q.push = Math.min(.05, q.push + .012); $('b', q.e).textContent = h.hp;
    if (!calm && !done.has(h.id)) { done.add(h.id); q.e.firstElementChild.animate([{ filter: 'brightness(2.2)' }, { filter: 'none' }], 260); const t = q.e.getBoundingClientRect(); if (from && t.width) floating(`img/needle.webp`, from.X, from.Y, from.c * .7, [{ transform: 'rotate(-30deg)' }, { transform: `translate(${t.left - from.X}px,${t.top - from.Y}px) rotate(-30deg)` }], { duration: 260, easing: 'ease-in' }); }
    if (!h.hp) { sfx.boom(); say(q.m.queen ? 'The Queen is beaten!' : 'Shoo!', 'cheering'); }
  }
}

/* ---------- touch: swipe a piece, or tap one and then its neighbor ---------- */
let down = null;
const cell = e => { const b = cv.getBoundingClientRect(), x = Math.floor((e.clientX - b.left) / b.width * N), y = Math.floor((e.clientY - b.top) / b.height * N); return x < 0 || y < 0 || x >= N || y >= N ? -1 : y * N + x; };
const near = (a, b) => Math.abs(a % N - b % N) + Math.abs(Math.floor(a / N) - Math.floor(b / N)) === 1;
const refuse = (a, b) => { const o = [a, b].map(i => g.grid[i]?.ob); if (o.includes('hedge')) { sfx.nope(); say('Make a match beside the hedge'); } else if (o.includes('gate')) { sfx.nope(); say('Locked! Match beside the key'); } };
const attempt = (a, b) => { if (busy) { if (L.arcade && !drill) queued = [a, b]; return; } if (drill) { const w = drill.swap; if (!w || !w.includes(a) || !w.includes(b)) { sfx.nope(); return point(); } finger(false); } const s = trySwap(g, a, b); if (s.length) play(s); else refuse(a, b); };
cv.addEventListener('pointerdown', e => {
  wake(); lastTouch = now(); hint = null; live = true; const i = cell(e); if (i >= 0) pup?.look((i % N - N * .15) / (N * .6)); if (busy && L.arcade && !drill && i >= 0 && g.status === 'play') { down = { i, x: e.clientX, y: e.clientY }; sel = null; return; } if (busy || spot || i < 0 || g.status !== 'play' || g.grid[i].ob === 'hole') return;
  if (drill && !drill.swap) return drill.tap === i ? tapDrill() : drill.tap !== undefined && sfx.nope();
  if (tool) return useTool(i);
  if (sel !== null && near(sel, i)) { const a = sel; sel = null; down = null; attempt(a, i); return; }
  sel = sel === i ? null : i; down = { i, x: e.clientX, y: e.clientY }; try { cv.setPointerCapture(e.pointerId); } catch { /* fine */ }
});
cv.addEventListener('pointermove', e => {
  if (!down || (busy && !L.arcade)) return; const dx = e.clientX - down.x, dy = e.clientY - down.y; if (Math.max(Math.abs(dx), Math.abs(dy)) < C * .32) return;
  const { x, y } = xy(down.i), side = Math.abs(dx) > Math.abs(dy), X = x + (side ? Math.sign(dx) : 0), Y = y + (side ? 0 : Math.sign(dy)), a = down.i; down = null; sel = null; live = true;
  if (X >= 0 && Y >= 0 && X < N && Y < N) attempt(a, Y * N + X);
});
for (const t of ['pointerup', 'pointercancel']) cv.addEventListener(t, () => { down = null; });
function useTool(i) {
  let steps;
  if (tool === 'swap') { if (first === null) { if (g.grid[i].k < 0) return sfx.nope(); first = i; $('#tip').textContent = 'Now tap the color you want'; return; } steps = useItem(g, 'swap', first, i); }
  else steps = useItem(g, tool, i);
  if (!steps.length) { sfx.nope(); return; }
  setTool(null); track({ item: 1 }); play(steps);
}

/* ---------- lessons: a practice board, one step at a time ---------- */
const glowing = (kind, i) => { const q = xy(i ?? 24), all = g.grid.map((_, j) => j); return kind === 'col' ? all.filter(j => j % N === q.x) : kind === 'row' ? all.filter(j => Math.floor(j / N) === q.y) : kind === 'near' || kind === 'five' ? all.filter(j => { const o = xy(j), d = kind === 'near' ? 1 : 2; return Math.abs(o.x - q.x) <= d && Math.abs(o.y - q.y) <= d; }) : kind?.startsWith('color') ? all.filter(j => g.grid[j].k === +kind[5]) : []; };
function coach(text, button, skip) {
  $('#level').classList.add('taught'); $('#teach p').textContent = text; const b = $('#teach .mini'), k = $('#teach .link'); b.hidden = !button; k.hidden = !skip; if (button) { $('span', b).textContent = button[0]; b.onclick = () => { wake(); sfx.tap(); button[1](); }; } if (skip) k.onclick = () => { wake(); skip(); };
}
const finger = on => $('#finger').toggleAttribute('hidden', !on);
function point() {                                     // a finger shows the move
  const f = $('#finger'), d = drill, el = d?.item ? $(`.it[data-k="${d.item}"]`) : null; if (!d || (!d.swap && d.tap === undefined && !el)) { finger(false); return; }
  const base = $('#level').getBoundingClientRect(), mid = i => { const { X, Y, c } = boxOf(i); return [X + c / 2 - base.left, Y + c / 2 - base.top]; }; let a, b;
  if (el) { const r = el.getBoundingClientRect(); a = b = [r.left + r.width / 2 - base.left, r.top + r.height / 2 - base.top]; } else if (d.swap) { a = mid(d.swap[0]); b = mid(d.swap[1]); } else a = b = mid(d.tap);
  finger(true); f.getAnimations().forEach(x => x.cancel()); const T = ([x, y], s = 1) => `translate(${x}px,${y}px) scale(${s})`; f.style.transform = T(a);
  f.animate(a === b ? [{ transform: T(a, 1.15) }, { transform: T(a, .92), offset: .5 }, { transform: T(a, 1.15) }] : [{ transform: T(a, 1.15), opacity: 0 }, { transform: T(a), opacity: 1, offset: .2 }, { transform: T(b), opacity: 1, offset: .7 }, { transform: T(b), opacity: 0 }], { duration: a === b ? 1000 : 1700, iterations: Infinity });
}
function begin(queue, then) {                          // teaches each lesson in turn, then goes on
  const key = queue[0], start1 = key && practice(key); if (!start1) { drill = null; $('#level').classList.remove('taught'); finger(false); return then(); }
  drill = { key, step: -1, queue, then }; g = start1; L = g.level; left = whole = 0; spot = null; setTool(null); load(); face('happy'); busy = true; const me = alive; setTimeout(() => { if (me === alive) { busy = false; forward(); } }, 620);
}
function forward() {
  const d = drill, l = LESSONS[d.key], s = l.steps[++d.step], skip = () => { S.seen['t:' + d.key] = 1; save(); alive++; begin(d.queue.slice(1), d.then); };
  Object.assign(d, { swap: null, tap: undefined, item: null, glow: [], focus: null }); live = true;
  if (!s) { S.seen['t:' + d.key] = 1; save(); setTool(null); hud(); face('cheering', 1600); sfx.home(); finger(false); return coach(l.end, [d.queue.length > 1 ? 'Next' : 'Got it', skip]); }
  d.swap = s.swap || null; d.tap = s.tap; d.first = s.first; d.item = s.item || null; d.glow = glowing(s.glow, s.need?.i ?? s.tap); if (d.item) tool = null; hud();
  const cells = s.swap ? [...s.swap, ...pals(s.swap)] : s.tap !== undefined ? [s.tap, ...d.glow] : []; d.focus = [...cells, ...d.glow, ...g.grid.flatMap((p, i) => p.ob && s.swap ? [i] : [])]; coach(s.say, null, skip); point();
}
const pals = ([a, b]) => { const h = copy(g, { moths: [] }); const c = act(h, '', { swap: [a, b] }).find(x => x.type === 'clear'); return (c?.gone || []).filter(x => !x.p.ob).map(x => x.i).filter(i => c.fx.every(f => f.kind === 'rustle') || g.grid[i].k === g.grid[a].k).slice(0, 9); };   // the pieces that will line up
function tapDrill() { const d = drill, s = LESSONS[d.key].steps[d.step], steps = act(g, d.key, s); sfx.tap(); if (!steps.length) return forward(); finger(false); tool = null; hud(); play(steps); }
// She made something special by chance, before its lesson: stop and point it out
function meet() {
  if (L.practice || L.arcade) return;
  const i = g.grid.findIndex(p => { const k = kindOf(p); return k && !S.seen['t:' + k] && !S.seen['m:' + k]; }); if (i < 0) return; const p = g.grid[i], k = kindOf(p); S.seen['m:' + k] = 1; save();
  const cells = p.sp === 'star' ? [i] : glowing(p.sp === 'h' ? 'row' : p.sp === 'v' ? 'col' : 'near', i); spot = { cells, focus: [i, ...cells] }; hint = null; live = true; sfx.unlock(); face('surprised', 1600);
  coach({ needle: 'A golden needle, from 4 in a row! Match it with 2 more of its color to clear this line.', pin: 'A pincushion, from an L or T shape! Match it with 2 more of its color for a big blast.', star: 'A quilt star, from 5 in a row! Swap it with any piece to clear all of that color.' }[k], ['Got it', () => { spot = null; $('#level').classList.remove('taught'); live = true; lastTouch = now(); }]);
}
const kindOf = p => p.ob ? null : p.sp === 'h' || p.sp === 'v' ? 'needle' : p.sp;
export function book() {                               // everything she has met, to look up or practice again
  const from = screen === 'level' && g?.status === 'play' && !drill ? L.n : 0, list = Object.entries(LESSONS).filter(([k, l]) => S.seen['t:' + k] || S.seen['m:' + k] || (l.at && l.at <= nextLevel()));
  card(`<h2>How to play</h2><div class="book">${list.map(([k, l]) => `<div><img src="img/${l.pic}.webp" alt=""><p><b>${l.name}</b>${l.line}</p><button class="mini cloth" data-l="${k}" aria-label="Practice: ${l.name}"><span>Try</span></button></div>`).join('')}</div><p class="small">New things join this list as you reach them.</p>${big('go', from ? 'Keep playing' : 'Close')}`, { dismiss: true });
  $('#go').onclick = close; $$('#card [data-l]').forEach(b => { b.onclick = () => { wake(); sfx.tap(); if (from) keep(); go('level', { drill: b.dataset.l, from }); }; });
}

/* ---------- cards ---------- */
const goalRow = o => `<div class="row">${(L.boss ? [['moth', g.moths.filter(m => m.hp > 0).length]] : Object.entries(o)).map(([k, v]) => `<div><img src="img/${pic(k)}.webp" alt="${label(k)}">${v || '✓'}</div>`).join('')}</div>`;
const asks = l => `<ul class="asks">${['Win', 'Use no items', `Finish with ${spareWords(l)}`].map(t => `<li><img src="img/gold-star.webp" alt="Star:">${t}</li>`).join('')}</ul>`;
function newStars() {                                  // once, for anyone who played when stars came from points
  S.seen.three = 1; save(); const row = (b, t) => `<li><img src="img/gold-star.webp" alt=""><span><b>${b}</b>${t}</span></li>`;
  card(`<h2>New ways to win stars</h2><p>No more points! Each star asks for one thing:</p><ul class="asks tall">${row('Win', ' the level')}${row('Use no items', ' along the way')}${row('Finish early', ', with moves or seconds left')}</ul><p>You keep every star you have won.</p>${big('go', 'Lovely')}`);
  $('#go').onclick = () => { wake(); start(); };
}
function start() {
  if (L.arcade) { say(L.time ? 'Go, go, go!' : 'Take your time', 'cheering'); return; }
  if (!S.seen.three && Object.keys(S.stars).length) return newStars(); S.seen.three = 1;
  const A = L.fest ? null : areaOf(L.n), arrive = A && L.n % 10 === 1; if (arrive) sfx.home();
  card(`${arrive ? `<div class="arrive" style="background-image:url(img/place/map-${A.place}.webp)"><span class="cloth"><span>Welcome to ${A.name}</span></span></div>` : ''}<h2>${nameOfLevel(L)}${A && !arrive ? `<small>${A.name}</small>` : ''}</h2><p>${L.boss ? `Chase off the moths in ${L.time} seconds` : L.time ? `Collect these in ${L.time} seconds` : `Collect these in ${L.moves} moves`}</p>${goalRow(L.goals)}${asks(L)}<p>${L.tip || (L.twist === 'wind' ? 'The wind turns every few moves. Watch the arrows.' : L.boss ? L.queen ? 'The Queen is back, and she brought friends!' : 'Every match knocks the first moth back.' : L.hard ? 'This one is tricky. Take your time.' : 'Match 4 or more to make something special.')}</p>${big('go', 'Play')}<button class="link" id="tomap">${L.fest ? 'Back to the festival' : 'Back to the map'}</button>`);
  $('#go').onclick = () => { wake(); close(); say(L.boss ? 'Not my dresses!' : "Let's sew!", L.boss ? 'surprised' : 'happy'); }; $('#tomap').onclick = () => { drop0(); away(); };
}
const drop0 = () => { S.game = null; save(); };
// The card after a win: each star with what it asked for
export const starCard = (l, on, spared) => `<div class="row stars told" role="group" aria-label="${on.filter(Boolean).length} of 3 stars">${['You won', 'No items', spareWords(l)].map((t, i) => `<div><img src="img/gold-star.webp" alt="${on[i] ? 'Won:' : 'Missed:'}"><small>${t}</small></div>`).join('')}</div>`;
export const lightStars = on => { let k = 0; $$('.stars img').forEach((e, i) => { if (on[i]) { const j = k++; setTimeout(() => { e.classList.add('lit'); sfx.star(j); }, 450 + j * 350); } }); };
export function pause() {
  if (busy || drill || spot || cardOpen() || g.status !== 'play') return; setTool(null);
  card(`<h2>Paused</h2><div class="how"><img src="img/needle.webp" alt=""><span><b>4 in a row:</b> a needle clears a whole line</span><img src="img/pin0.webp" alt=""><span><b>L or T shape:</b> a pincushion blasts all around it</span><img src="img/star.webp" alt=""><span><b>5 in a row:</b> a quilt star clears one color</span></div>${big('go', 'Keep playing')}<button class="link" id="howto">How everything works</button><div class="links"><button class="link" id="mute"></button><button class="link" id="again">Start over</button><button class="link" id="tomap">Leave</button></div>`);
  $('#howto').onclick = book; const m = () => { $('#mute').textContent = S.muted ? 'Sound on' : 'Sound off'; }; m(); $('#mute').onclick = () => { setMuted(!S.muted); m(); };
  $('#go').onclick = () => { wake(); close(); }; $('#again').onclick = () => { fresh(); close(); }; $('#tomap').onclick = away;
}
$('#menu').onclick = pause;
const away = () => go(L.arcade ? 'games' : L.fest ? 'festival' : 'map');
function bell() {                                      // the Clock Tower is over
  g.status = 'over'; face('cheering'); alive++; const stars = L.stars.filter(s => g.score >= s).length, n = L.n; track({ clock: 1 }); results(L.arcade, { title: L.time ? 'Ding, ding, ding!' : 'Nicely matched!', score: g.score, stars, need: L.stars, again: () => go('level', n) });
}
function finish() { sfx.win(); alive++; (L.fest ? festWon : reward)(L, { on: starsOf(g), spared: Math.floor(g.spared), stars: starsFor(g), prizes: Math.floor(g.prizes) }); }
function lost() {
  if (L.arcade) return bell();
  const rang = g.rang, n = g.counted ? S.losses[L.n] || 1 : (S.losses[L.n] || 0) + 1, help = n >= 3 && !g.helped, gift = n >= 5 && !g.counted; g.counted = true; S.losses[L.n] = n; if (gift) { S.items.puff++; } S.game = null; save(); sfx.lose(); face('worried');
  const sum = o => Object.values(o).reduce((a, b) => a + b, 0), close1 = !L.boss && !rang && sum(g.goals) <= sum(L.goals) * .25;
  card(`${help || gift ? '<img class="host" src="img/fox.webp" alt="The fox">' : ''}${help ? '<p>The fox found you something!</p>' : ''}<h2>${L.boss ? 'They got past!' : close1 ? 'So close!' : g.rang ? 'The clock rang!' : L.time ? "Time's up" : 'Out of moves'}</h2><p>${L.boss ? 'All your clothes are safe. Still to chase off:' : 'Still to collect'}</p>${goalRow(g.goals)}${help ? big('more', L.time ? '15 more seconds, free' : '5 more moves, free') : ''}${gift ? '<p>The fox left you an extra Powder Puff.</p>' : ''}${help ? '<button class="link" id="go">Try again</button>' : big('go', 'Try again')}<button class="link" id="tomap">${L.fest ? 'Back to the festival' : 'Back to the map'}</button>`);
  if (help) $('#more').onclick = () => { g.helped = true; g.items = { ...S.items }; close(); const s = addMoves(g, 5); if (L.time) { left = 15; whole = Math.max(whole, 15); g.timeLeft = 15; clock(); } hud(); face(); keep(); play(s); };
  $('#go').onclick = () => { fresh(); close(); }; $('#tomap').onclick = away;
}

/* ---------- starting, and coming back to a level in progress ---------- */
function keep() { if (L.practice) return; if (g.status !== 'play' || L.arcade) { save(); return; } const { level, rng, ...rest } = g; S.game = { ...rest, n: g.n, lv: L.n, left }; save(); }
function fresh() { g = createGame(L); g.items = { ...S.items }; left = L.time || 0; whole = left; web = 0; setTool(null); load(); keep(); }
function load() {
  party = 0; skip = false; $('#tip').hidden = true; $('#tip').classList.remove('skip'); $('#level').classList.toggle('taught', !!drill); finger(false); spot = null; alive++; busy = false; shown = {}; sprites.clear(); fxs = []; dots = []; texts = [];
  N = g.n; place = L.fest ? 'night' : L.arcade ? 'village' : L.practice ? place : areaOf(L.n)?.place || 'village'; const look = LOOK[place]; Object.entries({ '--b0': look[2], '--b1': look[3], '--deep': look[4] }).forEach(([k, v]) => document.body.style.setProperty(k, v)); document.body.dataset.place = L.arcade || L.fest ? '' : place; document.body.style.setProperty('--place', `url(${new URL(`img/place/${place}.webp`, document.baseURI)})`);
  settle1(); g.grid.forEach((p, i) => { if (p.ob === 'gate') return; const s = sprites.get(p.id), { y } = xy(i); s.y = y - N; tween(s, { y }, 480, drop, (N - y) * 30); });
  $('#score').classList.toggle('points', !!L.arcade); $('#three').innerHTML = L.arcade || L.practice ? '' : starWords(L).map((t, i) => `<li class="${i ? 'on' : ''}"><img src="img/gold-star.webp" alt="Star:"><span>${t}</span></li>`).join('');
  $('#level h1 span').textContent = nameOfLevel(L); document.body.dataset.fest = L.fest ? 1 : ''; $('#moves span').textContent = L.time ? 'Seconds' : 'Moves'; $('#ring').toggleAttribute('hidden', !L.time); $('#ring .go').style.strokeDasharray = RING;
  fever = hot = 0; queued = null; $('#items').hidden = !!L.arcade; $('#rush').hidden = !L.arcade; rush();
  $('#aims li b') && $('#aims ul').replaceChildren(); $('#moves b').textContent = ''; if (!drill) setGoals(); else { $('#aims>div').firstChild.data = 'Goals'; $('#aims ul').replaceChildren(); } if (L.time) clock(); setMoths(); hud(); face(); lastTouch = tick = now(); setTimeout(size);
}
const sound = (o, n) => o?.grid?.length === LEVELS[n].size ** 2 && o.lv === n && o.dir !== undefined && (LEVELS[n].boss || Object.keys(o.goals).join() === Object.keys(LEVELS[n].goals).join()) && o.grid.every(p => p && Number.isInteger(p.id)) && o.status === 'play' && Array.isArray(o.moths) && (LEVELS[n].time ? o.left > 0 : o.moves > 0);
define('level', async n => {
  drill = null; $('#say').classList.remove('on');
  if (n?.drill) { mira.show($('#mira')).then(p => { pup = p; }); return begin([n.drill], () => n.from ? go('level', n.from) : go('home')); }
  L = LEVELS[n]; const old = S.game; $('#say').classList.remove('on');
  if (sound(old, n)) {                                  // new pieces must never reuse a saved id, so saved ones move to negative numbers
    g = { ...old, level: L, rng: Math.random, items: { ...S.items }, grid: old.grid.map((p, i) => ({ ...p, id: -1 - i })) }; left = old.left; whole = L.time || 0; web = 0; load(); say('Welcome back!', 'happy');
    if (L.time) card(`<h2>${nameOfLevel(L)}</h2><p>Your clock is waiting at ${Math.ceil(left)} seconds.</p>${big('go', 'Keep going')}`), $('#go').onclick = () => { wake(); close(); };
  } else { const real = () => { L = LEVELS[n]; fresh(); start(); }, q = due(L, S.seen); if (q.length) { mira.show($('#mira')).then(p => { pup = p; }); begin(q, real); } else real(); }
  pup = await mira.show($('#mira')); face();
}, () => { alive++; busy = false; tool = null; const was = drill; drill = spot = null; $('#level').classList.remove('taught'); if (!was && g?.status === 'play' && S.game) keep(); });
document.addEventListener('visibilitychange', () => { if (document.hidden && screen === 'level' && !drill && g?.status === 'play' && !busy && S.game) keep(); });
addEventListener('resize', () => { if (drill && !busy) setTimeout(point, 60); });
requestAnimationFrame(draw);
export const dev = { get drill() { return drill; }, get spot() { return spot; }, get g() { return g; }, get busy() { return busy; }, play, legalMoves, trySwap, useItem, say, hud, setLeft: v => { left = v; }, get L() { return L; } };
