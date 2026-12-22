"""Prancha A2 (594x420 mm), planta e corte em 1:50, gerada das mesmas medidas do modelo 3D."""
import sys, math
from medidas import *
K=20; OX,OY=47,70; o=[]
f2=lambda v:f'{v:.2f}'.replace('.',',')
X=lambda y:OX+y*K
Y=lambda x:OY+x*K
def e(s): o.append(s)
def r(x0,x1,y0,y1,fill='none',st='#2b2620',w=.25,rx=0,extra=''): e(f'<rect x="{X(y0):.2f}" y="{Y(x0):.2f}" width="{(y1-y0)*K:.2f}" height="{(x1-x0)*K:.2f}" rx="{rx}" fill="{fill}" stroke="{st}" stroke-width="{w}" {extra}/>')
def ln(x0,y0,x1,y1,w=.25,st='#2b2620',d=''): e(f'<line x1="{X(y0):.2f}" y1="{Y(x0):.2f}" x2="{X(y1):.2f}" y2="{Y(x1):.2f}" stroke="{st}" stroke-width="{w}" stroke-dasharray="{d}"/>')
def raw(a,b,c,d,w=.18,st='#2b2620',ds=''): e(f'<line x1="{a:.2f}" y1="{b:.2f}" x2="{c:.2f}" y2="{d:.2f}" stroke="{st}" stroke-width="{w}" stroke-dasharray="{ds}"/>')
def tx(a,b,s,sz=2.7,an='middle',w=400,c='#2b2620',rot=0): e(f'<text x="{a:.2f}" y="{b:.2f}" font-size="{sz}" text-anchor="{an}" font-weight="{w}" fill="{c}"'+(f' transform="rotate({rot} {a:.2f} {b:.2f})"' if rot else '')+f'>{s}</text>')
def ci(x,y,rad,fill='none',w=.25,st='#2b2620'): e(f'<circle cx="{X(y):.2f}" cy="{Y(x):.2f}" r="{rad*K:.2f}" fill="{fill}" stroke="{st}" stroke-width="{w}"/>')
def tick(a,b): raw(a-1,b+1,a+1,b-1,.35)
def dimh(ys,at,ref=None,sz=2.6):      # cota ao longo do comprimento, 'at' em mm
    raw(X(ys[0]),at,X(ys[-1]),at)
    for y in ys:
        tick(X(y),at)
        if ref: raw(X(y),at,X(y),ref,.1,'#8d8478')
    for a,b in zip(ys,ys[1:]): tx((X(a)+X(b))/2,at-1.1,f2(b-a),sz)
def dimv(xs,at,sz=2.6,lab=None):       # cota na largura, em x=at (m ao longo do lote)
    p=X(at); raw(p,Y(xs[0]),p,Y(xs[-1]))
    for x in xs: tick(p,Y(x))
    for a,b in zip(xs,xs[1:]):
        if at<25 and at>0: e(f'<rect x="{p-3.7:.2f}" y="{(Y(a)+Y(b))/2-3.2:.2f}" width="3.4" height="6.4" fill="#fff" fill-opacity=".85"/>')
        tx(p-1.1,(Y(a)+Y(b))/2,f2(b-a),sz,rot=-90)
def bub(x,y,n): 
    e(f'<circle cx="{X(y):.2f}" cy="{Y(x):.2f}" r="3" fill="#fff" stroke="#8a4b25" stroke-width=".45"/>'); tx(X(y),Y(x)+1.15,n,3.2,w=700,c='#8a4b25')
def bush(x,y,rr,c='#9db57a'):
    p=[]; 
    for i in range(22): a=i*2*math.pi/22; q=rr*(1 if i%2 else .6); p.append(f'{X(y+q*math.cos(a)):.2f},{Y(x+q*math.sin(a)):.2f}')
    e(f'<polygon points="{" ".join(p)}" fill="{c}" stroke="#5c7340" stroke-width=".15" fill-opacity=".85"/>')
