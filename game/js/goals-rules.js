// Goals, collections, achievements and the festival calendar: only rules, no screens. Everything runs from the phone's own date, so it works offline.
const DAY = 864e5, local = t => t - new Date(t).getTimezoneOffset() * 6e4;
export const dayOf = t => Math.floor(local(t) / DAY), weekOf = d => Math.floor((d + 3) / 7), weekday = d => (d + 4) % 7;   // weeks start on Monday; 0 is Sunday
export const startOf = d => { const u = new Date(d * DAY); return new Date(u.getUTCFullYear(), u.getUTCMonth(), u.getUTCDate()).getTime(); };
const mix = n => { let a = n + 0x6D2B79F5 | 0; a = Math.imul(a ^ a >>> 15, a | 1); a ^= a + Math.imul(a ^ a >>> 7, a | 61); return ((a ^ a >>> 14) >>> 0) / 4294967296; };

/* ---------- daily and weekly goals ---------- */
// counts, words, how many (early, after 10 levels, after 20), and the levels she must have won before it can appear
export const DAILY = [
  [['win', n => `Win ${n} levels`, [3, 4, 5], 0], ['score', n => `Score ${n.toLocaleString('en-US')} points`, [12000, 20000, 30000], 0]],
  [['c0', n => `Gather ${n} pink flowers`, [40, 70, 100], 0], ['c1', n => `Gather ${n} amber buttons`, [40, 70, 100], 0], ['c2', n => `Gather ${n} teal spools`, [40, 70, 100], 0], ['c3', n => `Gather ${n} blue drops`, [40, 70, 100], 0], ['c4', n => `Gather ${n} purple bows`, [40, 70, 100], 5], ['special', n => `Make ${n} special pieces`, [6, 10, 15], 2], ['hydra', n => `Pick ${n} hydrangeas`, [12, 18, 25], 3], ['quilt', n => n > 1 ? `Make ${n} quilt stars` : 'Make a quilt star', [1, 2, 3], 4]],
  [['star3', n => n > 1 ? `3 stars on ${n} levels` : 'Win a level with 3 stars', [1, 2, 3], 0], ['garden', n => n > 1 ? `Solve ${n} gardens` : 'Solve a garden', [1, 2, 3], 0], ['timed', n => n > 1 ? `Win ${n} timed levels` : 'Win a timed level', [1, 2, 3], 7], ['letter', n => n > 1 ? `Solve ${n} secret letters` : 'Solve a secret letter', [1, 2, 3], 1], ['flip', n => `Land ${n} trampoline flips`, [8, 15, 25], 2], ['clock', n => n > 1 ? `Play the Clock Tower ${n} times` : 'Play the Clock Tower', [1, 2, 3], 3]]];
export const goalOfDay = ([slot, i, tier = 0]) => { const [k, words, n] = DAILY[slot][i] || DAILY[slot][0]; return [k, words(n[tier]), n[tier]]; };
export const goalsFor = (day, won) => DAILY.map((list, s) => { const ok = list.map((g, i) => i).filter(i => list[i][3] <= won); return { g: [s, ok[Math.floor(mix(day * 31 + s * 7) * ok.length)], won >= 20 ? 2 : won >= 10 ? 1 : 0], got: false }; });
// The weekly prize takes 15 goals, which is five full days. A first week that starts late asks for less. Two small gifts come along the way.
export const FULL_WEEK = 15, needFrom = day => Math.max(3, Math.ceil((7 - (day + 3) % 7) * 3 * FULL_WEEK / 21)), marks = w => [Math.ceil(w.need / 3), Math.ceil(w.need * 2 / 3), w.need], WEEK_GIFTS = [2, 3];
export const weekReady = w => w.took < 3 && w.n >= marks(w)[w.took];
export const WEEK_PRIZES = ['gazebo', 'planter', 'clock', 'crate', 'carousel', 'hat'], FEST_PRIZES = ['arch', 'lantern', 'mirror'];
export const progress = (S, d) => { const [k, , need] = goalOfDay(d.g); return Math.min(need, Math.max(0, (S.stats[k] || 0) - (S.daily.base[k] || 0))); };
export const doneGoal = (S, d) => progress(S, d) >= goalOfDay(d.g)[2];
// A new day brings three new goals. Whatever was finished but not collected is collected for her, so nothing is ever lost. Returns gifts to hand over.
export function rollover(S, now) {
  const day = dayOf(now), week = weekOf(day), w = S.week; if (w && !w.need) { w.need = needFrom(S.daily?.day ?? day); w.took = w.got ? 3 : 0; }   // a week begun before this version
  if (S.daily?.day === day) return { items: 0, treasures: [] };
  let items = 0; const treasures = [];
  if (S.daily) for (const d of S.daily.goals) if (!d.got && doneGoal(S, d)) { d.got = true; items += 2; w.n++; S.stats.daily = (S.stats.daily || 0) + 1; }
  if (w && w.w !== week) while (weekReady(w)) { if (w.took < 2) items += WEEK_GIFTS[w.took]; else { const p = nextOf(S, WEEK_PRIZES); if (p) { S.treasures.push(p); treasures.push(p); } else items += 5; S.stats.week = (S.stats.week || 0) + 1; } w.took++; }
  if (!w || w.w !== week) S.week = { w: week, n: 0, took: 0, need: w ? FULL_WEEK : needFrom(day) };
  S.daily = { day, base: { ...S.stats }, goals: goalsFor(day, Object.keys(S.stars).length) }; return { items, treasures };
}
export const nextOf = (S, list) => list.find(k => !S.treasures.includes(k)) || null;

