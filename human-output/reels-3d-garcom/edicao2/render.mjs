// Renderiza a edição 2 quadro a quadro: node render.mjs [de] [ate] [--teste i,j,k]
import { chromium } from '/opt/node-tools/node_modules/playwright-core/index.mjs';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
const aqui = path.dirname(new URL(import.meta.url).pathname);
const skill = path.resolve(aqui, '../../../.claude/skills/edicao-2');
const tipos = { '.html': 'text/html', '.js': 'text/javascript', '.woff2': 'font/woff2', '.ttf': 'font/ttf', '.png': 'image/png', '.jpg': 'image/jpeg' };
const srv = http.createServer((q, r) => {
  const u = decodeURIComponent(q.url.split('?')[0]);
  const f = u.startsWith('/skill/') ? path.join(skill, u.slice(7)) : u.startsWith('/q3d/') ? path.join(aqui, '../quadros', u.slice(5)) : path.join(aqui, u);
  if (!fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.statusCode = 404; return r.end(); }
  r.setHeader('content-type', tipos[path.extname(f)] || 'application/octet-stream'); fs.createReadStream(f).pipe(r);
}).listen(+(process.env.PORTA || 8790));
const plano = JSON.parse(fs.readFileSync(path.join(aqui, 'plano.json')));
const args = process.argv.slice(2);
const teste = args.includes('--teste') ? args[args.indexOf('--teste') + 1].split(',').map(Number) : null;
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome' });
const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
p.on('pageerror', (e) => console.log('[erro]', e.message));
await p.goto(`http://localhost:${process.env.PORTA || 8790}/edicao.html`);
await p.waitForFunction(() => window.PRONTO);
await p.evaluate(() => document.fonts.ready);
const tela = p.locator('#tela');
const lista = teste || Array.from({ length: plano.quadros.length }, (_, i) => i).slice(+(args[0] || 0), args[1] ? +args[1] : undefined);
const pasta = path.join(aqui, teste ? 'teste' : 'quadros'); fs.mkdirSync(pasta, { recursive: true });
const t0 = Date.now();
for (const i of lista) {
  const q = plano.quadros[i];
  const destino = path.join(pasta, `e_${String(i).padStart(5, '0')}.jpg`);
  if (!teste && fs.existsSync(destino)) continue;
  q.src3d = `/q3d/q_${String(q.q3d).padStart(5, '0')}.jpg`;
  q.srcFace = `/rosto/g${q.clipe}/${String(q.face).padStart(5, '0')}.jpg`;
  await p.evaluate((q) => window.quadro(q), q);
  await tela.screenshot({ path: destino, type: 'jpeg', quality: 90 });
  if (i % 120 === 0) console.log(`quadro ${i}/${plano.quadros.length} · ${((Date.now() - t0) / 1000).toFixed(0)} s`);
}
await b.close(); srv.close();
