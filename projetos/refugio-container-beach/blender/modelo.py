import bpy, math, random, sys, os
from mathutils import Vector, Matrix, noise
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from medidas import *
R = random.Random(7)
bpy.ops.wm.read_factory_settings(use_empty=True)
S = bpy.context.scene
COL = {}
def col(n):
    if n not in COL:
        c = bpy.data.collections.new(n); S.collection.children.link(c); COL[n] = c
    return COL[n]
CUR = 'base'
def use(n):
    global CUR; CUR = n
def link(o): col(CUR).objects.link(o); return o

# ---------- materiais ----------
def mat(name, c, rough=.6, metal=0, var=0, nscale=0, bump=0, stretch=(1,1,1), c2=None, emit=None, trans=0, coat=0):
    m = bpy.data.materials.new(name); m.use_nodes = True
    N, L = m.node_tree.nodes, m.node_tree.links
    b = next(n for n in N if n.type == 'BSDF_PRINCIPLED'); out = next(n for n in N if n.type == 'OUTPUT_MATERIAL')
    b.inputs['Base Color'].default_value = (*c, 1); b.inputs['Roughness'].default_value = rough
    b.inputs['Metallic'].default_value = metal; b.inputs['Coat Weight'].default_value = coat
    if emit:
        b.inputs['Emission Color'].default_value = (*emit[0], 1); b.inputs['Emission Strength'].default_value = emit[1]
    sock = None
    if nscale:
        tc = N.new('ShaderNodeTexCoord'); mp = N.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = stretch
        nz = N.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = nscale; nz.inputs['Detail'].default_value = 7
        L.new(tc.outputs['Object'], mp.inputs[0]); L.new(mp.outputs[0], nz.inputs['Vector'])
        rp = N.new('ShaderNodeValToRGB'); d = c2 or tuple(x*.55 for x in c)
        rp.color_ramp.elements[0].color = (*d, 1); rp.color_ramp.elements[1].color = (*c, 1)
        rp.color_ramp.elements[0].position = .32; rp.color_ramp.elements[1].position = .62
        L.new(nz.outputs[0], rp.inputs[0]); sock = rp.outputs[0]
        if bump:
            bp = N.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = bump; bp.inputs['Distance'].default_value = .01
            L.new(nz.outputs[0], bp.inputs['Height']); L.new(bp.outputs[0], b.inputs['Normal'])
    if var:
        g = N.new('ShaderNodeNewGeometry'); h = N.new('ShaderNodeHueSaturation')
        mr = N.new('ShaderNodeMapRange'); mr.inputs['To Min'].default_value = 1-var; mr.inputs['To Max'].default_value = 1+var
        L.new(g.outputs['Random Per Island'], mr.inputs[0]); L.new(mr.outputs[0], h.inputs['Value'])
        if sock: L.new(sock, h.inputs['Color'])
        else: h.inputs['Color'].default_value = (*c, 1)
        sock = h.outputs[0]
    if sock: L.new(sock, b.inputs['Base Color'])
    if trans:
        t = N.new('ShaderNodeBsdfTranslucent'); mx = N.new('ShaderNodeMixShader'); mx.inputs[0].default_value = trans
        if sock: L.new(sock, t.inputs[0])
        else: t.inputs[0].default_value = (*c, 1)
        L.new(b.outputs[0], mx.inputs[1]); L.new(t.outputs[0], mx.inputs[2]); L.new(mx.outputs[0], out.inputs[0])
    return m
def wood(n, c, axis, **k):
    st = {'x': (.6, 9, 9), 'y': (9, .6, 9), 'z': (9, 9, .6)}[axis]
    return mat(n, c, k.get('rough', .55), var=k.get('var', .22), nscale=3, bump=.15, stretch=st, c2=tuple(x*.5 for x in c))
WD = {a: wood('madeira_'+a, (.40, .215, .105), a) for a in 'xyz'}       # cumaru
WL = {a: wood('clara_'+a, (.56, .37, .21), a, var=.12) for a in 'xyz'}    # freijo claro
DK = wood('deck', (.43, .26, .145), 'x')
STUC = mat('reboco_areia', (.70, .60, .47), .95, nscale=5, bump=.35, c2=(.60, .50, .38))
WHITE = mat('branco_quente', (.80, .75, .67), .8, nscale=8, bump=.1, c2=(.75, .70, .62))
INW = mat('parede_int', (.82, .77, .69), .85)
CONC = mat('concreto', (.50, .47, .43), .75, nscale=4, bump=.25, c2=(.36, .34, .31))
BLACK = mat('preto_fosco', (.012, .012, .012), .5)
STRAW = mat('palha', (.60, .43, .22), .95, var=.3, nscale=30, bump=.4, stretch=(1, .1, 1), c2=(.40, .27, .12))
RATTAN = mat('fibra', (.52, .36, .19), .8, nscale=60, bump=.6, c2=(.30, .19, .09))
LINEN = mat('linho', (.78, .71, .60), .95, nscale=90, bump=.12, c2=(.70, .63, .52))
COTTON = mat('algodao', (.88, .85, .79), .95, nscale=5, bump=.25, c2=(.82, .79, .73))
TERRA = mat('terracota', (.50, .20, .10), .9, nscale=40, bump=.15)
SAGE = mat('verde_tecido', (.17, .22, .13), .95, nscale=60, bump=.15)
SOIL = mat('terra', (.10, .065, .04), 1, nscale=14, bump=1)
SAND = mat('entorno', (.74, .71, .66), .95)
SIDEW = mat('calcada', (.42, .39, .35), .9, nscale=3, bump=.2, c2=(.36, .33, .30))
ASPH = mat('asfalto', (.09, .088, .085), .95, nscale=60, bump=.4)
CHROME = mat('metal', (.65, .62, .58), .25, 1)
CLOTH = mat('pano', (.035, .17, .13), .95, nscale=150, bump=.05, c2=(.03, .145, .11))
CERAM = mat('louca', (.88, .87, .84), .12, coat=.5)
MIRROR = mat('espelho', (.9, .9, .9), .02, 1)
PEB = mat('seixo', (.62, .56, .47), .7, var=.35)
LEAF = mat('folha', (.075, .20, .035), .42, var=.45, trans=.28)
LEAF2 = mat('folha_clara', (.17, .33, .045), .38, var=.35, trans=.3)
LEAF3 = mat('folha_vinho', (.15, .03, .04), .4, var=.4, trans=.2)
TRUNK = mat('tronco', (.26, .19, .13), .95, nscale=9, bump=1, stretch=(1, 1, 5))
STEM = mat('caule', (.13, .22, .06), .6)
FIRE = mat('brasa', (.1, .02, .01), .9, emit=((1, .22, .03), 6))
WARM = (1, .70, .42)
BULB = mat('lampada', (1, .8, .55), .3, emit=(WARM, 2)); GLOW = mat('luz_difusa', (1, .85, .65), .5, emit=(WARM, 1.2))
def stone():
    m = mat('pedra', (.60, .51, .40), .8); N, L = m.node_tree.nodes, m.node_tree.links
    b = next(n for n in N if n.type == 'BSDF_PRINCIPLED'); tc = N.new('ShaderNodeTexCoord')
    v = N.new('ShaderNodeTexVoronoi'); v.inputs['Scale'].default_value = 2.6
    e = N.new('ShaderNodeTexVoronoi'); e.feature = 'DISTANCE_TO_EDGE'; e.inputs['Scale'].default_value = 2.6
    nz = N.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = 14; nz.inputs['Detail'].default_value = 8
    for t in (v, e, nz): L.new(tc.outputs['Object'], t.inputs['Vector'])
    sp = N.new('ShaderNodeSeparateColor'); L.new(v.outputs['Color'], sp.inputs[0])
    mx = N.new('ShaderNodeMath'); mx.operation = 'MULTIPLY_ADD'; mx.inputs[1].default_value = .55; L.new(sp.outputs[0], mx.inputs[0])
    n2 = N.new('ShaderNodeMath'); n2.operation = 'MULTIPLY'; n2.inputs[1].default_value = .45; L.new(nz.outputs[0], n2.inputs[0]); L.new(n2.outputs[0], mx.inputs[2])
    rp = N.new('ShaderNodeValToRGB'); rp.color_ramp.elements[0].color = (.40, .32, .23, 1); rp.color_ramp.elements[1].color = (.70, .62, .50, 1)
    rp.color_ramp.elements[0].position = .15; rp.color_ramp.elements[1].position = .75; L.new(mx.outputs[0], rp.inputs[0])
    jr = N.new('ShaderNodeValToRGB'); jr.color_ramp.elements[0].position = .015; jr.color_ramp.elements[1].position = .035; L.new(e.outputs[0], jr.inputs[0])
    m2 = N.new('ShaderNodeMix'); m2.data_type = 'RGBA'; L.new(jr.outputs[0], m2.inputs['Factor'])
    m2.inputs[6].default_value = (.30, .25, .19, 1); L.new(rp.outputs[0], m2.inputs[7]); L.new(m2.outputs[2], b.inputs['Base Color'])
    bp = N.new('ShaderNodeBump'); bp.inputs['Distance'].default_value = .012; bp.inputs['Strength'].default_value = .7; L.new(jr.outputs[0], bp.inputs['Height']); L.new(bp.outputs[0], b.inputs['Normal'])
    return m
