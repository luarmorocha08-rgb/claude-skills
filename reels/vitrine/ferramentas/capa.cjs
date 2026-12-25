// node ferramentas/capa.cjs -> entrega/capa.jpg e out/capa-grade.jpg (corte 3:4 da grade do perfil)
const {abrir}=require('./motor.cjs'),fs=require('fs');(async()=>{fs.mkdirSync('entrega',{recursive:true});fs.mkdirSync('out',{recursive:true});const{p,fechar}=await abrir();fs.writeFileSync('entrega/capa.jpg',Buffer.from(await p.evaluate('capa()'),'base64'));await fechar();
require('child_process').execFileSync('ffmpeg',['-v','error','-y','-i','entrega/capa.jpg','-vf','crop=1080:1440:0:240,scale=308:-1','out/capa-grade.jpg']);console.log('entrega/capa.jpg')})();
