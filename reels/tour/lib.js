import * as THREE from 'three';
export {THREE};
export const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
export const lerp=(a,b,t)=>a+(b-a)*t;
export const sm=(t,a,b)=>{const x=cl((t-a)/(b-a));return x*x*(3-2*x)};
export const out=(t,a,d=.4)=>{const x=cl((t-a)/d);return 1-Math.pow(1-x,4)};
export const pop=(t,a,d=.38)=>{const x=cl((t-a)/d);if(x<=0)return 0;if(x>=1)return 1;const c=1.9;return 1+(c+1)*Math.pow(x-1,3)+c*Math.pow(x-1,2)};
export const win=(t,a,b,f=.2)=>sm(t,a,a+f)*(1-sm(t,b-f,b));
export const rnd=s=>{const x=Math.sin(s*127.1+311.7)*43758.5453;return x-Math.floor(x)};
export const noise=(t,s=0)=>Math.sin(t*1.3+s*7)*.5+Math.sin(t*2.17+s*13)*.3+Math.sin(t*.71+s*3)*.2;
const V=.11;
const C=c=>new THREE.Color(c);
export const lam=(o={})=>new THREE.MeshLambertMaterial(o);
const vm=lam({vertexColors:true});
export const glow=(c,k=2)=>new THREE.MeshBasicMaterial({color:C(c).multiplyScalar(k)});

// ---------- voxel mesher (so faces expostas)
const F=[[1,0,0,[[1,0,1],[1,0,0],[1,1,0],[1,1,1]]],[-1,0,0,[[0,0,0],[0,0,1],[0,1,1],[0,1,0]]],[0,1,0,[[0,1,1],[1,1,1],[1,1,0],[0,1,0]]],[0,-1,0,[[0,0,0],[1,0,0],[1,0,1],[0,0,1]]],[0,0,1,[[0,0,1],[1,0,1],[1,1,1],[0,1,1]]],[0,0,-1,[[1,0,0],[0,0,0],[0,1,0],[1,1,0]]]];
export class Vox{
  constructor(){this.m=new Map()}
  k(x,y,z){return x+','+y+','+z}
  set(x,y,z,c){this.m.set(this.k(x,y,z),[x,y,z,c])}
  get(x,y,z){return this.m.get(this.k(x,y,z))}
  del(x,y,z){this.m.delete(this.k(x,y,z))}
  box(x0,y0,z0,w,h,d,c){for(let x=x0;x<x0+w;x++)for(let y=y0;y<y0+h;y++)for(let z=z0;z<z0+d;z++)this.set(x,y,z,typeof c==='function'?c(x,y,z):c);return this}
  mesh(v=V,jit=.05){
    const P=[],N=[],K=[],I=[];let n=0;
    for(const [x,y,z,c] of this.m.values()){
      const col=C(c),j=1+(rnd(x*3.1+y*17.7+z*5.3)-.5)*2*jit;
      for(const [a,b,e,q] of F){if(this.m.has(this.k(x+a,y+b,z+e)))continue;
        for(const p of q){P.push((x+p[0])*v,(y+p[1])*v,(z+p[2])*v);N.push(a,b,e);
          // oclusao barata: vertices com vizinho na frente escurecem
          const s1=this.m.has(this.k(x+a+(a?0:p[0]*2-1),y+b+(b?0:(a?p[1]*2-1:0)),z+e+0)),s2=this.m.has(this.k(x+a,y+b+(b?0:(a?0:p[1]*2-1)),z+e+(e?0:p[2]*2-1)));
          const o=j*(1-(s1?.16:0)-(s2?.16:0));K.push(col.r*o,col.g*o,col.b*o)}
        I.push(n,n+1,n+2,n,n+2,n+3);n+=4}
    }
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));g.setAttribute('color',new THREE.Float32BufferAttribute(K,3));g.setIndex(I);
    const m=new THREE.Mesh(g,vm);m.castShadow=m.receiveShadow=true;return m}
}
export const grp=(p,x=0,y=0,z=0)=>{const g=new THREE.Group();g.position.set(x,y,z);p&&p.add(g);return g};
const BG=new THREE.BoxGeometry(1,1,1);
export const box=(p,w,h,d,c,x=0,y=0,z=0,sh=true)=>{const m=new THREE.Mesh(BG,c.isMaterial?c:lam({color:c}));m.scale.set(w,h,d);m.position.set(x,y,z);m.castShadow=m.receiveShadow=sh;p&&p.add(m);return m};