STONE = stone()
def tiles(n, c1, c2, g, s):
    m = mat(n, c1, .15); N, L = m.node_tree.nodes, m.node_tree.links
    b = next(x for x in N if x.type == 'BSDF_PRINCIPLED'); tc = N.new('ShaderNodeTexCoord'); ge = N.new('ShaderNodeNewGeometry')
    # projecao por normal: soma x+y na vertical
    sx = N.new('ShaderNodeSeparateXYZ'); L.new(tc.outputs['Object'], sx.inputs[0]); sn = N.new('ShaderNodeSeparateXYZ'); L.new(ge.outputs['Normal'], sn.inputs[0])
    ab = N.new('ShaderNodeMath'); ab.operation = 'ABSOLUTE'; L.new(sn.outputs[2], ab.inputs[0])
    ad = N.new('ShaderNodeMath'); L.new(sx.outputs[0], ad.inputs[0]); L.new(sx.outputs[1], ad.inputs[1])
    a = N.new('ShaderNodeCombineXYZ'); L.new(sx.outputs[0], a.inputs[0]); L.new(sx.outputs[1], a.inputs[1])
    v = N.new('ShaderNodeCombineXYZ'); L.new(ad.outputs[0], v.inputs[0]); L.new(sx.outputs[2], v.inputs[1])
    mv = N.new('ShaderNodeMix'); mv.data_type = 'VECTOR'; L.new(ab.outputs[0], mv.inputs[0]); L.new(v.outputs[0], mv.inputs[4]); L.new(a.outputs[0], mv.inputs[5])
    br = N.new('ShaderNodeTexBrick'); br.offset = 0; br.inputs['Color1'].default_value = (*c1, 1); br.inputs['Color2'].default_value = (*c2, 1); br.inputs['Mortar'].default_value = (*g, 1)
    br.inputs['Scale'].default_value = 1; br.inputs['Brick Width'].default_value = s; br.inputs['Row Height'].default_value = s; br.inputs['Mortar Size'].default_value = s*.035
    L.new(mv.outputs[1], br.inputs['Vector']); L.new(br.outputs[0], b.inputs['Base Color']); return m
PTILE = tiles('pastilha', (.10, .42, .42), (.20, .55, .52), (.45, .62, .58), .10)
def caustic(m):
    N,L=m.node_tree.nodes,m.node_tree.links; b=next(x for x in N if x.type=='BSDF_PRINCIPLED'); src=b.inputs['Base Color'].links[0].from_socket
    tc=N.new('ShaderNodeTexCoord'); nz=N.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value=2.2; L.new(tc.outputs['Object'],nz.inputs['Vector'])
    mx=N.new('ShaderNodeMix'); mx.data_type='RGBA'; mx.blend_type='ADD'; mx.inputs[0].default_value=.45; L.new(tc.outputs['Object'],mx.inputs[6]); L.new(nz.outputs['Color'],mx.inputs[7])
    v=N.new('ShaderNodeTexVoronoi'); v.feature='DISTANCE_TO_EDGE'; v.inputs['Scale'].default_value=3.2; L.new(mx.outputs[2],v.inputs['Vector'])
    r=N.new('ShaderNodeValToRGB'); r.color_ramp.elements[0].color=(1.55,1.55,1.5,1); r.color_ramp.elements[1].color=(.85,.85,.88,1); r.color_ramp.elements[1].position=.13; L.new(v.outputs[0],r.inputs[0])
    q=N.new('ShaderNodeMix'); q.data_type='RGBA'; q.blend_type='MULTIPLY'; q.inputs[0].default_value=1; L.new(src,q.inputs[6]); L.new(r.outputs[0],q.inputs[7]); L.new(q.outputs[2],b.inputs['Base Color'])
caustic(PTILE)
BTILE = tiles('azulejo', (.70, .64, .53), (.62, .56, .45), (.45, .40, .33), .12)
def clear(name, tint, ior=1.45, bump=0, rough=0.0):
    m = bpy.data.materials.new(name); m.use_nodes = True; N, L = m.node_tree.nodes, m.node_tree.links; N.clear()
    o = N.new('ShaderNodeOutputMaterial'); t = N.new('ShaderNodeBsdfTransparent'); t.inputs[0].default_value = (*tint, 1)
    g = N.new('ShaderNodeBsdfGlossy'); g.inputs['Roughness'].default_value = rough; f = N.new('ShaderNodeFresnel'); f.inputs[0].default_value = ior
    x = N.new('ShaderNodeMixShader'); ge = N.new('ShaderNodeNewGeometry'); k = N.new('ShaderNodeMath'); k.operation = 'SUBTRACT'; k.inputs[0].default_value = 1; L.new(ge.outputs['Backfacing'], k.inputs[1]); u = N.new('ShaderNodeMath'); u.operation = 'MULTIPLY'; L.new(f.outputs[0], u.inputs[0]); L.new(k.outputs[0], u.inputs[1]); L.new(u.outputs[0], x.inputs[0]); L.new(t.outputs[0], x.inputs[1]); L.new(g.outputs[0], x.inputs[2]); L.new(x.outputs[0], o.inputs[0])
    if bump:
        tc = N.new('ShaderNodeTexCoord'); nz = N.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = 2.6; nz.inputs['Detail'].default_value = 3; nz.inputs['Distortion'].default_value = .8
        b = N.new('ShaderNodeBump'); b.inputs['Strength'].default_value = bump; b.inputs['Distance'].default_value = .05
        L.new(tc.outputs['Object'], nz.inputs['Vector']); L.new(nz.outputs[0], b.inputs['Height']); L.new(b.outputs[0], g.inputs['Normal']); L.new(b.outputs[0], f.inputs['Normal'])
    return m
GLASS = clear('vidro', (.96, .98, .97)); WATER = clear('agua', (.55, .86, .89), 1.45, 1.0)

# ---------- geometria ----------
def mesh(name, V, F, m, smooth=False, bevel=0, sub=0):
    d = bpy.data.meshes.new(name); d.from_pydata(V, [], F); d.materials.append(m)
    if smooth: d.polygons.foreach_set('use_smooth', [True]*len(d.polygons))
    o = link(bpy.data.objects.new(name, d))
    if bevel:
        b = o.modifiers.new('b', 'BEVEL'); b.width = bevel; b.segments = 2; b.limit_method = 'ANGLE'
    if sub:
        s = o.modifiers.new('s', 'SUBSURF'); s.levels = s.render_levels = sub
    return o
BF = [(0,3,2,1),(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)]
def boxes(name, L, m, bevel=0):
    V, F = [], []
    for (x0,x1,y0,y1,z0,z1) in L:
        k = len(V); V += [(x0,y0,z0),(x1,y0,z0),(x1,y1,z0),(x0,y1,z0),(x0,y0,z1),(x1,y0,z1),(x1,y1,z1),(x0,y1,z1)]
        F += [tuple(i+k for i in f) for f in BF]
    o = mesh(name, V, F, m, bevel=bevel); o['lm'] = 1; return o      # 'lm': recebe mapa de luz no ambiente 3D
def box(n, x0,x1,y0,y1,z0,z1, m, bevel=.004): return boxes(n, [(x0,x1,y0,y1,z0,z1)], m, bevel)
def soft(n, x0,x1,y0,y1,z0,z1, m, r=.04, rot=None):
    cx,cy,cz = (x0+x1)/2,(y0+y1)/2,(z0+z1)/2; o = boxes(n, [(x0-cx,x1-cx,y0-cy,y1-cy,z0-cz,z1-cz)], m); o.location = (cx,cy,cz)
    o['lm'] = 0; b = o.modifiers.new('b','BEVEL'); b.width = min(r, min(x1-x0,y1-y0,z1-z0)*.49); b.segments = 5
    o.data.polygons.foreach_set('use_smooth', [True]*6)
    if rot: o.rotation_euler = rot
    return o
def lathe(n, prof, loc, m, seg=28, smooth=True):
    V, F = [], []
    for r,z in prof:
        for i in range(seg): a = 2*math.pi*i/seg; V.append((r*math.cos(a), r*math.sin(a), z))
    for j in range(len(prof)-1):
        for i in range(seg): F.append((j*seg+i, j*seg+(i+1)%seg, (j+1)*seg+(i+1)%seg, (j+1)*seg+i))
    o = mesh(n, V, F, m, smooth); o.location = loc; return o
def cyl(n, x,y,z0,z1,r, m, seg=24): return lathe(n, [(0,z0),(r,z0),(r,z0),(r,z1),(r,z1),(0,z1)], (x,y,0), m, seg, False)
def tube(n, pts, r, m):
    c = bpy.data.curves.new(n,'CURVE'); c.dimensions='3D'; c.bevel_depth=r; c.bevel_resolution=2; s=c.splines.new('POLY'); s.points.add(len(pts)-1)
    for p,q in zip(s.points,pts): p.co=(*q,1)
    c.materials.append(m); return link(bpy.data.objects.new(n,c))
