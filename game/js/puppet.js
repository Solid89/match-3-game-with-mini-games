// Turns one painted picture into a living puppet. The picture is laid on a fine net; "joints" pull parts of the net
// every frame, so paint bends smoothly: breathing, head turns, swinging hair, waving. Blinks are drawn in the painting's own skin color.
const VS = `attribute vec2 p,t;varying vec2 u;void main(){u=t;gl_Position=vec4(p,0,1);}`;
const FS = `precision mediump float;varying vec2 u;uniform sampler2D A,B,C,D;uniform float m,b,arm;uniform vec2 lw;uniform vec4 ea,eb;uniform vec2 ha,hb;
vec4 lid(sampler2D T,vec4 c,vec2 e,float h,float wide){vec2 r=vec2(wide,h);vec2 d=(u-e)/r;float s=d.y<0.?1.75:1.25;float k=dot(vec2(d.x,d.y/s),vec2(d.x,d.y/s));if(k>1.||b<.02)return c;
 float w=sqrt(max(0.,1.-d.x*d.x));float edge=mix(-1.75*w,.8*w,b);vec4 skin=mix(texture2D(T,vec2(e.x+d.x*r.x*.55,e.y-h*2.15)),texture2D(T,vec2(e.x+d.x*r.x*.5,e.y+h*2.9)),.45);float soft=1.-smoothstep(.82,1.,k);
 vec3 lash=vec3(.13,.06,.06);vec4 o=c;if(d.y<edge)o=vec4(skin.rgb*(1.-.10*b*(1.+d.y*.4)),1.);o.rgb=mix(o.rgb,lash,(1.-smoothstep(.12,.42,abs(d.y-edge)))*.92);return mix(c,o,soft*smoothstep(0.,.15,b));}
vec4 face(sampler2D T,vec4 e,vec2 h,float wide){vec4 c=texture2D(T,u);if(h.x>0.){c=lid(T,c,e.xy,h.x,wide);c=lid(T,c,e.zw,h.x,wide);}return c;}
// the mask says which paint belongs to raised hands: red = draw it with the hands, green = leave it out of the body
float part(sampler2D M){vec2 k=texture2D(M,u).rg;return arm>.5?k.r:1.-k.g;}
void main(){vec4 a=face(A,ea,ha,lw.x)*part(C),z=face(B,eb,hb,lw.y)*part(D);gl_FragColor=mix(a,z,m);if(u.x<0.||u.y<0.||u.x>1.||u.y>1.)gl_FragColor=vec4(0.);}`;
const S = Math.sin;
const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;

export async function picture(src) {
  if (src instanceof HTMLCanvasElement) return src;   // through a blob, so the drawing chip may always read it
  const i = new Image(); let url = src;
  try { const r = await fetch(src); if (r.ok) url = URL.createObjectURL(await r.blob()); } catch { /* use the plain address */ }
  i.src = url; await i.decode(); return i;
}

