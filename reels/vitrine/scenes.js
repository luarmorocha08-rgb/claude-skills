import {THREE,cl,lerp,sm,out,pop,win,rnd,noise,lam,glow,grp,box,human,mixp,tex,card,rr,T,igGrad,heart,puff,confetti,beam,city,lights,motes,floor,rig} from './lib.js';
import {CL,talk,idle,at,phoneProp,phone,shop} from './pecas.js';
import {quando as Q,ate,fim} from './tempo.js';
import {COR,sofa,casa,mesa,geladeira,luminaria,quadro,polaroid,nuvem,trena,moldura,holo,anel,cubinho,pagina} from './pecas-vitrine.js';

const tVen=Q('custando venda'),t2=Q('o cliente não compra'),tIma=Q('imaginar'),t3=Q('pensa na cena'),tDez=Q('dez da noite'),tOlho=Q('de olho'),tBon=Q('a foto é bonita'),tDuv=Q('mas aí'),tCabe=Q('será que cabe'),tCor=Q('será que a cor'),
 t4=Q('ele pega a trena'),tMed=Q('mede o ar'),tDes=Q('desiste'),t5=Q('fecha a página'),tCom=Q('e compra de'),t6=Q('agora olha'),tMes=Q('o mesmo sofá'),t3d=Q('em três'),t7=Q('ele aponta'),tSof=Q('e o sofá aparece'),tReal=Q('no tamanho real'),
 tGi=Q('ele gira'),tTr=Q('troca a cor'),t8=Q('anda em volta'),t9=Q('cabe',2),tC2=Q('cabe',3),tCo=Q('combina',2),tCo2=Q('combina',3),tSem=Q('sem baixar'),tApp=Q('aplicativo'),
 t10=Q('e repara'),tI=['mesa','geladeira','luminária','quadro'].map(x=>Q(x)),tSe=Q('se o cliente'),tDa=Q('dá pra mostrar'),t11=Q('foto mostra'),t12=Q('três dê mostra'),tDele=Q('na casa dele'),t13=Q('e quem mostra'),tVa=Q('vende antes'),tSo=Q('de quem só'),t14=Q('comenta vitrine'),tLoj=Q('da sua loja',2);
export const titles=[[0,'ESSA FOTO CUSTA VENDA'],[t2,'ELE NÃO CONSEGUE IMAGINAR'],[t3,'22H, NO SOFÁ VELHO'],[tBon,'A FOTO É BONITA'],[tDuv,'MAS VEM A DÚVIDA'],[t4,'ELE MEDE O AR'],[t5,'FECHOU A PÁGINA'],[tCom+.1,'COMPROU DO OUTRO'],[t6,'AGORA OLHA ISSO'],[t3d,'O MESMO SOFÁ EM 3D'],[t7,'APONTA O CELULAR'],[tSof,'NO TAMANHO REAL'],[tGi,'GIRA E TROCA A COR'],[t8,'ANDA EM VOLTA'],[t9,'CABE NA SALA'],[tCo,'COMBINA!'],[tSem,'SEM BAIXAR APLICATIVO'],[t10,'NÃO É SÓ SOFÁ'],[tSe,'PRECISA IMAGINAR? MOSTRE'],[t11,'FOTO MOSTRA O PRODUTO'],[t12,'3D MOSTRA NA CASA DELE'],[t13,'QUEM MOSTRA VENDE ANTES'],[t14,'COMENTA “VITRINE”']];
const placa=(p,w,txts,o={})=>card(p,w,o.h||1.25,(g,W,H)=>{g.fillStyle=o.bg||'#fffaf0';g.fillRect(0,0,W,H);txts.forEach((s,i)=>T(g,s,W/2,H/2+4+(i-(txts.length-1)/2)*(o.lh||46),o.fs||44,o.c||'#17130f','center',900))},{em:.3,d:.2,edge:o.edge||'#c9b48a',glow:o.glow});
const verde={bg:'#d9f5df',c:'#12351f',edge:'#1a8f49'},verm={bg:'#e8352a',c:'#fff',edge:'#8e1a12'};
const semSombra=(...o)=>o.forEach(x=>x.traverse(m=>{m.castShadow=false}));
const senta=(h,k)=>{h.leg[0].rotation.x=h.leg[1].rotation.x=-1.42*k;h.leg[0].rotation.z=-.08*k;h.leg[1].rotation.z=.08*k};
const APAGADA={w:'#4b4a68',wd:'#403f5c',tr:'#33324c',a1:'#6b6a86',a2:'#565573',name:'SUA LOJA',sb:'#3a3954',sc:'#c9c7e4',on:false,fs:66},ACESA={w:'#a8543a',wd:'#94462f',tr:'#5e2a22',a1:'#ffb347',a2:'#f6ead6',name:'CONCORRENTE',sb:'#fff1d0',sc:'#8c2f1c',on:true,fs:58};

