"""Narracao -> data.json (legendas, boca, tempos).
  prep.py --rascunho                      sem voz: estima os tempos pelo roteiro.txt (gratis)
  prep.py                                 audio/voz.mp3 + audio/words.json
  prep.py --base audio/words_antiga.json  voz nova num filme com tempos fixos: estica as cenas por frase
"""
import json,re,subprocess,sys,wave,difflib,os
import numpy as np
FPS=30;SR=24000;CAUDA=2.2
def ler(f):
    W=json.load(open(f));W=W.get('words',W) if isinstance(W,dict) else W
    out=[];tag=False
    for a in W:                       # tira as marcacoes de atuacao, tipo [confident, fast-paced]
        if a.get('type','word')!='word' or not a['text'].strip():continue
        if a['text'].startswith('['):tag=True
        if not tag:out.append(dict(text=a['text'],start=float(a['start']),end=float(a['end'])))
        if ']' in a['text']:tag=False
    return out
def rascunho():
    t=.1;out=[]
    for p in re.sub(r'\[.*?\]','',open('roteiro.txt').read()).split():
        d=.13+.033*len(p);out.append(dict(text=p,start=round(t,3),end=round(t+d,3)));t+=d+.04+(.3 if re.search(r'[.!?:]"?$',p) else .12 if p.endswith(',') else 0)
    return out
nz=lambda s:re.sub(r'\W','',s.lower())
P=json.load(open('projeto.json'));arg=sys.argv[1:]
if '--rascunho' in arg:
    W=rascunho();vd=W[-1]['end'];n=int(vd*FPS)+1
    env=[max([.35+.6*abs(np.sin(i*1.1)) for a in W if a['start']<=i/FPS<=a['end']] or [0]) for i in range(n)]
    if os.path.exists('audio/voz.mp3'):print('aviso: rascunho ignora audio/voz.mp3')
else:
    W=ler('audio/words.json');subprocess.run(['ffmpeg','-v','error','-y','-i','audio/voz.mp3','-ac','1','-ar',str(SR),'audio/voz.wav'],check=True)
    w=wave.open('audio/voz.wav');x=np.frombuffer(w.readframes(w.getnframes()),np.int16)/32768;vd=len(x)/SR
    env=np.array([np.sqrt((x[max(0,int((i/FPS-.02)*SR)):int((i/FPS+.03)*SR)]**2).mean()) for i in range(int(vd*FPS))]);env=np.clip(env/np.percentile(env,92),0,1.2)
    # sincronia: volta da voz depois de cada pausa x inicio marcado da frase
    e=20*np.log10(np.array([np.sqrt((x[i:i+480]**2).mean()) for i in range(0,len(x)-480,240)])+1e-6);q=e<np.percentile(e,95)-28;d=np.diff(np.r_[0,q.astype(int),0])
    st=np.array([a['start'] for a in W]);dif=[]
    for a,b in zip(np.where(d==1)[0],np.where(d==-1)[0]):
        if b-a>=14 and a>0 and b/100<vd-.3:k=np.argmin(abs(st-b/100));dif.append((st[k]-b/100,b/100,W[k]['text']))
    if dif:
        print('sincronia: diferenca tipica %.2fs em %d pausas'%(np.median([abs(v[0]) for v in dif]),len(dif)))
        for v,b,p in dif:
            if abs(v)>.2:print(f'  CONFERIR: a voz volta em {b:.2f}s e a palavra mais proxima e "{p}" ({v:+.2f}s). Corrija o start em audio/words.json')
# legendas, com trocas (ex.: "dois mil e vinte e tres" -> "2023")
tr=[([nz(p) for p in k.split()],v) for k,v in sorted(P['trocas'].items(),key=lambda a:-len(a[0]))];L=[];i=0
while i<len(W):
    for k,v in tr:
        if [nz(a['text']) for a in W[i:i+len(k)]]==k:n,t=len(k),v;break
    else:n,t=1,re.sub(r'["“”.,:!]','',W[i]['text'])
    L.append(dict(t=t,s=W[i]['start'],e=W[i+n-1]['end'],p=bool(re.search(r'[.,!?:]["”]?,?$',W[i+n-1]['text']))));i+=n
ch=[];c=[]
for a in L:
    if c and (len(c)>=3 or sum(len(b['t']) for b in c)+len(a['t'])>15 or a['s']-c[-1]['e']>.5):ch.append(c);c=[]
    c.append({k:a[k] for k in 'tse'})
    if a['p']:ch.append(c);c=[]
if c:ch.append(c)
dur=round(vd+CAUDA,3);warp=[[0,0],[dur,dur]];base=W
if '--base' in arg:
    from scipy.interpolate import PchipInterpolator as PI
    base=ler(arg[arg.index('--base')+1]);m=difflib.SequenceMatcher(None,[nz(a['text']) for a in W],[nz(a['text']) for a in base],autojunk=False).get_matching_blocks();wp=[[0,0]]
    for i,j,n in m:
        for k in range(n):                   # marca so inicio de frase: por palavra o movimento sai aos trancos
            a,b=W[i+k],base[j+k];ini=i+k==0 or re.search(r'[.,!?:"]$',W[i+k-1]['text'])
            if ini and a['start']>wp[-1][0]+.45 and b['start']>wp[-1][1]+.45:wp.append([a['start'],b['start']])
    bf=base[-1]['end'];wp=[p for p in wp if p[0]<vd-.2 and p[1]<bf-.2]+[[vd,bf],[dur,bf+CAUDA]]
    g=np.r_[np.arange(0,dur-.05,.1),dur];y=PI(*zip(*wp))(g);r=np.diff(y)/np.diff(g);warp=[[round(float(a),3),round(float(b),4)] for a,b in zip(g,y)]
    print(f'palavras alinhadas: {sum(x.size for x in m)} de {len(base)}; velocidade das cenas de {r.min():.2f}x a {r.max():.2f}x')
json.dump(dict(warp=warp,voz=vd,dur=dur,fimCena=warp[-1][1],env=[round(float(v),3) for v in env],chunks=ch,palavras=[dict(t=a['text'],s=a['start'],e=a['end']) for a in base]),open('data.json','w'),ensure_ascii=False)
print(f'filme: {dur:.1f}s, {len(ch)} legendas');print(' | '.join(' '.join(a['t'] for a in c) for c in ch))