// poses: {name: {src, eyes: [lx, ly, rx, ry, half height], joints: (now, state) => [...]}}
// joint: {x, y, rx, ry, soft, px, py, turn, sx, sy, mx, my} in parts of the picture, 0 to 1
export async function puppet(canvas, poses, start, { pad = .1, N = 34 } = {}) {
  const gl = canvas.getContext('webgl2', { premultipliedAlpha: true, alpha: true }) || canvas.getContext('webgl', { premultipliedAlpha: true, alpha: true });
  if (!gl) throw Error('no webgl');
  const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(o)); return o; };
  const pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr); gl.useProgram(pr);
  const U = n => gl.getUniformLocation(pr, n), un = Object.fromEntries(['A', 'B', 'C', 'D', 'arm', 'm', 'b', 'ea', 'eb', 'ha', 'hb', 'lw'].map(n => [n, U(n)]));
  const none = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, none); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([0, 0, 0, 255]));
  let aspect = 1;
  const ready = set => Promise.all(Object.values(set).map(async q => {
    const i = await picture(q.src); aspect = i.width / i.height; q.tex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, q.tex);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, i);
    for (const w of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, w, gl.CLAMP_TO_EDGE);
    const two = typeof WebGL2RenderingContext !== 'undefined' && gl instanceof WebGL2RenderingContext; if (two) gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, two ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR);
    if (q.hands) {
      const k = await picture(q.hands); q.mask = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, q.mask); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, k);
      for (const [a, b] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, a, b);
    }
  }));
  await ready(poses);
  const V = (N + 1) ** 2, uv = new Float32Array(V * 2), pos = new Float32Array(V * 2), ix = [];
  for (let y = 0; y <= N; y++) for (let x = 0; x <= N; x++) { const i = y * (N + 1) + x; uv[i * 2] = x / N; uv[i * 2 + 1] = y / N; if (x < N && y < N) ix.push(i, i + 1, i + N + 1, i + 1, i + N + 2, i + N + 1); }
  const buf = (n, data, use) => { const o = gl.createBuffer(), l = gl.getAttribLocation(pr, n); gl.bindBuffer(gl.ARRAY_BUFFER, o); gl.bufferData(gl.ARRAY_BUFFER, data, use); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, 2, gl.FLOAT, false, 0, 0); return o; };
  buf('t', uv, gl.STATIC_DRAW); const pb = buf('p', pos, gl.DYNAMIC_DRAW);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(ix), gl.STATIC_DRAW);
  gl.uniform1i(un.A, 0); gl.uniform1i(un.B, 1); gl.uniform1i(un.C, 2); gl.uniform1i(un.D, 3); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  const size = () => { const d = Math.min(devicePixelRatio || 1, 3), w = Math.round(canvas.clientWidth * d), h = Math.round(canvas.clientHeight * d); if (w && h && (canvas.width !== w || canvas.height !== h)) { canvas.width = w; canvas.height = h; gl.viewport(0, 0, w, h); } };
  new ResizeObserver(size).observe(canvas); size();

  // st: things that spring and settle on their own. Each has a value, a speed, a goal, a stiffness and a damping.
  const spring = (k, c) => ({ v: 0, d: 0, to: 0, k, c }), st = { head: spring(60, 9), hair: spring(38, 4.2), bounce: spring(190, 9), look: 0, since: performance.now() };
  let cur = start, old = start, swapAt = -1e9, blinkAt = performance.now() + 1500, last = performance.now(), dead = false;
  const step = (s, dt) => { s.d += ((s.to - s.v) * s.k - s.d * s.c) * dt; s.v += s.d * dt; };
  function frame(now) {
    if (dead) return; requestAnimationFrame(frame);
    if (document.hidden || !canvas.width || !canvas.offsetParent) { last = now; return; }
    const dt = Math.min(.034, (now - last) / 1000); last = now; const t = now / 1000, P = poses[cur], since = (now - st.since) / 1000;
    if (!calm) {
      st.head.to = st.look * .07 + Math.sin(t * .9) * .018 + Math.sin(t * .43 + 1) * .02 + (P.tilt || 0);
      for (let i = 0; i < 2; i++) { step(st.head, dt / 2); st.hair.to = st.head.v; step(st.hair, dt / 2); step(st.bounce, dt / 2); }
    }
    const J = calm ? [] : P.joints(t, st, since, now), b = st.bounce.v, scale = 1 / (1 + 2 * pad);
    const bend = J => { for (let i = 0; i < V; i++) {
      const x = uv[i * 2], y = uv[i * 2 + 1]; let dx = 0, dy = 0;
      for (const j of J) {
        const w = j.on ? j.on(x, y) : j.all ? 1 : 1 - smooth(j.soft ?? .4, 1, Math.hypot((x - j.x) / j.rx, (y - j.y) / j.ry)); if (w <= 0) continue;
        const X = (x - (j.px ?? j.x ?? .5)) * aspect, Y = y - (j.py ?? j.y ?? .5), a = j.turn || 0, c = Math.cos(a), s = Math.sin(a), sx = j.sx ?? 1, sy = j.sy ?? 1;
        dx += w * (((X * sx) * c - (Y * sy) * s - X) / aspect + (j.mx || 0)); dy += w * ((X * sx) * s + (Y * sy) * c - Y + (j.my || 0));
      }
      const fx = .5 + (x + dx - .5) * (1 - b * .5), fy = 1 + (y + dy - 1) * (1 + b);
      pos[i * 2] = ((fx - .5) * scale) * 2; pos[i * 2 + 1] = -((fy - .5) * scale) * 2;
    } };
    const k = (now - swapAt) / 1000; let bl = 0;
    if (k < .34) bl = smooth(0, .09, k) * (1 - smooth(.2, .34, k));       // she blinks through a change of face
    else if (now > blinkAt) { const q = (now - blinkAt) / 1000; bl = smooth(0, .07, q) * (1 - smooth(.1, .2, q)); if (q > .2) blinkAt = now + 1600 + Math.random() * 3200 - (Math.random() < .2 ? 1450 : 0); }
    if (st.lid != null) bl = st.lid;
    const O = poses[old], e0 = [0, 0, 0, 0, 0];
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, O.tex); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, P.tex); gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, O.mask || none); gl.activeTexture(gl.TEXTURE3); gl.bindTexture(gl.TEXTURE_2D, P.mask || none);
    gl.uniform1f(un.m, smooth(.05, .2, k)); gl.uniform1f(un.b, calm ? 0 : bl);
    const E = O.eyes || e0, F = P.eyes || e0; gl.uniform4f(un.ea, ...E.slice(0, 4)); gl.uniform4f(un.eb, ...F.slice(0, 4)); gl.uniform2f(un.ha, E[4], 0); gl.uniform2f(un.hb, F[4], 0); gl.uniform2f(un.lw, O.lid || .0275, P.lid || .0275);
    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    const draw = (J, arm) => { bend(J); gl.uniform1f(un.arm, arm); gl.bindBuffer(gl.ARRAY_BUFFER, pb); gl.bufferSubData(gl.ARRAY_BUFFER, 0, pos); gl.drawElements(gl.TRIANGLES, ix.length, gl.UNSIGNED_SHORT, 0); };
    draw(J, 0);                                                       // the body, with her hair
    const Q = P.mask ? P : O.mask && k < .34 ? O : null;               // then raised hands, which never pull the hair along
    if (Q) draw(calm ? [] : [...J.filter(j => !j.head), ...Q.arms(t, since)], 1);
  }
  requestAnimationFrame(frame);
  // Change clothes: new pictures in, old ones out of the chip's memory
  async function dress(next, first) {
    await ready(next); const before = poses; poses = next; cur = old = first; swapAt = -1e9; st.since = performance.now();
    for (const q of Object.values(before)) { gl.deleteTexture(q.tex); if (q.mask) gl.deleteTexture(q.mask); q.tex = q.mask = null; }
  }
  return { st, dress, get pose() { return cur; }, look(x) { st.look = Math.max(-1, Math.min(1, x)); }, kick(v = 1) { st.bounce.d += v; st.head.d += (Math.random() - .5) * v * .5; }, blink() { blinkAt = performance.now(); }, stop() { dead = true; },
    set(p) { if (p === cur) return; const now = performance.now(); old = cur; cur = p; swapAt = now; st.since = now; st.bounce.d += poses[p].hop ?? 1; } };
}