// ---------- humano voxel
// kind:'eu' = personagem do dono do perfil (cachos, degrade, bigode fino, pinta); kind:'c' = coadjuvante
export function human(o={}){
  const c=Object.assign({skin:'#c48a64',skinD:'#a0694a',skinB:'#cc9470',hair:['#0b0909','#120e0d','#060505','#1b1513'],top:'#1b1b1f',topD:'#111114',pants:'#23241f',pantsD:'#1a1b17',cuff:'#2f302a',shoe:'#17171a',sole:'#c9b698',kind:'eu',seed:1},o);
  const R=k=>rnd(k+c.seed*31), eu=c.kind==='eu';
  const h={root:new THREE.Group()},v=V; h.body=grp(h.root);
  // pernas
  h.leg=[-1,1].map(s=>{const g=grp(h.body,s*.46,1.38,0),q=new Vox();
    q.box(-3,-9,-3,7,9,7,(x,y,z)=>R(Math.floor((x+9)/3)*3+Math.floor((y+20)/3)*7+z*.01)>.5?c.pants:c.pantsD);
    q.box(-4,-9,-4,9,2,9,c.cuff);
    q.box(-3,-12,-4,7,3,12,c.shoe);q.box(-3,-13,-4,7,1,13,c.sole);
    if(eu){q.box(-3,-12,5,7,1,3,c.sole);q.box(-2,-11,6,5,1,2,c.sole);q.box(-2,-10,5,5,1,2,c.shoe);
      for(let i=0;i<2;i++)q.box(-1,-9,4+i*2-1,3,1,1,c.sole);
      for(let x=-3;x<4;x++){q.set(x,-13,8,(x+9)%7<6?c.sole:'#222')}}
    const m=q.mesh();m.position.x=-.055;g.add(m);return g});
  // tronco
  {const q=new Vox();
    const fac=(x,y,z)=>{const a=R(Math.floor((x+y*.7+40)/4)*5+Math.floor((y-x*.5+40)/4)*11);return a>.66?c.topL||'#26262b':a>.33?c.top:c.topD};
    q.box(-8,0,-4,16,14,9,fac);q.box(-8,0,-4,16,1,9,c.topD);
    for(const s of[-9,8])q.box(s,9,-3,1,5,7,fac);
    if(eu){for(let y=0;y<14;y++){q.set(-1,y,5,'#0b0b0d');q.set(0,y,5,'#34343a')}
      q.box(-5,14,-4,10,2,1,c.top);q.box(-5,14,-4,1,2,9,c.top);q.box(4,14,-4,1,2,9,c.top);q.box(-5,14,4,10,2,1,(x)=>x===-1||x===0?'#0b0b0d':c.top);q.box(-4,14,-3,8,1,7,c.skinD);
      q.set(0,12,6,'#c9ced6');q.set(0,11,6,'#eef1f5');q.set(0,13,6,'#8b9099');
    } else {q.box(-5,13,-5,10,3,3,c.topD);q.box(-3,14,-2,6,1,6,c.skinD);q.box(-5,3,5,10,4,1,c.topD);q.set(-2,11,5,'#fff');q.set(-2,10,5,'#fff');q.set(1,11,5,'#fff');q.set(1,10,5,'#fff')}
    h.torso=grp(h.body,0,1.38,0);h.torso.add(q.mesh())}
  // bracos
  h.arm=[-1,1].map(s=>{const sh=grp(h.torso,s*1.02,1.4,0.03),u=new Vox();
    u.box(-2,-8,-2,5,9,5,(x,y,z)=>R(Math.floor((y+20)/3)*9+Math.floor((x+z+10)/3)+s)>.5?c.top:(c.topL||'#26262b'));const um=u.mesh();um.position.set(-.055,0,-.055);sh.add(um);
    const el=grp(sh,0,-.8,0),f=new Vox();f.box(-2,-6,-2,5,6,5,(x,y)=>R(Math.floor((y+20)/2)*9+s*3)>.5?c.top:c.topD);f.box(-2,-6,-2,5,1,5,c.topD);
    f.box(-2,-10,-2,5,4,5,c.skin);f.box(s>0?-3:3,-9,0,1,2,2,c.skin);
    const fm=f.mesh();fm.position.set(-.055,0,-.055);fm.scale.set(1.03,1,1.03);el.add(fm);
    const fi=new Vox();fi.box(-1,-13,-1,2,3,2,c.skin);const fg=fi.mesh();el.add(fg);fg.visible=false;
    return{sh,el,s,finger:fg}});
  // cabeca
  h.neck=grp(h.torso,0,1.6,0);{const q=new Vox();q.box(-3,-2,-3,6,4,6,c.skinD);h.neck.add(q.mesh())}
  const hd=h.head=grp(h.neck,0,.12,0),q=new Vox();
  const hw=y=>y<1?5:y<2?6.2:y<3?7.3:y<4?8.2:y>20?8:9, dz=y=>y<1?7:y<2?8:9;
  for(let y=0;y<22;y++)for(let x=-10;x<10;x++)for(let z=-9;z<9;z++){
    const a=Math.abs(x+.5)/hw(y),b=Math.abs(z+.5)/dz(y);if(a**6+b**6>1)continue;
    let col=c.skin;const ax=Math.abs(x+.5),side=ax>8||z<-2;
    if(eu){ // degrade nas laterais e atras
      const back=z<-1,g=y-(back?2:0)+ (rnd(x*7+y*3+z*11)-.5)*1.6;
      if(ax>6.6||z<-6){const lim=z>3?17:z>1?12:back?5:9;const f=(g-lim);if(z<=6||y>15){if(f>5)col=c.hair[(x*7+y*3+z*5+900)%2];else if(f>3)col='#4b3529';else if(f>1)col='#7d5a42';else if(f>-.5&&f>0)col='#a87652'}}
      if(z<=6&&z>3&&ax>7.5&&y>11&&y<17)col=y>13?'#2a1f19':'#5d4333';
    } else if((ax>6.6||z<-6)&&(z<4)&&y>(z<-2?3:9))col=c.hair[(x*7+y*3+z*5+900)%c.hair.length];
    if(y>17&&(eu?y>18:true))col=c.hair[(x*5+y*3+z*7+900)%c.hair.length];
    if(col===c.skin&&z>6&&ax>5&&y>6&&y<9&&(x+y)%2)col=c.skinB||'#e0a277';
    q.set(x,y,z,col)}
  // orelhas / nariz
  for(const s of[-10,9]){q.box(s,8,-1,1,5,3,c.skin);q.set(s,10,0,c.skinD)}
  q.box(-1,9,9,2,4,1,c.skin);q.box(-2,8,9,4,2,1,c.skin);q.box(-1,8,10,2,2,1,c.skin);q.set(-2,8,9,c.skinD);q.set(1,8,9,c.skinD);
  if(eu){ // bigode fino + pinta
    q.set(-7,6,8,'#8a5636');
    // cachos
    for(let i=0;i<120;i++){const u=rnd(i*1.7+3),w=rnd(i*2.9+8);let X=lerp(-8.4,8.4,u),Z=lerp(-8.6,8.3,w);const e=Math.max(Math.abs(X)/9,Math.abs(Z)/9.5);
      const Y=20.6+(1-e*e)*3.6+rnd(i*4.1)*1.7,r=1.25+rnd(i*5.3)*.75,cc=c.hair[i%4];
      for(let x=-3;x<=3;x++)for(let y=-3;y<=3;y++)for(let z=-3;z<=3;z++)if(x*x+y*y+z*z<=r*r+.4)q.set(Math.round(X+x),Math.round(Y+y),Math.round(Z+z),(y>=1&&x>=0)?(rnd(i*2.2)>.45?'#2b221f':c.hair[3]):cc)}
    for(let i=0;i<13;i++){const X=-8+i*1.33,r=1.55,Y=18.6+rnd(i*9.7)*1.7;for(let x=-2;x<=2;x++)for(let y=-2;y<=2;y++)for(let z=-2;z<=2;z++)if(x*x+y*y+z*z<=r*r+.3)q.set(Math.round(X+x),Math.round(Y+y),9+z,(y>=1&&x>=0)?'#2b221f':c.hair[i%3])}
  } else {
    q.box(-9,20,-9,18,3,18,(x,y,z)=>c.hair[(x*3+y+z*5+90)%c.hair.length]);q.box(-9,17,7,18,4,3,(x,y)=>c.hair[(x*3+y*7+90)%c.hair.length]);q.box(3,16,8,6,2,2,c.hair[0]);
    if(c.cap){q.box(-10,19,-10,20,5,20,c.cap);q.box(-8,19,10,16,1,7,c.cap)}
  }
  hd.add(q.mesh());
  // rosto animavel
  const z=9*v,B=(w,hh,d,col,x,y,zz,p=hd)=>{const m=box(p,w*v,hh*v,d*v,col,x*v,y*v,zz*v,false);m.receiveShadow=true;return m};
  h.eyes=[-1,1].map(s=>{const g=grp(hd,s*4.2*v,11.3*v,9*v);B(4.2,2.6,.3,'#d9d3ca',0,0,.05,g);
    const ir=grp(g);B(2.1,2.4,.3,'#33201a',0,0,.2,ir);B(.7,.7,.3,'#fffdf5',.55,.55,.35,ir);
    const lid=B(4.4,1,.5,c.skinD,0,1.1,.3,g);const ln=B(4.5,.45,.6,'#1d1410',0,.8,.4,g);return{g,ir,lid,ln}});
  h.brow=[-1,1].map(s=>{const g=grp(hd,s*4.3*v,14.2*v,9.2*v);B(eu?4.4:5,eu?.95:.9,.7,eu?'#14100e':c.hair[0],-s*.2,0,0,g);if(eu)B(1.3,.6,.7,'#14100e',s*2.5,-.3,0,g);return{g,s}});
  const mo=h.mouthG=grp(hd,0,4.4*v,9*v);
  if(eu)for(const s of[-1,1]){B(2.6,.62,.6,'#14100e',s*1.75,6.95,9.15);B(1.5,.6,.6,'#14100e',s*3.6,6.6,9.15);B(.7,.6,.6,'#14100e',s*4.5,6.15,9.15)}
  h.mc=grp(mo);B(6,.55,.4,'#7c3f33',0,.5,.1,h.mc);B(4.6,.9,.5,c.lip||'#c9786a',0,-.25,.12,h.mc);
  h.mo=grp(mo);h.mb=B(6.4,2.6,.3,'#2a100e',0,-.2,.08,h.mo);h.mt=B(5.4,.8,.35,'#ddd6cb',0,.7,.18,h.mo);h.mg=B(3,.8,.35,'#d8606a',0,-.9,.16,h.mo);
  h.set=(p)=>{ // olhos, sobrancelha, boca
    const b=p.blink||0,hood=p.hood??.22;
    for(const e of h.eyes){const L=cl(Math.max(b,hood))*2.7;e.lid.scale.y=Math.max(.05,L)*v;e.lid.position.y=(1.35-L/2)*v;e.ln.position.y=(1.35-L)*v;e.ir.position.set((p.lx||0)*.9*v,(p.ly||0)*.3*v,0)}
    for(const w of h.brow){w.g.position.y=(14.2+(p.brow||0))*v;w.g.rotation.z=w.s*(p.ang||0)}
    const m=p.mouth||0;h.mo.visible=m>.16;h.mc.visible=!h.mo.visible;h.mo.scale.set(lerp(.85,1.05,m),lerp(.55,1.25,cl(m)),1);h.mouthG.rotation.z=p.smirk||0;h.mc.scale.x=p.mw||1};
  h.pose=(a)=>{const[L,Rr]=h.arm;const d={lz:.1,lx:0,le:-.15,ly:0,rz:.1,rx:0,re:-.15,ry:0,...a};
    L.sh.rotation.set(d.lx,d.ly,-d.lz,'ZXY');Rr.sh.rotation.set(d.rx,d.ry,d.rz,'ZXY');L.el.rotation.x=d.le;Rr.el.rotation.x=d.re;L.finger.visible=!!d.lf;Rr.finger.visible=!!d.rf};
  h.walk=(ph,k=1)=>{h.leg[0].rotation.x=Math.sin(ph)*.6*k;h.leg[1].rotation.x=-Math.sin(ph)*.6*k;h.body.position.y=Math.abs(Math.cos(ph))*.1*k};
  h.set({});h.pose({});return h}
