// node ferramentas/quadros.cjs 0.5 2 7.3   -> out/quadros/*.jpg + out/folha.jpg   (sem tempos: 24 quadros do filme todo)
const {abrir}=require('./motor.cjs'),fs=require('fs'),{execFileSync:x}=require('child_process');
(async()=>{const d='out/quadros';fs.rmSync(d,{recursive:true,force:true});fs.mkdirSync(d,{recursive:true});const{p,foto,fechar}=await abrir();const n=await p.evaluate('nframes');let ts=process.argv.slice(2).map(Number);if(!ts.length)ts=[...Array(24)].map((_,i)=>(i+.5)*n/24/30);
let i=0;for(const t of ts)await foto(Math.min(n-1,Math.round(t*30)),`${d}/${String(i++).padStart(3,'0')}.jpg`);await fechar();const c=Math.min(8,ts.length);
x('ffmpeg',['-v','error','-y','-i',`${d}/%03d.jpg`,'-vf',`scale=${ts.length<6?480:270}:-1,tile=${c}x${Math.ceil(ts.length/c)}`,'-frames:v','1','out/folha.jpg']);console.log('out/folha.jpg:',ts.map(t=>t.toFixed(1)).join(' '))})();
