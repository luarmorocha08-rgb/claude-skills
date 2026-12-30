// Fechamento "qual e o seu ramo?": caixa de comentario que digita varios ramos.
import {THREE,cl,sm,out,pop,win,rnd,grp,box,tex,rr,T,igGrad} from './lib.js';
export function comentario(s){const cx=grp(s),tx=tex(1000,300),f=new THREE.Mesh(new THREE.PlaneGeometry(4.3,1.29),new THREE.MeshBasicMaterial({map:tx,color:new THREE.Color(.68,.68,.68)}));f.position.z=.12;cx.add(f);box(cx,4.3,1.29,.22,'#c9b48a');
  cx.up=(t,L,te)=>{const sent=t>te;let a=null;for(const l of L)if(t>=l[0])a=l;const s=a?a[1].slice(0,Math.floor((t-a[0])/.045)+1):'';
   tx.draw((g,W,H)=>{g.fillStyle='#fffaf0';g.fillRect(0,0,W,H);g.fillStyle=igGrad(g,W,H);g.beginPath();g.arc(110,150,72,0,7);g.fill();g.fillStyle='#d9981a';g.beginPath();g.arc(110,150,60,0,7);g.fill();T(g,'🙂',110,156,70,'#fff','center');
     if(!a)T(g,'Seu ramo é...',214,154,70,'#a79f90','left',800);else if(!sent)T(g,s+(Math.floor(t*4)%2?'|':''),214,154,88,'#17130f','left',900);else{T(g,'você',216,74,38,'#8c8577','left',700);T(g,s,214,180,86,'#17130f','left',900)}
     rr(g,782,96,190,108,54,sent?'#1fae5a':'#3d7bff');T(g,sent?'✓':'Enviar',877,152,sent?70:42,'#fff','center',900)})};return cx}