GR,ST,DKc,WT='#dfe6cf','#ece4d6','#dcc3a1','#bfe0e2'
# pisos
r(0,5,0,25,GR,w=0)
r(GATE[0]-.15,GATE[1]+.15,W,1.6,ST,w=.12)
r(*SHOWER,DKc,w=.15)
r(POOL[1]+COP,XF,1.60,5.90,DKc,w=.12); r(XI,XF,5.90,12.58,ST,w=.12); r(2.59,XF,12.58,GATE2,ST,w=.12); r(*VAR1,DKc,w=.15); r(2.59,XF,GATE2,REAR,DKc,w=.15)
for a,b,c,d in((POOL[1]+COP,XF,1.6,5.9),VAR1,(2.59,XF,GATE2,REAR)):
    y=c+.1
    while y<d-.02: ln(a,y,b,y,.05,'#a98556'); y+=.1
r(POOL[0]-COP,POOL[1]+COP,POOL[2]-COP,POOL[3]+COP,'#f6f1e7',w=.2); r(*POOL,WT,w=.35)
for i in(.35,.70,1.05): ln(POOL[0],POOL[2]+i,POOL[1],POOL[2]+i,.12)
# muros
w0='#4a4038'
r(0,W,0,25,w0,w=0); r(5-W,5,0,25,w0,w=0); r(0,5,25-W,25,w0,w=0); r(0,GATE[0],0,W,w0,w=0); r(GATE[1],5,0,W,w0,w=0)
r(*GATE,.05,.09,'#8a4b25',w=.1); ln(GATE[0],W,GATE[0],W+1.2,.3,'#8a4b25'); e(f'<path d="M{X(W+1.2)} {Y(GATE[0])} A24 24 0 0 1 {X(W)} {Y(GATE[1])}" fill="none" stroke="#8a4b25" stroke-width=".15" stroke-dasharray="1 .8"/>')
# vegetacao
for x,y,q in[(1.75,.75,.45),(2.35,.45,.3),(2.5,1.15,.27),(1.5,.35,.18),(1.5,1.3,.2),(2.05,1.3,.2),(4.62,.5,.2),(4.6,1.15,.2),(3.7,24.3,.48),(2.9,24.45,.25),(4.5,24.45,.3),(4.35,23.9,.2),(3.05,23.9,.2),(4.62,6.35,.18),(4.58,12.2,.2),(3.45,14.05,.17)]: bush(x,y,q)
for i in range(15): bush(.25,1.85+i*.28,.10)
r(2.63,2.88,12.7,13.6,'#d5cec2',w=.15)
for i in range(4): bush(2.755,12.82+i*.22,.11)
# mobiliario
ci(.77,.60,.11,'#fff')
for a,b,c,d in LOUNGERS: r(a,b,c,d,'#fff',w=.25,rx=.6); ln(a,d-.6,b,d-.6,.15)
r(*DINING,'#c99a68',w=.3)
for i in range(4): ci(DINING[0]+.3+i*.6,DINING[3]+.08,.17,'#fff',.22)
r(*CZ,'none','#c0392b',.3,extra='stroke-dasharray="2 1.2"')
cx,cy=TC; r(cx-TABLE[0]/2,cx+TABLE[0]/2,cy-TABLE[1]/2,cy+TABLE[1]/2,'#a8693c',w=.35,rx=.8); r(cx-PLAY[0]/2,cx+PLAY[0]/2,cy-PLAY[1]/2,cy+PLAY[1]/2,'#4f8f7c',w=.2)
for sx in(-1,1):
    for sy in(-1,0,1): ci(cx+sx*(PLAY[0]/2+.02),cy+sy*(PLAY[1]/2+.02),.055,'#1d1a17',0)
