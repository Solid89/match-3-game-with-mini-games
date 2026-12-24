// The wardrobe: tap to try on. Only things she owns can be worn; the rest show which level wins them.
import { S, save } from './save.js'; import { $, $$, define, sfx, toast } from './ui.js'; import { OUTFITS, HAIR, ACC, has, canWear, canHair, hairNow, isGown, putOn, worn, nameOf, body } from './wear.js'; import { PRIZE, thumb, catchUp } from './rewards.js'; import { track } from './track.js'; 
const TABS = [['Outfits', OUTFITS], ['Hair', HAIR], ['Accessories', ACC]], from = Object.fromEntries(Object.entries(PRIZE).map(([n, k]) => [k, n])); let tab = 0;
const dress = async () => { $('#fit').classList.add('wait'); try { (await body.show($('#fit')))?.kick(.9); } finally { $('#fit').classList.remove('wait'); } };
// Something she won in an earlier version, before the gown it belongs to
const waiting = k => { const g = k === 'induku' ? ['umtshakazi'] : ['iqhiya', 'intsimbi', 'cuffs'].includes(k) ? ['umbhaco', 'umtshakazi'] : null; return g && !g.some(has) ? `This goes with the ${nameOf[g[0]]}. Win it at level ${from[g[0]]}` : ''; };
function why(k) { const g = isGown(S.look.outfit); return HAIR.some(h => h[0] === k) ? (g ? 'The gowns have their own head wrap: the Iqhiya' : 'The low bun goes with the gowns') : g && S.look.full ? 'Turn off "Complete look" to mix your own' : ['iqhiya', 'intsimbi', 'cuffs', 'induku'].includes(k) ? waiting(k) || (k === 'induku' && g ? 'The staff goes with the wedding gown' : 'This goes with the gowns') : 'That does not go with this look'; }
function show() {
  const l = S.look, g = isGown(l.outfit), on = worn(); $('#tabs').innerHTML = TABS.map(([n], i) => `<button role="tab" aria-selected="${tab === i}" data-t="${i}">${n}</button>`).join('');
  $('#fitname').textContent = nameOf[l.outfit]; $('#full').hidden = !g; $('#full').setAttribute('aria-pressed', !!l.full);
  $('#rack').innerHTML = TABS[tab][1].filter(x => tab !== 1 || canHair(x[0])).sort((a, b) => tab === 2 ? canWear(b[0]) - canWear(a[0]) : 0).map(([k, n]) => {
    const mine = has(k), wearing = k === l.outfit || (tab === 1 && k === hairNow()) || on.includes(k), ok = tab === 0 || (tab === 1 ? canHair(k) : canWear(k));
    return `<button class="cell${mine ? '' : ' locked'}${mine && !ok ? ' off' : ''}" data-k="${k}" aria-pressed="${wearing}">${thumb(k)}<span>${mine ? waiting(k) ? `${n}<small>From level ${from[k === 'induku' ? 'umtshakazi' : 'umbhaco']}</small>` : n : 'Level ' + from[k]}</span></button>`;
  }).join('');
  $$('#tabs button').forEach(b => { b.onclick = () => { tab = +b.dataset.t; sfx.tap(); show(); $('#rack').scrollTop = 0; }; });
  $$('#rack .cell').forEach(b => { b.onclick = () => { const k = b.dataset.k; if (!has(k)) { sfx.nope(); toast(`Win level ${from[k]} for the ${nameOf[k]}`); return; } if (tab === 1 ? !canHair(k) : tab === 2 && !canWear(k)) { sfx.nope(); toast(why(k)); return; } putOn(k); sfx.make(); track({ look: 1 }); const y = $('#rack').scrollTop; show(); $('#rack').scrollTop = y; $(`#rack [data-k="${k}"]`)?.focus({ preventScroll: true }); dress(); }; });
}
$('#full').onclick = () => { S.look.full = !S.look.full; save(); sfx.tap(); show(); dress(); };
define('wardrobe', () => { catchUp(); show(); return dress(); });
