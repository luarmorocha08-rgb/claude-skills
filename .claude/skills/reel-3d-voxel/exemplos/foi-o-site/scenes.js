import {THREE,cl,lerp,sm,out,pop,win,rnd,noise,lam,glow,grp,box,Vox,human,mixp,site,tex,card,rr,T,igGrad,cam as ig,heart,puff,cloud,confetti,beam,city,lights,motes,floor,rig} from './lib.js';
import {CL,talk,idle,at,phoneProp,S2,reel,perfil,phone,shop} from './pecas.js';

export const titles=[[0,'ELE TE ACHOU NO INSTAGRAM'],[2.06,'E FECHOU COM O CONCORRENTE'],[3.66,'NÃO FOI O PREÇO'],[4.7,'FOI O SITE'],[5.74,'O CAMINHO DO CLIENTE'],[7.52,'22H: ELE QUER RESOLVER AGORA'],[11.6,'3 COISAS QUE ELE PROCURA'],[14.86,'O QUE ELE ENCONTRA'],[21.98,'ELE NÃO RECLAMA. ELE SOME.'],[25.74,'O PRÓXIMO TEM SITE'],[27.34,'A PRIMEIRA TELA QUE VENDE'],[32.84,'30 SEGUNDOS DEPOIS'],[34.84,'NÃO É SOBRE SITE BONITO'],[36.92,'3 PERGUNTAS ANTES DE ROLAR'],[43.38,'FALTOU UMA? PERDEU.'],[45.26,'INSTAGRAM ATRAI'],[46.6,'SITE FECHA'],[47.82,'UM NÃO SUBSTITUI O OUTRO'],[49.4,'SÓ UM TRABALHA DE MADRUGADA'],[51.68,'COMENTA “SITE”']];