/* ---------- Mira ---------- */
function body(t, st) {
  const br = S(t * 1.75), h = st.head.v, lag = st.hair.v - h;
  return [
    { x: .5, y: .64, rx: .46, ry: .32, soft: .25, sx: 1 + .012 * br, my: -.004 * br },                                    // breathing
    { x: .5, y: .16, rx: .75, ry: .42, soft: .55, my: -.007 * br, mx: h * .1 },                                            // shoulders lift, weight shifts
    { x: .51, y: .2, rx: .42, ry: .36, soft: .5, px: .51, py: .39, turn: h, head: 1 },                                             // head
    { x: .3, y: .33, rx: .17, ry: .25, soft: .2, px: .45, py: .08, turn: lag * 1.7 + S(t * 1.3) * .012, head: 1 },                   // curls, left and right, swing late
    { x: .73, y: .33, rx: .17, ry: .25, soft: .2, px: .57, py: .08, turn: lag * 1.7 + S(t * 1.3 + .8) * .012, head: 1 },
    { x: .51, y: .02, rx: .25, ry: .1, soft: .2, mx: -lag * .16 },
  ];
}
const DIR = 'img/mira';
const raised = (left, y0, y1) => (x, y) => (x < .5) === left ? 1 - smooth(y0, y1, y) : 0;   // bends from the cuff up, on one side only
const pump = s => Math.abs(S(s * 7.5)) * (s < 3 ? 1 : .3);
const POSES = {
  idle: { src: DIR + '.webp', eyes: [.4694, .2085, .5578, .2085, .0115], hop: .5, joints: (t, st, s, now) => body(t, st) },
  happy: { src: DIR + '-happy.webp', eyes: [.4655, .211, .5585, .209, .0115], hop: .9, tilt: .03, hands: DIR + '-happy-hand.webp', joints: (t, st, s, now) => body(t, st),
    arms: (t, s) => [{ on: raised(false, .36, .585), px: .79, py: .63, turn: s < 2.3 ? S(s * 11) * .2 * smooth(0, .25, s) * (1 - smooth(1.7, 2.3, s)) : S(t * 1.4) * .025 }] },
  cheering: { src: DIR + '-cheering.webp', eyes: [.463, .2175, .56, .209, .0125], hop: 1.7, hands: DIR + '-cheering-hand.webp', joints: (t, st, s, now) => [...body(t, st), { all: 1, my: -.012 * pump(s) }],
    arms: (t, s) => [{ on: raised(true, .4, .575), px: .13, py: .68, my: -.03 * pump(s), turn: -.09 * pump(s) }, { on: raised(false, .4, .575), px: .84, py: .68, my: -.03 * pump(s), turn: .09 * pump(s) }] },
  surprised: { src: DIR + '-surprised.webp', eyes: [.4585, .209, .5515, .209, .0155], hop: 1.9, joints: (t, st, s, now) => { const g = Math.exp(-s * 2.2); return [...body(t, st), { x: .51, y: .2, rx: .45, ry: .4, soft: .5, py: .4, sx: 1 + .05 * g, sy: 1 + .06 * g }, { x: .5, y: .56, rx: .13, ry: .09, soft: .4, my: -.01 * Math.abs(S(t * 5)) * (s < 2 ? 1 : .3) }]; } },
  worried: { src: DIR + '-worried.webp', eyes: [.4495, .2215, .552, .207, .012], hop: -.8, tilt: -.035, joints: (t, st, s, now) => [...body(t, st), { x: .51, y: .22, rx: .42, ry: .36, soft: .5, mx: S(t * 2.1) * .006 }, { x: .47, y: .425, rx: .08, ry: .05, soft: .3, py: .47, turn: Math.max(0, S(t * 6)) * .09 }] },
};
// Those numbers were measured on a picture 801 tall. The pictures now show more of her skirt (995 tall), so every height is scaled to match.
const F = 801 / 995, taller = J => J.map(j => ({ ...j, y: (j.y ?? .5 / F) * F, ry: j.ry * F, py: (j.py ?? j.y ?? .5 / F) * F, my: (j.my || 0) * F, ...(j.on && { on: (x, y) => j.on(x, y / F) }) }));
export const MIRA = Object.fromEntries(Object.entries(POSES).map(([k, p]) => [k, { ...p, eyes: p.eyes.map((v, i) => i % 2 || i === 4 ? v * F : v), joints: (...a) => taller(p.joints(...a)), ...(p.arms && { arms: (...a) => taller(p.arms(...a)) }) }]));
// Mira in anything she owns. The joints were made for the portrait; this maps them onto any crop of her full picture.
// pics: {idle, happy, cheering, surprised, worried} canvases of the same crop; at: {x, y, w, h, eyes: [lx, ly, rx, ry, r]} from wear.js
export function wearing(pics, at) {
  const X = v => at.x + v * at.w, Y = v => at.y + v * at.h;
  const map = J => J.map(j => j.all ? j : { ...j, x: X(j.x), y: Y(j.y), rx: j.rx * at.w, ry: j.ry * at.h, px: X(j.px ?? j.x), py: Y(j.py ?? j.y), mx: (j.mx || 0) * at.w, my: (j.my || 0) * at.h });
  const extra = { cheering: (t, s) => [{ all: 1, my: -.014 * pump(s) }], surprised: (t, s) => { const g = Math.exp(-s * 2.2); return map([{ x: .51, y: .2, rx: .45, ry: .4, soft: .5, py: .4, sx: 1 + .04 * g, sy: 1 + .05 * g }]); }, worried: t => map([{ x: .51, y: .22, rx: .42, ry: .36, soft: .5, mx: S(t * 2.1) * .006 }]) };
  const mood = { idle: { hop: .5 }, happy: { hop: .9, tilt: .03 }, cheering: { hop: 1.7 }, surprised: { hop: 1.9 }, worried: { hop: -.8, tilt: -.035 } };
  return Object.fromEntries(Object.entries(pics).map(([n, src]) => [n, { src, ...mood[n], eyes: at.eyes, lid: .0275 * at.w, joints: (t, st, s) => [...map(body(t, st)), ...(extra[n]?.(t, s) || [])] }]));
}
export const mira = canvas => puppet(canvas, MIRA, 'idle');

