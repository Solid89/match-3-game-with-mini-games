// Goals, collections, achievements and the festival calendar: only rules, no screens. Everything runs from the phone's own date, so it works offline.
const DAY = 864e5, local = t => t - new Date(t).getTimezoneOffset() * 6e4;
export const dayOf = t => Math.floor(local(t) / DAY), weekOf = d => Math.floor((d + 3) / 7), weekday = d => (d + 4) % 7;   // weeks start on Monday; 0 is Sunday
export const startOf = d => { const u = new Date(d * DAY); return new Date(u.getUTCFullYear(), u.getUTCMonth(), u.getUTCDate()).getTime(); };
const mix = n => { let a = n + 0x6D2B79F5 | 0; a = Math.imul(a ^ a >>> 15, a | 1); a ^= a + Math.imul(a ^ a >>> 7, a | 61); return ((a ^ a >>> 14) >>> 0) / 4294967296; };

/* ---------- daily and weekly goals ---------- */
// stat it counts, words, how many, and the levels she must have won before it can appear
export const DAILY = [
  [['win', 'Win 3 levels', 3, 0], ['win', 'Win 2 levels', 2, 0], ['score', 'Score 12,000 points', 12000, 0]],
  [['c0', 'Gather 40 pink flowers', 40, 0], ['c1', 'Gather 40 amber buttons', 40, 0], ['c2', 'Gather 40 teal spools', 40, 0], ['c3', 'Gather 40 blue drops', 40, 0], ['c4', 'Gather 40 purple bows', 40, 5], ['special', 'Make 6 special pieces', 6, 0], ['hydra', 'Pick 12 hydrangeas', 12, 3], ['item', 'Use 2 items', 2, 1]],
  [['star3', 'Win a level with 3 stars', 1, 0], ['garden', 'Solve a garden', 1, 0], ['look', "Change Mira's look", 1, 2], ['timed', 'Win a timed level', 1, 7]]];
export const goalOfDay = ([slot, i]) => DAILY[slot][i];
export const goalsFor = (day, won) => DAILY.map((list, s) => { const ok = list.map((g, i) => i).filter(i => list[i][3] <= won); return { g: [s, ok[Math.floor(mix(day * 31 + s * 7) * ok.length)]], got: false }; });
export const WEEKLY = 5, WEEK_PRIZES = ['gazebo', 'planter', 'clock', 'crate', 'carousel', 'hat'], FEST_PRIZES = ['arch', 'lantern', 'mirror'];
export const progress = (S, d) => { const [k, , need] = goalOfDay(d.g); return Math.min(need, Math.max(0, (S.stats[k] || 0) - (S.daily.base[k] || 0))); };
export const doneGoal = (S, d) => progress(S, d) >= goalOfDay(d.g)[2];
// A new day brings three new goals. Whatever was finished but not collected is collected for her, so nothing is ever lost. Returns gifts to hand over.
export function rollover(S, now) {
  const day = dayOf(now), week = weekOf(day); if (S.daily?.day === day) return { items: 0, treasures: [] };
  let items = 0; const treasures = [];
  if (S.daily) for (const d of S.daily.goals) if (!d.got && doneGoal(S, d)) { d.got = true; items += 2; S.week.n++; S.stats.daily = (S.stats.daily || 0) + 1; }
  if (S.week && S.week.w !== week && S.week.n >= WEEKLY && !S.week.got) { const p = nextOf(S, WEEK_PRIZES); if (p) { S.treasures.push(p); treasures.push(p); } else items += 5; S.stats.week = (S.stats.week || 0) + 1; }
  if (!S.week || S.week.w !== week) S.week = { w: week, n: 0, got: false };
  S.daily = { day, base: { ...S.stats }, goals: goalsFor(day, Object.keys(S.stars).length) }; return { items, treasures };
}
export const nextOf = (S, list) => list.find(k => !S.treasures.includes(k)) || null;

/* ---------- collections ---------- */
export const SETS = [
  ['Fashion Heritage', [['fox-gold', 'Golden Fox', 'The lane\'s oldest friend, cast in gold.'], ['banner', 'Thread Banner', 'It hung over the very first shop.'], ['lamb-flower', 'Flower Lamb', 'With a blossom for every lamb walked home.'], ['cloche', 'Hydrangea Cloche', 'A studio bloom that never fades.'], ['scissors', 'Golden Scissors', 'They have opened every fair since the first.'], ['pins', 'Royal Pincushion', 'Fit for a queen, but not the Moth Queen.']]],
  ['Village Treasures', [['gazebo', 'Rose Gazebo', 'The best seat for a summer evening.'], ['planter', 'Hydrangea Urn', 'It overflows all year round.'], ['clock', 'Little Clock Tower', 'Always right, twice a day at least.'], ['crate', 'Market Crate', 'Lavender, linen and thread from the market.'], ['carousel', 'Patchwork Carousel', 'Every horse has its own quilt.'], ['hat', 'The Runway Hat', 'It stole the show, and then the shop window.']]],
  ['Festival Keepsakes', [['arch', 'Lantern Arch', 'Walk under it and make a wish.'], ['lantern', 'Wishing Lantern', 'The last light of the festival.'], ['mirror', 'Brass Mirror', 'It only shows your best side.']]]];
export const TREASURE = Object.fromEntries(SETS.flatMap(([, l]) => l.map(([k, n, t]) => [k, { n, t }])));

