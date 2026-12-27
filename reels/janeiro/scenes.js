import {THREE,cl,lerp,sm,out,pop,win,rnd,noise,lam,glow,grp,box,Vox,human,mixp,tex,card,rr,T,igGrad,heart,puff,confetti,beam,city,lights,motes,floor,rig} from './lib.js';
import {talk,idle,at,phoneProp,phone,shop} from './pecas.js';
import {quando as Q,ate,fim} from './tempo.js';
import {carla,diego,gente,painel,lista,cal,jan,chat,mao} from './pecas-janeiro.js';

const tV=Q('você é que'),tP=Q('e a prova'),t2=Q('todo ano'),tDez=Q('dezembro lota'),tJan=Q('janeiro esvazia'),tCul=Q('e o dono culpa'),
 t3=Q('aí corre'),tAn=Q('anúncio'),tPro=Q('promoção'),tTudo=Q('tudo atrás'),t4=Q('agora abre'),tCa=Q('a carla veio'),tDi=Q('o diego'),tPag=Q('pagaram'),tGos=Q('gostaram'),tNun=Q('e nunca mais'),
 t5=Q('eles não sumiram'),tSum=Q('sumiram porque ninguém'),t6=Q('com automação'),tOl=Q('olha a última'),tSep=Q('e separa'),t7=Q('aí manda'),tNo=Q('com o nome'),tSe=Q('o serviço que'),tDo=Q('e dois horários'),tTo=Q('a carla toca'),tPr=Q('e pronto'),
 tG=Q('janeiro ganhou'),t8=Q('e não é disparo'),tSo=Q('é só pra quem'),tAut=Q('autorizou'),t9=Q('quer começar'),tAno=Q('anota três'),tI=[Q('nome último'),Q('último serviço'),Q('data da última')],
 t10=Q('você não precisa'),tEn=Q('pra encher'),tPrec=Q('precisa chamar'),t11=Q('comenta janeiro'),tNeg=Q('no seu negócio');

export const titles=[[0,'JANEIRO NÃO É FRACO'],[tV,'VOCÊ NÃO CHAMOU NINGUÉM'],[tP,'A PROVA TÁ NA LISTA'],[t2,'TODO ANO É IGUAL'],[tDez,'DEZEMBRO LOTA'],[tJan,'JANEIRO ESVAZIA'],[tCul,'E A CULPA É DO MÊS?'],[t3,'CORRE PRA ANUNCIAR'],[tTudo,'ATRÁS DE DESCONHECIDO'],[t4,'ABRE A SUA LISTA'],[tCa,'CARLA VEIO EM OUTUBRO'],[tDi,'DIEGO, EM NOVEMBRO'],[tPag,'PAGARAM E GOSTARAM'],[tNun,'E VOCÊ SUMIU'],[t5,'NÃO FOI O SERVIÇO'],[tSum,'NINGUÉM CHAMOU'],[t6,'O SISTEMA OLHA A LISTA'],[tSep,'QUEM PASSOU DO TEMPO'],[t7,'A MENSAGEM CERTA'],[tNo,'NOME, SERVIÇO E HORÁRIO'],[tTo,'UM TOQUE E PRONTO'],[tG,'JANEIRO GANHOU UM HORÁRIO'],[t8,'NÃO É DISPARO'],[tSo,'SÓ QUEM AUTORIZOU'],[t9,'COMECE HOJE'],[tAno,'3 COISAS DE CADA CLIENTE'],[t10,'NÃO É CLIENTE NOVO'],[tPrec,'É QUEM JÁ COMPROU'],[t11,'COMENTA “JANEIRO”']];

const balao=(p,w,txts,o={})=>card(p,w,o.h||1.25,(g,W,H)=>{g.fillStyle=o.bg||'#fffaf0';g.fillRect(0,0,W,H);txts.forEach((s,i)=>T(g,s,W/2,H/2+4+(i-(txts.length-1)/2)*(o.lh||46),o.fs||44,o.c||'#17130f','center',900))},{em:.3,d:.2,edge:o.edge||'#c9b48a'});
const verde={bg:'#d6f7c6',c:'#17301d',edge:'#93c58a'};
const sala=(s,bg='#2e2c52')=>{floor(s,'#3a3152');box(s,40,20,.5,bg,0,10,-6);for(let i=0;i<9;i++)box(s,.12,20,.1,'#383660',(i-4)*2.4,10,-5.7);box(s,40,.5,.3,'#4a4675',0,.25,-5.6);
  for(const x of[-3.4,3.4]){box(s,.05,2.4,.05,'#15131f',x,9.6,-3.4,false);box(s,1.2,.5,1.2,'#d9a441',x,8.3,-3.4);box(s,.8,.12,.8,glow('#ffe2a0',1.7),x,8.02,-3.4,false)}};
const FEST={lz:2.5,le:-.3,rz:2.5,re:-.3};

