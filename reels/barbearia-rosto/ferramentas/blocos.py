"""Prende o filme de bloquinhos à fala da gravação: cada palavra dita -> o instante da cena original."""
import json,re
t=json.load(open("audio/tempos.json")); D=json.load(open("audio/data-original.json")); W=D["palavras"]
n=lambda s:re.sub(r"[^\w]","",s.lower())
R=[(l["seg"],n(p["w"]),p["at"]/30) for l in t["linhas"] for p in l["palavras"]]
O=[(n(w["t"]),w["s"]) for w in W]
ult=dict(cheia=0)
def o(frase,k=1,d=0):                       # instante da k-ésima vez da frase no filme
    q=[n(x) for x in frase.split()]
    for i in range(len(O)):
        if [a for a,_ in O[i:i+len(q)]]==q:
            k-=1
            if not k: return O[i][1]+d
    raise SystemExit("não achei "+frase)
def r(seg,pal,k=1):
    for s,w,at in R:
        if s==seg and w==n(pal):
            k-=1
            if not k: return at
    raise SystemExit(f"não achei {seg} {pal}")
A=[(0,0.1),(r("a1","mês"),o("mês")),(r("a2","se"),o("se o dono")),(r("a2","sabe"),o("sabe")),(r("a3","ele"),o("ele tá")),(r("a3","dinheiro"),o("dinheiro")),(r("a3","nem"),o("e nem")),
(r("b1","olha"),o("olha")),(r("b1","terça"),o("terça")),(r("b1","3"),o("três")),(r("b2","uma"),o("uma cadeira")),(r("b2","vazia"),o("vazia")),(r("b2","e"),o("e ninguém viu")),
(r("c1","na"),o("na outra")),(r("c1","marcado"),o("marcado")),(r("c2","esqueceu"),o("esqueceu")),(r("c2","ninguém"),o("e não avisou")),
(r("d1","e"),o("e aquele")),(r("d1","vinha"),o("vinha")),(r("d2","sumiu"),o("sumiu")),(r("d2","e"),o("e ninguém chamou")),
(r("e1","agora"),o("agora")),(r("e1","com"),o("com um")),(r("f1","o"),o("o cliente marca")),(r("f1","marca"),o("marca")),(r("f1","celular"),o("pelo",d=.1)),(r("f2","recebe"),o("recebe")),(r("f2","whatsapp"),o("no whatsapp")),(r("f3","e"),o("e para")),
(r("g1","e"),o("e o dono")),(r("g1","vê"),o("painel")),(r("g1","tudo"),o("e vê tudo")),(r("g2","ticket"),o("o ticket")),(r("g3","serviço"),o("o serviço")),(r("g4","barbeiro"),o("o barbeiro")),(r("g5","e"),o("e os horários")),
(r("h1","terça"),o("terça à tarde")),(r("h2","é"),o("é ali")),(r("h2","promoção"),o("promoção")),
(r("i1","e"),o("e tem")),(r("i2","acha"),o("acha o")),(r("i2","sumiu"),o("faz trinta")),(r("i3","e"),o("e chama")),(r("i3","sozinho"),o("sozinho",2)),
(r("j1","barbearia"),o("barbearia cheia")),(r("j1","sorte"),o("sorte")),(r("j2","é"),o("é número",d=-.15)),(r("j2","tela"),o("tela")),
(r("k1","comenta"),o("comenta")),(r("k1","barbearia"),o("barbearia",4)),(r("k1","na"),o("na sua"))]
FIM=t["fim"]/30; A.append((FIM,A[-1][1]+FIM-A[-1][0]))
for (a,b),(c,d) in zip(A,A[1:]):
    assert c>a and d>b,(a,b,c,d)
    v=(d-b)/(c-a)
    if not .45<v<2.4: print(f"ritmo {v:.2f} em {a:.2f}s")
amp=json.loads(re.search(r"AMP: number\[\] = (\[.*?\]);",open("src/dados.ts").read()).group(1))
# a imagem troca exatamente no quadro do corte
json.dump(dict(palavras=W,fimCena=D["fimCena"],warp=[[a-.001,b] if a else [0,b] for a,b in A],env=amp,dur=FIM,voz=FIM,chunks=[]),open("blocos/data.json","w"),ensure_ascii=False)
# janela da câmera por cena, em px do quadro 1080x1920 original: centro x, centro y, altura
V=json.load(open("ferramentas/vistas.json")); out=[]
for c in t["cenas"]:
    a,b=t["blocos"][c["segs"][0]][0],t["blocos"][c["segs"][-1]][1]; cx,cy,h=V[c["id"]]; w=h*900/(1090 if c["faixa"]=="cheia" else 440)
    out.append(dict(id=c["id"],a=a,b=b,cheia=c["faixa"]=="cheia",v=[cx-w/2,cy-h/2,w,h]))
json.dump(out,open("blocos/vistas.json","w"))
