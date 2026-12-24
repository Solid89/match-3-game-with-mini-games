// What Mira owns and wears, and the pictures of her wearing it.
import { S, save } from './save.js'; import { FITS } from './fits.js'; import { picture, puppet, wearing, MIRA } from './puppet.js';
// Names from isiXhosa: umtshakazi, a bride; umbhaco, the traditional Xhosa cloth and dress; iqhiya, a head wrap; intsimbi, beads; induku, a carved stick.
export const OUTFITS = [['teal-atelier', 'Teal Atelier'], ['rose-evening', 'Rose Evening'], ['golden-market', 'Golden Market'], ['patchwork-wrap-dress', 'Patchwork Wrap Dress'], ['teal-jumpsuit', 'Teal Jumpsuit'], ['winter-coat', 'Winter Coat'], ['cable-knit', 'Cable Knit'], ['umbhaco', 'Umbhaco Evening Gown'], ['umtshakazi', 'Umtshakazi Wedding Gown']];
export const HAIR = [['curls', 'Curls'], ['wrap', 'Berry Head Wrap'], ['puff', 'Curly Puff'], ['braids', 'Box Braids'], ['bun', 'Low Bun']];
// name, place (only one thing per place), and where it can go: all outfits, everyday ones, or gowns
export const ACC = [['pearl-drops', 'Pearl Drops', 'ears'], ['gold-hoops', 'Gold Hoops', 'ears'], ['daisies', 'Daisy Earrings', 'ears'], ['berry-headband', 'Berry Headband', 'hair'], ['flower-clip', 'Flower Clip', 'hair'], ['silk-scarf', 'Silk Scarf', 'neck'], ['gem-brooch', 'Gem Brooch', 'pin'], ['plum-purse', 'Plum Purse', 'bag'],
  ['watch-rose', 'Rose Gold Watch', 'wrist'], ['watch-silver', 'Silver Watch', 'wrist'], ['band', 'Diamond Band', 'ring'], ['ring-v', 'Chevron Ring', 'ring'], ['ring-oval', 'Oval Solitaire', 'ring'], ['iqhiya', 'Iqhiya Head Wrap', 'wrap'], ['intsimbi', 'Intsimbi Shoulder Beads', 'beads'], ['cuffs', 'Intsimbi Cuff Beads', 'cuffs'], ['induku', 'Induku Carved Staff', 'staff']];
export const nameOf = Object.fromEntries([...OUTFITS, ...HAIR, ...ACC]);
export const isGown = o => o === 'umbhaco' || o === 'umtshakazi';
export function file(l = S.look) {
  if (isGown(l.outfit)) return l.outfit + (l.full ? '' : '-' + (l.gown && l.gown !== 'bun' ? l.gown : 'plain'));   // the low bun is the hair the gowns were painted with
  if (l.outfit === 'teal-atelier') return { curls: 'teal-atelier', wrap: 'head-wrap', puff: 'curly-puff', braids: 'box-braids' }[l.hair] || 'teal-atelier';
  return l.outfit + ({ wrap: '-head-wrap', puff: '-puff', braids: '-braids' }[l.hair] || '');
}
const covered = (l, k) => (l.hair === 'wrap' && !isGown(l.outfit) && ['berry-headband', 'flower-clip'].includes(k));   // no room under a head wrap
export const canWear = (k, l = S.look) => !!FITS[file(l)]?.[k] && !covered(l, k);
export const worn = (l = S.look) => l.acc.filter(k => canWear(k, l));
export const canHair = (h, o = S.look.outfit) => h !== (isGown(o) ? 'wrap' : 'bun');
export const hairNow = (l = S.look) => isGown(l.outfit) ? l.full ? '' : l.gown || 'bun' : l.hair;
export function putOn(k) {
  const l = S.look;
  if (OUTFITS.some(x => x[0] === k)) { l.outfit = k; if (isGown(k)) l.full = true; }
  else if (HAIR.some(x => x[0] === k)) { if (isGown(l.outfit)) { l.gown = k; l.full = false; } else l.hair = k; }
  else { const place = ACC.find(x => x[0] === k)[2]; if (l.acc.includes(k)) l.acc = l.acc.filter(x => x !== k); else l.acc = [...l.acc.filter(x => ACC.find(y => y[0] === x)?.[2] !== place), k]; }
  save();
}
export const own = k => { if (!S.own.includes(k)) { S.own.push(k); save(); } };
export const has = k => k === 'bun' || S.own.includes(k);

