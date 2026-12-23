import {THREE,cl,lerp,sm,out,pop,win,rnd,noise,lam,glow,grp,box,Vox,human,mixp,tex,card,rr,T,igGrad,heart,puff,confetti,beam,city,lights,motes,floor,rig} from './lib.js';
import {CL,talk,idle,at,phoneProp,phone,shop} from './pecas.js';
import {quando as Q,ate,fim} from './tempo.js';
import {recep,cliente,agendinha,balcao,telefone,livro,caderno,pagina,chat,mao} from './pecas-agenda.js';

const t2=Q('da parte que'),t3=Q('pensa na cena'),tTel=Q('telefone tocando'),tZap=Q('e o whatsapp'),tMsg=Q('tem horário sábado'),tLarga=Q('ela larga'),t4=Q('abre o caderno'),tPro=Q('procura'),tRas=Q('rasura'),
 t5=Q('e responde'),tRet=Q('deixa eu ver'),tQdo=Q('quando ela'),tMarcou=Q('já marcou'),t6=Q('agora a mesma'),tMm=Q('a mesma mensagem'),tSeg=Q('em segundos'),tLiv=Q('aparecem só'),tToca=Q('toca em um'),tAg=Q('agendado'),tDia=Q('e um dia antes'),tLem=Q('o lembrete chega'),
 t7=Q('e se ele'),tRem=Q('toca em remarcar'),tEsc=Q('escolhe outro dia'),t8=Q('e o horário antigo'),tVol=Q('volta pra agenda'),tOut=Q('livre pra outra'),t9=Q('sem você no meio'),tCad=Q('sem caderno'),tTe=Q('sem te retorno'),
 t10=Q('e repara'),tM=['marcar','confirmar','lembrar'].map(x=>Q(x)).concat(Q('remarcar',2)),tSis=Q('isso é trabalho'),t11=Q('receber bem'),tG=[t11,Q('ouvir'),Q('fazer o cliente')],tGen=Q('isso é trabalho',2),
 t12=Q('você não precisa'),tContr=Q('contratar alguém'),tAgd=ate('cuidar da agenda'),t13=Q('quem tá na sua'),t14=Q('comenta agenda'),tNeg=Q('no seu negócio');
export const titles=[[0,'VAI TIRAR O EMPREGO DA RECEPCIONISTA'],[t2,'SÓ A PARTE QUE ELA ODEIA'],[t3,'RECEPÇÃO CHEIA'],[tZap,'E O WHATSAPP APITA'],[tLarga,'ELA LARGA O CLIENTE'],[t4,'CAÇA HORÁRIO NO CADERNO'],[t5,'“TE RETORNO”'],[tQdo,'JÁ MARCOU EM OUTRO LUGAR'],[t6,'A MESMA MENSAGEM'],[tSeg,'SÓ HORÁRIO LIVRE'],[tAg,'AGENDADO!'],[tDia,'O LEMBRETE VAI SOZINHO'],[t7,'E SE ELE NÃO PUDER?'],[tRem,'ELE MESMO REMARCA'],[t8,'O HORÁRIO VOLTA PRA AGENDA'],[t9,'SEM VOCÊ NO MEIO'],[t10,'TRABALHO DE SISTEMA'],[t11,'TRABALHO DE GENTE'],[t12,'NÃO CONTRATE SÓ PRA AGENDA'],[t13,'SUA EQUIPE ATENDE GENTE'],[t14,'COMENTA “AGENDA”']];
const balao=(p,w,txts,o={})=>card(p,w,o.h||1.25,(g,W,H)=>{g.fillStyle=o.bg||'#fffaf0';g.fillRect(0,0,W,H);txts.forEach((s,i)=>T(g,s,W/2,H/2+4+(i-(txts.length-1)/2)*(o.lh||46),o.fs||44,o.c||'#17130f','center',900))},{em:.3,d:.2,edge:o.edge||'#c9b48a'});
const verde={bg:'#d6f7c6',c:'#17301d',edge:'#93c58a'};
const sala=(s,bg='#2e2c52')=>{floor(s,'#3a3152');box(s,40,20,.5,bg,0,10,-6);for(let i=0;i<9;i++)box(s,.12,20,.1,'#383660',(i-4)*2.4,10,-5.7);box(s,40,.5,.3,'#4a4675',0,.25,-5.6);
  for(const x of[-3.4,3.4]){box(s,.05,2.4,.05,'#15131f',x,9.6,-3.4,false);box(s,1.2,.5,1.2,'#d9a441',x,8.3,-3.4);box(s,.8,.12,.8,glow('#ffe2a0',1.7),x,8.02,-3.4,false)}
  const v=grp(s,0,0,-4.6);for(const x of[-4.6,4.8]){box(v,.9,1.1,.9,'#c9b698',x,.55,0);for(let i=0;i<9;i++)box(v,.5,.9+rnd(i)*.9,.12,i%2?'#2f8f5a':'#3aa869',x+(rnd(i*3)-.5)*.9,1.7+rnd(i*5)*.9,(rnd(i*7)-.5)*.6).rotation.z=(rnd(i*2)-.5)*1.1}};

