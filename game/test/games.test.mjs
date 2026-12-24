// Secret Letters: node --test game/test/games.test.mjs
import test from 'node:test'; import assert from 'node:assert/strict';
import { NOTES, letter, rowsOf, ROWS, isLetter, mostUseful, starsFor as lettersStars } from '../js/letters-rules.js';
test('every letter fits the painted paper, and its code is fair', () => {
  assert.equal(NOTES.length, 24); assert.equal(new Set(NOTES.map(n => n[0])).size, 24);
  NOTES.forEach(([t], i) => {
    const L = letter(i), up = t.toUpperCase(); assert.deepEqual(L, letter(i)); assert.ok(L.rows.length <= 6, `${i} ${L.rows.length}`); assert.equal(L.rows.flat().join(' '), up); assert.match(up, /^[A-Z ,.]+$/);
    L.rows.forEach((r, k) => { const n = r.join('').length * 1 - r.join('').replace(/[A-Z]/g, '').length * .6 + (r.length - 1) * .6; assert.ok(n <= ROWS[k] + 1e-9, `${i} row ${k} ${n}`); });
    assert.equal(new Set(Object.values(L.code)).size, L.kinds.length); assert.ok(L.kinds.every(c => isLetter(c) && L.code[c] >= 1 && L.code[c] <= 26)); assert.ok(L.given.length >= 2 && L.given.length < L.kinds.length - 3); assert.ok(L.given.every(c => L.kinds.includes(c)));
    const found = [...L.given]; while (found.length < L.kinds.length) { const c = mostUseful(L, found); assert.ok(c && !found.includes(c)); found.push(c); } assert.equal(mostUseful(L, found), undefined);
  });
  assert.equal(lettersStars(0, 0), 3); assert.equal(lettersStars(2, 0), 3); assert.equal(lettersStars(1, 1), 2); assert.equal(lettersStars(9, 4), 1);
});
