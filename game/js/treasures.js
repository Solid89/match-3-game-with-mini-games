// Collections and achievements, and the treasures she has placed around the lane.
import { S, save } from './save.js'; import { $, $$, calm, define, go, sfx, wake, toast } from './ui.js'; import { giveItems, newWear, thumb } from './rewards.js'; import { gifts, newTreasure } from './goals.js';
import { SETS, TREASURE, ACHIEVEMENTS, reached, ready, WEEK_PRIZES, FEST_PRIZES, nextOf } from './goals-rules.js'; import { track, achReady, KINDS } from './track.js';
let tab = 0, pick = null; const has = k => S.treasures.includes(k), from = Object.fromEntries(ACHIEVEMENTS.filter(a => typeof a[4] === 'string').map(a => [a[4], a[1]]));
const how = k => from[k] || (WEEK_PRIZES.includes(k) ? (nextOf(S, WEEK_PRIZES) === k ? 'This week\'s prize on the Goals screen' : 'A weekly prize still to come') : nextOf(S, FEST_PRIZES) === k ? 'Finish the next Lantern Festival' : 'From a later Lantern Festival');
function show() {
  const n = achReady(); $('#treasuretabs').innerHTML = ['Collections', 'Achievements'].map((t, i) => `<button role="tab" aria-selected="${tab === i}" data-t="${i}">${t}${i && n ? `<b class="dotn">${n}</b>` : ''}</button>`).join(''); $$('#treasuretabs button').forEach(b => { b.onclick = () => { tab = +b.dataset.t; sfx.tap(); show(); $('#shelves').scrollTop = 0; }; });
  $('#about').hidden = tab === 1; const box = $('#shelves'); box.className = tab ? 'list' : 'wood';
  if (!tab) {
    pick ??= S.treasures.at(-1) || null;
    box.innerHTML = SETS.map(([t, l]) => `<h2><span>${t}</span><small>${l.filter(([k]) => has(k)).length} of ${l.length}</small></h2><div class="shelf">${l.map(([k, name]) => `<button data-k="${k}" class="${has(k) ? '' : 'locked'}" aria-pressed="${pick === k}" aria-label="${name}${has(k) ? '' : ', not found yet'}"><img src="img/town/${k}.webp" alt=""></button>`).join('')}</div>`).join('');
    $$('[data-k]', box).forEach(b => { b.onclick = () => { pick = b.dataset.k; sfx.tap(); const y = box.scrollTop; show(); box.scrollTop = y; $(`[data-k="${pick}"]`, box).focus({ preventScroll: true }); }; });
    if (!pick) { $('#about>div').innerHTML = '<div class="words"><b>No treasures yet</b><p>Tap a shape on the shelf to see how to win it.</p></div>'; return; }
    const own = has(pick), at = pick in S.town; $('#about>div').innerHTML = `<div class="words"><b>${TREASURE[pick].n}</b><p>${own ? TREASURE[pick].t : `Not found yet.<br>${how(pick)}`}</p></div>${own ? `<div class="acts"><button class="mini cloth" id="put"><span>${at ? 'Move' : 'Place in town'}</span></button>${at ? '<button class="link" id="away">Put away</button>' : ''}</div>` : ''}`;
    if (own) $('#put').onclick = () => { wake(); go('map', { place: pick }); }; if (at) $('#away').onclick = () => { delete S.town[pick]; save(); sfx.swap(); show(); };
    return;
  }
  const order = ACHIEVEMENTS.map((a, i) => i).filter(i => !ACHIEVEMENTS[i][5]).sort((a, b) => ready(S, b, KINDS) - ready(S, a, KINDS) || !!S.ach[a] - !!S.ach[b] || a - b);
  box.innerHTML = `<p class="sum">${order.filter(i => S.ach[i]).length} of ${order.length} collected</p>` + order.map(i => { const [name, words, need, , prize] = ACHIEVEMENTS[i], v = reached(S, i, KINDS), done = S.ach[i], can = ready(S, i, KINDS), t = prize in TREASURE, w = !t && typeof prize === 'string'; return `<div class="goal${done ? ' got' : ''}"><span class="medal${v >= need ? ' on' : ''}">${w ? thumb(prize) : `<img src="img/${t ? 'town/' + prize : 'gold-star'}.webp" alt="">`}</span><div><span>${name}</span><em>${words}</em>${done ? '' : `<b class="track"><i style="width:${v / need * 100}%"></i></b>`}</div>${can ? `<button class="mini cloth" data-a="${i}"><span>Collect</span></button>` : `<small>${done ? 'Done' : `${v.toLocaleString('en-US')} / ${need.toLocaleString('en-US')}`}</small>`}</div>`; }).join('');
  $$('[data-a]', box).forEach(b => { b.onclick = () => { wake(); const i = +b.dataset.a, prize = ACHIEVEMENTS[i][4]; if (S.ach[i]) return; S.ach[i] = 1; if (typeof prize === 'string' && !(prize in TREASURE)) { newWear(prize, ACHIEVEMENTS[i][0]); show(); return; } const got = typeof prize === 'string' ? null : giveItems(prize); save(); show(); got ? gifts(ACHIEVEMENTS[i][0], got) : newTreasure(prize, 'New treasure'); if (!got) { pick = prize; show(); } }; });
}
define('treasures', () => { show(); $('#shelves').scrollTop = 0; });

