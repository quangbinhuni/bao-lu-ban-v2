// Gộp thành một trang duy nhất cho bản xem thử: node build-demo.mjs <tệp ra>
import { readFileSync, writeFileSync } from 'node:fs';

const read = (p) => readFileSync(new URL(p, import.meta.url), 'utf8');
const done = new Set(); const parts = [];
const clean = (p) => p.replace(/^\.\//, '');
function add(path) {
  if (done.has(path)) return; done.add(path);
  const dir = path.includes('/') ? path.replace(/[^/]+$/, '') : '';
  const key = (p) => JSON.stringify(clean(dir + clean(p)));
  let code = read(path);
  for (const m of code.matchAll(/^import .* from '(\.\/[^']+)';$/gm)) add(clean(dir + clean(m[1])));
  const names = [];
  code = code.replace(/^import \* as (\w+) from '([^']+)';$/gm, (_, n, p) => `const ${n} = M[${key(p)}];`)
    .replace(/^import (\{[^}]+\}) from '([^']+)';$/gm, (_, n, p) => `const ${n} = M[${key(p)}];`)
    .replace(/^export ((?:async )?function (\w+)|const (\w+))/gm, (_, whole, f, c) => { names.push(f ?? c); return whole; })
    .replace(/^export \{([^}]+)\};$/gm, (_, list) => { names.push(...list.split(',').map((x) => x.trim())); return ''; });
  if (/^\s*(import|export)\b/m.test(code)) throw new Error(`Chưa đổi hết import/export trong ${path}`);
  parts.push(`// ===== ${path} =====\nM[${JSON.stringify(path)}] = (() => {\n${code}\nreturn { ${names.join(', ')} };\n})();`);
}
add('app.js');
const files = Object.fromEntries(['snapshot.json', 'maps/lethuy.png', 'maps/dongha.png', 'maps/donghoi.png'].map((f) => [f, readFileSync(new URL(f, import.meta.url)).toString('base64')]));
const put = (s, a, b) => { if (!s.includes(a)) throw new Error(`Không thấy ${a}`); return s.replace(a, () => b); };
let html = read('index.html');
html = put(html, '<html lang="vi">', '<html lang="vi" data-mode="demo">');
html = html.replace(/<link rel="(canonical|icon)"[^>]*>\n/g, '').replace(/<title>[^<]*<\/title>/, '<title>Báo lũ bản</title>');
html = put(html, '<link rel="manifest" href="manifest.webmanifest">\n', '');
html = put(html, '<link rel="stylesheet" href="style.css">', `<style>\n${read('style.css')}</style>`);
html = put(html, '<script type="module" src="app.js"></script>', `<script>globalThis.BLB_FILES = ${JSON.stringify(files)};</script>\n<script type="module">\nconst M = {};\n${parts.join('\n')}\n</script>`);
writeFileSync(process.argv[2], html);
console.log(`${done.size} tệp mã, ${Math.round(html.length / 1024)} KB`);
