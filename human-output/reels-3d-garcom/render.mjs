// Renderiza o filme quadro a quadro: node render.mjs [fps] [de] [ate] [--teste t1,t2,...]
import { chromium } from '/opt/node-tools/node_modules/playwright-core/index.mjs';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
const aqui = path.dirname(new URL(import.meta.url).pathname);
const raiz = path.dirname(aqui); // human-output
const tipos = { '.html': 'text/html', '.js': 'text/javascript', '.woff2': 'font/woff2', '.otf': 'font/otf', '.png': 'image/png' };
const srv = http.createServer((q, r) => { const f = path.join(raiz, decodeURIComponent(q.url.split('?')[0])); if (!fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.statusCode = 404; return r.end(); } r.setHeader('content-type', tipos[path.extname(f)] || 'application/octet-stream'); fs.createReadStream(f).pipe(r); }).listen(+(process.env.PORTA || 8777));
const args = process.argv.slice(2);
const teste = args.includes('--teste') ? args[args.indexOf('--teste') + 1].split(',').map(Number) : null;
const fps = +(args[0] && !args[0].startsWith('--') ? args[0] : 30);
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
p.on('pageerror', (e) => console.log('[erro]', e.message));
p.on('console', (m) => { if (m.type() === 'error') console.log('[console]', m.text()); });
await p.goto(`http://localhost:${process.env.PORTA || 8777}/reels-3d-garcom/filme.html`);
await p.waitForFunction(() => window.PRONTO, null, { timeout: 120000 });
const stage = p.locator('#stage');
if (teste) {
  const pasta = path.join(aqui, 'teste'); fs.mkdirSync(pasta, { recursive: true });
  for (const t of teste) { await p.evaluate((t) => window.render(t), t); await stage.screenshot({ path: path.join(pasta, `t${t.toFixed(2)}.jpg`), type: 'jpeg', quality: 80 }); }
} else {
  const dur = await p.evaluate(() => window.DUR);
  const de = +(args[1] || 0), ate = +(args[2] || dur);
  const pasta = path.join(aqui, 'quadros'); fs.mkdirSync(pasta, { recursive: true });
  const n0 = Math.round(de * fps), n1 = Math.round(ate * fps);
  const t0 = Date.now();
  for (let i = n0; i < n1; i++) {
    if (fs.existsSync(path.join(pasta, `q_${String(i).padStart(5, '0')}.jpg`)) && !process.env.REFAZER) continue;
    await p.evaluate((t) => window.render(t), i / fps);
    await stage.screenshot({ path: path.join(pasta, `q_${String(i).padStart(5, '0')}.jpg`), type: 'jpeg', quality: 90 });
    if (i % 60 === 0) console.log(`quadro ${i}/${n1} · ${((Date.now() - t0) / 1000).toFixed(0)} s`);
  }
}
await b.close(); srv.close();
