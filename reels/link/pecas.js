// Pecas prontas de cena: coadjuvante, fala, celular, telas e loja.
import {THREE,cl,lerp,sm,out,pop,win,rnd,noise,lam,glow,grp,box,Vox,human,mixp,site,tex,card,rr,T,igGrad,cam as ig,heart,puff,cloud,confetti,beam,city,lights,motes,floor,rig} from './lib.js';
export const CL={kind:'c',seed:4,top:'#d9981a',topL:'#e6a92c',topD:'#b87d10',hair:['#6b3a1c','#7d4522'],pants:'#34507d',pantsD:'#2c456d',cuff:'#456593',shoe:'#cfcdc4',skin:'#dca07a',skinD:'#b87a55',skinB:'#e08f78'};
// fala do personagem: gesto base + boca + cabeca viva
export function talk(r,t,e,a={},f={}){
  const g={lz:.16+.1*Math.max(0,noise(t*1.9,3)),lx:-.35-.35*Math.max(0,noise(t*1.7,1)),le:-.9-.35*noise(t*2.1,2),rz:.16+.1*Math.max(0,noise(t*2,6)),rx:-.35-.35*Math.max(0,noise(t*1.8,8)),re:-.9-.35*noise(t*2.3,9)};
  r.pose({...g,...a});
  const bl=((t+.7)*.31)%1;r.set({mouth:f.mute?0:cl(e*1.05),blink:bl>.965?1:0,brow:.25*e+(f.brow||0),ang:f.ang||0,lx:f.lx||0,ly:f.ly||0,hood:f.hood,...f});
  r.head.rotation.set((f.hx||0)+.05*Math.sin(t*5.1)*e+.025*noise(t,2),(f.hy||0)+.07*noise(t*1.1,4),(f.hz||0)+.05*noise(t*1.4,7)+.03*e*Math.sin(t*7));
  r.torso.rotation.y=(f.ty||0)+.05*noise(t,5);r.torso.rotation.x=.02*Math.sin(t*2.4);r.body.position.y=.03*Math.sin(t*4.2)*(.4+e)}
export const idle=(h,t,p={},s=0)=>{h.set({blink:((t+s)*.29)%1>.96?1:0,hood:.08,...p});h.head.rotation.set((p.hx||0)+.03*noise(t,s),(p.hy||0)+.05*noise(t*.9,s+2),(p.hz||0)+.03*noise(t,s+4))};
export const at=(o,k)=>{o.visible=k>.002;o.scale.setScalar(Math.max(.002,k))};
export const phoneProp=(p,k=1)=>{const g=grp(p);box(g,.34*k,.62*k,.08*k,'#15151b');box(g,.29*k,.52*k,.02,glow('#9fc4ff',1.2),0,0,.045*k,false);return g};

// ------- telas
export const S2=(c,W)=>c.scale(W/512,W/512);
export function reel(c,W,H,t){S2(c,W);const g=c.createLinearGradient(0,0,0,1000);g.addColorStop(0,'#4a3aa0');g.addColorStop(1,'#141230');c.fillStyle=g;c.fillRect(0,0,512,1060);
  c.fillStyle='#f0a13c';c.beginPath();c.arc(256,430,130+6*Math.sin(t*6),0,7);c.fill();c.fillStyle='#fff';c.beginPath();c.moveTo(220,370);c.lineTo(220,490);c.lineTo(322,430);c.fill();
  T(c,'Reels',36,74,40,'#fff');for(let i=0;i<4;i++){c.fillStyle='rgba(255,255,255,.92)';c.beginPath();c.arc(454,560+i*92,26,0,7);c.fill()}
  c.fillStyle='#ff3057';c.beginPath();c.arc(454,560,26,0,7);c.fill();c.fillStyle='#fff';c.beginPath();c.arc(66,880,34,0,7);c.fill();T(c,'@seunegocio',114,880,34,'#fff');rr(c,36,940,330,20,10,'rgba(255,255,255,.55)');rr(c,36,975,220,20,10,'rgba(255,255,255,.35)')}