def ball(n, x,y,z,r,m,seg=16): return lathe(n, [(max(r*math.sin(math.pi*i/10),0), -r*math.cos(math.pi*i/10)) for i in range(11)], (x,y,z), m, seg)
def pillow(n, loc, sx, sy, sz, m, rot=(0,0,0)):
    k=14; V=[];F=[]
    for s in (1,-1):
        for i in range(k+1):
            for j in range(k+1):
                u,v = 2*i/k-1, 2*j/k-1; h = ((1-u**4)*(1-v**4))**.5
                pin = 1-.07*(u*u*(1-v*v)+v*v*(1-u*u))
                V.append((u*sx/2*(1-.06*(1-v*v)), v*sy/2*(1-.06*(1-u*u)), s*h*sz/2*(1+.12*noise.noise((u*2+loc[0],v*2+loc[1],s)))))
    n1=(k+1)**2
    for i in range(k):
        for j in range(k):
            a=i*(k+1)+j; q=(a,a+k+1,a+k+2,a+1); F.append(q); F.append(tuple(n1+t for t in reversed(q)))
    o=mesh(n,V,F,m,True); o.location=loc; o.rotation_euler=rot; return o

# ---------- luz ----------
def pt(x,y,z,w,r=.04,c=WARM,kind='POINT',size=None,rot=None):
    l = bpy.data.lights.new('L',kind); l.energy=w; l.color=c
    if kind=='AREA': l.shape='RECTANGLE'; l.size,l.size_y=size
    else: l.shadow_soft_size=r
    if kind=='SPOT': l.spot_size=1.5; l.spot_blend=.7
    o = bpy.data.objects.new('L',l); o.location=(x,y,z)
    if rot: o.rotation_euler=rot
    col('luzes').objects.link(o); return o

# ---------- plantas ----------
def leaf_strip(V,F, pts, side, widths, fold=.25):
    k=len(V); n=len(pts)
    for p,s,w in zip(pts,side,widths):
        up=Vector((0,0,1)); V += [tuple(p+s*w+up*w*fold), tuple(p), tuple(p-s*w+up*w*fold)]
    for i in range(n-1):
        a=k+3*i; F += [(a,a+3,a+4,a+1),(a+1,a+4,a+5,a+2)]
def palm_crown(seed, nf=22, L=1.5):
    r=random.Random(seed); V=[];F=[]
    for f in range(nf):
        az=2.399*f+r.uniform(-.15,.15); el=1.25-1.35*f/nf+r.uniform(-.1,.1); d=Vector((math.cos(az),math.sin(az),0)); LL=L*r.uniform(.85,1.1)
        p=Vector((0,0,0)); P=[]; T=[]; n=26
        for i in range(n+1):
            e=el-1.55*(i/n)**1.4; t=d*math.cos(e)+Vector((0,0,1))*math.sin(e); P.append(p.copy()); T.append(t); p+=t*LL/n
        s0=Vector((-d.y,d.x,0)); leaf_strip(V,F,P[::2],[s0]*len(P[::2]),[.012]*len(P[::2]),0)
        for i in range(3,n+1):
            t=i/n; ll=LL*.36*math.sin(math.pi*min(1,.12+t*.9))**.7+.03
            for sg in (1,-1):
                dr=(s0*sg*.85+T[i]*.65+Vector((0,0,-.12+r.uniform(-.1,.1)))).normalized()
                q=[P[i]+dr*ll*u+Vector((0,0,-.35*ll*u*u)) for u in (0,.35,.7,1)]
                leaf_strip(V,F,q,[T[i]]*4,[.008,.017,.013,.001],.3)
    d=bpy.data.meshes.new('copa'); d.from_pydata(V,[],F); d.materials.append(LEAF); return d
CROWN=[palm_crown(s) for s in range(3)]
def inst(d,loc,s,rz):
    o=bpy.data.objects.new(d.name,d); o.location=loc; o.scale=(s,)*3; o.rotation_euler=(0,0,rz); return link(o)
def palm(x,y,h,s=1,z=.05):
    dx,dy=R.uniform(-.12,.12),R.uniform(-.12,.12); pts=[]; 
    V=[];F=[];n=14;seg=10
    for i in range(n+1):
        t=i/n; rr=(.075-.03*t)*s*(1.12 if i%2 else 1)+.03*(1-t)**6
        for j in range(seg):
            a=2*math.pi*j/seg; V.append((x+dx*t*t+rr*math.cos(a),y+dy*t*t+rr*math.sin(a),z+h*t))
    for i in range(n):
        for j in range(seg): F.append((i*seg+j,i*seg+(j+1)%seg,(i+1)*seg+(j+1)%seg,(i+1)*seg+j))
    mesh('tronco',V,F,TRUNK,True); o=inst(R.choice(CROWN),(x+dx,y+dy,z+h-.03),s,R.uniform(0,6))
    if 0<x<5 and 0<y<25: inside(o)
def broad(seed, n, ln, wd, el0, el1, stem, m, droop=1.1):
    r=random.Random(seed); V=[];F=[]
    for f in range(n):
        az=2.399*f+r.uniform(-.3,.3); el=el0+(el1-el0)*(f/n)+r.uniform(-.1,.1); d=Vector((math.cos(az),math.sin(az),0)); s=Vector((-d.y,d.x,0))
        st=stem*r.uniform(.7,1.15); q=Vector((0,0,0)); P=[]
        for i in range(5):
            P.append(q.copy()); q+=(d*math.cos(el)+Vector((0,0,1))*math.sin(el))*st/4
        leaf_strip(V,F,P,[s]*5,[.012]*5,.0); p=P[-1].copy(); P=[]; k=10; l=ln*r.uniform(.8,1.15)
        for i in range(k+1):
            e=el-.25-droop*(i/k); P.append(p.copy()); p+=(d*math.cos(e)+Vector((0,0,1))*math.sin(e))*l/k
        leaf_strip(V,F,P,[s]*(k+1),[wd*math.sin(math.pi*(i/k)**.75)**.8+.002 for i in range(k+1)],.3)
    d=bpy.data.meshes.new('planta'); d.from_pydata(V,[],F); d.materials.append(m); d.polygons.foreach_set('use_smooth',[True]*len(d.polygons)); return d
BAN=[broad(s,9,1.0,.16,1.45,.8,.75,LEAF2,1.2) for s in (1,2)]
PHI=[broad(s,16,.36,.10,1.4,.35,.34,LEAF,1.2) for s in (3,4)]
CAL=[broad(s,18,.30,.075,1.4,.4,.2,LEAF2,1.0) for s in (5,6)]
COR=[broad(s,20,.42,.03,1.4,.3,.08,LEAF3,.9) for s in (7,8)]
FER=[broad(s,34,.34,.018,1.45,.2,.05,LEAF,1.5) for s in (9,10)]
def inside(o):          # nenhuma folha atravessa muros ou containers
    M=Matrix.LocRotScale(o.location,o.rotation_euler,o.scale); d=o.data.copy(); o.data=d; I=M.inverted()
    for v in d.vertices:
        p=M@v.co
        if p.z<2.5:
            lo=2.66 if o.location.y>12.58 else .165
            p.x=min(max(p.x,lo),4.835); p.y=min(max(p.y,.165),24.835); v.co=I@p
def plant(kind,x,y,s=1,z=.05): inside(inst(R.choice(kind),(x,y,z),s*R.uniform(.88,1.12),R.uniform(0,6)))
def bed(x0,x1,y0,y1,n,kinds,s=1,z=.05):
    for i in range(n):
        horiz=(x1-x0)>(y1-y0); t=(i+.5)/n
        x=x0+(x1-x0)*(t if horiz else R.random()); y=y0+(y1-y0)*(R.random() if horiz else t); plant(R.choice(kinds),x,y,s*R.uniform(.75,1.1),z)
def pebbles(x0,x1,y0,y1,z,n,avoid=None):
    V,F=[],[]
    for _ in range(n):
        x,y=R.uniform(x0,x1),R.uniform(y0,y1)
        a,b,c=R.uniform(.015,.032),R.uniform(.015,.032),R.uniform(.01,.018); k=len(V); th=R.uniform(0,3)
        for zz,rr in ((-.6,.7),(.3,1),(1,.55)):
            for j in range(6):
                t=j*math.pi/3; u,v=a*rr*math.cos(t),b*rr*math.sin(t); V.append((x+u*math.cos(th)-v*math.sin(th),y+u*math.sin(th)+v*math.cos(th),z+c*zz))
        for l in (0,1): F+=[(k+l*6+j,k+l*6+(j+1)%6,k+l*6+6+(j+1)%6,k+l*6+6+j) for j in range(6)]
        F.append(tuple(k+12+j for j in range(6)))
    mesh('seixos',V,F,PEB,True)
def deck(n,x0,x1,y0,y1,z,m=None,w=.10):
    L=[]; y=y0
    while y<y1-.01: L.append((x0,x1,y+.002,min(y+w,y1)-.003,z-.03,z)); y+=w
    boxes(n,L,m or DK)
