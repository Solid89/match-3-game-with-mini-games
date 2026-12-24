// Keeps the page from zooming. iPhones can zoom on a double tap whatever the page asks for,
// so the second quick tap is stopped here and handed on as an ordinary click.
let last = { t: 0, x: 0, y: 0 }, from = null;
const vv = window.visualViewport, zoomed = () => !!vv && vv.scale > 1.01;
document.addEventListener('touchstart', e => { const f = e.changedTouches[0]; from = e.touches.length === 1 ? { x: f.clientX, y: f.clientY } : null; }, { capture: true, passive: true });
document.addEventListener('touchend', e => {
  const f = e.changedTouches[0], x = f.clientX, y = f.clientY, tap = from && !e.touches.length && Math.hypot(x - from.x, y - from.y) < 10;
  const again = e.timeStamp - last.t < 500 && Math.hypot(x - last.x, y - last.y) < 60;
  last = { t: e.timeStamp, x, y };
  if (!again || !e.cancelable || e.target.closest('input,textarea,select')) return;
  e.preventDefault();
  if (!tap || e.target.closest(':disabled')) return;
  const at = document.elementFromPoint(x, y), b = e.target.closest('button,a,summary') || e.target;
  if (b.contains(at)) e.target.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, view: window, detail: 1, clientX: x, clientY: y }));
}, { capture: true, passive: false });
document.addEventListener('gesturestart', e => { if (!zoomed()) e.preventDefault(); });
// If it is ever zoomed in anyway, go back to full size, and let two fingers do it too.
let later, turn = 0;
function check() {
  const z = zoomed(); document.documentElement.classList.toggle('zoomed', z); clearTimeout(later);
  if (z) later = setTimeout(() => { document.querySelector('meta[name=viewport]').content = `width=device-width,initial-scale=1,maximum-scale=${turn++ % 2 ? '1' : '1.0'},viewport-fit=cover,user-scalable=no`; }, 250);
}
vv?.addEventListener('resize', check); check();