/* ---------- collections ---------- */
export const SETS = [
  ['Fashion Heritage', [['fox-gold', 'Golden Fox', 'The lane\'s oldest friend, cast in gold.'], ['banner', 'Thread Banner', 'It hung over the very first shop.'], ['lamb-flower', 'Flower Lamb', 'With a blossom for every lamb walked home.'], ['cloche', 'Hydrangea Cloche', 'A studio bloom that never fades.'], ['scissors', 'Golden Scissors', 'They have opened every fair since the first.'], ['pins', 'Royal Pincushion', 'Fit for a queen, but not the Moth Queen.']]],
  ['Village Treasures', [['gazebo', 'Rose Gazebo', 'The best seat for a summer evening.'], ['planter', 'Hydrangea Urn', 'It overflows all year round.'], ['clock', 'Little Clock Tower', 'Always right, twice a day at least.'], ['crate', 'Market Crate', 'Lavender, linen and thread from the market.'], ['carousel', 'Patchwork Carousel', 'Every horse has its own quilt.'], ['hat', 'The Runway Hat', 'It stole the show, and then the shop window.']]],
  ['Festival Keepsakes', [['arch', 'Lantern Arch', 'Walk under it and make a wish.'], ['lantern', 'Wishing Lantern', 'The last light of the festival.'], ['mirror', 'Brass Mirror', 'It only shows your best side.']]],
  ['Fairground Prizes', [['letter-chest', 'Letter Chest', 'Every secret in it is a kind one.'], ['trampoline', 'Little Trampoline', 'The hedgehogs use it after dark.'], ['bell-sheep', 'Bell Sheep', 'She rings on the hour, more or less.']]]];
export const TREASURE = Object.fromEntries(SETS.flatMap(([, l]) => l.map(([k, n, t]) => [k, { n, t }])));

