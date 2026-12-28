// Pecas deste reel: concorrente, cliente de roupao, mascote Lupa, tela de busca (simulacao), pagina e carteira.
import {THREE,cl,lerp,sm,out,pop,win,rnd,lam,glow,grp,box,Vox,human,tex,card,rr,T} from './lib.js';
const V=.11;
export const rival=()=>human({kind:'c',seed:31,top:'#b8362c',topL:'#cf463a',topD:'#8f2820',hair:['#2a1a14','#38231a'],skin:'#d9a37d',skinD:'#a8714f',skinB:'#e08f78',pants:'#3a3a52',pantsD:'#32324a',cuff:'#4a4a66',shoe:'#e8e2d6',cap:'#8f2820'});
export const fa=i=>{const [a,sk,hh]=[['#1f8f86','#8f5a3a','#1a1210'],['#7a56c4','#d9a37d','#3a1f16'],['#c0506e','#c98e68','#6b3a1c']][i];return human({kind:'c',seed:40+i,top:a,topL:a,topD:'#2b2b3a',hair:[hh,hh],skin:sk,skinD:'#7a4c33',skinB:sk,pants:'#3a3a52',pantsD:'#32324a',cuff:'#4a4a66',shoe:'#cfcdc4'})};
const SG=new THREE.IcosahedronGeometry(1,2);
// o mesmo cliente, no banho: roupao e espuma na cabeca
export function banho(o){const h=human({...o,top:'#e9e4da',topL:'#f4f0e8',topD:'#cfc8ba',pants:'#e9e4da',pantsD:'#d8d1c4',cuff:'#cfc8ba',shoe:'#4d8dff',sole:'#dfe9ff'});
  for(let i=0;i<15;i++){const m=new THREE.Mesh(SG,lam({color:'#f4f6ff',emissive:'#8a90b0',emissiveIntensity:.3}));const a=i*2.4;m.position.set(Math.cos(a)*(.25+rnd(i)*.62),2.45+rnd(i*3)*.45+(i<4?.35:0),Math.sin(a)*(.2+rnd(i*5)*.6));m.scale.setScalar(.27+rnd(i*7)*.2);m.castShadow=true;h.head.add(m)}return h}
// mascote: uma lupa viva
export function lupa(){const s={root:new THREE.Group()};s.b=grp(s.root,0,.35,0);const q=new Vox(),v=V,cy=15;
  for(let x=-11;x<11;x++)for(let y=-11;y<11;y++){const r=Math.hypot(x+.5,y+.5);if(r<10.8&&r>=8.4)q.box(x,y+cy,-2,1,1,5,y>3?'#4f9bff':'#2f78e0');else if(r<8.4)q.box(x,y+cy,-1,1,1,2,r>7?'#bfe0ff':'#e2f2ff')}
  q.box(-2,1,-2,4,4,4,'#d9dde6');q.box(-3,-1,-2,6,3,5,'#ffb52e');q.box(-3,-1,-2,6,1,5,'#d98f14');s.b.add(q.mesh(V,.03));
  s.eye=[-1,1].map(k=>{const g=grp(s.b,k*3.3*v,(cy+1.4)*v,1.2*v);box(g,2.8*v,3.6*v,.3*v,'#1c1a22',0,0,0,false);box(g,1.1*v,1.1*v,.4*v,'#ffffff',.6*v,.9*v,.03,false);return g});
  for(const k of[-1,1])box(s.b,2.2*v,1.1*v,.3*v,'#ff9f8a',k*5.6*v,(cy-1.8)*v,1.2*v,false);
  s.m0=box(s.b,3*v,.7*v,.3*v,'#1c1a22',0,(cy-2.6)*v,1.2*v,false);s.m1=box(s.b,3.2*v,2*v,.3*v,'#5b1e22',0,(cy-3)*v,1.2*v,false);
  s.arm=[-1,1].map(k=>{const g=grp(s.b,k*1.2,cy*v-.35,.05);box(g,.26,.72,.3,'#ffb52e',k*.08,-.3,0);return g});for(const k of[-1,1])box(s.root,.42,.4,.6,'#2b2733',k*.32,.2,.05);
  s.up=(t,o={})=>{const bl=(t*.37)%1>.955?.12:1;for(const e of s.eye){e.scale.y=o.happy?.35:bl;e.position.x=Math.sign(e.position.x)*3.3*v+(o.lx||0)*.09}s.m1.visible=!!o.open;s.m0.visible=!o.open;const hop=o.hop?Math.abs(Math.sin(t*8))*.25:0;s.b.position.y=.35+hop;s.b.rotation.z=(o.rz||0)+Math.sin(t*2.6)*.04;s.b.scale.set(1-.025*Math.sin(t*4),1+.025*Math.sin(t*4),1);s.arm[0].rotation.z=-(o.al??.3)-Math.sin(t*5)*.08;s.arm[1].rotation.z=(o.ar??.3)+Math.sin(t*5)*.08};return s}
