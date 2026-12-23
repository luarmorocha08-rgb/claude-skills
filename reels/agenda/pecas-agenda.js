// Pecas deste reel: recepcionista, mascote Agendinha, balcao, caderno, telefone e conversa.
import {THREE,cl,lerp,sm,out,pop,win,rnd,lam,glow,grp,box,Vox,human,tex,card,rr,T} from './lib.js';
const V=.11;
export function recep(){const h=human({kind:'c',seed:12,top:'#1f8f86',topL:'#28a398',topD:'#17736c',hair:['#3a1f16','#4a291c'],pants:'#2d2a3d',pantsD:'#262334',cuff:'#37334a',shoe:'#e8e2d6',skin:'#d39a74',skinD:'#a96f4e',skinB:'#e0846f',lip:'#c4475a'});
  const q=new Vox(),c=(x,y,z)=>['#3a1f16','#4a291c','#321a12'][Math.floor(rnd(x*3+y*.6+z*5)*3)];
  q.box(-12,-7,-10,3,27,10,c);q.box(9,-7,-10,3,27,10,c);q.box(-10,-8,-12,20,30,4,c);q.box(-10,22,-9,20,2,17,c);
  q.box(-12,12,0,2,8,5,c);q.box(10,12,0,2,8,5,c);h.head.add(q.mesh());
  for(const s of[-1,1])box(h.head,.12,.22,.12,glow('#ffd36a',1),s*1.2,.75,.25,false); // brincos
  box(h.torso,.62,.26,.05,'#fff6e2',.42,1.02,.6,false);return h}
export const cliente=(i)=>{const [a,sk,hh]=[['#c0506e','#d9a37d','#2a1a14'],['#4a74c9','#8f5a3a','#1a1210'],['#7a56c4','#c98e68','#6b3a1c']][i];return human({kind:'c',seed:20+i,top:a,topL:a,topD:'#2b2b3a',hair:[hh,hh],skin:sk,skinD:'#7a4c33',skinB:sk,pants:'#3a3a52',pantsD:'#32324a',cuff:'#4a4a66',shoe:'#cfcdc4'})};
// mascote: folhinha de agenda com um visto verde flutuando
export function agendinha(){const s={root:new THREE.Group()};s.b=grp(s.root,0,.35,0);const q=new Vox(),v=V;q.box(-10,0,-4,20,19,8,'#efe6d6');q.box(-10,14,-4,20,5,8,'#1fa85a');for(const x of[-10,9])for(const y of[0,18])for(let z=-4;z<4;z++)q.del(x,y,z);
  for(const x of[-6,4]){q.box(x,17,4,2,2,1,'#0f5c30');q.box(x,18,1,2,4,2,'#d5d9e2')}for(let i=0;i<5;i++)q.box(-8+i*3+(i>2?1:0),1,4,2,1,1,i===3?'#1fa85a':'#cbbfa9');s.b.add(q.mesh(V,.03));
  s.eye=[-1,1].map(k=>{const g=grp(s.b,k*4.2*v,9.4*v,4.1*v);box(g,2.8*v,3.4*v,.3*v,'#1c1a22',0,0,0,false);box(g,1.1*v,1.1*v,.4*v,'#ffffff',.6*v,.8*v,.03,false);return g});
  for(const k of[-1,1])box(s.b,2.4*v,1.2*v,.3*v,'#ff9f8a',k*7*v,6.6*v,4.1*v,false);
  s.m0=box(s.b,3*v,.7*v,.3*v,'#1c1a22',0,6*v,4.1*v,false);s.m1=box(s.b,3.2*v,2*v,.3*v,'#5b1e22',0,5.6*v,4.1*v,false);
  s.arm=[-1,1].map(k=>{const g=grp(s.b,k*1.12,1.0,.1);box(g,.28,.7,.32,'#1fa85a',k*.08,-.3,0);return g});for(const k of[-1,1])box(s.root,.5,.4,.6,'#2b2733',k*.5,.2,.05);
  const cu=new Vox();['.......X','......XX','X....XX.','XX..XX..','.XXXX...','..XX....'].forEach((r,y)=>[...r].forEach((ch,x)=>ch==='X'&&cu.box(x-4,3-y,0,1,1,2,'#fff')));s.cur=grp(s.root,0,3.15,0);const cm=cu.mesh(.12,0);cm.material=glow('#5dffa0',1.6);cm.castShadow=false;s.cur.add(cm);
  s.up=(t,o={})=>{s.cur.rotation.y=Math.sin(t*2.2)*.6;s.cur.position.y=3.15+Math.sin(t*3)*.09;const bl=(t*.37)%1>.955?.12:1;for(const e of s.eye)e.scale.y=o.happy?.35:bl;s.m1.visible=!!o.open;s.m0.visible=!o.open;const hop=o.hop?Math.abs(Math.sin(t*8))*.25:0;s.b.position.y=.35+hop;s.b.scale.set(1-.03*Math.sin(t*4),1+.03*Math.sin(t*4),1);s.arm[0].rotation.z=-(o.al??.2)-Math.sin(t*5)*.08;s.arm[1].rotation.z=(o.ar??.2)+Math.sin(t*5)*.08};return s}
