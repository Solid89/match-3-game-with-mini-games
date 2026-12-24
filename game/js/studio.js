// Repairing the sewing studio: each repair sews one part of the restored painting into the broken one, in the finish she picks.
import { S, save, starCount } from './save.js'; import { $, $$, calm, define, sfx, wake, card, big, close, toast } from './ui.js'; import { giveItems, itemRow } from './rewards.js'; import { track } from './track.js';
export const REPAIRS = [['Window and curtains', 2, 21, 24], ['Sewing table and yarn', 3, 21, 53], ['Hoop and ribbon rack', 3, 45, 20], ['Fabric shelves', 5, 68, 28], ['Dress form', 5, 88, 42], ['Work table and stool', 6, 50, 63], ['Rug, floor and walls', 8, 30, 90]];
const FIN = [['Berry', '#7d2449', '#1f7f82'], ['Teal', '#1b8f9c', '#7c3f8c'], ['Golden', '#dda32b', '#6d4a96']], N = 900;
export const spent = () => Object.keys(S.repairs).reduce((a, i) => a + REPAIRS[i][1], 0), purse = () => starCount() - spent(), fixed = () => Object.keys(S.repairs).length;
const cv = $('#room canvas'), cx = cv.getContext('2d'), img = {}, get = n => img[n] ??= new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = e => { delete img[n]; no(e); }; i.src = `img/${n}.webp`; });
const patch = document.createElement('canvas'); patch.width = patch.height = N; const px = patch.getContext('2d'); let pick = -1, job = 0;
async function paint(skip = -1) {                      // everything already repaired, except the part being sewn in
  const base = await get('room-broken'), parts = await Promise.all(Object.entries(S.repairs).filter(([i]) => +i !== skip).map(async ([i, f]) => [await get('room-' + f), await get('room-mask' + i)])), same = new Set(Object.values(S.repairs));
  if (skip < 0 && fixed() === 7 && same.size === 1) return cx.drawImage(await get('room-' + [...same][0]), 0, 0, N, N);
  cx.globalAlpha = 1; cx.drawImage(base, 0, 0, N, N); for (const [a, m] of parts) stamp(a, m);
}
function stamp(a, m) { px.globalCompositeOperation = 'copy'; px.drawImage(m, 0, 0, N, N); px.globalCompositeOperation = 'source-in'; px.drawImage(a, 0, 0, N, N); cx.drawImage(patch, 0, 0); }
async function reveal(i) {
  const mine = ++job, [a, m] = await Promise.all([get('room-' + S.repairs[i]), get('room-mask' + i)]); await paint(i); if (mine !== job) return;
  const under = document.createElement('canvas'); under.width = under.height = N; under.getContext('2d').drawImage(cv, 0, 0); const t0 = performance.now(), ms = calm ? 1 : 900;
  await new Promise(done => { const f = t => { if (mine !== job) return done(); const k = Math.min(1, Math.max(0, (t - t0) / ms)); cx.globalAlpha = 1; cx.drawImage(under, 0, 0); cx.globalAlpha = k; stamp(a, m); cx.globalAlpha = 1; if (k < 1) requestAnimationFrame(f); else done(); }; requestAnimationFrame(f); });
  if (mine === job) await paint();
}
function sparkle(i) { if (calm) return; const [, , x, y] = REPAIRS[i]; for (let j = 0; j < 12; j++) { const e = new Image(); e.src = 'img/gold-star.webp'; e.className = 'spark'; e.style.left = x + '%'; e.style.top = y + '%'; $('#room').append(e); const a = j / 12 * 6.3, d = 60 + Math.random() * 60; e.animate([{ transform: 'translate(-50%,-50%) scale(.2)', opacity: 1 }, { transform: `translate(calc(-50% + ${Math.cos(a) * d}px),calc(-50% + ${Math.sin(a) * d}px)) scale(1)`, opacity: 0 }], { duration: 900 + Math.random() * 300, easing: 'ease-out' }).onfinish = () => e.remove(); } }
function show() {
  const have = purse(); $('#studio .purse b').textContent = have; $('#studio .done').textContent = `${fixed()} of ${REPAIRS.length} repaired${pick < 0 ? '. Tap one to begin' : ''}`;
  $('#spots').innerHTML = REPAIRS.map(([n, c, x, y], i) => `<button class="spot${i in S.repairs ? ' ok' : ''}" style="left:${x}%;top:${y}%" data-i="${i}" aria-label="${n}" aria-pressed="${pick === i}">${i in S.repairs ? '' : '<img src="img/hammer.webp" alt="">'}</button>`).join('');
  $('#jobs').innerHTML = REPAIRS.map(([n, c], i) => {
    const f = S.repairs[i], done = i in S.repairs, on = pick === i;
    return `<div class="job${on ? ' on' : ''}"><button class="name" data-i="${i}" aria-expanded="${on}"><span>${n}</span>${done ? `<i class="dot" style="background:${FIN[f][1]}"></i>` : `<span class="cost"><img src="img/gold-star.webp" alt="Stars">${c}</span>`}<svg class="chev" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg></button>${on ? `${done || have >= c ? `<p class="ask">${done ? 'Change its look for free:' : 'Choose a look to repair it:'}</p>` : ''}<div class="fins">${done || have >= c ? FIN.map(([t, a, b], j) => `<button data-f="${j}" aria-pressed="${done && f === j}"><i style="background:linear-gradient(120deg,${a} 55%,${b} 55%)"></i>${t}</button>`).join('') : `<p>${c - have} more star${c - have > 1 ? 's' : ''} needed. Win levels to earn them.</p>`}</div>` : ''}</div>`;
  }).join('');
  $$('#studio [data-i]').forEach(b => { b.onclick = () => { const i = +b.dataset.i; pick = pick === i && b.className === 'name' ? -1 : i; sfx.tap(); show(); $('#jobs .on')?.scrollIntoView({ block: 'nearest', behavior: calm ? 'auto' : 'smooth' }); }; });
  $$('#jobs [data-f]').forEach(b => { b.onclick = () => choose(pick, +b.dataset.f); });
}
async function choose(i, f) {
  wake(); const isNew = !(i in S.repairs); if (isNew && purse() < REPAIRS[i][1]) return; if (S.repairs[i] === f) return;
  S.repairs[i] = f; save(); sfx.make(); show(); if (isNew) { sparkle(i); toast(`${REPAIRS[i][0]}: good as new!`); track(); } await reveal(i);
  if (isNew && fixed() === REPAIRS.length) { sfx.win(); card(`<img class="host" src="img/mira-cheering.webp" alt="Mira cheering"><h2>The studio is open!</h2><p>Every corner is mended. A thank-you from the whole lane:</p>${itemRow(giveItems(4))}${big('go', 'Lovely')}`); $('#go').onclick = close; }
}
cv.width = cv.height = N;
define('studio', () => { pick = -1; show(); $('#jobs').scrollTop = 0; return paint().catch(() => toast('The picture could not load')); }, () => { job++; });
