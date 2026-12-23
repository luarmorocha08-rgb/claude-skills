// MODELO: 3 cenas curtas. Troque pelo roteiro do reel. t = segundos do filme.
import {THREE,cl,lerp,sm,out,pop,win,rnd,noise,lam,glow,grp,box,Vox,human,mixp,site,tex,card,rr,T,igGrad,cam as ig,heart,puff,cloud,confetti,beam,city,lights,motes,floor,rig} from './lib.js';
import {CL,talk,idle,at,phoneProp,S2,reel,perfil,phone,shop} from './pecas.js';
import {quando,ate,fim} from './tempo.js';

const T1=0,T2=quando('faltava um site'),T3=quando('comenta site');
export const titles=[[T1,'SEU CLIENTE SUMIU'],[T2,'FALTAVA UM SITE'],[T3,'COMENTA “SITE”']];

export const scenes=[
// 1. gancho: personagem fala, cliente vai embora
{t0:T1,build(s){rig(s,{pos:[2,13,13],tgt:[1,1.5,0]});floor(s,'#2a2b49');city(s);beam(s,-1.5,-3.2,.12);const mo=motes(s);
  const r=human();s.add(r.root);const c=human(CL);c.root.scale.setScalar(.84);s.add(c.root);
  return(t,{e})=>{mo.at(t);const k=sm(t,T1+.8,T2-.1);
   r.root.position.set(-1.7,0,1.2);r.root.rotation.y=.18+k*.4;talk(r,t,e,{},{brow:.4*k,lx:.7});
   c.root.position.set(lerp(1.3,7,k),0,lerp(.9,-1.5,k));c.root.rotation.y=lerp(-.25,1.35,sm(t,T1+.7,T1+1));c.walk(t*13,k>0&&k<1?1:0);idle(c,t,{},2);
   return{rng:8,cam:[[T1,-.2,4.1,25.4,-.05,3.75,0],[T2,.6,4.1,24,.5,3.7,0]]}}}},
// 2. o cartaz cai com o que faltava
{t0:T2,bg:'#171336',build(s){rig(s,{pos:[-3.5,13,13],tgt:[0,2.5,0]});floor(s,'#2b264a');city(s,{c:'#201a40'});beam(s,.5,-5,.05,{r:4.2,a:.2,c:'#d9c9ff'});
  const r=human();s.add(r.root);const m=site();s.add(m.root);const pf=puff(s,2,2.2,1.4,1);
  const pl=card(s,4.4,1.5,(g,w,h)=>{g.fillStyle='#14321f';g.fillRect(0,0,w,h);g.strokeStyle='#5dffa0';g.lineWidth=7;g.strokeRect(14,14,w-28,h-28);T(g,'SITE',w/2,h/2+6,112,'#d9ffe8','center',900)},{glow:1.2,d:.35,edge:'#0f2618'});
  return(t,{e})=>{const d=cl((t-T2)/.25);pl.position.set(1.1,lerp(12,6.75,d*d),-1);
   r.root.position.set(-1.5,0,.8);r.root.rotation.y=.25;talk(r,t,e,{rz:.95,rx:-.5,re:-1.2},{brow:.5});
   at(m.root,pop(t,T2+.4,.4));m.root.position.set(2,0,1);m.root.rotation.y=-.3;m.up(t,{open:e>.4,ar:1.4});pf.at(t,T2+.35);
   return{shake:t>T2+.25?Math.exp(-(t-T2-.25)*7)*.9:0,rng:9,cam:[[T2,.2,4.4,24.5,.1,3.9,0],[T3,0,4.4,23,.1,3.9,0]]}}}},
// 3. chamada
{t0:T3,build(s){rig(s,{pos:[2.5,13,14],tgt:[0,3,0]});floor(s,'#2a2b49');city(s);lights(s,9.6,-3,12);beam(s,0,-4.5,0,{r:4,a:.22});const r=human();s.add(r.root);const cf=confetti(s,120);
  const cx=card(s,4.3,1.29,(g,w,h)=>{g.fillStyle='#fffaf0';g.fillRect(0,0,w,h);T(g,'SITE',w/2,h/2+5,92,'#17130f','center',900)},{d:.22,edge:'#c9b48a'});
  return(t,{e})=>{at(cx,pop(t,T3+.15,.36));cx.position.set(.1,2.7+Math.sin(t*2.4)*.04,3);cf.at(t,T3+.5,.2,4.6,-.9,1.3);
   r.root.position.set(-.3,0,.6);talk(r,t,e,{lz:.8,lx:-.5,le:-1.5,rz:.8,rx:-.5,re:-1.5},{brow:.6,hood:.1});
   return{rng:9,cam:[[T3,.3,4.5,20.6,.1,3.75,1],[fim,-.2,4.5,18.9,.15,3.78,1]]}}}}
];
// efeitos: [nome do arquivo em audio/, segundo, volume]. Nomes: pop poof whoosh slam win buzz
export const sons=[['whoosh',T1+.8,.5],['slam',T2+.2,1],['poof',T2+.35,.9],['pop',T3+.15,1],['win',T3+.5,.55]];
