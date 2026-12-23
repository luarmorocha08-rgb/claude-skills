// node ferramentas/render.cjs            filme inteiro (3 ou 4 processos)
// node ferramentas/render.cjs 12.4 15    so um trecho, em segundos
const {abrir}=require('./motor.cjs'),fs=require('fs'),os=require('os'),{spawn}=require('child_process'),a=process.argv.slice(2);
if(a[0]==='parte')(async()=>{const{foto,fechar}=await abrir();for(let f=+a[1];f<+a[2];f++)await foto(f,`fr/${String(f).padStart(5,'0')}.jpg`);await fechar()})();
else(async()=>{const t0=Date.now(),{p,fechar}=await abrir(),n=await p.evaluate('nframes'),sons=await p.evaluate('sons');await fechar();fs.mkdirSync('out',{recursive:true});fs.writeFileSync('out/sons.json',JSON.stringify(sons));
  const todo=!a.length;if(todo)fs.rmSync('fr',{recursive:true,force:true});fs.mkdirSync('fr',{recursive:true});const i=todo?0:Math.max(0,Math.floor(a[0]*30)),f=todo?n:Math.min(n,Math.ceil(a[1]*30)),k=Math.max(1,Math.min(4,os.cpus().length,Math.ceil((f-i)/30))),v=[...Array(k+1)].map((_,j)=>Math.round(i+(f-i)*j/k));
  const r=await Promise.all(v.slice(1).map((b,j)=>new Promise(ok=>spawn(process.execPath,[__filename,'parte',v[j],b],{stdio:'inherit'}).on('exit',ok))));
  const q=fs.readdirSync('fr').length;console.log(`${f-i} quadros em ${Math.round((Date.now()-t0)/1000)}s; ${q} de ${n} prontos`);if(r.some(Boolean)||(todo&&q!==n))process.exit(1)})();
