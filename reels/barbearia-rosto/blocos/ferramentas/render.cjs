// node ferramentas/render.cjs            todos os quadros -> ../public/blocos
// node ferramentas/render.cjs amostra    2 por cena -> ../out/amostra
const {abrir}=require('./motor.cjs'),fs=require('fs'),path=require('path'),{spawn}=require('child_process'),a=process.argv.slice(2);
const V=JSON.parse(fs.readFileSync(path.join(__dirname,'../vistas.json'))),am=a.includes('amostra'),so=a.find(x=>x.startsWith('so='))?.slice(3).split(','),d=path.join(__dirname,am?'../../out/amostra':'../../public/blocos');
const Q=V.filter(v=>!so||so.includes(v.id)).flatMap(v=>(am?[v.a+Math.floor((v.b-v.a)*.45),v.b-4]:[...Array(v.b-v.a)].map((_,i)=>v.a+i)).map(f=>[f,v.cheia]));
const parte=a.find(x=>x.startsWith('p='));
if(parte)(async()=>{const k=+parte.slice(2),n=4,meu=am?Q.filter((_,i)=>i%n===k):Q.slice(Math.floor(Q.length*k/n),Math.floor(Q.length*(k+1)/n));
  for(const ch of[false,true]){const g=meu.filter(x=>x[1]===ch);if(!g.length)continue;const{foto,fechar}=await abrir('ss=1.5&m='+(ch?'cheia':'cartao'));for(const[f]of g)await foto(f,`${d}/${String(f).padStart(4,'0')}.jpg`);await fechar()}})();
else(async()=>{const{p,fechar}=await abrir();fs.writeFileSync(path.join(__dirname,'../sons.json'),JSON.stringify(await p.evaluate('sons')));await fechar();fs.mkdirSync(d,{recursive:true});if(!so)fs.readdirSync(d).forEach(f=>f.endsWith('.jpg')&&fs.unlinkSync(path.join(d,f)));const t=Date.now();
  Promise.all([0,1,2,3].map(k=>new Promise(r=>spawn(process.execPath,[__filename,...a,'p='+k],{stdio:'inherit'}).on('exit',r)))).then(r=>{console.log(Q.length,'quadros',(Date.now()-t)/1e3,'s');process.exit(r.some(Boolean)?1:0)})})();