export function balcao(p,w,x,z,k=.14){const g=grp(p,x,0,z),q=new Vox(),n=Math.round(w/k/2);q.box(-n,0,-4,2*n,15,8,(X)=>Math.floor((X+90)/4)%2?'#8a4f33':'#7b452c');q.box(-n-1,15,-5,2*n+2,2,11,'#e8d9bd');q.box(-n,0,-4,2*n,1,9,'#4e2b1b');g.add(q.mesh(k));g.top=17*k;return g}
export function telefone(p){const g=grp(p),q=new Vox();q.box(-6,0,-4,12,4,8,'#c9392c');q.box(-4,4,-3,8,2,6,'#b02f24');q.box(-2,1,4,4,3,1,'#f3e6cf');g.add(q.mesh(.1,.04));const h=grp(g,0,.72,0),r=new Vox();r.box(-7,0,-2,14,2,3,'#d8483a');r.box(-7,-2,-2,3,2,3,'#a82a20');r.box(4,-2,-2,3,2,3,'#a82a20');h.add(r.mesh(.1,.04));g.h=h;return g}
export function livro(p,k=1){const g=grp(p);box(g,1.5*k,.26*k,1.1*k,'#8c2f2a');box(g,1.42*k,.2*k,1.04*k,'#f1e6cf',.06*k,0,.04*k);box(g,1.5*k,.06*k,1.1*k,'#a63a33',0,.13*k,0);return g}
// caderno aberto gigante; draw em 992x768
export function caderno(p){const g=grp(p);box(g,6.6,5.1,.22,'#7a2a26',0,0,-.14);for(const s of[-1,1])box(g,3.1,4.8,.14,'#d9ccb2',s*1.56,0,-.02);const f=card(g,6.2,4.8,()=>{},{d:.02,z:.07,em:.3});f.children[1].visible=false;g.tx=f.tex;for(let i=0;i<9;i++){const r=new THREE.Mesh(new THREE.TorusGeometry(.17,.045,8,16),lam({color:'#c9ced8'}));r.position.set(0,-2+i*.5,.12);r.rotation.y=Math.PI/2;g.add(r)}return g}
const SC=(g,x,y,w,k,s)=>{if(k<=0)return;g.strokeStyle='#c4301f';g.lineWidth=7;g.lineJoin='round';g.beginPath();const n=26;for(let i=0;i<=n*k;i++)g.lineTo(x+w*i/n,y+((i%2)?-15:15)+rnd(i+s)*8);g.stroke()};
export function pagina(g,W,H,t,o){g.fillStyle='#f6ecd6';g.fillRect(0,0,W,H);const sh=g.createLinearGradient(W/2-70,0,W/2+70,0);sh.addColorStop(0,'rgba(90,60,30,0)');sh.addColorStop(.5,'rgba(90,60,30,.42)');sh.addColorStop(1,'rgba(90,60,30,0)');g.fillStyle=sh;g.fillRect(W/2-70,0,140,H);
  g.fillStyle='#b9cbe0';for(let i=0;i<10;i++)g.fillRect(24,130+i*64,W-48,3);T(g,'SEXTA',50,70,58,'#7a2a26','left',900);T(g,'SÁBADO',W/2+60,70,58,'#7a2a26','left',900);
  const L=[['8h  Ana','9h  Léo ??','10h Bia','11h Rui','13h Ana','14h ---','15h Gil','16h ver'],['9h  Caio','10h Duda','11h Léo?','12h almoço','14h Bia','15h Nina','16h Rui','17h ???']];
  L.forEach((c,j)=>c.forEach((s,i)=>{g.save();g.translate(50+j*(W/2+10),168+i*64);g.rotate((rnd(i*3+j)-.5)*.05);g.font='italic 700 38px Inter';g.fillStyle=i%3?'#2c3f7a':'#3a3340';g.textAlign='left';g.textBaseline='middle';g.fillText(s,0,0);g.restore()}));
  SC(g,50,296,230,1,1);SC(g,50,488,210,1,5);SC(g,560,360,260,cl((t-o.r)/.22),2);SC(g,560,232,250,cl((t-o.r-.2)/.2),7);SC(g,560,552,270,cl((t-o.r-.38)/.2),9)}