r(*SOFA,'#fff',w=.25,rx=.8); ln(SOFA[1]-.14,SOFA[2],SOFA[1]-.14,SOFA[3],.15)
for i in(1,2): ln(SOFA[0],SOFA[2]+.8*i,SOFA[1]-.14,SOFA[2]+.8*i,.12)
a,b,c,d=BENCH; r(a,b,c,d,'#f4efe6',w=.3); r(a,a+.75,c,d,'#b9ada0',w=.25)
for i in range(6): ln(a+.12+i*.1,c+.1,a+.12+i*.1,d-.1,.15)
r(a+1.05,a+1.50,c+.12,d-.12,'#fff',w=.2,rx=.8); r(b-.52,b-.03,c,d-.03,'none',w=.2,extra='stroke-dasharray="1 .6"'); tx(X(12.23),Y(b-.27)+.8,'FB',2.2)
r(*PERG[:2],PERG[2],PERG[3],'none','#8a4b25',.25,extra='stroke-dasharray="4 1 1 1"')
# suites
for n,y0 in((1,C1),(2,C2)):
    x0,x1=CX; t=.12; V=lambda v:y0+v
    r(x0,x1,y0,V(CL),w0,w=.2); r(x0+t,x1-t,y0+t,V(CL)-t,'#fdfbf7',w=.15)
    r(x0+t,x1-t,y0+t,V(1.63),'#e9eef0',w=.1); r(x0+t,1.62,V(1.63),V(1.71),w0,w=0); r(2.34,x1-t,V(1.63),V(1.71),w0,w=0)
    r(x0+.95,1.62,V(1.72),V(1.76),'#8a4b25',w=.1)
    for (a,b),q in((DOOR,1),(BWIN,0),(WWIN,0)): r(x1-t,x1,V(a),V(b),'#fff',w=.2); ln(x1-t/2,V(a),x1-t/2,V((a+b)/2 if 0 else b),.2,'#3b7f86')
    r(x0+t,x0+1.0,y0+t,V(1.63),'none',w=.2); ln(x0+t,y0+t,x0+1,V(1.63),.08); ln(x0+1,y0+t,x0+t,V(1.63),.08)
    e(f'<ellipse cx="{X(V(.52)):.2f}" cy="{Y(x0+1.4):.2f}" rx="{.24*K}" ry="{.18*K}" fill="#fff" stroke="#2b2620" stroke-width=".22"/>'); r(x0+1.22,x0+1.58,V(.13),V(.29),'#fff',w=.2)
    r(x1-.76,x1-t,V(.12),V(.54),'#fff',w=.2); ci(x1-.44,V(.34),.15,'#fff',.18)
    bx=(x0+x1)/2; yh=V(CL)-t-.06; r(bx-.79,bx+.79,yh-1.98,yh,'#fff',w=.3,rx=.8); r(bx-.79,bx+.79,yh-1.98,yh-.62,'#efe3d2',w=.15,rx=.8)
    for s in(-.39,.39): r(bx+s-.32,bx+s+.32,yh-.48,yh-.06,'#fff',w=.18,rx=1.2)
    r(x0+t,x0+t+.42,V(1.85),V(2.75),'#dcc3a1',w=.2); r(x0+t+.05,x0+t+.66,V(3.01),V(3.63),'#fff',w=.22,rx=1)
    tx(X(V(2.95)),Y(1.72),f'SUÍTE {n}',3.4,w=700); tx(X(V(2.95)),Y(1.92),'14,79 m² ext.',2.4)
# brise, portoes, varandas
r(*BRISE,VAR1[2],GATE2,'#8a4b25',w=.1); r(2.59,3.80,GATE2-.03,GATE2+.03,'#8a4b25',w=.1); r(3.82,XF,GATE2-.02,GATE2+.02,'#c07a48',w=.1)
def arm(x,y): r(x-.29,x+.29,y-.29,y+.29,'#fff',w=.22,rx=1)
arm(3.22,16.95); arm(3.22,18.2); ci(3.0,17.58,.2,'#fff'); arm(3.35,21.0); arm(3.35,22.15); ci(3.4,21.58,.22,'#fff')
e(f'<ellipse cx="{X(21.8):.2f}" cy="{Y(4.42):.2f}" rx="{1.55*K}" ry="{.3*K}" fill="#fff" stroke="#2b2620" stroke-width=".22"/>'); tx(X(21.8),Y(4.46),'rede',2.4)
# rotas
def route(pts,c):
    e(f'<polyline points="{" ".join(f"{X(y):.2f},{Y(x):.2f}" for x,y in pts)}" fill="none" stroke="{c}" stroke-width=".55" stroke-dasharray="2.4 1.3" marker-end="url(#{"a" if c=="#c0392b" else "b"})"/>')
