// Small shared things: finding elements, cards, sound.
import { S, save } from './save.js';
export const $ = (q, r = document) => r.querySelector(q), $$ = (q, r = document) => [...r.querySelectorAll(q)];
export const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
export const wait = ms => new Promise(r => setTimeout(r, calm ? ms * .5 : ms));

/* sound: soft plucks made on the spot, so there is nothing to download */
let ac;
export function note(f, t = 0, d = .25, v = .12, type = 'triangle') {
  if (S.muted || !ac) return;
  const o = ac.createOscillator(), a = ac.createGain(), s = ac.currentTime + t;
  o.type = type; o.frequency.value = f; a.gain.setValueAtTime(0, s); a.gain.linearRampToValueAtTime(v, s + .01); a.gain.exponentialRampToValueAtTime(.001, s + d);
  o.connect(a).connect(ac.destination); o.start(s); o.stop(s + d + .02);
}
const SCALE = [392, 440, 523, 587, 659, 784, 880, 1047, 1175, 1319], run = (fs, gap, d) => fs.forEach((f, i) => note(f, i * gap, d));
export const sfx = {
  match: n => { note(SCALE[Math.min(n, 9)]); note(SCALE[Math.min(n + 2, 9)], .06); }, nope: () => { note(180, 0, .14, .1); note(150, .08, .16, .1); }, swap: () => note(330, 0, .08, .05), tap: () => note(587, 0, .09, .06),
  make: () => run([523, 659, 784], .05, .3), boom: () => { note(110, 0, .35, .22, 'sine'); note(1568, .03, .3, .05); }, win: () => run([523, 659, 784, 1047, 784, 1047], .12, .5), lose: () => run([440, 392, 330], .18, .5), star: i => note([784, 988, 1319][i], 0, .6),
  hit: () => { note(140, 0, .12, .16, 'sine'); note(620, .02, .1, .05); }, tick: () => note(1200, 0, .05, .06), home: () => run([659, 784, 988], .09, .35), unlock: () => run([784, 1175, 1568], .08, .4) };
export const wake = () => { try { ac ??= new (window.AudioContext || window.webkitAudioContext)(); ac.resume(); } catch { /* no sound here */ } };
export function setMuted(v) { S.muted = v; save(); }

/* one card at a time, over whatever screen is showing */
export const big = (id, t) => `<button class="big cloth" id="${id}"><span>${t}</span></button>`;
let onClose = null, back = null;
export const cardOpen = () => !$('#over').hidden;
export function card(html, { closed = null, dismiss = false } = {}) {
  if (!cardOpen()) back = document.activeElement; $('#card').innerHTML = html; $('#over').hidden = false; onClose = closed; $('#over').dataset.x = dismiss ? 1 : ''; $('#card').scrollTop = 0; $('#over>*').focus({ preventScroll: true });
}
export function close() { if (!cardOpen()) return; $('#over').hidden = true; const f = onClose; onClose = null; f?.(); if (back?.isConnected) back.focus?.({ preventScroll: true }); }
$('#over').addEventListener('click', e => { if (e.target.id === 'over' && e.target.dataset.x) close(); });
document.addEventListener('keydown', e => {
  if (!cardOpen()) return; if (e.key === 'Escape' && $('#over').dataset.x) close();
  if (e.key === 'Tab') { const f = $$('button:not(:disabled),textarea,input', $('#card')); if (!f.length) return e.preventDefault(); const i = f.indexOf(document.activeElement); if (e.shiftKey ? i <= 0 : i === f.length - 1) { e.preventDefault(); f.at(e.shiftKey ? -1 : 0).focus(); } }
});
let toastT; export function toast(t) { const e = $('#toast'); e.textContent = t; e.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => e.classList.remove('on'), 2200); }

/* screens */
const enter = {}, leave = {}; export let screen = null;
export const define = (id, on, off) => { enter[id] = on; leave[id] = off; };
export function go(id, ...a) { if (screen) leave[screen]?.(); screen = id; $$('.scr').forEach(e => { e.hidden = e.id !== id; }); document.body.dataset.scr = id; close(); return enter[id]?.(...a); }