export function perfil(c,W,H,t,o={}){S2(c,W);c.fillStyle='#f7f4ef';c.fillRect(0,0,512,1060);T(c,'seunegocio',30,58,38);const sc=o.sc||0;c.save();c.beginPath();c.rect(0,96,512,964);c.clip();c.translate(0,-sc);
  c.fillStyle=igGrad(c,512,300);c.beginPath();c.arc(104,190,74,0,7);c.fill();c.fillStyle='#f7f4ef';c.beginPath();c.arc(104,190,66,0,7);c.fill();c.fillStyle='#c9bfb0';c.beginPath();c.arc(104,190,58,0,7);c.fill();
  ['312','4.8k','901'].forEach((s,i)=>{T(c,s,250+i*98,172,34,'#15131a','center');rr(c,222+i*98,200,56,12,6,'#c4bdb2')});
  T(c,'Seu Negócio',30,296,32);rr(c,30,322,340,14,7,'#c4bdb2');rr(c,30,346,270,14,7,'#c4bdb2');rr(c,30,384,220,54,12,'#3d7bff');T(c,'Seguir',140,412,28,'#fff','center');rr(c,262,384,220,54,12,'#e2dcd2');T(c,'Mensagem',372,412,28,'#15131a','center');
  ['promo','2023','feed','antigo'].forEach((s,i)=>{c.strokeStyle='#c4bdb2';c.lineWidth=5;c.beginPath();c.arc(76+i*120,512,44,0,7);c.stroke();c.fillStyle=['#e5b7a0','#b9b4aa','#a9c0d6','#c9c2a8'][i];c.beginPath();c.arc(76+i*120,512,35,0,7);c.fill();T(c,s,76+i*120,576,22,'#5a5560','center',700)});
  const cs=['#ef8354','#4f6d9a','#e9c46a','#6a9c89','#b56576','#7b6fb0','#d9a066','#5c8a9e','#c97b84','#8a9a5b'];for(let y=0;y<9;y++)for(let x=0;x<3;x++){c.fillStyle=cs[(x*4+y*7)%10];c.fillRect(x*172,618+y*172,168,168);c.fillStyle='rgba(255,255,255,.28)';c.fillRect(x*172+24,618+y*172+104,90,14);c.fillRect(x*172+24,618+y*172+126,56,12)}
  c.restore()}
export function phone(p,h,o={}){const w=h*.5,g=grp(p,o.x||0,o.y??h/2,o.z||0);const q=new Vox(),n=20,k=h/n/2;q.box(-n/2-1,-n-1,-2,n+2,2*n+2,3,'#1b1b24');for(const x of[-n/2-1,n/2])for(const y of[-n-1,n])for(let z=-2;z<1;z++)q.del(x,y,z);q.box(n/2+1,4,-1,1,5,1,'#33333f');g.add(q.mesh(k,.03));
  const tx=tex(512,1024);const m=new THREE.Mesh(new THREE.PlaneGeometry(w*.96,h*.97),new THREE.MeshBasicMaterial({map:tx,color:new THREE.Color(o.k||.74,o.k||.74,o.k||.74)}));m.position.z=k+.012;g.add(m);box(g,w*.28,.1*h/7,.03,'#15151b',0,h*.455,k+.03,false);g.tx=tx;g.f=k;return g}

// ------- lojas
export function shop(p,x,z,o){const g=grp(p,x,0,z);const q=new Vox(),k=.2;q.box(-14,0,-8,28,26,10,(X,Y)=>(Y%4===0||(X+(Y>>2)%2*3)%6===0)?o.wd:o.w);q.box(-15,25,-8,30,3,12,o.tr);q.box(-14,0,2,28,1,3,'#54506a');
  for(let i=-14;i<14;i++)for(let j=0;j<5;j++)q.set(i,17-(j>>1),2+j,(Math.floor((i+14)/3.5)%2)?o.a1:o.a2);
  g.add(q.mesh(k,.05));const W=o.on?glow('#ffcf80',1):lam({color:'#23223c'});box(g,2.3,2.5,.06,W,-1.3,1.75,.43,false);box(g,1.5,2.9,.06,o.on?glow('#ffdf9e',1.05):lam({color:'#2b2947'}),1.35,1.65,.43,false);box(g,.09,2.5,.1,o.tr,-1.3,1.75,.46);box(g,2.3,.09,.1,o.tr,-1.3,1.9,.46);
  g.sign=card(g,4.7,1.05,(c,w,h)=>{c.fillStyle=o.sb;c.fillRect(0,0,w,h);T(c,o.name,w/2,h/2+3,o.fs||56,o.sc,'center',900)},{y:4.45,z:.62,glow:o.on?.88:0,em:.08,edge:o.tr});g.scale.setScalar(1.25);return g}