route([(3.6,-.45),(3.6,6.9),(3.72,7.4),(3.72,11.7),(3.30,12.9),(3.24,13.7),(3.24,15.1),(2.75,15.4)],'#c0392b')
route([(3.75,-.45),(3.75,6.8),(3.88,7.4),(3.88,11.7),(4.34,13.2),(4.34,19.2),(3.6,20.0),(2.75,21.2)],'#1f6f78')
# textos
tx(X(3.75),Y(1.55),'PISCINA',3.6,w=700,c='#1f6f78'); tx(X(3.75),Y(1.76),'2,20 × 4,00 m · prof. 1,25',2.6,c='#1f6f78')
tx(X(cy),Y(cx)-.4,'MESA OFICIAL',2.8,w=700,c='#fff'); tx(X(cy),Y(cx)+3,'2,83 × 1,55 m',2.6,c='#fff')
tx(X(9.2),Y(.33),'zona livre do taco 5,43 × 4,16 m',2.6,c='#c0392b',w=600)
for x,y,n in[(2.35,.95,1),(1.05,1.0,2),(3.15,4.7,4),(4.5,2.6,5),(.75,6.2,6),(4.55,8.0,7),(.52,11.75,8),(1.9,11.75,9),(3.45,16.3,10),(4.62,15.6,11),(2.95,22.9,12),(3.15,24.6,13)]: bub(x,y,n)
tx(X(-.75),Y(2.5),'RUA',4,w=700,rot=-90); 
# cotas
top=OY
dimh([0,25],top-19,top-1,3.2)
dimh([0,W,1.60,5.90,12.58,C1+CL,C2,C2+CL,25],top-12,top-1)
dimh([W,1.75,5.75,5.92,6.50,CZ[3],12.58],top-5,top-.5,2.3)
bt=OY+100
dimh([C1,C1+1.71,C1+DOOR[0],C1+DOOR[1],C1+BWIN[0],C1+BWIN[1],C1+CL],bt+7,None,2.2) if 0 else None
dimh([GATE2,REAR,YF],bt+7,bt+.5); dimh([12.58,VAR1[2],GATE2],bt+7,bt+.5); dimh([W,1.60,5.90,12.58],bt+7,bt+.5)
dimh([C1,C1+1.71,C1+DOOR[0],C1+DOOR[1],C1+BWIN[0],C1+BWIN[1],C1+CL],bt+14,None,2.2); tx(X(C1)-2,bt+13.4,'vãos da suíte (iguais nas duas)',2.3,'end')
dimv([0,5],-.45 if 0 else 25.75,3.2); dimv([W,CX[1],XF],25.35); dimv([0,GATE[0],GATE[1],5],-.22,2.3)
dimv([POOL[1]+COP,LOUNGERS[0][0],XF],3.35); dimv([W,TC[0]-TABLE[0]/2,TC[0]+TABLE[0]/2,SOFA[0],XF],10.35 if 0 else 10.82)
dimv([VAR1[0],VAR1[1]],14.75); dimv([BRISE[1],XF],14.75); 
tx(X(12.5),top-26,'PLANTA BAIXA — escala 1:50 em A2',4.2,w=700)
e(f'<text></text>')
# corte
Z0=286; Z=lambda z:Z0-z*K
def q(y0,y1,z0,z1,fill,w=.25,st='#2b2620',ex=''): e(f'<rect x="{X(y0):.2f}" y="{Z(z1):.2f}" width="{(y1-y0)*K:.2f}" height="{(z1-z0)*K:.2f}" fill="{fill}" stroke="{st}" stroke-width="{w}" {ex}/>')
tx(X(12.5),Z(4.55),'CORTE LONGITUDINAL (x = 1,40 m, olhando para o muro esquerdo) — escala 1:50',4.2,w=700)
q(0,25,0,2.4,'#f3ece0',.15); q(-1.2,26.2,-.12,0,'#8d8478',0); q(0,W,-.3,2.45,w0,0); q(25-W,25,-.3,2.45,w0,0)
q(POOL[2]-.1,POOL[3]+.1,-1.35,.1,w0,.2); q(POOL[2],POOL[3],-1.25,.12,'#fff',0); q(POOL[2],POOL[3],-1.25,0,WT,.2)
for a,b,h in((0,.35,-.35),(.35,.70,-.65),(.70,1.05,-.95)): q(POOL[2]+a,POOL[2]+b,-1.25,h,'#d8d0c2',.15)
q(SHOWER[2],SHOWER[3],0,.1,DKc,.15); raw(X(.6),Z(2.15),X(.27),Z(2.15),.5); raw(X(.27),Z(2.15),X(.27),Z(.1),.5)
q(5.9,12.58,0,.1,ST,.2); q(5.92,6.5,.1,.92,'#c99a68',.2); q(cy-TABLE[1]/2,cy+TABLE[1]/2,.8,.92,'#a8693c',.25); q(cy-1.1,cy-.95,.1,.8,'#a8693c',.2); q(cy+.95,cy+1.1,.1,.8,'#a8693c',.2)
q(BENCH[2],BENCH[3],.1,.96,'#b9ada0',.25); q(12.0,12.53,.96,2.05,'#efe9df',.2); q(12.2,12.51,2.05,3.75,'#efe9df',.2)
q(5.9,12.55,2.62,2.80,'#8a4b25',.15); q(5.9,12.55,2.80,2.88,'#d9b26f',.15); q(5.95,6.05,2.4,2.62,'#8a4b25',.1)
for y in(cy-.75,cy,cy+.75): raw(X(y),Z(2.62),X(y),Z(2.0)); e(f'<path d="M{X(y)-3.5} {Z(1.78)} L{X(y)-1.6} {Z(2.0)} H{X(y)+1.6} L{X(y)+3.5} {Z(1.78)} Z" fill="#e8c98f" stroke="#2b2620" stroke-width=".2"/>')
for n,y0 in((1,C1),(2,C2)):
    q(y0,y0+CL,.05,2.94,w0,.2); q(y0+.12,y0+1.63,.2,2.68,'#e9eef0',.15); q(y0+1.71,y0+CL-.12,.2,2.68,'#fdfbf7',.15); q(y0+CL-2.16,y0+CL-.18,.28,.72,'#fff',.25); q(y0+CL-.18,y0+CL-.12,.2,1.45,'#8a4b25',.1); q(y0+1.0,y0+1.32,2.94,3.5,'#fff',.2)
    tx(X(y0+3),Z(1.5),f'SUÍTE {n}',3.2,w=700); tx(X(y0+.88),Z(1.5),'banho',2.5)
