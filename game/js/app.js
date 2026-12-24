// Patchwork Lane: loading, the street at home, the map, settings.
import './touch.js';
import { S, save, pack, restore, starCount, nextLevel } from './save.js';
import { $, $$, calm, wait, define, go, sfx, wake, card, close, big, toast, setMuted, screen } from './ui.js';
import { LEVELS, COUNT, LANE } from './levels.js'; import { AREAS } from './areas.js';
import { FILES, gotImage, book, dev as level } from './level.js';
import { purse, fixed, REPAIRS } from './studio.js'; import './wardrobe.js'; import { dev as paths } from './paths.js'; import './games.js'; import { dev as letters } from './letters.js';
import { body, face, own, OUTFITS, HAIR, ACC, file, putOn } from './wear.js';
import './goals.js'; import { town, placeOf } from './treasures.js'; import { festOpen, festInfo } from './festival.js'; import { goalsReady, achReady, time, track } from './track.js'; import { TREASURE } from './goals-rules.js'; import { catchUp } from './rewards.js'; catchUp();
import { VERSION } from './version.js';

/* ---------- home ---------- */
const HELLO = ['Ready when you are!', 'What shall we wear today?', 'The lane looks better already.', 'I saved you a seat.', 'Pins, thread, go!'];
define('home', async () => {
  const n = nextLevel(); $('#play span').innerHTML = n > COUNT ? 'Choose a level' : `Play<small>Level ${n}</small>`; $('#home .purse b').textContent = purse(); $('#tostudio small').textContent = `${fixed()} of ${REPAIRS.length}`;
  const tag = (q, t) => { const e = $(q + ' b'); e.hidden = !t; e.textContent = t; }; tag('#togoals', goalsReady()); tag('#totreasures', achReady()); tag('#tofest', festOpen() ? festInfo().split(' ')[0] : '');
  const can = REPAIRS.some(([, c], i) => !(i in S.repairs) && c <= purse()); $('#tostudio').classList.toggle('ping', can);
  $('#home .hello').textContent = !Object.keys(S.stars).length ? "Hi, I'm Mira! Help me mend the lane." : can ? 'We have enough stars for a repair!' : HELLO[Math.floor(Math.random() * HELLO.length)];
  const p = await body.show($('#stand')); p?.kick(.8);
});
$('#play').onclick = () => { wake(); const n = nextLevel(); n > COUNT ? go('map') : go('level', n); };
$('#stand').onclick = () => { wake(); body.pup?.kick(1.4); body.pup?.look(Math.random() * 2 - 1); sfx.tap(); };
$$('[data-go]').forEach(b => { b.onclick = () => { wake(); sfx.tap(); go(b.dataset.go); }; });

