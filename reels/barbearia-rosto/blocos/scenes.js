import {THREE,cl,lerp,sm,out,pop,win,rnd,noise,lam,glow,grp,box,Vox,human,mixp,tex,card,rr,T,igGrad,heart,puff,confetti,beam,city,lights,motes,floor,rig} from './lib.js';
import {CL,talk,idle,at,phone} from './pecas.js';
import {quando as Q,ate,fim} from './tempo.js';
import {barba,jubao,barbeiro,cliente,senta,capa,cadeira,tesoura,corta,salao,poste,relogio,nota,mao,app,conversa,vivo,KPI} from './pecas-barbearia.js';

const tDono=Q('se o dono'),tPerd=Q('ele tá perdendo'),tDin=Q('dinheiro'),tNem=Q('e nem percebe'),
 t2=Q('olha essa'),tTres=Q('três da tarde'),tVz=Q('uma cadeira'),tVaz=Q('vazia'),tNv=Q('e ninguém viu'),tOut=Q('na outra'),tMarc=Q('marcado'),tEsq=Q('esqueceu'),tAv=Q('e não avisou'),tAq=Q('e aquele'),tTodo=Q('vinha todo'),tSum=Q('sumiu'),tNc=Q('e ninguém chamou'),
 t3=Q('agora a mesma'),tSis=Q('com um sistema'),tCm=Q('o cliente marca'),tM=Q('marca sozinho'),tPc=Q('pelo celular'),tRec=Q('recebe o'),tZap=Q('no whatsapp'),t3b=Q('e para de'),
 t4=Q('e o dono abre'),tPn=Q('painel'),tVe=Q('e vê tudo'),K=[Q('o ticket'),Q('o serviço'),Q('o barbeiro'),Q('e os horários')],tTer=Q('terça à tarde'),tAli=Q('é ali'),tPro=Q('promoção'),
 t5=Q('e tem mais'),tAcha=Q('acha o'),tS2=Q('sumiu',2),tTri=Q('trinta'),tCh=Q('e chama ele'),tSo=Q('sozinho',2),
 t6=Q('barbearia cheia'),tNum=Q('é número'),t7=Q('comenta barbearia'),tB=Q('barbearia',4),tSua=Q('na sua');
export const titles=[[0,'ESSA CADEIRA FATURA QUANTO POR MÊS?'],[tDono,'O DONO NÃO SABE'],[tPerd,'TÁ PERDENDO DINHEIRO'],[tNem,'E NEM PERCEBE'],[t2,'TERÇA, 15H'],[tVz,'UMA CADEIRA VAZIA'],[tOut,'MARCOU E ESQUECEU'],[tAq,'VINHA TODO MÊS'],[tSum,'SUMIU'],[tNc,'NINGUÉM CHAMOU'],
 [t3,'AGORA, COM SISTEMA'],[tCm,'ELE MARCA SOZINHO'],[tRec,'LEMBRETE NO WHATSAPP'],[t3b,'CADEIRA OCUPADA'],[t4,'O DONO ABRE O PAINEL'],[K[0],'TICKET MÉDIO'],[K[1],'O QUE MAIS VENDE'],[K[2],'QUEM MAIS FATURA'],[K[3],'HORÁRIO VAZIO'],[tTer,'TERÇA TÁ PARADA?'],[tAli,'ENTRA A PROMOÇÃO'],
 [t5,'E TEM MAIS'],[tAcha,'SUMIU FAZ 30 DIAS'],[tCh,'ELE CHAMA DE VOLTA'],[t6,'NÃO É SORTE'],[tNum,'É NÚMERO NA TELA'],[t7,'COMENTA “BARBEARIA”']];
const placa=(p,w,h,txts,o={})=>card(p,w,h,(g,W,H)=>{g.fillStyle=o.bg||'#fffaf0';g.fillRect(0,0,W,H);if(o.bd){g.strokeStyle=o.bd;g.lineWidth=7;g.strokeRect(10,10,W-20,H-20)}txts.forEach((s,i)=>T(g,s,W/2,H/2+4+(i-(txts.length-1)/2)*(o.lh||46),(o.fz&&o.fz[i])||o.fs||44,(o.cs&&o.cs[i])||o.c||'#17130f','center',900))},{em:.3,d:o.d||.2,edge:o.edge||'#c9b48a',glow:o.glow});
const semSombra=(...a)=>a.forEach(o=>o.traverse(q=>q.castShadow=false));
const luz=(s,x,z,i=300)=>{const l=new THREE.SpotLight('#ffe6cf',i,40,.5,.6,1.7);l.position.set(x+1,12,z+12);l.target.position.set(x,2,z);s.add(l,l.target);return l};
const dono=()=>{const h=human({kind:'c',seed:61,top:'#3d6b4f',topL:'#4a7d5d',topD:'#2f5540',hair:['#5a5652','#6d6863'],skin:'#d9a37d',skinD:'#a06a48',skinB:'#e08f78',pants:'#3a3340',pantsD:'#312b37',cuff:'#4a4250',shoe:'#5c3720'});barba(h,'#6d6863');return h};