export const mixp=(a,b,k)=>{const o={};for(const n of new Set([...Object.keys(a),...Object.keys(b)])){const D={lz:.1,rz:.1,le:-.15,re:-.15}[n]??0;const x=a[n]??D,y=b[n]??D;o[n]=typeof x==='boolean'||typeof y==='boolean'?(k>.5?b[n]:a[n]):lerp(x,y,k)}return o};

// ---------- mascote "Site": janelinha de navegador
export function site(){
  const s={root:new THREE.Group()};s.b=grp(s.root,0,.35,0);const q=new Vox();
  q.box(-10,0,-5,20,17,10,(x,y)=>'#efe6d6');q.box(-10,13,-5,20,4,10,'#ff7a3c');q.box(-9,17,-4,18,1,8,'#ff9a5e');
  for(const x of[-10,9])for(const y of[0,16]){for(let z=-5;z<5;z++)q.del(x,y,z)}
  s.b.add(q.mesh(V,.03));const v=V;
  ['#ffe0c9','#ffd23f','#2fd07a'].forEach((c,i)=>box(s.b,1.5*v,1.5*v,.4*v,c,(-7.5+i*2.4)*v,15*v,5.1*v,false));
  box(s.b,7*v,1.5*v,.3*v,'#fff5ea',4*v,15*v,5.1*v,false);
  s.eye=[-1,1].map(k=>{const g=grp(s.b,k*4.2*v,8*v,5.1*v);box(g,2.8*v,3.4*v,.3*v,'#1c1a22',0,0,0,false);box(g,1.1*v,1.1*v,.4*v,'#ffffff',.6*v,.8*v,.03,false);return g});
  for(const k of[-1,1])box(s.b,2.4*v,1.2*v,.3*v,'#ff9f8a',k*7*v,5.2*v,5.1*v,false);
  s.m0=box(s.b,3*v,.7*v,.3*v,'#1c1a22',0,5*v,5.1*v,false);s.m1=box(s.b,3.2*v,2*v,.3*v,'#5b1e22',0,4.6*v,5.1*v,false);
  s.arm=[-1,1].map(k=>{const g=grp(s.b,k*1.12,.95,.1);box(g,.28,.7,.32,'#ff7a3c',k*.08,-.3,0);return g});
  for(const k of[-1,1])box(s.root,.5,.4,.6,'#2b2733',k*.5,.2,.05);
  // cursor flutuante
  const cu=new Vox(),A=['X......','XX.....','XXX....','XXXX...','XXXXX..','XXXXXX.','XXXX...','X.XX...','...XX..'];A.forEach((r,y)=>[...r].forEach((ch,x)=>ch==='X'&&cu.set(x-3,8-y-4,0,'#fff')));
  s.cur=grp(s.root,0,2.95,0);const cm=cu.mesh(.1,0);cm.material=glow('#5dffa0',1.7);cm.castShadow=false;s.cur.add(cm);
  s.up=(t,o={})=>{s.cur.rotation.y=Math.sin(t*2.2)*.7;s.cur.position.y=2.95+Math.sin(t*3)*.09;const bl=(t*.37+(o.seed||0))%1>.955?.12:1;for(const e of s.eye)e.scale.y=o.happy?.35:bl;s.m1.visible=!!o.open;s.m0.visible=!o.open;
    const hop=o.hop?Math.abs(Math.sin(t*8))*.25:0;s.b.position.y=.35+hop;s.b.scale.set(1-.03*Math.sin(t*4),1+.03*Math.sin(t*4),1);s.arm[0].rotation.z=-(o.al??.2)-Math.sin(t*5)*.08;s.arm[1].rotation.z=(o.ar??.2)+Math.sin(t*5)*.08};
  return s}