export const scenes=[
// ================= 1. GANCHO
{t0:0,build(s){rig(s,{pos:[2,13,13],tgt:[0,2.5,0]});floor(s,'#2a2b49');city(s);beam(s,1.7,-3.2,-.1);const mo=motes(s);shop(s,-3.2,-4.2,APAGADA);
  const r=human();s.add(r.root);const ft=polaroid(s),mv=placa(s,3.1,['− 1 VENDA'],{h:.95,fs:52,...verm}),pf=puff(s,1.6,3.5,2.2,1.1);
  const c=human(CL);c.root.scale.setScalar(.88);s.add(c.root);const ph=phoneProp(c.arm[1].el,1.3);ph.position.set(0,-1.05,.36);ph.rotation.x=-1.2;const nu=nuvem(s,.85);const qs=[0,1,2].map(i=>placa(s,.75,['?'],{h:.85,fs:72,bg:'#ffd84a',edge:'#b98a12'}));
  return(t,{e})=>{mo.at(t);const A=t<t2;r.root.position.set(A?-1.65:-2.15,0,A?1.5:.2);r.root.rotation.y=A?.22:.5;r.root.scale.setScalar(A?1:.86);
   const g=sm(t,.3,.6);talk(r,t,e,A?mixp({lz:.2,lx:-.4,le:-1},{lz:.2,lx:-.5,le:-1.2,rz:1.2+.08*Math.sin(t*6),rx:-.5,re:-.35,rf:true},g):{lz:.15,lx:-.3,le:-.9,rz:.9,rx:-.5,re:-.5},{brow:A?.3:.1,ang:.14,lx:.6,hood:.18});
   const hit=t-(tVen+.42);at(ft,A?(t<.05?.95:.95+.05*pop(t,0,.3)):0);ft.position.set(1.65,4.85+Math.sin(t*2.4)*.06,.4);ft.rotation.set(0,-.18+Math.sin(t*1.7)*.05,.05+(hit>0?Math.exp(-hit*6)*Math.sin(hit*40)*.12:0));
   const d=cl((t-tVen-.28)/.16);at(mv,A&&t>tVen+.25?lerp(2.4,1,d*d):0);mv.position.set(1.65,3.35,1.1);mv.rotation.z=-.13;pf.at(t,tVen+.42);
   c.root.visible=!A;c.root.position.set(1.15,0,1.7);c.root.rotation.y=-.12;c.pose({rz:.15,rx:-1.0,re:-1.1,lz:.2,lx:-1.2,le:-1.9});idle(c,t,{brow:.7,ang:-.22,hood:.05,lx:-.4,ly:t<tIma?-1:1,hz:.12*Math.sin(t*2),mw:.7},2);
   at(nu,A?0:pop(t,t2+.35,.4));nu.position.set(.95,6.55+Math.sin(t*2.6)*.06,.9);nu.q.scale.setScalar(1+.12*Math.sin(t*9)*(t>tIma?1:.3));
   qs.forEach((q,i)=>{at(q,A?0:pop(t,tIma-.25+i*.14,.3)*.9);q.position.set([-1.0,2.95,2.9][i],[5.3,5.75,4.3][i]+Math.sin(t*4+i)*.08,1.4);q.rotation.z=[.2,-.2,.12][i]});
   return{shake:hit>0&&A?Math.exp(-hit*7)*.9:0,rng:9,cam:[[0,-.1,4.4,24.4,.1,4.0,0],[t2-.04,.35,4.4,22.6,.3,4.05,0],[t2,.7,4.5,22.4,.5,4.2,0,1],[t3,.5,4.5,20.8,.65,4.35,0]]}}}},
// ================= 2. SOFA VELHO, 22H
{t0:t3,bg:'#1b1838',build(s){rig(s,{pos:[-3,13,13],tgt:[0,2,0],ki:330,hi:.95});const cs=casa(s);const mo=motes(s);const v=sofa(s,'velho',.13);v.position.set(-.2,0,-.8);
  const c=human(CL);c.root.scale.setScalar(.84);s.add(c.root);const ph=phoneProp(c.arm[1].el,1.4);ph.position.set(0,-1.05,.36);ph.rotation.x=-1.2;
  const ck=card(s,2.4,1.1,(g,w,h)=>{g.fillStyle='#17151f';g.fillRect(0,0,w,h);T(g,'22:00',w/2,h/2+4,76,'#ffb648','center',900)},{glow:1.35,d:.35,edge:'#3a3450'});
  const ft=polaroid(s,3.1,3.3);const hs=[0,1,2,3,4].map(i=>heart(s,.07+.035*rnd(i)));
  const mk=(a)=>card(s,3.7,.95,(g,w,h)=>{g.fillStyle='#fff6e2';g.fillRect(0,0,w,h);g.fillStyle='#cf4425';g.fillRect(0,0,66,h);T(g,'?',33,h/2+4,64,'#fff4e2','center',900);T(g,a,82,h/2+3,31,'#17130f','left',900)},{em:.3,d:.16,edge:'#c9b48a'});const q=[mk('CABE NA SALA?'),mk('A COR COMBINA?')];semSombra(...q);
  const am=['verde','laranja','azul'].map(k=>{const b=box(s,.62,.62,.12,COR[k][1]);return b});
  const mola=box(s,.16,.5,.16,'#c9ced8');
  return(t,{e})=>{mo.at(t);const D=sm(t,tDuv,tDuv+.3);const bob=t>tDez&&t<tOlho?Math.abs(Math.sin((t-tDez)*7))*.05:0;c.root.position.set(-.95,.44-bob,-.55);senta(c,1);v.scale.y=1-bob*.8;c.root.rotation.y=.12;
   c.pose({rz:.25,rx:-1.1,re:-.95,lz:D>.5?.3:.2,lx:D>.5?-1.5:-.4,le:D>.5?-1.9:-.9});idle(c,t,{brow:t>tOlho?.9:.1,ang:-.2*D,hood:t<tOlho?.45:.05,lx:.7*sm(t,tOlho,tOlho+.3),ly:t<tOlho?-1:.4,mouth:win(t,tOlho,tDuv,.2)*.6,hz:.1*D*Math.sin(t*3),mw:1-.3*D},2);c.head.rotation.y+=.3*sm(t,tOlho,tOlho+.3);
   mola.position.set(1.2,1.55+.12*Math.sin(t*20)*win(t,tDez,tOlho,.2),-.2);
   at(ck,pop(t,tDez-.12,.34)*(1-sm(t,tBon,tBon+.25)));ck.position.set(-1.7,6.7+Math.sin(t*2.4)*.05,.4);ck.rotation.set(0,.15,-.05);
   const fk=pop(t,tOlho+.02,.4);at(ft,fk*(1+.06*win(t,tBon,tBon+.6,.2)-.26*D));ft.position.set(lerp(1.75,1.85,D),lerp(5.0,3.45,D)+Math.sin(t*2.2)*.05,1.2);ft.rotation.set(0,-.16,.04+Math.sin(t*2)*.02);
   hs.forEach((h,i)=>{const u=t-tBon-.05-i*.12;h.visible=u>0&&u<1.2;h.position.set(1.7+(rnd(i)-.5)*3.2,4.8+u*2.2,2);h.scale.setScalar(Math.max(.01,pop(u,0,.2)*(1-sm(u,.8,1.2))));h.rotation.y=Math.sin(u*6+i)*.6});
   [tCabe,tCor].forEach((a,i)=>{at(q[i],pop(t,a-.02,.32));q[i].position.set([-.45,.1][i],[6.3,5.3][i]+Math.sin(t*2.6+i*2)*.05,[1.4,2.0][i]);q[i].rotation.z=[-.03,.03][i]});
   am.forEach((b,i)=>{const k=pop(t,tCor+.3+i*.12,.3);b.visible=k>.01;b.scale.set(.62*k+.001,.62*k+.001,.12);b.position.set(1.1+i*.8,2.05+Math.sin(t*4+i)*.06,2.2);b.rotation.z=.1*Math.sin(t*3+i)});
   return{rng:10,cam:[[t3,-1.2,5.6,27,-.2,3.7,0],[tOlho,-.4,5.2,23.4,0,3.9,0],[tDuv,.3,5.1,22.4,.15,3.95,0],[t4,.1,5.1,21.6,.15,4.0,0]]}}}},
// ================= 3. MEDE O AR
{t0:t4,bg:'#1b1838',build(s){rig(s,{pos:[-3,13,13],tgt:[0,2.5,0]});casa(s,{jx:-3.4});const mo=motes(s);const c=human(CL);c.root.scale.setScalar(.9);s.add(c.root);const tr=trena(s);tr.scale.setScalar(1.15);
  const lb=placa(s,2.5,['??? cm'],{h:.95,fs:56});const gh=holo(s,4.4,2.3,1.8,'#ffffff');const dx=placa(s,3.6,['deixa pra lá...'],{h:1.0,fs:46});const sz=[0,1].map(i=>placa(s,.75,['?'],{h:.85,fs:72,bg:'#ffd84a',edge:'#b98a12'}));
  return(t,{e})=>{mo.at(t);const b=sm(t,tDes,tDes+.25);c.root.position.set(-1.5,0,1.4);c.root.rotation.y=lerp(.35,.05,b);const L=3.6*out(t,tMed-.05,.45)*(1-cl((t-tDes+.12)/.13));
   c.pose(b>.4?{lz:.08,rz:.08,le:-.1,re:-.1}:{lz:.2,lx:-.5,le:-1.2,rz:.75,rx:-1.0,re:-.35});idle(c,t,b>.4?{brow:-.2,ang:-.32,hood:.4,ly:-1,hx:.28*b,mw:.7}:{brow:.6,ang:t>tMed?.2:0,lx:.8,mouth:.25},3);c.torso.rotation.x=.12*b;
   const w=L>.1?Math.sin(t*22)*.03:0;const fall=cl((t-tDes-.05)/.35);tr.position.set(-.05+fall*.5,lerp(3.05,.55,fall*fall)+w,2.6);tr.rotation.z=w+fall*-.5;tr.visible=t>t4+.12;tr.len(L);
   gh.visible=t>t4+.35&&t<tDes&&Math.sin(t*26)>-.55;gh.position.set(1.2,.05,.6);gh.sc.visible=false;
   at(lb,pop(t,tMed+.15,.3)*(1-sm(t,tDes-.05,tDes+.1)));lb.position.set(1.6,4.25+Math.sin(t*5)*.05,2.4);lb.rotation.z=.04*Math.sin(t*9);
   sz.forEach((q,i)=>{at(q,pop(t,tMed+.3+i*.12,.25)*(1-sm(t,tDes,tDes+.1)));q.position.set([-2.8,2.9][i],[5.6,5.7][i]+Math.sin(t*4+i)*.08,1);q.rotation.z=[.2,-.2][i]});
   at(dx,pop(t,tDes+.12,.32));dx.position.set(.95,5.9+Math.sin(t*3)*.04,1.7);dx.rotation.z=.03;
   return{rng:10,shake:t>tDes?Math.exp(-(t-tDes)*9)*.4:0,cam:[[t4,.2,5.0,24.2,.1,3.9,0],[tDes,.2,4.7,22,.15,3.8,0],[t5,-.1,4.6,20.8,0,3.9,0]]}}}},
// ================= 4. FECHOU / COMPROU DO OUTRO
{t0:t5,bg:'#14173a',build(s){rig(s,{pos:[2,13,13],tgt:[2,1.5,0]}).angle=.8;floor(s,'#262e4e');city(s,{c:'#1a1f42'});const mo=motes(s);const sg=new THREE.SpotLight('#ffe6cf',330,40,.5,.6,1.7);sg.position.set(15,12,12);sg.target.position.set(14,2,-1);s.add(sg,sg.target);
  const p=phone(s,6.9,{x:0,y:3.75,z:0,k:.72});p.tx.draw((g,W,H)=>pagina(g,W,H,0));const xg=placa(s,1.15,['✕'],{h:1.15,fs:92,...verm}),pf=puff(s,0,3.7,1.2,2.2);
  shop(s,7.6,-4,APAGADA);shop(s,14.2,-3.8,ACESA);const c=human(CL);c.root.scale.setScalar(.88);s.add(c.root);const sf=sofa(s,'laranja',.1);const ck=placa(s,3.4,['COMPROU ✓'],{h:1.1,fs:54,bg:'#12351f',c:'#8dffb8',edge:'#0f2618',glow:1.1});const cf=confetti(s,70);
  return(t,{e})=>{mo.at(t);const x=t5+.3,k=cl((t-x)/.22);at(p,(1+.05*win(t,x-.12,x+.05,.05))*(1-k*k));p.rotation.set(0,-.1+k*.8,k*.5);
   at(xg,pop(t,t5+.06,.2)*(1-k)*(1+.35*win(t,x-.1,x+.06,.05)));xg.position.set(1.35,6.65,.9);pf.at(t,x+.1);
   c.root.position.set(13.1,Math.abs(Math.sin((t-tCom)*7))*.35*(t>tCom+.5?1:0),1.7);c.root.rotation.y=.1;c.pose(t>tCom+.45?{lz:2.5,le:-.3,rz:2.5,re:-.3}:{lz:.3,rz:.3,le:-1,re:-1});idle(c,t,{brow:.9,mouth:.7,hood:.03},4);
   at(sf,pop(t,tCom+.15,.4));sf.position.set(15.8,0,1.0);sf.rotation.y=-.35;at(ck,pop(t,tCom+.5,.34));ck.position.set(14.6,2.0+Math.sin(t*3)*.05,3);ck.rotation.z=-.05;cf.at(t,tCom+.5,14,4.6,1,1.1);
   return{rng:10,shake:t>x?Math.exp(-(t-x)*8)*.5:0,cam:[[t5,.1,4.3,22.6,0,4.15,0],[tCom+.02,-.1,4.3,21.4,0,4.15,0],[tCom+.06,13.6,4.6,26,14.1,4.0,0,1],[t6,14.2,4.5,23.4,14.2,4.0,0]]}}}},
// ================= 5. AGORA OLHA ISSO: a foto vira 3D
{t0:t6,bg:'#171336',build(s){rig(s,{pos:[-3,13,13],tgt:[0,2.5,0],hi:1.35});floor(s,'#2b264a');city(s,{c:'#201a40'});beam(s,1.4,-4,.04,{r:4.2,a:.22,c:'#d9c9ff'});const mo=motes(s);const r=human();s.add(r.root);const ft=polaroid(s,3.5,3.7,true),so=sofa(s,'verde',.1),an=anel(s,2.0),m=cubinho(),pf=puff(s,1.45,4.6,1.2,1.7),cf=confetti(s,60),p2=puff(s,2.7,1.2,2.8,.8);s.add(m.root);const tg=placa(s,1.5,['3D'],{h:1.05,fs:80,bg:'#6f4be8',c:'#fff',edge:'#43289c',glow:.95});
  return(t,{e})=>{mo.at(t);r.root.position.set(-1.7,0,1.4);r.root.rotation.y=.22;const w=t<tMes;talk(r,t,e,w?{lz:1.1,lx:-.4,le:-1.4,rz:1.1,rx:-.4,re:-1.3}:{lz:.2,lx:-.4,le:-1,rz:1.25,rx:-.6,re:-.45},{brow:w?1:.5,hood:.06,lx:w?0:.6});
   const x=t3d+.02;at(ft,t<x+.1?pop(t,tMes-.25,.35):0);ft.position.set(1.55,4.8+Math.sin(t*2.4)*.05,.5);ft.rotation.set(0,-.12+(t>x-.25?Math.sin(t*70)*.05:0),.04);pf.at(t,x);
   at(so,pop(t,x+.06,.45));so.position.set(1.5,3.95+Math.sin(t*2.6)*.08,.8);so.rotation.set(.18,(t-x)*2.6,0);at(an,pop(t,x+.1,.4));an.position.set(1.5,3.6,.8);cf.at(t,x+.05,1.5,4.6,1,1.1);
   at(tg,pop(t,x+.3,.3));tg.position.set(2.5,6.3+Math.sin(t*3)*.05,1.3);tg.rotation.z=-.08;at(m.root,pop(t,tMes+.1,.36)*.62);p2.at(t,tMes+.05);m.root.position.set(2.5,0,2.8);m.root.rotation.y=-.3;m.up(t,{happy:t>x,open:t>x,hop:t>x,al:1.2,ar:.5});
   return{rng:9,fl:(1-sm(t,t6,t6+.25))*.7,cam:[[t6,-1.5,4.7,17.5,-1.3,4.55,0],[tMes-.05,-1.0,4.6,18.5,-.9,4.45,0],[tMes+.35,.2,4.5,23.6,.1,4.1,0],[t7,.5,4.4,21.8,.35,4.1,0]]}}}},
// ================= 6. NA SALA: aponta, aparece, gira, troca, anda em volta, cabe, combina
{t0:t7,bg:'#2a2550',build(s){rig(s,{pos:[-3,14,14],tgt:[0,1.5,0],hi:1.5,ki:470}).angle=.75;casa(s,{w:'#5d5796',r:'#d9b98a',r2:'#e6cba0',jx:-3.0,lx:4.4});const mo=motes(s,30);
  const S={};for(const k of['verde','laranja','azul','rosa'])S[k]=sofa(s,k,.125);const ho=holo(s,5.2,2.6,2.3),an=anel(s,2.9),mf=moldura(s,5.0,6.7);
  const sw=grp(mf,0,-2.65,.12);const bt=['verde','laranja','azul','rosa'].map((k,i)=>{const b=card(sw,.8,.8,(g,W,H)=>{g.fillStyle='#fff';g.fillRect(0,0,W,H);g.fillStyle=COR[k][1];g.fillRect(9,9,W-18,H-18)},{x:-1.5+i,em:.5,d:.1});return b});
  const c=human(CL);c.root.scale.setScalar(.84);s.add(c.root);const ph=phoneProp(c.arm[1].el,1.4);ph.position.set(0,-1.05,.36);ph.rotation.x=-1.2;const r=human();r.root.scale.setScalar(.84);s.add(r.root);
  const rg=grp(s);box(rg,5.2,.07,.07,glow('#5dffa0',1.4),0,0,0,false);for(const x of[-2.6,2.6])box(rg,.07,.5,.07,glow('#5dffa0',1.4),x,0,0,false);const md=placa(s,2.5,['2,10 m ✓'],{h:.85,fs:46,...verde}),ca=placa(s,2.9,['CABE ✓'],{h:1.1,fs:66,...verde}),co=placa(s,3.7,['COMBINA ✓'],{h:1.1,fs:60,...verde}),sim=placa(s,2.6,['SIMULAÇÃO'],{h:.55,fs:34,bg:'#ffc62e',c:'#3a2c05',edge:'#b98a12'});
  const ap=card(s,3.9,2.0,(g,W,H)=>{g.fillStyle='#fffaf0';g.fillRect(0,0,W,H);rr(g,24,28,144,144,34,'#3d7bff');T(g,'↓',96,104,100,'#fff','center',900);T(g,'Instalar',190,66,46,'#17130f','left',900);T(g,'aplicativo',190,116,40,'#5a5560','left',800);rr(g,190,150,176,20,10,'#cfc8bb')},{em:.3,d:.2,edge:'#c9b48a'});const xx=grp(ap,0,0,.25);for(const a of[-1,1])box(xx,.42,3.9,.2,'#e8352a').rotation.z=a*1.05;
  semSombra(ap,ca,co,md);const p1=puff(s,0,1.4,1.4,1.5),p2=puff(s,0,1.4,1.4,1.5),p3=puff(s,0,1.4,1.4,1.5),cf=confetti(s,120),hs=[0,1,2,3,4,5].map(i=>heart(s,.07+.03*rnd(i)));
  const cor=t=>t<tTr+.1?'verde':t<tTr+.42?'laranja':t<t8-.02?'azul':'rosa';
  return(t,{e})=>{mo.at(t);const a0=tSof+.12;const gi=sm(t,tGi-.05,tTr+.05)*6.283;const at0=pop(t,a0+.22,.42);for(const k in S){S[k].visible=k===cor(t)&&at0>.01;S[k].position.set(.3,.06,.2);S[k].rotation.y=gi;S[k].scale.set(1,Math.max(.01,at0),1)}
   for(const [i,q] of [tTr+.1,tTr+.42,t8-.02].entries()){const u=t-q;if(u>=0&&u<.35)for(const k in S)S[k].scale.multiplyScalar(1+.1*Math.sin(u/.35*3.14));}
   ho.position.set(.3,.06,.35);const hk=t<t9?win(t,t7+.35,tReal+.35,.12):0;ho.visible=hk>.05&&(t>a0||Math.sin(t*30)>-.5);ho.sc.position.y=2.6*(.5+.5*Math.sin((t-a0)*9));at(an,t<t8?pop(t,t7+.25,.4):0);an.position.set(.3,.1,.2);an.scale.multiplyScalar(1+.05*Math.sin(t*8));
   // moldura: entra, enquadra, depois sai na direcao da camera
   const ent=out(t,t7,.4),sai=sm(t,tReal+.1,tReal+.6);mf.visible=t<tReal+.62;mf.position.set(.3+(1-ent)*7,3.05+sai*.3,5+sai*7);mf.rotation.set(-.14,(1-ent)*-.8,(1-ent)*-.3+Math.sin(t*3)*.01*(1-sai));mf.scale.setScalar(.8+sai*.9);mf.mira.scale.setScalar(1+.04*Math.sin(t*9));bt.forEach((b,i)=>b.scale.setScalar(i?1:1.18));
   p1.position.x=p2.position.x=p3.position.x=.3;p1.at(t,tTr+.06);p2.at(t,tTr+.38);p3.at(t,t8-.06);
   // cliente: ao lado, depois anda em volta, depois senta
   const an2=sm(t,t8,t9-.03);const sit=t>=t9;if(!sit){const A=lerp(2.55,.35,an2),R=4.3;c.root.position.set(.3+Math.cos(A)*R*.82-(1-an2)*.0,0,.2+Math.sin(A)*3.2);c.root.rotation.y=lerp(.75,1.6,sm(t,t8,t8+.12))-sm(t,t9-.2,t9)*2;const wk=t>t8;c.walk(t*15,wk?1:0);if(!wk)c.leg.forEach(l=>l.rotation.x=0);c.leg.forEach(l=>l.rotation.z=0);
     const up=t<tReal+.4;c.pose(up?{rz:.1,rx:-1.55,re:-.15,lz:.1,lx:-1.2,le:-.9}:t<t8?{lz:.8,lx:-.6,le:-1.7,rz:.8,rx:-.6,re:-1.6}:{rz:.15,rx:-1.0,re:-1.1,lz:.12,lx:Math.sin(t*15)*.6});idle(c,t,{brow:t>a0?1.1:.3,mouth:t>a0+.2?.75:.15,hood:.04,lx:.6,ly:-.4},2)}
   else{const j=Math.max(0,1-(t-t9)/.3);c.root.position.set(-.75,.5+j*j*1.6+Math.abs(Math.sin((t-t9)*8))*.1*(t<tSem?1:0),.25);c.root.rotation.y=.05;senta(c,1);c.pose(t<tSem?{lz:2.3+.2*Math.sin(t*14),le:-.4,rz:2.3-.2*Math.sin(t*14),re:-.4}:{lz:.9,lx:-.3,le:-.4,rz:.3,rx:-1.0,re:-1.1});idle(c,t,{brow:.9,mouth:t<tSem?.8:.3,hood:.03},3)}
   r.root.visible=t>=tSem;r.root.position.set(-2.35,0,3.3);r.root.rotation.y=.3;if(t>=tSem)talk(r,t,e,{lz:.2,lx:-.5,le:-1.2,rz:1.2,rx:-.6,re:-.6},{hy:win(t,tSem,tApp+.6,.15)*Math.sin(t*14)*.2,brow:.5,lx:.6,hood:.12});if(t>=tSem){c.root.position.x=.95}
   at(rg,sit&&t<tCo?pop(t,t9+.02,.25):0);rg.position.set(.3,3.05,.6);if(rg.visible)rg.scale.y=rg.scale.z=1;at(md,sit&&t<tC2+.02?pop(t,t9+.08,.28):0);md.position.set(1.75,3.75,1.3);
   at(ca,sit&&t<tCo+.05?pop(t,tC2-.02,.32):0);ca.position.set(1.45,4.35+Math.sin(t*4)*.05,1.5);ca.rotation.z=-.05;at(co,sit&&t<tSem?pop(t,tCo2-.04,.32)*.78:0);co.position.set(1.6,4.9+Math.sin(t*4)*.05,1.5);co.rotation.z=.04;cf.at(t,tCo2,.4,3.2,1.4,1.3);
   hs.forEach((h,i)=>{const u=t-tCo-.05-i*.11;h.visible=u>0&&u<1.3;h.position.set(.3+(rnd(i)-.5)*4.6,2.6+u*2.4,1.8);h.scale.setScalar(Math.max(.01,pop(u,0,.2)*(1-sm(u,.9,1.3))));h.rotation.y=u*4+i});
   at(sim,t>tReal+.5&&t<t10?1:0);const sx=t>=t8&&t<t9;sim.visible=sim.visible&&!sx;sim.position.set(1.45,.42,3.6);sim.rotation.x=-.2;
   at(ap,t>=tSem?pop(t,tSem+.02,.32)*.86:0);ap.position.set(1.1,6.0+Math.sin(t*2.6)*.05,2);ap.rotation.z=.03;const q=cl((t-tApp-.2)/.16);xx.visible=q>0;xx.scale.setScalar(lerp(2.2,1,q*q));
   const K=Math.max(0,t-tApp-.36);return{rng:12,shake:q>=1&&t>tSem?Math.exp(-K*8)*.7:0,cam:[[t7,-.6,6.4,25.5,.1,3.0,0],[tSof,.2,6.4,24,.25,2.95,0],[tReal+.4,.2,6.6,22.6,.25,2.85,0],[t8-.02,.4,6.4,22,.25,2.85,0],[t8,-3.5,6.2,21.6,.2,2.8,0,1],[t9-.02,10.5,6.6,18.6,.4,2.7,0],[t9,.3,5.6,21.4,.3,3.0,0,1],[tSem-.02,.2,5.3,19.6,.3,3.0,0],[tSem,-.3,5.4,23.6,0,3.7,0,1],[t10,.2,5.2,21.6,.1,3.75,0]]}}}},
// ================= 7. NAO E SO SOFA
{t0:t10,bg:'#151233',build(s){rig(s,{pos:[-2.5,13,14],tgt:[0,2.5,0],hi:1.3});floor(s,'#2c2a55');city(s,{c:'#1a1838'});lights(s,10.4,-2.6,12);beam(s,-3,-6,.16);beam(s,3.6,-6,-.16);const mo=motes(s);const r=human();s.add(r.root);const m=cubinho();s.add(m.root);
  const it=[mesa(s,.105),geladeira(s,.12),grp(s),quadro(s)];luminaria(it[2]);const P=[[.75,0,3.0],[2.55,0,.2],[.55,0,-1.6],[-1.75,6.2,-.6]],R=[1.9,1.4,.85,0];const ans=P.map((p,i)=>{const a=anel(s,R[i]||.01);a.position.set(p[0],.06,p[2]);return a}),pf=P.map((p,i)=>puff(s,p[0],p[1]+[1,2.2,2.6,0][i],p[2]+1.2,1.2));const so=sofa(s,'verde',.085),p0=puff(s,1.6,1.2,2.6,1.3);
  const nu=nuvem(s,.72),dp=placa(s,4.7,['DÁ PRA MOSTRAR ✓'],{h:1.05,fs:46,...verde}),cf=confetti(s,80);
  return(t,{e})=>{mo.at(t);const N=t>tSe;r.root.position.set(-1.75,0,.9);r.root.scale.setScalar(.86);r.root.rotation.y=.2;const no=win(t,Q('não é só'),tI[0],.12);talk(r,t,e,N?(t>tDa?{lz:1,lx:-.4,le:-1.5,rz:1.1,rx:-.5,re:-1}:{lz:.15,lx:-1.2,le:-1.9,rz:.8,rx:-.5,re:-1}):{lz:.15,lx:-.4,le:-1,rz:1.15+.2*Math.sin(t*6),rx:-.5,re:-.4,rf:true},{lx:.6,brow:.5,hood:.12,hy:no*Math.sin(t*15)*.24});
   at(so,t<tI[0]?pop(t,t10+.05,.3)*(1-cl((t-tI[0]+.22)/.15)):0);so.position.set(1.6,0,1.6);so.rotation.y=(t-t10)*1.6;p0.at(t,tI[0]-.12);
   it.forEach((o,i)=>{const k=pop(t,tI[i]-.02,.36);at(o,k);o.position.set(...P[i]);if(i===3){o.position.y+=Math.sin(t*2.4)*.05;o.rotation.z=.04}else{o.position.y=(N?Math.abs(Math.sin((t-tDa)*8+i))*.18*(t>tDa?1:0):0);o.rotation.y=(1-Math.min(1,k))*3+[.25,-.3,0][i]+Math.sin(t*1.3+i)*.12}pf[i].at(t,tI[i]-.06);ans[i].visible=k>.1&&i<3});
   at(m.root,pop(t,t10+.12,.36)*.5);m.root.position.set(-2.75,0,3.4);m.root.rotation.y=.3;m.up(t,{happy:t>tDa,open:t>tDa,hop:t>tDa,al:.5,ar:1.3});
   at(nu,N&&t<tDa?pop(t,tSe+.1,.34):0);nu.position.set(.95,6.75+Math.sin(t*3)*.05,1.6);it[3].visible=it[3].visible;at(dp,pop(t,tDa-.02,.32)*.92);dp.position.set(.9,5.75+Math.sin(t*3)*.04,2.2);dp.rotation.z=-.03;cf.at(t,tDa+.1,.5,4,1,1.2);
   return{rng:11,cam:[[t10,-.3,5.2,24.6,.1,3.9,0],[tI[0],.2,5.2,23,.2,3.9,0],[tSe,.4,5.2,25.4,.1,3.95,0],[t11,.1,5.0,23.6,.1,3.95,0]]}}}},
// ================= 8. FOTO x 3D
{t0:t11,bg:'#1a1838',build(s){rig(s,{pos:[1,14,14],tgt:[0,2,0],ki:480}).angle=.9;casa(s,{w:'#4d4884',r:'#8f4a5c',r2:'#a65c6c',jx:4.2,lx:9.2});const mo=motes(s);
  box(s,8.4,14,.3,'#2b2b38',-6.6,7,-3.0);box(s,8.4,.04,14,'#33333f',-6.6,.05,4);box(s,.3,14,3.6,'#3d3d4c',-2.3,7,-4.6);
  const r=human();s.add(r.root);const ft=polaroid(s,3.7,3.9,true);const so=sofa(s,'rosa',.125),an=anel(s,2.8);const c=human(CL);c.root.scale.setScalar(.84);s.add(c.root);const hs=[...Array(8)].map((_,i)=>heart(s,.07+.04*rnd(i)));
  const a1=placa(s,2.6,['na tela'],{h:.85,fs:46,bg:'#c9c9d2',edge:'#8b8b94'}),a2=placa(s,3.7,['NA CASA DELE'],{h:.95,fs:46,...verde}),sim=placa(s,2.3,['SIMULAÇÃO'],{h:.5,fs:31,bg:'#ffc62e',c:'#3a2c05',edge:'#b98a12'});
  return(t,{e})=>{mo.at(t);r.root.position.set(-8.0,0,1.2);r.root.rotation.y=.3;talk(r,t,e,{lz:.2,lx:-.4,le:-1,rz:1.15,rx:-.6,re:-.5},{lx:.6,hood:.3,brow:.1});
   at(ft,pop(t,t11-.05,.35)*.95);ft.position.set(-4.95,4.55+Math.sin(t*2)*.04,1.0);ft.rotation.set(0,-.12,.03);at(a1,pop(t,Q('produto',1)-.02,.3));a1.position.set(-4.75,2.3,3.0);a1.rotation.z=-.04;
   so.position.set(4.2,0,.2);so.rotation.y=-.08;at(so,pop(t,t12+.02,.4));at(an,pop(t,t12,.3));an.position.set(4.2,.1,.2);senta(c,1);c.root.position.set(3.3,.5+Math.abs(Math.sin(t*7))*.06,.3);c.root.rotation.y=.08;at(c.root,pop(t,t12+.18,.36)*.84);c.pose({lz:1.5,lx:-.2,le:-.5,rz:1.5+.3*Math.sin(t*9),rx:-.2,re:-.8});idle(c,t,{brow:.9,mouth:.65,hood:.04},3);
   at(a2,pop(t,tDele-.04,.32));a2.position.set(4.5,6.15+Math.sin(t*3)*.05,1.2);a2.rotation.z=.03;at(sim,1);sim.position.set(5.9,.4,3.2);sim.rotation.x=-.15;
   hs.forEach((h,i)=>{const u=(t*.8+i*.125)%1;h.visible=t>t12+.3;h.position.set(4.2+(rnd(i)-.5)*4.6,2.2+u*3.4,-.9);h.scale.setScalar(Math.sin(u*3.14)+.01);h.rotation.y=t*2+i});
   return{rng:11,cam:[[t11,-6.6,4.7,25,-6.45,4.0,0],[t12-.16,-6.3,4.7,23.4,-6.35,4.05,0],[t12+.18,4.0,5.4,24.4,4.25,3.7,0],[t13,4.4,5.2,21.8,4.25,3.75,0]]}}}},
// ================= 9. VENDE ANTES
{t0:t13,bg:'#14173a',build(s){rig(s,{pos:[-2,13,14],tgt:[0,2.5,0],hi:1.3}).angle=.75;floor(s,'#2a2b49');city(s,{c:'#1a1f42'});beam(s,-1.9,-4.6,.08,{c:'#8dffc0',a:.22});const mo=motes(s);
  shop(s,.75,-4.4,{...ACESA,name:'SUA LOJA',fs:66,w:'#2f7d6a',wd:'#286b5b',tr:'#1c4a40',a1:'#ffc62e',sc:'#1c4a40'});shop(s,8.2,-4.6,{...APAGADA,name:'SÓ FOTO'});
  const r=human();s.add(r.root);const so=sofa(s,'verde',.1),c=human(CL);c.root.scale.setScalar(.84);s.add(c.root);const vd=placa(s,3.5,['VENDIDO ✓'],{h:1.15,fs:60,bg:'#12351f',c:'#8dffb8',edge:'#0f2618',glow:1.15}),ft=polaroid(s,2.5,2.7,true),pf=puff(s,2.6,.6,2.6,1),cf=confetti(s,110),m=cubinho();s.add(m.root);
  return(t,{e})=>{mo.at(t);const v=t>tVa;r.root.scale.setScalar(.92);r.root.position.set(-2.0,0,1.0);r.root.rotation.y=.18;talk(r,t,e,v?{lz:2.4,le:-.4,rz:.9,rx:-.5,re:-1.2}:{lz:.2,lx:-.4,le:-1,rz:1.1,rx:-.5,re:-.5},{brow:v?.9:.4,hood:.08,lx:.4});
   so.position.set(.55,0,3.2);so.rotation.y=.12;at(so,pop(t,t13+.05,.35)*.9);
   const w=sm(t,t13+.1,tVa-.1);c.root.position.set(lerp(6.2,.95,w),t>tVa?Math.abs(Math.sin((t-tVa)*8))*.3:0,.7);c.root.rotation.y=lerp(-1.45,-.15,sm(t,tVa-.25,tVa));c.walk(t*16,w<1?1:0);if(w>=1)c.leg.forEach(l=>l.rotation.x=0);c.pose(v?{lz:2.4,rz:2.4,le:-.3,re:-.3}:{lx:Math.sin(t*16)*.6,rx:-Math.sin(t*16)*.6});idle(c,t,{brow:.8,mouth:v?.75:.3,hood:.04},2);
   const d=cl((t-tVa-.05)/.17);at(vd,t>tVa+.03?lerp(2.4,1,d*d):0);vd.position.set(.2,6.55+Math.sin(t*3)*.04,1.6);vd.rotation.z=-.06;cf.at(t,tVa+.2,.4,4.2,1.4,1.3);
   const f=cl((t-tSo-.35)/.35);at(ft,pop(t,tSo-.1,.3)*.95);ft.position.set(2.75,lerp(4.3,1.5,f*f),lerp(2.2,2.6,f));ft.rotation.set(-f*f*.5,-.15,f*f*-1.35);pf.at(t,tSo+.68);
   m.root.scale.setScalar(.5);m.root.position.set(-2.9,0,3.5);m.root.rotation.y=.25;m.up(t,{happy:v,open:v,hop:v,al:1,ar:1.2});
   return{rng:11,shake:t>tVa+.2?Math.exp(-(t-tVa-.2)*7)*.8:0,cam:[[t13,.4,4.8,25.4,.3,4.0,0],[tVa+.1,.1,4.7,23,.05,4.05,0],[tSo+.2,.4,4.6,23.4,.3,4.0,0],[t14,.3,4.6,22.2,.25,4.0,0]]}}}},
// ================= 10. CTA
{t0:t14,bg:'#17153a',build(s){rig(s,{pos:[2.5,13,14],tgt:[0,3,0]});floor(s,'#2a2b49');city(s);lights(s,9.6,-3,12);beam(s,0,-4.5,0,{r:4,a:.22});const mo=motes(s);const r=human();s.add(r.root);const m=cubinho();m.root.scale.setScalar(.5);s.add(m.root);
  const cx=grp(s);const tx=tex(1000,300);const f=new THREE.Mesh(new THREE.PlaneGeometry(4.3,1.29),new THREE.MeshBasicMaterial({map:tx,color:new THREE.Color(.68,.68,.68)}));f.position.z=.12;cx.add(f);box(cx,4.3,1.29,.22,'#c9b48a');const cf=confetti(s,120);const hs=[...Array(7)].map((_,i)=>heart(s,.05+.025*rnd(i)));const pf=puff(s,1.65,3.9,3.2,.8);
  const a0=Q('vitrine'),te=a0+.66;
  return(t,{e})=>{mo.at(t);const n=t<a0?0:Math.min(7,1+Math.floor((t-a0)/.07)),sent=t>te;
   tx.draw((g,W,H)=>{g.fillStyle='#fffaf0';g.fillRect(0,0,W,H);g.fillStyle=igGrad(g,W,H);g.beginPath();g.arc(110,150,72,0,7);g.fill();g.fillStyle='#d9981a';g.beginPath();g.arc(110,150,60,0,7);g.fill();T(g,'🙂',110,156,70,'#fff','center');
     if(!sent)T(g,'VITRINE'.slice(0,n)+(Math.floor(t*4)%2?'|':''),204,154,112,'#17130f','left',900);else{T(g,'você',206,74,38,'#8c8577','left',700);T(g,'VITRINE',204,176,112,'#17130f','left',900)}
     rr(g,782,96,190,108,54,sent?'#1fae5a':'#3d7bff');T(g,sent?'✓':'Enviar',877,152,sent?70:42,'#fff','center',900)});
   at(cx,pop(t,t14+.02,.32)*.98);cx.position.set(.1,2.62+Math.sin(t*2.4)*.04+(sent?win(t,te,te+.3,.12)*.18:0),3);cx.rotation.set(-.05,Math.sin(t*1.6)*.05,-.02);
   r.root.position.set(-.45,0,.6);const pt=t<te+.3||(t>tLoj-1.0&&t<tLoj+.4);const wv=sm(t,tLoj+.5,tLoj+.8);let a=pt?{lz:.35,lx:-1.0+.18*Math.sin(t*9),le:-.55,rz:.35,rx:-1.0+.18*Math.sin(t*9),re:-.55,lf:true,rf:true}:{lz:.8,lx:-.5,le:-1.5,rz:.8,rx:-.5,re:-1.5};if(wv>0)a=mixp(a,{rz:.2,rx:-.5,re:-1.2,lz:2.65+.25*Math.sin(t*11),lx:-.15,le:-.25},wv);
   talk(r,t,e,a,{brow:.6,hood:.1,ly:pt&&t<te?-.6:0,smirk:wv*.09});
   m.root.visible=t>te;m.root.position.set(1.65,3.24+(1-pop(t,te,.4))*2.5,3);const fz=t>tLoj+.3;m.up(t,{happy:t<te+1||fz,open:t<te+1||fz,hop:t<te+1,al:.5,ar:fz?2.3+.3*Math.sin(t*12):1.6});m.root.rotation.y=-.3;pf.at(t,te-.03);cf.at(t,te,.2,4.6,-.9,1.35);
   hs.forEach((h,i)=>{const u=t-te-.05-i*.26;h.visible=u>0&&u<1.7;h.position.set(-2.4+(rnd(i)-.5)*1.1,3.6+u*2.4,1.6);h.scale.setScalar(Math.max(.01,pop(u,0,.25)*(1-sm(u,1.2,1.7))));h.rotation.y=Math.sin(u*5+i)*.6});
   return{rng:9,cam:[[t14,.3,4.5,20.6,.1,3.75,1],[te+1,0,4.5,19.6,.15,3.75,1],[fim,-.2,4.5,18.9,.15,3.78,1]]}}}}
];
const cta=Q('vitrine');
export const sons=[['whoosh',.05,.4],['slam',tVen+.38,.85],['whoosh',t2-.05,.35],['pop',t2+.37,1],['pop',tIma-.23,.9],['pop',tIma-.09,.9],['pop',tIma+.05,.9],['whoosh',t3-.05,.4],['pop',tDez-.1,1],['pop',tOlho+.04,1.1],['win',tBon+.05,.3],['pop',tCabe,1.1],['pop',tCor,1.1],
 ['whoosh',t4-.05,.4],['whoosh',tMed-.05,.6],['pop',tMed+.17,.9],['buzz',tDes-.02,.3],['pop',tDes+.14,.9],['pop',t5+.08,1],['poof',t5+.38,1.2],['whoosh',tCom,.5],['pop',tCom+.17,1],['win',tCom+.5,.35],
 ['whoosh',t6-.08,.65],['pop',tMes-.22,1],['poof',t3d,1.2],['win',t3d+.12,.5],['whoosh',t7,.5],['slam',tSof+.32,.6],['win',tSof+.4,.45],['whoosh',tReal+.15,.6],['whoosh',tGi,.6],['pop',tTr+.1,1.2],['poof',tTr+.1,.7],['pop',tTr+.42,1.2],['poof',tTr+.42,.7],['whoosh',t8,.6],
 ['pop',t9+.04,1],['pop',tC2,1.2],['pop',tCo+.05,.8],['win',tCo2,.7],['pop',tSem+.04,1],['slam',tApp+.32,.75],['whoosh',t10-.05,.4],['pop',t10+.07,.8],...tI.flatMap(q=>[['pop',q,1.2],['poof',q,.6]]),['pop',tSe+.12,.9],['win',tDa,.5],
 ['whoosh',t11-.05,.4],['pop',t11+.02,.8],['whoosh',t12-.14,.6],['pop',t12+.05,1.1],['pop',tDele,1.1],['whoosh',t13-.05,.4],['slam',tVa+.18,.8],['win',tVa+.25,.5],['pop',tSo-.08,.8],['poof',tSo+.68,.8],
 ['pop',t14+.04,1],...[0,1,2,3,4,5,6].map(i=>['pop',cta+i*.07,.55]),['win',cta+.66,.55]];