// ---- tela de busca, 512x1024. Sem marca: barra generica e faixa SIMULACAO
const star=(g,x,y,r,f)=>{g.fillStyle=f;g.beginPath();for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,q=i%2?r*.45:r;g.lineTo(x+Math.cos(a)*q,y+Math.sin(a)*q)}g.fill()};
export const stars=(g,x,y,r,n=5)=>{for(let i=0;i<5;i++)star(g,x+i*r*2.15,y,r,i<n?'#f5a80c':'#d8d2c6')};
const lp=(g,x,y,r,c,w)=>{g.strokeStyle=c;g.lineWidth=w;g.lineCap='round';g.beginPath();g.arc(x,y,r,0,7);g.stroke();g.beginPath();g.moveTo(x+r*.75,y+r*.75);g.lineTo(x+r*1.7,y+r*1.7);g.stroke()};
export const lupinha=lp;
const zap=(g,x,y,w,h,s,p=0,fs=32)=>{rr(g,x+p*8,y+p*4,w-p*16,h-p*8,h*.32,p>.1?'#0f7a3c':'#1fae5a');T(g,s,x+w/2,y+h/2+2,fs,'#fff','center',900)};
const foto=(g,x,y,w,h,c1,c2)=>{g.save();g.beginPath();g.roundRect(x,y,w,h,16);g.clip();g.fillStyle=c1;g.fillRect(x,y,w,h);g.fillStyle=c2;g.fillRect(x,y+h*.72,w,h*.28);g.fillStyle='#ffd84a';const a=x+w/2,b=y+h*.45,k=h/150;g.beginPath();[[12,-60],[-34,8],[-4,8],[-14,58],[36,-14],[6,-14]].forEach(([p,q])=>g.lineTo(a+p*k,b+q*k));g.fill();g.restore()};
export function digita(g,W,H,t,o){g.fillStyle='#f7f4ef';g.fillRect(0,0,W,H);rr(g,0,0,W,78,0,'#ffc62e');T(g,'SIMULAÇÃO',W/2,60,29,'#3a2c05','center',900);
  const y=o.y??88;rr(g,18,y,W-36,84,42,'#ffffff');g.strokeStyle='#c9c0b0';g.lineWidth=4;g.beginPath();g.roundRect(18,y,W-36,84,42);g.stroke();lp(g,58,y+38,13,'#2f78e0',7);const s=o.q.slice(0,o.n??99);T(g,s+(o.n!==undefined&&Math.floor(t*4)%2?'|':''),94,y+45,33,'#17130f','left',800)}
export function busca(g,W,H,t,o){const sc=o.sc||0;g.fillStyle='#efeae1';g.fillRect(0,0,W,H);g.save();g.translate(0,-sc);let y=196;
  for(const r of o.res){const h=r.h||(r.btn?342:196),k=r.t===undefined?1:out(t,r.t,.3);if(k>0&&y-sc<H&&y+h-sc>0){g.save();g.globalAlpha=Math.min(1,k*1.4);g.translate(W/2,y+h/2);g.scale(.8+.2*k,.8+.2*k);g.translate(-W/2,-y-h/2);
     if(r.vazio){g.strokeStyle='#b5a88f';g.lineWidth=6;g.setLineDash([20,14]);g.beginPath();g.roundRect(24,y+4,W-48,h-8,26);g.stroke();g.setLineDash([]);T(g,r.n,W/2,y+h/2-26,40,'#8c8069','center',900);T(g,r.s,W/2,y+h/2+28,32,'#a3977f','center',700)}
     else{rr(g,16,y,W-32,h,24,'#ffffff');if(r.eu){g.strokeStyle='#ffb000';g.lineWidth=9+3*Math.sin(t*8);g.beginPath();g.roundRect(18,y+2,W-36,h-4,24);g.stroke()}
      const a=q=>q===undefined?1:pop(t,q,.28),F=(q,f,cx,cy)=>{const s=a(q);if(s<=0)return;g.save();g.translate(cx,cy);g.scale(s,s);g.translate(-cx,-cy);f();g.restore()};
      if(r.ta!==undefined){const z=(X,Y,w,q,hh=22)=>{if(t<q)rr(g,X,Y,w,hh,11,'#e6dfd2')};z(190,y+80,230,r.ta);z(190,y+130,190,r.th);if(t<r.tb)rr(g,34,y+200,W-68,112,34,'#eee8dc')}
      T(g,r.n,190,y+44,r.fs||34,'#17130f','left',900);F(r.tf,()=>foto(g,34,y+24,138,148,...(r.c||['#a8543a','#5e2a22'])),103,y+98);
      F(r.ta,()=>{T(g,r.nota||'4,9',190,y+92,32,'#8a5a00','left',900);stars(g,264,y+90,14.5,r.ns||5)},300,y+92);
      F(r.th,()=>T(g,r.s||'Aberto agora',190,y+142,30,r.cz?'#8c8069':'#13803f','left',800),290,y+140);
      if(r.btn)F(r.tb,()=>zap(g,34,y+200,W-68,112,r.btn,r.tp?win(t,r.tp-.05,r.tp+.25,.1):0,38),W/2,y+256)}
     g.restore()}y+=h+18}
  if(o.fimt)T(g,o.fimt,W/2,y+50,32,'#8c8069','center',800);g.restore();g.fillStyle='#f7f4ef';g.fillRect(0,0,W,182);const f={...o,n:undefined};g.save();g.beginPath();g.rect(0,0,W,182);g.clip();digita(g,W,H,t,f);g.restore()}