def slats(n,axis,a0,a1,b0,b1,z0,z1,m,w=.04,gap=.03):
    L=[]; t=a0
    while t<a1-.01:
        e=min(t+w,a1); L.append((t,e,b0,b1,z0,z1) if axis=='x' else (b0,b1,t,e,z0,z1)); t+=w+gap
    boxes(n,L,m)

# ================= TERRENO =================
use('base')
px0,px1,py0,py1=POOL
boxes('solo',[(W,LX-W,W,py0-.1,-.3,.04),(0,LX,py1+.1,LY,-.3,.04),(0,px0-.1,py0-.1,py1+.1,-.3,.04),(px1+.1,LX,py0-.1,py1+.1,-.3,.04)],SOIL)
H=2.40
boxes('muros',[(0,W,0,LY,-.1,H),(LX-W,LX,0,LY,-.1,H),(W,LX-W,LY-W,LY,-.1,H)],STUC)
boxes('capa_muro',[(-.0,W+.02,0,LY,H,H+.05),(LX-W-.02,LX,0,LY,H,H+.05),(W,LX-W,LY-W-.02,LY,H,H+.05)],WD['y'],.004)
use('entorno_chao')
for a in [(-40,0,0,65),(LX,45,0,65),(0,LX,LY,65)]: box('chao',*a,-.3,0,SAND)
box('calcada',-40,45,-2.2,0,-.3,.0,SIDEW); box('rua',-40,45,-14,-2.2,-.3,-.12,ASPH); box('chao2',-40,45,-60,-14,-.3,0,SAND)
use('base')
# ----- frente
gx0,gx1=GATE
boxes('muro_frente',[(W,gx0-.08,0,W,-.1,H),(gx1+.08,LX-W,0,W,-.1,H)],STONE)
boxes('capa_frente',[(W,LX-W,-.0,W+.02,H,H+.05)],WD['x'],.004)
boxes('batente',[(gx0-.08,gx0,0,W,0,H),(gx1,gx1+.08,0,W,0,H)],BLACK)
n0=set(col('base').objects)
slats('portao','x',gx0+.01,gx1-.01,.05,.09,.08,H-.05,WD['z'],.055,.012)
boxes('portao_q',[(gx0,gx1,.09,.11,.3,.36),(gx0,gx1,.09,.11,1.9,1.96)],BLACK)
box('puxador',gx0+.10,gx0+.13,.0,.03,.8,1.7,BLACK)
M=Matrix.Translation((gx0,.07,0))@Matrix.Rotation(math.radians(68),4,'Z')@Matrix.Translation((-gx0,-.07,0))
for o in set(col('base').objects)-n0: o.matrix_world=M@o.matrix_world
box('num',.7,2.2,-.02,0,1.35,1.78,WD['x'])
f=bpy.data.curves.new('t','FONT'); f.body='REFÚGIO\nCONTAINER BEACH'; f.size=.15; f.extrude=.006; f.align_x='CENTER'; f.space_line=1.1; f.materials.append(WHITE)
o=link(bpy.data.objects.new('t',f)); o.location=(1.45,-.03,1.59); o.rotation_euler=(math.pi/2,0,0)
for x in (2.62,4.52):
    box('arandela',x-.05,x+.05,-.08,0,1.65,1.95,BLACK); box('ar_l',x-.03,x+.03,-.085,-.06,1.68,1.92,GLOW); pt(x,-.16,1.55,9); pt(x,-.16,2.05,9)
# floreira frontal embutida na espessura do muro nao cabe: jardim fica do lado de dentro
# ----- jardim de entrada
sx0,sx1,sy0,sy1=SHOWER
box('caminho',gx0-.15,gx1+.15,W,1.60,0,.10,STONE); box('soleira',gx0,gx1,0,W,-.1,.05,CONC)
deck('deck_ducha',sx0,sx1,sy0,sy1,.10); 
boxes('ducha',[(.75,.79,.25,.29,.1,2.15),(.75,.79,.25,.62,2.11,2.15)],BLACK,.004); cyl('chuv',.77,.60,2.07,2.10,.11,BLACK)
slats('painel_ducha','x',sx0,sx1,.16,.20,.1,2.2,WL['z'],.05,.015)
pebbles(1.27,2.83,.18,1.58,.05,1800); pebbles(4.36,4.84,.18,1.58,.05,500); pebbles(.17,1.3,1.36,1.6,.05,250)
palm(1.75,.75,2.5,.85); palm(4.62,.55,2.2,.6)
for (x,y,k,s) in [(1.5,.4,PHI,1),(2.3,.4,BAN,.95),(2.55,1.15,PHI,1),(1.45,1.3,COR,1),(2.0,1.35,CAL,.9),(4.6,1.1,CAL,.9),(4.62,1.45,FER,.9),(2.75,.75,CAL,.8),(1.9,.35,COR,1),(4.6,.3,PHI,.7)]: plant(k,x,y,s)
# ----- piscina
D=POOL_D; t=.08
boxes('piscina',[(px0-t,px1+t,py0-t,py1+t,-D-t,-D),(px0-t,px0,py0-t,py1+t,-D,.06),(px1,px1+t,py0-t,py1+t,-D,.06),(px0,px1,py0-t,py0,-D,.06),(px0,px1,py1,py1+t,-D,.06),
  (px0,px1,py0,py0+.35,-D,-.35),(px0,px1,py0+.35,py0+.70,-D,-.65),(px0,px1,py0+.70,py0+1.05,-D,-.95)],PTILE)
mesh('agua',[(px0,py0,.02),(px1,py0,.02),(px1,py1,.02),(px0,py1,.02)],[(0,1,2,3)],WATER)
c=COP; boxes('borda',[(px0-c,px0+.02,py0-c,py1+c,.05,.105),(px1-.02,px1+c,py0-c,py1+c,.05,.105),(px0,px1,py0-c,py0+.02,.05,.105),(px0,px1,py1-.02,py1+c,.05,.105)],mat('borda',(.72,.64,.52),.7,nscale=12,bump=.2,c2=(.62,.54,.42)),.006)
bed(.19,.32,1.7,5.8,13,[FER,CAL,PHI],.62)
for y in (2.4,3.75,5.1):
    ball('sub',px1-.01,y,-.45,.06,GLOW); pt(px1-.10,y,-.45,26,.06,(.75,.95,1))
deck('deck_piscina',px1+c,XF,1.60,5.90,.10)
for (x0,x1,y0,y1) in LOUNGERS:
    boxes('esp',[(x0,x0+.05,y0,y1,.26,.32),(x1-.05,x1,y0,y1,.26,.32),(x0,x1,y0,y0+.05,.26,.32)]+[(x0+a,x0+a+.05,b,b+.05,.1,.27) for a in (0,x1-x0-.05) for b in (y0+.1,y1-.45)]+[(x0+.05,x1-.05,y0+.1+i*.09,y0+.15+i*.09,.28,.31) for i in range(13)],WL['y'],.004)
    soft('colch',x0+.03,x1-.03,y0+.02,y0+1.25,.32,.40,LINEN,.035)
    soft('enc',x0+.03,x1-.03,y1-.72,y1-.0,.50,.58,LINEN,.035,(math.radians(38),0,0))
    pillow('alm',((x0+x1)/2,y1-.22,.76),.42,.26,.11,TERRA,(math.radians(38),0,0))
soft('toalha',4.25,4.74,2.0,2.3,.40,.45,COTTON,.02)
cyl('mesinha',4.50,3.83,.1,.42,.11,WL['z'])
for y in (1.9,3.0,4.1,5.2):   # luz indireta sob a borda do deck e balizadores no muro
    box('bal',XF-.02,XF,y,y+.16,.42,.50,GLOW); pt(XF-.08,y+.08,.40,3.5)

# ----- area gourmet
box('piso_gourmet',XI,XF,5.90,12.58,0,.10,STONE)
# mesa-balcao de refeicoes
a0,a1,b0,b1=DINING
box('tampo_ref',a0,a1,b0,b1,.86,.92,WD['x'],.012); boxes('pes_ref',[(a0+.15,a0+.21,b0+.08,b1-.08,.1,.86),(a1-.21,a1-.15,b0+.08,b1-.08,.1,.86),(a0+.15,a1-.15,(b0+b1)/2-.02,(b0+b1)/2+.02,.2,.25)],BLACK,.004)
def stool(x,y):
    cyl('ban',x,y,.68,.72,.17,WL['x']); lathe('ban_a',[(0,.72),(.16,.72),(.17,.745),(.14,.77),(0,.775)],(x,y,0),LINEN)
    for i in range(4):
        a=i*math.pi/2+.785; tube('ban_p',[(x+.1*math.cos(a),y+.1*math.sin(a),.7),(x+.17*math.cos(a),y+.17*math.sin(a),.1)],.012,BLACK)
for i in range(4): stool(a0+.3+i*.6,b1+.08)
for i in range(4):
    x=a0+.3+i*.6; cyl('prato',x,b1-.2,.92,.935,.12,CERAM); cyl('copo',x+.17,b1-.32,.92,1.04,.03,GLASS)
