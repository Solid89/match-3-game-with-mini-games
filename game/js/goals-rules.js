// Goals, collections, achievements and the festival calendar: only rules, no screens. Everything runs from the phone's own date, so it works offline.
const DAY = 864e5, local = t => t - new Date(t).getTimezoneOffset() * 6e4;
export const dayOf = t => Math.floor(local(t) / DAY), weekOf = d => Math.floor((d + 3) / 7), weekday = d => (d + 4) % 7;   // weeks start on Monday; 0 is Sunday
export const startOf = d => { const u = new Date(d * DAY); return new Date(u.getUTCFullYear(), u.getUTCMonth(), u.getUTCDate()).getTime(); };
const mix = n => { let a = n + 0x6D2B79F5 | 0; a = Math.imul(a ^ a >>> 15, a | 1); a ^= a + Math.imul(a ^ a >>> 7, a | 61); return ((a ^ a >>> 14) >>> 0) / 4294967296; };

/* ---------- daily and weekly goals ---------- */
// Saved games point at these by place, so a retired goal stays in the list with a level she can never reach.
// counts, words, how many (early, after 10 levels, after 20), and the levels she must have won before it can appear
export const DAILY = [
  [['win', n => `Win ${n} levels`, [3, 4, 5], 0], ['score', n => `Score ${n.toLocaleString('en-US')} points`, [12000, 20000, 30000], Infinity], ['clean', n => `Win ${n} levels without items`, [2, 3, 4], 0]],
  [['c0', n => `Gather ${n} pink flowers`, [40, 70, 100], 0], ['c1', n => `Gather ${n} amber buttons`, [40, 70, 100], 0], ['c2', n => `Gather ${n} teal spools`, [40, 70, 100], 0], ['c3', n => `Gather ${n} blue drops`, [40, 70, 100], 0], ['c4', n => `Gather ${n} purple bows`, [40, 70, 100], 5], ['special', n => `Make ${n} special pieces`, [6, 10, 15], 2], ['hydra', n => `Pick ${n} hydrangeas`, [12, 18, 25], 3], ['quilt', n => n > 1 ? `Make ${n} quilt stars` : 'Make a quilt star', [1, 2, 3], 4]],
  [['star3', n => n > 1 ? `3 stars on ${n} levels` : 'Win a level with 3 stars', [1, 2, 3], 0], ['garden', n => n > 1 ? `Solve ${n} gardens` : 'Solve a garden', [1, 2, 3], 0], ['timed', n => n > 1 ? `Win ${n} timed levels` : 'Win a timed level', [1, 2, 3], 7], ['letter', n => n > 1 ? `Solve ${n} secret letters` : 'Solve a secret letter', [1, 2, 3], 1], ['flip', n => `Land ${n} trampoline flips`, [8, 15, 25], Infinity], ['clock', n => n > 1 ? `Play the Clock Tower ${n} times` : 'Play the Clock Tower', [1, 2, 3], 3]]];
