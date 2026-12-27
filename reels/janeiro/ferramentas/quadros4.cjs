// previa em paralelo: node ferramentas/quadros4.cjs t1 t2 ...  -> out/folha.jpg
const {abrir}=require('./motor.cjs'),fs=require('fs'),{spawn,execFileSync:x}=require('child_process'),a=process.argv.slice(2),d='out/quadros';
if(a[0]==='parte')(async()=>{const{foto,fechar}=await abrir();for(const s of a.slice(1)){const[i,t]=s.split(':');await foto(Math.round(t*30),`${d}/${i.padStart(3,'0')}.jpg`)}await fechar()})();
else(async()=>{fs.rmSync(d,{recursive:true,force:true});fs.mkdirSync(d,{recursive:true});const w=[[],[],[],[]];a.forEach((t,i)=>w[i%4].push(i+':'+t));
 const r=await Promise.all(w.filter(q=>q.length).map(q=>new Promise(ok=>spawn(process.execPath,[__filename,'parte',...q],{stdio:'inherit'}).on('exit',ok))));if(r.some(Boolean))process.exit(1);
 const c=Math.min(8,a.length);x('ffmpeg',['-v','error','-y','-i',`${d}/%03d.jpg`,'-vf',`scale=270:-1,tile=${c}x${Math.ceil(a.length/c)}`,'-frames:v','1','out/folha.jpg']);console.log('ok',a.join(' '))})();