/* ---------- the map: 30 levels at a time. The first lane is one big painting; every later one is three pictures, one for each area ---------- */
const SPOTS = [[30, 94.6], [46, 91.6], [61, 87.6], [50.2, 81.9], [71.4, 77.1], [81, 71.9], [78.5, 66.3], [64.2, 63.7], [31, 57.4], [16.9, 55.4], [17.9, 49.5], [33, 45], [50, 42.6], [64, 44.3], [77.4, 45], [81.5, 41.2], [69.5, 39.1], [57, 37.2], [26, 38.2], [17.4, 33.8], [31, 27.7], [50.2, 25.5], [57.1, 21.6], [44, 18.6], [58, 16.8], [43, 14.4], [55, 12.4], [69, 12.2], [62, 9.2], [78, 8.4]];
const STOPS = [[22, 85], [45, 87], [68, 84.5], [83, 77], [67, 67], [43, 65], [21, 56], [32, 43], [57, 39.5], [79, 28]], LAST = Math.ceil(COUNT / LANE) - 1, startOf = p => Math.min(p * LANE, COUNT - LANE), pageOf = n => Math.min(LAST, Math.floor((n - 1) / LANE));
const spotsOf = p => p === 0 ? SPOTS : Array.from({ length: LANE }, (_, i) => { const a = Math.floor(i / 10), [x, y] = STOPS[i % 10]; return [a % 2 ? 100 - x : x, (2 - a) * 100 / 3 + y / 3]; });
let page = 0;
function drawMap(p) {
  page = p; const first = startOf(p), next = nextLevel(), open = Math.min(next, COUNT), spots = spotsOf(p), art = $('#mapart'), areas = AREAS.slice(first / 10, first / 10 + 3), line = a => a.map(q => q.join()).join(' ');
  art.classList.toggle('scenes', p > 0); $('#scenes').innerHTML = p ? areas.map((A, i) => `<i style="top:${(2 - i) * 100 / 3 - 3}%;z-index:${3 - i};background-image:url(img/place/map-${A.place}.webp)"></i>`).join('') : '';
  $('#thread').setAttribute('points', line(p ? spots : SPOTS.slice(0, 4))); $('#thread2').setAttribute('points', line(p ? spots : SPOTS.slice(22)));
  $('#nodes').innerHTML = areas.map((A, i) => `<span class="area cloth" style="top:${p ? (3 - i) * 100 / 3 - 1.3 : [97.4, 52.6, 31.2][i]}%"><span>${A.name}</span></span>`).join('') + spots.map(([x, y], i) => {
    const n = first + i + 1, L = LEVELS[n], st = S.stars[n] || 0, lock = n > next; return `<button class="node${lock ? ' locked' : ''}${n === open && !st ? ' now' : ''}${L.boss ? ' boss' : ''}${n > 99 ? ' long' : ''}" style="left:${x}%;top:${y}%" data-n="${n}" aria-label="Level ${n}${lock ? ', locked' : st ? `, ${st} stars` : ''}${L.time ? ', timed' : ''}"><b>${n}</b>${L.boss ? `<img class="who" src="img/${L.queen ? 'queen' : 'moth-small'}.webp" alt="">` : L.time ? '<svg class="who clock" viewBox="0 0 24 24"><circle cx="12" cy="13" r="8"/><path d="M12 8.5v5l3 2M9.5 2.5h5"/></svg>' : ''}${st ? `<span class="pips">${[1, 2, 3].map(k => `<i class="${k <= st ? 'lit' : ''}"></i>`).join('')}</span>` : ''}</button>`;
  }).join('');
  $$('#nodes .node').forEach(b => { b.onclick = () => { wake(); sfx.tap(); b.classList.contains('locked') ? toast(`Win level ${next} first`) : go('level', +b.dataset.n); }; });
  $('#lanes b').textContent = `${first + 1} to ${first + LANE}`; $('#lanes [data-d="-1"]').classList.toggle('none', !p); $('#lanes [data-d="1"]').classList.toggle('none', p >= LAST); $('#town').hidden = p > 0;
}
const seeSpot = (n, smooth) => { const box = $('#mapscroll'), art = $('#mapart'), [x, y] = spotsOf(page)[n - 1 - startOf(page)]; box.scrollTo({ top: art.offsetHeight * y / 100 - box.clientHeight / 2, left: art.offsetWidth * x / 100 - box.clientWidth / 2, behavior: smooth && !calm ? 'smooth' : 'auto' }); };
function turnTo(p, end) { drawMap(p); if (!p) town(); const box = $('#mapscroll'); box.scrollTo({ top: end ? 0 : box.scrollHeight }); if (!calm) $('#mapart').animate([{ opacity: 0, transform: `translateY(${end ? -30 : 30}px)` }, { opacity: 1, transform: 'none' }], 320); }
$$('#lanes [data-d]').forEach(b => { b.onclick = () => { wake(); sfx.swap(); turnTo(page + +b.dataset.d, b.dataset.d === '-1'); }; });
$('#lanes .pick').onclick = () => {                      // jump to any lane; the ones she has not reached yet are gray
  wake(); sfx.tap(); const far = pageOf(Math.min(nextLevel(), COUNT)); card(`<h2>Go to a lane</h2><div class="lanepick">${Array.from({ length: LAST + 1 }, (_, i) => { const f = startOf(i); return `<button class="cream${i === page ? ' on' : ''}${i > far ? ' far' : ''}" data-p="${i}"><span style="background-image:url(img/place/map-${AREAS[f / 10].place}.webp)"><b>${f + 1} to ${f + LANE}</b></span></button>`; }).join('')}</div>${big('mine', `Back to level ${Math.min(nextLevel(), COUNT)}`)}<button class="link" id="x">Close</button>`, { dismiss: true });
  $('#x').onclick = close; $('.lanepick .on').scrollIntoView({ block: 'center' }); $('#mine').onclick = () => { const o = Math.min(nextLevel(), COUNT); sfx.swap(); close(); turnTo(pageOf(o)); seeSpot(o); }; $$('#card [data-p]').forEach(b => { b.onclick = () => { sfx.swap(); close(); turnTo(+b.dataset.p); const o = nextLevel(); if (pageOf(o) === page) seeSpot(o); }; });
};
let moveOn; define('map', (arg = 0) => {
  const placing = arg?.place, won = placing ? 0 : arg, open = Math.min(nextLevel(), COUNT); $('#map .purse b').textContent = starCount(); drawMap(placing ? 0 : pageOf(won || open)); town(placing); $('#lanes').hidden = !!placing;
  if (placing) { const box = $('#mapscroll'), art = $('#mapart'), [x, y] = placeOf(placing); return box.scrollTo({ left: art.offsetWidth * x / 100 - box.clientWidth / 2, top: art.offsetHeight * y / 100 - box.clientHeight / 2 }); }
  seeSpot(won || open); if (won) { if (pageOf(open) === page) seeSpot(open, true); else moveOn = setTimeout(() => { sfx.unlock(); turnTo(pageOf(open)); }, 1100); }
}, () => clearTimeout(moveOn));

