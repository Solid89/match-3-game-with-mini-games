// The fairground: a door to each small game, and the results card that the timed ones share.
import { S, save } from './save.js'; import { $, $$, define, go, sfx, wake, card, big, close } from './ui.js'; import { giveItems, itemRow } from './rewards.js'; import { track, time } from './track.js'; import { dayOf } from './goals-rules.js'; import { PATHS } from './paths-data.js'; import { NOTES } from './letters-rules.js';
export const clockOf = ms => { const s = Math.round(ms / 1000); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };
const score = k => S.arcade[k]?.best, starRow = n => `<i class="tri" role="img" aria-label="${n} of 3 stars">${[1, 2, 3].map(i => `<img src="img/gold-star.webp" alt="" class="${i <= n ? 'lit' : ''}">`).join('')}</i>`;
const LIST = [
  ['paths', 'garden', 'Garden Paths', 'Slide the blocks home', () => `${Object.keys(S.paths).length} of ${PATHS.length} gardens`],
  ['letters', 'letters', 'Secret Letters', 'Crack the number code', () => `${Object.keys(S.letters).length} of ${NOTES.length} letters`],
  ['tramp', 'tramp', 'Trampoline', 'Bounce, flip, fly', () => score('tramp') ? `Best ${score('tramp').toLocaleString('en-US')}` : 'New'],
  ['clock', 'clock', 'Clock Tower', '60 seconds of matching', () => score('clock') ? `Best ${score('clock').toLocaleString('en-US')}` : 'New']];
define('games', () => {
  $('#stalls').innerHTML = LIST.map(([k, pic, name, line, how]) => `<button class="stall cream" data-k="${k}"><span><img src="img/game-${pic}.webp" alt=""><b>${name}</b><em>${line}</em><small>${how()}</small>${S.arcade[k]?.stars ? starRow(S.arcade[k].stars) : ''}</span></button>`).join('');
  $$('#stalls button').forEach(b => { b.onclick = () => { wake(); sfx.tap(); b.dataset.k === 'clock' ? tower() : go(b.dataset.k); }; });
});
function tower() {
  card(`<img class="host" src="img/town/clock.webp" alt=""><h2>Clock Tower</h2><p>Match as fast as you can before the bell rings!</p><div class="how"><img src="img/needle.webp" alt=""><span><b>Specials add time:</b> needle 1 second, pincushion 2, quilt star 3</span><img src="img/gold-star.webp" alt=""><span><b>Fill the rush bar</b> for 8 seconds of double points</span></div>${score('clock') ? `<p>Best ${score('clock').toLocaleString('en-US')}</p>` : ''}${big('go', 'Start the clock')}<div class="links"><button class="link" id="slow">No clock, 25 moves</button><button class="link" id="x">Not now</button></div>`, { dismiss: true });
  $('#go').onclick = () => { wake(); go('level', 9101); }; $('#slow').onclick = () => { wake(); go('level', 9102); }; $('#x').onclick = close;
}
// Keeps the best score and stars. Each new star gives a gift, and so does the first round of the day.
export function played(k, score, stars) {
  const o = S.arcade[k] || { best: 0, stars: 0, day: 0 }, day = dayOf(time.now()), gifts = Math.max(0, stars - o.stars) + (o.day !== day ? 1 : 0), record = score > o.best && o.best > 0;
  S.arcade[k] = { best: Math.max(score, o.best), stars: Math.max(stars, o.stars), day }; save(); return { got: giveItems(gifts), record, best: S.arcade[k].best, daily: o.day !== day };
}
export function results(k, { title, score, stars, need, facts = '', again, home = 'All games' }) {
  const r = played(k, score, stars), next = need.find(n => score < n); sfx.win();
  card(`<h2>${title}</h2><div class="row stars" role="img" aria-label="${stars} of 3 stars">${'<img src="img/gold-star.webp" alt="">'.repeat(3)}</div><p>Score ${score.toLocaleString('en-US')}<br>${r.record ? 'A new best!' : `Best ${r.best.toLocaleString('en-US')}`}</p>${facts}${next ? `<p class="small">Next star at ${next.toLocaleString('en-US')}</p>` : ''}${itemRow(r.got)}${big('go', 'Play again')}<button class="link" id="x">${home}</button>`);
  $$('.stars img').slice(0, stars).forEach((e, i) => setTimeout(() => { e.classList.add('lit'); sfx.star(i); }, 450 + i * 350)); $('#go').onclick = () => { wake(); again(); }; $('#x').onclick = () => go('games');
}
export const starBar = starRow;
