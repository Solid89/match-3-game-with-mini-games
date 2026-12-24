// What each level gives the first time it is won, and the card that shows it.
import { ITEM_AT } from './lessons.js'; import { S, save, nextLevel } from './save.js'; import { $, $$, sfx, big, card, go, wake } from './ui.js'; import { nameOf, OUTFITS, HAIR, own, has, putOn } from './wear.js'; import { COUNT } from './levels.js';
import { track } from './track.js'; import { PRIZE } from './rewards-list.js'; export { PRIZE };
export const ITEM = { prism: 'Color Prism', ripper: 'Seam Ripper', puff: 'Powder Puff', swap: "Tailor's Swap" };
export const isLook = k => OUTFITS.some(o => o[0] === k);
export const thumb = k => isLook(k) ? `<span class="peek"><img src="img/looks/${k}.webp" alt=""></span>` : HAIR.some(h => h[0] === k) ? `<span class="peek hair"><img src="img/looks/${{ curls: 'teal-atelier', wrap: 'head-wrap', puff: 'curly-puff', braids: 'box-braids', bun: 'umbhaco-plain' }[k]}.webp" alt=""></span>` : `<img src="img/acc/${k}.webp" alt="">`;
export function giveItems(n) { const got = {}, open = Object.keys(ITEM).filter(k => ITEM_AT[k] <= nextLevel()), all = open.length ? open : Object.keys(ITEM); while (n-- > 0) { const k = all[Math.floor(Math.random() * all.length)]; S.items[k]++; got[k] = (got[k] || 0) + 1; } save(); return got; }
export const itemRow = got => Object.keys(got).length ? `<div class="row got">${Object.entries(got).map(([k, n]) => `<div><img src="img/${k}.webp" alt="${ITEM[k]}">+${n}</div>`).join('')}</div>` : '';
export function won(L, { score, stars, prizes }) {
  const n = L.n, before = S.stars[n] || 0, firstWin = !before, best = Math.max(score, S.best[n] || 0), prize = firstWin && PRIZE[n] && !has(PRIZE[n]) ? PRIZE[n] : null, record = score > (S.best[n] || 0) && !firstWin;
  S.stars[n] = Math.max(before, stars); S.best[n] = best; S.losses[n] = 0; S.game = null; if (prize) own(prize);
  const got = giveItems(Math.min(prizes, 3) + (firstWin && !PRIZE[n] ? 2 : 0) + (stars === 3 && before < 3 ? 1 : 0)), gained = S.stars[n] - before, last = n === COUNT;
  track({ win: 1, score, star3: stars === 3 ? 1 : 0, timed: L.time ? 1 : 0 });
  card(`<h2>${last && firstWin ? 'You saved the lane!' : L.boss ? 'The moths are gone!' : 'Beautifully done!'}</h2><div class="row stars" role="img" aria-label="${stars} of 3 stars">${'<img src="img/gold-star.webp" alt="">'.repeat(3)}</div><p>Score ${score.toLocaleString('en-US')}${record ? '<br>A new best!' : `<br>Best ${best.toLocaleString('en-US')}`}</p>
    ${prize ? `<div class="prize">${thumb(prize)}<div><small>New for your wardrobe</small><b>${nameOf[prize]}</b></div><button class="mini cloth" id="wear"><span>Wear it</span></button></div>` : ''}${itemRow(got)}
    ${gained ? `<p class="note"><img src="img/gold-star.webp" alt=""> ${gained} star${gained > 1 ? 's' : ''} to spend on your studio</p>` : ''}${big('go', last ? 'Back to the map' : 'Next level')}<div class="links"><button class="link" id="tomap">Map</button><button class="link" id="again">Play again</button><button class="link" id="fix">Studio</button></div>`);
  $$('.stars img').slice(0, stars).forEach((e, i) => setTimeout(() => { e.classList.add('lit'); sfx.star(i); }, 450 + i * 350)); if (prize) setTimeout(sfx.unlock, 1500);
  if (prize) $('#wear').onclick = () => { putOn(prize); sfx.make(); const b = $('#wear'); b.disabled = true; b.firstElementChild.textContent = 'Wearing it'; };
  $('#go').onclick = () => { wake(); last ? go('map') : go('level', n + 1); }; $('#tomap').onclick = () => go('map', firstWin ? n : 0); $('#again').onclick = () => go('level', n); $('#fix').onclick = () => go('studio');
}