/* ---------- settings ---------- */
function settings() {
  card(`<h2>Settings</h2>${big('howto', 'How to play')}${big('snd', '')}<p class="small">Your progress is saved on this phone. Make a backup now and then, and keep it somewhere safe.</p>${big('out', 'Back up')}<button class="link" id="in">Bring back a backup</button><p class="small" id="ver">Patchwork Lane ${VERSION}</p>`, { dismiss: true });
  $('#card').insertAdjacentHTML('beforeend', '<button class="link" id="x">Close</button>'); $('#howto').onclick = book; $('#x').onclick = close; const m = () => { $('#snd span').textContent = S.muted ? 'Turn sound on' : 'Turn sound off'; }; m(); $('#snd').onclick = () => { wake(); setMuted(!S.muted); m(); sfx.make(); };
  $('#out').onclick = backup; $('#in').onclick = bring; let t; const v = $('#ver'); v.onpointerdown = () => { t = setTimeout(tryAll, 3000); }; v.onpointerup = v.onpointerleave = () => clearTimeout(t);
}
$('#gear').onclick = () => { wake(); settings(); };
async function backup() {
  const text = pack(S), f = new File([text], 'patchwork-lane-backup.txt', { type: 'text/plain' });
  card(`<h2>Back up</h2><p>Save this file, or copy the words and paste them into a note.</p><textarea id="t" readonly aria-label="Backup"></textarea>${big('file', 'Save the file')}<button class="link" id="copy">Copy the words</button><button class="link" id="x">Close</button>`, { dismiss: true }); $('#t').value = text; $('#x').onclick = close;
  $('#file').onclick = async () => { try { if (navigator.canShare?.({ files: [f] })) return void await navigator.share({ files: [f] }); const a = document.createElement('a'); a.href = URL.createObjectURL(f); a.download = f.name; a.click(); } catch (e) { if (e.name !== 'AbortError') toast('That did not work here. Copy the words instead.'); } };
  $('#copy').onclick = async () => { try { await navigator.clipboard.writeText(text); toast('Copied'); } catch { $('#t').select(); document.execCommand?.('copy'); toast('Selected. Now choose Copy.'); } };
}
function bring() {
  card(`<h2>Bring it back</h2><p>Choose your backup file, or paste the words here. This replaces the progress on this phone.</p><input type="file" id="f" accept=".txt,text/plain" aria-label="Backup file"><textarea id="t" aria-label="Paste your backup"></textarea>${big('do', 'Bring it back')}<button class="link" id="x">Cancel</button>`, { dismiss: true }); $('#x').onclick = close;
  $('#f').onchange = async e => { const f = e.target.files[0]; if (f) $('#t').value = await f.text(); }; $('#do').onclick = () => { if (restore($('#t').value)) { sfx.win(); go('home'); toast('Welcome back! Everything is here.'); } else { sfx.nope(); toast('That is not a Patchwork Lane backup'); } };
}
// For trying things out: hold the version line for three seconds
function tryAll() { card(`<h2>Unlock everything?</h2><p>For trying the game out. All levels, outfits and plenty of stars. This cannot be undone, except with a backup.</p>${big('yes', 'Unlock')}<button class="link" id="x">No, thank you</button>`); $('#x').onclick = close; $('#yes').onclick = () => { unlockAll(); go('home'); toast('Everything is open'); }; }
function unlockAll() { for (let n = 1; n <= COUNT; n++) S.stars[n] ||= 2; [...OUTFITS, ...HAIR, ...ACC].forEach(k => own(k[0])); S.treasures = Object.keys(TREASURE); save(); }

/* ---------- loading, then home ---------- */
async function loading() {
  const files = [...FILES, 'img/bg.webp', 'img/street.webp', 'img/hammer.webp', 'img/garden.webp', 'img/gift.webp', 'img/town/fox-gold.webp'], t0 = performance.now(); let n = 0, all = files.length + 2; const step = () => { const p = Math.round(++n / all * 100); $('#bar').style.setProperty('--p', p); $('#bar').setAttribute('aria-valuenow', p); };
  const pics = files.map(src => new Promise(done => { const i = new Image(); i.onload = i.onerror = () => { if (i.width) gotImage(src, i); step(); done(); }; i.src = src; }));
  await Promise.all([...pics, face.show($('#mira')).catch(() => {}).then(step), body.show($('#stand')).catch(() => {}).then(step)]);
  await wait(Math.max(300, 1300 - (performance.now() - t0)));   // long enough to see, never long enough to mind
}
await loading(); await go('home'); $('#load').classList.add('gone'); setTimeout(() => $('#load').remove(), 500);
navigator.storage?.persist?.().catch(() => {});           // ask the phone not to clear her progress
// Works with no internet after the first visit. A new version downloads quietly and starts the next time the game is opened.
if ('serviceWorker' in navigator && location.protocol.startsWith('http') && window.top === window) navigator.serviceWorker.register('sw.js').catch(() => {});
if (location.hostname === 'localhost') window.dev = { time, track, level, paths, letters, go, S, save, unlockAll, putOn, file, body, face, get screen() { return screen; } };