lathe('vaso',[(0,.92),(.06,.92),(.08,1.0),(.04,1.12),(.05,1.16)],(1.55,b0+.14,0),TERRA); plant(FER,1.55,b0+.14,.55,1.13)
# mesa de sinuca 2,83 x 1,55
cx,cy=TC; tw,tl=TABLE; pw,pl=PLAY; zt=.90
box('sin_corpo',cx-tw/2+.12,cx+tw/2-.12,cy-tl/2+.12,cy+tl/2-.12,.55,zt-.06,WD['y'],.01)
boxes('sin_pes',[(cx+sx*(tw/2-.27)-.08,cx+sx*(tw/2-.27)+.08,cy+sy*(tl/2-.40)-.08,cy+sy*(tl/2-.40)+.08,.1,.56) for sx in(1,-1) for sy in(1,-1)],WD['z'],.015)
box('sin_pano',cx-pw/2-.04,cx+pw/2+.04,cy-pl/2-.04,cy+pl/2+.04,zt-.08,zt-.03,CLOTH,0)
rw=(tw-pw)/2; 
boxes('sin_tab',[(cx-tw/2,cx-pw/2-.04,cy-tl/2,cy+tl/2,zt-.10,zt+.015),(cx+pw/2+.04,cx+tw/2,cy-tl/2,cy+tl/2,zt-.10,zt+.015),(cx-tw/2,cx+tw/2,cy-tl/2,cy-pl/2-.04,zt-.10,zt+.015),(cx-tw/2,cx+tw/2,cy+pl/2+.04,cy+tl/2,zt-.10,zt+.015)],WD['y'],.012)
g=.07; boxes('sin_cush',[(cx+s*(pw/2+.02)-.022,cx+s*(pw/2+.02)+.022,cy+q0,cy+q1,zt-.04,zt+.008) for s in(1,-1) for q0,q1 in((-pl/2+g,-g),(g,pl/2-g))]+[(cx-pw/2+g,cx+pw/2-g,cy+s*(pl/2+.02)-.022,cy+s*(pl/2+.02)+.022,zt-.04,zt+.008) for s in(1,-1)],CLOTH,.008)
for sx in(1,-1):
    for sy in(1,0,-1): cyl('cacapa',cx+sx*(pw/2+(.035 if sy else .05)),cy+sy*(pl/2+.035),zt-.09,zt+.0165,.062,BLACK)
BC=[(.8,.55,.02),(.02,.06,.4),(.6,.02,.02),(.15,.03,.25),(.8,.2,.02),(.02,.25,.08),(.3,.03,.03),(.02,.02,.02)]
pos=[(0,.62),(-.03,.67),(.03,.67),(.31,.25),(-.35,.1),(.12,-.3),(.42,.9),(-.2,.95)]
for i,(q,p) in enumerate(zip(BC,pos)): ball('bola',cx+p[0],cy+p[1],zt-.003,.027,mat('b%d'%i,q,.1,coat=1))
ball('branca',cx-.1,cy-.62,zt-.003,.027,CERAM)
tube('taco',[(cx-.12,cy-.70,zt+.03),(cx-.38,cy-2.02,zt+.16)],.011,WL['y'])
for i in range(3): tube('taco2',[(4.80,10.55+i*.09,.12),(4.83,10.55+i*.09,1.57)],.011,WL['z'])
box('taqueira',4.79,4.85,10.45,10.85,1.25,1.31,WD['y'])
# luminarias sobre a mesa
for y in(cy-.75,cy,cy+.75):
    lathe('pend',[(.03,2.02),(.10,1.98),(.21,1.80),(.22,1.76)],(cx,y,0),RATTAN); tube('fio',[(cx,y,2.02),(cx,y,2.70)],.006,BLACK); ball('lamp',cx,y,1.84,.045,BULB); pt(cx,y,1.76,30,.06)
# sofa/banco estofado
s0,s1,s2,s3=SOFA
box('sofa_b',s0+.02,s1,s2,s3,.1,.34,WL['y'],.01); 
for i in range(3):
    q=s2+.02+i*.787; soft('assento',s0,s1-.10,q,q+.775,.34,.48,LINEN,.05); soft('encosto',s1-.14,s1-.01,q,q+.775,.46,.86,LINEN,.05,(0,math.radians(-6),0))
for y,m in((7.85,TERRA),(8.2,SAGE),(9.1,COTTON),(9.72,TERRA)): pillow('almof',(s1-.22,y,.66),.40,.40,.14,m,(0,math.radians(-72),R.uniform(-.2,.2)))
# churrasqueira + bancada + frigobar
q0,q1,q2,q3=BENCH
box('back',q0,q1,q3,q3+.045,.1,2.62,BTILE,0)
box('churr',q0,q0+.75,q2,q3,.1,.88,CONC,.008); boxes('churr2',[(q0,q0+.08,q2+.03,q3,.88,1.62),(q0+.67,q0+.75,q2+.03,q3,.88,1.62),(q0,q0+.75,q2+.03,q2+.09,1.45,1.62),(q0+.08,q0+.67,q3-.05,q3,.88,1.62)],CONC,.006)
box('coifa',q0+.02,q0+.73,q2+.05,q3,1.62,2.05,WHITE,.01); box('chamine',q0+.22,q0+.53,q3-.33,q3-.02,2.05,3.75,WHITE,.008); box('chapeu',q0+.17,q0+.58,q3-.38,q3+.03,3.82,3.87,BLACK)
box('brasa',q0+.1,q0+.65,q2+.14,q3-.07,.88,.93,FIRE); tube_l=[(q0+.09+i*.05) for i in range(12)]
for x in tube_l: tube('grelha',[(x,q2+.10,1.08),(x,q3-.06,1.08)],.005,CHROME)
pt(q0+.37,q2+.25,1.15,7,.1,(1,.4,.12))
box('tampo',q0+.75,q1,q2,q3,.92,.96,CONC,.006); 
slats('armario','x',q0+.77,q1-.56,q2+.03,q2+.06,.18,.90,WL['z'],.05,.012); box('arm_f',q0+.75,q1,q2+.07,q3,.12,.92,BLACK,0)
box('frigobar',q1-.52,q1-.03,q2+.01,q3-.03,.13,.90,BLACK,.01); box('frig_p',q1-.50,q1-.05,q2+.0,q2+.015,.16,.87,CHROME,.005)
box('cuba',q0+1.05,q0+1.50,q2+.12,q3-.12,.955,.963,BLACK,.0); tube('torneira',[(q0+1.28,q3-.07,.96),(q0+1.28,q3-.07,1.24),(q0+1.28,q3-.12,1.29),(q0+1.28,q3-.22,1.27),(q0+1.28,q3-.22,1.20)],.012,BLACK)
box('prat',q0+.95,q1-.1,q3-.20,q3,1.55,1.59,WD['x'],.004)
for i in range(7): lathe('gar',[(0,1.59),(.03,1.59),(.032,1.75),(.012,1.81),(.012,1.87)],(q0+1.08+i*.09,q3-.1,0),R.choice([GLASS,TERRA,SAGE,CERAM]),14)
plant(FER,q1-.25,q3-.1,.45,1.6); box('tabua',q1-.65,q1-.35,q2+.15,q3-.18,.96,.985,WD['x'],.008)
box('led_prat',q0+.95,q1-.1,q3-.03,q3-.01,1.535,1.55,GLOW); pt((q0+q1)/2+.35,q3-.15,1.50,8,.05)
# pergola
P0,P1,P2,P3=PERG; use('pergola'); zb=2.62
boxes('perg_long',[(.02,.14,P2,P3,H+.05,zb+.10),(4.86,4.98,P2,P3,H+.05,zb+.10)],WD['y'],.006)
boxes('perg_trav',[(.0,5.0,P2+i*(P3-P2-.08)/9,P2+i*(P3-P2-.08)/9+.08,zb,zb+.18) for i in range(10)],WD['x'],.006)
use('cobertura')
boxes('perg_bambu',[(.02+i*.0415,.02+i*.0415+.034,P2-.0,P3,zb+.18,zb+.21) for i in range(120)],STRAW)
V=[];F=[]                                   # camada de palha/piacava
for i in range(9000):
    x=R.uniform(.02,4.98);y=R.uniform(P2+.05,P3-.35);l=R.uniform(.25,.5);w=.012;a=R.uniform(-.25,.25);z=zb+.22+R.uniform(0,.06);k=len(V)
    dx,dy=math.sin(a)*l,math.cos(a)*l; X=[min(max(v,0.01),4.99) for v in (x-w,x+w,x+dx+w,x+dx-w)]
    V+=[(X[0],y,z),(X[1],y,z),(X[2],min(y+dy,P3),z+.012),(X[3],min(y+dy,P3),z+.012)];F.append((k,k+1,k+2,k+3))
mesh('piacava',V,F,STRAW)
use('base')
# cordoes de luz
def string(p,q,n,sag=.22):
    p,q=Vector(p),Vector(q); P=[p.lerp(q,i/30)-Vector((0,0,sag*4*(i/30)*(1-i/30))) for i in range(31)]; tube('cordao',P,.005,BLACK)
    for i in range(n):
        t=(i+.5)/n; v=p.lerp(q,t)-Vector((0,0,sag*4*t*(1-t)+.05)); ball('bulbo',*v,.028,BULB,10)
        if i%3==1: pt(*(v-Vector((0,0,.04))),5,.05)
