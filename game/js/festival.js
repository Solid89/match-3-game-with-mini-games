// The Lantern Festival: four nights of lighting lanterns, every weekend and over the winter holidays.
import { S, save } from './save.js'; import { $, $$, define, go, sfx, wake, card, big, screen } from './ui.js'; import { giveItems, itemRow } from './rewards.js'; import { newTreasure } from './goals.js';
import { festival, festLevel, span, nextOf, FEST_PRIZES, TREASURE } from './goals-rules.js'; import { track, time } from './track.js';
const GIFT = [2, 3, 4, 5];
function mine() { const f = festival(time.now()); if (f.open && S.fest?.id !== f.id) { S.fest = { id: f.id, step: 0, prize: nextOf(S, FEST_PRIZES) }; save(); } return f; }
export const festOpen = () => { const f = mine(); return f.open && S.fest.step < 4; }, festInfo = () => { const f = mine(); return f.open ? span(f.ends - time.now()) : ''; };
function show() {
  const f = mine(), step = f.open ? S.fest.step : 0, prize = f.open ? S.fest.prize : nextOf(S, FEST_PRIZES), left = span((f.open ? f.ends : f.starts) - time.now());
  $('#festclock').innerHTML = `<span>${f.open ? `Ends in ${left}` : `Opens in ${left}`}</span>`;
  $('#feststeps').innerHTML = GIFT.map((n, i) => { const last = i === 3, on = i < step; return `<li class="${on ? 'on' : i === step && f.open ? 'now' : ''}${last ? ' last' : ''}" aria-label="Night ${i + 1}${on ? ', finished' : ''}"><span><img src="img/${last && prize ? 'town/' + prize : 'gift'}.webp" alt=""></span><i>${on ? '✓' : i + 1}</i></li>`; }).join('');
  $('#festsay').textContent = !f.open ? 'The lanterns come out every weekend, Friday to Sunday.' : step > 3 ? 'Every lantern is lit. What a night!' : step ? `Night ${step + 1} of 4. ${prize && step === 3 ? `Win it for the ${TREASURE[prize].n}!` : 'Keep the lights coming!'}` : prize ? `Light up four nights and win the ${TREASURE[prize].n}.` : 'Light up four nights and win a basket of gifts.';
  const b = $('#enter'); b.disabled = !f.open; $('span', b).textContent = !f.open ? 'See you Friday' : step > 3 ? 'Play a night again' : step ? `Light night ${step + 1}` : 'Enter'; b.onclick = () => { wake(); const at = mine(); if (!at.open) return show(); go('level', festLevel(at.set, S.fest.step > 3 ? Math.floor(Math.random() * 4) : S.fest.step)); };
}
export function festWon(L, { score, stars }) {
  const F = S.fest, step = L.fest - 1, first = F && F.step === step, last = first && step === 3, set = Math.floor((L.n - 9001) / 4); S.game = null; S.losses[L.n] = 0; if (first) F.step++; if (last && F.prize && !S.treasures.includes(F.prize)) S.treasures.push(F.prize);   // hers at once, even if the game is closed on this card
  const got = first && !(last && F.prize) ? giveItems(GIFT[step]) : {}; track({ win: 1, score, star3: stars === 3 ? 1 : 0, timed: L.time ? 1 : 0, fest: last ? 1 : 0 });
  card(`<h2>${last ? 'The whole lane is glowing!' : 'What a glow!'}</h2><div class="row stars" role="img" aria-label="${stars} of 3 stars">${'<img src="img/gold-star.webp" alt="">'.repeat(3)}</div><p>Score ${score.toLocaleString('en-US')}</p>${last && F.prize ? `<div class="prize"><img src="img/town/${F.prize}.webp" alt=""><div><small>Festival keepsake</small><b>${TREASURE[F.prize].n}</b></div></div>` : itemRow(got)}${big('go', last && F.prize ? 'Take it home' : F && F.step < 4 ? `Night ${F.step + 1}` : 'Back to the festival')}${last && F.prize ? '' : '<button class="link" id="tomap">Back to the festival</button>'}`);
  $$('.stars img').slice(0, stars).forEach((e, i) => setTimeout(() => { e.classList.add('lit'); sfx.star(i); }, 450 + i * 350));
  $('#go').onclick = () => { wake(); if (last && F.prize) { go('festival'); newTreasure(F.prize, 'Festival keepsake'); } else if (F && F.step < 4 && festival(time.now()).id === F.id && festival(time.now()).open) go('level', festLevel(set, F.step)); else go('festival'); };
  if ($('#tomap')) $('#tomap').onclick = () => go('festival');
}
let tick; define('festival', () => { show(); clearInterval(tick); tick = setInterval(() => screen === 'festival' && show(), 30000); }, () => clearInterval(tick));