export const scenes=[
// ================= 1. GANCHO: Janeiro levanta peso; a lista cai
{t0:0,build(s){rig(s,{pos:[2,13,13],tgt:[0,2,0]});floor(s,'#2a2b49');city(s);beam(s,1.7,-3.2,-.05);const mo=motes(s);
  const r=human();s.add(r.root);const m=jan();s.add(m.root);const ph=phoneProp(r.arm[0].el,1.3);ph.position.set(0,-1.05,.36);ph.rotation.x=-1.2;
  const z=card(s,3.1,2.5,(g,W,H)=>{g.fillStyle='#fffdf8';g.fillRect(0,0,W,H);g.fillStyle='#0f6b4c';g.fillRect(0,0,W,58);T(g,'WhatsApp',20,32,34,'#fff','left',900);T(g,'0',W/2,130,122,'#d43a2a','center',900);T(g,'clientes chamados',W/2,217,27,'#17130f','center',900)},{em:.35,d:.22,edge:'#0b4a35'});
  const ls=painel(s,3.7,4.3);ls.tx.draw((g,W,H)=>{g.fillStyle='#fdf6ea';g.fillRect(0,0,W,H);g.fillStyle='#2b2740';g.fillRect(0,0,W,130);T(g,'LISTA DE CLIENTES',W/2,68,68,'#fff6e2','center',900);[['Carla','out'],['Diego','nov'],['Nina','out'],['Téo','set'],['Lia','nov']].forEach(([a,b],i)=>{const y=150+i*140;rr(g,20,y,W-40,122,20,i%2?'#f1e6d3':'#fffaf0');g.fillStyle=['#8e4fc4','#2f7fc4','#d9981a','#3f8f6b','#c0506e'][i];g.beginPath();g.arc(88,y+61,42,0,7);g.fill();T(g,a[0],88,y+64,48,'#fff','center',900);T(g,a,152,y+64,62,'#1d1826','left',900);T(g,b,W-46,y+64,60,'#cf4425','right',900)})});
  const pf=puff(s,1.45,1.3,2.4,1.3);const pd=grp(s);box(pd,2.5,.95,1.7,'#e8a92a',0,.475,0);box(pd,2.7,.16,1.9,'#fff1d0',0,.95,0);pd.position.set(1.5,0,1.6);
  return(t,{e})=>{mo.at(t);const A=t<tV,C=t>=tP;ph.visible=!A&&!C;
   r.root.position.set(A?-1.95:C?-1.95:-1.5,0,A?1.0:1.3);r.root.rotation.y=A?.25:.2;const sh=!A&&!C;
   talk(r,t,e,A?{lz:.2,lx:-.4,le:-1,rz:1.2+.1*Math.sin(t*4),rx:-.45,re:-.3}:sh?{lz:.25,lx:-1.0,le:-1.2,rz:1.1,rx:-.4,re:-1.5}:{lz:.2,lx:-.5,le:-1.2,rz:1.3,rx:-.5,re:-.35,rf:true},{brow:sh?.9:.4,ang:A?.1:0,lx:.6,hood:.12,hz:sh?.08:0});
   pd.visible=A;m.root.scale.setScalar(A?.98:.8);m.root.position.set(A?1.5:C?9:1.9,A?1.03:0,A?1.6:2.3);m.root.rotation.y=-.18;m.up(t,A?{peso:true,open:true}:{bravo:true,al:.9,ar:.9});
   at(z,sh?pop(t,tV+.12,.34):0);z.position.set(1.4,5.45+Math.sin(t*3)*.05,1.2);z.rotation.set(0,-.12,.03);
   const d=cl((t-tP)/.22);ls.visible=C;ls.position.set(1.35,lerp(11,4.1,d*d),.4);ls.scale.setScalar(.95);ls.rotation.set(-.03,-.14,t>tP+.22?Math.exp(-(t-tP-.22)*6)*Math.sin((t-tP)*32)*.05:.04);pf.at(t,tP+.2);
   return{rng:9,shake:C?Math.exp(-Math.max(0,t-tP-.2)*7)*(t>tP+.2?.9:0):0,cam:[[0,-.1,4.3,24.6,.05,3.8,0],[tV-.02,.15,4.3,23,.05,3.8,0],[tV,.3,4.6,21.6,.1,4.2,0,1],[tP-.02,.1,4.6,20.6,.1,4.2,0],[tP,.1,4.5,24,0,4.0,0,1],[t2,.3,4.5,22.4,.05,4.05,0]]}}}},
// ================= 2. DEZEMBRO LOTA, JANEIRO ESVAZIA
{t0:t2,bg:'#171336',build(s){rig(s,{pos:[-2,13,14],tgt:[0,2,0]});floor(s,'#2b264a');city(s,{c:'#201a40'});lights(s,8.6,-2.4,12);const mo=motes(s);
  const o={w:'#a8543a',wd:'#94462f',tr:'#5e2a22',a1:'#ffb347',a2:'#f6ead6',name:'SEU NEGÓCIO',sb:'#fff1d0',sc:'#8c2f1c',on:true,fs:58};
  const on=shop(s,.1,-3.4,o),off=shop(s,.1,-3.4,{...o,w:'#4b4a68',wd:'#403f5c',tr:'#33324c',a1:'#6b6a86',a2:'#565573',sb:'#3a3954',sc:'#a9a7c4',on:false});
  const ks=[...Array(7)].map((_,i)=>{const k=i===0?carla():i===3?diego():gente(i);k.root.scale.setScalar(.56);s.add(k.root);return k});const pf=[0,1,2].map(i=>puff(s,[-2,0.2,2.3][i],1.6,1.2,1.3));
  const r=human();s.add(r.root);const m=jan();s.add(m.root);const fe=grp(s);for(let i=0;i<26;i++){const b=box(fe,.05,.9,.05,'#b08a52',0,0,0);b.rotation.set(rnd(i)*6,rnd(i*3)*6,rnd(i*5)*6)}
  const vz=balao(s,3.0,['cri... cri...'],{h:.9,fs:46,bg:'#3a3954',c:'#dcd9f5',edge:'#25243a'});const cf=confetti(s,70);
  return(t,{e})=>{mo.at(t);const D=t<tJan,U=t>=tCul;on.visible=D;off.visible=!D;
   ks.forEach((k,i)=>{const q=t2+.1+i*.16,p=pop(t,q,.32);at(k.root,D?p*.56:0);const c=i%4,row=i>3;k.root.position.set(row?-1.9+c*1.95:-2.75+c*1.75,Math.abs(Math.sin(t*7+i*1.3))*.22*(t>tDez?1:.3),row?2.6:.7);k.root.rotation.y=(rnd(i)-.5)*.9;k.pose(t>tDez?{...FEST,lz:2.3+.3*Math.sin(t*9+i)}:{rz:.4,re:-.8});idle(k,t,{brow:.8,mouth:.5},i)});
   cf.at(t,tDez,0,3,1,1.2);pf.forEach((p,i)=>p.at(t,tJan-.02+i*.04));
   r.root.visible=!D;const w=sm(t,tJan+.1,tJan+.5);r.root.position.set(-1.75,0,1.9);r.root.scale.setScalar(.92);r.root.rotation.y=.3;
   if(!D)talk(r,t,e,U?{lz:.6,lx:-.4,le:-1.7,rz:1.15,rx:-.75,re:-.2,rf:true}:{lz:.7,lx:-.5,le:-1.5,rz:.7,rx:-.5,re:-1.5},{brow:U?-.3:.9,ang:U?.35:-.25,lx:U?.7:.2,hy:U?.25:.3*Math.sin(t*3),hood:U?.3:.05});
   const u=(t-tJan)/1.1;fe.visible=!D&&!U;fe.position.set(lerp(4.6,-4.5,u),.55+Math.abs(Math.sin(t*6))*.5,2.7);fe.rotation.z=t*5;
   at(vz,!D&&!U?pop(t,tJan+.2,.3):0);vz.position.set(1.35,3.9,1.2);
   at(m.root,U?pop(t,tCul-.02,.34)*1.05:0);m.root.position.set(1.75,0,2.0);m.root.rotation.y=-.35;m.up(t,{sad:true,al:.2,ar:.2});m.root.rotation.z=U?.05*Math.sin(t*5):0;
   return{rng:10,cam:[[t2,-.4,4.5,26,0,3.9,0],[tJan-.02,.3,4.5,24,0,3.9,0],[tJan,.3,4.5,24.6,0,3.9,0,1],[tCul,.2,4.4,23.4,0,3.9,0],[t3,.1,4.3,21.6,.05,3.8,0]]}}}},
// ================= 3. CORRE ATRAS DE QUEM NUNCA TE VIU
{t0:t3,bg:'#1b1a4d',build(s){rig(s,{pos:[2,13,13],tgt:[0,2,0]});floor(s,'#29284a');city(s,{c:'#1b1940'});beam(s,-2,-4,.12,{c:'#ffb0a0',a:.2});const mo=motes(s);
  const r=human();s.add(r.root);const mg=grp(s);{const c=new THREE.Mesh(new THREE.CylinderGeometry(.75,.2,1.3,20,1,true),lam({color:'#e8352a',side:2}));c.rotation.z=-Math.PI/2;c.position.x=.65;c.castShadow=true;mg.add(c);const k=new THREE.Mesh(new THREE.TorusGeometry(.75,.07,8,24),lam({color:'#fff1dc'}));k.rotation.y=Math.PI/2;k.position.x=1.3;mg.add(k);box(mg,.4,.42,.42,'#3b3650',-.1,0,0);box(mg,.16,.6,.16,'#3b3650',.1,-.45,0)}
  const a=balao(s,2.9,['ANÚNCIO'],{h:.95,fs:50,bg:'#ffd84a',edge:'#b98a12'}),b=balao(s,2.9,['PROMOÇÃO'],{h:1.0,fs:43,bg:'#ff7a5c',c:'#fff',edge:'#a8380f'});
  const pp=[...Array(16)].map((_,i)=>box(s,.42,.56,.03,['#ffe19a','#fff6e2','#ffb9a3'][i%3]));
  const ks=[1,3,5].map(i=>{const k=gente(i);k.root.scale.setScalar(.66);s.add(k.root);return k});const qs=ks.map(()=>balao(s,.72,['?'],{h:.8,fs:66}));
  return(t,{e})=>{mo.at(t);const B=t>=tTudo;r.root.position.set(-1.85,.0,.8);r.root.rotation.y=.45;r.root.scale.setScalar(.92);
   talk(r,t,e,{lz:.7+.2*Math.sin(t*9),lx:-.4,le:-1.3,rz:.25,rx:-1.35,re:-1.55},{brow:.7,ang:.1,lx:.8,hood:.05});mg.position.set(-.72,3.75+Math.sin(t*18)*.04*e,2.35);mg.rotation.set(0,-.35,.12+.03*Math.sin(t*20)*e);
   at(a,pop(t,tAn-.05,.32)*(1-sm(t,tTudo+.5,tTudo+.7)));a.position.set(1.3,6.2+Math.sin(t*3)*.05,3.4);a.rotation.z=.05;at(b,pop(t,tPro-.05,.32)*(1-sm(t,tTudo+.55,tTudo+.75)));b.position.set(1.4,5.15+Math.sin(t*3+2)*.05,3.5);b.rotation.z=-.05;
   pp.forEach((o,i)=>{const u=((t-t3)*.75+i/16)%1;o.visible=t>t3+.25+u*.2;o.position.set(.7+u*4.2,4.1+Math.sin(u*3.1+rnd(i)*2)*1.3-u*u*2.6,2.2+(rnd(i*3)-.5)*2);o.rotation.set(t*4*rnd(i),t*5*rnd(i*3),i);o.scale.set(.42,.56,.03)});
   ks.forEach((k,i)=>{const u=cl((t-tPro+.2-i*.35)/2.0);k.root.visible=u>0;k.root.position.set(lerp(4.6,[-.1,1.15,2.55][i],u),0,[3.4,1.9,3.0][i]);k.root.rotation.y=u<1?-1.35:lerp(-1.35,-.2,1);k.walk(t*12,u<1?1:0);k.pose(u<1?{lx:Math.sin(t*12)*.6,rx:-Math.sin(t*12)*.6}:{lz:.7,le:-1.6,rz:.7,re:-1.6,lx:-.4,rx:-.4});idle(k,t,{brow:B?.9:0,hood:B?.05:.4,lx:-.6,mw:.7},i);
     at(qs[i],pop(t,tTudo+.35+i*.2,.3));qs[i].position.set([-.1,1.15,2.55][i],[4.75,5.6,4.95][i]+Math.sin(t*4+i)*.07,[3.4,1.9,3.0][i]);qs[i].rotation.z=[.1,-.1,.08][i]});
   return{rng:10,cam:[[t3,-.3,4.5,23.6,-.1,4.0,0],[tTudo,.2,4.5,23.4,.1,4.0,0],[t4,.6,4.3,21.8,.35,3.9,0]]}}}},
// ================= 4. A LISTA: CARLA E DIEGO
{t0:t4,bg:'#151233',build(s){rig(s,{pos:[-2.5,13,14],tgt:[0,2.5,0]});floor(s,'#1f4a54');city(s,{c:'#1a1838'});const mo=motes(s);
  const L=painel(s,6.3,4.9,{y:4.85,z:-1.8});const r=human();s.add(r.root);const c=carla(),d=diego();s.add(c.root,d.root);const pf=[puff(s,.1,1.5,2.4,.9),puff(s,2.2,1.5,2.4,.9)];const hs=[...Array(8)].map(()=>heart(s,.07));
  const p1=phoneProp(c.arm[1].el,1.3),p2=phoneProp(d.arm[1].el,1.3);for(const p of[p1,p2]){p.position.set(0,-1.05,.36);p.rotation.x=-1.2}
  return(t,{e})=>{mo.at(t);const foco=t>=tCa&&t<tDi?0:t>=tDi&&t<tPag?2:null;const N=t>=tNun;
   L.tx.draw((g,W,H)=>lista(g,W,H,t,{foco,selo:pop(t,tPag,.3),zero:N?1:0,tz:tNun+.05}));L.position.y=4.85+(1-out(t,t4-.1,.4))*5;L.rotation.x=-.03;
   r.root.scale.setScalar(.5);r.root.position.set(-2.35,0,2.4);r.root.rotation.y=.3;talk(r,t,e,N?{lz:.9,lx:-.5,le:-1.9,rz:.9,rx:-.5,re:-1.9}:{lz:.2,lx:-.4,le:-1,rz:1.4+.2*Math.sin(t*4),rx:-.4,re:-.4,rf:true},{brow:N?.9:.4,ang:N?-.25:0,lx:.5,ly:N?-.4:.6});
   [[c,tCa,.1],[d,tDi,2.2]].forEach(([k,q,x],i)=>{at(k.root,pop(t,q+.05,.34)*.52);k.root.position.set(x,!N&&t>tPag?Math.abs(Math.sin(t*8+i))*.22:0,2.4);k.root.rotation.y=-.12;const hp=t>tPag&&!N;k.pose(hp?FEST:N?{rz:.2,rx:-1.0,re:-1.5,lz:.15}:{rz:2.3+.3*Math.sin(t*10),re:-.4,lz:.2});idle(k,t,N?{brow:.4,ang:-.3,ly:-1,hx:.18,mw:.7}:{brow:.8,mouth:.5},i);pf[i].at(t,q+.02);[p1,p2][i].visible=N});
   hs.forEach((h,i)=>{const u=t-tGos-i*.07;h.visible=u>0&&u<1.0&&!N;h.position.set([.1,2.2][i%2]+(rnd(i)-.5)*1.4,3.1+u*2.2,2.7);h.scale.setScalar(Math.max(.01,pop(u,0,.2)*(1-sm(u,.7,1))));h.rotation.y=u*4});
   return{rng:10,shake:N?Math.exp(-(t-tNun)*7)*.5:0,cam:[[t4,-.4,4.7,25.4,0,4.1,0],[tCa,.1,4.7,23.8,.05,4.15,0],[tPag,.3,4.7,23.2,.05,4.15,0],[t5,.1,4.6,22.2,.1,4.1,0]]}}}},
// ================= 5. SUMIRAM PORQUE NINGUEM CHAMOU
{t0:t5,bg:'#14173a',build(s){rig(s,{pos:[0,13,14],tgt:[0,2,0]});floor(s,'#262e4e');city(s,{c:'#1a1f42'});beam(s,-2,-3.5,.05,{a:.18});beam(s,2,-3.5,-.05,{a:.18});const mo=motes(s);
  const c=carla(),d=diego();for(const k of[c,d]){k.root.scale.setScalar(.84);s.add(k.root)}const ps=[c,d].map(k=>{const p=phoneProp(k.arm[k===c?0:1].el,1.4);p.position.set(0,-1.05,.36);p.rotation.x=-1.2;return p});
  const b1=[balao(s,2.6,['Adorei!'],{h:1.0,fs:52,...verde}),balao(s,2.6,['Eu voltaria!'],{h:1.0,fs:40,...verde})],b2=[balao(s,2.9,['nenhuma','mensagem...'],{h:1.5,fs:36,lh:50}),balao(s,2.9,['ninguém','me chamou'],{h:1.5,fs:39,lh:50})];const hs=[...Array(8)].map(()=>heart(s,.08));
  return(t,{e})=>{mo.at(t);const B=t>=tSum;[c,d].forEach((k,i)=>{const x=i?1.65:-1.65;k.root.position.set(x,0,.8);k.root.rotation.y=i?-.2:.2;ps[i].visible=B;
     k.pose(B?(i?{rz:.2,rx:-1.0,re:-1.5,lz:.15}:{lz:.2,lx:-1.0,le:-1.5,rz:.15}):i?{rz:2.2+.2*Math.sin(t*8),re:-.4,lz:.4,le:-1}:{lz:.6,lx:-.7,le:-1.6,rz:.6,rx:-.7,re:-1.6});
     idle(k,t,B?{brow:.5,ang:-.35,ly:-1,hx:.2,mw:.65,hood:.3}:{brow:.8,mouth:.35+.3*Math.sin(t*12+i*2),lx:i?-.4:.4},i);
     at(b1[i],B?0:pop(t,t5+.1+i*.35,.32));b1[i].position.set(x*.97,6.35+(i?-.0:.25)+Math.sin(t*3+i)*.05,1);b1[i].rotation.z=i?-.04:.04;at(b2[i],B?pop(t,tSum+.08+i*.45,.32):0);b2[i].position.set(x*.98,6.45+Math.sin(t*2+i)*.05,1);b2[i].rotation.z=i?-.03:.03});
   hs.forEach((h,i)=>{const u=((t-t5)*.8+i*.125)%1;h.visible=!B;h.position.set((i%2?1.65:-1.65)+(rnd(i)-.5)*2.4,3+u*2.6,2);h.scale.setScalar(Math.sin(u*3.14)+.01);h.rotation.y=t*2+i});
   return{rng:9,cam:[[t5,.2,4.5,23.8,0,4.1,0],[tSum-.02,-.1,4.5,22.6,0,4.1,0],[tSum,0,4.4,22.8,0,4.15,0,1],[t6,0,4.4,20.8,0,4.2,0]]}}}},
// ================= 6. O SISTEMA SEPARA
{t0:t6,bg:'#13203a',build(s){rig(s,{pos:[-2.5,13,14],tgt:[0,2.5,0]});floor(s,'#1f5a44');city(s,{c:'#152238'});beam(s,3,-6,-.16,{c:'#8dffc0',a:.18});const mo=motes(s);
  const L=painel(s,6.3,4.9,{y:4.85,z:-1.8,c:'#1fa85a'});const r=human();s.add(r.root);const m=jan();s.add(m.root);
  const lp=grp(s);{const a=new THREE.Mesh(new THREE.TorusGeometry(.75,.12,10,30),lam({color:'#ffc62e'}));lp.add(a);lp.add(new THREE.Mesh(new THREE.CircleGeometry(.7,28),new THREE.MeshBasicMaterial({color:'#bfffe0',transparent:true,opacity:.2})));const b=box(lp,.22,1.3,.22,'#8a5a12',.85,-1.1,0);b.rotation.z=.65}
  const tg=balao(s,3.9,['HORA DE CHAMAR'],{h:.85,fs:37,bg:'#ff7a3c',c:'#fff',edge:'#a8431a'});
  return(t,{e})=>{mo.at(t);const sc=cl((t-tOl)/(tSep-tOl+.1)),se=sm(t,tSep+.1,tSep+.75);L.tx.draw((g,W,H)=>lista(g,W,H,t,{tit:'SISTEMA LENDO A LISTA',scan:t>tOl?sc:0,sep:se}));L.rotation.x=-.03;
   at(lp,pop(t,tOl-.1,.25)*(1-sm(t,tSep+.05,tSep+.2)));lp.position.set(2.2+Math.sin(t*5)*.15,lerp(6.3,2.9,sc),.2);
   r.root.scale.setScalar(.52);r.root.position.set(-2.2,0,2.4);r.root.rotation.y=.35;talk(r,t,e,se>.3?{lz:.9,lx:-.4,le:-1.5,rz:1.3,rx:-.4,re:-.4}:{lz:.15,lx:-.4,le:-1,rz:.7,rx:-.7,re:-1.4},{brow:.6,lx:.5,ly:.6});
   m.root.scale.setScalar(.62);m.root.position.set(2.2,0,2.4);m.root.rotation.y=-.3;m.up(t,{open:se>.2,happy:se>.6,hop:se>.6,al:se>.2?2.2:.4,ar:se>.2?2.2:1.2});
   at(tg,pop(t,tSep+.75,.32)*.95);tg.position.set(.55,2.75,.9);tg.rotation.z=-.02+Math.sin(t*3)*.01;
   return{rng:10,fl:(1-sm(t,t6,t6+.25))*.6,cam:[[t6,.3,4.7,25,0,4.1,0],[tSep,.2,4.7,23.4,.05,4.15,0],[t7,-.1,4.7,22.4,0,4.15,0]]}}}},
// ================= 7. A MENSAGEM CERTA
{t0:t7,bg:'#171336',build(s){rig(s,{pos:[-3.5,13,13],tgt:[0,2.5,0],hi:1.35});floor(s,'#2b264a');city(s,{c:'#201a40'});beam(s,.5,-5,.05,{r:4.4,a:.2,c:'#c9ffe0'});const mo=motes(s);
  const p=phone(s,6.7,{x:1.0,y:3.45,z:-.6,k:.72});p.rotation.y=-.1;const r=human();s.add(r.root);const c=carla();s.add(c.root);const mn=mao(s);const pf=puff(s,2.6,1.2,2.9,.9),cf=confetti(s,90);
  const tg=['NOME','SERVIÇO','HORÁRIOS'].map(x=>card(s,2.1,.62,(g,W,H)=>{g.fillStyle='#ffc62e';g.fillRect(0,0,W,H);T(g,'✓ '+x,W/2,H/2+3,27,'#3a2c05','center',900)},{em:.35,d:.16,edge:'#a87a10'}));
  const M=[{w:'s',t:t7+.12,l:['Oi, Carla! 👋'],f:1,z:42},{w:'s',t:tSe-.05,l:['Sua última limpeza','de pele foi em','outubro. Bora','marcar a próxima?']},{w:'s',t:tDo+.05,l:['Tenho livre:'],b:['Qui 07/01, 14h','Sáb 09/01, 10h'],s:1,st:tTo+.42},{w:'s',t:tPr,l:['✅ Marcado!','Sáb 09/01, 10h'],f:1,z:40}];
  const B1=[{w:'s',t:tNo-.75,l:['Faz um tempinho,','né? 😊']}];
  return(t,{e})=>{mo.at(t);const ty=y=>p.position.y+3.25-y/1024*6.5;p.tx.draw((g,W,H)=>chat(g,W,H,t,M,{sub:'mensagem automática'}));
   r.root.scale.setScalar(.8);r.root.position.set(-1.95,0,.7);r.root.rotation.y=.3;const F=t>tPr;talk(r,t,e,F?{lz:2.5,le:-.35,rz:.9,rx:-.5,re:-1.6}:t>tNo?{lz:.7,lx:-.5,le:-1.5,rz:.8+.1*Math.sin(t*4),rx:-.6,re:-1.2}:{lz:.15,lx:-.3,le:-1,rz:1.0,rx:-.6,re:-.8,rf:true},{brow:F?1:.5,lx:.6,hood:.1});
   [tNo,tSe,tDo].forEach((q,i)=>{at(tg[i],pop(t,q+.05,.3));tg[i].position.set(-1.98,7.05-i*.76+Math.sin(t*2.6+i)*.03,1);tg[i].rotation.z=[.03,-.03,.02][i]});
   at(c.root,pop(t,tTo+.02,.34)*.46);pf.at(t,tTo);c.root.position.set(2.62,F?Math.abs(Math.sin(t*8))*.25:0,2.9);c.root.rotation.y=-.4;c.pose(F?FEST:{rz:.3,rx:-1.4,re:-.9,rf:true});idle(c,t,{brow:.8,mouth:F?.7:.2,lx:-.5},2);cf.at(t,tPr,1,4.5,1.2,1.1);
   const q=tTo+.42,k=win(t,q-.42,q+.3,.14),d=win(t,q-.06,q+.12,.05);at(mn,k*.8);mn.position.set(p.position.x+.5+(1-k)*1.2,ty(679)-.05-(1-k)*1.5,.65-d*.35);mn.rotation.z=.25;
   return{rng:9,cam:[[t7,.1,4.5,25.0,.05,4.0,0],[tSe,.15,4.4,23.6,.05,4.0,0],[tTo+.2,.4,4.3,22.0,.2,3.9,0],[tG,.1,4.4,23.2,.1,3.95,0]]}}}},
// ================= 7b. JANEIRO GANHOU UM HORARIO
{t0:tG,bg:'#2a1d2c',build(s){rig(s,{pos:[2.5,13,14],tgt:[0,3,0],key:'#ffdca8'});sala(s,'#3a2740');const C=painel(s,6.3,4.9,{y:4.75,z:-1.8});const m=jan(),c=carla(),r=human();s.add(m.root,c.root,r.root);const cf=confetti(s,90);
  return(t,{e})=>{C.tx.draw((g,W,H)=>cal(g,W,H,t,[[9,'CARLA','#8e4fc4',tG+.25]]));C.rotation.x=-.03;m.root.scale.setScalar(.7);m.root.position.set(.05,0,2.4);m.up(t,{peso:t>tG+.35,open:true,happy:true,hop:true});
   c.root.scale.setScalar(.52);c.root.position.set(2.45,Math.abs(Math.sin(t*8))*.25,2.4);c.root.rotation.y=-.3;c.pose(FEST);idle(c,t,{brow:1,mouth:.7},1);r.root.scale.setScalar(.52);r.root.position.set(-2.35,0,2.4);r.root.rotation.y=.3;talk(r,t,e,{lz:.3,lx:-.4,le:-1,rz:1.7,rx:-.3,re:-.3,rf:true},{brow:.9,lx:.5});cf.at(t,tG+.25,1.9,5.6,0,1);
   return{rng:10,cam:[[tG,.6,4.8,22.4,.2,4.2,0],[t8,0,4.7,23.6,0,4.1,0]]}}}},
// ================= 8. NAO E DISPARO / SO QUEM AUTORIZOU
{t0:t8,bg:'#1f1c40',build(s){rig(s,{pos:[2.5,13,14],tgt:[0,3,0]});sala(s,'#2c3158');const mo=motes(s);const r=human();s.add(r.root);
  const pp=card(s,3.4,3.9,(g,W,H)=>{g.fillStyle='#fdf6ea';g.fillRect(0,0,W,H);g.fillStyle='#4a4470';g.fillRect(0,0,W,120);T(g,'LISTA',W/2,38,44,'#fff','center',900);T(g,'COMPRADA',W/2,86,50,'#fff','center',900);for(let i=0;i<6;i++){rr(g,26,142+i*39,26,26,8,'#b9b2a4');rr(g,66,148+i*39,W-100-(i%3)*44,15,7,'#cfc3ae')}},{em:.3,d:.14,edge:'#c9b48a'});
  const xx=grp(pp,0,-.1,.25);for(const a of[-1,1]){const b=box(xx,.5,4.2,.22,'#e8352a');b.rotation.z=a*.7}
  const g2=grp(s),c=carla(),d=diego();g2.add(c.root,d.root);const ok=[['JÁ É CLIENTE',tSo+.25],['AUTORIZOU',tAut]].map(([x])=>card(g2,4.6,1.05,(g,W,H)=>{g.fillStyle='#d9f5df';g.fillRect(0,0,W,H);rr(g,14,14,H-28,H-28,16,'#1fae5a');T(g,'✓',H/2,H/2+3,62,'#fff','center',900);T(g,x,H+8,H/2+4,50,'#12351f','left',900)},{em:.4,d:.18,edge:'#1a8f49'}));const hs=[...Array(6)].map(()=>heart(g2,.07));
  return(t,{e})=>{mo.at(t);const A=t<tSo;r.root.visible=pp.visible=A;g2.visible=!A;const sl=ate('comprada')-.45;
   r.root.position.set(-1.55,0,1.6);r.root.rotation.y=.22;if(A)talk(r,t,e,t>sl?{lz:1,lx:-.4,le:-1.5,rz:1.2,rx:-.5,re:-.6}:{lz:.2,lx:-.8,le:-1.5,lf:true,rz:1.15,rx:-.5,re:-.4},{hy:win(t,t8,t8+1,.15)*Math.sin(t*15)*.24,brow:.2,ang:.15,lx:.4,hood:.2});
   at(pp,A?pop(t,t8+.05,.34)*.92:0);pp.position.set(1.5,4.6+Math.sin(t*2.4)*.05,.3);pp.rotation.set(0,-.14,.04+(t>sl+.18?Math.exp(-(t-sl-.18)*6)*Math.sin(t*50)*.1:0));const q=cl((t-sl)/.18);xx.visible=q>0;xx.scale.setScalar(lerp(2.6,.9,q*q));
   [c,d].forEach((k,i)=>{k.root.scale.setScalar(.78);k.root.position.set(i?1.55:-1.55,0,1.2);k.root.rotation.y=i?-.15:.15;const h=sm(t,tAut-.1,tAut+.1);k.pose(i?{rz:.3+2.1*h,re:-.35,lz:.3,le:-1}:{lz:.3+2.1*h,le:-.35,rz:.3,re:-1});idle(k,t,{brow:.7,mouth:.3+.3*h},i)});
   ok.forEach((o,i)=>{at(o,A?0:pop(t,[tSo+.25,tAut][i],.32)*.95);o.position.set(0,[7.0,5.85][i]+Math.sin(t*2.4+i)*.04,.3);o.rotation.z=[-.02,.02][i]});
   hs.forEach((h,i)=>{const u=t-tAut-.2-i*.08;h.visible=u>0&&u<1.2;h.position.set((rnd(i)-.5)*5,3+u*2,2.4);h.scale.setScalar(Math.max(.01,pop(u,0,.2)*(1-sm(u,.8,1.2))));h.rotation.y=u*4});
   return{rng:10,shake:A&&t>sl+.18?Math.exp(-(t-sl-.18)*7)*.9:0,cam:[[t8,-.1,4.5,21.8,0,4.0,0],[tSo-.02,.2,4.5,20.6,.1,4.05,0],[tSo,.3,4.6,24,0,4.15,0,1],[t9,-.1,4.6,22.6,0,4.15,0]]}}}},
// ================= 9. TRES COISAS PRA ANOTAR HOJE
{t0:t9,bg:'#2a1d2c',build(s){rig(s,{pos:[-3,12,13],tgt:[0,4,0],key:'#ffdca8'});sala(s,'#3a2740');const mo=motes(s);const r=human();s.add(r.root);
  const P=painel(s,5.9,4.6,{y:4.9,z:-1.2,c:'#7a2a26'});const cn=grp(s);box(cn,.22,1.9,.22,'#2f62c9',0,1.05,0);box(cn,.22,.3,.22,'#e8c79a',0,.02,0);box(cn,.22,.3,.22,'#e06a7a',0,2.1,0);const m=jan();s.add(m.root);
  const I=[['1','NOME','Carla'],['2','ÚLTIMO SERVIÇO','Limpeza de pele'],['3','ÚLTIMA VISITA','14 de outubro']];
  return(t,{e})=>{mo.at(t);const A=t<tAno;const k=out(t,tAno-.1,.35);P.visible=!A;P.position.y=lerp(10,4.9,k);P.rotation.x=-.04;
   P.tx.draw((g,W,H)=>{g.fillStyle='#f6ecd6';g.fillRect(0,0,W,H);g.fillStyle='#d8dfe8';for(let i=0;i<9;i++)g.fillRect(0,100+i*100,W,3);g.fillStyle='#e7a79a';g.fillRect(150,0,4,H);
     I.forEach(([n,a,b],i)=>{const y=30+i*298,q=tI[i],on=t>q-.05,z=pop(t,tAno+.15+i*.12,.3);g.save();g.translate(80,y+110);g.scale(z,z);g.fillStyle=on?'#1fae5a':'#c4301f';g.beginPath();g.arc(0,0,58,0,7);g.fill();T(g,on?'✓':n,0,5,74,'#fff','center',900);g.restore();
       if(on){const u=cl((t-q+.05)/.3);T(g,a.slice(0,Math.ceil(a.length*u)),190,y+76,82,'#1d1826','left',900);g.font='italic 700 70px Inter';g.fillStyle='#2c3f9a';g.textAlign='left';g.textBaseline='middle';g.fillText(b.slice(0,Math.ceil(b.length*cl((t-q-.2)/.35))),190,y+176)}else{rr(g,190,y+52,560,40,20,'#e3d5ba');rr(g,190,y+150,420,34,17,'#e9ddc6')}})});
   r.root.scale.setScalar(A?1:.52);r.root.position.set(A?0:-2.25,0,A?1.6:2.6);r.root.rotation.y=A?0:.3;talk(r,t,e,A?{lz:.75,lx:-.55,le:-1.5,rz:.75,rx:-.55,re:-1.5}:{lz:.15,lx:-.4,le:-1,rz:1.4+.2*Math.sin(t*5),rx:-.4,re:-.4,rf:true},{brow:A?.9:.5,lx:A?0:.5,ly:A?0:.6});
   m.root.scale.setScalar(.62);m.root.position.set(A?-9:2.25,0,2.6);m.root.rotation.y=-.3;m.up(t,{open:t>tI[0],happy:t>tI[2],hop:t>tI[2],al:.6,ar:1.6});
   let j=-1;tI.forEach((q,i)=>{if(t>q-.15)j=i});at(cn,A?0:pop(t,tI[0]-.3,.25)*.8);const jj=Math.max(0,j),u=cl((t-tI[jj])/.6);cn.position.set(lerp(-1.7,1.6,u),4.9+2.3-(30+jj*298+(u<.5?90:190))/200,-.6);cn.position.y+=Math.sin(t*38)*.05*(u<1?1:0);cn.rotation.z=-.5;
   return{rng:10,cam:[[t9,.2,4.7,17.6,0,4.35,1.6],[tAno-.02,-.1,4.7,16.4,0,4.4,1.6],[tAno,-.3,4.7,24.4,0,4.2,0,1],[t10,.3,4.7,22.6,.05,4.25,0]]}}}},
// ================= 10. NAO E CLIENTE NOVO. E QUEM JA COMPROU
{t0:t10,bg:'#1b1a4d',build(s){rig(s,{pos:[2.5,13,14],tgt:[0,2.5,0]});floor(s,'#29284a');city(s,{c:'#1b1940'});lights(s,8.4,-2.9,13);const mo=motes(s);
  const r=human();s.add(r.root);const k=gente(3);s.add(k.root);k.root.scale.setScalar(.84);const nv=balao(s,3.0,['CLIENTE','NOVO'],{h:1.6,fs:56,lh:62,bg:'#cfd6f5',c:'#2b2740',edge:'#7f89b8'});const xx=box(s,3.6,.32,.25,'#e8352a');
  const C=painel(s,6.3,4.9,{y:4.75,z:-1.8});const N=[['CARLA','#8e4fc4'],['DIEGO','#2f7fc4'],['NINA','#d9981a'],['TÉO','#3f8f6b'],['LIA','#c0506e']];const F=[[9,'CARLA','#8e4fc4',0]];[7,14,20,5,28,12,22,16,26,8,19,30,13,6,23,15,27,21,29].forEach((d,i)=>F.push([d,['DIEGO','NINA','TÉO','LIA','BIA','RUI','ANA','LEO','IVO','EVA','GIL','DUDA','CAIO','BRUNO','MARA','SARA','JOÃO','IARA','DAVI'][i],N[(i+1)%5][1],tPrec+.1+i*.075]));
  const cs=[carla(),diego(),gente(2),gente(1)];cs.forEach(c=>s.add(c.root));const m=jan();s.add(m.root);const cf=confetti(s,110);const hs=[...Array(8)].map(()=>heart(s,.07));
  return(t,{e})=>{mo.at(t);const A=t<tPrec;r.root.visible=k.root.visible=A;C.visible=!A;
   r.root.position.set(-1.6,0,1.4);r.root.rotation.y=.25;if(A)talk(r,t,e,t>tEn?{lz:1,lx:-.4,le:-1.5,rz:1,rx:-.4,re:-1.5}:{lz:.2,lx:-.8,le:-1.5,lf:true,rz:1.0,rx:-.5,re:-.6},{hy:win(t,t10,t10+.9,.15)*Math.sin(t*14)*.22,brow:.5,lx:.5});
   k.root.position.set(1.7,0,.6);k.root.rotation.y=-.3;k.pose({rz:.3,lz:.3,re:-.3});idle(k,t,{brow:.6,lx:-.5,mw:.7},3);at(nv,A?pop(t,t10+.3,.32):0);nv.position.set(1.5,6.2+Math.sin(t*3)*.05,1);nv.rotation.z=-.03;const x=out(t,Q('novo')+.1,.2);xx.visible=A&&x>0;xx.scale.set(3.0*x+.01,.3,.25);xx.position.set(1.5,6.2,1.35);xx.rotation.z=.22;
   if(!A)C.tx.draw((g,W,H)=>cal(g,W,H,t,F));C.rotation.x=-.03;
   cs.forEach((c,i)=>{const u=sm(t,tPrec+i*.12,tPrec+.65+i*.12),X=[-2.55,2.55,-1.4,1.4][i];c.root.visible=!A;c.root.scale.setScalar(.5);c.root.position.set(lerp(X<0?-6:6,X,u),u>=1?Math.abs(Math.sin(t*8+i))*.2:0,i<2?2.2:2.9);c.root.rotation.y=u<1?(X<0?1.4:-1.4):(X<0?.25:-.25);c.walk(t*15,u<1?1:0);c.pose(u<1?{lx:Math.sin(t*15)*.6,rx:-Math.sin(t*15)*.6}:FEST);if(u>=1)c.root.position.y=Math.abs(Math.sin(t*8+i))*.2;idle(c,t,{brow:.9,mouth:.6},i)});
   m.root.visible=!A;m.root.scale.setScalar(.78);m.root.position.set(0,0,2.4);m.up(t,{peso:true,open:true,happy:true,hop:true});cf.at(t,tPrec+.9,0,4.5,1,1.3);
   hs.forEach((h,i)=>{const u=((t-tPrec)*.8+i*.125)%1;h.visible=!A&&t>tPrec+.6;h.position.set((rnd(i)-.5)*6,2.6+u*2.4,3);h.scale.setScalar(Math.sin(u*3.14)*.9+.01);h.rotation.y=t*2+i});
   return{rng:10,cam:[[t10,-.1,4.5,22.6,0,4.0,0],[tPrec-.02,.1,4.5,21.2,.05,4.05,0],[tPrec,.5,4.8,25.4,0,4.1,0,1],[t11,-.1,4.7,23,0,4.15,0]]}}}},
// ================= 11. CTA
{t0:t11,bg:'#17153a',build(s){rig(s,{pos:[2.5,13,14],tgt:[0,3,0]});floor(s,'#2a2b49');city(s);lights(s,9.6,-3,12);beam(s,0,-4.5,0,{r:4,a:.22});const mo=motes(s);const r=human();s.add(r.root);const m=jan();m.root.scale.setScalar(.5);s.add(m.root);
  const cx=grp(s);const tx=tex(1000,300);const f=new THREE.Mesh(new THREE.PlaneGeometry(4.3,1.29),new THREE.MeshBasicMaterial({map:tx,color:new THREE.Color(.68,.68,.68)}));f.position.z=.12;cx.add(f);box(cx,4.3,1.29,.22,'#c9b48a');const cf=confetti(s,120);const hs=[...Array(7)].map((_,i)=>heart(s,.05+.025*rnd(i)));const pf=puff(s,1.65,3.9,3.2,.8);
  const a0=Q('janeiro',5),te=a0+.7;
  return(t,{e})=>{mo.at(t);const n=t<a0?0:Math.min(7,1+Math.floor((t-a0)/.075)),sent=t>te;
   tx.draw((g,W,H)=>{g.fillStyle='#fffaf0';g.fillRect(0,0,W,H);g.fillStyle=igGrad(g,W,H);g.beginPath();g.arc(110,150,72,0,7);g.fill();g.fillStyle='#d9981a';g.beginPath();g.arc(110,150,60,0,7);g.fill();T(g,'🙂',110,156,70,'#fff','center');
     if(!sent)T(g,'JANEIRO'.slice(0,n)+(Math.floor(t*4)%2?'|':''),204,154,108,'#17130f','left',900);else{T(g,'você',206,74,38,'#8c8577','left',700);T(g,'JANEIRO',204,176,108,'#17130f','left',900)}
     rr(g,790,96,186,108,54,sent?'#1fae5a':'#3d7bff');T(g,sent?'✓':'Enviar',883,152,sent?70:42,'#fff','center',900)});
   at(cx,pop(t,t11+.04,.36)*.98);cx.position.set(.1,2.62+Math.sin(t*2.4)*.04+(sent?win(t,te,te+.3,.12)*.18:0),3);cx.rotation.set(-.05,Math.sin(t*1.6)*.05,-.02);
   r.root.position.set(-.45,0,.6);const pt=t<te+.3||(t>tNeg-1.1&&t<tNeg+.4);const wv=sm(t,tNeg+.5,tNeg+.8);let a=pt?{lz:.35,lx:-1.0+.18*Math.sin(t*9),le:-.55,rz:.35,rx:-1.0+.18*Math.sin(t*9),re:-.55,lf:true,rf:true}:{lz:.8,lx:-.5,le:-1.5,rz:.8,rx:-.5,re:-1.5};if(wv>0)a=mixp(a,{rz:.2,rx:-.5,re:-1.2,lz:2.65+.25*Math.sin(t*11),lx:-.15,le:-.25},wv);
   talk(r,t,e,a,{brow:.6,hood:.1,ly:pt&&t<te?-.6:0,smirk:wv*.09});
   m.root.visible=t>te;m.root.position.set(1.65,3.24+(1-pop(t,te,.4))*2.5,3);const fz=t>tNeg+.3;m.up(t,{happy:t<te+1||fz,open:t<te+1||fz,hop:t<te+1,al:.5,ar:fz?2.3+.3*Math.sin(t*12):1.6});m.root.rotation.y=-.3;pf.at(t,te-.03);cf.at(t,te,.2,4.6,-.9,1.35);
   hs.forEach((h,i)=>{const u=t-te-.05-i*.26;h.visible=u>0&&u<1.7;h.position.set(-2.4+(rnd(i)-.5)*1.1,3.6+u*2.4,1.6);h.scale.setScalar(Math.max(.01,pop(u,0,.25)*(1-sm(u,1.2,1.7))));h.rotation.y=Math.sin(u*5+i)*.6});
   return{rng:9,cam:[[t11,.3,4.5,20.6,.1,3.75,1],[te+1,0,4.5,19.6,.15,3.75,1],[fim,-.2,4.5,18.9,.15,3.78,1]]}}}}
];
const cta=Q('janeiro',5),sl=ate('comprada')-.45;
export const sons=[['pop',.1,.6],['whoosh',tV-.08,.45],['pop',tV+.14,1.1],['slam',tP+.18,.85],['poof',tP+.2,.8],
 ['whoosh',t2-.08,.4],...[0,1,2,3,4,5,6].map(i=>['pop',t2+.12+i*.16,.6]),['win',tDez+.02,.35],['poof',tJan,1.2],['buzz',tJan+.15,.3],['pop',tCul,1],
 ['whoosh',t3-.05,.45],['pop',tAn-.03,1.1],['pop',tPro-.03,1.1],...[0,1,2].map(i=>['pop',tTudo+.37+i*.2,.8]),
 ['whoosh',t4-.1,.5],['poof',tCa+.03,.8],['pop',tCa+.07,1],['poof',tDi+.03,.8],['pop',tDi+.07,1],['pop',tPag+.02,1.1],['pop',tGos,1],['slam',tNun+.02,.6],
 ['pop',t5+.12,1],['pop',t5+.47,1],['whoosh',tSum-.06,.35],['pop',tSum+.1,1],['pop',tSum+.55,1],
 ['whoosh',t6-.1,.6],['whoosh',tOl,.4],['whoosh',tSep+.1,.5],['pop',tSep+.77,1.2],
 ['pop',t7+.14,1.2],['pop',tNo+.07,1],['pop',tSe+.02,1.1],['pop',tDo+.07,1.1],['poof',tTo,.6],['pop',tTo+.42,1.3],['win',tPr,.7],['slam',tG+.27,.4],['pop',tG+.27,1.2],
 ['whoosh',t8-.08,.4],['pop',t8+.08,.9],['slam',sl+.16,.85],['pop',tSo+.27,1.1],['pop',tAut+.02,1.2],
 ['whoosh',t9-.08,.4],['whoosh',tAno-.1,.4],...tI.map(q=>['pop',q,1.2]),
 ['whoosh',t10-.08,.35],['pop',t10+.32,1],['slam',Q('novo')+.12,.5],['whoosh',tPrec-.08,.5],...[...Array(10)].map((_,i)=>['pop',tPrec+.12+i*.15,.45]),['win',tPrec+.9,.5],
 ['pop',t11+.06,1],...[0,1,2,3,4,5,6].map(i=>['pop',cta+i*.075,.55]),['win',cta+.7,.55]];
