// Run before every release: node game/tools/pack.mjs
// Lists every file the game needs and stamps a version, so phones fetch only a complete new copy.
import { readdirSync, readFileSync, writeFileSync, statSync } from 'node:fs'; import { createHash } from 'node:crypto';
const root = new URL('../', import.meta.url), walk = d => readdirSync(new URL(d, root)).flatMap(f => { const p = d + f; return statSync(new URL(p, root)).isDirectory() ? walk(p + '/') : [p]; });
const files = ['index.html', 'style.css', 'manifest.webmanifest', ...['js/', 'img/', 'fonts/', 'icons/'].flatMap(walk)].filter(f => !/version\.js|LICENSE/.test(f)).sort(), h = createHash('sha256'); let size = 0;
for (const f of files) { const b = readFileSync(new URL(f, root)); size += b.length; h.update(f).update(b); }
const v = '1.0 (' + h.digest('hex').slice(0, 6) + ')'; writeFileSync(new URL('js/version.js', root), `export const VERSION = '${v}';\n`);
writeFileSync(new URL('sw.js', root), readFileSync(new URL('tools/sw.template.js', root), 'utf8').replace("'VERSION'", JSON.stringify(v)).replace("['FILES']", JSON.stringify(['./', ...files, 'js/version.js'])));
console.log(v, files.length, 'files', (size / 1e6).toFixed(1), 'MB');
