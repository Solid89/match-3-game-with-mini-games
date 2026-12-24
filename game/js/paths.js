// Garden Paths: drag blocks to the gates of their color.
import { S, save } from './save.js'; import { PATHS } from './paths-data.js'; import { reach, gateFor, glide, route, occupied } from './paths-rules.js'; import { $, $$, calm, define, go, sfx, wake, card, big, close, toast } from './ui.js'; import { giveItems, itemRow } from './rewards.js'; import { track } from './track.js';
const COLOR = ['#e0557f', '#e39a2b', '#1f8a88', '#3a8fd8', '#9a4fb0'], NAME = ['pink', 'amber', 'teal', 'blue', 'purple']; let n = -1, P, bs, slides, u, done, drag = null, t0 = 0, spentMs = 0, past = [];
const lot = $('#lot'), open = i => i === 0 || S.paths[i - 1] || S.paths[i];
function list() {
  n = -1; $('#pathlist').hidden = false; $('#pathplay').hidden = true; $('#paths h1 span').textContent = 'Garden Paths';
  $('#pathlist .grid').innerHTML = PATHS.map((p, i) => { const b = S.paths[i]; return `<button class="plot cream${open(i) ? '' : ' locked'}" data-i="${i}" ${open(i) ? '' : 'disabled'} aria-label="Garden ${i + 1}${b ? `, best ${b.s} slides` : ''}"><span><b>${i + 1}</b>${b ? `<small>${b.s} slides<br>${clock(b.t)}</small>` : open(i) ? '<small>New</small>' : '<small>Locked</small>'}${b && b.s <= p.best ? '<img src="img/gold-star.webp" alt="">' : ''}</span></button>`; }).join('');
  $$('#pathlist .plot').forEach(b => { b.onclick = () => { wake(); sfx.tap(); begin(+b.dataset.i); }; });
}
const clock = ms => { const s = Math.round(ms / 1000); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };
function begin(i) {
  n = i; P = PATHS[i]; bs = P.blocks.map(b => ({ ...b })); slides = 0; done = false; past = []; spentMs = 0; t0 = 0; $('#pathlist').hidden = true; $('#pathplay').hidden = false; $('#paths h1 span').textContent = 'Garden ' + (i + 1);
  lot.style.setProperty('--w', P.w); lot.style.setProperty('--rows', P.h); const cell = (x, y, c = '') => `<i class="tile ${c}" style="--x:${x};--y:${y}"></i>`; let h = '';
  for (let y = 0; y < P.h; y++) for (let x = 0; x < P.w; x++) h += cell(x, y); h += P.walls.map(([x, y]) => `<i class="bush" style="--x:${x};--y:${y}"></i>`).join('');
  h += P.gates.map((g, j) => `<i class="gate ${g.side}${g.lock ? ' lock' : ''}" data-g="${j}" style="--at:${g.at};--len:${g.len};--c:${COLOR[g.k]}" role="img" aria-label="${NAME[g.k]} gate${g.lock ? ', locked' : ''}"><img src="img/p${g.k}.webp" alt="">${g.lock ? '<svg viewBox="0 0 24 24"><path d="M6 11h12v9H6zM8.5 11V8a3.5 3.5 0 0 1 7 0v3"/></svg>' : ''}</i>`).join('');
  h += bs.map((b, j) => `<button class="block" data-b="${j}" style="--x:${b.x};--y:${b.y};--bw:${b.w};--bh:${b.h};--c:${COLOR[b.k]}" aria-label="${NAME[b.k]} block${b.key ? ' with a key' : ''}${b.only ? b.only === 'x' ? ', moves side to side' : ', moves up and down' : ''}"><span><img src="img/${b.key ? 'key' : 'p' + b.k}.webp" alt="">${b.only ? `<svg class="way ${b.only}" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7l-3.500 5L4 17M20 7l3.500 5L20 17"/></svg>` : ''}</span></button>`).join('');
  lot.innerHTML = h; $$('.block', lot).forEach(e => hook(e, +e.dataset.b)); tell(); lock(); if (S.seen.paths) oneWay();
  if (!S.seen.paths) { S.seen.paths = 1; save(); card(`<img class="host" src="img/garden.webp" alt=""><h2>Garden Paths</h2><p>Drag each block any way you like, around corners too. Bring it to the gate of its own color and the gate pulls it through.</p><div class="row"><img src="img/key.webp" alt="Key"><img src="img/gate.webp" alt="Gate"></div><p>A locked gate opens when the block with the key goes home.</p>${big('go', 'Play')}`); $('#go').onclick = () => { wake(); close(); }; }
}
function oneWay() { if (S.seen.oneway || !P.blocks.some(b => b.only)) return; S.seen.oneway = 1; save(); card(`<h2>One-way blocks</h2><div class="row ways"><i style="--c:${COLOR[2]}"><img src="img/p2.webp" alt=""><svg class="way x" viewBox="0 0 24 24"><path d="M4 7l-3.500 5L4 17M20 7l3.500 5L20 17"/></svg></i><i style="--c:${COLOR[0]}"><img src="img/p0.webp" alt=""><svg class="way y" viewBox="0 0 24 24"><path d="M4 7l-3.500 5L4 17M20 7l3.500 5L20 17"/></svg></i></div><p>A block with arrows only moves the way its arrows point. Blocks without arrows still go anywhere.</p>${big('go', 'Play')}`); $('#go').onclick = () => { wake(); close(); }; }
const tell = () => { $('#slides').textContent = slides; $('#par').textContent = P.best; $('#undo').disabled = !past.length; };
const lock = () => { const shut = bs.some(b => b.key && !b.out); P.gates.forEach((g, j) => { if (g.lock) $(`[data-g="${j}"]`, lot).classList.toggle('lock', shut); }); };
const setAt = (e, x, y) => { e.style.setProperty('--x', x); e.style.setProperty('--y', y); };
const letGo = e => { drag = null; e.classList.remove('held'); $$('.want', lot).forEach(q => q.classList.remove('want')); };
// The gate draws the block in: the cloth slides under the gate, and whatever has passed the gate is hidden
function pull(e, b, g) {
  const gate = $(`[data-g="${P.gates.indexOf(g)}"]`, lot), [dx, dy, side] = { t: [0, -1, 0], r: [1, 0, 1], b: [0, 1, 2], l: [-1, 0, 3] }[g.side]; e.classList.add('going'); if (calm) { e.classList.add('gone'); return; }
  const mid = Math.abs(gate.offsetLeft + gate.offsetWidth / 2 - (dx > 0 ? lot.clientWidth : 0)) * !!dx + Math.abs(gate.offsetTop + gate.offsetHeight / 2 - (dy > 0 ? lot.clientHeight : 0)) * !!dy, L = (dx ? e.offsetWidth : e.offsetHeight) + mid;
  e.style.clipPath = `inset(${[0, 1, 2, 3].map(s => -(s === side ? mid : 12) + 'px').join(' ')})`;
  const a = e.firstElementChild.animate([{ transform: 'none' }, { transform: `translate(${dx * L}px,${dy * L}px)` }], { duration: 330 + 70 * Math.max(b.w, b.h), delay: 90, easing: 'cubic-bezier(.5,0,.75,.6)', fill: 'both' }); a.onfinish = () => { e.classList.add('gone'); a.cancel(); };
  gate.animate([{ transform: 'none', filter: 'brightness(1)' }, { transform: 'scale(1.1)', filter: 'brightness(1.35)', offset: .35 }, { transform: 'scale(1.06)', filter: 'brightness(1.25)', offset: .75 }, { transform: 'none', filter: 'brightness(1)' }], { duration: 620 });
}
function hook(e, i) {
  e.onpointerdown = v => { if (done || bs[i].out || drag) return; wake(); t0 ||= performance.now(); u = lot.clientWidth / P.w; drag = { i, id: v.pointerId, x: v.clientX, y: v.clientY, o: occupied(P, bs, i), from: [bs[i].x, bs[i].y], pos: [bs[i].x, bs[i].y], at: [bs[i].x, bs[i].y] }; e.setPointerCapture(v.pointerId); e.classList.add('held'); $$('.gate', lot).forEach(q => q.classList.toggle('want', P.gates[+q.dataset.g].k === bs[i].k && !q.classList.contains('lock'))); };
  e.onpointermove = v => {
    if (!drag || drag.i !== i || drag.id !== v.pointerId) return; const b = bs[i], want = [drag.from[0] + (v.clientX - drag.x) / u, drag.from[1] + (v.clientY - drag.y) / u]; let pos = glide(P, drag.o, b, drag.pos, want);
    const cell = q => [Math.max(0, Math.min(P.w - b.w, Math.round(q[0]))), Math.max(0, Math.min(P.h - b.h, Math.round(q[1])))];
    if (Math.hypot(pos[0] - want[0], pos[1] - want[1]) > .8) { const a = cell(pos), z = cell(want), way = route(P, drag.o, b, a, z); if (way) { for (const q of way) pos = glide(P, drag.o, b, pos, q); pos = glide(P, drag.o, b, pos, want); } }     // there is a way around, so it takes it
    drag.pos = pos; const at = drag.at = cell(pos); setAt(e, ...pos);
    if (Math.hypot(v.clientX - drag.x, v.clientY - drag.y) > 8 && Math.abs(pos[0] - at[0]) < .3 && Math.abs(pos[1] - at[1]) < .3 && gateFor(P, bs, b, ...at)) { letGo(e); drop(i, at); }     // close enough: its gate takes it from her
  };
  const up = v => { if (!drag || drag.i !== i || drag.id !== v.pointerId) return; const at = drag.at; letGo(e); drop(i, at); }; e.onpointerup = up; e.onpointercancel = up;
  e.onkeydown = v => { const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[v.key]; if (!d || done || bs[i].out) return; v.preventDefault(); t0 ||= performance.now(); const at = [bs[i].x + d[0], bs[i].y + d[1]]; if (reach(P, bs, i).some(s => s[0] === at[0] && s[1] === at[1])) drop(i, at); else sfx.nope(); };
}
function drop(i, [x, y]) {
  const e = $(`[data-b="${i}"]`, lot), b = bs[i], g = gateFor(P, bs, b, x, y); setAt(e, x, y);
  if (x === b.x && y === b.y && !g) return; past.push(bs.map(q => ({ ...q }))); bs[i] = { ...b, x, y }; slides++;
  if (g) { bs[i].out = true; pull(e, b, g); b.key ? sfx.unlock() : sfx.match(bs.filter(q => q.out).length); lock(); if (b.key) toast('Click! The gate is open'); } else sfx.swap();
  tell(); if (bs.every(q => q.out)) { done = true; spentMs = performance.now() - t0; setTimeout(finish, 900); }
}
function finish() {
  if (n < 0) return; const i = n, old = S.paths[i], neat = slides <= P.best; S.paths[i] = { s: Math.min(slides, old?.s ?? 1e9), t: Math.min(spentMs, old?.t ?? 1e9) }; const got = giveItems((old ? 0 : 1) + (neat && !(old && old.s <= P.best) ? 1 : 0)); track({ garden: 1, neat: neat && !(old && old.s <= P.best) ? 1 : 0 }); sfx.win(); const last = i === PATHS.length - 1;
  card(`<img class="host" src="img/garden.webp" alt=""><h2>${neat ? 'Perfectly done!' : 'All home!'}</h2><p>${slides} slides in ${clock(spentMs)}<br>${neat ? 'As neat as can be' : `A gold star for ${P.best} slides or fewer`}</p>${itemRow(got)}${big('go', last ? 'All gardens' : 'Next garden')}<div class="links"><button class="link" id="again">Play again</button><button class="link" id="all">All gardens</button></div>`);
  $('#go').onclick = () => { close(); last ? list() : begin(i + 1); }; $('#again').onclick = () => { close(); begin(i); }; $('#all').onclick = () => { close(); list(); };
}
$('#undo').onclick = () => { if (!past.length || done) return; bs = past.pop(); slides--; bs.forEach((b, i) => { const e = $(`[data-b="${i}"]`, lot); if (!b.out) { e.firstElementChild.getAnimations().forEach(a => a.cancel()); e.style.clipPath = ''; } e.classList.toggle('gone', !!b.out); e.classList.toggle('going', !!b.out); if (!b.out) setAt(e, b.x, b.y); }); sfx.tap(); tell(); lock(); };
$('#redo').onclick = () => begin(n); $('#paths .back').onclick = () => { if (n >= 0) list(); else go('games'); };
define('paths', list, () => { drag = null; n = -1; });
export const dev = { get P() { return P; }, get bs() { return bs; }, begin, drop };
