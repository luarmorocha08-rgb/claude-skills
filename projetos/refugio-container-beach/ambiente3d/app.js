{
const $=i=>document.getElementById(i), T=THREE, V3=T.Vector3, cl=(x,a,b)=>Math.min(b,Math.max(a,x)), touch=matchMedia('(pointer:coarse)').matches, calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const fail=m=>{$('msg').textContent=m;$('bar').hidden=true};
let R; try{R=new T.WebGLRenderer({canvas:$('c'),antialias:true,powerPreference:'high-performance'})}catch(e){fail('Este navegador não abriu o 3D. Tente em outro navegador ou aparelho.')}
if(R){
R.setPixelRatio(Math.min(devicePixelRatio,touch?1.6:2)); R.toneMapping=T.AgXToneMapping; R.toneMappingExposure=1;
const scene=new T.Scene, cam=new T.PerspectiveCamera(68,1,.05,220); cam.up.set(0,0,1); scene.matrixAutoUpdate=false;
const U={uN:{value:0},uE:{value:1},uW:{value:new V3(1,1,1)},uT:{value:0},uX:{value:0}};   // noite, exposição, balanço de branco, tempo, telhado retirado
const OUT=`
#include <tonemapping_fragment>
 gl_FragColor.rgb=clamp(gl_FragColor.rgb,0.,1.); float lu=dot(gl_FragColor.rgb,vec3(.2126,.7152,.0722)); gl_FragColor.rgb=mix(vec3(lu),gl_FragColor.rgb,1.12); gl_FragColor.rgb=pow(max(gl_FragColor.rgb,0.),vec3(1.22))*1.06;
 #include <colorspace_fragment>`;
const HEAD=`uniform float uN,uE,uT,uX;uniform vec3 uW;varying vec3 vP;`;
const SKY=`vec3 sky(vec3 d){float t=smoothstep(0.,.55,max(d.z,0.));vec3 a=mix(vec3(.72,.82,.92),vec3(.16,.34,.72),t),b=mix(vec3(.022,.036,.080),vec3(.007,.013,.038),t);return mix(a,b,uN);}`;
const open=`float ex(vec3 p){float s=step(12.6,p.y)*step(p.x,2.6),g=step(5.9,p.y)*step(p.y,12.6);return mix(1.,mix(1.+2.4*s+.9*g,1.+.4*s,uN),uX);}`;
const col3=c=>new V3(...c);
function mat(o){ // material com luz pré-calculada
  const d={}; if(o.map)d.MAPA='';if(o.tex)d.TEX='';if(o.water)d.AGUA='';if(o.ground)d.CHAO='';if(o.scen)d.CENARIO='';if(o.emit)d.EMITE='';if(o.mirror)d.ESPELHO='';
  return new T.ShaderMaterial({defines:d,side:T.DoubleSide,uniforms:{...U,tC:{value:o.tex||null},tD:o.lD||{value:null},tN:o.lN||{value:null},c:{value:o.c||new V3(1,1,1)},s:{value:o.s||1},e:{value:o.emit||new V3}},
  vertexShader:`${HEAD}
  #ifdef MAPA
   attribute vec2 luz;varying vec2 vL;
  #endif
  #ifdef CENARIO
   attribute float tom;
  #endif
  attribute vec3 dia,noite,cor;varying vec2 vU;varying vec3 vD,vN,vC;uniform float s;
  void main(){vec4 w=modelMatrix*vec4(position,1.);vP=w.xyz;vC=cor*2.0078;
  #ifdef MAPA
   vU=uv/s;vL=luz;
  #else
   vU=vec2(w.x+w.y*.23+w.z*.61,w.y*.9+w.z*.77)/s;vD=dia*dia*4.;vN=noite*noite*4.;
  #endif
  #ifdef CENARIO
   vC=vec3(1.);vD=vec3(1.0,.96,.88)*tom;vN=vec3(.02,.03,.055)*tom;
  #endif
  gl_Position=projectionMatrix*viewMatrix*w;}`,
  fragmentShader:`${HEAD}${SKY}${open}uniform sampler2D tC,tD,tN;uniform vec3 c,e;varying vec2 vU;varying vec3 vD,vN,vC;
  #ifdef MAPA
   varying vec2 vL;
  #endif
  float ca(vec2 u){vec2 p=mod(u*3.6,6.2832)-250.,i=p;float c=1.,t=uT*.45+23.;for(int n=0;n<4;n++){float k=t*(1.-3.5/float(n+1));i=p+vec2(cos(k-i.x)+sin(k+i.y),sin(k-i.y)+cos(k+i.x));c+=1./length(vec2(p.x/(sin(i.x+k)/.005),p.y/(cos(i.y+k)/.005)));}c=1.17-pow(c/4.,1.4);return clamp(pow(abs(c),8.),0.,1.);}
  void main(){vec3 a=c*vC;
  #ifdef TEX
   a*=texture2D(tC,vU).rgb;
  #endif
  #ifdef MAPA
   vec3 d=texture2D(tD,vL).rgb,n=texture2D(tN,vL).rgb;d*=d*4.;n*=n*4.;
  #else
   vec3 d=vD,n=vN;
  #endif
  vec3 l=mix(d,n,uN);
  #ifdef CHAO
   vec3 g=vP.y>0.?vec3(.74,.71,.66):vP.y>-2.2?vec3(.42,.39,.35):vP.y>-14.?vec3(.10,.098,.095):vec3(.74,.71,.66);a*=g/max(c,vec3(.01));
  #endif
  vec3 o=a*l*ex(vP);
  #ifdef AGUA
   if(vP.z<.03){float k=ca(vP.xy+vP.z*.4);float dp=clamp(.02-vP.z,0.,1.3);o*=exp(-dp*vec3(1.15,.30,.22))*vec3(.62,.92,.95)*(.72+k*mix(2.4,1.7,uN));}
  #endif
  #ifdef ESPELHO
   vec3 mn=normalize(cross(dFdx(vP),dFdy(vP))),mr=reflect(normalize(vP-cameraPosition),mn);o=mix(vec3(.20,.13,.08),vec3(.66,.60,.52),smoothstep(-.45,.35,mr.z))*(l*.9+.04);
  #endif
  #ifdef EMITE
   o=e*mix(.45,1.6,uN);
  #endif
  #ifdef CHAO
   float f=smoothstep(12.,24.,length((vP.xy-vec2(2.5,12.5))*vec2(1.,.72)));
   vec3 vd=normalize(vP-cameraPosition);o=mix(o,sky(vec3(vd.xy,0.)),f);
  #endif
  gl_FragColor=vec4(o*uE*uW,1.);${OUT}}`});
}
const layers={base:new T.Group,cobertura:new T.Group,teto:new T.Group,entorno:new T.Group}; for(const k in layers)scene.add(layers[k]);
// ---- céu
const sky=new T.Mesh(new T.SphereGeometry(150,32,20),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,uniforms:U,vertexShader:`varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:`uniform float uN,uE;uniform vec3 uW;varying vec3 d;${SKY}float h(vec3 p){return fract(sin(dot(p,vec3(12.99,78.23,37.7)))*43758.5);}void main(){vec3 v=normalize(d),o=sky(v)*min(uE,1.35);vec3 q=v*90.,i=floor(q);float r=h(i);if(r>.985&&v.z>.05)o+=uN*smoothstep(.45,.0,length(q-i-.5))*(r-.985)*40.;gl_FragColor=vec4(o*uW,1.);${OUT}}`})); scene.add(sky);
// ---- água e vidro
const water=new T.Mesh(new T.PlaneGeometry(2.2,4),new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,uniforms:U,vertexShader:`varying vec3 vP;void main(){vec4 w=modelMatrix*vec4(position,1.);vP=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,
 fragmentShader:`${HEAD}${SKY}void main(){vec2 p=vP.xy;vec2 g=vec2(cos(p.x*7.+uT*1.3+sin(p.y*4.))+cos(p.x*13.-p.y*9.+uT*1.9)*.6,cos(p.y*8.-uT*1.1+sin(p.x*5.))+cos(p.y*15.+p.x*7.-uT*1.6)*.6)*.05;
 vec3 n=normalize(vec3(g,1.)),v=normalize(cameraPosition-vP);float f=.03+.97*pow(1.-max(dot(n,v),0.),5.);vec3 r=reflect(-v,n);vec3 o=sky(r)*1.1+mix(vec3(9.,8.5,7.),vec3(.0),uN)*pow(max(dot(r,normalize(vec3(-.38,-.48,.79))),0.),260.);
 o+=uN*vec3(1.,.7,.42)*.35*pow(max(0.,sin(r.y*38.)*sin(r.x*21.)),6.);gl_FragColor=vec4(o*uE*uW,clamp(f*1.3+.05,0.,1.));${OUT}}`})); water.position.set(1.6,3.75,.02); water.renderOrder=2; scene.add(water);
const glass=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,uniforms:U,vertexShader:`varying vec3 vP;void main(){vec4 w=modelMatrix*vec4(position,1.);vP=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,
 fragmentShader:`${HEAD}${SKY}void main(){vec3 n=normalize(cross(dFdx(vP),dFdy(vP))),v=normalize(cameraPosition-vP);float f=.05+.95*pow(1.-abs(dot(n,v)),5.);gl_FragColor=vec4(sky(reflect(-v,n)).rgb*min(uE,1.4)*uW,f*.7+.02);${OUT}}`});
// ---- carga
const img=(u,rep)=>new Promise((ok,no)=>new T.TextureLoader().load(u,t=>{if(rep){t.wrapS=t.wrapT=T.RepeatWrapping;t.colorSpace=T.SRGBColorSpace;t.anisotropy=8}else{t.generateMipmaps=false;t.minFilter=T.LinearFilter}ok(t)},undefined,no));
async function load(){
  const J=await(await fetch('cena.json')).json(), tot=J.bytes||10e6, rs=await fetch('geometria.json'); if(!rs.ok)throw 0; const rd=rs.body.getReader(), ch=[]; let n=0;
  for(;;){const{done,value}=await rd.read();if(done)break;ch.push(value);n+=value.length;$('bar').firstChild.style.width=Math.min(94,n/tot*94)+'%';$('msg').textContent=`Carregando ${(n/1e6).toFixed(1).replace('.',',')} de ${(tot/1e6).toFixed(1).replace('.',',')} MB`}
  const s=atob(await new Blob(ch).text().then(JSON.parse)),B=new Uint8Array(s.length);for(let i=0;i<s.length;i++)B[i]=s.charCodeAt(i);const buf=B.buffer;
  const names=[...new Set(Object.values(TEX).map(t=>t[0]))], tx={}; const [lD,lN]=(await Promise.all([img('luz_dia.webp'),img('luz_noite.webp'),...names.map(async k=>{tx[k]=await img(k+'.webp',1)})]));
  const ud={value:lD},un={value:lN},A=(C,r,s,nm)=>new T.BufferAttribute(new C(buf,r[0],r[1]),s,nm), [b0,bs]=J.pos;
  const EM={lampada:[5,3.4,1.9],luz_difusa:[3.4,2.4,1.4],brasa:[4,.9,.12]};
  for(const g of J.grupos){ if(g.m=='agua')continue;
    const G=new T.BufferGeometry; G.setAttribute('position',A(Uint16Array,g.p,4,true)); G.setIndex(A(Uint32Array,g.i,1));
    let m; const k=g.m.replace(/_[xyz]$/,''),t=TEX[k];
    if(g.t=='vidro'||g.m=='vidro')m=glass; else if(g.t=='luz')m=mat({emit:col3(EM[g.m])});
    else{ if(g.t=='mapa'){G.setAttribute('uv',A(Float32Array,g.u,2));G.setAttribute('luz',A(Uint16Array,g.l,2,true))}else{G.setAttribute('dia',A(Uint8Array,g.d,4,true));G.setAttribute('noite',A(Uint8Array,g.n,4,true))}
      G.setAttribute('cor',new T.BufferAttribute(Uint8Array.from({length:g.v[1]*4},(_,i)=>i%4<3?B[g.v[0]+(i>>2)]:255),4,true));
      const c=col3(J.cor[g.m]); if(t){if(t[2])c.multiplyScalar(t[2]);else c.set(1,1,1)} if(k=='espelho')c.set(1.2,1.25,1.3);
      m=mat({map:g.t=='mapa',tex:t&&tx[t[0]],s:t&&t[1],c,lD:ud,lN:un,mirror:k=='espelho',water:k=='pastilha',ground:g.c=='entorno'}) }
    const M=new T.Mesh(G,m); M.scale.setScalar(bs); M.position.set(...b0); M.frustumCulled=false; if(m==glass)M.renderOrder=3; layers[g.c].add(M);
  }
  // cenário fora do lote
  const S=layers.entorno, tone=(G,f)=>{const p=G.attributes.position,a=new Float32Array(p.count);for(let i=0;i<p.count;i++)a[i]=f(p,i);G.setAttribute('tom',new T.BufferAttribute(a,1));return G};
  const crown=new T.BufferGeometry;crown.setAttribute('position',A(Float32Array,J.copa.p,3));crown.setIndex(A(Uint32Array,J.copa.i,1));tone(crown,(p,i)=>.55+.45*cl(p.getZ(i)+.5,0,1));
  const mc=mat({scen:1,c:new V3(.06,.16,.035)}),mt=mat({scen:1,c:new V3(.26,.19,.13)}),mw=mat({scen:1,c:new V3(.78,.74,.67)});
  for(const [x,y,h] of [[-2.5,3,4.2],[-3.5,9,5],[7.5,5,4.6],[8.2,12,5.2],[-3,18,4.4],[7.4,20,4.8],[1,28,4.6],[4.5,29.5,5.2],[-1.8,27,4],[7,27.5,4.5],[-3.6,1,4.5],[8.6,1.5,4.8]]){
    const a=new T.Mesh(crown,mc);a.position.set(x,y,h);a.scale.setScalar(1.5);a.rotation.z=x*3+y;const b=new T.Mesh(tone(new T.CylinderGeometry(.075,.13,h,9).rotateX(Math.PI/2),(p,i)=>.6+.35*Math.sign(p.getX(i))*.6),mt);b.position.set(x,y,h/2);S.add(a,b)}
  for(const [a,b] of [[-9,-.02],[5.02,14]]){const w=new T.Mesh(tone(new T.BoxGeometry(b-a,.15,2.15),(p,i)=>.62),mw);w.position.set((a+b)/2,.075,1.075);S.add(w)}
  // brilho das lâmpadas
  const P=new T.BufferGeometry;P.setAttribute('position',new T.Float32BufferAttribute(J.bulbos.flat(),3));
  const pm=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{...U,h:{value:1}},vertexShader:`uniform float h;void main(){vec4 v=viewMatrix*modelMatrix*vec4(position,1.);gl_Position=projectionMatrix*v;gl_PointSize=clamp(h*.30/-v.z,2.,h*.12);}`,fragmentShader:`uniform float uN;void main(){float r=length(gl_PointCoord-.5)*2.;float a=pow(max(1.-r,0.),2.6);gl_FragColor=vec4(vec3(1.,.66,.34)*a*mix(.10,.55,uN),1.);}`});
  const pts=new T.Points(P,pm);pts.renderOrder=5;pts.frustumCulled=false;scene.add(pts);pts.userData.m=pm;scene.userData.pm=pm;
}
// ---- estado e controles
const st={x:3.6,y:-3.4,z:1.62,yaw:0,pit:0,air:false,night:false,roof:false,room:0}, orb={a:-1.05,e:.92,d:30,t:new V3(2.5,10.6,0)}, key={}, joy={x:0,y:0};
const HR=.18, hit=(x,y)=>BLOCKS.some(b=>x>b[0]-HR&&x<b[1]+HR&&y>b[2]-HR&&y<b[3]+HR)||y<-7||y>24.7||x<-5||x>10;
const free=(x,y)=>{if(!hit(x,y))return[x,y];for(let r=.1;r<3;r+=.1)for(let i=0;i<24;i++){const a=i*Math.PI/12,p=x+r*Math.cos(a),q=y+r*Math.sin(a);if(!hit(p,q)&&(y<0||(p>0&&p<5&&q>0)))return[p,q]}return[3.6,5]};
const look=(tx,ty,tz)=>{st.yaw=Math.atan2(ty-st.y,tx-st.x);st.pit=Math.atan2(tz-(FLOOR(st.x,st.y)+1.6),Math.hypot(tx-st.x,ty-st.y))};
const jump=f=>{if(calm){f();return}$('fade').style.opacity=1;setTimeout(()=>{f();$('fade').style.opacity=0},190)};
const mark=()=>{[...$('rooms').children].forEach((b,i)=>{const on=!st.air&&i==st.room;b.setAttribute('aria-current',on);if(on){const w=$('rooms');w.scrollTo({left:b.offsetLeft-w.clientWidth/2+b.offsetWidth/2,behavior:calm?'auto':'smooth'})}})};
function go(i){const r=ROOMS[i];jump(()=>{setAir(false);st.room=i;[st.x,st.y]=free(r[1],r[2]);st.z=FLOOR(st.x,st.y)+1.6;look(r[3],r[4],r[5]);expo(1);mark()})}
function setAir(v){st.air=v;document.body.classList.toggle('air',v);$('air').textContent=v?'Voltar a caminhar':'Ver de cima';roofs();mark();if(v)tell('Arraste para girar. '+(touch?'Use dois dedos':'Role')+' para aproximar.');else $('hint').style.opacity=0}
function roofs(){const on=!st.air||st.roof;layers.cobertura.visible=layers.teto.visible=on;layers.entorno.children.forEach((m,i)=>{if(i)m.visible=!st.air});U.uX.value=on?0:1;$('roof').setAttribute('aria-pressed',st.roof)}
let ht;const tell=s=>{$('hint').textContent=s;$('hint').style.opacity=1;clearTimeout(ht);ht=setTimeout(()=>$('hint').style.opacity=0,6000)};
ROOMS.forEach((r,i)=>{const b=document.createElement('button');b.textContent=r[0];b.onclick=()=>go(i);$('rooms').append(b)});
$('air').onclick=()=>jump(()=>{setAir(!st.air);fit();expo(1)});$('roof').onclick=()=>{st.roof=!st.roof;roofs()};$('night').onclick=()=>{st.night=!st.night;$('night').textContent=st.night?'Dia':'Noite'};
$('map').onclick=e=>{const b=$('map').getBoundingClientRect(),k=Math.max(26.2/b.width,6/b.height),px=(e.clientX-b.left-b.width/2)*k+12.5,py=(e.clientY-b.top-b.height/2)*k+2.5;if(!e.detail)return;jump(()=>{setAir(false);[st.x,st.y]=free(cl(py,.2,4.8),cl(px,.3,24.6));st.z=FLOOR(st.x,st.y)+1.6;expo(1)})};
const ptr=new Map;let pin=0;const C=$('c');
C.onpointerdown=e=>{C.setPointerCapture(e.pointerId);ptr.set(e.pointerId,[e.clientX,e.clientY]);pin=0;C.focus({preventScroll:true})};
C.onpointermove=e=>{const p=ptr.get(e.pointerId);if(!p)return;const dx=e.clientX-p[0],dy=e.clientY-p[1];p[0]=e.clientX;p[1]=e.clientY;
  if(ptr.size>1){const[a,b]=[...ptr.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]);if(pin&&st.air)orb.d=cl(orb.d*pin/d,7,60);pin=d;return}
  if(st.air){orb.a-=dx*.006;orb.e=cl(orb.e+dy*.005,.18,1.55)}else{const k=(touch?.0052:.0036);st.yaw+=dx*k;st.pit=cl(st.pit+dy*k,-1.3,1.3)}};
C.onpointerup=C.onpointercancel=e=>{ptr.delete(e.pointerId);pin=0};
C.addEventListener('wheel',e=>{e.preventDefault();if(st.air)orb.d=cl(orb.d*Math.exp(e.deltaY*.001),7,60);else walk(-Math.sign(e.deltaY)*.25,0)},{passive:false});
const KM={KeyW:'f',ArrowUp:'f',KeyS:'b',ArrowDown:'b',KeyA:'l',KeyD:'r',ArrowLeft:'tl',ArrowRight:'tr',KeyQ:'tl',KeyE:'tr'};
addEventListener('keydown',e=>{const k=KM[e.code];if(k&&!e.ctrlKey&&!e.metaKey){key[k]=1;e.preventDefault()}});addEventListener('keyup',e=>{key[KM[e.code]]=0});addEventListener('blur',()=>{for(const k in key)key[k]=0});
const jy=$('joy'),jm=e=>{const b=jy.getBoundingClientRect();let x=(e.clientX-b.left-58)/42,y=(e.clientY-b.top-58)/42;const l=Math.hypot(x,y);if(l>1){x/=l;y/=l}joy.x=x;joy.y=y;jy.firstChild.style.transform=`translate(${x*36}px,${y*36}px)`},jo=()=>{joy.x=joy.y=0;jy.firstChild.style.transform=''};
jy.onpointerdown=e=>{jy.setPointerCapture(e.pointerId);jm(e)};jy.onpointermove=e=>{if(jy.hasPointerCapture(e.pointerId))jm(e)};jy.onpointerup=jy.onpointercancel=jo;
function walk(f,s){const c=Math.cos(st.yaw),n=Math.sin(st.yaw),dx=c*f+n*s,dy=n*f-c*s,k=Math.ceil(Math.hypot(dx,dy)/.05)||1;for(let i=0;i<k;i++){if(!hit(st.x+dx/k,st.y))st.x+=dx/k;if(!hit(st.x,st.y+dy/k))st.y+=dy/k}}
// exposição acompanha o ambiente, como o olho
const wT=new V3;function expo(k){let e,w;const s=st.y>12.6&&st.x<2.6,g=st.y>6.2&&st.y<12.6&&st.x>0;
  if(st.night){e=st.air?1.7:1.35;w=st.air?[.97,1,1.1]:[.96,1,1.15]}else if(st.air){e=1.5;w=[1.03,1,.95]}else if(s){e=3.9;w=[.95,1,1.22]}else if(g){e=2.3;w=[.95,1,1.2]}else{e=st.y<0?1.5:1.75;w=[1.04,1,.93]}
  U.uE.value+=(e-U.uE.value)*k;U.uW.value.lerp(wT.set(...w),k)}
function fit(){const a=cam.aspect;orb.a=a>1?-1.05:-1.38;orb.e=a>1?.92:1.02;orb.d=a>1?23:cl(14/a,22,40)}
function size(){const w=innerWidth,h=innerHeight;R.setSize(w,h,false);cam.aspect=w/h;cam.fov=w>h?62:76;cam.updateProjectionMatrix();if(scene.userData.pm)scene.userData.pm.uniforms.h.value=R.domElement.height}
let last=0;function frame(t){const d=Math.min(.05,(t-last)/1000||0);last=t;U.uT.value=calm?0:t/1000;
  U.uN.value+=cl((st.night?1:0)-U.uN.value,-d*1.4,d*1.4);expo(1-Math.exp(-d*3));
  if(st.air){orb.a+=((key.tl||0)-(key.tr||0))*d;orb.d=cl(orb.d*(1+((key.b||0)-(key.f||0))*d),7,60);const c=Math.cos(orb.e);cam.position.set(orb.t.x+orb.d*c*Math.cos(orb.a),orb.t.y+orb.d*c*Math.sin(orb.a),orb.d*Math.sin(orb.e));cam.lookAt(orb.t)}
  else{st.yaw+=((key.tl||0)-(key.tr||0))*d*1.7;const v=1.9*d,f=(key.f||0)-(key.b||0)-joy.y,s=(key.r||0)-(key.l||0)+joy.x;if(f||s){walk(f*v,s*v);let b=-1,bd=1.6;ROOMS.forEach((r,i)=>{const q=Math.hypot(r[1]-st.x,r[2]-st.y);if(q<bd){bd=q;b=i}});if(b>=0&&b!=st.room){st.room=b;mark()}}
    st.z+=(FLOOR(st.x,st.y)+1.6-st.z)*Math.min(1,d*9);cam.position.set(st.x,st.y,st.z);const c=Math.cos(st.pit);cam.lookAt(st.x+c*Math.cos(st.yaw),st.y+c*Math.sin(st.yaw),st.z+Math.sin(st.pit))}
  sky.position.copy(cam.position);$('me').setAttribute('transform',`translate(${st.y} ${st.x}) rotate(${180-st.yaw*180/Math.PI})`);$('me').style.display=st.y<-.5||st.air?'none':'';R.render(scene,cam);requestAnimationFrame(frame)}
addEventListener('resize',size);
load().then(()=>{size();const r=ROOMS[0];[st.x,st.y]=[r[1],r[2]];look(r[3],r[4],r[5]);expo(1);roofs();mark();$('bar').firstChild.style.width='100%';requestAnimationFrame(frame);$('load').style.opacity=0;setTimeout(()=>$('load').remove(),500);tell(touch?'Arraste a tela para olhar. Use o círculo para andar.':'Arraste para olhar. Ande com W A S D ou as setas.');window.__t={st,U,go,setAir,orb,hit,walk,fit,expo,R}}).catch(e=>{console.error(e);fail('O ambiente não carregou por completo. Recarregue a página.')});
}}