/* ---------- achievements: name, words, how many, what counts, and what it gives (a treasure, or a number of items) ---------- */
const stat = k => S => S.stats[k] || 0, wins = S => Object.keys(S.stars).length, stars = S => Object.values(S.stars).reduce((a, b) => a + b, 0), threes = S => Object.values(S.stars).filter(n => n === 3).length, gardens = S => Object.keys(S.paths).length, repairs = S => Object.keys(S.repairs).length;
export const ACHIEVEMENTS = [
  ['First Stitch', 'Win 3 levels', 3, wins, 2], ['Royal Appointment', 'Win 5 levels', 5, wins, 'pins'], ['Walking the Lane', 'Win 15 levels', 15, wins, 3], ['The Whole Lane', 'Win all 30 levels', 30, wins, 6],
  ['Stargazer', 'Earn 15 stars', 15, stars, 2], ['Star Collector', 'Earn 35 stars', 35, stars, 3], ['Golden Fox', 'Earn 60 stars', 60, stars, 'fox-gold'], ['Every Last Star', 'Earn all 90 stars', 90, stars, 8],
  ['Best Dressed', '3 stars on 5 levels', 5, threes, 3], ['Show-stopper', '3 stars on 15 levels', 15, threes, 5],
  ['Sharp Needle', 'Make 25 special pieces', 25, stat('special'), 2], ['Golden Scissors', 'Make 100 special pieces', 100, stat('special'), 'scissors'], ['Master of the Trade', 'Make 400 special pieces', 400, stat('special'), 5],
  ['Quilt Maker', 'Make 5 quilt stars', 5, stat('quilt'), 2], ['Star Quilt', 'Make 40 quilt stars', 40, stat('quilt'), 4],
  ['Button Box', 'Gather 1,000 pieces', 1000, stat('pieces'), 2], ['Haberdashery', 'Gather 5,000 pieces', 5000, stat('pieces'), 3], ['Whole Warehouse', 'Gather 20,000 pieces', 20000, stat('pieces'), 6],
  ['Domino Hem', '4 matches from one move', 4, stat('chain'), 2], ['Haute Couture', '6 matches from one move', 6, stat('chain'), 4],
  ['Flower Girl', 'Pick 25 hydrangeas', 25, stat('hydra'), 2], ['Forever Bloom', 'Pick 100 hydrangeas', 100, stat('hydra'), 'cloche'],
  ['Little Shepherd', 'Walk 3 lambs home', 3, stat('lamb'), 2], ['Flower Lamb', 'Walk 8 lambs home', 8, stat('lamb'), 'lamb-flower'], ['Up and Away', 'Free 5 cows', 5, stat('cow'), 3],
  ['Lucky Locks', 'Open 12 chests', 12, stat('chest'), 3], ['Spring Cleaning', 'Brush away 40 webs', 40, stat('web'), 3], ['Shoo!', 'Chase off 4 moths', 4, stat('moth'), 2], ['Moth Proof', 'Chase off 16 moths', 16, stat('moth'), 4],
  ['Against the Clock', 'Win 5 timed levels', 5, stat('timed'), 3],
  ['Garden Gate', 'Solve 3 gardens', 3, gardens, 2], ['Green Fingers', 'Solve all 12 gardens', 12, gardens, 5], ['Not a Step Wasted', 'Gold star in 4 gardens', 4, stat('neat'), 3],
  ['Handy with a Hammer', 'Make 3 studio repairs', 3, repairs, 2], ['Open for Business', 'Finish the studio', 7, repairs, 'banner'],
  ['Full Wardrobe', 'Own 6 outfits', 6, (S, o) => S.own.filter(k => o.includes(k)).length, 3],
  ['Good Habits', 'Finish 10 daily goals', 10, stat('daily'), 3], ['Part of the Lane', 'Finish 50 daily goals', 50, stat('daily'), 6],
  ['Lantern Lighter', 'Light 20 lanterns', 20, stat('light'), 3], ['Lucky Night', 'Finish a Lantern Festival', 1, stat('fest'), 3], ['Making it Home', 'Place 5 treasures in town', 5, S => Object.keys(S.town).length, 3]];
export const reached = (S, i, outfits) => Math.min(ACHIEVEMENTS[i][2], ACHIEVEMENTS[i][3](S, outfits)), ready = (S, i, outfits) => !S.ach[i] && reached(S, i, outfits) >= ACHIEVEMENTS[i][2];

/* ---------- the Lantern Festival: every weekend from Friday to Sunday, and for the winter holidays ---------- */
export function festival(now) {
  const d = dayOf(now), t = new Date(now), y = t.getFullYear(), m = t.getMonth(), date = t.getDate();
  if ((m === 11 && date >= 20) || (m === 0 && date <= 3)) { const w = m ? y : y - 1; return { open: true, id: 'winter' + w, set: w % 2, ends: new Date(w + 1, 0, 4).getTime(), winter: true }; }
  const wd = weekday(d), fri = d + (wd === 0 ? -2 : 5 - wd), open = d >= fri, id = 'w' + weekOf(fri); return { open, id, set: weekOf(fri) % 2, starts: startOf(fri), ends: startOf(fri + 3) };
}
export const span = ms => { const m = Math.max(1, Math.ceil(ms / 6e4)), d = Math.floor(m / 1440), h = Math.floor(m / 60) % 24; return d ? `${d}d ${h}h` : h ? `${h}h ${m % 60}m` : `${m}m`; };
export const festLevel = (set, step) => 101 + set * 4 + step;
