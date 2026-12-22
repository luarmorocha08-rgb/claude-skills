"""Texturas repetiveis do ambiente 3D. uso: python texturas.py pasta"""
import sys, numpy as np
from PIL import Image
from scipy.spatial import cKDTree
out=sys.argv[1]; n=512; r=np.random.default_rng(5)
fx,fy=np.meshgrid(np.fft.fftfreq(n)*n,np.fft.fftfreq(n)*n)
def fbm(a=1.6,sx=1,sy=1,lo=0):
    k=np.sqrt((fx*sx)**2+(fy*sy)**2); k[0,0]=1; m=k**-a; m[k<lo]=0; m[0,0]=0
    z=np.fft.ifft2(np.fft.fft2(r.standard_normal((n,n)))*m).real; return z/z.std()
def srgb(x): x=np.clip(x,0,1); return np.where(x<.0031308,12.92*x,1.055*x**(1/2.4)-.055)
def save(nm,x): 
    if x.ndim==2: x=np.repeat(x[...,None],3,2)
    Image.fromarray((srgb(x)*255).astype('u1')).save(f'{out}/{nm}.webp',quality=86)
def mix(a,b,t): t=t[...,None]; return np.array(a)*(1-t)+np.array(b)*t
sm=lambda x,a,b: np.clip((x-a)/(b-a),0,1)**2*(3-2*np.clip((x-a)/(b-a),0,1))
g=fbm(1.3,6,.35)*.5+fbm(1.0,12,.5)*.35; save('madeira',np.clip(.5+.13*g+.05*np.sin(g*5),.12,1))
save('reboco',np.clip(.5+.045*fbm(1.7)+.03*fbm(.6),0,1)); 
def vor(k,jit=.9):
    p=(np.stack(np.meshgrid(np.arange(k),np.arange(k)),-1).reshape(-1,2)+.5+(r.random((k*k,2))-.5)*jit)/k
    q=np.concatenate([p+[i,j] for i in(-1,0,1) for j in(-1,0,1)]); y,x=np.mgrid[0:n,0:n]/n; d,i=cKDTree(q).query(np.stack([x,y],-1).reshape(-1,2),k=2)
    a,b=q[i[:,0]],q[i[:,1]]; m=(a+b)/2; e=np.abs(((np.stack([x,y],-1).reshape(-1,2)-m)*(b-a)).sum(1)/np.linalg.norm(b-a,axis=1)); return e.reshape(n,n),(i[:,0]%(k*k)).reshape(n,n)
e,i=vor(7); c=r.random(49)[i]; t=np.clip(c*.7+.15+.12*fbm(1.2),0,1); s=mix((.40,.32,.23),(.70,.62,.50),t); save('pedra',mix((.30,.25,.19),(0,0,0),e*0)*(1-sm(e,.006,.012))[...,None]+s*sm(e,.006,.012)[...,None])
def grid(k,c1,c2,gr,w):
    y,x=np.mgrid[0:n,0:n]/n*k; v=r.random((k,k))[y.astype(int),x.astype(int)]; d=np.minimum(np.minimum(x%1,1-x%1),np.minimum(y%1,1-y%1)); return mix(gr,(0,0,0),d*0)*(1-sm(d,w,w*2))[...,None]+mix(c1,c2,v)*sm(d,w,w*2)[...,None]
save('pastilha',grid(10,(.10,.42,.42),(.20,.55,.52),(.45,.62,.58),.025)); save('azulejo',grid(8,(.70,.64,.53),(.62,.56,.45),(.45,.40,.33),.02))
y,x=np.mgrid[0:n,0:n]/n*2*np.pi; save('tecido',np.clip(.5+.05*np.sin(x*48)*np.sin(y*48)+.03*fbm(.8),0,1)); save('fibra',np.clip(.5+.22*np.sin(x*20+np.pi*(np.sin(y*10)>0))*np.abs(np.sin(y*10))+.06*fbm(.8),0.1,1))