export const scenes=[
// ================= 1. GANCHO
{t0:0,build(s){rig(s,{pos:[2,13,13],tgt:[1,1.5,0]});floor(s,'#2a2b49');city(s);beam(s,-1.5,-3.2,.12);beam(s,7,-3.6,-.14,{c:'#ffd9a0'});const mo=motes(s);
  shop(s,-2.9,-3.8,{w:'#4b4a68',wd:'#403f5c',tr:'#33324c',a1:'#6b6a86',a2:'#565573',name:'SEU NEGÓCIO',sb:'#3a3954',sc:'#a9a7c4',on:false,fs:58});
  shop(s,7.1,-3.8,{w:'#a8543a',wd:'#94462f',tr:'#5e2a22',a1:'#ffb347',a2:'#f6ead6',name:'CONCORRENTE',sb:'#fff1d0',sc:'#8c2f1c',on:true,fs:58});
  const r=human();s.add(r.root);const c=human(CL);c.root.scale.setScalar(.84);s.add(c.root);const ph=phoneProp(c.arm[1].el,1.2);ph.position.set(0,-1.05,.36);ph.rotation.x=-1.2;
  const bub=card(s,1.55,1.55,(g,w,h)=>{g.fillStyle=igGrad(g,w,h);g.fillRect(0,0,w,h);ig(g,w/2,h/2,w*.56)},{glow:.9,d:.3,edge:'#a63a9a'});
  const hs=[0,1,2,3,4,5].map(i=>heart(s,.07+.035*rnd(i)));
  // plano 2: preco x site, longe do set
  const st=grp(s,0,0,14);const price=card(st,2.1,1.35,(g,w,h)=>{g.fillStyle='#f1e2bf';g.fillRect(0,0,w,h);T(g,'PREÇO',w/2,h*.3,34,'#6b5a3a','center');T(g,'R$',w/2,h*.67,68,'#17130f','center',900)},{edge:'#b79b62',d:.18});
  const pf=puff(s,1.55,5.0,15.6,1.0);
  const neon=grp(s,0,8.6,12.6);const nb=card(neon,4.7,1.75,(g,w,h)=>{g.fillStyle='#14321f';g.fillRect(0,0,w,h);g.strokeStyle='#5dffa0';g.lineWidth=7;g.strokeRect(14,14,w-28,h-28);T(g,'SITE',w/2,h/2+6,128,'#d9ffe8','center',900)},{glow:1.3,d:.35,edge:'#0f2618'});
  const r2=human();r2.root.position.set(-.4,0,14.6);s.add(r2.root);
  const tg=new THREE.SpotLight('#ffe6cf',330,40,.5,.6,1.7);tg.position.set(3,11,25);s.add(tg);tg.target.position.set(0,3,14);s.add(tg.target);
  return(t,{e})=>{mo.at(t);const A=t<3.66;r.root.visible=c.root.visible=A;r2.root.visible=neon.visible=!A;
   r.root.position.set(-1.7,0,1.2);r.root.rotation.y=.18+sm(t,2.05,2.6)*.5;const pt=sm(t,2.0,2.4);talk(r,t,e,mixp({lz:.2,lx:-.4,le:-1,rz:.9,rx:-.5,re:-.7},{lz:1.1,lx:-.3,le:-1.7,rz:1.25,rx:-.3,re:-.25},pt),{brow:.6*pt,ang:-.15*pt,lx:.7,hood:.15});
   const wk=sm(t,1.95,3.5),x=lerp(1.3,8.5,wk);const walking=t>1.95&&t<3.5;c.root.position.set(x,0,lerp(.9,-2.6,sm(t,2.4,3.5)));c.root.rotation.y=lerp(-.25,1.35,sm(t,1.85,2.2))+sm(t,3,3.4)*1.2;c.walk(t*13,walking?1:0);
   c.pose({rz:.15,rx:-1.0,re:-1.1,lz:.12,lx:walking?Math.sin(t*13)*.6:0,le:-.3});idle(c,t,{hx:.12*(1-pt),mouth:t>1.2&&t<2?.5:0,brow:.5,lx:.2,ly:-1*(1-pt)},2);
   bub.position.set(1.45,6.3+Math.sin(t*3)*.1,.7);bub.rotation.set(0,-.2+Math.sin(t*2)*.15,.06);at(bub,(t<.05?1:pop(t,-.3))*(1-sm(t,1.95,2.2)));
   hs.forEach((h,i)=>{const u=t-1.3-i*.09;h.visible=u>0&&u<1.3;h.position.set(1.3+(rnd(i)-.5)*2.2+Math.sin(u*5+i)*.15,4.3+u*2.6,1.5+rnd(i*3)*.6);h.scale.setScalar(Math.max(.01,pop(u,0,.25)*(1-sm(u,.8,1.3))));h.rotation.y=Math.sin(u*6+i)*.6});
   // plano 2
   const no=win(t,3.68,4.65,.12);const sl=t>=4.72;const drop=cl((t-4.72)/.2);
   talk(r2,t,e,sl?{lz:.95,lx:-.5,le:-1.5,rz:.95,rx:-.5,re:-1.5}:{lz:.12,lx:-.1,le:-.4,rz:.5,rx:-1.05,re:-.75,rf:true},{hy:no*Math.sin(t*15)*.28,brow:sl?1:-.3,ang:sl?-.1:.16,hood:sl?0:.3});
   price.position.set(1.55,5.0+Math.sin(t*4)*.06,1.3);price.rotation.z=-.1+Math.sin(t*5)*.05;at(price,pop(t,3.66,.3)*(t<4.34?1:0));pf.at(t,4.3);
   neon.position.y=(window.nUp||0)+lerp(12.5,6.75,drop*drop)+(sl&&t>4.92?Math.exp(-(t-4.92)*9)*Math.cos((t-4.92)*30)*.35:0);neon.rotation.z=t>4.92?Math.exp(-(t-4.92)*4)*Math.sin((t-4.92)*22)*.05:.05;
   return{shake:Math.exp(-Math.max(0,t-4.9)*7)*(t>4.9?1.1:0),rng:8,cam:[[0,-.2,4.1,25.4,-.05,3.75,0],[1.9,.1,4.1,24,.05,3.7,0],[3.15,6.6,4,25,6.9,3.7,-1],[3.66,6.8,4,24,7.2,3.8,-1],[3.67,.7,4.8,31.2,.25,4.35,14.5,1],[4.68,.5,4.8,30.4,.25,4.35,14.5],[4.72,0,4.3,33,0,4.65,14,1],[5.74,0,4.3,31.2,0,4.75,14]]}}}},
// ================= 2 e 3. PERFIL NO CELULAR
{t0:5.74,bg:'#171336',build(s){rig(s,{pos:[-3.5,13,13],tgt:[0,2.5,0]});floor(s,'#2b264a');city(s,{c:'#201a40'});beam(s,.5,-5,.05,{r:4.2,a:.2,c:'#d9c9ff'});const mo=motes(s);
  const p=phone(s,8.2,{x:.75,z:-1.6});p.rotation.y=-.12;const r=human();s.add(r.root);const c=human(CL);s.add(c.root);c.root.scale.setScalar(.62);
  const ck=card(s,2.5,1.15,(g,w,h)=>{g.fillStyle='#17151f';g.fillRect(0,0,w,h);T(g,'22:00',w/2,h/2+4,80,'#ffb648','center',900)},{glow:1.35,d:.35,edge:'#3a3450'});
  const mk=(a,ic)=>card(s,2.35,.98,(g,w,h)=>{g.fillStyle='#fff6e2';g.fillRect(0,0,w,h);g.fillStyle='#cf4425';g.fillRect(0,0,58,h);T(g,'?',29,h/2+4,60,'#fff4e2','center',900);T(g,a,70,h/2+3,32,'#17130f','left',900)},{em:.3,d:.16,edge:'#c9b48a'});
  const cs=[mk('PREÇO'),mk('HORÁRIO'),mk('ONDE')];
  // story, destaque, direct
  const st=grp(s);{const q=new THREE.Mesh(new THREE.TorusGeometry(1.15,.17,10,28),lam({vertexColors:false,color:'#f0386b',emissive:'#c0305f',emissiveIntensity:.7}));st.add(q);const d=new THREE.Mesh(new THREE.CylinderGeometry(.93,.93,.16,28),lam({color:'#f3dcc5'}));d.rotation.x=Math.PI/2;st.add(d);const f=card(st,1.25,.8,(g,w,h)=>{T(g,'24h',w/2,h/2+3,58,'#cf4425','center',900)},{d:.001,z:.1,em:.3});f.face.material.transparent=true;f.children[1].visible=false}
  const pf=puff(s,.7,6.1,1.2,1.35);
  const de=grp(s);{const d=new THREE.Mesh(new THREE.CylinderGeometry(1.2,1.2,.24,28),lam({color:'#8f897d'}));d.rotation.x=Math.PI/2;d.castShadow=true;de.add(d);const f=card(de,1.9,.9,(g,w,h)=>{T(g,'2023',w/2,h/2+3,66,'#2b2822','center',900)},{d:.001,z:.13,em:.12});f.face.material.transparent=true;f.children[1].visible=false;
    const wm=lam({color:'#d8d4e2'});for(let i=0;i<5;i++){const b=box(de,.025,1.15,.02,wm,.62+Math.sin(i*.4-.2)*-.1,.62,.16,false);b.rotation.z=.2+i*.36;b.position.set(.95-Math.sin(.2+i*.36)*.45,.95-Math.cos(.2+i*.36)*.45,.17)}for(let k=1;k<4;k++)for(let i=0;i<4;i++){const a=.38+i*.36,b=box(de,.02,.13*k,.02,wm,.95-Math.sin(a)*.3*k,.95-Math.cos(a)*.3*k,.18,false);b.rotation.z=a+1.57}}
  const dust=[...Array(26)].map((_,i)=>box(s,.09,.09,.09,'#a7a094',0,0,0,false));
  const dm=card(s,4.0,1.75,(g,w,h)=>{g.fillStyle='#fffaf0';g.fillRect(0,0,w,h);rr(g,24,18,w-70,66,30,'#3d7bff');T(g,'chama no direct!',46,53,34,'#fff');T(g,'enviado 22:04',28,h-62,24,'#8c8577','left',700);T(g,'resposta: amanhã 09:12',28,h-28,25,'#cf4425','left',800)},{em:.3,d:.2,edge:'#c9b48a'});
  return(t,{e})=>{mo.at(t);const B=t<14.86;
   p.tx.draw((g,W,H)=>{const k=sm(t,10.3,10.65);if(k<1){g.save();g.translate(-W*k,0);reel(g,W,H,t);g.restore()}if(k>0){g.save();g.translate(W*(1-k),0);perfil(g,W,H,t,{sc:t<11.2?0:t<14.9?(Math.sin((t-11.2)*1.9-1.57)+1)*330:(t<17.2?0:sm(t,17.1,17.5)*140)});g.restore()}});
   const s0=sm(t,7.3,8.1);r.root.position.set(lerp(-.35,-2.15,s0),0,lerp(4.2,1.9,s0));r.root.rotation.y=lerp(0,.3,s0);if(!B){r.root.position.set(-2.1,0,2.2);r.root.rotation.y=.34}
   const u=B?t:t;let a={},f={hood:.18};
   if(t<7.4){a={lz:.45,lx:-.6,le:-1.6,rz:.2,rx:-.9,re:-1.75,rf:true};f={brow:.5,hood:.12}}
   else if(B){const g=sm(t,7.4,7.8);a=mixp({lz:.2,lx:-.4,le:-1},{lz:.15,lx:-.3,le:-.9,rz:1.15,rx:-.55,re:-.35},g*(.7+.3*Math.sin(t*2.2)));f={lx:.5,brow:.2}}
   else if(t<15.8){a={lz:1,lx:-.4,le:-1.5,rz:1,rx:-.4,re:-1.5};f={brow:1,hood:.05}}
   else if(t<19.2){a={lz:.15,lx:-.3,le:-1,rz:1.35,rx:-.45,re:-.3};f={lx:.6,brow:t<17.2?.3:-.2}}
   else{a={lz:.1,lx:-1.1,le:-1.9,rz:.12,rx:-1.0,re:-1.9};f={ang:.16,brow:-.3,hood:.35,lx:.2,hz:.08}}
   talk(r,t,e,a,f);
   // cliente
   const ap=pop(t,7.75,.4);at(c.root,ap*.62);c.root.position.set(1.35,0,B?1.8:2.5);c.root.rotation.y=B?-2.75:-.35;
   const sad=!B?sm(t,16.8,17.3):0;c.pose(B?{rz:.3,rx:-2.3+Math.sin(t*7)*.22,re:-.3,lz:.2,le:-.5}:{rz:.3+.7*(1-sad),rx:-.3,re:-1.3*(1-sad)-.1,lz:.3+.7*(1-sad),lx:-.3,le:-1.3*(1-sad)-.1});idle(c,t,{hx:B?-.25:.22*sad,hy:B?.1:0,brow:.7-sad*.5,ang:-.28*sad,mouth:!B&&t<16.8?.3:0,mw:1-.3*sad},3);c.torso.rotation.x=sad*.1;
   ck.position.set(-1.75,7.1-(1-out(t,7.5,.3))*4+Math.sin(t*2.4)*.05,.2);ck.rotation.set(0,.2,-.05);at(ck,t<11.6?pop(t,7.52)*(1-sm(t,11.3,11.55)):0);
   [12.52,13.08,13.72].forEach((q,i)=>{const k=pop(t,q,.32);at(cs[i],B?k:0);cs[i].position.set([-1.55,1.2,.45][i],[7.3,6.2,5.05][i]-.4*(1-out(t,q,.4))+Math.sin(t*2.6+i*2)*.07,[1.3,1.9,1.6][i]);cs[i].rotation.set(0,[.12,-.12,.12][i],[-.07,.06,.05][i]+(1-Math.min(1,k))*.5)});
   at(st,!B&&t<16.86?pop(t,15.72,.36):0);st.position.set(.7,6.1+Math.sin(t*3)*.06,1.2);st.rotation.set(0,Math.sin(t*3)*.35,0);if(t>16.6)st.position.x+=Math.sin(t*90)*.05;pf.at(t,16.76);
   const dk=!B&&t<19.3?pop(t,17.2,.36)*(1-sm(t,19.1,19.3)):0;at(de,dk*1.05);de.position.set(.75,6.0+Math.sin(t*2)*.04,1.3);de.rotation.set(0,Math.sin(t*2)*.18,-.09+Math.sin(t*3)*.03);
   dust.forEach((d,i)=>{const q=((t-17.4)*.8+rnd(i))%1;d.visible=dk>.5&&t>17.4;d.position.set(.75+(rnd(i*3)-.5)*2.3+Math.sin(t*2+i)*.1,5.6-q*3.4,1.4+rnd(i*5)*.5);d.scale.setScalar(.11*(1-q)+.02)});
   const mk=!B?pop(t,19.28,.36):0;at(dm,mk*.9);dm.position.set(1.0,6.2+Math.sin(t*2.3)*.05,1.5);dm.rotation.set(0,-.1+Math.sin(t*1.7)*.06,.035);
   return{rng:9,cam:[[5.74,.3,4.6,20,-.1,3.95,3],[7.2,.15,4.6,19,-.1,4,3],[8.2,.3,4.3,26,-.1,4.1,0],[11.5,.1,4.4,25,-.1,4.15,0],[14.8,.2,4.5,24,-.1,4.3,0],[14.86,-1.6,4.8,24.4,-.3,4.35,1,1],[17.1,-1.0,4.8,23.6,-.25,4.35,1],[21.98,.6,4.8,22.6,-.2,4.4,1]]}}}},
// ================= 4. ELE SOME
{t0:21.98,bg:'#14173a',build(s){rig(s,{pos:[0,13,13]});floor(s,'#262e4e');city(s,{c:'#1a1f42'});beam(s,0,-5,0,{r:4,a:.17});const mo=motes(s);
  const L=phone(s,5.2,{x:-2.75,z:-1.6,k:.5}),P=phone(s,5.2,{x:2.75,z:-1.6});L.rotation.y=.3;P.rotation.y=-.3;const r=human();s.add(r.root);const c=human(CL);c.root.scale.setScalar(.66);s.add(c.root);
  const bell=card(s,3.5,1.1,(g,w,h)=>{g.fillStyle='#fffaf0';g.fillRect(0,0,w,h);rr(g,18,18,74,74,18,'#b9b2a4');T(g,'0',55,57,54,'#fff','center',900);T(g,'avisos',112,38,34,'#17130f','left',900);T(g,'ninguém te contou',112,76,23,'#8c8577','left',700)},{em:.3,d:.16,edge:'#c9b48a'});const pf=puff(s,2.2,2.2,.6,1);
  L.tx.draw((g,W,H)=>perfil(g,W,H,0));P.tx.draw((g,W)=>{S2(g,W);g.fillStyle='#fff3dc';g.fillRect(0,0,512,1060);rr(g,0,0,512,120,0,'#ff7a3c');T(g,'o próximo',40,64,44,'#fff','left',900);rr(g,40,180,432,60,14,'#2a2430');rr(g,40,262,330,60,14,'#2a2430');rr(g,40,360,380,22,11,'#c9b9a2');rr(g,40,398,300,22,11,'#c9b9a2');rr(g,40,480,432,120,40,'#1fae5a');T(g,'WhatsApp',256,542,52,'#fff','center',900);rr(g,40,660,204,270,24,'#ffd9b0');rr(g,268,660,204,270,24,'#ffc48a')});
  return(t,{e})=>{mo.at(t);const v=sm(t,23.8,24.9);r.root.position.set(0,0,.2);const sh=win(t,22,23.75,.3);
   talk(r,t,e,sh>.02?mixp({},{lz:.75,lx:-.5,le:-1.75,rz:.75,rx:-.5,re:-1.75},sh):{lz:.15,lx:-.3,le:-.8,rz:.9*v,rx:-.6,re:-.5},{brow:.8*sh,ang:-.2,hz:.1*sh,lx:lerp(-.6,.9,v),hy:lerp(-.18,.3,v),hood:.1});
   const wk=t>23.82&&t<24.95;c.root.position.set(lerp(-1.75,1.6,v),0,2.4);c.root.rotation.y=t<23.8?-2.6+sm(t,22.2,22.7)*2.3:wk?1.45:lerp(1.45,2.7,sm(t,24.9,25.05));c.walk(t*14,wk?1:0);c.pose({rz:.2,rx:t>25.02?-2.0+win(t,25.12,25.4,.1)*-.5:wk?-Math.sin(t*14)*.6:0,lx:wk?Math.sin(t*14)*.6:0});idle(c,t,{ang:-.15*(1-v),brow:.3,hx:.15*(1-v)},1);
   at(bell,pop(t,22.95,.3)*(1-sm(t,24.1,24.3)));bell.position.set(.3,6.5+Math.sin(t*3)*.05,1.2);bell.rotation.z=.04;pf.at(t,25.28);
   const h=sm(t,24.7,25.1);P.scale.setScalar(1+.08*h+.06*win(t,25.2,25.5,.1));L.scale.setScalar(1-.1*h);
   return{rng:9,fl:sm(t,25.52,25.74)*.9,cam:[[21.98,-.6,4.3,22,-.25,3.7,0],[23.8,-.2,4.3,21.2,-.1,3.7,0],[25.1,.6,4,19.5,.75,3.4,0],[25.74,1.7,3.4,11,2.3,3.0,0]]}}}},
// ================= 5. O SITE
{t0:25.74,bg:'#1b1a4d',build(s){rig(s,{pos:[3,14,13],tgt:[0,3,0],hi:1.5,sky:'#aab0ff'});for(let i=0;i<9;i++)cloud(s,(i%3-1)*8+rnd(i)*3,-2.6-rnd(i*3)*2,-4-Math.floor(i/3)*6,4.4,2);cloud(s,0,-1.05,.6,4.3,1.25);beam(s,-3,-7,.2,{h:24,r:4.5,a:.2,c:'#cfc6ff'});beam(s,4,-7,-.2,{h:24,r:4.5,a:.2,c:'#ffd9b0'});const mo=motes(s,70);
  const mon=grp(s,0,5.6,-1.9);{const q=new Vox();q.box(-23,-21,-2,46,42,3,'#2b2733');q.box(-23,-21,1,46,1,1,'#3b3646');mon.add(q.mesh(.14,.03))}const tx=tex(1000,900);const sc=new THREE.Mesh(new THREE.PlaneGeometry(6.1,5.5),new THREE.MeshBasicMaterial({map:tx,color:new THREE.Color(.8,.8,.8)}));sc.position.z=.16;mon.add(sc);
  const btn=grp(s);{const q=new Vox();q.box(-19,-4,0,38,8,4,'#1fb65c');for(const x of[-19,18])for(const y of[-4,3])for(let z=0;z<4;z++)q.del(x,y,z);const m=q.mesh(.13,.03);btn.add(m);const f=card(btn,4.6,.9,(g,w,h)=>{T(g,'Falar no WhatsApp',w/2,h/2+3,48,'#ffffff','center',900)},{d:.001,z:.53,em:.5});f.children[1].visible=false;f.face.material.transparent=true}
  const r=human();r.root.scale.setScalar(.76);s.add(r.root);const m=site();s.add(m.root);const c=human(CL);c.root.scale.setScalar(.62);s.add(c.root);const pf=puff(s,.3,1.4,2.6,1.1);const cf=confetti(s,110);
  const msg=card(s,4.5,1.5,(g,w,h)=>{g.fillStyle='#d6f7c6';g.fillRect(0,0,w,h);T(g,'Oi! Vi seu site e quero',24,46,35,'#17301d','left',800);T(g,'um orçamento 👋',24,90,35,'#17301d','left',800);T(g,'22:01  ✓✓',w-22,h-22,20,'#4a7d5a','right',700)},{em:.35,d:.2,edge:'#93c58a'});
  return(t,{e})=>{mo.at(t);
   tx.draw((g,W,H)=>{g.fillStyle='#fdf6ea';g.fillRect(0,0,W,H);g.fillStyle='#e7dccb';g.fillRect(0,0,W,76);['#ff6b57','#ffc53d','#2fd07a'].forEach((k,i)=>{g.fillStyle=k;g.beginPath();g.arc(40+i*38,38,13,0,7);g.fill()});rr(g,170,18,560,40,20,'#fff');T(g,'climafrio.exemplo',194,39,24,'#7d7466','left',600);T(g,'SIMULAÇÃO',W-26,39,22,'#a3947c','right',800);
     const I=(q,f)=>{const k=out(t,q,.35);if(k<=0)return;g.save();g.globalAlpha=Math.min(1,k*1.4);g.translate(0,(1-k)*46);f();g.restore()};const tag=(s,y,q)=>I(q,()=>{});
     I(26.45,()=>{const gr=g.createLinearGradient(0,76,W,600);gr.addColorStop(0,'#cfeaff');gr.addColorStop(1,'#fdf6ea');g.fillStyle=gr;g.fillRect(0,76,W,470);rr(g,650,140,290,120,22,'#fff');rr(g,672,214,246,14,7,'#b9d6ea');for(let i=0;i<3;i++){g.strokeStyle='#8cc7ee';g.lineWidth=9;g.beginPath();for(let y=0;y<90;y+=6)g.lineTo(720+i*74+Math.sin(y*.09+t*6+i)*10,282+y);g.stroke()}});
     I(28.25,()=>{T(g,'Instalação de',50,164,72,'#17202e','left',900);T(g,'ar-condicionado',50,244,72,'#17202e','left',900)});
     I(29.15,()=>{T(g,'para casas e lojas em Campinas',50,322,34,'#4d5a6b','left',700)});
     I(29.65,()=>{rr(g,50,366,430,96,20,'#17202e');T(g,'a partir de',76,414,28,'#b9c6d6','left',700);T(g,'R$ 350',240,415,58,'#ffd23f','left',900)});
     I(31.1,()=>{rr(g,360,740,280,120,20,'#eadfce');rr(g,670,740,280,120,20,'#eadfce')})});
   const pr=win(t,33.0,33.35,.12);at(btn,pop(t,31.38,.4)*.84);btn.position.set(.95,3.8+Math.sin(t*3)*.03,-1.6-pr*.4+.35*(1-pr));const pu=1+.03*Math.sin(t*9)*(t>31.8&&t<33?1:0);btn.scale.multiplyScalar(pu);
   r.root.position.set(-2.2,.05,2.3);r.root.rotation.y=.38;const w=t<27.3;talk(r,t,e,w?{lz:1.15,lx:-.3,le:-1.4,rz:1.15,rx:-.3,re:-1.3}:t>33.8?{lz:2.5,lx:-.2,le:-.4,rz:2.5,rx:-.2,re:-.4}:{lz:.15,lx:-.3,le:-1,rz:1.4+.25*Math.sin(t*2.6),rx:-.35,re:-.3},{brow:w||t>33.8?1:.3,lx:.6,hood:.1});
   m.root.position.set(2.15,.05+(1-pop(t,25.9,.4))*-3,2.4);m.root.rotation.y=-.4;m.up(t,{happy:t>33.4||t<27,open:t>33.4||t<27,hop:t>33.6,al:t>27.3&&t<33?1.9:.6,ar:t>33.4?2.2:.3});
   at(c.root,pop(t,32.75,.3)*.62);pf.at(t,32.72);const j=win(t,32.98,33.4,.18);c.root.position.set(.35,.1+j*1.1,1.9);c.root.rotation.y=lerp(3.0,.05,sm(t,33.45,33.75));c.pose(t<33.45?{rz:.25,rx:-2.7,re:-.1,lz:.4}:{rz:2.4,lz:2.4,le:-.4,re:-.4});idle(c,t,{brow:.8,mouth:t>33.5?.7:0},4);
   at(msg,pop(t,33.55,.36));msg.position.set(.35,7.0+Math.sin(t*2.6)*.05,1.2);msg.rotation.set(0,-.06,-.035);cf.at(t,33.5,0,5,2.2,1.2);
   return{rng:11,fl:(1-sm(t,25.74,26.1))*.9,cam:[[25.74,.2,3.2,29,0,4.2,0],[27.2,-.3,4.6,25.6,0,4.35,0],[29.4,.5,4.9,22.6,.1,4.7,0],[31.2,.3,4.6,21.6,.05,4.5,0],[32.8,-.2,4.4,22.4,0,4.4,0],[34.84,.1,4.4,24.4,0,4.4,0]]}}}},
// ================= 6. TRES PERGUNTAS
{t0:34.84,bg:'#151233',build(s){rig(s,{pos:[-2.5,13,14],tgt:[0,2.5,0]});floor(s,'#1f5a44');city(s,{c:'#1a1838'});lights(s,10.1,-2.4,12);beam(s,-2.5,-6,.16);beam(s,3.4,-6,-.16);const mo=motes(s);
  const bd=grp(s,1.0,5.75,-2.2);{const q=new Vox();q.box(-23,-22,-2,46,44,2,'#1a1826');q.box(-24,-23,-2,48,2,4,'#c22f57');q.box(-24,21,-2,48,2,4,'#c22f57');q.box(-24,-23,-2,2,46,4,'#c22f57');q.box(22,-23,-2,2,46,4,'#c22f57');bd.add(q.mesh(.135,.03));box(bd,.4,3,.4,'#3a3450',-2.6,-4,0);box(bd,.4,3,.4,'#3a3450',2.6,-4,0)}
  const hdr=card(bd,5.5,.9,(g,w,h)=>{g.fillStyle='#ff7a3c';g.fillRect(0,0,w,h);T(g,'PRIMEIRA TELA',w/2,h/2+3,56,'#fff6e6','center',900)},{y:2.25,z:.12,glow:1.1,d:.15,edge:'#a8431a'});
  const Q=['O que você faz?','Pra quem?','Próximo passo?'];const mk=(txt,st)=>(g,w,h)=>{g.fillStyle=['#38344e','#d9f5df','#ffd6cf'][st];g.fillRect(0,0,w,h);rr(g,16,16,h-32,h-32,16,['#524d70','#1fae5a','#d43a2a'][st]);T(g,['?','✓','✕'][st],h/2,h/2+4,64,'#fff','center',900);T(g,txt,h+10,h/2+3,43,['#b9b4d6','#12351f','#4a140d'][st],'left',900)};
  const rows=Q.map((x,i)=>[0,1,2].map(st=>card(bd,5.3,1.12,mk(x,st),{y:1.0-i*1.32,z:.14,d:.14,glow:st?1.0:0,em:.2,edge:['#2a2740','#1a8f49','#96271b'][st]})));
  const r=human();s.add(r.root);const m=site();m.root.scale.setScalar(.72);s.add(m.root);const c=human(CL);c.root.scale.setScalar(.58);s.add(c.root);
  const dk=grp(s);{const q=new Vox();q.box(-10,0,-3,20,15,6,(x,y)=>y>12?'#e8d9bd':(Math.floor((x+10)/4)%2?'#c22f57':'#a82549'));dk.add(q.mesh(.14))}
  const hole=box(s,1.9,.02,1.5,lam({color:'#050409'}),1.55,.012,2.6,false);const d1=box(s,.95,.06,1.5,'#7a5a34',1.1,.03,2.6),d2=box(s,.95,.06,1.5,'#7a5a34',2.0,.03,2.6);const pf=puff(s,1.55,.6,3,.9);
  return(t,{e})=>{mo.at(t);const A=t<36.92;r.root.scale.setScalar(A?1:.84);r.root.position.set(A?0:-2.45,0,A?3:2.0);r.root.rotation.y=A?0:.4;dk.scale.setScalar(.84);dk.position.set(-2.4,0,3.5);dk.rotation.y=.25;dk.visible=!A;m.root.visible=c.root.visible=!A;hdr.visible=!A;
   const ty=[40.26,41.33,42.02];const cur=ty.filter(q=>t>q).length;const bad=t>43.42;
   talk(r,t,e,A?(t<35.5?{lz:.2,lx:-.9,le:-1.8,rz:.2,rx:-.4,re:-.9,lf:true}:{lz:.7,lx:-.55,le:-1.4,rz:.7,rx:-.55,re:-1.4}):bad?{lz:1,lx:-.5,le:-1.9,rz:1,rx:-.5,re:-1.9}:{lz:.1,lx:-.7,le:-1,rz:1.35+.3*Math.sin(t*3),rx:-.4,re:-.35},{brow:A?(t<35.5?.8:0):bad?.9:.4,ang:A&&t>35.5?.12:bad?-.25:0,hy:A&&t>35.5&&t<36.6?Math.sin(t*13)*.2:0,lx:A?0:.5,hood:.12});
   rows.forEach((o,i)=>{const q=ty[i];let st=t>q+.42?1:0;if(i===2){st=t>43.4?2:0;if(t>42.9&&t<43.4)st=0}const fl=t>q&&t<q+.42?(t-q)/.42:0;const f2=i===2&&t>43.4?cl((t-43.4)/.25):1;o.forEach((k,n)=>{k.visible=n===st;k.rotation.x=(fl?fl*Math.PI*2:0)+(1-f2)*3.1;const pp=i===cur-1&&!bad?1.03:1;k.scale.setScalar(pp*(i===2&&bad?1+.03*Math.sin(t*26):1))});});
   m.root.position.set(3.15,0,.7);m.root.rotation.y=-.35;m.up(t,{hop:cur>0&&!bad&&t<43,happy:cur>0&&!bad,al:bad?2.3:1.2,ar:bad?2.3:.4,open:bad});
   const f=t-44.35;c.root.position.set(1.55,f>0?.0-10*f*f*1.1+Math.min(f,.12)*2:0,2.6);if(f>.62)c.root.visible=false;c.root.rotation.y=f>-.8?0:-2.75;const pan=sm(t,43.45,43.7);c.pose(f>0?{lz:2.8,rz:2.8,le:-.2,re:-.2}:{lz:.1+pan*.5,rz:.1+pan*.5,le:-.3-pan,re:-.3-pan});idle(c,t,{brow:pan*1.2,mouth:pan*.7*(f>-.2?1.2:.4),ly:pan*-1,ang:-.2*pan,hx:t<43.5?-.2:.05},5);
   const op=cl(f/.14);d1.rotation.z=-op*1.5;d1.position.set(1.1-.45*op,.03-op*.45,2.6);d2.rotation.z=op*1.5;d2.position.set(2.0+.45*op,.03-op*.45,2.6);hole.visible=op>0;d1.visible=d2.visible=op<.6;pf.at(t,44.62);
   return{rng:10,shake:t>43.4?Math.exp(-(t-43.4)*6)*.6:0,cam:[[34.84,.25,4.6,18.2,0,4.0,3],[36.88,-.2,4.6,16.4,0,4.1,3],[36.92,-.8,4.6,26.6,.3,4.4,0,1],[38.2,-.3,4.7,26,.35,4.5,0],[40.2,.3,5.1,23.6,.55,4.95,0],[43.35,.5,5.1,23,.6,4.95,0],[44.0,.7,5.3,24,.55,4.4,0],[45.26,.8,5.4,23.4,.6,4.3,0]]}}}},
// ================= 7. ATRAI x FECHA
{t0:45.26,bg:'#15143c',build(s){rig(s,{pos:[1,14,14],tgt:[0,2,0]}).angle=.75;floor(s,'#29284a');city(s,{c:'#1b1940'});beam(s,-4.6,-5,.08,{c:'#ff9ac8',a:.24});beam(s,4.6,-5,-.08,{c:'#8dffc0',a:.18});const mo=motes(s);
  const mg=grp(s,-4.9,5.15,.4);{const g=new THREE.TorusGeometry(1.55,.55,14,36,Math.PI);const col=[],p=g.attributes.position,a=new THREE.Color('#ffa63a'),b=new THREE.Color('#e8306a'),c=new THREE.Color('#7d35dd'),q=new THREE.Color();for(let i=0;i<p.count;i++){const k=(p.getX(i)+2.1)/4.2;q.copy(k<.5?a:b).lerp(k<.5?b:c,(k%.5)*2);col.push(q.r,q.g,q.b)}g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));const M=new THREE.Mesh(g,lam({vertexColors:true,emissive:'#ffffff',emissiveIntensity:0}));M.castShadow=true;mg.add(M);for(const x of[-1.55,1.55]){box(mg,1.05,1.3,1.05,x<0?'#ffa63a':'#7d35dd',x,-.6,0);box(mg,1.08,.6,1.08,'#cfd2da',x,-1.5,0)}
    const f=card(mg,1.15,1.15,(g,w,h)=>{g.fillStyle=igGrad(g,w,h);g.fillRect(0,0,w,h);ig(g,w/2,h/2,w*.58)},{y:1.55,z:.62,glow:1.1,d:.12,edge:'#a63a9a'})}
  const ks=[['#3f8f6b','#8a5a3a','#5a3420'],['#c0506e','#d9a37d','#2a1a14'],['#4a74c9','#b57a52','#7a4a20']].map(([a,sk,h],i)=>{const k=human({kind:'c',seed:9+i,top:a,topL:a,topD:'#2b2b3a',hair:[h,h],skin:sk,skinD:'#7a4c33',skinB:sk,pants:'#3a3a52',pantsD:'#32324a',cuff:'#4a4a66',shoe:'#cfcdc4'});k.root.scale.setScalar(.42);s.add(k.root);return k});
  const hs=[...Array(8)].map((_,i)=>heart(s,.06));
  const r=human();s.add(r.root);const m=site();s.add(m.root);const stp=grp(s);{box(stp,.5,1.1,.5,'#7a4a2a',0,.95,0);box(stp,.8,.35,.8,'#8f5932',0,1.55,0);box(stp,1.8,.42,1.1,'#5c3720',0,.25,0);box(stp,1.7,.12,1,'#1fae5a',0,0,0)}
  const tb=grp(s,4.9,0,2.2);{const q=new Vox();q.box(-14,0,-7,28,2,14,'#8a5a34');for(const x of[-13,11])for(const z of[-6,4])q.box(x,-10,z,2,10,2,'#6e4526');const M=q.mesh(.13);M.position.y=1.3;tb.add(M)}
  const pp=card(s,3.3,3.9,(g,w,h)=>{g.fillStyle='#fdf6ea';g.fillRect(0,0,w,h);T(g,'PEDIDO',w/2,46,42,'#17130f','center',900);for(let i=0;i<4;i++)rr(g,34,90+i*36,w-68-(i%2)*70,15,7,'#cfc3ae')},{em:.3,d:.1,edge:'#c9b48a'});
  const sl=card(pp,3.0,1.0,(g,w,h)=>{g.strokeStyle='#1a9a4e';g.lineWidth=9;g.strokeRect(8,8,w-16,h-16);T(g,'FECHADO',w/2,h/2+4,60,'#1a9a4e','center',900)},{y:-.95,z:.07,d:.001,em:.4});sl.face.material.transparent=true;sl.children[1].visible=false;sl.rotation.z=.13;const cf=confetti(s,60);
  return(t,{e})=>{mo.at(t);const w=sm(t,47.75,48.3);r.root.position.set(0,0,1.2);const q=sm(t,46.45,46.85);
   talk(r,t,e,w>.05?mixp({lz:.2,rz:1.3,rx:-.3},{lz:1.5,lx:-.25,le:-.35,rz:1.5,rx:-.25,re:-.35},w):mixp({lz:1.45,lx:-.3,le:-.3,rz:.2,rx:-.4,re:-1},{lz:.2,lx:-.4,le:-1,rz:1.4,rx:-.3,re:-.35},q),{lx:lerp(-.7,.7,q)*(1-w),hy:lerp(-.4,.4,q)*(1-w),brow:.5,hood:.12});
   const mx=lerp(-4.3,-3.0,w),px=lerp(4.7,3.0,w);mg.rotation.z=Math.sin(t*5)*.05;mg.position.set(mx,4.75+Math.sin(t*3)*.08,.2);mg.scale.setScalar(1-.18*w);
   ks.forEach((k,i)=>{const u=((t-45.1)*.75+i*.33)%1.0;const a=u*u;k.root.visible=t<49.4;k.root.position.set(mx+[-1.5,.2,1.5][i]*(1-a*.3),a*3.1,1.3);k.root.rotation.set(0,t*3*a+i,Math.sin(t*9+i)*.25*a);k.root.scale.setScalar(.42*(1-sm(u,.86,1))*sm(u,0,.1)+.001);k.pose({lz:2.4*sm(u,.1,.3),rz:2.4*sm(u,.1,.3)});idle(k,t,{brow:1,mouth:.5},i)});
   hs.forEach((h,i)=>{const u=(t*.8+i*.125)%1;h.position.set(mx+(rnd(i)-.5)*4,1+u*3.6,1.6);h.scale.setScalar(.9*Math.sin(u*3.14)+.01);h.rotation.y=t*2+i});
   m.root.scale.setScalar(.8-.12*w);m.root.position.set(lerp(6.3,3.9,w),0,1.3);m.root.rotation.y=-.5;m.up(t,{happy:t>47.2,open:t>47.2,al:1.6,ar:t>47.2?2:.4,hop:t>47.2&&t<49});
   pp.scale.setScalar(1-.2*w);pp.position.set(px,4.7,-.2);pp.rotation.set(-.12,-.08,.02);tb.visible=false;const k=cl((t-46.95)/.24),bk=sm(t,47.35,47.75);stp.position.set(4.85,lerp(5.6,3.7,k)+0,lerp(3.6,.3,k*k)+bk*3.2);stp.position.y+=bk*3;stp.rotation.x=1.45;stp.visible=t>46.4&&t<47.8;sl.visible=t>47.19;cf.at(t,47.2,4.7,4,1,1);
   return{rng:10,shake:t>47.18?Math.exp(-(t-47.18)*8)*.7:0,cam:[[45.26,-2.4,4.5,26,-2.6,4.0,0],[46.4,-2.5,4.5,25,-2.6,4.0,0],[46.95,3.2,4.5,26,3.3,4.0,0],[47.75,3.3,4.5,25.2,3.35,4.0,0],[48.35,0,5.2,31,0,3.9,0],[49.4,0,5.2,30,0,3.9,0]]}}}},