/* ---------- Moth soldier: marches on the spot; the page moves him along ---------- */
export const MOTH = { march: { src: 'img/moth.webp', joints: t => { const w = t * 9, f = S(t * 21), a = S(w), up = Math.abs(S(w)); return [
  { all: 1, my: -.03 * up, turn: a * .035, px: .5, py: .9 },
  { x: .2, y: .41, rx: .27, ry: .21, soft: .55, px: .45, py: .47, sx: .84 + .16 * f, turn: f * .13 }, { x: .2, y: .7, rx: .24, ry: .14, soft: .5, px: .42, py: .64, sx: .86 + .14 * f, turn: -f * .1 },
  { x: .44, y: .13, rx: .13, ry: .11, soft: .4, px: .55, py: .25, turn: S(w - 1) * .16 }, { x: .72, y: .15, rx: .09, ry: .12, soft: .4, px: .73, py: .27, turn: S(w - 1.4) * .16 },
  { x: .36, y: .89, rx: .13, ry: .13, soft: .5, px: .43, py: .76, turn: a * .5 }, { x: .7, y: .88, rx: .14, ry: .12, soft: .5, px: .6, py: .76, turn: -a * .42 },
  { x: .87, y: .42, rx: .15, ry: .5, soft: .6, px: .8, py: .5, turn: a * .07, my: -.02 * up }]; } } };
export const moth = canvas => puppet(canvas, MOTH, 'march');