const Z = 2, W = 532, H = 1044, pics = {}, load = n => pics[n] ??= picture(`img/${n}.webp`).catch(e => { delete pics[n]; throw e; });
const sheet = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; return [c, x]; };
// Her whole picture, dressed, twice the painted size
export async function dressed(l = S.look) {
  const f = file(l), on = worn(l), [base, acc] = await Promise.all([load('looks/' + f), on.length ? load(`looks/${f}-acc`) : null]), [c, x] = sheet(W * Z, H * Z);
  x.drawImage(base, 0, 0, W * Z, H * Z); for (const k of on) { const [sx, sy, w, h, px, py] = FITS[f][k]; x.drawImage(acc, sx, sy, w, h, px * Z, py * Z, w, h); }
  return c;
}
// Where the portrait's own measurements land in a crop of the full picture
const place = (f, [cx, cy, cw, ch]) => { const [dx, dy] = FITS[f]?.face || [0, 0], z = FITS[f]?.size || 1, X = v => (271.5 + dx + (v - 271.5) * z - cx) / cw, Y = v => (110 + dy + (v - 110) * z - cy) / ch; return { x: X(52), y: Y(15), w: 430 * z / cw, h: 395 * z / ch, eyes: [X(253.8), Y(97.4), X(291.9), Y(97.4), .0115 * 395 * z / ch] }; };   // size: her face, next to the first picture
// Her own shadow on the ground: a flattened copy of her outline, and dark patches right where her shoes or hem touch
let last = null; function shade(box) {
  const c = last; if (!c) return; const [o, x] = sheet(W * 2, H * .55), ox = W * .4, oy = H * .55, g = sheet(W / 2, H / 2), k = g[1]; k.drawImage(c, 0, 0, W / 2, H / 2); const px = k.getImageData(0, 0, W / 2, H / 2).data, w = W / 2, h = H / 2; let foot = 0;
  for (let y = h - 1; y > 0 && !foot; y--) { let n = 0; for (let i = 0; i < w; i++) n += px[(y * w + i) * 4 + 3] > 120; if (n > 3) foot = y; }
  const runs = []; for (let i = 0, on = -1; i <= w; i++) { let solid = false; for (let y = foot - 5; i < w && y <= foot; y++) solid ||= px[(y * w + i) * 4 + 3] > 120; if (solid && on < 0) on = i; if (!solid && on >= 0) { const near = runs.at(-1); if (near && on - near[1] < 5) near[1] = i; else runs.push([on, i]); on = -1; } }
  k.globalCompositeOperation = 'source-in'; const fade = k.createLinearGradient(0, 0, 0, foot); fade.addColorStop(0, '#2a0d2066'); fade.addColorStop(1, '#2a0d20'); k.fillStyle = fade; k.fillRect(0, 0, w, h);
  const Y = foot * 2 - oy, [o2, z] = sheet(W * 2, H * .55); x.setTransform(1, 0, -.62, .2, ox + .62 * foot * 2, Y - .2 * foot * 2); x.drawImage(g[0], 0, 0, W, H);      // softened by the page, because not every phone can blur here
  const spot = (q, a, b, rise, tall, al) => { q.globalAlpha = al; q.fillStyle = '#23091a'; q.beginPath(); q.ellipse(ox + a + b, Y - rise, (b - a) * 1.1 + 4, tall, 0, 0, 7); q.fill(); };
  x.setTransform(1, 0, 0, 1, 0, 0); spot(x, runs[0]?.[0] ?? 0, runs.at(-1)?.[1] ?? w, 10, 30, 1); runs.forEach(([a, b]) => { spot(z, a, b + 4, 4, 12, 1); });
  box.querySelectorAll('.ground').forEach(e => e.remove()); o.className = 'ground far'; o2.className = 'ground near'; box.prepend(o, o2);
}
export async function figure() { const c = last = await dressed(); return wearing({ idle: c }, place(file(), [0, 0, W, H])); }
export async function portrait() {
  if (file() === 'teal-atelier' && !worn().length) return Object.fromEntries(Object.entries(MIRA).map(([k, v]) => [k, { ...v }]));   // her own painted poses
  const f = file(), [dx, dy] = FITS[f]?.face || [0, 0], z = FITS[f]?.size || 1, crop = isGown(S.look.outfit) ? [272.8 + dx - 250, 0, 500, 571] : [52 + dx, dy > 10 ? 0 : 15 + Math.min(dy, 6), 430, 491], full = await dressed(), out = {};
  const faces = await Promise.all(['happy', 'cheering', 'surprised', 'worried'].map(n => load('face-' + n)));
  for (const [i, n] of ['idle', 'happy', 'cheering', 'surprised', 'worried'].entries()) {
    const [c, x] = sheet(crop[2] * Z, crop[3] * Z); x.drawImage(full, -crop[0] * Z, -crop[1] * Z);
    if (i) { const k = 430 / 871; x.drawImage(faces[i - 1], (271.5 + dx + (52 + 370 * k - 271.5) * z - crop[0]) * Z, (110 + dy + (15 + 105 * k - 110) * z - crop[1]) * Z, 156 * k * z * Z, 188 * k * z * Z); }
    out[n] = c;
  }
  return wearing(out, place(f, crop));
}
// Two living Miras: her face in a level, and her whole figure at home and in the wardrobe. Each keeps its own canvas and changes clothes in it.
function living(make) {
  let pup = null, at = '', busy = null; const c = document.createElement('canvas'); c.setAttribute('role', 'img'); c.setAttribute('aria-label', 'Mira');
  const key = () => JSON.stringify([file(), worn()]);
  const update = async () => { const k = key(); if (k === at) return; const poses = await make(); if (!pup) pup = await puppet(c, poses, 'idle'); else await pup.dress(poses, 'idle'); at = k; if (key() !== at) await update(); };
  return { canvas: c, get pup() { return pup; }, async show(box) {
    if (c.parentElement !== box) box.append(c);
    try { await (busy = (busy || Promise.resolve()).catch(() => {}).then(update)); box.classList.add('live'); $img(box, false); if (this === body) shade(box); } catch { c.hidden = true; box.classList.remove('live'); await $img(box, true, make); }
    return pup;
  } };
}
// No drawing chip: a still picture of her, dressed the same
async function $img(box, on, make) { let e = box.querySelector('.still'); if (!on) { e?.remove(); return; } try { const p = await make(); const s = p.idle.src, n = s instanceof HTMLCanvasElement ? s : Object.assign(new Image(), { src: s }); n.className = 'still'; e?.remove(); box.append(n); } catch { /* the words still work without her */ } }
export const face = living(portrait), body = living(figure);
