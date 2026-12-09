// 시연 링크(GitHub Pages) 빌드 뒤처리 — 앱과 목업이 '/demo/…', '/boot/…', '/fonts/…', '/balance/…'처럼
// 사이트 맨 앞 기준 주소를 쓰는데, Pages는 /yahwa-app-sandbox/ 아래에서 열리므로 그 앞에 하위 경로를 붙인다.
// 사용: node scripts/pages-paths.mjs dist /yahwa-app-sandbox
import { readdirSync, readFileSync, writeFileSync, statSync } from 'node:fs';
import { join, extname } from 'node:path';

const [dir, base] = process.argv.slice(2);
if (!dir || !base) { console.error('usage: node scripts/pages-paths.mjs <dist> </base>'); process.exit(1); }
const DIRS = ['demo', 'boot', 'fonts', 'balance'];
const re = new RegExp(`(["'\`(])/(${DIRS.join('|')})/`, 'g');
let files = 0, hits = 0;
function walk(d) {
  for (const n of readdirSync(d)) {
    const p = join(d, n);
    if (statSync(p).isDirectory()) { walk(p); continue; }
    if (!['.js', '.html', '.css', '.json'].includes(extname(p))) continue;
    const s = readFileSync(p, 'utf8');
    let k = 0;
    const out = s.replace(re, (_m, q, sub) => { k++; return `${q}${base}/${sub}/`; });
    if (k) { writeFileSync(p, out); files++; hits += k; }
  }
}
walk(dir);
console.log(`pages-paths: ${hits} paths in ${files} files → ${base}/…`);