// conversa simulada: cresce para baixo e rola sozinha
export function chat(g,W,H,t,ms,o={}){g.fillStyle='#ece3d4';g.fillRect(0,0,W,H);g.fillStyle='rgba(120,100,70,.09)';for(let i=0;i<40;i++){g.beginPath();g.arc(rnd(i)*W,rnd(i*3)*H,9+rnd(i*7)*13,0,7);g.fill()}
  const top=172,fimY=o.fimY||850;const hs=ms.map(m=>28+m.l.length*46+(m.b?m.b.length*72+4:0)+(m.h?28:0));let tot=0;ms.forEach((m,i)=>tot+=(hs[i]+18)*sm(t,m.t-.02,m.t+.2));let y=top+16-Math.max(0,tot-(fimY-top-20));
  g.save();g.beginPath();g.rect(0,top,W,H);g.clip();ms.forEach((m,i)=>{const k=out(t,m.t,.28),h=hs[i];if(t>=m.t){const me=m.w==='c',w=m.wd||(me?390:440),x=me?W-w-20:20;g.save();g.globalAlpha=Math.min(1,k*1.5);g.translate(x+(me?w:0),y+h);g.scale(.6+.4*k,.6+.4*k);g.translate(-x-(me?w:0),-y-h);rr(g,x,y,w,h,24,me?'#cdf3bd':'#fffdf8');m.l.forEach((s,j)=>T(g,s,x+22,y+38+j*46,m.z||37,'#1b1a20','left',j===0&&m.f?900:700));
      if(m.b)m.b.forEach((s,j)=>{const yy=y+20+m.l.length*46+j*72,a=m.s===j&&t>m.st;const p=m.s===j?win(t,m.st-.05,m.st+.25,.1):0;rr(g,x+16+p*8,yy+p*3,w-32-p*16,62-p*6,18,a?'#1fae5a':'#e3f4e6');T(g,s+(a?'  ✓':''),x+w/2,yy+33,34,a?'#fff':'#13703a','center',900)});
      if(m.h)T(g,m.h,x+w-18,y+h-22,22,'#7d8c78','right',700);g.restore()}y+=(hs[i]+18)*sm(t,m.t-.02,m.t+.2)});g.restore();
  g.fillStyle='#0f6b4c';g.fillRect(0,0,W,top-46);g.fillStyle='#f3dfc0';g.beginPath();g.arc(66,76,36,0,7);g.fill();T(g,'SN',66,79,30,'#0f6b4c','center',900);T(g,'Seu Negócio',118,60,36,'#fff','left',900);T(g,o.sub||'online',118,98,25,'#bfe8d2','left',700);rr(g,0,top-46,W,46,0,'#ffc62e');T(g,'SIMULAÇÃO',W/2,top-22,27,'#3a2c05','center',900);
  rr(g,20,H-112,W-120,76,38,'#fffdf8');g.fillStyle='#1fae5a';g.beginPath();g.arc(W-54,H-74,38,0,7);g.fill()}
// dedo/cursor que toca na tela
export function mao(p){const q=new Vox();['..X....','.XXX...','.XXX...','.XXX...','.XXXXX.','XXXXXXX','XXXXXXX','XXXXXXX','.XXXXX.'].forEach((r,y)=>[...r].forEach((c,x)=>c==='X'&&q.box(x-2,-y,0,1,1,2,'#dca07a')));const g=grp(p);const m=q.mesh(.1,.03);g.add(m);return g}