// ---------- texturas/cartoes
export function tex(w,h,draw){const cv=document.createElement('canvas');cv.width=w;cv.height=h;const g=cv.getContext('2d');const x=new THREE.CanvasTexture(cv);x.colorSpace=THREE.SRGBColorSpace;x.anisotropy=8;x.draw=f=>{g.clearRect(0,0,w,h);f(g,w,h);x.needsUpdate=true};if(draw)x.draw(draw);return x}
export function card(p,w,h,draw,o={}){const g=grp(p,o.x,o.y,o.z),r=o.res||160,t=tex(Math.round(w*r),Math.round(h*r),(c,W,H)=>{c.scale(r/100,r/100);draw(c,W*100/r,H*100/r);c.setTransform(1,0,0,1,0,0)});
  const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:t,color:C('#fff').multiplyScalar(o.glow||(o.em<.21?.4:.66))}));m.position.z=(o.d||.12)/2+.011;m.receiveShadow=true;g.add(m);box(g,w,h,o.d||.12,o.edge||'#d8cbb4');g.tex=t;g.face=m;return g}
export const rr=(c,x,y,w,h,r,f)=>{c.beginPath();c.roundRect(x,y,w,h,r);c.fillStyle=f;c.fill()};
export const T=(c,s,x,y,sz,f='#15131a',a='left',w=800,fam='Inter')=>{c.font=`${w} ${sz}px ${fam}`;c.fillStyle=f;c.textAlign=a;c.textBaseline='middle';c.fillText(s,x,y)};
export const igGrad=(c,w,h)=>{const g=c.createLinearGradient(0,h,w,0);g.addColorStop(0,'#ffb03a');g.addColorStop(.45,'#f0386b');g.addColorStop(1,'#8a3ae0');return g};
export const cam=(c,x,y,s,col='#fff',lw=.1)=>{c.strokeStyle=col;c.lineWidth=s*lw;c.beginPath();c.roundRect(x-s/2,y-s/2,s,s,s*.28);c.stroke();c.beginPath();c.arc(x,y,s*.24,0,7);c.stroke();c.fillStyle=col;c.beginPath();c.arc(x+s*.28,y-s*.28,s*.06,0,7);c.fill()};
export function heart(p,s=.12,c='#ff3057'){const q=new Vox();['.XX.XX.','XXXXXXX','XXXXXXX','.XXXXX.','..XXX..','...X...'].forEach((r,y)=>[...r].forEach((k,x)=>k==='X'&&q.box(x-3,2-y,0,1,1,2,'#fff')));const m=q.mesh(s,0);m.material=glow(c,1.3);m.castShadow=false;const g=grp(p);g.add(m);return g}