export const scenes=[
// ================= 1. GANCHO
{t0:0,bg:'#1f1c40',build(s){rig(s,{pos:[2,13,13],tgt:[0,2,0]});sala(s);beam(s,-1.6,-3.4,.1);const mo=motes(s);
  const r=human();s.add(r.root);const c=recep();c.root.scale.setScalar(.92);s.add(c.root);const m=agendinha();s.add(m.root);const pf=puff(s,.35,1.2,3.1,1),p2=puff(s,1.9,3.4,1.9,1.1),cf=confetti(s,70);
  const bc=balcao(s,4.6,2.2,.4);const pl=card(s,3.4,.8,(g,W,H)=>{g.fillStyle='#fff0cf';g.fillRect(0,0,W,H);T(g,'RECEPÇÃO',W/2,H/2+3,50,'#7a2f1c','center',900)},{glow:.85,d:.2,edge:'#7a2f1c'});pl.position.set(2.0,1.25,1.12);
  const lv=[...Array(5)].map((_,i)=>livro(s,1.15));const te=telefone(s);
  return(t,{e})=>{mo.at(t);const A=t<t2;
   r.root.position.set(A?-1.6:-5.5,0,1.6);r.root.rotation.y=.2;const g1=sm(t,.9,1.3);
   if(A)talk(r,t,e,mixp({lz:.3,lx:-.7,le:-1.4},{rz:1.25,rx:-.45,re:-.3,lz:.2,le:-1},g1),{brow:.2+.3*g1,ang:.12,lx:.6*g1,hood:.24});else talk(r,t,e,{lz:.75,lx:-.5,le:-1.6,rz:.9,rx:-.5,re:-1.3},{brow:.8,hood:.1,lx:.5});
   c.root.position.set(1.75,.75,-1.0);c.root.rotation.y=-.12;const sus=sm(t,.6,.8);const D=1-sm(t,ate('odeia fazer')-.35,ate('odeia fazer')-.15);
   if(A){c.pose({lz:.4+1.0*sus,lx:-.5,le:-1.2-.6*sus,rz:.4+1.0*sus,rx:-.5,re:-1.2-.6*sus});idle(c,t,{brow:1.4*sus,ang:-.25*sus,mouth:.75*sus,hood:.02,lx:-.7,hx:.05},1)}
   else{c.pose(D>.5?{lz:.15,lx:-1.2,le:-1.5,rz:.15,rx:-1.2,re:-1.5}:{lz:2.4,le:-.3,rz:2.4,re:-.3});idle(c,t,D>.5?{brow:-.5,ang:.3,hood:.45,mw:.7,hz:.1,ly:-1}:{brow:1,mouth:.7,hood:0},1)}
   const d=cl((t-.33)/.24);m.root.position.set(A?.35:-1.15,lerp(9,.02,d*d),A?3:2.2);m.root.rotation.y=-.1;m.root.scale.setScalar(.72);m.up(t,{open:t<1.4||!A,happy:t>ate('odeia fazer')-.2,hop:t>ate('odeia fazer')-.2,al:.9,ar:1.1});pf.at(t,.55);
   te.position.set(3.5,2.38,.55);te.scale.setScalar(.6);te.visible=A;
   lv.forEach((b,i)=>{const q=t2+.05+i*.13,k=cl((t-q)/.16);b.visible=t>q&&D>.01;b.position.set(1.95+(rnd(i)-.5)*.25,lerp(8,2.55+i*.31,k*k),.75);b.rotation.y=(rnd(i*3)-.5)*.6;b.scale.setScalar(D)});p2.at(t,ate('odeia fazer')-.32);cf.at(t,ate('odeia fazer')-.25,1.8,4.2,1.2,1);
   return{shake:(t>.57?Math.exp(-(t-.57)*8)*.8:0)+(t>t2+.2?Math.exp(-(t-t2-.2)*6)*.4:0),rng:9,cam:[[0,-.1,4.4,24.6,.15,3.75,0],[t2-.05,.4,4.4,22.6,.4,3.8,0],[t2,1.3,4.9,21.6,.7,4.05,.5,1],[t3,1.0,4.7,20,.8,4.1,.5]]}}}},
// ================= 2. RECEPCAO CHEIA
{t0:t3,bg:'#1f1c40',build(s){rig(s,{pos:[-3,13,13],tgt:[0,2.5,0]});sala(s,'#33284f');const mo=motes(s);const bc=balcao(s,6.2,.2,.2);
  const c=recep();c.root.scale.setScalar(.92);s.add(c.root);const cs=[0,1,2].map(i=>{const k=cliente(i);k.root.scale.setScalar(.8);s.add(k.root);return k});const te=telefone(s);te.scale.setScalar(.85);
  const tr=[0,1].map(i=>balao(s,1.5,['TRIM!'],{h:.8,fs:48,bg:'#ffd84a',edge:'#b98a12'}));
  const ms=card(s,4.9,1.75,(g,W,H)=>{g.fillStyle='#d6f7c6';g.fillRect(0,0,W,H);g.fillStyle='#1fae5a';g.fillRect(0,0,W,56);T(g,'WhatsApp · mensagem nova',22,31,29,'#fff','left',800);T(g,'tem horário sábado?',W/2,118,45,'#17301d','center',900)},{em:.35,d:.22,edge:'#6fae66'});
  const nn=balao(s,1.0,['1'],{h:1.0,fs:70,bg:'#e8352a',c:'#fff',edge:'#8e1a12'});const inter=balao(s,1.7,['oi??'],{h:.95,fs:58});for(const o of[ms,nn,inter])o.traverse(q=>q.castShadow=false);
  return(t,{e})=>{mo.at(t);const L=sm(t,tLarga+.1,tLarga+.55),ring=t>tTel-.1&&t<tLarga+.6?1:0,z=sm(t,tMsg-.3,tMsg);
   c.root.position.set(lerp(.2,2.6,L),.75,-1.4);c.root.rotation.y=lerp(Math.sin(t*3)*.3,1.35,L);c.walk(t*14,L>0&&L<1?1:0);c.root.position.y=.75;
   c.pose(L>0?{lz:.2,lx:-.8,le:-1.3,rz:.2,rx:-.9,re:-1.3}:{lz:.7+.15*Math.sin(t*9),lx:-.6,le:-1.7,rz:.7-.15*Math.sin(t*9),rx:-.6,re:-1.7});idle(c,t,{brow:.9,ang:-.25,mouth:t<tMsg?.45+.2*Math.sin(t*9):.2,lx:Math.sin(t*4),hy:.3*Math.sin(t*3.4)*(1-L)},2);
   cs.forEach((k,i)=>{const x=[-2.3,2.5,-.6][i],zz=[2.1,2.3,3.2][i];k.root.position.set(x,0,zz);k.root.rotation.y=[2.6,-2.6,2.9][i]+(i===2?0:0);k.root.visible=i<2||t<0;const im=L;k.pose(i===0?{lz:.2+im*1.0,lx:-.4,le:-1.2,rz:.2+im*1.0,rx:-.4,re:-1.2}:{rz:.3,rx:-1.9+.2*Math.sin(t*8+i),re:-.5,lz:.15});idle(k,t,{mouth:.3},i);if(i===0)k.root.rotation.y=lerp(2.6,.35,sm(t,tLarga+.45,tLarga+.8));if(i===0&&L>.6)idle(k,t,{brow:.9,ang:-.2,mouth:.25,mw:.7,hood:.05},3)});
   te.position.set(-1.9,2.38+(ring?Math.abs(Math.sin(t*22))*.14:0),.3);te.rotation.set(0,.25,ring*Math.sin(t*44)*.09);te.h.position.y=.72+(ring?Math.abs(Math.sin(t*26))*.18:0);te.h.rotation.z=ring*Math.sin(t*37)*.16;
   tr.forEach((b,i)=>{const u=((t-tTel)*1.7+i*.5)%1;at(b,ring&&t>tTel&&t<tZap+.1?Math.sin(u*3.14)*.9:0);b.position.set([-2.6,-1.3][i],4.0+u*1.3,.9);b.rotation.z=[.2,-.16][i]});
   at(ms,pop(t,tMsg-.12,.34)*(1-sm(t,tLarga+.7,tLarga+.9))*.98);ms.position.set(.1,6.35+Math.sin(t*3)*.05,1.7);ms.rotation.set(0,.05*Math.sin(t*2),-.03);const zu=win(t,tZap,tMsg,.05);if(zu)ms.rotation.z+=0;
   at(nn,pop(t,tZap+.12,.3)*(1-sm(t,tLarga+.7,tLarga+.9))*(t<tMsg-.12?1.5:.8));nn.position.set(t<tMsg-.12?.3:2.45,t<tMsg-.12?6.2:7.15,2.1);nn.rotation.z=Math.sin(t*40)*.12*(t<tMsg?1:0);
   at(inter,pop(t,tLarga+.75,.3));inter.position.set(-1.2,5.75,1.9);inter.rotation.z=.06;
   return{rng:10,shake:ring*.12,cam:[[t3,-.6,5.0,26.5,0,4.0,0],[tZap,0,4.9,23.6,.05,4.0,0],[tLarga,.2,4.8,22.6,.1,4.1,0],[t4,-.3,4.7,21.6,0,4.0,0]]}}}},
// ================= 3. CADERNO
{t0:t4,bg:'#2a1d2c',build(s){rig(s,{pos:[-3,12,13],tgt:[0,4,0],key:'#ffdca8'});sala(s,'#3a2740');const mo=motes(s);const c=recep();s.add(c.root);const cd=caderno(s);
  const lp=grp(s);{const a=new THREE.Mesh(new THREE.TorusGeometry(.85,.13,10,30),lam({color:'#d9a441'}));a.castShadow=true;lp.add(a);const g=new THREE.Mesh(new THREE.CircleGeometry(.8,28),new THREE.MeshBasicMaterial({color:'#bfe6ff',transparent:true,opacity:.22}));lp.add(g);const b=box(lp,.24,1.5,.24,'#5c3720',.95,-1.25,0);b.rotation.z=.65}
  const cn=grp(s);box(cn,.2,1.9,.2,'#2f62c9',0,1.05,0);box(cn,.2,.3,.2,'#e8c79a',0,.02,0);box(cn,.2,.3,.2,'#e06a7a',0,2.1,0);
  const it=[0,1,2].map(i=>balao(s,.75,['?'],{h:.85,fs:72,bg:'#ffd84a',edge:'#b98a12'}));
  return(t,{e})=>{mo.at(t);const a=out(t,t4-.05,.35);cd.tx.draw((g,W,H)=>pagina(g,W,H,t,{r:tRas+.02}));cd.position.set(.15,lerp(1.0,3.15,a),1.6);cd.rotation.set(-.2,Math.sin(t*1.6)*.05,-.02+(t>tRas?Math.sin(t*50)*.008:0));
   cd.scale.setScalar(.8);c.root.position.set(.1,1.75,-1.3);c.pose({lz:.9,lx:-.9,le:-1.9,rz:.9,rx:-.9,re:-1.9});idle(c,t,{brow:-.2,ang:t>tRas?.3:-.25,ly:-1,lx:Math.sin(t*7),mouth:t>tRas?.4:.15,hx:.16},2);
   const u=t-tPro;at(lp,pop(t,tPro-.08,.25)*(1-sm(t,tRas-.05,tRas+.08)));lp.position.set(.1+Math.sin(u*9)*1.9,3.3+Math.cos(u*6.5)*.9,2.6);
   const v=(t-tRas)*38;at(cn,pop(t,tRas-.05,.2));const st=t<tRas+.22?[1.75,3.35]:t<tRas+.4?[1.75,3.95]:[1.8,2.4];cn.position.set(st[0]+Math.sin(v*.35)*.75,st[1]+Math.sin(v)*.12,2.3);cn.rotation.z=-.5+Math.sin(v)*.1;
   it.forEach((b,i)=>{at(b,pop(t,tPro+i*.15,.3));b.position.set([-2.1,2.2,-2.75][i],[6.55,6.4,5.6][i]+Math.sin(t*4+i)*.08,.6);b.rotation.z=[.2,-.2,.05][i]});
   return{rng:10,shake:t>tRas?.25:0,cam:[[t4,0,5.0,24,.1,4.1,0],[tRas,.2,4.7,22,.12,4.1,0],[t5,.4,4.7,21,.15,4.05,0]]}}}},
// ================= 4. TE RETORNO / OUTRO LUGAR
{t0:t5,bg:'#14173a',build(s){rig(s,{pos:[2,13,13],tgt:[2,1.5,0]}).angle=.8;floor(s,'#262e4e');city(s,{c:'#1a1f42'});const mo=motes(s);
  const sg=new THREE.SpotLight('#ffe6cf',330,40,.5,.6,1.7);sg.position.set(9,12,12);sg.target.position.set(8,2,-1);s.add(sg,sg.target);
  shop(s,-2.6,-3.8,{w:'#4b4a68',wd:'#403f5c',tr:'#33324c',a1:'#6b6a86',a2:'#565573',name:'SEU NEGÓCIO',sb:'#3a3954',sc:'#a9a7c4',on:false,fs:58});
  shop(s,8.1,-3.8,{w:'#a8543a',wd:'#94462f',tr:'#5e2a22',a1:'#ffb347',a2:'#f6ead6',name:'OUTRO LUGAR',sb:'#fff1d0',sc:'#8c2f1c',on:true,fs:58});
  const c=recep();c.root.scale.setScalar(.92);s.add(c.root);const k=human(CL);k.root.scale.setScalar(.86);s.add(k.root);const p1=phoneProp(c.arm[1].el,1.3),p2=phoneProp(k.arm[1].el,1.3);for(const p of[p1,p2]){p.position.set(0,-1.05,.36);p.rotation.x=-1.2}
  const b1=balao(s,4.3,['“deixa eu ver','e te retorno”'],{h:1.75,fs:54,lh:60}),b2=balao(s,1.7,['...'],{h:.95,fs:90,...verde});const ck=card(s,3.3,1.5,(g,W,H)=>{g.fillStyle='#12351f';g.fillRect(0,0,W,H);T(g,'MARCADO ✓',W/2,H/2+4,45,'#8dffb8','center',900)},{glow:1.15,d:.3,edge:'#0f2618'});
  const rl=grp(s);{const d=new THREE.Mesh(new THREE.CylinderGeometry(.95,.95,.25,32),lam({color:'#fff4dc'}));d.rotation.x=Math.PI/2;d.castShadow=true;rl.add(d);const a=new THREE.Mesh(new THREE.TorusGeometry(.95,.13,10,32),lam({color:'#c9392c'}));rl.add(a);for(let i=0;i<12;i++)box(rl,.07,.17,.04,'#3a3340',Math.sin(i*.5236)*.75,Math.cos(i*.5236)*.75,.15,false).rotation.z=-i*.5236}
  const h1=grp(rl,0,0,.18),h2=grp(rl,0,0,.2);box(h1,.1,.48,.04,'#1c1a22',0,.22,0,false);box(h2,.07,.7,.04,'#c9392c',0,.32,0,false);const pf=puff(s,7.1,3,1,1.2);const hs=[...Array(5)].map((_,i)=>heart(s,.08));
  return(t,{e})=>{mo.at(t);const w=sm(t,tQdo+.15,tMarcou+.05);c.root.position.set(-1.8,0,1.4);c.root.rotation.y=.35;const tr=t>tQdo;
   c.pose(tr?{rz:.2,rx:-1.1,re:-1.2,lz:.3}:{rz:.2,rx:-1.0,re:-1.6,lz:.15,lx:-.9,le:-1.7});idle(c,t,{brow:.4,ang:-.25,mouth:!tr?e*.95:.1,lx:.4,ly:tr?0:-.6},2);
   k.root.position.set(lerp(1.7,8.0,w),0,lerp(1.4,.6,w));k.root.rotation.y=lerp(-.3,1.35,sm(t,tQdo,tQdo+.25))-sm(t,tMarcou,tMarcou+.25)*1.3;const wk=w>0&&w<1;k.walk(t*15,wk?1:0);
   k.pose(t>tMarcou+.1?{lz:2.5,le:-.3,rz:2.5,re:-.3}:{rz:.15,rx:-1.0,re:-1.1,lz:.12,lx:wk?Math.sin(t*15)*.6:0,le:-.3});idle(k,t,{ang:t<tQdo?.15:0,brow:t<tMarcou?-.2:.9,hood:t<tMarcou?.4:.05,mouth:t>tMarcou?.7:0,mw:.7,ly:t<tQdo?-1:0},4);
   at(b1,pop(t,tRet-.05,.34)*(1-sm(t,tQdo+.35,tQdo+.55))*.95);b1.position.set(-.55,6.15+Math.sin(t*3)*.05,1);b1.rotation.z=.03;at(b2,pop(t,tRet+.45,.3)*(1-sm(t,tQdo,tQdo+.2)));b2.position.set(2.45,5.65,1.5);
   at(rl,pop(t,tQdo+.42,.3)*(1-sm(t,tMarcou-.1,tMarcou+.1))*.95);rl.position.set(lerp(1.7,7.4,w),6.5,.8);h1.rotation.z=-(t-tQdo)*4;h2.rotation.z=-(t-tQdo)*26;
   at(ck,pop(t,tMarcou+.18,.34)*.85);ck.position.set(7.95,2.3+Math.sin(t*3)*.05,1.9);ck.rotation.z=-.05;pf.at(t,tMarcou+.05);
   hs.forEach((h,i)=>{const u=t-tMarcou-.3-i*.1;h.visible=u>0&&u<1.3;h.position.set(7.95+(i%2?1:-1)*(1.9+rnd(i)*.7),3.2+u*2,1.8);h.scale.setScalar(Math.max(.01,pop(u,0,.2)*(1-sm(u,.9,1.3))));h.rotation.y=u*4});
   return{rng:9,cam:[[t5,-.2,4.4,22.6,0,3.95,0],[tQdo+.1,.1,4.4,22,.1,3.9,0],[tMarcou+.05,7.2,4.4,24,7.5,3.95,0],[t6,7.8,4.4,22.2,7.7,4,0]]}}}},
// ================= 5. COM O SISTEMA (+ lembrete + remarcar)
{t0:t6,bg:'#171336',build(s){rig(s,{pos:[-3.5,13,13],tgt:[0,2.5,0],hi:1.35});floor(s,'#2b264a');city(s,{c:'#201a40'});beam(s,.5,-5,.05,{r:4.4,a:.2,c:'#c9ffe0'});const mo=motes(s);
  const p=phone(s,6.7,{x:1.2,y:3.45,z:-.6,k:.72});p.rotation.y=-.1;const r=human();s.add(r.root);const m=agendinha();s.add(m.root);const mn=mao(s);const pf=puff(s,2.6,1.4,2.2,1),cf=confetti(s,90);
  const dc=['SEXTA','SÁBADO'].map((d,i)=>card(s,2.3,1.9,(g,W,H)=>{g.fillStyle='#fffaf0';g.fillRect(0,0,W,H);g.fillStyle=i?'#1fa85a':'#cf4425';g.fillRect(0,0,W,54);T(g,i?'O HORÁRIO':'UM DIA ANTES',W/2,30,27,'#fff','center',900);T(g,d,W/2,125,i?50:58,'#17130f','center',900)},{em:.3,d:.2,edge:'#c9b48a'}));
  const bl=grp(s);{const q=new Vox();q.box(-5,0,-5,10,2,10,'#d9941a');q.box(-4,2,-4,8,6,8,'#ffc62e');q.box(-3,8,-3,6,2,6,'#ffc62e');q.box(-1,10,-1,2,2,2,'#d9941a');q.box(-1,-2,-1,2,2,2,'#8a5a12');bl.add(q.mesh(.1,.03))}
  const M=[{w:'c',t:tMm-.1,l:['tem horário sábado?'],h:'14:02'},{w:'s',t:tSeg+.15,l:['Tenho! Sábado,','horários livres:'],b:['09:00','11:30','15:00'],s:1,st:tToca+.12},{w:'s',t:tAg-.02,l:['✅ Agendado!','Sábado, 11:30'],f:1,z:40,h:'14:02'}];
  const R=[{w:'s',t:tDia,l:['✅ Agendado!','Sábado, 11:30'],f:1,z:38},{w:'s',t:tLem-.05,l:['🔔 Lembrete','Amanhã, 11:30.','Tudo certo?'],f:1,b:['Confirmar','Remarcar'],s:1,st:tRem+.28},{w:'s',t:tRem+.55,l:['Escolha outro dia:'],b:['Terça, 14:00','Quinta, 15:00'],s:0,st:tEsc+.42},{w:'s',t:tEsc+.72,l:['✅ Remarcado!'],f:1,z:38}];
  return(t,{e})=>{mo.at(t);const A=t<tDia,B=t<t7,ty=(y)=>p.position.y+3.25-y/1024*6.5;
   p.tx.draw((g,W,H)=>A?chat(g,W,H,t,M,{sub:'agenda automática'}):chat(g,W,H,t<tDia+.05?tDia+.4:t,[{...R[0],t:tDia-1},...R.slice(1)],{sub:'agenda automática'}));
   r.root.scale.setScalar(.85);r.root.position.set(-1.95,0,.7);r.root.rotation.y=.3;let a,f;
   if(t<tSeg){a={lz:.15,lx:-.3,le:-1,rz:.8,rx:-.6,re:-1.1};f={brow:.5,lx:.5}}else if(t<tAg){a={lz:.7,lx:-.5,le:-1.5,rz:.7+.1*Math.sin(t*4),rx:-.6,re:-1.3};f={brow:.5,lx:.6}}else if(A){a={lz:2.5,le:-.35,rz:2.3,re:-.35};f={brow:1,hood:0}}else if(B){a={lz:.2,lx:-1.0,le:-.9,lf:true,rz:.9,rx:-.5,re:-.9};f={brow:.6}}else if(t<tRem){a={lz:.95,lx:-.4,le:-1.6,rz:.95,rx:-.4,re:-1.6};f={brow:.9,ang:-.2,hood:.05}}else{a={lz:.15,lx:-.3,le:-1,rz:.6,rx:-.6,re:-1.7};f={lx:.7,brow:.4}}
   talk(r,t,e,a,f);
   at(m.root,pop(t,tMm+.45,.36)*.55);pf.at(t,tMm+.42);m.root.position.set(2.6,0,1.9);m.root.rotation.y=-.35;m.up(t,{happy:(t>tAg&&t<tDia)||t>tEsc+.7,open:(t>tAg&&t<tDia)||t>tEsc+.7,hop:t>tAg&&t<tDia,al:1.7,ar:.5});cf.at(t,tAg+.02,1,4.5,1.2,1.1);
   // dedo toca nos botoes
   const tap=(q,x,y)=>{const k=win(t,q-.4,q+.35,.14);if(k<=0)return 0;const d=win(t,q-.06,q+.12,.05);mn.position.set(p.position.x+x+.1+(1-k)*1.2,ty(y)-.05-(1-k)*1.5,.65-d*.35);mn.rotation.z=.25;at(mn,k*.8);return k};
   if(!tap(tToca+.12,.4,465)&&!tap(tRem+.28,.4,748)&&!tap(tEsc+.42,.4,695))at(mn,0);
   const kd=B?pop(t,tDia+.02,.32)*(1-sm(t,t7-.2,t7)):0;at(dc[0],kd);dc[0].position.set(-1.8,6.1+Math.sin(t*2.6)*.05,1.2);dc[0].rotation.set(0,.12,.05);at(dc[1],0);
   at(bl,!A&&B?pop(t,tLem-.05,.3)*(1-sm(t,t7-.2,t7)):0);bl.position.set(2.35,6.0,1.2);bl.rotation.z=Math.sin(t*24)*.32*Math.exp(-Math.max(0,t-tLem-.5)*1.5);
   return{rng:9,fl:(1-sm(t,t6,t6+.25))*.7,cam:[[t6,.1,4.5,25.4,.1,4.0,0],[tSeg,.15,4.4,23.6,.1,4.0,0],[tToca,.4,4.3,21.6,.3,3.9,0],[tAg+.1,.1,4.4,23.4,.1,3.95,0],[tDia,-.6,4.5,24.4,.05,4.0,0,1],[t7,.1,4.4,23.2,.1,4.0,0],[tRem+.3,.5,4.2,21.6,.3,3.85,0],[t8,.4,4.3,21.8,.25,3.9,0]]}}}},
// ================= 6. AGENDA DO DONO + SEM VOCE NO MEIO
{t0:t8,bg:'#151233',build(s){rig(s,{pos:[-2.5,13,14],tgt:[0,2.5,0]});floor(s,'#1f4a54');city(s,{c:'#1a1838'});lights(s,10.4,-2.6,12);beam(s,3,-6,-.16);const mo=motes(s);
  const bd=grp(s,0,5.15,-1.8);{const q=new Vox();q.box(-26,-21,-2,52,42,2,'#1a1826');q.box(-27,-22,-2,54,2,4,'#1f8a50');q.box(-27,20,-2,54,2,4,'#1f8a50');q.box(-27,-22,-2,2,44,4,'#1f8a50');q.box(25,-22,-2,2,44,4,'#1f8a50');bd.add(q.mesh(.125,.03))}
  const hd=card(bd,6.0,.72,(g,W,H)=>{g.fillStyle='#1fa85a';g.fillRect(0,0,W,H);T(g,'SUA AGENDA',24,H/2+3,42,'#fff','left',900);rr(g,W-226,14,206,H-28,12,'#ffc62e');T(g,'SIMULAÇÃO',W-123,H/2+2,30,'#3a2c05','center',900)},{y:2.0,z:.1,glow:.95,d:.12,edge:'#12683a'});
  ['TERÇA','QUINTA','SÁBADO'].forEach((d,i)=>card(bd,1.9,.5,(g,W,H)=>{g.fillStyle='#38344e';g.fillRect(0,0,W,H);T(g,d,W/2,H/2+2,33,'#fff','center',900)},{x:-2.05+i*2.05,y:1.3,z:.1,em:.5,d:.1,edge:'#2a2740'}));
  const slot=(txt,h,free)=>(g,W,H)=>{g.fillStyle=free?'#d9f5df':'#4a4470';g.fillRect(0,0,W,H);if(free){g.strokeStyle='#1fae5a';g.lineWidth=8;g.strokeRect(6,6,W-12,H-12)}T(g,h,16,24,24,free?'#13703a':'#c9c3ec','left',800);T(g,txt,W/2,H*.64,38,free?'#13703a':'#fff','center',900)};
  const N=[['Ana','LIVRE','Rui'],['Gil','Nina','LIVRE'],['Duda','CAIO','Léo']],HR=[['09:00','14:00','16:00'],['10:00','13:00','15:00'],['09:00','11:30','15:00']];const S=N.map((c,x)=>c.map((n,y)=>{const mk=(tx,fr)=>card(bd,1.9,.9,slot(tx,HR[x][y],fr),{x:-2.05+x*2.05,y:.5-y*1.02,z:.12,em:.6,d:.14,edge:fr?'#1a8f49':'#2f2a4d'});return[mk(n,n==='LIVRE'),x===0&&y===1?mk('CAIO'):x===2&&y===1?mk('LIVRE',true):null,x===2&&y===1?mk('BIA'):null]}));
  const r=human();s.add(r.root);const k=human(CL);k.root.scale.setScalar(.5);s.add(k.root);const b=cliente(0);b.root.scale.setScalar(.5);s.add(b.root);const pf=puff(s,2.3,1.5,2.2,.9),p3=puff(s,0,3.2,15.6,1.8),p4=puff(s,0,5.6,15.6,1.4),cf=confetti(s,60);
  // set 2: sem voce no meio
  const g2=grp(s,0,0,14);const r2=human();g2.add(r2.root);const k2=human(CL);k2.root.scale.setScalar(.86);g2.add(k2.root);const m2=agendinha();m2.root.scale.setScalar(.95);g2.add(m2.root);const lv=livro(g2,2.1);const bx=balao(g2,3.7,['“te retorno”'],{h:1.15,fs:52});
  const vai=balao(g2,1.9,['11:30 ✓'],{h:.85,fs:42,...verde});const sl=new THREE.SpotLight('#ffe6cf',360,40,.55,.6,1.7);sl.position.set(3,12,26);sl.target.position.set(0,2.5,14);s.add(sl,sl.target);
  return(t,{e})=>{mo.at(t);const A=t<t9;g2.visible=!A;r.root.visible=k.root.visible=b.root.visible=bd.visible=A;
   const flip=(o,n,q,on,off)=>{const x=cl((t-q)/.32);if(!o)return;const kk=on?x:1-x;o.visible=on?x>.5&&(off===undefined||t<off+.16):x<=.5;o.rotation.x=on?(1-x)*3.14:x*3.14};
   {const a=S[0][1];flip(a[0],0,t8+.12);flip(a[1],1,t8+.12,1);const c=S[2][1];flip(c[0],0,tVol-.05);const f2=cl((t-tOut-.35)/.32);flip(c[1],1,tVol-.05,1);if(f2>0){c[1].visible=f2<=.5;c[1].rotation.x=f2*3.14}c[2].visible=f2>.5;c[2].rotation.x=(1-f2)*3.14;const pu=1+.07*win(t,tVol+.1,tOut+.3,.12)*(1+.4*Math.sin(t*14));c[1].scale.setScalar(pu);c[1].position.z=.12+.35*win(t,tVol,tOut+.35,.15)}
   r.root.scale.setScalar(.48);r.root.position.set(.05,0,2.2);r.root.rotation.y=.1;if(A)talk(r,t,e,{lz:.15,lx:-.4,le:-1,rz:.8+.2*Math.sin(t*3),rx:-.6,re:-1.5},{lx:.2,brow:.6,hood:.1});
   k.root.position.set(-2.35,0,2.2);k.root.rotation.y=.2;k.pose({rz:t>t8+.2&&t<tOut?2.5:.2,re:-.3,lz:.2});idle(k,t,{brow:.8,mouth:.4},1);
   at(b.root,A?pop(t,tOut+.1,.34)*.5:0);b.root.position.set(2.45,t>tOut+.4?Math.abs(Math.sin((t-tOut)*8))*.3:0,2.3);b.root.rotation.y=-.25;b.pose(t>tOut+.4?{lz:2.5,rz:2.5,le:-.2,re:-.2}:{rz:.3,re:-1});idle(b,t,{brow:1,mouth:.7},2);pf.at(t,tOut+.08);
   // sai do meio
   const o=sm(t,t9+.28,t9+.62),bk=0;r2.root.position.set(lerp(0,-1.5,o),Math.sin(o*3.14)*1.3,lerp(1.3,-1.8,o));r2.root.rotation.y=o*6.28+.1;r2.root.scale.setScalar(.95);if(!A)talk(r2,t,e,o<.5?{lz:1.4,lx:-.2,le:-.5,rz:1.4,rx:-.2,re:-.5}:{lz:1.0,lx:-.7,le:-2.2,rz:1.0,rx:-.7,re:-2.2},{brow:o<.5?.9:.4,hood:o<.5?.02:.3,smirk:.06*o});
   k2.root.position.set(-2.2+o*.1,0,1.2-.0);k2.root.position.x=lerp(-2.15,-1.95,o);k2.root.rotation.y=.75;k2.pose({rz:.4,rx:-1.1,re:-.7,lz:.2});idle(k2,t,{brow:.7,mouth:o>.5?.5:0,lx:.6,hz:(1-o)*.15},3);m2.root.position.set(1.95,0,1.3);m2.root.rotation.y=-.5;m2.up(t,{happy:o>.6,open:o>.6,al:1.3,ar:.4});
   const vk=t-t9-.6;const vu=(vk*1.1)%1;at(vai,!A&&vk>0&&t<tCad-.05?Math.sin(vu*3.14)**.5*.9||.01:0);vai.position.set(lerp(1.5,-1.5,vu),2.9+Math.sin(vu*3.14)*1.0,2.4);
   const q=cl((t-tCad)/.22);at(lv,t>tCad&&t<tCad+.5?1:0);lv.position.set(.1,lerp(8,3.2,q*q),1.9);lv.rotation.set(.5,.3,.1);p3.at(t,tCad+.44);at(bx,t<tTe+.62?pop(t,tTe,.3):0);bx.position.set(.1,5.6,1.7);bx.rotation.z=-.04+Math.sin(t*60)*.03*sm(t,tTe+.4,tTe+.55);p4.at(t,tTe+.58);
   return{rng:10,cam:[[t8,-.5,5.0,25.4,0,4.1,0],[tVol+.2,.5,5.0,23.4,.1,4.1,0],[t9-.02,.3,5,23,.1,4.1,0],[t9,.4,4.6,39.6,0,3.9,14,1],[t10,-.3,4.5,37.6,0,3.9,14]]}}}},
// ================= 7. SISTEMA x GENTE
{t0:t10,bg:'#15143c',build(s){rig(s,{pos:[1,14,14],tgt:[0,2,0],ki:520}).angle=.85;floor(s,'#29284a');city(s,{c:'#1b1940'});beam(s,-4.6,-5,.08,{c:'#8dffc0',a:.2});beam(s,5.2,-5,-.08,{c:'#ffb0a0',a:.22});const mo=motes(s);
  const r=human();s.add(r.root);const m=agendinha();s.add(m.root);const c=recep();c.root.scale.setScalar(.92);s.add(c.root);const k=human(CL);k.root.scale.setScalar(.86);s.add(k.root);
  const L=['MARCAR','CONFIRMAR','LEMBRAR','REMARCAR'].map(x=>card(s,3.7,.86,(g,W,H)=>{g.fillStyle='#d9f5df';g.fillRect(0,0,W,H);rr(g,12,12,H-24,H-24,14,'#1fae5a');T(g,'✓',H/2,H/2+3,50,'#fff','center',900);T(g,x,H+6,H/2+3,41,'#12351f','left',900)},{em:.4,d:.16,edge:'#1a8f49'}));
  const Gt=[['RECEBER BEM',3.3],['OUVIR',2.1],['FAZER VOLTAR',3.5]].map(([x,w])=>card(s,w,.86,(g,W,H)=>{g.fillStyle='#ffe3d8';g.fillRect(0,0,W,H);T(g,x,W/2,H/2+3,41,'#8c2a1c','center',900)},{em:.4,d:.16,edge:'#d9694c'}));const hs=[...Array(9)].map((_,i)=>heart(s,.07+.04*rnd(i)));const cf=confetti(s,60);
  return(t,{e})=>{mo.at(t);r.root.position.set(-6.4,0,.9);r.root.rotation.y=.35;const w=t>tSis;talk(r,t,e,w?{lz:.8,lx:-.5,le:-1.6,rz:1.1,rx:-.5,re:-.8}:{lz:.15,lx:-.4,le:-1,rz:1.2+.2*Math.sin(t*6),rx:-.5,re:-.4,rf:true},{lx:.6,brow:.5,hood:.12});
   m.root.position.set(-3.35,0,1.7);m.root.rotation.y=-.2;m.root.scale.setScalar(.92);m.up(t,{hop:t>tM[0],happy:w,open:w,al:1.4,ar:1.4});
   L.forEach((o,i)=>{at(o,pop(t,tM[i]-.04,.3)*(1+.03*Math.sin(t*9+i)*(w?1:0)));if(o.visible)o.scale.multiplyScalar(.88);o.position.set(-3.4+(i%2?.06:-.06),7.05-i*.98+Math.sin(t*2.5+i)*.03,.9);o.rotation.set(0,-.08,(i%2?-.025:.025)+(1-Math.min(1,pop(t,tM[i]-.04,.3)))*.6)});
   c.root.position.set(3.75,0,.9);c.root.rotation.y=.55;const o1=sm(t,tG[1]-.05,tG[1]+.15),o2=sm(t,tG[2],tG[2]+.2);c.pose(mixp({lz:1.3,lx:-.5,le:-.5,rz:1.3,rx:-.5,re:-.5},mixp({lz:.2,lx:-.9,le:-1.9,rz:.2,rx:-.9,re:-1.9},{lz:.3,lx:-.4,le:-1.2,rz:.3,re:-1.2,lz:2.5+.25*Math.sin(t*12),le:-.35},o2),o1));idle(c,t,{brow:.8,mouth:t<tG[1]?.6:o2*.6,lx:.4,hz:.12*o1*(1-o2),hood:.05},1);
   k.root.position.set(6.75,0,1.0);k.root.rotation.y=-.6;k.pose(o2>.5?{lz:2.3,le:-.4,rz:.4,re:-1}:{lz:.6+.2*Math.sin(t*7),lx:-.6,le:-1.3,rz:.3,rx:-.4,re:-1});idle(k,t,{brow:.7,mouth:o1>.3&&o2<.5?.4+.4*Math.sin(t*16):.55,lx:-.4},4);
   Gt.forEach((o,i)=>{at(o,pop(t,tG[i],.32));o.position.set([3.75,6.95,5.3][i],[7.0,7.0,6.0][i]+Math.sin(t*2.5+i)*.04,.6);o.rotation.z=[.03,-.04,-.02][i]});
   hs.forEach((h,i)=>{const u=(t*.7+i*.111)%1;h.visible=t>t11;h.position.set(5.25+(rnd(i)-.5)*.9,2.2+u*3.2,-.3);h.scale.setScalar(.95*Math.sin(u*3.14)*(1+.6*sm(t,tGen,tGen+.3))+.01);h.rotation.y=t*2+i});cf.at(t,tSis+.1,-3.3,4,1.5,1);
   return{rng:10,cam:[[t10,-4.4,4.6,26,-4.5,4.0,0],[t11-.16,-4.3,4.6,23.8,-4.5,4.05,0],[t11+.14,5.0,4.6,25,5.2,4.05,0],[t12,5.3,4.6,22.8,5.25,4.05,0]]}}}},
// ================= 8. NAO CONTRATE SO PRA AGENDA / EQUIPE
{t0:t12,bg:'#1f1c40',build(s){rig(s,{pos:[2.5,13,14],tgt:[0,3,0]});sala(s,'#2c3158');const mo=motes(s);const r=human();s.add(r.root);
  const pp=card(s,3.5,4.1,(g,W,H)=>{g.fillStyle='#fdf6ea';g.fillRect(0,0,W,H);g.fillStyle='#cf4425';g.fillRect(0,0,W,86);T(g,'VAGA',W/2,48,64,'#fff','center',900);T(g,'só pra cuidar',W/2,150,42,'#17130f','center',800);T(g,'da agenda',W/2,202,42,'#17130f','center',800);for(let i=0;i<4;i++)rr(g,40,254+i*36,W-80-(i%2)*70,15,7,'#cfc3ae')},{em:.3,d:.14,edge:'#c9b48a'});
  const xx=grp(pp,0,-.1,.25);for(const a of[-1,1]){const b=box(xx,.5,4.4,.22,'#e8352a');b.rotation.z=a*.7}
  const g2=grp(s);const bc=balcao(g2,6.0,.2,.6);const c=recep();c.root.scale.setScalar(.92);g2.add(c.root);const k=human(CL);k.root.scale.setScalar(.86);g2.add(k.root);const m=agendinha();m.root.scale.setScalar(.62);g2.add(m.root);const hs=[...Array(6)].map((_,i)=>heart(g2,.08));
  const ns=[['Agendado ✓'],['Confirmado ✓'],['Remarcado ✓']].map(a=>balao(g2,2.35,a,{h:.68,fs:32,...verde}));
  return(t,{e})=>{mo.at(t);const A=t<t13;r.root.visible=pp.visible=A;g2.visible=!A;
   r.root.position.set(-1.55,0,1.6);r.root.rotation.y=.22;const nx=win(t,t12,t12+.7,.15);if(A)talk(r,t,e,t>tAgd-.3?{lz:1,lx:-.4,le:-1.5,rz:1.2,rx:-.5,re:-.6}:{lz:.2,lx:-.8,le:-1.5,lf:true,rz:1.15,rx:-.5,re:-.4},{hy:nx*Math.sin(t*15)*.24,brow:.3,ang:.1,lx:.4,hood:.2});
   at(pp,A?pop(t,tContr-.35,.34)*.86:0);pp.position.set(1.5,4.7+Math.sin(t*2.4)*.05,.3);pp.rotation.set(0,-.14,.04+(t>tAgd-.32?Math.exp(-(t-tAgd+.32)*6)*Math.sin(t*50)*.1:0));const q=cl((t-(tAgd-.5))/.18);xx.visible=q>0;xx.scale.setScalar(lerp(2.6,.9,q*q));
   c.root.position.set(-.1,.75,-1.1);c.root.rotation.y=.4;c.pose({lz:.3,lx:-.5,le:-1.3,rz:.9+.15*Math.sin(t*5),rx:-.7,re:-.7});idle(c,t,{brow:.8,mouth:.35+.3*Math.sin(t*13),lx:.5,hood:.05},1);
   k.root.position.set(2.0,0,1.9);k.root.rotation.y=-1.0;k.pose({lz:.2,rz:.7,rx:-.6,re:-1.2});idle(k,t,{brow:.8,mouth:.5,lx:-.5,hy:-.2},3);
   m.root.position.set(-2.3,2.36,.9);m.root.rotation.y=.2;m.up(t,{happy:true,open:t>t13+.8,al:1.6+.4*Math.sin(t*18),ar:1.6-.4*Math.sin(t*18)});
   ns.forEach((n,i)=>{const u=pop(t,t13+.35+i*.6,.3);at(n,A?0:u*.95);n.position.set([-2.1,-1.8,-2.0][i]+.1,[5.0,5.85,6.7][i]+Math.sin(t*2.6+i)*.04,[1.4,.8,.6][i]);n.rotation.z=[.03,-.03,.02][i]});
   hs.forEach((h,i)=>{const u=(t*.75+i*.166)%1;h.position.set(1.4+(rnd(i)-.5)*1.2,3.4+u*3,-1.6);h.scale.setScalar(Math.sin(u*3.14)+.01);h.rotation.y=t*2+i});
   return{rng:10,shake:t>tAgd-.32&&A?Math.exp(-(t-tAgd+.32)*7)*.9:0,cam:[[t12,-.1,4.5,21.4,0,3.95,0],[t13-.02,.2,4.5,19.8,.1,4.0,0],[t13,.5,5.0,24,0,4.05,0,1],[t14,.1,4.9,21.6,-.1,4.1,0]]}}}},
// ================= 9. CTA
{t0:t14,bg:'#17153a',build(s){rig(s,{pos:[2.5,13,14],tgt:[0,3,0]});floor(s,'#2a2b49');city(s);lights(s,9.6,-3,12);beam(s,0,-4.5,0,{r:4,a:.22});const mo=motes(s);const r=human();s.add(r.root);const m=agendinha();m.root.scale.setScalar(.5);s.add(m.root);
  const cx=grp(s);const tx=tex(1000,300);const f=new THREE.Mesh(new THREE.PlaneGeometry(4.3,1.29),new THREE.MeshBasicMaterial({map:tx,color:new THREE.Color(.68,.68,.68)}));f.position.z=.12;cx.add(f);box(cx,4.3,1.29,.22,'#c9b48a');const cf=confetti(s,120);const hs=[...Array(7)].map((_,i)=>heart(s,.05+.025*rnd(i)));const pf=puff(s,1.65,3.9,3.2,.8);
  const a0=Q('agenda',3),te=a0+.68;
  return(t,{e})=>{mo.at(t);const n=t<a0?0:Math.min(6,1+Math.floor((t-a0)/.08)),sent=t>te;
   tx.draw((g,W,H)=>{g.fillStyle='#fffaf0';g.fillRect(0,0,W,H);g.fillStyle=igGrad(g,W,H);g.beginPath();g.arc(110,150,72,0,7);g.fill();g.fillStyle='#d9981a';g.beginPath();g.arc(110,150,60,0,7);g.fill();T(g,'🙂',110,156,70,'#fff','center');
     if(!sent)T(g,'AGENDA'.slice(0,n)+(Math.floor(t*4)%2?'|':''),204,154,116,'#17130f','left',900);else{T(g,'você',206,74,38,'#8c8577','left',700);T(g,'AGENDA',204,176,116,'#17130f','left',900)}
     rr(g,782,96,190,108,54,sent?'#1fae5a':'#3d7bff');T(g,sent?'✓':'Enviar',877,152,sent?70:42,'#fff','center',900)});
   at(cx,pop(t,t14+.04,.36)*.98);cx.position.set(.1,2.62+Math.sin(t*2.4)*.04+(sent?win(t,te,te+.3,.12)*.18:0),3);cx.rotation.set(-.05,Math.sin(t*1.6)*.05,-.02);
   r.root.position.set(-.45,0,.6);const pt=t<te+.3||(t>tNeg-1.1&&t<tNeg+.4);const wv=sm(t,tNeg+.5,tNeg+.8);let a=pt?{lz:.35,lx:-1.0+.18*Math.sin(t*9),le:-.55,rz:.35,rx:-1.0+.18*Math.sin(t*9),re:-.55,lf:true,rf:true}:{lz:.8,lx:-.5,le:-1.5,rz:.8,rx:-.5,re:-1.5};if(wv>0)a=mixp(a,{rz:.2,rx:-.5,re:-1.2,lz:2.65+.25*Math.sin(t*11),lx:-.15,le:-.25},wv);
   talk(r,t,e,a,{brow:.6,hood:.1,ly:pt&&t<te?-.6:0,smirk:wv*.09});
   m.root.visible=t>te;m.root.position.set(1.65,3.24+(1-pop(t,te,.4))*2.5,3);const fz=t>tNeg+.3;m.up(t,{happy:t<te+1||fz,open:t<te+1||fz,hop:t<te+1,al:.5,ar:fz?2.3+.3*Math.sin(t*12):1.6});m.root.rotation.y=-.3;pf.at(t,te-.03);cf.at(t,te,.2,4.6,-.9,1.35);
   hs.forEach((h,i)=>{const u=t-te-.05-i*.26;h.visible=u>0&&u<1.7;h.position.set(-2.4+(rnd(i)-.5)*1.1,3.6+u*2.4,1.6);h.scale.setScalar(Math.max(.01,pop(u,0,.25)*(1-sm(u,1.2,1.7))));h.rotation.y=Math.sin(u*5+i)*.6});
   return{rng:9,cam:[[t14,.3,4.5,20.6,.1,3.75,1],[te+1,0,4.5,19.6,.15,3.75,1],[fim,-.2,4.5,18.9,.15,3.78,1]]}}}}
];
const cta=Q('agenda',3),fz=ate('odeia fazer');
export const sons=[['whoosh',.2,.4],['slam',.52,.8],['pop',t2+.18,.9],['pop',t2+.31,.9],['pop',t2+.44,.9],['pop',t2+.57,.9],['pop',t2+.7,.9],['poof',fz-.34,1.2],['win',fz-.25,.4],
 ['pop',tTel+.05,.8],['pop',tTel+.35,.8],['pop',tZap+.14,1.2],['pop',tMsg-.1,1.2],['whoosh',tLarga+.1,.45],['pop',tLarga+.76,.9],
 ['whoosh',t4-.05,.4],['pop',tPro-.05,.9],['pop',tPro+.15,.8],['buzz',tRas+.05,.3],['pop',tRet-.04,1.1],['whoosh',tQdo+.25,.5],['poof',tMarcou+.05,.8],['pop',tMarcou+.2,1.1],
 ['whoosh',t6-.1,.6],['pop',tMm-.08,1.1],['poof',tMm+.42,.8],['pop',tSeg+.17,1.1],['pop',tToca+.12,1.3],['win',tAg,.7],['pop',tDia+.03,1],['pop',tLem-.03,1.2],
 ['whoosh',t7,.35],['pop',tRem+.28,1.3],['pop',tRem+.57,.9],['pop',tEsc+.42,1.3],['whoosh',t8-.08,.45],['pop',t8+.28,1],['pop',tVol+.1,1.2],['poof',tOut+.08,.8],['pop',tOut+.5,1.2],
 ['whoosh',t9+.3,.7],['slam',tCad+.2,.45],['poof',tCad+.44,1.2],['pop',tTe+.02,1],['poof',tTe+.58,1.1],
 ...tM.map(q=>['pop',q,1.2]),['win',tSis+.1,.35],['whoosh',t11-.2,.5],...tG.map(q=>['pop',q+.02,1.1]),['pop',tContr-.33,1],['slam',tAgd-.36,.85],['whoosh',t13-.08,.4],['pop',t13+.37,.9],['pop',t13+.97,.9],['pop',t13+1.57,.9],
 ['pop',t14+.06,1],...[0,1,2,3,4,5].map(i=>['pop',cta+i*.08,.6]),['win',cta+.68,.55]];