for y in(6.3,7.5,8.7,9.9,11.1): string((.16,y,2.56),(4.84,y+.55,2.56),11)
string((.16,1.7,2.4),(4.84,3.6,2.4),12,.3); string((4.84,3.6,2.4),(.16,5.9,2.45),12,.3)

# ================= SUITES =================
def suite(y0,idx):
    use('base'); x0,x1=CX; z0,z1=.05,.05+CH; f=.20; Y=lambda v:y0+v
    box('base_c',x0,x1,y0,y0+CL,z0,f,BLACK,0)
    box('piso_s',x0+.1,x1-.02,y0+.1,Y(CL)-.1,f-.01,f+.005,WL['y'],0)
    boxes('piso_tab',[(x0+.12+i*.185,x0+.12+i*.185+.182,y0+1.7,Y(CL)-.12,f,f+.01) for i in range(12)],WL['y'])
    box('piso_b',x0+.1,x1-.1,y0+.1,y0+1.63,f,f+.012,BTILE,0)
    t=.12
    # paredes cegas
    boxes('par',[(x0,x0+t,y0,Y(CL),f,z1-.15),(x0+t,x1,y0,y0+t,f,z1-.15),(x0+t,x1,Y(CL)-t,Y(CL),f,z1-.15)],INW,0)
    # fachada para o patio com vaos
    seg=[]; zt_=z1-.15; zd=2.40
    ops=[(WWIN,1.80,2.35),(DOOR,f,zd),(BWIN,1.10,2.30)]; yy=0
    for (a,b),s0_,s1_ in ops:
        seg.append((x1-t,x1,Y(yy),Y(a),f,zt_)); 
        if s0_>f: seg.append((x1-t,x1,Y(a),Y(b),f,s0_))
        seg.append((x1-t,x1,Y(a),Y(b),s1_,zt_)); yy=b
    seg.append((x1-t,x1,Y(yy),Y(CL),f,zt_)); boxes('fach',seg,INW,0)
    # revestimento externo: ripado + reboco branco
    out=[]; 
    def rip(a,b,s0_,s1_):
        t_=a
        while t_<b-.01: out.append((x1,x1+.03,Y(t_),Y(min(t_+.045,b)),s0_,s1_)); t_+=.062
    rip(1.2,1.76,.1,zt_); rip(3.94,4.26,.1,zt_); rip(5.54,CL,.1,zt_); rip(4.26,5.54,.1,1.06); rip(4.26,5.54,2.34,zt_); rip(1.76,3.94,2.44,zt_)
    boxes('ripas',out,WD['z']); 
    boxes('reb',[(x1,x1+.02,Y(0),Y(WWIN[0]-.04),.05,zt_),(x1,x1+.02,Y(WWIN[1]+.04),Y(1.2),.05,zt_),(x1,x1+.02,Y(WWIN[0]-.04),Y(WWIN[1]+.04),.05,1.76),(x1,x1+.02,Y(WWIN[0]-.04),Y(WWIN[1]+.04),2.39,zt_)],WHITE,0)
    if idx==1: box('emp',x0,x1,y0-.0,y0+.01,.05,zt_,WHITE,0)
    # caixilhos pretos e vidros
    fr=[]
    for (a,b),s0_,s1_ in ops:
        w=.04; fr+=[(x1-.07,x1+.035,Y(a)-.02,Y(a)+w-.02,s0_,s1_),(x1-.07,x1+.035,Y(b)-w+.02,Y(b)+.02,s0_,s1_),(x1-.07,x1+.035,Y(a),Y(b),s1_-w,s1_+.02),(x1-.07,x1+.035,Y(a),Y(b),s0_-.02,s0_+.025)]
    m_=(DOOR[0]+DOOR[1])/2; fr.append((x1-.05,x1-.01,Y(m_)-.025,Y(m_)+.025,f,zd)); boxes('caix',fr,BLACK,.002)
    # porta de correr: uma folha aberta (sobreposta a outra)
    gl=[(x1-.045,x1-.037,Y(m_),Y(DOOR[1]),f,zd),(x1-.025,x1-.017,Y(m_)+.02,Y(DOOR[1])-.02,f,zd),(x1-.03,x1-.022,Y(BWIN[0]),Y(BWIN[1]),1.1,2.3),(x1-.03,x1-.022,Y(WWIN[0]),Y(WWIN[1]),1.8,2.35)]
    boxes('vid',gl,GLASS)
    # cobertura do container
    use('teto'); box('teto',x0,x1,y0,Y(CL),z1-.10,z1-.02,WHITE,0); slats('forro','x',x0+t,x1-t,Y(1.7),Y(CL)-t,z1-.15,z1-.12,WL['y'],.09,.008); box('forrop',x0,x1,y0,Y(CL),z1-.12,z1-.10,INW,0)
    boxes('platib',[(x0,x0+.05,y0,Y(CL),z1-.15,z1+.12),(x1-.03,x1+.05,y0,Y(CL),z1-.15,z1+.12),(x0,x1,y0,y0+.05,z1-.15,z1+.12),(x0,x1,Y(CL)-.05,Y(CL),z1-.15,z1+.12)],WD['y'],.004)
    pebbles(x0+.07,x1-.05,y0+.07,Y(CL)-.07,z1-.01,2600)
    box('cond',x0+.35,x0+1.15,Y(1.0),Y(1.32),z1,z1+.55,WHITE,.02); slats('cond_r','x',x0+.25,x0+1.25,Y(.85),Y(.88),z1,z1+.65,WL['z'],.04,.03); slats('cond_r2','x',x0+.25,x0+1.25,Y(1.45),Y(1.48),z1,z1+.65,WL['z'],.04,.03)
    use('base')
    # banheiro
    pb=Y(1.63); dx0,dx1=1.62,2.34
    boxes('div',[(x0+t,dx0,pb,pb+.08,f,z1-.15),(dx1,x1-t,pb,pb+.08,f,z1-.15),(dx0,dx1,pb,pb+.08,2.30,z1-.15)],INW,0)
    slats('porta_b','x',x0+.85,dx0+.02,pb+.085,pb+.115,f+.02,2.32,WL['z'],.045,.006); tube('trilho',[(x0+.80,pb+.10,2.36),(dx1+.05,pb+.10,2.36)],.012,BLACK)
    boxes('az',[(x0+t,x0+t+.012,y0+t,pb,f,z1-.15),(x0+t,x1-t,y0+t,y0+t+.012,f,z1-.15)],BTILE)
    box('box',x0+1.0,x0+1.01,y0+t,y0+1.15,f,2.15,GLASS,0); cyl('ch',x0+.55,y0+.6,2.2,2.22,.12,BLACK); tube('chb',[(x0+t,y0+.6,2.25),(x0+.55,y0+.6,2.25)],.01,BLACK)
    vx=x0+1.40; soft('vaso_cx',vx-.18,vx+.18,y0+t+.01,y0+t+.17,f+.02,f+.80,CERAM,.03); lathe('vaso_s',[(0,0),(.12,0),(.14,.2),(.19,.36),(.19,.40),(0,.41)],(vx,y0+.52,f),CERAM)
    box('banc_b',x1-.76,x1-t-.01,y0+t,y0+t+.42,.98,1.03,WD['x']); lathe('cuba_b',[(0,1.05),(.10,1.04),(.17,1.15),(.165,1.15),(.09,1.06),(0,1.06)],(x1-.44,y0+.34,0),CERAM); tube('tb',[(x1-.44,y0+.15,1.03),(x1-.44,y0+.15,1.28),(x1-.44,y0+.27,1.26)],.011,BLACK)
    lathe('esp',[(0,0),(.26,0),(.26,.015),(0,.015)],(x1-.44,y0+t+.01,1.70),MIRROR).rotation_euler=(-math.pi/2,0,0)
    pt((x0+x1)/2,y0+.8,2.55,22,.1)
    # cama queen 1,58 x 1,98
    bx=(x0+t+x1-t)/2; yh=Y(CL)-t-.06; by0=yh-1.98
    slats('cabec','x',x0+t,x1-t,yh+.02,yh+.06,f,1.45,WL['z'],.07,.008); box('cab_p',bx-.80,bx+.80,yh,yh+.025,.70,1.35,RATTAN,.02); box('prat_c',x0+t,x1-t,yh-.08,yh+.06,1.45,1.49,WD['x'],.004)
    box('cama_b',bx-.80,bx+.80,by0,yh,f+.08,f+.26,WD['y'],.01); soft('colchao',bx-.79,bx+.79,by0+.01,yh,f+.24,f+.52,COTTON,.07)
    k=36;V=[];F=[]
    for i in range(k+1):
        for j in range(k+1):
            u,v=i/k,j/k; x=bx-.88+1.76*u; y=by0-.05+1.42*v; ed=max(0,abs(u-.5)*2-.90)/.10; ft=max(0,.05-v)/.05
            z=f+.565-.26*max(ed,ft)**1.3+.018*noise.noise((x*3,y*3,idx))+.010*noise.noise((x*8,y*6,3))
            V.append((x,y,z))
    for i in range(k):
        for j in range(k): a=i*(k+1)+j; F.append((a,a+k+1,a+k+2,a+1))
    d=mesh('edredom',V,F,COTTON,True,sub=1); d.modifiers.new('so','SOLIDIFY').thickness=-.03
    V=[];F=[]
    for i in range(k+1):
        for j in range(9):
            u,v=i/k,j/8; x=bx-.90+1.80*u; y=by0+.12+.55*v; ed=max(0,abs(u-.5)*2-.89)/.11
            V.append((x,y,f+.640-.36*ed**1.3+.018*noise.noise((x*3,y*3,idx))+.008*noise.noise((x*14,y*3,1))))
    for i in range(k):
        for j in range(8): a=i*9+j; F.append((a,a+9,a+10,a+1))
    mesh('manta',V,F,TERRA if idx==1 else SAGE,True).modifiers.new('so','SOLIDIFY').thickness=.015
    for s in(-1,1):
        pillow('trav',(bx+s*.39,yh-.17,f+.74),.68,.46,.17,COTTON,(math.radians(62),0,0)); pillow('trav2',(bx+s*.36,yh-.34,f+.70),.50,.42,.16,LINEN,(math.radians(58),0,s*.06))
        lathe('aran',[(.02,.10),(.07,.07),(.085,-.07),(.08,-.07)],(bx+s*.93,yh-.06,1.72),RATTAN); ball('arl',bx+s*.93,yh-.06,1.71,.03,BULB); pt(bx+s*.93,yh-.10,1.62,5,.05); pt(bx+s*.93,yh-.10,1.84,3,.05)
    pillow('dec',(bx,yh-.50,f+.68),.52,.28,.13,TERRA if idx==1 else SAGE,(math.radians(55),0,0))
    box('led_cab',x0+t+.05,x1-t-.05,yh+.0,yh+.015,1.432,1.448,GLOW)
    lathe('quadro',[(0,0),(.27,0),(.29,.02),(.27,.04),(.10,.02),(0,.02)],(bx,yh+.045,1.93),RATTAN).rotation_euler=(math.pi/2,0,0)
    # estar da suite: armario aberto, poltrona, mesinha
    ax=x0+t; box('arm',ax,ax+.42,Y(1.85),Y(2.75),f+.05,f+.55,WL['y'],.008); boxes('arara',[(ax+.05,ax+.08,Y(1.87),Y(1.90),f+.55,2.1),(ax+.05,ax+.08,Y(2.70),Y(2.73),f+.55,2.1),(ax+.05,ax+.08,Y(1.87),Y(2.73),2.07,2.1)],BLACK,.003)
    for i,m in enumerate((LINEN,COTTON,SAGE,LINEN)): soft('roupa',ax+.02,ax+.36,Y(2.0+i*.14),Y(2.03+i*.14),1.25,2.03,m,.012)
    ay=Y(3.32); soft('polt',ax+.06,ax+.66,ay-.31,ay+.31,f+.20,f+.42,LINEN,.06); soft('polt_e',ax+.04,ax+.18,ay-.31,ay+.31,f+.36,f+.82,LINEN,.06,(0,math.radians(-8),0)); boxes('polt_p',[(ax+a,ax+a+.04,ay+b,ay+b+.04,f,f+.22) for a in(.1,.58) for b in(-.28,.24)],WD['z'],.004)
    pillow('polt_al',(ax+.27,ay,f+.58),.38,.38,.12,TERRA,(0,math.radians(74),0))
    soft('ac',x0+t+.5,x0+t+1.35,pb+.085,pb+.29,2.40,2.66,CERAM,.05)
    lathe('pend_s',[(.02,.20),(.10,.17),(.21,.04),(.22,-.06)],(bx+.15,Y(2.7),2.28),RATTAN); tube('f',[(bx+.15,Y(2.7),2.47),(bx+.15,Y(2.7),z1-.15)],.005,BLACK); ball('pl',bx+.15,Y(2.7),2.30,.045,BULB); pt(bx+.15,Y(2.7),2.2,18,.07)
    box('tapete',bx-.55,bx+.85,Y(2.35),Y(3.70),f+.01,f+.022,RATTAN,.004)
    # cortina
    V=[];F=[]; n=60
    for i in range(n+1):
        yy=Y(3.93)-.42*i/n; xx=x1-t-.07+.03*math.sin(i*1.05)
        V+=[(xx,yy,f+.03),(xx,yy,2.48)]
    F=[(2*i,2*i+2,2*i+3,2*i+1) for i in range(n)]; mesh('cort',V,F,LINEN,True); tube('var',[(x1-t-.07,Y(1.8),2.49),(x1-t-.07,Y(5.6),2.49)],.01,BLACK)
    V=[]
    for i in range(n+1):
        yy=Y(5.55)-.28*i/n; xx=x1-t-.06+.025*math.sin(i*1.05); V+=[(xx,yy,.95),(xx,yy,2.48)]
    mesh('cort2',V,F,LINEN,True)
    # arandelas externas
    for v in(1.48,4.10):
        box('ar',x1+.03,x1+.10,Y(v)-.04,Y(v)+.04,1.72,1.98,BLACK); box('arl',x1+.095,x1+.105,Y(v)-.025,Y(v)+.025,1.75,1.95,GLOW); pt(x1+.15,Y(v),1.65,6); pt(x1+.15,Y(v),2.05,5)