// ---------- nuvem que estoura
const SG=new THREE.IcosahedronGeometry(1,3);
export function puff(p,x,y,z,s=1){const g=grp(p,x,y,z),a=[];for(let i=0;i<11;i++){const m=new THREE.Mesh(SG,lam({color:'#f6f1ea',emissive:'#8a86a0',emissiveIntensity:.35}));m.castShadow=true;g.add(m);a.push(m)}
  g.at=(t,t0)=>{const k=(t-t0)/.75;g.visible=k>0&&k<1;if(!g.visible)return;a.forEach((m,i)=>{const A=rnd(i+3)*6.28,r=(.35+.75*rnd(i*3+1))*s*out(k,0,.6);m.position.set(Math.cos(A)*r,Math.sin(A)*r+k*.4*s,(rnd(i*7)-.2)*.6*s);m.scale.setScalar(Math.max(.001,s*(.35+.3*rnd(i*5))*Math.min(1,k*9)*(1-k*k)))})};return g}
export function cloud(p,x,y,z,w,s=1){const g=grp(p,x,y,z);const mt=lam({color:'#efe6f2',emissive:'#4b4374',emissiveIntensity:.35});for(let i=0;i<16;i++){const m=new THREE.Mesh(SG,mt);const a=i/16*6.28;m.position.set(Math.cos(a)*w*(.75+.2*rnd(i)),(rnd(i*3)-.7)*.35,Math.sin(a)*w*.42*(.8+.3*rnd(i*2)));m.scale.set(s*(.9+.5*rnd(i*4)),s*(.7+.35*rnd(i*6)),s*(.9+.3*rnd(i*8)));m.castShadow=m.receiveShadow=true;g.add(m)}const c=new THREE.Mesh(SG,mt);c.scale.set(w,s*.75,w*.55);c.receiveShadow=true;g.add(c);return g}
export function confetti(p,n=90){const cs=['#ffd23f','#2fd07a','#ff5a4e','#4d8dff','#ff8ad0','#fff'],a=[],g=grp(p);for(let i=0;i<n;i++){a.push(box(g,.1,.16,.03,glow(cs[i%6],.95),0,0,0,false))}
  g.at=(t,t0,x,y,z,k=1)=>{const u=t-t0;g.visible=u>0&&u<3;if(!g.visible)return;a.forEach((m,i)=>{const A=rnd(i)*6.28,sp=(1.5+3*rnd(i*3))*k;m.position.set(x+Math.cos(A)*sp*(1-Math.exp(-2*u)),y+(2+3.4*rnd(i*7))*k*(1-Math.exp(-2.4*u))*1.2-1.7*u*u*.8,z+Math.sin(A)*sp*.5*(1-Math.exp(-2*u)));m.rotation.set(u*6*rnd(i*2),u*7*rnd(i*5),i)})};return g}