export const scenes=[
// ================= 1. GANCHO: a cadeira
{t0:0,bg:'#142428',build(s){rig(s,{pos:[3,13,13],tgt:[0,2.5,0],hi:1.3});salao(s,[-3.7,0,3.7]);beam(s,-.4,-2.6,.03,{a:.12});const mo=motes(s);
  const X=-.75,ch=cadeira(s,X,.3);const r=human();r.cor={p:'#23241f',s:'#17171a',o:'#c9b698'};r.root.scale.setScalar(.93);s.add(r.root);capa(r);const b=barbeiro(0);b.root.scale.setScalar(.9);s.add(b.root);const ts=tesoura(b.arm[0].el);
  const pl=vivo(s,4.7,1.2,(g,W,H,t)=>{const m=t<tDono,z=t>tPerd;g.fillStyle=z?'#3a0f12':'#12241a';g.fillRect(0,0,W,H);g.strokeStyle=z?'#ff5a4e':'#5dffa0';g.lineWidth=6;g.strokeRect(9,9,W-18,H-18);const n=i=>Math.floor(rnd(Math.floor(t*22)*3+i)*10);T(g,m?`R$ ${n(1)}.${n(2)}${n(3)}${n(4)}`:z?'– R$ – R$':'R$  ? ? ?',W/2,H/2+4,74,z?'#ffc9c2':'#d9ffe8','center',900)},{glow:1.1,d:.28,edge:'#0f1a16',res:170});
  const ns=[...Array(20)].map(()=>nota(s)),fios=[...Array(16)].map((_,i)=>box(s,.1,.1,.1,'#0b0909',0,0,0,false));const pf=puff(s,X,2.6,1.6,1);
  return(t,{e})=>{mo.at(t);ts.at(t);const z=t>tPerd,n=sm(t,tNem-.05,tNem+.2);
   senta(r,X,.45);talk(r,t,e,z?{lz:.9,lx:-1.0,le:-1.0,rz:.9,rx:-1.0,re:-1.0}:{lz:.05,lx:-.3,le:-.5,rz:.3,rx:-1.25,re:-.5+.2*Math.sin(t*5),rf:true},{brow:z?.9:.3,ang:z?-.15:.12,hood:z?.05:.22});r.root.position.y=.62;r.body.position.y=0;r.torso.rotation.y*=.3;r.arm[0].sh.visible=z;
   corta(b,t,1.7,-.35);if(n>0)b.pose(mixp({lz:.55,lx:-1.75,le:-.55,rz:.2,rx:-1,re:-1.1},{lz:.95,lx:-.4,le:-1.7,rz:.95,rx:-.4,re:-1.7},n));idle(b,t,{brow:.5*n,mw:.7,hz:.12*n,lx:n?.5:-.7,ly:n?1:-.4,mouth:0},2);
   pl.up(t);pl.position.set(.05,7.35-(1-out(t,-.2,.5))*2+Math.sin(t*2.6)*.05,-.6);pl.rotation.z=(t>tDono?Math.exp(-(t-tDono)*5)*Math.sin((t-tDono)*30)*.05:0)+(z?Math.sin(t*37)*.012:0);
   fios.forEach((f,i)=>{const u=(t*.9+rnd(i))%1;f.visible=t<tNem;f.position.set(X+.7+rnd(i*3)*.9+u*.4,5.9-u*4.6,.7+rnd(i*7)*.7);f.rotation.set(u*5+i,u*3,0)});
   ns.forEach((o,i)=>{const u=t-tPerd-.1-i*.095;o.visible=u>0&&u<1.7;const a=(i%2?1:-1)*(.75+rnd(i)*.9);o.position.set(X+a*1.2*u+(rnd(i*5)-.3)*u*u*1.6,2.4+u*6.2-u*u*3.4,2.0+rnd(i*3)*1.4);o.rotation.set(u*5+i,u*4*rnd(i*7),a+u*2);o.scale.setScalar(.85*Math.min(1,u*6))});pf.at(t,tPerd+.05);
   return{rng:9,shake:t>tPerd?Math.exp(-(t-tPerd)*5)*.5:0,cam:[[0,-.3,4.6,28.4,0,4.25,0],[tDono,.15,4.6,26.6,0,4.25,0],[tPerd,.3,4.6,25.6,0,4.25,0],[t2,.6,4.6,26.8,.1,4.25,0]]}}}},
// ================= 2. TERCA, 15H: tres cadeiras
{t0:t2,bg:'#142428',build(s){const S=4.9;rig(s,{pos:[1,15,15],tgt:[0,1.5,0],ki:470,hi:1.15}).angle=.85;salao(s,[-S,0,S],{w:'#213a46'});const mo=motes(s);[-S,0,S].forEach(x=>cadeira(s,x,.3));
  const bs=[0,1,2].map(i=>{const b=barbeiro(i);b.root.scale.setScalar(.88);s.add(b.root);return b});const c=human(CL);c.cor={p:'#34507d',s:'#cfcdc4',o:'#8f8a80'};c.root.scale.setScalar(.88);s.add(c.root);capa(c,'#e6dcc8','#c08a3a');const ts=tesoura(bs[2].arm[0].el);
  const rl=relogio(s),dia=placa(s,3.6,1.2,['TERÇA'],{fs:84,bg:'#fffaf0',c:'#c9392c'});
  const vz=placa(s,3.3,1.25,['VAZIA'],{fs:88,bg:'#3a0f12',c:'#ffd0c9',bd:'#ff5a4e',glow:1.15,edge:'#1f0709',d:.3}),pr=placa(s,2.0,.85,['– R$'],{fs:54,bg:'#e8352a',c:'#fff',edge:'#8e1a12'});
  const zs=[0,1,2].map(()=>card(s,.8,.8,(g,W,H)=>T(g,'Z',W/2,H/2+3,80,'#dfe6ff','center',900),{d:.001,em:.9}));zs.forEach(z=>{z.children[1].visible=false;z.face.material.transparent=true});
  const tk=placa(s,3.5,1.55,['15:00 · LÉO','marcado ✓'],{fz:[50,40],lh:58,cs:['#17301d','#1a8f49'],bg:'#d6f7c6',edge:'#6fae66'}),fa=placa(s,3.1,1.0,['FALTOU'],{fs:66,bg:'#e8352a',c:'#fff',bd:'#fff',edge:'#8e1a12'}),nv=placa(s,3.2,.85,['nenhum aviso'],{fs:42});
  const ms=['SET','OUT','NOV','DEZ'].map((m,i)=>card(s,1.35,1.45,(g,W,H)=>{g.fillStyle=i===3?'#ffd6cf':'#fffaf0';g.fillRect(0,0,W,H);g.fillStyle=i===3?'#c9392c':'#1f7a48';g.fillRect(0,0,W,46);T(g,m,W/2,25,32,'#fff','center',900);T(g,i===3?'?':'✓',W/2,98,72,i===3?'#c9392c':'#1fae5a','center',900)},{em:.3,d:.16,edge:'#c9b48a'}));
  const pf=puff(s,S,3.6,1.8,1.5),zz=placa(s,3.7,1.5,['0 mensagens','“depois eu chamo”'],{fz:[52,34],lh:56,cs:['#c9392c','#7a7282']});semSombra(rl,dia,vz,pr,tk,fa,nv,zz,...ms);
  const nt=[...Array(8)].map(()=>nota(s));
  return(t)=>{mo.at(t);ts.at(t);
   rl.position.set(-1.9,7.0-(1-out(t,t2-.1,.4))*-3,1.4);at(rl,1-sm(t,tVz-.12,tVz+.05));rl.scale.multiplyScalar(1.5);rl.h.rotation.z=-Math.PI/2;rl.m.rotation.z=-6.283*2*out(t,t2,.95);at(dia,pop(t,t2+.12,.34)*(1-sm(t,tVz-.12,tVz+.05))*1.3);dia.position.set(1.9,7.0,1.4);dia.rotation.z=-.04;
   // 1: vazia, barbeiro cochilando
   bs[0].root.position.set(-S+1.7,0,-.1);bs[0].root.rotation.y=-.25;bs[0].pose({lz:.1,lx:-.9,le:-1.7,rz:.1,rx:-.9,re:-1.7});idle(bs[0],t,{blink:1,hood:1,hx:.28+.05*Math.sin(t*2.5),hz:.16},1);
   zs.forEach((z,i)=>{const u=((t-t2)*.7+i*.33)%1;z.position.set(-S+2.0+u*.7,5.7+u*1.5,.6);z.scale.setScalar((.35+u*.6)*Math.sin(u*3.14)+.01);z.visible=t<tOut+.3});
   at(vz,pop(t,tVaz-.12,.32));vz.position.set(-S-.35,4.9+Math.sin(t*3)*.05,1.5);vz.rotation.z=.04+Math.sin(t*31)*.01;at(pr,pop(t,tNv,.3));pr.position.set(-S-.95,6.35-sm(t,tNv+.1,tOut+.2)*.6,1.7);pr.rotation.z=.1;
   nt.forEach((o,i)=>{const u=t-tVaz-i*.13;o.visible=u>0&&u<1.4;o.position.set(-S+(rnd(i)-.5)*1.6+Math.sin(u*5+i)*.3,3.2+u*3.6,2.0);o.rotation.set(u*3,u*2,i);o.scale.setScalar(.6*Math.min(1,u*5)*(1-sm(u,1,1.4)))});
   if(t>tOut)vz.visible=pr.visible=false;
   // 2: marcado e faltou
   const f=t>tEsq;bs[1].root.position.set(1.75,0,.2);bs[1].root.rotation.y=-.3;bs[1].pose(f?{lz:.8,lx:-.4,le:-1.5,rz:.8,rx:-.4,re:-1.5}:{lz:.2,lx:-1.2,le:-1.7,rz:.3,rx:-.3,re:-.4});idle(bs[1],t,f?{brow:.8,ang:-.3,mouth:.35,hz:.1,hood:.05}:{ly:-1,lx:-.6,brow:.2,hx:.12},3);
   at(tk,pop(t,tOut+.2,.32));tk.position.set(-.5,6.55+Math.sin(t*2.6)*.05,1.3);tk.rotation.z=.03;const q=cl((t-tEsq+.02)/.16);fa.visible=t>tEsq-.02;fa.scale.setScalar(lerp(2.4,1,q*q));fa.position.set(-.45,6.35,1.75);fa.rotation.z=-.16;at(nv,pop(t,tAv,.3));nv.position.set(-.55,4.85,1.8);nv.rotation.z=.03;
   // 3: vinha todo mes e sumiu
   const g=t>tSum+.06;c.root.visible=!g;senta(c,S-.1,.45,0,.6);c.pose({lz:.05,rz:.05});c.arm[0].sh.visible=c.arm[1].sh.visible=false;idle(c,t,{brow:.6,mouth:.35},5);
   if(g){bs[2].root.position.set(S+1.65,0,.1);bs[2].root.rotation.y=-.35;bs[2].pose(t>tNc?{lz:.95,lx:-.4,le:-1.7,rz:.95,rx:-.4,re:-1.7}:{lz:.6,lx:-1.2,le:-.6,rz:.5,rx:-.6,re:-1})}else corta(bs[2],t,S+1.75,-.3,2);idle(bs[2],t,g?{brow:1.1,ang:-.25,mouth:t<tNc?.7:0,hood:0,mw:.7,lx:-.4}:{lx:-.6,ly:-.4},6);
   if(t>tAq)tk.visible=fa.visible=nv.visible=false;
   ms.forEach((m,i)=>{const a=i<3?tTodo-.1+i*.16:tSum+.12;at(m,pop(t,a,.28)*(i<3&&g?.92:1)*(1-sm(t,tNc+.02,tNc+.2)));m.position.set(S-2.35+i*1.5,6.7+Math.sin(t*3+i)*.05,1.2);m.rotation.z=[.05,-.04,.03,-.06][i]});pf.at(t,tSum);
   at(zz,pop(t,tNc+.18,.32));zz.position.set(S-.55,6.3+Math.sin(t*2.6)*.05,1.4);zz.rotation.z=.03;
   return{rng:10,shake:(t>tEsq+.12?Math.exp(-(t-tEsq-.12)*7)*.8:0),cam:[[t2,0,5.2,38.5,0,4.35,0],[tVz-.05,-.6,5.0,37,-.4,4.35,0],[tVz+.5,-S+.1,4.7,26,-S+.1,4.3,0],[tOut-.02,-S+.35,4.7,24.8,-S+.2,4.3,0],[tOut+.42,.1,4.7,26,.15,4.3,0],[tAq,.35,4.7,24.8,.2,4.3,0],[tAq+.42,S-.1,4.7,26,S+.05,4.3,0],[t3,S+.2,4.7,24.4,S+.1,4.3,0]]}}}},
// ================= 3. O CLIENTE MARCA SOZINHO
{t0:t3,bg:'#171336',build(s){rig(s,{pos:[-3.5,13,13],tgt:[0,2.5,0],hi:1.35});floor(s,'#2b264a');city(s,{c:'#201a40'});beam(s,.5,-5,.05,{r:4.4,a:.2,c:'#ffd9c9'});const mo=motes(s);
  const p=phone(s,6.9,{x:1.2,y:3.55,z:-.6,k:.72});p.rotation.y=-.1;const r=human();s.add(r.root);const m=poste();s.add(m.root);const mn=mao(s),pf=puff(s,2.55,1.4,2.4,1),cf=confetti(s,90);const A={h:tM+.02,m:tPc-.08},Z={a:tRec+.22,c:tZap+.18};
  return(t,{e})=>{mo.at(t);const B=t<tRec,k=sm(t,tRec-.1,tRec+.15);
   p.tx.draw((g,W,H)=>{if(k<1){g.save();g.translate(-W*k,0);app(g,W,H,t,A);g.restore()}if(k>0){g.save();g.translate(W*(1-k),0);g.beginPath();g.rect(0,0,W,H);g.clip();conversa(g,W,H,t,Z);g.restore()}});
   r.root.scale.setScalar(.88);r.root.position.set(-1.9,0,.7);r.root.rotation.y=.28;let a,f;if(t<tSis){a={lz:.9,lx:-.5,le:-1.5,rz:.9,rx:-.5,re:-1.5};f={brow:.7}}else if(t<tCm){a={lz:.2,lx:-.4,le:-1,rz:1.2,rx:-.5,re:-.4};f={brow:.6,lx:.6}}else if(B){a={lz:.2,lx:-.4,le:-1.1,rz:.9+.1*Math.sin(t*4),rx:-.6,re:-1.1};f={brow:.5,lx:.6}}else{a={lz:.25,lx:-1.0,le:-.9,lf:true,rz:.9,rx:-.5,re:-.8};f={brow:.7,lx:.3}}talk(r,t,e,a,f);
   at(m.root,pop(t,tSis-.05,.36)*.5);pf.at(t,tSis-.08);m.root.position.set(2.75,0,2.0);m.root.rotation.y=-.35;const h=t>A.m+.15&&t<tRec+.2||t>Z.c;m.up(t,{happy:h,open:h||t<tSis+.7,hop:h,al:1.6,ar:h?2.2:.6});cf.at(t,A.m+.15,1,4.5,1.4,1);
   const ty=y=>p.position.y+3.35-y/1024*6.7,tap=(q,x,y)=>{const k=win(t,q-.32,q+.28,.14);if(k<=0)return 0;const d=win(t,q-.06,q+.12,.05);mn.position.set(p.position.x+x+.1+(1-k)*1.0,ty(y)-.05-(1-k)*1.2,.7-d*.35);mn.rotation.z=.25;at(mn,k*.8);return 1};
   if(!(t<tM+.2?tap(A.h,-.55,526):t<tRec?tap(A.m,.35,770):tap(Z.c,.5,445)))at(mn,0);
   return{rng:9,fl:(1-sm(t,t3,t3+.25))*.7,cam:[[t3,-.1,4.6,26.4,.05,4.1,0],[tCm,.1,4.5,24.6,.1,4.05,0],[tPc,.4,4.4,22.6,.35,3.95,0],[tRec,.2,4.5,24,.15,4.0,0],[tZap,.5,4.5,22.6,.35,4.05,0],[t3b,.5,4.5,22.8,.3,4.05,0]]}}}},
{t0:t3b,bg:'#142428',build(s){rig(s,{pos:[3,13,13],tgt:[0,2.5,0],hi:1.4});salao(s,[-3.7,0,3.7]);const mo=motes(s);cadeira(s,-.6,.3);const c=cliente(1);c.root.scale.setScalar(.92);s.add(c.root);const cp=capa(c);const b=barbeiro(1);b.root.scale.setScalar(.9);s.add(b.root);const tk=placa(s,4.0,1.5,['15:00 · LÉO','chegou ✓'],{fz:[56,44],lh:60,cs:['#17301d','#1a8f49'],bg:'#d6f7c6',edge:'#6fae66'});semSombra(tk);const cf=confetti(s,70),pf=puff(s,-.6,1.9,1.8,1);
  return t=>{mo.at(t);const k=cl((t-t3b)/.32),d=t>t3b+.32;senta(c,lerp(-3.6,-.6,k),.45,0,.62+Math.sin(k*3.14)*2.2);const q=pop(t,t3b+.34,.22);cp.visible=q>.02;cp.scale.setScalar(Math.max(.01,q));c.pose(d?{lz:.05,rz:.05}:{lz:2.4,rz:2.4});c.arm[0].sh.visible=c.arm[1].sh.visible=!d;idle(c,t,{brow:.9,mouth:.65,hood:0},2);
   b.root.position.set(1.6,0,-.2);b.root.rotation.y=-.4;b.pose({lz:2.4+.2*Math.sin(t*14),le:-.3,rz:2.4-.2*Math.sin(t*14),re:-.3});idle(b,t,{brow:.9,mouth:.7,hood:0},3);at(tk,pop(t,t3b+.3,.3));tk.position.set(0,7.15,.2);tk.rotation.z=-.03;pf.at(t,t3b+.3);cf.at(t,t3b+.32,-.4,4.2,1.6,1);
   return{rng:9,shake:d?Math.exp(-(t-t3b-.32)*8)*.6:0,cam:[[t3b,-.4,4.6,27.6,0,4.5,0],[t4,.3,4.6,26.4,0,4.5,0]]}}}},
// ================= 4. O PAINEL
{t0:t4,bg:'#151233',build(s){rig(s,{pos:[-2.5,13,14],tgt:[0,2.5,0],hi:1.3});floor(s,'#26304f');city(s,{c:'#1a1838'});lights(s,10.6,-2.8,12);beam(s,-3.4,-6,.16);beam(s,3.4,-6,-.16);const mo=motes(s);
  const bd=grp(s);{const q=new Vox();q.box(-27,-23,-2,54,46,2,'#1a1826');for(const [x,y,w,h] of[[-28,-24,56,2],[-28,22,56,2],[-28,-24,2,48],[26,-24,2,48]])q.box(x,y,-2,w,h,4,(X,Y)=>['#c9392c','#e9e4da','#2f62c9'][Math.floor((X+Y+120)/4)%3]);bd.add(q.mesh(.125,.03))}
  card(bd,6.3,.68,(g,W,H)=>{g.fillStyle='#c9392c';g.fillRect(0,0,W,H);T(g,'PAINEL DO DONO',20,H/2+3,38,'#fff','left',900);rr(g,W-216,12,198,H-24,12,'#ffc62e');T(g,'SIMULAÇÃO',W-117,H/2+2,29,'#3a2c05','center',900)},{y:2.35,z:.1,glow:.9,d:.12,edge:'#7a1f16'});
  const ks=KPI.map(f=>vivo(bd,3,2,f,{em:.4,d:.12,edge:'#8f887a'}));const pm=placa(s,4.5,1.9,['TERÇA, 14H ÀS 17H','CORTE + BARBA','COM DESCONTO'],{fz:[36,46,38],lh:54,cs:['#fff','#ffd23f','#fff'],bg:'#1f7a48',bd:'#8dffb8',edge:'#0f3d24',d:.3});semSombra(bd,pm);
  const r=human();s.add(r.root);const d=dono();s.add(d.root);const m=poste();s.add(m.root);const cf=confetti(s,90),pf=puff(s,0,2.2,1.6,1.6);
  const F=[...K,tTer+99];
  return(t,{e})=>{mo.at(t);const q=cl((t-t4-.1)/.3);bd.position.set(0,lerp(12,4.95,q*q)+(q>=1?Math.exp(-(t-t4-.4)*8)*Math.sin((t-t4-.4)*26)*.2:0),-1.6);
   const ON=ks.map((_,i)=>{const a=F[i],z=i===3?tPro+.02:F[i+1]-.02;return sm(t,a-.1,a+.16)*(1-sm(t,z-.12,z+.12))});ks.forEach((c,i)=>{const a=F[i],on=ON[i],outro=Math.max(...ON.filter((_,j)=>j!==i)),seen=t>=a-.1,g=pop(t,tPn+.3+i*.1,.3);if(i===3)c.up(seen?t-a+.05:9,sm(t,tAli,tPro+.1),t);else c.up(seen?t-a+.05:0,0,t);
     c.position.set(lerp([-1.62,1.62][i%2],0,on),lerp(i<2?.87:-1.27,-.2,on),.12+on*1.5);c.scale.setScalar(Math.max(.002,g*lerp(.99,1.88,on)));c.visible=g>.01&&outro<.85;c.face.material.color.setScalar(seen||t<K[0]?.66:.4)});
   const pq=cl((t-tPro+.05)/.18);pm.visible=t>tPro-.05;pm.scale.setScalar(lerp(2.2,1.12,pq*pq));pm.position.set(0,4.75,1.7);pm.rotation.z=-.05;cf.at(t,tPro+.1,0,4.6,2.2,1.1);
   r.root.scale.setScalar(.52);r.root.position.set(-2.35,0,2.6);r.root.rotation.y=.25;const U=t>tPro;talk(r,t,e,t>tTer&&t<tAli?{lz:.9,lx:-.4,le:-1.6,rz:.9,rx:-.4,re:-1.6}:U?{lz:2.5,le:-.3,rz:2.5,re:-.3}:{lz:.15,lx:-.4,le:-1,rz:1.7+.25*Math.sin(t*3),rx:-.5,re:-.5},{lx:.5,brow:U?1:.5,hood:.1});
   d.root.scale.setScalar(.52);d.root.position.set(2.35,0,2.6);d.root.rotation.y=-.3;d.pose(t<K[0]?{lz:.9,lx:-.9,le:-1.9,rz:.9,rx:-.9,re:-1.9}:U?{lz:2.5+.2*Math.sin(t*15),le:-.3,rz:2.5,re:-.3}:{lz:.2,lx:-.9,le:-1.8,rz:.15,rx:-.6,re:-1.2});idle(d,t,{hood:0,brow:t<K[0]||U?1.2:.6,mouth:t>tVe-.1&&t<K[0]||U?.8:.15,ly:.8,lx:-.4,hx:-.14},4);
   m.root.scale.setScalar(.4);m.root.position.set(0,0,2.9);m.up(t,{happy:U,open:U,hop:U||t<K[0],al:1.8,ar:1.8});pf.at(t,t4+.38);
   return{rng:11,shake:(q>=1?Math.exp(-(t-t4-.4)*7)*.8:0)+(t>tPro+.1?Math.exp(-(t-tPro-.1)*7)*.7:0),cam:[[t4,-.3,4.6,29,0,4.3,0],[K[0],.1,4.6,27,0,4.3,0],[K[1],.25,4.6,26.4,0,4.3,0],[K[2],-.25,4.6,26.4,0,4.3,0],[K[3],.2,4.6,26,0,4.3,0],[tAli,-.1,4.6,25.2,0,4.3,0],[t5,.2,4.6,26.2,0,4.3,0]]}}}},
// ================= 5. O CLIENTE QUE SUMIU
{t0:t5,bg:'#0f1230',build(s){rig(s,{pos:[-3,13,12],tgt:[-1,2,0],ki:300,hi:1.05});floor(s,'#232a4a');city(s,{c:'#171b3c'});const mo=motes(s);const bm=beam(s,1.5,-.6,0,{r:2.7,h:16,a:.24,c:'#c9ffe0'});
  const m=poste();s.add(m.root);const c=human(CL);c.root.scale.setScalar(.92);s.add(c.root);const J=jubao(c),Br=barba(c,'#6b3a1c',true);const sl=new THREE.SpotLight('#d9ffe8',330,30,.32,.5,1.7);sl.position.set(1.5,14,5);sl.target.position.set(1.5,2,.6);s.add(sl,sl.target);
  const lp=grp(m.b);{const a=new THREE.Mesh(new THREE.TorusGeometry(.8,.13,10,30),lam({color:'#d9a441'}));lp.add(a);lp.add(new THREE.Mesh(new THREE.CircleGeometry(.75,28),new THREE.MeshBasicMaterial({color:'#bfe6ff',transparent:true,opacity:.25})));box(lp,.22,1.2,.22,'#5c3720',0,-1.35,0)}
  const dd=vivo(s,4.3,1.75,(g,W,H,t)=>{const n=Math.round(1+29*sm(t,tAcha+.15,tTri+.25)),z=t>tTri+.1;g.fillStyle='#fffaf0';g.fillRect(0,0,W,H);g.fillStyle='#17151f';g.fillRect(0,0,W,44);T(g,'CAIO · última visita',16,24,27,'#fff','left',900);T(g,'há '+n+(n>1?' dias':' dia'),W/2,112,74,z?'#c9392c':'#17130f','center',900);T(g,'simulação',W-12,H-13,17,'#8c8577','right',700)},{em:.35,d:.2,edge:'#c9b48a',res:170});
  const mg=card(s,4.9,1.95,(g,W,H)=>{g.fillStyle='#d6f7c6';g.fillRect(0,0,W,H);g.fillStyle='#1fae5a';g.fillRect(0,0,W,46);T(g,'Sua Barbearia · automático',18,25,26,'#fff','left',800);T(g,'Fala, Caio! Sumiu, hein?',22,92,37,'#17301d','left',900);T(g,'Bora dar um trato? ✂️',22,145,37,'#17301d','left',900)},{em:.35,d:.22,edge:'#6fae66'});semSombra(dd,mg);
  const pf=puff(s,1.45,4.9,2.0,1.9),p2=puff(s,-1.9,1.6,2.4,1.1),cf=confetti(s,100),hs=[...Array(6)].map((_,i)=>heart(s,.07));const ponto=[...Array(7)].map(()=>box(s,.18,.18,.18,glow('#5dffa0',1.6),0,0,0,false));
  return(t)=>{mo.at(t);const ac=sm(t,tAcha-.1,tAcha+.2),L=t>tSo;sl.intensity=330*ac;bm.material.uniforms.a.value=.26*ac;
   m.root.position.set(-1.95,0,1.5);at(m.root,pop(t,t5,.34)*.98);p2.at(t,t5);m.root.rotation.y=lerp(-.1,.45,ac)+(1-ac)*Math.sin((t-t5)*5)*.5;m.up(t,{open:t<tAcha||L,happy:L,hop:L,al:.4,ar:t<tCh?1.9:2.3});lp.visible=t<tCh+.05;lp.position.set(1.25,2.55,.9);lp.rotation.z=-.2+Math.sin(t*4)*.12;
   const cb=t>tSo+.08;J.visible=Br.visible=!cb;c.root.position.set(1.5,L?Math.abs(Math.sin((t-tSo)*7.5))*.45*(t>tSo+.15?1:0):0,.7);c.root.rotation.y=lerp(-.9,-.15,sm(t,tCh,tCh+.3));const o=sm(t,tCh+.1,tCh+.4);c.pose(cb?{lz:2.45,le:-.3,rz:2.45,re:-.3}:mixp({lz:.12,lx:-.1,le:-.2,rz:.12,rx:-.1,re:-.2},{lz:.2,lx:-1.05,le:-1.3,rz:.5,rx:-.5,re:-1.3},o));
   idle(c,t,cb?{brow:1,mouth:.75,hood:0}:o>.4?{brow:.9,mouth:.35,hood:0,ly:-.5}:{brow:-.4,ang:-.25,hood:.5,mw:.7,hx:.12},4);if(ac<.05)c.root.visible=true;
   dd.up(t);at(dd,pop(t,tAcha,.32)*(1-sm(t,tCh-.05,tCh+.12)));dd.position.set(.5,7.35+Math.sin(t*2.6)*.05,1.2);dd.rotation.z=-.03;at(mg,pop(t,tCh+.08,.32));mg.position.set(-.1,7.35+Math.sin(t*2.6)*.05,1.4);mg.rotation.z=.03;
   ponto.forEach((q,i)=>{const u=((t-tCh)*1.6+i/7)%1;q.visible=t>tCh&&t<tSo;q.position.set(lerp(-1.2,1.1,u),3.2+Math.sin(u*3.14)*1.3,2.2);q.scale.setScalar(.2*Math.sin(u*3.14)+.01)});
   pf.at(t,tSo-.02);cf.at(t,tSo+.08,1.4,4.6,1.8,1.1);hs.forEach((h,i)=>{const u=t-tSo-.15-i*.09;h.visible=u>0&&u<1.2;h.position.set(1.5+(rnd(i)-.5)*3,4+u*2.4,2);h.scale.setScalar(Math.max(.01,pop(u,0,.2)*(1-sm(u,.8,1.2))));h.rotation.y=u*4});
   return{rng:10,cam:[[t5,-1.2,4.4,25,-.9,3.9,0],[tAcha,-.4,4.8,28.5,0,4.55,0],[tCh,.4,4.8,27.6,.05,4.55,0],[tSo,.3,4.8,27,.05,4.5,0],[t6,.6,4.8,27.4,.1,4.5,0]]}}}},
// ================= 6. BARBEARIA CHEIA
{t0:t6,bg:'#142428',build(s){const S=3.7;rig(s,{pos:[1,15,15],tgt:[0,1.5,0],ki:560,hi:1.4}).angle=.85;salao(s,[-S,0,S]);lights(s,9.4,-3.4,14);const mo=motes(s);[-S,0,S].forEach(x=>cadeira(s,x-.5,.3));
  const bs=[0,1,2].map(i=>{const b=barbeiro(i);b.root.scale.setScalar(.84);s.add(b.root);b.ts=tesoura(b.arm[0].el);return b}),cs=[human(CL),cliente(0),cliente(1)];cs.forEach(c=>{c.root.scale.setScalar(.86);s.add(c.root);capa(c);c.arm[0].sh.visible=c.arm[1].sh.visible=false});
  const r=human();s.add(r.root);const tv=vivo(s,6.2,2.5,(g,W,H,u)=>{g.fillStyle='#12241a';g.fillRect(0,0,W,H);g.strokeStyle='#5dffa0';g.lineWidth=6;g.strokeRect(9,9,W-18,H-18);T(g,'CADEIRAS OCUPADAS',28,44,36,'#8dffb8','left',900);T(g,'3 de 3',W-28,44,40,'#ffd23f','right',900);for(let i=0;i<9;i++){const h=(30+i*13+rnd(i)*14)*out(u,.1+i*.05,.35);rr(g,34+i*61,H-26-h,46,h,6,i===8?'#ffb81c':'#2fbf71')}},{glow:1.05,d:.3,edge:'#0f1a16',res:170});semSombra(tv);const cf=confetti(s,110);
  return(t,{e})=>{mo.at(t);bs.forEach((b,i)=>{const x=(i-1)*S-.5;corta(b,t,x+1.7,-.5,i*2);b.ts.at(t+i*.3);idle(b,t,{lx:-.6,mouth:.25,brow:.4},i);senta(cs[i],x,.45,0,.58);cs[i].pose({});idle(cs[i],t,{brow:.7,mouth:.4+.3*Math.sin(t*7+i*2)},i+4)});
   const n=t>tNum-.05,q=cl((t-tNum+.12)/.22);r.root.visible=t>tNum-.3;r.root.scale.setScalar(.86);r.root.position.set(0,lerp(-6,0,out(t,tNum-.3,.4)),6.6);talk(r,t,e,n?{lz:.3,lx:-.4,le:-1.2,rz:2.5,rx:-.4,re:-.2,rf:true}:{lz:1.2,lx:-.4,le:-.8,rz:1.2,rx:-.4,re:-.8},{brow:.7,hood:.1,ly:n?1:0,hy:t<tNum-.15&&t>Q('não é sorte')-.05?Math.sin(t*15)*.2:0});
   tv.visible=t>tNum-.12;tv.up(t-tNum);tv.position.set(0,lerp(13,7.3,q*q),4.4);tv.rotation.z=q>=1?Math.exp(-(t-tNum-.1)*6)*Math.sin((t-tNum)*28)*.05:0;cf.at(t,tNum+.15,0,6,6,1.2);
   return{rng:14,shake:q>=1?Math.exp(-(t-tNum-.1)*7)*.7:0,cam:[[t6,-.8,5.2,33.5,0,4.3,0],[tNum-.4,.3,5.2,31,0,4.4,0],[tNum,.3,5.2,34.5,0,4.6,3],[t7,.2,5.1,32.4,0,4.6,3]]}}}},
// ================= 7. CTA
{t0:t7,bg:'#17153a',build(s){rig(s,{pos:[2.5,13,14],tgt:[0,3,0]});floor(s,'#2a2b49');city(s);lights(s,9.6,-3,12);beam(s,0,-4.5,0,{r:4,a:.22});const mo=motes(s);const r=human();s.add(r.root);const m=poste();s.add(m.root);const b=barbeiro(0);b.root.scale.setScalar(.8);s.add(b.root);
  const tx=tex(1240,330),cx=grp(s),f=new THREE.Mesh(new THREE.PlaneGeometry(4.9,1.3),new THREE.MeshBasicMaterial({map:tx,color:new THREE.Color(.68,.68,.68)}));f.position.z=.12;cx.add(f);box(cx,4.9,1.3,.22,'#c9b48a');const cf=confetti(s,120),hs=[...Array(7)].map((_,i)=>heart(s,.05+.025*rnd(i))),pf=puff(s,1.9,3.9,3.2,.8);const te=tB+.72,W0='BARBEARIA';
  return(t,{e})=>{mo.at(t);const n=t<tB?0:Math.min(9,1+Math.floor((t-tB)/.06)),sent=t>te;
   tx.draw((g,W,H)=>{g.fillStyle='#fffaf0';g.fillRect(0,0,W,H);g.fillStyle=igGrad(g,W,H);g.beginPath();g.arc(106,165,76,0,7);g.fill();g.fillStyle='#d9981a';g.beginPath();g.arc(106,165,63,0,7);g.fill();T(g,'🙂',106,171,74,'#fff','center');if(!sent)T(g,W0.slice(0,n)+(Math.floor(t*4)%2?'|':''),206,170,118,'#17130f','left',900);else{T(g,'você',208,80,42,'#8c8577','left',700);T(g,W0,206,192,118,'#17130f','left',900)}
     rr(g,1010,108,196,114,57,sent?'#1fae5a':'#3d7bff');T(g,sent?'✓':'Enviar',1108,167,sent?74:46,'#fff','center',900)});
   at(cx,pop(t,t7+.02,.34));cx.position.set(.05,2.62+Math.sin(t*2.4)*.04+(sent?win(t,te,te+.3,.12)*.18:0),3);cx.rotation.set(-.05,Math.sin(t*1.6)*.05,-.02);
   r.root.position.set(-.5,0,.6);const pt=t<te+.25||(t>tSua-.9&&t<tSua+.35),wv=sm(t,tSua+.45,tSua+.75);let a=pt?{lz:.35,lx:-1.0+.18*Math.sin(t*9),le:-.55,rz:.35,rx:-1.0+.18*Math.sin(t*9),re:-.55,lf:true,rf:true}:{lz:.8,lx:-.5,le:-1.5,rz:.8,rx:-.5,re:-1.5};if(wv>0)a=mixp(a,{rz:.2,rx:-.5,re:-1.2,lz:2.65+.25*Math.sin(t*11),lx:-.15,le:-.25},wv);talk(r,t,e,a,{brow:.6,hood:.1,ly:pt&&t<te?-.6:0,smirk:wv*.09});
   b.root.position.set(lerp(6,1.95,out(t,te+.2,.5)),.35,-1.6);b.root.rotation.y=-.25;b.pose({lz:.15,rz:2.6+.3*Math.sin(t*11),re:-.3});idle(b,t,{brow:.8,mouth:.55},3);
   m.root.visible=t>te;m.root.scale.setScalar(.42);m.root.position.set(-1.95,3.24+(1-pop(t,te,.4))*2.5,3);const z=t<te+1||t>tSua+.3;m.up(t,{happy:z,open:z,hop:t<te+1,al:z?2.2+.3*Math.sin(t*12):1.4,ar:.6});m.root.rotation.y=.3;pf.position.x=-1.95;pf.at(t,te-.03);cf.at(t,te,.2,4.6,-.9,1.35);
   hs.forEach((h,i)=>{const u=t-te-.05-i*.26;h.visible=u>0&&u<1.7;h.position.set(-2.7+(rnd(i)-.5)*.9,4.6+u*2,1.6);h.scale.setScalar(Math.max(.01,pop(u,0,.25)*(1-sm(u,1.2,1.7))));h.rotation.y=Math.sin(u*5+i)*.6});
   return{rng:9,cam:[[t7,.3,4.5,21.6,.05,3.75,1],[te+1,0,4.5,20.6,.1,3.75,1],[fim,-.2,4.5,19.9,.1,3.78,1]]}}}}
];
export const sons=[['whoosh',.05,.35],['pop',tDono,1],['whoosh',tPerd-.05,.5],['poof',tPerd+.05,.9],...[0,1,2,3,4,5].map(i=>['pop',tPerd+.25+i*.19,.45]),['pop',tNem,.8],
 ['whoosh',t2-.1,.5],['pop',t2+.14,1.1],['whoosh',tVz+.05,.45],['pop',tVaz-.1,1.2],['pop',tNv,1],['whoosh',tOut-.02,.45],['pop',tOut+.22,1.1],['slam',tEsq+.02,.8],['pop',tAv,1],['whoosh',tAq,.45],['pop',tTodo-.08,1.1],['pop',tTodo+.08,1.1],['pop',tTodo+.24,1.1],['poof',tSum,1.4],['buzz',tSum+.14,.3],['pop',tNc+.2,1],
 ['whoosh',t3-.1,.65],['poof',tSis-.08,.8],['pop',tM+.02,1.3],['pop',tPc-.08,1.3],['win',tPc+.06,.6],['whoosh',tRec-.08,.4],['pop',tRec+.24,1.2],['pop',tZap+.18,1.3],['pop',tZap+.4,.9],
 ['whoosh',t3b,.5],['poof',t3b+.3,1],['win',t3b+.34,.45],['whoosh',t4+.05,.5],['slam',t4+.38,.9],...[0,1,2,3].map(i=>['pop',tPn+.32+i*.1,.8]),...K.map(k=>['whoosh',k-.1,.32]),...K.map(k=>['pop',k+.05,1.1]),['buzz',tTer+.05,.2],['pop',tAli,.9],['slam',tPro+.06,.9],['win',tPro+.12,.6],
 ['whoosh',t5-.1,.5],['poof',t5,.8],['pop',tAcha,1.2],['pop',tTri+.1,1],['pop',tCh+.1,1.3],['whoosh',tCh+.2,.35],['poof',tSo-.02,1.3],['win',tSo+.08,.6],
 ['whoosh',t6-.08,.5],['slam',tNum+.06,1],['win',tNum+.18,.4],['pop',t7+.04,1],...[...Array(9)].map((_,i)=>['pop',tB+i*.06,.5]),['win',tB+.72,.55]];