tx(X(9.2),Z(1.35),'GOURMET / SINUCA',3.2,w=700); tx(X(3.75),Z(-.75),'PISCINA',3.2,w=700,c='#1f6f78')
def dz(y,a,b,l=None,ss=-1.1): 
    p=X(y); raw(p,Z(a),p,Z(b)); tick(p,Z(a)); tick(p,Z(b)); tx(p+ss,(Z(a)+Z(b))/2,l or f2(b-a),2.5,rot=-90)
dz(-.35,0,2.45); dz(25.5,.05,2.94); dz(11.2,.1,2.62); dz(C1+4,.2,2.68); dz(4.9,-1.25,0)
# legenda / quadros
ty=330
def col_(x,title,L,step=5.1,sz=3):
    tx(x,ty,title,3.8,'start',700,'#8a4b25')
    for i,(a,b) in enumerate(L): 
        if a: tx(x,ty+7+i*step,str(a),sz,'start',700)
        tx(x+(8 if len(str(a))<3 else 0),ty+7+i*step,b,sz,'start')
col_(47,'Ambientes',[(1,'Jardim tropical de entrada'),(2,'Ducha externa (casa de máquinas enterrada)'),(3,'Portão ripado, vão de 1,20 m'),(4,'Deck e eixo de circulação'),(5,'Espreguiçadeiras 0,65 × 1,90 m'),(6,'Mesa-balcão 4 lugares, 2,40 × 0,58 m'),(7,'Banco estofado 2,40 × 0,54 m')])
bub(GATE[1]+.25,.5,3)
tx(140,ty,' ',3)
col_(137,' ',[(8,'Churrasqueira com coifa e chaminé'),(9,'Bancada com pia e frigobar (FB)'),(10,'Varanda da Suíte 1, 1,13 m de profundidade'),(11,'Passagem para a Suíte 2, 1,05 m livres'),(12,'Pátio privativo da Suíte 2, 11,1 m²'),(13,'Jardim de fundo permeável')])
A=[('Terreno 5,00 × 25,00',125.0),('Suíte 1 (container 6,06 × 2,44)',CW*CL),('Suíte 2 (container 6,06 × 2,44)',CW*CL),('Gourmet coberto (entre muros)',4.7*6.65),('Lâmina de água',2.2*4.0),('Varanda da Suíte 1',(VAR1[1]-VAR1[0])*(VAR1[3]-VAR1[2])),('Pátio da Suíte 2, sem o jardim',(XF-2.59)*(REAR-GATE2)),('Jardins em solo natural',(4.7*1.45-1.5*1.45-.99)+.2*4.3+2.26*1.25)]
tx(232,ty,'Quadro de áreas (m²)',3.8,'start',700,'#8a4b25')
for i,(n,v) in enumerate(A): tx(232,ty+7+i*5.1,n,3,'start'); tx(318,ty+7+i*5.1,f2(v),3,'end',600)
tx(334,ty,'Linhas',3.8,'start',700,'#8a4b25')
for i,(c,s,d) in enumerate([('#c0392b','rota da Suíte 1','2.4 1.3'),('#1f6f78','rota da Suíte 2 (não cruza a varanda 1)','2.4 1.3'),('#c0392b','perímetro livre para taco de 1,45 m','2 1.2'),('#8a4b25','projeção do pergolado','4 1 1 1')]): raw(334,ty+6+i*5.1,346,ty+6+i*5.1,.3 if i==2 else .55,c,d); tx(349,ty+7+i*5.1,s,3,'start')
tx(334,ty+32,'Cotas em metros. Estudo preliminar, sem valor de projeto legal ou executivo.',3,'start'); tx(334,ty+37.1,'Conferir medidas no local e a legislação municipal antes de construir.',3,'start')
e('<rect x="450" y="324" width="114" height="54" fill="#8a4b25"/>')
for yy,sz,wg,s in [(337, 6.6, 700, 'Refúgio Container Beach'), (345, 3.4, 400, 'Hospedagem boutique em containers, 5 × 25 m'), (360, 3.4, 400, 'Estudo preliminar · Planta e corte'), (366, 3.4, 400, 'Escala 1:50 em A2 · Dezembro de 2026'), (372, 3.4, 700, 'Prancha 01')]: tx(457,yy,s,sz,'start',wg,'#fff')
svg='<svg xmlns="http://www.w3.org/2000/svg" width="594mm" height="388mm" viewBox="15 32 564 368" font-family="Liberation Sans, Arial, sans-serif"><defs>'+''.join(f'<marker id="{i}" viewBox="0 0 6 6" refX="4" refY="3" markerWidth="4.5" markerHeight="4.5" orient="auto"><path d="M0 0L6 3L0 6z" fill="{c}"/></marker>' for i,c in(('a','#c0392b'),('b','#1f6f78')))+'</defs><rect x="0" y="0" width="594" height="420" fill="#fff"/>'+''.join(o)+'</svg>'
svg=svg.replace('width="594mm" height="388mm" viewBox="15 32 564 368"','width="594mm" height="420mm" viewBox="0 0 594 420"')
open(sys.argv[1],'w').write(svg)