suite(C1,1); suite(C2,2)
# ----- circulacao e varandas
box('passagem',2.61,XF,12.58,VAR1[2],0,.10,STONE); box('passagem2',BRISE[0],XF,VAR1[2],GATE2+.05,0,.10,STONE)
deck('varanda1',VAR1[0]+.02,VAR1[1],VAR1[2],VAR1[3],.20,w=.10); box('esp_v1',VAR1[0]+.02,VAR1[1],VAR1[2]-.0,VAR1[2]+.02,.0,.168,WD['x'])
slats('brise1','y',VAR1[2],GATE2,*BRISE,.12,2.15,WD['z'],.045,.045); boxes('brise1q',[(BRISE[0],BRISE[1],VAR1[2],GATE2,2.15,2.21)],WD['y'],.004)
slats('divisa','x',2.62,3.80,GATE2-.03,GATE2+.03,.12,2.21,WD['z'],.055,.006)
slats('portao2','x',3.84,4.83,GATE2-.02,GATE2+.02,.14,2.15,WD['z'],.055,.012); boxes('port2q',[(3.80,3.84,GATE2-.03,GATE2+.03,.1,2.21),(3.80,XF,GATE2-.03,GATE2+.03,2.17,2.21)],BLACK)
box('flor1',2.63,2.88,12.70,13.60,.1,.50,CONC,.01); bed(2.70,2.80,12.75,13.55,4,[PHI,CAL,FER],.6,.48)
def chair(x,y,rz,z=.2):
    use('base'); o=[soft('ca',-.27,.27,-.27,.25,.30,.40,LINEN,.04),soft('ce',-.27,.27,.20,.30,.38,.80,LINEN,.04,(math.radians(-14),0,0)),boxes('cp',[(a,a+.04,b,b+.04,0,c) for a in(-.31,.27) for b,c in((-.29,.56),(.26,.56))]+[(a,a+.04,-.30,.31,.55,.585) for a in(-.31,.27)]+[(-.29,.29,-.27,-.24,.24,.30),(-.29,.29,.24,.27,.24,.30)],WL['y'],.005)]
    M=Matrix.Translation((x,y,z))@Matrix.Rotation(rz,4,'Z')
    for k in o: bpy.context.view_layer.update(); k.matrix_world=M@k.matrix_world
chair(3.22,16.95,math.pi); chair(3.22,18.20,0); cyl('mv1',3.0,17.58,.2,.62,.20,WL['z']); lathe('vl',[(0,.62),(.05,.62),(.055,.74),(.05,.74)],(3.0,17.58,0),GLASS); ball('vela',3.0,17.58,.67,.025,BULB); pt(3.0,17.58,.8,1.5)
lathe('vasog',[(0,.2),(.14,.2),(.19,.42),(.15,.58)],(3.45,14.05,0),TERRA); plant(PHI,3.45,14.05,.8,.55)
for y in(14.2,15.6,17.0,18.3): box('bal2',XF-.02,XF,y,y+.16,.42,.50,GLOW); pt(XF-.08,y+.08,.40,3.5)
for y in(12.9,): box('bal3',XF-.02,XF,y,y+.16,.42,.50,GLOW); pt(XF-.08,y+.08,.40,3.5)
deck('patio2',2.61,XF,GATE2+.05,REAR,.20)
chair(3.35,21.0,math.pi*.92); chair(3.35,22.15,math.pi*.08); cyl('mv2',3.4,21.58,.2,.62,.22,WL['z']); ball('vela2',3.4,21.58,.65,.025,BULB); pt(3.4,21.58,.8,1.5)
# rede
V=[];F=[];n=24
A,B=Vector((4.72,20.0,1.75)),Vector((4.45,23.55,1.75))
for i in range(n+1):
    t=i/n; c_=A.lerp(B,t)-Vector((0,0,.95*4*t*(1-t)))
    w=.40*math.sin(math.pi*min(max((t-.08)/.84,0),1))**.6+.01
    for j in range(7):
        u=j/3-1; V.append((c_.x+u*w*.75-.0,c_.y,c_.z+.09*u*u*(w/.40)))