// ---------- cenario
export function beam(p,x,z,tilt,o={}){const g=new THREE.ConeGeometry(o.r||3.4,o.h||17,40,1,true);const m=new THREE.Mesh(g,new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:2,blending:THREE.AdditiveBlending,uniforms:{c:{value:C(o.c||'#ffe9c4')},a:{value:o.a??.16}},vertexShader:'varying vec2 u;varying vec3 n,w;void main(){u=uv;n=normalize(normalMatrix*normal);vec4 q=modelViewMatrix*vec4(position,1.);w=-normalize(q.xyz);gl_Position=projectionMatrix*q;}',fragmentShader:'uniform vec3 c;uniform float a;varying vec2 u;varying vec3 n,w;void main(){float e=pow(abs(dot(normalize(n),w)),1.4);gl_FragColor=vec4(c*a*e*smoothstep(0.,.5,u.y)*(.35+u.y),1.);}'}));m.position.set(x,(o.h||17)/2-.5,z);m.rotation.z=tilt;p.add(m);return m}
export function city(p,o={}){const g=grp(p),wm=glow('#ffc766',.95),wd=lam({color:'#2a2747'});for(let i=0;i<13;i++){const x=(i-6)*2.7+rnd(i)*1,h=7+rnd(i*3)*11,z=-11-rnd(i*5)*5;box(g,2.6,h,2,o.c||'#1d1a3a',x,h/2,z);for(let a=0;a<3;a++)for(let b=0;b<h/1.7-1;b++){const on=rnd(i*31+a*7+b*13)>.62;if(on||rnd(i+a+b*3)>.5)box(g,.42,.6,.05,on?wm:wd,x-.8+a*.8,1.3+b*1.6,z+1.03,false)}}return g}
export function lights(p,y,z,w=14){const cs=['#ffd27a','#ff7a9a','#7ad0ff','#ffd27a','#9affc0'];for(let i=0;i<15;i++){const x=(i-7)*w/14,s=Math.sin(i/14*Math.PI*3)**2*.5;box(p,.24,.32,.24,glow(cs[i%5],1.8),x,y-s,z,false)}}
export function motes(p,n=46){const a=[],g=grp(p),m=glow('#ffe9c0',.8);for(let i=0;i<n;i++)a.push(box(g,.045,.045,.045,m,0,0,0,false));g.at=t=>a.forEach((q,i)=>q.position.set((rnd(i)-.5)*13+Math.sin(t*.5+i)*.4,(rnd(i*3)*10+t*(.12+.2*rnd(i*9)))%10,-9+rnd(i*7)*8));return g}
export function floor(p,c){const m=new THREE.Mesh(new THREE.PlaneGeometry(80,60),lam({color:c}));m.rotation.x=-Math.PI/2;m.receiveShadow=true;p.add(m);const q=lam({color:C(c).multiplyScalar(.82)});for(let i=-6;i<=6;i++){box(p,.035,.01,44,q,i*2.2,.005,-8,false)}for(let i=0;i<14;i++)box(p,40,.01,.035,q,0,.005,6-i*2.2,false);return m}
export function rig(p,o={}){p.add(new THREE.HemisphereLight(o.sky||'#9a9bd8',o.gr||'#3a2f4a',o.hi??1.15));const s=new THREE.SpotLight(o.key||'#ffe6cf',o.ki??400,60,.55,.55,1.75);s.position.set(...(o.pos||[3.5,13,12]));s.target.position.set(...(o.tgt||[0,2,0]));s.castShadow=true;s.shadow.mapSize.set(2048,2048);s.shadow.bias=-.0006;s.shadow.normalBias=.03;s.shadow.camera.near=4;s.shadow.camera.far=40;s.shadow.radius=3;p.add(s,s.target);
  const r=new THREE.DirectionalLight(o.rim||'#6f8cff',o.ri??2.6);r.position.set(-6,7,-8);p.add(r);const r2=new THREE.DirectionalLight(o.rim2||'#ff9a6a',o.ri2??1.1);r2.position.set(8,5,-6);p.add(r2);const f=new THREE.DirectionalLight('#cfd4ff',o.fi??.55);f.position.set(-4,3,10);p.add(f);return s}
