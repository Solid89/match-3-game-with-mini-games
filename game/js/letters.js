// Secret Letters: tap a square, then the letter you think it is. Every square with that number fills in.
import { S, save } from './save.js'; import { $, $$, calm, define, go, sfx, wake, card, big, close, cardOpen, screen, toast } from './ui.js'; import { giveItems, itemRow } from './rewards.js'; import { track } from './track.js';
import { NOTES, letter, isLetter, mostUseful, starsFor } from './letters-rules.js'; import { clockOf, starBar } from './games.js';
let L = null, found = [], miss = 0, hints = 0, ms = 0, pick = null, done = false, tut = -1, tried = {}, last = 0; const open = i => i === 0 || S.letters[i - 1] || S.letters[i], page = $('#note');
const KEYS = ['QWERTYUIOP', 'ASDFGHJKL', 'ZXCVBNM'];
$('#keys').innerHTML = KEYS.map((r, i) => `<div>${[...r].map(c => `<button data-c="${c}">${c}</button>`).join('')}${i === 2 ? '<button id="lhint" aria-label="Hint"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 18h6M10 21h4M8.500 15a6.500 6.500 0 1 1 7 0c-.8.6-1 1.300-1 2h-5c0-.7-.2-1.400-1-2z"/></svg>Hint</button>' : ''}</div>`).join('');
function list() {
  L = null; $('#letters').classList.remove('play'); $('#letters h1 span').textContent = 'Secret Letters'; $('#lettergrid').innerHTML = NOTES.map((_, i) => { const b = S.letters[i], now = !b && open(i); return `<button class="wax${b ? ' read' : now ? ' now' : ''}" data-i="${i}" ${open(i) ? '' : 'disabled'} aria-label="Letter ${i + 1}${b ? `, solved, ${b.s} stars` : now ? '' : ', locked'}"><b>${i + 1}</b>${b ? starBar(b.s) : ''}</button>`; }).join('');
  $$('#lettergrid button').forEach(b => { b.onclick = () => { wake(); sfx.tap(); begin(+b.dataset.i); }; }); $('#lettergrid .now')?.scrollIntoView({ block: 'center' });
}
// As big as the paper allows: it is narrower at the top, and the rows sit around its middle
function zoom(rows) { const R = rows.length, wide = r => r.reduce((a, w) => a + [...w].reduce((q, c) => q + (isLetter(c) ? 1 : .4), 0), 0) + (r.length - 1) * .6; return Math.min(1.4, 5.1 / R, ...rows.map((r, k) => (55 + 28 * (.52 + (k - R / 2) * .14)) / 6.3 / wide(r))); }
function begin(i) {
  L = letter(i); const k = S.letter?.i === i ? S.letter : null; found = [...L.given]; if (k) found = [...new Set([...found, ...[...String(k.f || '')].filter(c => L.kinds.includes(c))])]; miss = +k?.m || 0; hints = +k?.h || 0; ms = +k?.ms || 0; done = false; tried = {}; pick = null; last = performance.now();
  page.classList.remove('sealed');   $('#letters').classList.add('play'); $('#letters h1 span').textContent = 'Letter ' + (i + 1); page.style.setProperty('--z', zoom(L.rows)); page.innerHTML = L.rows.map(r => `<div class="line">${r.map(w => `<span class="word">${[...w].map(c => isLetter(c) ? `<button class="sq" data-n="${L.code[c]}"><b></b><i>${L.code[c]}</i></button>` : `<span class="dot2">${c}</span>`).join('')}</span>`).join('')}</div>`).join('') + '<p id="signed"></p>';
  $$('.sq', page).forEach(b => { b.onclick = () => { if (done) return; wake(); const c = cOf(b.dataset.n); if (found.includes(c)) return; pick = c; sfx.tap(); if (tut === 0) teach(1); show(); }; });
  tut = S.seen.letters ? -1 : 0; if (tut < 0) next(); show(); teach(tut);
}
const cOf = n => L.kinds.find(c => L.code[c] === +n), left = () => L.kinds.filter(c => !found.includes(c));
function next(from) {                                  // on to the first empty square after this one
  const order = [...L.text.toUpperCase()].filter(isLetter), i = from === undefined ? 0 : order.indexOf(from); pick = [...order.slice(i), ...order.slice(0, i)].find(c => !found.includes(c)) || null;
}
function show() {
  $$('.sq', page).forEach(b => { const c = cOf(b.dataset.n), ok = found.includes(c); $('b', b).textContent = ok ? c : ''; b.classList.toggle('ok', ok); b.classList.toggle('given', L.given.includes(c)); b.classList.toggle('on', c === pick && !done); b.setAttribute('aria-label', ok ? c : `Number ${b.dataset.n}, empty`); });
  $$('#keys [data-c]').forEach(b => { const c = b.dataset.c; b.disabled = done || found.includes(c); b.classList.toggle('no', !!pick && !!tried[pick]?.includes(c)); }); $('#lhint').disabled = done || !left().length;
  $('#slips').innerHTML = starBar(starsFor(miss, hints)); $('#lettertime').textContent = clockOf(ms);
}
function teach(n) {                                    // the first letter explains itself
  tut = n; const e = $('#nudge'); e.hidden = n < 0; if (n >= 0) e.textContent = ['Every number stands for one letter. Tap an empty square.', 'What could that word be? Tap the letter that fits.', 'Yes! Every square with that number filled in too. Finish the letter!'][n];
}
function guess(c) {
  if (!L || done || found.includes(c)) return; wake(); if (!pick) { sfx.nope(); return toast('Tap an empty square first'); }
  if (c === pick) return fill(c); if (tried[pick]?.includes(c)) return sfx.nope(); (tried[pick] ??= []).push(c); miss++; sfx.nope(); $$('.sq.on', page).forEach(b => !calm && b.animate([{ transform: 'none' }, { transform: 'translateX(-.8cqw)' }, { transform: 'translateX(.8cqw)' }, { transform: 'none' }], 200)); keep(); show();
}
function fill(c) {
  found.push(c); sfx.match(Math.min(6, found.length - L.given.length)); next(c); keep(); show(); $$(`.sq[data-n="${L.code[c]}"]`, page).forEach((b, j) => !calm && b.firstElementChild.animate([{ transform: 'scale(0) rotate(-20deg)' }, { transform: 'scale(1.35)', offset: .6 }, { transform: 'none' }], { duration: 340, delay: j * 60, fill: 'backwards' }));
  if (tut === 1) { teach(2); S.seen.letters = 1; save(); setTimeout(() => tut === 2 && teach(-1), 4200); } if (!left().length) solved();
}
function solved() {
  done = true; teach(-1); S.seen.letters = 1; const i = L.i, old = S.letters[i], s = starsFor(miss, hints), first = !old; S.letters[i] = { s: Math.max(s, old?.s || 0), t: Math.min(ms, old?.t ?? 1e12) }; S.letter = null; const got = giveItems((first ? 1 : 0) + (s === 3 && (old?.s || 0) < 3 ? 1 : 0)), end = i === NOTES.length - 1, text = L.text, from = L.from; track({ letter: 1 }); show(); page.classList.add('sealed'); $('#signed').textContent = from; sfx.home(); const me = L;
  if (!calm) $$('.sq', page).forEach((b, j) => b.animate([{ transform: 'none' }, { transform: 'translateY(-1.6cqw)' }, { transform: 'none' }], { duration: 380, delay: 200 + j * 28 }));
  setTimeout(() => { if (L !== me) return; sfx.win(); card(`<h2>You cracked it!</h2><blockquote>${text}<small>${from}</small></blockquote><div class="row stars" role="img" aria-label="${s} of 3 stars">${'<img src="img/gold-star.webp" alt="">'.repeat(3)}</div><p>${clockOf(ms)}${old && ms <= old.t ? ', a new best!' : ''}</p>${itemRow(got)}${big('go', end ? 'All letters' : 'Next letter')}<div class="links"><button class="link" id="all">All letters</button></div>`); $$('.stars img').slice(0, s).forEach((e, k) => setTimeout(() => { e.classList.add('lit'); sfx.star(k); }, 450 + k * 350)); $('#go').onclick = () => { close(); end ? list() : begin(i + 1); }; $('#all').onclick = () => { close(); list(); }; }, calm ? 700 : 1700);
}
const keep = () => { if (L && !done) { S.letter = { i: L.i, f: found.join(''), m: miss, h: hints, ms: Math.round(ms) }; save(); } };
$('#lhint').onclick = () => { if (!L || done) return; wake(); if (!pick) pick = mostUseful(L, found); hints++; if (tut === 0) tut = 1; fill(pick); };
$$('#keys [data-c]').forEach(b => { b.onclick = () => guess(b.dataset.c); });
document.addEventListener('keydown', e => { if (screen === 'letters' && L && !cardOpen() && !e.metaKey && !e.ctrlKey && !e.altKey && /^[a-z]$/i.test(e.key)) guess(e.key.toUpperCase()); });
setInterval(() => { const t = performance.now(), d = Math.min(1000, t - last); last = t; if (screen !== 'letters' || !L || done || cardOpen() || document.hidden) return; ms += d; $('#lettertime').textContent = clockOf(ms); }, 250);
$('#letters .back').onclick = () => { sfx.tap(); if (L) { keep(); list(); } else go('games'); };
document.addEventListener('visibilitychange', () => document.hidden && keep());
define('letters', () => { page.classList.remove('sealed'); list(); }, () => { keep(); L = null; });
export const dev = { get L() { return L; }, begin, guess, get pick() { return pick; }, left, get done() { return done; } };