for i in range(n):
    for j in range(6): a=i*7+j; F.append((a,a+7,a+8,a+1))
mesh('rede',V,F,LINEN,True).modifiers.new('so','SOLIDIFY').thickness=.008
cyl('poste_rede',4.45,23.58,.1,2.1,.045,WD['z']); 
# jardim de fundo
pebbles(2.62,4.84,REAR+.02,24.83,.05,1500); palm(3.75,24.25,2.7,.85)
for (x,y,k,s) in [(2.9,24.5,BAN,.9),(3.3,24.0,PHI,1),(4.45,24.5,BAN,.95),(4.3,23.95,COR,1),(2.85,23.95,CAL,1),(3.9,23.9,FER,1),(4.7,23.9,CAL,.9),(3.3,24.6,PHI,1.1)]: plant(k,x,y,s)
for x in(3.0,4.2): pt(x,24.0,.25,8,.05); 
pt(2.3,1.0,.25,8); pt(4.6,.9,.25,5); pt(1.5,1.2,.25,6); string((2.65,18.9,2.5),(4.84,21.2,2.4),7); string((4.84,21.2,2.4),(2.65,23.5,2.5),7)
lathe('vasog2',[(0,.1),(.13,.1),(.18,.35),(.14,.50)],(4.62,6.35,0),CONC); plant(PHI,4.62,6.35,1.0,.45)
lathe('vasog3',[(0,.1),(.13,.1),(.18,.35),(.14,.50)],(4.58,12.2,0),TERRA); plant(PHI,4.58,12.2,.9,.45)
# entorno (fora do lote) - so em vistas na altura dos olhos
use('entorno')
boxes('vizinhos',[(-9,-.02,.0,.15,0,2.15),(5.02,14,.0,.15,0,2.15)],WHITE); boxes('viz_c',[(-9,-.02,-.02,.17,2.15,2.2),(5.02,14,-.02,.17,2.15,2.2)],CONC)
for (x,y,h) in [(-2.5,3,4.2),(-3.5,9,5),(7.5,5,4.6),(8.2,12,5.2),(-3,18,4.4),(7.4,20,4.8),(1,28,4.6),(4.5,29.5,5.2),(-1.8,27,4),(7,27.5,4.5),(-3,-.0+1.0,4.5),(8.6,1.5,4.8)]: palm(x,y,h,1.5,0)

# ================= CAMERAS / RENDER =================
def sun(e,az,el,c):
    l=bpy.data.lights.new('Sol','SUN'); l.energy=e; l.angle=.02; l.color=c; o=bpy.data.objects.new('Sol',l); o.rotation_euler=(math.radians(90-el),0,math.radians(az)); col('sol').objects.link(o); return o
SUN=sun(4.2,-38,52,(1,.93,.82))
w=bpy.data.worlds.new('W'); S.world=w; w.use_nodes=True; WN=w.node_tree.nodes; WL_=w.node_tree.links; WN.clear()
wo=WN.new('ShaderNodeOutputWorld'); bg=WN.new('ShaderNodeBackground'); WL_.new(bg.outputs[0],wo.inputs[0])
tc=WN.new('ShaderNodeTexCoord'); sp=WN.new('ShaderNodeSeparateXYZ'); WL_.new(tc.outputs['Generated'],sp.inputs[0]); rp=WN.new('ShaderNodeValToRGB'); WL_.new(sp.outputs[2],rp.inputs[0]); WL_.new(rp.outputs[0],bg.inputs[0])
def world(h,z,s): rp.color_ramp.elements[0].color=(*h,1); rp.color_ramp.elements[1].color=(*z,1); rp.color_ramp.elements[0].position=0; rp.color_ramp.elements[1].position=.55; bg.inputs[1].default_value=s
cam=bpy.data.cameras.new('C'); CO=bpy.data.objects.new('C',cam); S.collection.objects.link(CO); S.camera=CO; cam.clip_start=.02
def look(p,t,lens): CO.location=p; CO.rotation_euler=(Vector(t)-Vector(p)).to_track_quat('-Z','Y').to_euler(); cam.type='PERSP'; cam.lens=lens
# nome: (pos, alvo, lente, (w,h), modo, ocultar, exposicao)
# nome: (pos, alvo, lente, (w,h), modo, ocultar, exposicao, balanco de branco K)
SHOTS={
 '02a_aerea':((15.5,-8.5,24),(2.0,10.9,0),46,(1400,1700),'dia',['entorno'],0,6500),
 '02b_topo_sem_coberturas':((2.5,12.5,60),(2.5,12.5,0),0,(720,1900),'dia',['entorno','cobertura','teto','pergola'],0,6500),
 '03_entrada':((4.05,-4.3,1.6),(2.75,1.2,1.42),24,(1800,1200),'dia',[],.1,6500),
 '03b_jardim_ducha':((3.55,5.60,1.75),(2.25,.6,.95),19,(1800,1200),'dia',[],.35,6000),
 '04_piscina':((4.50,1.0,1.75),(1.75,5.6,.55),18,(1800,1200),'dia',[],.35,6000),
 '05_gourmet':((3.95,5.65,1.72),(1.95,10.3,.95),18.5,(1800,1200),'dia',[],1.0,4700),
 '06a_suite1':((2.32,14.40,1.62),(1.10,18.0,.95),17,(1800,1200),'dia',[],2.1,4800),
 '06b_suite2_estar':((2.02,22.25,1.62),(1.25,19.4,1.15),15,(1800,1200),'dia',[],2.1,4800),
 '06c_patio_suite2':((3.62,23.50,1.70),(3.35,19.4,1.0),18,(1800,1200),'dia',[],.35,5800),
 '07a_noite_piscina':((4.50,1.0,1.75),(1.75,5.6,.75),18,(1800,1200),'noite',[],.35,5300),
 '07b_noite_aerea':((13.5,-7.5,17.5),(1.7,8.9,0),39,(1400,1700),'noite',['entorno'],.6,5400),
 '07c_noite_patio':((3.62,23.50,1.70),(3.35,19.4,1.05),18,(1800,1200),'noite',[],.35,5300),
}
MOON=sun(.10,-60,50,(.55,.70,1)); COL['sol'].objects.unlink(MOON); col('lua').objects.link(MOON)
def setup(n,scale,spp):
    p,t,lens,(rw,rh),mode,hide,ex,wb=SHOTS[n]
    if lens: look(p,t,lens)
    else: CO.location=p; CO.rotation_euler=(0,0,0); cam.type='PERSP'; cam.lens=36*60/27.5; cam.sensor_fit='VERTICAL' if rh>rw else 'AUTO'; cam.sensor_height=36
    if lens: cam.sensor_fit='AUTO'
    for k,c in COL.items(): c.hide_render = k in hide
    night=mode=='noite'; COL['sol'].hide_render=night; COL['lua'].hide_render=not night
    f={'dia':.35,'noite':1.0}[mode]
    for o in COL['luzes'].objects:
        if 'e0' not in o: o['e0']=o.data.energy
        o.data.energy=o['e0']*f
    for m,v in((BULB,(4,14)),(GLOW,(1.2,5))): next(x for x in m.node_tree.nodes if x.type=='BSDF_PRINCIPLED').inputs['Emission Strength'].default_value=v[night]
    world((.012,.020,.045),(.004,.008,.024),1.6) if night else world((.72,.82,.92),(.16,.34,.72),1.0)
    if mode=='dia' and 'entorno' in hide: world((.85,.88,.92),(.45,.58,.80),.95)
    r=S.render; r.engine='CYCLES'; r.resolution_x=int(rw*scale); r.resolution_y=int(rh*scale); cy_=S.cycles; cy_.samples=spp; cy_.use_adaptive_sampling=True; cy_.adaptive_threshold=.02
    cy_.use_denoising=True; cy_.denoiser='OPENIMAGEDENOISE'; cy_.max_bounces=8; cy_.transparent_max_bounces=16; cy_.sample_clamp_indirect=4; cy_.use_light_tree=True; cy_.caustics_reflective=cy_.caustics_refractive=False
    S.view_settings.view_transform='AgX'; S.view_settings.look='AgX - Medium High Contrast'; S.view_settings.exposure=ex; S.view_settings.use_white_balance=True; S.view_settings.white_balance_temperature=wb; r.image_settings.file_format='PNG'
if __name__=='__main__':
    import addon_utils; addon_utils.enable('cycles')
    a=sys.argv[1:]; out,scale,spp=a[0],float(a[1]),int(a[2]); names=a[3:] or list(SHOTS)
    os.makedirs(out,exist_ok=True)
    for n in names:
        if n=='blend': bpy.ops.wm.save_as_mainfile(filepath=os.path.abspath(out+'/refugio.blend'),compress=True); continue
        n=next(k for k in SHOTS if k.startswith(n)); setup(n,scale,spp); S.render.filepath=os.path.abspath(f'{out}/{n}.png'); bpy.ops.render.render(write_still=True); print('OK',n,flush=True)