// ---- pagina que a busca entende: monta por blocos
export function pagina(g,W,H,t,o){g.fillStyle='#fbf8f2';g.fillRect(0,0,W,H);rr(g,0,0,W,64,0,'#2b2a3a');['#ff6a5a','#ffc62e','#2fd07a'].forEach((c,i)=>{g.fillStyle=c;g.beginPath();g.arc(34+i*34,32,11,0,7);g.fill()});rr(g,140,14,W-330,36,18,'#45445a');rr(g,W-176,10,164,44,12,'#ffc62e');T(g,'SIMULAÇÃO',W-94,33,24,'#3a2c05','center',900);
  const b=(q,y,h,f)=>{const k=pop(t,q,.32);if(k<=0){rr(g,26,y,W-52,h,20,'#e6dfd2');rr(g,56,y+h/2-30,W*.5,22,11,'#cfc6b5');rr(g,56,y+h/2+8,W*.32,22,11,'#cfc6b5');T(g,'?',W-110,y+h/2+4,84,'#b5a98f','center',900);return}g.save();g.translate(W/2,y+h/2);g.scale(.7+.3*k,.7+.3*k);g.translate(-W/2,-y-h/2);f(y,h);g.restore()};
  b(o.a,84,184,(y,h)=>{rr(g,26,y,W-52,h,20,'#a8543a');foto(g,40,y+16,150,h-32,'#7d3324','#5e2a22');T(g,'O QUE FAZ',212,y+44,27,'#ffd9b8','left',800);T(g,'Eletricista',212,y+92,50,'#fff','left',900);T(g,'residencial 24h',212,y+142,38,'#ffe9d6','left',800)});
  b(o.b,284,150,(y,h)=>{rr(g,26,y,W-52,h,20,'#dcebff');g.fillStyle='#e8352a';g.beginPath();g.arc(112,y+58,32,0,7);g.fill();g.beginPath();g.moveTo(84,y+74);g.lineTo(112,y+126);g.lineTo(140,y+74);g.fill();g.fillStyle='#fff';g.beginPath();g.arc(112,y+58,12,0,7);g.fill();T(g,'ONDE ATENDE',212,y+44,27,'#3c5c8c','left',800);T(g,'Centro e região',212,y+98,44,'#17263f','left',900)});
  b(o.c,450,134,(y,h)=>{const p=win(t,o.c+.35,o.c+.7,.12);rr(g,26+p*6,y+p*4,W-52-p*12,h-p*8,30,'#1fae5a');T(g,'COMO CHAMAR',W/2,y+36,27,'#d4ffe2','center',800);T(g,'Chamar no WhatsApp',W/2,y+86,46,'#fff','center',900)})
  if(o.scan){const y=84+(H-84)*(.5-.5*Math.cos(t*5));g.fillStyle='rgba(47,120,224,.22)';g.fillRect(0,y-60,W,60);g.fillStyle='#2f78e0';g.fillRect(0,y,W,9)}}
export function carteira(p){const g=grp(p),q=new Vox();q.box(-8,-5,-2,16,10,4,'#7a4526');q.box(-8,4,-2,16,1,4,'#94572f');q.box(4,-2,2,4,4,1,'#ffc62e');g.add(q.mesh(.11,.04));g.n=[0,1,2].map(i=>{const c=card(g,1.35,.72,(c,W,H)=>{c.fillStyle='#7fd49a';c.fillRect(0,0,W,H);c.strokeStyle='#2c8a50';c.lineWidth=7;c.strokeRect(8,8,W-16,H-16);T(c,'R$',W/2,H/2+3,44,'#1a6a38','center',900)},{d:.04,em:.4,edge:'#4fa86c'});c.position.set(-.35+i*.33,.72+i*.13,-.08-i*.07);c.rotation.z=.18-i*.2;return c});return g}
export function mao(p){const q=new Vox();['..X....','.XXX...','.XXX...','.XXX...','.XXXXX.','XXXXXXX','XXXXXXX','XXXXXXX','.XXXXX.'].forEach((r,y)=>[...r].forEach((c,x)=>c==='X'&&q.box(x-2,-y,0,1,1,2,'#dca07a')));const g=grp(p);g.add(q.mesh(.1,.03));return g}
export function chuveiro(p){const g=grp(p),q=new Vox();q.box(-1,0,-9,2,2,10,'#c9ced8');q.box(-5,-3,-2,10,3,10,'#eef1f6');q.box(-6,-5,-3,12,2,12,'#d5dae4');g.add(q.mesh(.12,.03));g.r=box(g,.22,.22,.05,glow('#ff4a2a',1.6),0,-.18,.99,false);return g}
