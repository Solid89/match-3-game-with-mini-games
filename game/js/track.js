// Counts what she does, and tells her when a goal or an achievement is finished.
import { S, save } from './save.js'; import { toast, sfx } from './ui.js'; import { giveItems } from './rewards.js'; import { OUTFITS } from './wear.js';
import { rollover, goalOfDay, doneGoal, ACHIEVEMENTS, ready, TREASURE, WEEKLY } from './goals-rules.js';
export const time = { shift: 0, now: () => Date.now() + time.shift }, KINDS = OUTFITS.map(o => o[0]);
export function today() {
  const r = rollover(S, time.now()); if (!S.daily.told) S.daily.told = [];
  if (r.items) giveItems(r.items); if (r.items || r.treasures.length) setTimeout(() => toast(r.treasures.length ? `Last week's prize is yours: ${TREASURE[r.treasures[0]].n}` : `Collected for you: ${r.items} gifts from your last goals`), 900); save(); return S.daily;
}
export function track(o = {}, most = {}) {
  today(); for (const k in o) if (o[k]) S.stats[k] = (S.stats[k] || 0) + o[k]; for (const k in most) S.stats[k] = Math.max(S.stats[k] || 0, most[k]);
  const news = []; S.daily.goals.forEach((d, i) => { if (!d.got && !S.daily.told.includes(i) && doneGoal(S, d)) { S.daily.told.push(i); news.push(`Goal done: ${goalOfDay(d.g)[1]}`); } });
  ACHIEVEMENTS.forEach((a, i) => { if (!S.seen['a' + i] && ready(S, i, KINDS)) { S.seen['a' + i] = 1; news.push(`Achievement: ${a[0]}`); } });
  save(); if (news.length) { sfx.home(); toast(news.length > 1 ? `${news[0]} (and ${news.length - 1} more)` : news[0]); }
}
export const goalsReady = () => { today(); return S.daily.goals.filter(d => !d.got && doneGoal(S, d)).length + (S.week.n >= WEEKLY && !S.week.got ? 1 : 0); };
export const achReady = () => ACHIEVEMENTS.filter((a, i) => ready(S, i, KINDS)).length;