// ================= 8. MADRUGADA
{t0:49.4,bg:'#0f1030',build(s){rig(s,{pos:[-3,12,12],ki:150,key:'#aab8ff',hi:.8,sky:'#6f7ad0'});floor(s,'#3a2a46');box(s,30,20,.5,'#2b2a58',0,10,-4.5);
  const wn=grp(s,-2.0,7.2,-4.2);box(wn,3,2.8,.1,glow('#1c2f78',1));box(wn,3.2,.2,.3,'#8a6a4c',0,1.45,.1);box(wn,3.2,.2,.3,'#8a6a4c',0,-1.45,.1);box(wn,.14,2.8,.2,'#8a6a4c',0,0,.1);for(const x of[-1.5,1.5])box(wn,.2,3,.3,'#8a6a4c',x,0,.1);const mn=new THREE.Mesh(new THREE.CircleGeometry(.5,8),glow('#fff1c4',1.5));mn.position.set(.75,.55,.08);wn.add(mn);
  // cama
  const bed=grp(s,-1.35,0,.2);{const q=new Vox();q.box(-13,0,-14,26,21,2,'#6e4526');q.box(-13,3,-12,26,6,34,'#e2d6c4');q.box(-13,0,-12,26,3,34,'#5c3720');bed.add(q.mesh(.13));const b=new Vox();b.box(-13,9,1,27,4,22,(x,y,z)=>((x+13)%6<3)^((z)%6<3)?'#3b5bb0':'#34509c');b.box(-13,3,22,27,8,2,(x)=>((x+13)%6<3)?'#3b5bb0':'#34509c');b.box(-13,11,1,27,3,3,'#e9e2d6');bed.bl=b.mesh(.13);bed.add(bed.bl);const p=box(bed,2.9,.7,1.5,'#d5cfc6',0,3.1,-1.3);p.rotation.x=-.5}
  const r=human();s.add(r.root);r.root.position.set(-1.35,-.35,.45);for(const l of r.leg)l.visible=false;r.root.rotation.x=-.42;for(const a of r.arm)a.sh.visible=false;
  const zs=[0,1,2].map(i=>card(s,.8,.8,(g,w,h)=>{T(g,'Z',w/2,h/2+3,84,'#dfe6ff','center',900)},{d:.001,em:.9}));zs.forEach(z=>{z.children[1].visible=false;z.face.material.transparent=true});
  const dk=grp(s,2.35,0,1.4);{const q=new Vox();q.box(-10,9,-6,20,2,12,'#8a5a34');q.box(-9,0,-5,2,9,2,'#6e4526');q.box(7,0,-5,2,9,2,'#6e4526');q.box(-9,0,3,2,9,2,'#6e4526');q.box(7,0,3,2,9,2,'#6e4526');dk.add(q.mesh(.13));const l=grp(dk,-.1,1.45,.15);l.rotation.y=2.75;l.scale.setScalar(.72);box(l,1.5,.1,1,'#aeb3c2',0,.05,0);const u=grp(l,0,.1,-.5);u.rotation.x=-.25;box(u,1.5,1.05,.08,'#aeb3c2',0,.5,0);box(u,1.36,.9,.02,glow('#8fe9ff',1.5),0,.5,.05,false)}
  const m=site();s.add(m.root);const pl=new THREE.PointLight('#8fe9ff',6,9,1.6);pl.position.set(2.3,2.5,1.4);s.add(pl);
  const ns=[['02:14','Novo pedido'],['03:40','Quero orçamento'],['04:55','Agendado ✓']].map(([a,b])=>card(s,3.3,.95,(g,w,h)=>{g.fillStyle='#f4fff2';g.fillRect(0,0,w,h);rr(g,14,14,h-28,h-28,16,'#1fae5a');T(g,'1',h/2,h/2+3,46,'#fff','center',900);T(g,b,h+2,34,24,'#142b1b','left',900);T(g,a,h+8,70,24,'#5c7a63','left',700)},{em:.55,d:.14,edge:'#93c58a'}));
  return(t)=>{r.set({blink:1,hood:1,mouth:0,brow:-.2});r.head.rotation.set(-.12+Math.sin(t*2.5)*.025,.1,.09);bed.bl.scale.y=1+.02*Math.sin(t*2.5);
   zs.forEach((z,i)=>{const u=((t-49)*.6+i*.33)%1;z.position.set(-1.6+u*1.0+Math.sin(u*6)*.15,5.3+u*1.9,1);z.scale.setScalar((.35+u*.7)*Math.sin(u*3.14)+.01);z.rotation.z=Math.sin(u*5)*.25});
   m.root.position.set(2.45,1.43,1.0);m.root.scale.setScalar(.01);m.root.position.set(2.3,1.05,-.2);m.root.scale.setScalar(.95);m.root.rotation.y=-.12;m.up(t,{happy:t>50.2,open:t>50.2,al:.8+.5*Math.sin(t*24),ar:.8-.5*Math.sin(t*24)});
   ns.forEach((n,i)=>{const k=pop(t,49.75+i*.5,.3);at(n,k*.88);n.position.set([1.5,1.35,1.5][i],[4.75,5.65,6.55][i]+Math.sin(t*2.4+i)*.04,1.3);n.rotation.set(0,-.1,[.03,-.03,.03][i])});pl.intensity=6+1.2*Math.sin(t*13);
   return{rng:10,cam:[[49.4,.6,5.4,21.6,.25,3.75,0],[51.68,.2,5.2,19.8,.3,3.95,0]]}}}},
