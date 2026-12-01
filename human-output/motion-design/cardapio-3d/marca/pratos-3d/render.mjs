import { chromium } from '/opt/node-tools/node_modules/playwright-core/index.mjs';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
const raiz = path.dirname(new URL(import.meta.url).pathname);
const saida = process.argv[2];
const tipos = { '.html': 'text/html', '.js': 'text/javascript' };
const srv = http.createServer((q, r) => { const f = path.join(raiz, decodeURIComponent(q.url.split('?')[0])); if (!fs.existsSync(f)) { r.statusCode = 404; return r.end(); } r.setHeader('content-type', tipos[path.extname(f)] || 'application/octet-stream'); fs.createReadStream(f).pipe(r); }).listen(8765);
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const p = await b.newPage({ viewport: { width: 1024, height: 1024 } });
p.on('console', (m) => console.log('[pg]', m.text())); p.on('pageerror', (e) => console.log('[err]', e.message));
for (const n of ['massa', 'salada', 'burger', 'bebida', 'sobremesa']) {
  await p.goto(`http://localhost:8765/cena.html?p=${n}`);
  await p.waitForFunction(() => window.PRONTO, null, { timeout: 120000 });
  await p.locator('canvas').screenshot({ path: path.join(saida, `prato-${n}.png`), omitBackground: true });
  console.log('ok', n);
}
await b.close(); srv.close();
