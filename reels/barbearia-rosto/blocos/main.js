import {THREE,cl,sm,pop,out,rnd,noise,human} from './lib.js';
import {scenes,titles,sons} from './scenes.js';
import {FontLoader} from 'three/addons/loaders/FontLoader.js';
import {TextGeometry} from 'three/addons/geometries/TextGeometry.js';
const MODO=new URLSearchParams(location.search).get('m')||'cartao',W=900,H=MODO==='cheia'?1090:440,FPS=30;window.clean=1;
const J=async f=>(await fetch(f)).json(),data=await J('data.json'),P=await J('projeto.json'),VISTAS=await J('vistas.json');
if(!data.warp&&!data.env)throw new Error('rode ferramentas/prep.py antes');
await Promise.all(['900 40px Inter','800 40px Inter','700 40px Inter','600 40px Inter','700 40px JBM'].map(f=>document.fonts.load(f,'Aãç')));
const cv=document.createElement('canvas');const R=new THREE.WebGLRenderer({canvas:cv,antialias:false,preserveDrawingBuffer:true});
R.setSize(W,H,false);R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFShadowMap;R.toneMapping=THREE.NoToneMapping;R.outputColorSpace=THREE.LinearSRGBColorSpace;
const HF={type:THREE.HalfFloatType,minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter};
const S=+(new URLSearchParams(location.search).get('ss')||1);
const rt=new THREE.WebGLRenderTarget(W*S,H*S,{...HF,samples:4});rt.depthTexture=new THREE.DepthTexture(W*S,H*S,THREE.UnsignedIntType);
const mk=(k)=>new THREE.WebGLRenderTarget(W/k,H/k,{...HF,depthBuffer:false});
const b1=mk(4),b2=mk(4),d1=mk(3),d2=mk(3),g1=mk(12),g2=mk(12);
const qs=new THREE.Scene(),qc=new THREE.OrthographicCamera(-1,1,1,-1,0,1),qm=new THREE.Mesh(new THREE.PlaneGeometry(2,2));qs.add(qm);qm.frustumCulled=false;
const sh=(u,f)=>new THREE.ShaderMaterial({uniforms:u,depthTest:false,depthWrite:false,vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:'varying vec2 u;'+f});
const br=sh({t:{value:null},k:{value:0}},'uniform sampler2D t;uniform float k;void main(){vec3 c=texture2D(t,u).rgb;float l=max(c.r,max(c.g,c.b));gl_FragColor=vec4(min(c*smoothstep(k,k+.5,l),vec3(6.)),1.);}');
const bl=sh({t:{value:null},d:{value:new THREE.Vector2()}},'uniform sampler2D t;uniform vec2 d;void main(){vec3 c=texture2D(t,u).rgb*.2;float w=.2;for(int i=1;i<7;i++){float f=exp(-float(i*i)/14.)*.2;c+=(texture2D(t,u+d*float(i)).rgb+texture2D(t,u-d*float(i)).rgb)*f;w+=2.*f;}gl_FragColor=vec4(c/w,1.);}');
const fin=sh({t:{value:null},d:{value:null},b:{value:null},g:{value:null},z:{value:null},foc:{value:20},rng:{value:6},time:{value:0},near:{value:1},far:{value:90},ab:{value:.0022},fl:{value:0}},`uniform sampler2D t,d,b,g,z;uniform float foc,rng,time,near,far,ab,fl;
float dep(vec2 p){float q=texture2D(z,p).r*2.-1.;return 2.*near*far/(far+near-q*(far-near));}
vec3 S(vec2 p){float k=dep(p)-foc;float m=smoothstep(rng,rng*3.6,k)*.95+smoothstep(rng*.55,rng*1.1,-k)*.9;return mix(texture2D(t,p).rgb,texture2D(d,p).rgb,clamp(m,0.,1.));}
vec3 A(vec3 x){x*=.92;return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233))+time*7.)*43758.5453);}
void main(){vec2 c=u-.5;float r=dot(c,c);vec2 o=c*ab*(.3+r*9.);vec3 s=vec3(S(u+o).r,S(u).g,S(u-o).b);
vec3 G=texture2D(b,u).rgb*.5+vec3(texture2D(g,u+o*3.).r,texture2D(g,u).g,texture2D(g,u-o*3.).b)*.42;s+=G;s*=1.-smoothstep(.1,.62,r)*.62;s=A(s*1.12);s=mix(s,vec3(1.),fl);
s=pow(s,vec3(1./2.2));s=mix(vec3(dot(s,vec3(.3,.6,.1))),s,1.1);s+=(h(floor(u*vec2(540.,960.)))-.5)*.018;gl_FragColor=vec4(s,1.);}`);
const pass=(m,to)=>{qm.material=m;R.setRenderTarget(to);R.render(qs,qc)};
const blur=(a,b,px)=>{for(const s of[1,2]){bl.uniforms.t.value=a.texture;bl.uniforms.d.value.set(px*s/a.width,0);pass(bl,b);bl.uniforms.t.value=b.texture;bl.uniforms.d.value.set(0,px*s/a.height);pass(bl,a)}};