// ================= 9. CTA
{t0:51.68,bg:'#17153a',build(s){rig(s,{pos:[2.5,13,14],tgt:[0,3,0]});floor(s,'#2a2b49');city(s);lights(s,9.6,-3,12);beam(s,0,-4.5,0,{r:4,a:.22});const mo=motes(s);const r=human();s.add(r.root);const m=site();m.root.scale.setScalar(.82);s.add(m.root);
  const cx=grp(s,.1,2.75,3.0);const tx=tex(1000,300);const f=new THREE.Mesh(new THREE.PlaneGeometry(4.3,1.29),new THREE.MeshBasicMaterial({map:tx,color:new THREE.Color(.68,.68,.68)}));f.position.z=.12;cx.add(f);box(cx,4.3,1.29,.22,'#c9b48a');const cf=confetti(s,120);const hs=[...Array(7)].map((_,i)=>heart(s,.07+.03*rnd(i)));const pf=puff(s,2.0,3.2,1.6,1);
  return(t,{e})=>{mo.at(t);const n=t<52.15?0:Math.min(4,1+Math.floor((t-52.15)/.09)),sent=t>52.95;
   tx.draw((g,W,H)=>{g.fillStyle='#fffaf0';g.fillRect(0,0,W,H);g.fillStyle=igGrad(g,W,H);g.beginPath();g.arc(120,150,74,0,7);g.fill();g.fillStyle='#d9981a';g.beginPath();g.arc(120,150,62,0,7);g.fill();T(g,'🙂',120,156,72,'#fff','center');
     if(!sent){T(g,'Adicione um comentário…'.slice(0,n?0:99),226,150,44,'#a39a8b','left',600);T(g,'SITE'.slice(0,n)+(Math.floor(t*4)%2?'|':''),226,154,130,'#17130f','left',900)}else{T(g,'você',226,78,38,'#8c8577','left',700);T(g,'SITE',226,182,130,'#17130f','left',900)}
     rr(g,770,96,190,108,54,sent?'#1fae5a':'#3d7bff');T(g,sent?'✓':'Enviar',865,152,sent?70:42,'#fff','center',900)});
   at(cx,pop(t,51.72,.36)*.92);cx.position.y=2.62+Math.sin(t*2.4)*.04+(sent?win(t,52.95,53.25,.12)*.18:0);cx.rotation.set(-.05,Math.sin(t*1.6)*.05,-.02);
   r.root.position.set(-.45,0,.6);const pt=t<53.2||(t>54.1&&t<55.5);const wv=sm(t,55.45,55.75);let a=pt?{lz:.35,lx:-1.0+.18*Math.sin(t*9),le:-.55,rz:.35,rx:-1.0+.18*Math.sin(t*9),re:-.55,lf:true,rf:true}:{lz:.8,lx:-.5,le:-1.5,rz:.8,rx:-.5,re:-1.5};if(wv>0)a=mixp(a,{lz:.2,lx:-.5,le:-1.2,rz:2.65+.25*Math.sin(t*11),rx:-.15,re:-.25},wv);
   talk(r,t,e,a,{brow:.6,hood:.1,ly:pt&&t<52.6?-.6:0,smirk:t>55.5?.09:0});
   m.root.position.set(2.2,(pop(t,53.0,.4)-1)*3,.2);m.root.visible=t>53;m.up(t,{happy:t>53.2&&t<54.3||t>55.4,open:t>53.2&&t<54||t>55.4,hop:t<54,al:.5,ar:t>55.4?2.3+.3*Math.sin(t*12):1.6});m.root.position.y+=1.5;m.root.rotation.y=-.3;pf.at(t,52.97);cf.at(t,52.97,.2,4.6,-.9,1.35);
   hs.forEach((h,i)=>{const u=t-53-i*.14;h.visible=u>0&&u<1.7;h.position.set(-2.75+rnd(i)*.8,3.3+u*2.4,1.6);h.scale.setScalar(Math.max(.01,pop(u,0,.25)*(1-sm(u,1.2,1.7))));h.rotation.y=Math.sin(u*5+i)*.6});
   return{rng:9,cam:[[51.68,.3,4.5,20.6,.1,3.75,1],[54,0,4.5,19.6,.15,3.75,1],[57.6,-.2,4.5,18.9,.15,3.78,1]]}}}}
];