/* ---------- on the map: spots that hold one treasure each ---------- */
const PLACES = [[62, 82.6], [86, 82.6], [22, 80.2], [30, 53.2], [90, 44.8], [91.5, 38.6], [40, 23.8], [68, 20.9], [9, 31.6], [37, 31.6], [13, 97.8], [77.5, 87.2], [12, 72.2], [7.5, 42], [23, 89.4], [70.5, 94], [76, 50.3], [54, 62.6]];
export function town(placing) {
  const used = Object.fromEntries(Object.entries(S.town).map(([k, i]) => [i, k])); $('#map').classList.toggle('placing', !!placing); $('#hint').hidden = !placing;
  $('#town').innerHTML = PLACES.map(([x, y], i) => { const k = used[i], at = `style="left:${x}%;top:${y}%"`; return (k ? `<button class="deco" ${at} data-deco="${k}" aria-label="${TREASURE[k].n}" ${placing ? 'disabled' : ''}><img src="img/town/${k}.webp" alt=""></button>` : '') + (placing && (!k || k === placing) ? `<button class="plot0" ${at} data-spot="${i}" aria-label="Place it here, spot ${i + 1}"></button>` : ''); }).join('');
  $$('#town .deco').forEach(b => { b.onclick = () => { wake(); sfx.tap(); if (!calm) b.firstElementChild.animate([{ rotate: '0deg' }, { rotate: '-7deg' }, { rotate: '6deg' }, { rotate: '0deg' }], 420); toast(TREASURE[b.dataset.deco].n); }; });
  $$('#town .plot0').forEach(b => { b.onclick = () => { const i = +b.dataset.spot; S.town[placing] = i; save(); track(); sfx.make(); town(); const e = $(`[data-deco="${placing}"] img`); if (!calm) e.animate([{ transform: 'translateY(-60%) scale(.6)', opacity: 0 }, { transform: 'translateY(4%) scale(1.08)', opacity: 1, offset: .7 }, { transform: 'none' }], { duration: 520, easing: 'ease-out' }); toast('It looks lovely there!'); }; });
  if (placing) $('#hint span').textContent = `Choose a spot for the ${TREASURE[placing].n}`;
}
$('#hint button').onclick = () => { sfx.tap(); go('treasures'); };
export const placeOf = k => PLACES[S.town[k] ?? PLACES.findIndex((_, i) => !Object.values(S.town).includes(i))];
