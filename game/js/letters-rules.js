// Secret Letters: a hidden message where every letter is a number, the same number each time. Only rules here, no screen.
export const NOTES = [
  ['A stitch in time saves nine.', 'An old sewing saying'], ['Measure twice, cut once.', 'The dressmaker\'s rule'], ['Home is where the heart is.', 'An old saying'], ['Many hands make light work.', 'An old saying'],
  ['Jump high and land softly.', 'Mira\'s trampoline tip'], ['Laughter is the best medicine.', 'An old saying'], ['Sew a little love into every seam.', 'From Mira\'s notebook'], ['Every cloud has a silver lining.', 'An old saying'],
  ['A person is a person through other people.', 'A Xhosa proverb'], ['Never lend out your best scissors.', 'Mira\'s golden rule'], ['The early bird catches the worm.', 'An old saying'], ['Quilts are hugs you can keep.', 'Stitched on a quilt'],
  ['Actions speak louder than words.', 'An old saying'], ['Wear the dress. Today is the occasion.', 'Pinned to a parcel'], ['Good things come to those who wait.', 'An old saying'], ['The best pockets are secret pockets.', 'From Mira\'s notebook'],
  ['Where there is a will, there is a way.', 'An old saying'], ['Dance first. Fold the laundry later.', 'On the studio door'], ['Birds of a feather flock together.', 'An old saying'], ['When life gives you lemons, make lemonade.', 'An old saying'],
  ['Fortune favors the bold.', 'An old saying'], ['Old friends and warm socks never let you down.', 'Tucked in a sock drawer'], ['Practice makes perfect.', 'An old saying'], ['The last stitch is only a new beginning.', 'The last page']];
export const ROWS = [9, 10, 11, 11, 12, 12, 13], isLetter = c => c >= 'A' && c <= 'Z';     // the painted paper gets wider toward the bottom
const rng = s => () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const mix = (a, r) => { const o = [...a]; for (let i = o.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [o[i], o[j]] = [o[j], o[i]]; } return o; };
const long = w => [...w].reduce((a, c) => a + (isLetter(c) ? 1 : .4), 0);
export function rowsOf(text) {                         // whole words only; a space takes a little over half a square
  const rows = [[]]; let room = ROWS[0]; for (const w of text.toUpperCase().split(' ')) { const n = long(w) + (rows.at(-1).length ? .6 : 0); if (n > room) { rows.push([w]); room = (ROWS[rows.length - 1] ?? 0) - long(w); } else { rows.at(-1).push(w); room -= n; } } return rows;
}
// Letter i always has the same code and the same letters filled in. Later ones start with fewer.
export function letter(i) {
  const [text, from] = NOTES[i], r = rng(i * 97 + 11), up = text.toUpperCase(), kinds = [...new Set([...up].filter(isLetter))], nums = mix(Array.from({ length: 26 }, (_, k) => k + 1), r), code = Object.fromEntries(mix(kinds, r).map((c, k) => [c, nums[k]]));
  const share = i < 1 ? .55 : i < 6 ? .45 : i < 14 ? .32 : .2, given = mix(kinds, r).slice(0, Math.max(2, Math.round(kinds.length * share))); return { i, text, from, rows: rowsOf(text), code, kinds, given };
}
export const starsFor = (miss, hints) => { const c = miss + hints * 2; return c <= 2 ? 3 : c <= 6 ? 2 : 1; };
export const mostUseful = (L, found) => L.kinds.filter(c => !found.includes(c)).sort((a, b) => [...L.text.toUpperCase()].filter(c => c === b).length - [...L.text.toUpperCase()].filter(c => c === a).length)[0];