// efeitos: [nome, segundo, volume]
export const sons=[['pop',.05,.8],['pop',1.3,1],['whoosh',2.0,.5],['pop',3.68,1],['poof',4.3,.9],['slam',4.80,1],
 ['whoosh',7.3,.4],['pop',7.52,1],['whoosh',10.25,.35],['pop',12.52,1.2],['pop',13.08,1.2],['pop',13.72,1.2],
 ['pop',15.72,1],['poof',16.74,1.2],['pop',17.2,1],['pop',19.28,1],['pop',22.95,.9],['whoosh',23.85,.35],['pop',25.22,1],['whoosh',25.5,.6],
 ['pop',28.25,.9],['pop',29.15,.9],['pop',29.65,.9],['pop',31.4,1.3],['poof',32.72,.9],['pop',33.05,1.2],['win',33.5,.7],
 ['whoosh',36.8,.45],['pop',40.4,1.2],['pop',41.45,1.2],['pop',42.1,.9],['buzz',43.42,.3],['poof',44.62,1.1],
 ['whoosh',46.4,.5],['slam',47.14,.9],['whoosh',47.85,.35],['pop',49.8,1],['pop',50.3,1],['pop',50.8,1],
 ['pop',51.75,1],['pop',52.15,.7],['pop',52.24,.7],['pop',52.33,.7],['pop',52.42,.7],['win',52.97,.55]];
