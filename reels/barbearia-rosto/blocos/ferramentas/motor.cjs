// abre o filme num navegador sem janela
const http=require('http'),fs=require('fs'),path=require('path'),raiz=path.join(__dirname,'..');let pw;try{pw=require('playwright')}catch{console.error('Falta o Playwright: npm i playwright && npx playwright install chromium');process.exit(1)}
const mt={'.js':'text/javascript','.html':'text/html','.json':'application/json','.woff2':'font/woff2'};
exports.abrir=async(q='')=>{const s=http.createServer((q,r)=>{const f=path.join(raiz,decodeURIComponent(q.url.split('?')[0]));fs.readFile(f,(e,d)=>{if(e){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':mt[path.extname(f)]||'application/octet-stream'});r.end(d)})}).listen(0,'127.0.0.1');
  const b=await pw.chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']}),p=await b.newPage();let erro;
  p.on('console',m=>{const x=m.text();if(!/GPU stall|GL Driver|favicon|404/.test(x))console.log('LOG',x)});p.on('pageerror',e=>{erro=e;console.error('ERRO',e.message)});
  await p.goto(`http://127.0.0.1:${s.address().port}/index.html?${q}`);for(let i=0;!(await p.evaluate('!!window.ready'));i++){if(erro||i>300)process.exit(1);await p.waitForTimeout(200)}
  return{p,foto:async(f,arq)=>fs.writeFileSync(arq,Buffer.from(await p.evaluate(f=>{frame(f);return grab(.96)},f),'base64')),fechar:async()=>{await b.close();s.close();if(erro)process.exit(1)}}};