/* ---------- achievements: name, words, how many, what counts, and what it gives (a treasure, something to wear, or a number of items) ---------- */
const stat = k => S => S.stats[k] || 0, wins = S => Object.keys(S.stars).length, stars = S => Object.values(S.stars).reduce((a, b) => a + b, 0), threes = S => Object.values(S.stars).filter(n => n === 3).length, gardens = S => Object.keys(S.paths).length, repairs = S => Object.keys(S.repairs).length, letters = S => Object.keys(S.letters || {}).length, arcade = k => S => S.arcade?.[k]?.stars || 0;
export const ACHIEVEMENTS = [
  ['First Stitch', 'Win 3 levels', 3, wins, 2], ['Royal Appointment', 'Win 5 levels', 5, wins, 'pins'], ['Walking the Lane', 'Win 15 levels', 15, wins, 3], ['The Whole Lane', 'Win all 30 levels', 30, wins, 'intsimbi'],
  ['Stargazer', 'Earn 15 stars', 15, stars, 2], ['Star Collector', 'Earn 35 stars', 35, stars, 'silk-scarf'], ['Golden Fox', 'Earn 60 stars', 60, stars, 'fox-gold'], ['Every Last Star', 'Earn all 90 stars', 90, stars, 'induku'],
  ['Best Dressed', '3 stars on 5 levels', 5, threes, 'flower-clip'], ['Show-stopper', '3 stars on 15 levels', 15, threes, 'teal-jumpsuit'],
  ['Sharp Needle', 'Make 25 special pieces', 25, stat('special'), 2], ['Golden Scissors', 'Make 100 special pieces', 100, stat('special'), 'scissors'], ['Master of the Trade', 'Make 400 special pieces', 400, stat('special'), 'gem-brooch'],
  ['Quilt Maker', 'Make 5 quilt stars', 5, stat('quilt'), 2], ['Star Quilt', 'Make 40 quilt stars', 40, stat('quilt'), 'band'],
  ['Button Box', 'Gather 1,000 pieces', 1000, stat('pieces'), 2], ['Haberdashery', 'Gather 5,000 pieces', 5000, stat('pieces'), 'plum-purse'], ['Whole Warehouse', 'Gather 20,000 pieces', 20000, stat('pieces'), 'watch-silver'],
  ['Domino Hem', '4 matches from one move', 4, stat('chain'), 2], ['Haute Couture', '6 matches from one move', 6, stat('chain'), 'ring-v'],
  ['Flower Girl', 'Pick 25 hydrangeas', 25, stat('hydra'), 2], ['Forever Bloom', 'Pick 100 hydrangeas', 100, stat('hydra'), 'cloche'],
  ['Little Shepherd', 'Walk 3 lambs home', 3, stat('lamb'), 2], ['Flower Lamb', 'Walk 8 lambs home', 8, stat('lamb'), 'lamb-flower'], ['Up and Away', 'Free 5 cows', 5, stat('cow'), 'daisies'],
  ['Lucky Locks', 'Open 12 chests', 12, stat('chest'), 3], ['Spring Cleaning', 'Brush away 40 webs', 40, stat('web'), 3], ['Shoo!', 'Chase off 4 moths', 4, stat('moth'), 2], ['Moth Proof', 'Chase off 16 moths', 16, stat('moth'), 'ring-oval'],
  ['Against the Clock', 'Win 5 timed levels', 5, stat('timed'), 'watch-rose'],
  ['Garden Gate', 'Solve 3 gardens', 3, gardens, 2], ['Green Fingers', 'Solve all 12 gardens', 12, gardens, 'braids'], ['Not a Step Wasted', 'Gold star in 4 gardens', 4, stat('neat'), 3],
  ['Handy with a Hammer', 'Make 3 studio repairs', 3, repairs, 2], ['Open for Business', 'Finish the studio', 7, repairs, 'banner'],
  ['Full Wardrobe', 'Own 6 outfits', 6, (S, o) => S.own.filter(k => o.includes(k)).length, 3],
  ['Good Habits', 'Finish 10 daily goals', 10, stat('daily'), 'berry-headband'], ['Part of the Lane', 'Finish 50 daily goals', 50, stat('daily'), 'winter-coat'],
  ['Lantern Lighter', 'Light 20 lanterns', 20, stat('light'), 'cuffs'], ['Lucky Night', 'Finish a Lantern Festival', 1, stat('fest'), 3], ['Making it Home', 'Place 5 treasures in town', 5, S => Object.keys(S.town).length, 3],
  ['Pen Pal', 'Solve 4 secret letters', 4, letters, 2], ['Letter Chest', 'Solve 12 secret letters', 12, letters, 'letter-chest'], ['Every Last Word', 'Solve all 24 secret letters', 24, letters, 'cable-knit'],
  ['Head over Heels', 'Land 40 trampoline flips', 40, stat('flip'), 3], ['Triple Twirl', '3 flips in one jump', 3, stat('triple'), 3], ['Little Trampoline', '3 stars on the Trampoline', 3, arcade('tramp'), 'trampoline'], ['Beat the Bell', '3 stars at the Clock Tower', 3, arcade('clock'), 'bell-sheep']];
export const reached = (S, i, outfits) => Math.min(ACHIEVEMENTS[i][2], ACHIEVEMENTS[i][3](S, outfits)), ready = (S, i, outfits) => !S.ach[i] && reached(S, i, outfits) >= ACHIEVEMENTS[i][2];

/* ---------- the Lantern Festival: every weekend from Friday to Sunday, and for the winter holidays ---------- */
export function festival(now) {
  const d = dayOf(now), t = new Date(now), y = t.getFullYear(), m = t.getMonth(), date = t.getDate();
  if ((m === 11 && date >= 20) || (m === 0 && date <= 3)) { const w = m ? y : y - 1; return { open: true, id: 'winter' + w, set: w % 2, ends: new Date(w + 1, 0, 4).getTime(), winter: true }; }
  const wd = weekday(d), fri = d + (wd === 0 ? -2 : 5 - wd), open = d >= fri, id = 'w' + weekOf(fri); return { open, id, set: weekOf(fri) % 2, starts: startOf(fri), ends: startOf(fri + 3) };
}
export const span = ms => { const m = Math.max(1, Math.ceil(ms / 6e4)), d = Math.floor(m / 1440), h = Math.floor(m / 60) % 24; return d ? `${d}d ${h}h` : h ? `${h}h ${m % 60}m` : `${m}m`; };
export const festLevel = (set, step) => 101 + set * 4 + step;