export const goalOfDay = ([slot, i, tier = 0]) => { const [k, words, n] = DAILY[slot][i] || DAILY[slot][0]; return [k, words(n[tier]), n[tier]]; };
export const goalsFor = (day, won) => DAILY.map((list, s) => { const ok = list.map((g, i) => i).filter(i => list[i][3] <= won); return { g: [s, ok[Math.floor(mix(day * 31 + s * 7) * ok.length)], won >= 25 ? 2 : won >= 10 ? 1 : 0], got: false }; });
// The weekly prize takes 15 goals, which is five full days. A first week that starts late asks for less. Two small gifts come along the way.
export const FULL_WEEK = 15, needFrom = day => Math.max(3, Math.ceil((7 - (day + 3) % 7) * 3 * FULL_WEEK / 21)), marks = w => [Math.ceil(w.need / 3), Math.ceil(w.need * 2 / 3), w.need], WEEK_GIFTS = [2, 3];
export const weekReady = w => w.took < 3 && w.n >= marks(w)[w.took];
export const WEEK_PRIZES = ['gazebo', 'planter', 'clock', 'crate', 'carousel', 'hat'], FEST_PRIZES = ['arch', 'lantern', 'mirror'];
export const progress = (S, d) => { const [k, , need] = goalOfDay(d.g); return Math.min(need, Math.max(0, (S.stats[k] || 0) - (S.daily.base[k] || 0))); };
export const doneGoal = (S, d) => progress(S, d) >= goalOfDay(d.g)[2];
// A new day brings three new goals. Whatever was finished but not collected is collected for her, so nothing is ever lost. Returns gifts to hand over.
export function rollover(S, now) {
  const day = dayOf(now), week = weekOf(day), w = S.week; if (w && !w.need) { w.need = needFrom(S.daily?.day ?? day); w.took = w.got ? 3 : 0; }   // a week begun before this version
  S.daily?.goals.forEach(d => { if (goalOfDay(d.g)[0] === 'flip' && !d.got && !doneGoal(S, d)) d.g[1] = 1; if (goalOfDay(d.g)[0] === 'score' && !d.got && !doneGoal(S, d)) d.g[1] = 2; });      // the trampoline and the points are gone: a garden, or wins without items, instead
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

/* ---------- achievements: name, words, how many, what counts, and what it gives (a treasure or a number of items). Saved games know them by place, so a retired one stays, marked 'gone' ---------- */
const stat = k => S => S.stats[k] || 0, wins = S => Object.keys(S.stars).length, stars = S => Object.values(S.stars).reduce((a, b) => a + b, 0), threes = S => Object.values(S.stars).filter(n => n === 3).length, gardens = S => Object.keys(S.paths).length, repairs = S => Object.keys(S.repairs).length, letters = S => Object.keys(S.letters || {}).length, arcade = k => S => S.arcade?.[k]?.stars || 0;
export const ACHIEVEMENTS = [
  ['First Stitch', 'Win 10 levels', 10, wins, 2], ['Royal Appointment', 'Win 50 levels', 50, wins, 'pins'], ['Walking the Lane', 'Win 150 levels', 150, wins, 4], ['The Whole Lane', 'Win all 1,000 levels', 1000, wins, 20],
  ['Stargazer', 'Earn 60 stars', 60, stars, 3], ['Star Collector', 'Earn 1,000 stars', 1000, stars, 8], ['Golden Fox', 'Earn 300 stars', 300, stars, 'fox-gold'], ['Every Last Star', 'Earn all 3,000 stars', 3000, stars, 25],
  ['Best Dressed', '3 stars on 30 levels', 30, threes, 4], ['Show-stopper', '3 stars on 250 levels', 250, threes, 8],
  ['Sharp Needle', 'Make 400 special pieces', 400, stat('special'), 3], ['Golden Scissors', 'Make 2,000 special pieces', 2000, stat('special'), 'scissors'], ['Master of the Trade', 'Make 10,000 special pieces', 10000, stat('special'), 10],
  ['Quilt Maker', 'Make 75 quilt stars', 75, stat('quilt'), 4], ['Star Quilt', 'Make 750 quilt stars', 750, stat('quilt'), 8],
  ['Button Box', 'Gather 10,000 pieces', 10000, stat('pieces'), 3], ['Haberdashery', 'Gather 60,000 pieces', 60000, stat('pieces'), 5], ['Whole Warehouse', 'Gather 250,000 pieces', 250000, stat('pieces'), 10],
  ['Domino Hem', '7 matches from one move', 7, stat('chain'), 3], ['Haute Couture', '11 matches from one move', 11, stat('chain'), 8],
  ['Flower Girl', 'Pick 250 hydrangeas', 250, stat('hydra'), 3], ['Forever Bloom', 'Pick 1,000 hydrangeas', 1000, stat('hydra'), 'cloche'],
  ['Little Shepherd', 'Walk 25 lambs home', 25, stat('lamb'), 3], ['Flower Lamb', 'Walk 100 lambs home', 100, stat('lamb'), 'lamb-flower'], ['Up and Away', 'Free 75 cows', 75, stat('cow'), 6],
  ['Lucky Locks', 'Open 200 chests', 200, stat('chest'), 5], ['Spring Cleaning', 'Brush away 500 webs', 500, stat('web'), 5], ['Shoo!', 'Chase off 40 moths', 40, stat('moth'), 4], ['Moth Proof', 'Chase off 250 moths', 250, stat('moth'), 10],
  ['Against the Clock', 'Win 75 timed levels', 75, stat('timed'), 6],
  ['Garden Gate', 'Solve 12 gardens', 12, gardens, 4], ['Green Fingers', 'Solve all 24 gardens', 24, gardens, 8], ['Not a Step Wasted', 'Gold star in 16 gardens', 16, stat('neat'), 6],
  ['Handy with a Hammer', 'Make 5 studio repairs', 5, repairs, 3], ['Open for Business', 'Finish the studio', 7, repairs, 'banner'],
  ['Full Wardrobe', 'Own 9 outfits', 9, (S, o) => S.own.filter(k => o.includes(k)).length, 8],
  ['Good Habits', 'Finish 60 daily goals', 60, stat('daily'), 5], ['Part of the Lane', 'Finish 365 daily goals', 365, stat('daily'), 15],
  ['Lantern Lighter', 'Light 200 lanterns', 200, stat('light'), 6], ['Lucky Night', 'Finish 5 Lantern Festivals', 5, stat('fest'), 6], ['Making it Home', 'Place 12 treasures in town', 12, S => Object.keys(S.town).length, 6],
  ['Pen Pal', 'Solve 10 secret letters', 10, letters, 3], ['Letter Chest', 'Solve 18 secret letters', 18, letters, 'letter-chest'], ['Every Last Word', 'Solve all 24 secret letters', 24, letters, 8],
  ['Head over Heels', 'Land 500 trampoline flips', 500, stat('flip'), 5, 'gone'], ['Triple Twirl', '4 flips in one jump', 4, stat('triple'), 5, 'gone'], ['Little Trampoline', '3 stars on all of Trampoline Green, levels 41 to 50', 10, S => [41, 42, 43, 44, 45, 46, 47, 48, 49, 50].filter(n => S.stars[n] === 3).length, 'trampoline'], ['Beat the Bell', '3 stars at the Clock Tower', 3, arcade('clock'), 'bell-sheep'],
  ['Patch by Patch', 'Gather 2,500 quilt squares', 2500, stat('patch'), 6], ['Hide and Seek', 'Find 75 foxes', 75, stat('fox'), 6], ['Keeper of the Keys', 'Pick up 60 keys', 60, stat('key'), 6], ['On a Roll', 'Unwind 150 balls of yarn', 150, stat('yarn'), 6], ['Just in Time', 'Stop 150 clocks', 150, stat('tick'), 8], ['Clear Skies', 'Catch 250 fluttering moths', 250, stat('flit'), 8]];
export const reached = (S, i, outfits) => Math.min(ACHIEVEMENTS[i][2], ACHIEVEMENTS[i][3](S, outfits)), ready = (S, i, outfits) => !S.ach[i] && !ACHIEVEMENTS[i][5] && reached(S, i, outfits) >= ACHIEVEMENTS[i][2];

/* ---------- the Lantern Festival: every weekend from Friday to Sunday, and for the winter holidays ---------- */
export function festival(now) {
  const d = dayOf(now), t = new Date(now), y = t.getFullYear(), m = t.getMonth(), date = t.getDate();
  if ((m === 11 && date >= 20) || (m === 0 && date <= 3)) { const w = m ? y : y - 1; return { open: true, id: 'winter' + w, set: w % 2, ends: new Date(w + 1, 0, 4).getTime(), winter: true }; }
  const wd = weekday(d), fri = d + (wd === 0 ? -2 : 5 - wd), open = d >= fri, id = 'w' + weekOf(fri); return { open, id, set: weekOf(fri) % 2, starts: startOf(fri), ends: startOf(fri + 3) };
}
export const span = ms => { const m = Math.max(1, Math.ceil(ms / 6e4)), d = Math.floor(m / 1440), h = Math.floor(m / 60) % 24; return d ? `${d}d ${h}h` : h ? `${h}h ${m % 60}m` : `${m}m`; };
export const festLevel = (set, step) => 9001 + set * 4 + step;