// ---- titulos em letras 3D
const TW=1080,TH=460,tcv=document.createElement('canvas'),TR=new THREE.WebGLRenderer({canvas:tcv,alpha:true,antialias:true,preserveDrawingBuffer:true});TR.setSize(TW,TH,false);TR.toneMapping=THREE.NoToneMapping;TR.shadowMap.enabled=false;
const ts=new THREE.Scene(),tc=new THREE.PerspectiveCamera(24,TW/TH,1,60);tc.position.set(0,0,TH/100/2/Math.tan(12*Math.PI/180));
ts.add(new THREE.HemisphereLight('#ffffff','#8a6a80',1.5));{const k=new THREE.DirectionalLight('#fff3df',2.3);k.position.set(-3,5,7);ts.add(k);const r=new THREE.DirectionalLight('#ff8a5a',1.4);r.position.set(6,-3,2);ts.add(r)}
const font=new FontLoader().parse(await (await fetch('inter3d.json')).json());
const lm=(f,sd)=>[new THREE.MeshLambertMaterial({color:f}),new THREE.MeshLambertMaterial({color:sd})];
const M0=lm(P.titulo.cor,P.titulo.lado),M1=lm(P.titulo.destaque,P.titulo.ladoDestaque);
const lp=w=>w.toUpperCase().replace(/[.,!?:“”"]/g,''),DS=new Set(P.titulo.palavras.map(lp)),HL={test:w=>DS.has(lp(w))};
for(const [,x] of titles)for(const ch of x)if(ch!==' '&&!font.data.glyphs[ch])throw new Error(`titulo "${x}": letra "${ch}" fora da fonte 3D (use maiusculas)`);
const gc={},adv=(ch,z)=>font.data.glyphs[ch].ha/font.data.resolution*z;
const geo=(ch,z)=>gc[ch+z]||(gc[ch+z]=(()=>{const g=new TextGeometry(ch,{font,size:z,depth:z*.26,curveSegments:5,bevelEnabled:false});g.translate(-adv(ch,z)/2,-z*.364,-z*.13);return g})());
const kern=(a,b)=>/^(TA|AT|AV|VA|LT|LV|TO|FA|RT|RV)$/.test((a||'')+(b||''))?-.075:0;
function buildTitle(tx,force){const root=new THREE.Group(),ls=[];const words=tx.split(' '),len=tx.length;
  let lines=[words];if(len>11&&words.length>1){let best=1e9;for(let i=1;i<words.length;i++){const a=words.slice(0,i).join(' ').length,b=words.slice(i).join(' ').length,d=Math.max(a,b)+(a>b?.3:0);if(d<best){best=d;lines=[words.slice(0,i),words.slice(i)]}}}
  if(force)lines=force;const track=-.012,wd=(l,z)=>[...l.join(' ')].reduce((s,c,i,A)=>s+(c===' '?z*.25:adv(c,z)+(track+kern(c,A[i+1]))*z),0);let n=0;
  const zs=lines.map((l,i)=>window.zs?window.zs[i]:Math.min(lines.length>1?1.3:1.75,9.1/wd(l,1)));const H=zs.reduce((s,z)=>s+z*.727,0)+(lines.length-1)*.24;let y=H/2;
  lines.forEach((l,li)=>{const z=zs[li];let x=-wd(l,z)/2;y-=z*.364;l.forEach(w=>{const hi=HL.test(w);[...w].forEach((ch,ci,A)=>{const a=adv(ch,z),p=new THREE.Group(),m=new THREE.Mesh(geo(ch,z),hi?M1:M0);p.add(m);p.position.set(x+a/2,y,0);root.add(p);ls.push({p,m,n:n++,x:p.position.x,y,hi});x+=a+(track+kern(ch,A[ci+1]))*z});x+=z*.25});y-=z*.364+.24});
  root.visible=false;ts.add(root);return{root,ls,N:n}}
const TT=titles.map(([t0,tx],i)=>({t0,t1:titles[i+1]?titles[i+1][0]:1e9,...buildTitle(tx)}));
function drawTitle(t){for(const T of TT){T.root.visible=t>=T.t0-.02&&t<T.t1;if(!T.root.visible)continue;const u=t-T.t0+(T.t0===0?.5:0),st=Math.min(.028,.42/T.N);
    for(const L of T.ls){const a=u-L.n*st,k=pop(a,0,.36),q=cl(a/.36),ex=cl((t-(T.t1-.15)-L.n*.002)/.13);L.p.visible=a>0;
      L.p.scale.setScalar(Math.max(.001,(.35+.65*k)*(1-ex*ex)));L.p.rotation.set((1-q)*(1-q)*-2.4+ex*1.3,Math.sin(t*1.7+L.x*.35)*.13+(1-q)*.5,Math.sin(t*2.1+L.n)*.012);L.p.position.set(L.x,L.y-(1-k)*.9+ex*.5+Math.sin(t*2.6+L.n*.45)*.022,(L.hi?.12+.1*Math.max(0,Math.sin(t*4)):0)+(1-k)*1.2)}
    T.root.rotation.set(-.2+Math.sin(t*1.1)*.03,Math.sin(t*.9)*.09,-.012)}
  TR.render(ts,tc);o.save();o.shadowColor='rgba(8,4,20,.75)';o.shadowBlur=26;o.shadowOffsetY=12;o.drawImage(tcv,0,P.titulo.y-TH/2);o.restore()}

// ---- legenda limpa: palavra sobe do desfoque, a falada acende
const oc=document.createElement('canvas');oc.width=W;oc.height=H;const o=oc.getContext('2d');document.body.append(oc);
function caption(t){const C=data.chunks,ci=C.findIndex((c,n)=>t>=c[0].s-.06&&(n===C.length-1||t<C[n+1][0].s-.06));if(ci<0)return;const c=C[ci],end=c[c.length-1].e+.5;if(t>end)return;
  o.save();o.textBaseline='alphabetic';o.textAlign='center';o.lineJoin='round';let z=P.legenda.tamanho;const F=()=>o.font=`800 ${z}px Inter`;F();o.letterSpacing='-1.5px';const sp=()=>z*.4,tw=()=>c.reduce((s,w)=>s+o.measureText(w.t).width,0)+(c.length-1)*sp();while(tw()>900){z-=2;F()}
  let x=W/2-tw()/2;const g=1-sm(t,end-.12,end);c.forEach((w,n)=>{const ww=o.measureText(w.t).width,u=t-(c[0].s-.06)-n*.045,k=out(u,0,.26),act=t>=w.s-.04&&(n===c.length-1||t<c[n+1].s-.04),A=act?pop(t,w.s-.04,.2):0;if(u>0){o.save();o.globalAlpha=k*g;o.translate(x+ww/2,P.legenda.y+(1-k)*44-A*5);const s=1+A*.07;o.scale(s,s);if(k<.97)o.filter=`blur(${((1-k)*11).toFixed(1)}px)`;
      o.shadowColor='rgba(0,0,0,.6)';o.shadowBlur=18;o.shadowOffsetY=5;o.strokeStyle=P.legenda.contorno;o.lineWidth=13;o.strokeText(w.t,0,0);o.shadowColor='transparent';o.fillStyle=act?P.legenda.ativa:P.legenda.cor;o.fillText(w.t,0,0);o.restore()}x+=ww+sp()});o.restore()}
// tempo da narracao nova -> tempo das cenas
const WP=data.warp||[[0,0],[1e3,1e3]];const warp=T=>{let i=0;while(i<WP.length-2&&WP[i+1][0]<=T)i++;const[a,b]=WP[i],[c,d]=WP[i+1];return b+(T-a)/(c-a)*(d-b)};
const camr=new THREE.PerspectiveCamera(30,1080/1920,1,90);const built={};
export function camAt(t,K){let i=0;while(i<K.length-1&&K[i+1][0]<=t)i++;const a=K[i],b=K[i+1];if(!b||b[7]===1)return a.slice(1,7);let x=cl((t-a[0])/(b[0]-a[0]));x=x*x*x*(x*(x*6-15)+10);return a.slice(1,7).map((v,n)=>v+(b[n+1]-v)*x)}
window.nframes=Math.round((data.dur)*FPS);
window.frame=(f)=>{const vis=VISTAS.find(v=>f>=v.a&&f<v.b);camr.setViewOffset(1080,1920,...vis.v);const tt=f/FPS,t=warp(tt);let i=0;while(i<scenes.length-1&&scenes[i+1].t0<=t)i++;
  const s=scenes[i];if(!built[i]){const sc=new THREE.Scene();sc.background=new THREE.Color(s.bg||'#17153a');built[i]={sc,up:s.build(sc)}}
  const env=k=>data.env[cl(Math.round(k*FPS),0,data.env.length-1)]||0;const e=(env(tt)*.6+env(tt+.034)*.4)*(tt<(data.voz)?1:0);
  const {cam:K,shake=0,foc,rng=7,fl=0,noz}=built[i].up(t,{e,env});const c=camAt(t,K);
  camr.position.set(c[0]+noise(t*.8,1)*.1+Math.sin(t*91)*shake*.22,c[1]+noise(t*.7,2)*.08+Math.cos(t*113)*shake*.22,c[2]);camr.lookAt(c[3]+noise(t*.6,3)*.05,c[4]+Math.sin(t*77)*shake*.12,c[5]);camr.rotation.z+=noise(t*.5,5)*.006;if(window.dy){camr.position.y+=window.dy;camr.position.z+=window.dz||0;camr.updateMatrixWorld()}
  R.setRenderTarget(rt);R.render(built[i].sc,camr);
  br.uniforms.t.value=rt.texture;br.uniforms.k.value=.95;pass(br,b1);bl.uniforms.t.value=b1.texture;bl.uniforms.d.value.set(0,0);pass(bl,g1);blur(b1,b2,1.2);blur(g1,g2,1.5);
  bl.uniforms.t.value=rt.texture;pass(bl,d1);blur(d1,d2,1.3);
  const u=fin.uniforms;u.t.value=rt.texture;u.d.value=d1.texture;u.b.value=b1.texture;u.g.value=g1.texture;u.z.value=rt.depthTexture;u.foc.value=foc??camr.position.distanceTo(new THREE.Vector3(c[3],c[4],c[5]));u.rng.value=rng;u.time.value=f%97;u.fl.value=fl;pass(fin,null);
  o.setTransform(1,0,0,1,0,0);o.drawImage(cv,0,0);if(!window.clean){drawTitle(t);caption(tt)}return i};
window.grab=(q=.95)=>oc.toDataURL('image/jpeg',q).split(',')[1];
const linhas=C=>C.linhas.map(l=>l.split(' '));
// capa 'cena': um instante do filme, sem legenda, com titulo proprio
const capaCena=C=>{window.clean=1;window.dy=C.sobe||0;window.dz=C.afasta||0;window.nUp=C.placa||0;frame(Math.round(C.tempo*FPS));for(const T of TT)T.root.visible=false;
  window.zs=C.tamanhos;const T=buildTitle('',linhas(C));window.zs=null;T.root.visible=true;T.root.rotation.set(-.2,.05,-.012);TR.render(ts,tc);T.root.visible=false;
  const g=o.createLinearGradient(0,0,0,800);g.addColorStop(0,'rgba(8,4,24,.55)');g.addColorStop(1,'rgba(8,4,24,0)');o.fillStyle=g;o.fillRect(0,0,W,800);
  o.save();o.shadowColor='rgba(8,4,20,.8)';o.shadowBlur=30;o.shadowOffsetY=14;o.drawImage(tcv,0,C.y-TH/2);o.restore();window.clean=0;window.dy=0;window.nUp=0;return grab(.96)};
// capa 'clara': fundo da grade do perfil, etiquetas e personagem grande
const capaClara=C=>{const v={hi:2,ki:2.4,ry:.12,cy:4.4,cz:21,ty:4.6,py:-1.35,...C.camera},c0=C.cores;
  const s=new THREE.Scene(),c2=document.createElement('canvas'),q=new THREE.WebGLRenderer({canvas:c2,alpha:true,antialias:true,preserveDrawingBuffer:true});q.setSize(W,H,false);q.shadowMap.enabled=true;q.shadowMap.type=THREE.PCFShadowMap;q.toneMapping=THREE.NoToneMapping;
  s.add(new THREE.HemisphereLight('#ffffff','#cfc4b8',v.hi));const k=new THREE.DirectionalLight('#fff4e4',v.ki);k.position.set(-5,11,13);k.castShadow=true;k.shadow.mapSize.set(4096,4096);Object.assign(k.shadow.camera,{left:-8,right:8,top:12,bottom:-4,near:1,far:40});k.shadow.normalBias=.03;k.shadow.radius=4;s.add(k);
  const f=new THREE.DirectionalLight('#dfe9ff',.7);f.position.set(8,4,6);s.add(f);
  const r=human(P.personagem||{});r.root.rotation.y=v.ry;s.add(r.root);r.pose({lz:.95,lx:-.5,le:-1.5,rz:.95,rx:-.5,re:-1.5});r.set({brow:1,ang:-.1,mouth:.75,hood:0,...C.rosto});r.root.position.y=v.py||0;
  const c=new THREE.PerspectiveCamera(24,W/H,1,90);c.position.set(0,v.cy,v.cz);c.lookAt(0,v.ty,0);q.render(s,c);
  o.setTransform(1,0,0,1,0,0);o.filter='none';o.fillStyle=c0.fundo;o.fillRect(0,0,W,H);o.fillStyle=c0.grade;for(let i=0;i<=W;i+=90)o.fillRect(i,0,2,H);for(let i=0;i<=H;i+=90)o.fillRect(0,i,W,2);
  o.save();o.shadowColor='rgba(60,45,30,.28)';o.shadowBlur=50;o.shadowOffsetX=16;o.shadowOffsetY=22;o.drawImage(c2,0,0);o.restore();
  const old=[M0[0].color.clone(),M0[1].color.clone(),M1[0].color.clone(),M1[1].color.clone()];M0[0].color.set(c0.texto);M0[1].color.set(c0.textoLado);M1[0].color.set(c0.destaque);M1[1].color.set(c0.destaqueLado);
  for(const T of TT)T.root.visible=false;const rl=ts.children.filter(x=>x.isDirectionalLight)[1],rc=rl.color.clone();rl.color.set('#ffffff');window.zs=C.tamanhos;const T=buildTitle('',linhas(C));window.zs=null;const de=linhas(C).slice(0,C.linhaDestaque??1).flat().join('').length;for(const L of T.ls)L.m.material=L.n>=de?M1:M0;T.root.visible=true;T.root.rotation.set(-.2,.05,-.012);TR.render(ts,tc);T.root.visible=false;
  o.save();o.shadowColor='rgba(60,45,30,.3)';o.shadowBlur=22;o.shadowOffsetY=10;o.drawImage(tcv,0,C.y-TH/2);o.restore();
  const tag=(x,y,t,bg)=>{o.font='700 50px JBM';o.letterSpacing='4px';o.textAlign='left';o.textBaseline='middle';const w=o.measureText(t).width+64;o.save();o.shadowColor='rgba(60,45,30,.3)';o.shadowBlur=16;o.shadowOffsetY=7;o.fillStyle=bg;o.beginPath();o.roundRect(W/2-w/2,y,w,84,10);o.fill();o.restore();o.fillStyle='#fff';o.fillText(t,W/2-w/2+34,y+45);o.letterSpacing='0px'};
  rl.color.copy(rc);(C.etiquetas||[]).forEach(a=>tag(0,a.y,a.texto,a.cor||c0.etiqueta));[M0[0],M0[1],M1[0],M1[1]].forEach((m,i)=>m.color.copy(old[i]));return grab(.96)};
window.capa=()=>P.capa.tipo==='cena'?capaCena(P.capa):capaClara(P.capa);
window.sons=sons;window.ready=1;
