"""Exporta o modelo para o ambiente 3D: geometria + luz pre-calculada (dia e noite).
uso: python web3d.py saida amostras [tamanho_do_mapa]"""
import sys, os, json, math
OUT, SPP = sys.argv[1], int(sys.argv[2]); N = int(sys.argv[3]) if len(sys.argv) > 3 else 2048
import numpy as np, bpy, addon_utils
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import connected_components
from mathutils import Matrix
addon_utils.enable('cycles'); os.makedirs(OUT, exist_ok=True)
import modelo as M
from modelo import COL, S
rng = np.random.default_rng(3)
base = lambda o: o.name.split('.')[0]
# portao da suite 2 aberto para dentro do patio
bpy.context.view_layer.update()
for o in COL['base'].objects:
    if base(o) == 'portao2':
        h = (4.80, M.GATE2, 0); o.matrix_world = Matrix.Translation(h) @ Matrix.Rotation(math.radians(-86), 4, 'Z') @ Matrix.Translation((-h[0], -h[1], 0)) @ o.matrix_world
# seixos da cobertura nao sao vistos de perto
for o in list(COL['teto'].objects):
    if base(o) == 'seixos': bpy.data.objects.remove(o)
for c in ('entorno', 'entorno_chao'):
    for o in COL[c].objects: o.hide_render = True
for m in bpy.data.materials:                      # metal nao tem parcela difusa: trata como difuso no calculo da luz
    for n in m.node_tree.nodes:
        if n.type == 'BSDF_PRINCIPLED': n.inputs['Metallic'].default_value = 0; n.inputs['Coat Weight'].default_value = 0
LAY = {'base': 'base', 'pergola': 'cobertura', 'cobertura': 'cobertura', 'teto': 'teto'}
SKIP = {'agua', 'vidro', 'lampada', 'luz_difusa', 'brasa'}
VAR = {'folha': .35, 'folha_clara': .25, 'folha_vinho': .35, 'seixo': .3, 'palha': .3, 'deck': .2, 'clara_x': .1, 'clara_y': .1, 'clara_z': .1, 'madeira_x': .16, 'madeira_y': .16, 'madeira_z': .16}
bulbs = [list(o.location) for o in COL['base'].objects if base(o) in ('bulbo', 'lamp', 'pl', 'arl', 'vela', 'vela2') and o.active_material and o.active_material.name == 'lampada']
dg = bpy.context.evaluated_depsgraph_get()
def evalmesh(o, strip=False):
    if strip: o.modifiers.clear(); bpy.context.view_layer.update()
    e = o.evaluated_get(bpy.context.evaluated_depsgraph_get()); d = e.to_mesh()
    v = np.empty(len(d.vertices)*3, 'f'); d.vertices.foreach_get('co', v); v = v.reshape(-1, 3); W = np.array(o.matrix_world); v = v @ W[:3, :3].T + W[:3, 3]
    f = [tuple(p.vertices) for p in d.polygons]; e.to_mesh_clear(); return v, f
def comp(nv, f):
    a = np.concatenate([np.array(q) for q in f]); b = np.concatenate([np.roll(np.array(q), 1) for q in f])
    return connected_components(coo_matrix((np.ones(len(a)), (a, b)), (nv, nv)))[1]
lm, vt, plain = [], [], []
for cn, lay in LAY.items():
    for o in list(COL[cn].objects):
        if o.type not in ('MESH', 'CURVE', 'FONT') or not o.active_material: continue
        mn = o.active_material.name
        v, f = evalmesh(o, bool(o.get('lm')))
        if not f: continue
        if mn in SKIP or mn.startswith('b') and mn[1:].isdigit() and False: plain.append((lay, mn, v, f)); continue
        (lm if o.get('lm') else vt).append((lay, mn, v, f)); o.hide_render = True
print('objetos', len(lm), len(vt), len(plain))
# ---------- grupo com mapa de luz: um retangulo por face ----------
P, U, C, K, rect = [], [], [], [], []
for lay, mn, v, f in lm:
    c = comp(len(v), f); r = 1+(rng.random(c.max()+1)*2-1)*VAR.get(mn, 0); off = rng.random((c.max()+1, 2))*7
    wood = mn[:4] in ('made', 'clar', 'deck')
    for q in f:
        p = v[list(q)]
        if p[:, 2].max() < .19 and np.ptp(p[:, 2]) < 1e-4 and np.cross(p[1]-p[0], p[3]-p[0])[2] < 0: continue      # face de baixo, nunca vista
        e0, e1 = p[1]-p[0], p[3]-p[0]; w, h = np.linalg.norm(e0), np.linalg.norm(e1); i = c[q[0]]
        if wood:
            uv = np.array([[0, 0], [w, 0], [w, h], [0, h]]); uv = uv if w >= h else uv[:, ::-1]; uv = uv+off[i]
        else:
            n = np.abs(np.cross(e0, e1)); a = int(n.argmax()); uv = p[:, [[1, 2], [0, 2], [0, 1]][a]]
        P.append(p); U.append(uv); C.append(r[i]); K.append((lay, mn)); rect.append((w, h))
P = np.array(P, 'f'); U = np.array(U, 'f'); rect = np.array(rect); nf = len(P)
cen = P.mean(1); outside = (cen[:, 0] < .02) | (cen[:, 0] > 4.98) | (cen[:, 1] > 24.98) | (cen[:, 2] < -.02) & (cen[:, 1] < 1) 
def pack(d):
    mn_ = rect.min(1); big = np.where(mn_ > .3, d, d*.55)*np.where(outside, .35, 1)
    px = np.maximum(2, np.ceil(rect*big[:, None])).astype(int); px = np.minimum(px, N-4); rot = px[:, 1] > px[:, 0]
    s = np.where(rot[:, None], px[:, ::-1], px); order = np.lexsort((-s[:, 0], -s[:, 1])); x = y = 1; rowh = 0; pos = np.zeros((nf, 2), int)
    for i in order:
        w, h = s[i]+2
        if x+w > N: x = 1; y += rowh; rowh = 0
        if y+h > N: return None
        pos[i] = x+1, y+1; x += w; rowh = max(rowh, h)
    return pos, s, rot
lo, hi = 10, 260
for _ in range(12):
    mid = (lo+hi)/2; q = pack(mid)
    if q: lo, best = mid, q
    else: hi = mid
print('faces', nf, 'px/m', round(lo, 1)); pos, s, rot = best
q0 = np.array([[0, 0], [1, 0], [1, 1], [0, 1]]); L = np.empty((nf, 4, 2))
for i in range(nf): t = q0[:, ::-1] if rot[i] else q0; L[i] = (pos[i]+t*s[i])/N
mats = sorted({k[1] for k in K} | {x[1] for x in vt} | {'calcada'})
def build(name, V, F, midx, smooth):
    d = bpy.data.meshes.new(name); d.from_pydata(V, [], F); [d.materials.append(bpy.data.materials[m]) for m in mats]
    d.polygons.foreach_set('material_index', midx); d.polygons.foreach_set('use_smooth', [smooth]*len(F)); o = bpy.data.objects.new(name, d); S.collection.objects.link(o); return o
OL = build('LM', P.reshape(-1, 3).tolist(), np.arange(nf*4).reshape(-1, 4).tolist(), [mats.index(k[1]) for k in K], False)
u = OL.data.uv_layers.new(name='luz'); u.data.foreach_set('uv', L.astype('f').ravel()); OL.data.uv_layers.active = u
# ---------- grupo com luz por vertice ----------
vt.sort(key=lambda t: (t[0], t[1])); VV, VF, VM, VC, VG = [], [], [], [], []; k = 0
# solo externo em malha
gx = np.r_[np.arange(-22, -2, 1.5), np.arange(-2, 8, .3), np.arange(8, 28, 1.5)]; gy = np.r_[np.arange(-22, -4, 1.5), np.arange(-4, 27, .4), np.arange(27, 48, 1.5)]
g = np.array([[x, y, -.02] for y in gy for x in gx], 'f'); w_ = len(gx)
def inlot(i, j): return gx[i] > .0 and gx[i+1] < 5.0 and gy[j] > .0 and gy[j+1] < 25.
gf = [(j*w_+i, j*w_+i+1, (j+1)*w_+i+1, (j+1)*w_+i) for j in range(len(gy)-1) for i in range(w_-1) if not inlot(i, j)]
vt.append(('entorno', 'calcada', g, gf))
for lay, mn, v, f in vt:
    c = comp(len(v), f); r = 1+(rng.random(c.max()+1)*2-1)*VAR.get(mn, 0); VV.append(v); VC.append(r[c]); n0 = len(VF)
    VF += [tuple(i+k for i in q) for q in f]; VM += [mats.index(mn)]*len(f)
    VG.append((lay, mn, n0, len(VF))); k += len(v)
VV = np.concatenate(VV); VC = np.concatenate(VC); OV = build('VT', VV.tolist(), VF, VM, True)
at = OV.data.color_attributes.new('luz', 'FLOAT_COLOR', 'POINT'); OV.data.color_attributes.active_color = at
print('vertices', nf*4, len(VV))
# ---------- calculo da luz ----------
img = bpy.data.images.new('luz', N, N, float_buffer=True, alpha=False)
for m in mats:
    nt = bpy.data.materials[m].node_tree; n = nt.nodes.new('ShaderNodeTexImage'); n.image = img
    [setattr(x, 'select', False) for x in nt.nodes]; n.select = True; nt.nodes.active = n
def bake(o, target):
    for x in S.objects: x.select_set(False)
    o.select_set(True); bpy.context.view_layer.objects.active = o
    bpy.ops.object.bake(type='DIFFUSE', pass_filter={'DIRECT', 'INDIRECT'}, target=target, margin=2, margin_type='EXTEND', use_clear=True)
def denoise(a):
    """OIDN: mostra o mapa num plano emissivo e renderiza com o redutor de ruido do Cycles"""
    im = bpy.data.images.new('dn', N, N, float_buffer=True); b = np.ones((N, N, 4), 'f'); b[..., :3] = a; im.pixels.foreach_set(b.ravel()); im.update()
    sc = bpy.data.scenes.new('dn'); d = bpy.data.meshes.new('dn'); d.from_pydata([(-.5, -.5, 0), (.5, -.5, 0), (.5, .5, 0), (-.5, .5, 0)], [], [(0, 1, 2, 3)]); d.uv_layers.new(name='u').data.foreach_set('uv', [0, 0, 1, 0, 1, 1, 0, 1])
    m = bpy.data.materials.new('dn'); m.use_nodes = True; T = m.node_tree; T.nodes.clear(); t = T.nodes.new('ShaderNodeTexImage'); t.image = im; t.interpolation = 'Closest'
    e = T.nodes.new('ShaderNodeEmission'); o = T.nodes.new('ShaderNodeOutputMaterial'); T.links.new(t.outputs[0], e.inputs[0]); T.links.new(e.outputs[0], o.inputs[0]); d.materials.append(m); sc.collection.objects.link(bpy.data.objects.new('dn', d))
    c = bpy.data.cameras.new('dn'); c.type = 'ORTHO'; c.ortho_scale = 1; k = bpy.data.objects.new('dn', c); k.location = (0, 0, 1); sc.collection.objects.link(k); sc.camera = k
    r = sc.render; r.engine = 'CYCLES'; r.resolution_x = r.resolution_y = N; r.image_settings.file_format = 'OPEN_EXR'; r.image_settings.color_depth = '32'; r.filepath = os.path.abspath(OUT+'/_out.exr')
    y = sc.cycles; y.samples = 1; y.use_denoising = True; y.denoiser = 'OPENIMAGEDENOISE'; y.denoising_input_passes = 'RGB'; y.pixel_filter_type = 'BOX'; y.filter_width = .01; y.use_adaptive_sampling = False
    bpy.ops.render.render(write_still=True, scene=sc.name)
    g = bpy.data.images.load(r.filepath); g.colorspace_settings.name = 'Non-Color'; q = np.empty(N*N*g.channels, 'f'); g.pixels.foreach_get(q); q = q.reshape(N, N, -1)[..., :3]
    print('denoise', a.mean(), q.mean()); return q
def smooth(b):
    """junta vertices coincidentes e suaviza a luz entre vizinhos (menos folhas, palha e seixos)"""
    out = b.copy(); k = 0
    for lay, mn, n0, n1 in VG:
        f = VF[n0:n1]; a = np.concatenate([np.array(q) for q in f]); c = np.concatenate([np.roll(np.array(q), 1) for q in f]); lo_, hi_ = a.min(), a.max()+1
        if mn.startswith('folha') or mn in ('palha', 'seixo'): continue
        _, g_ = np.unique(np.round(VV[lo_:hi_], 4), axis=0, return_inverse=True); g_ = g_.ravel(); m_ = g_.max()+1; x = np.stack([np.bincount(g_, b[lo_:hi_, i], m_) for i in range(3)], 1)/np.bincount(g_, minlength=m_)[:, None]
        i, j = g_[a-lo_], g_[c-lo_]; ok = i != j; i, j = np.r_[i[ok], j[ok]], np.r_[j[ok], i[ok]]; dg_ = np.maximum(np.bincount(i, minlength=m_), 1)[:, None]
        for _ in range(1 if mn == 'calcada' else 3): x = .5*x+.5*np.stack([np.bincount(i, x[j, q], m_) for q in range(3)], 1)/dg_
        out[lo_:hi_] = x[g_]
    return out
import base64
from PIL import Image
LV = {}; RNG = {'dia': 4.0, 'noite': 4.0}
for mode, shot in (('dia', '04_piscina'), ('noite', '07a_noite_piscina')):
    M.setup(shot, 1, SPP)
    for c in ('entorno',): COL[c].hide_render = True
    S.cycles.use_adaptive_sampling = False; S.cycles.samples = SPP; S.cycles.sample_clamp_indirect = 3; S.cycles.sample_clamp_direct = 0
    bake(OL, 'IMAGE_TEXTURES'); a = np.empty(N*N*4, 'f'); img.pixels.foreach_get(a); a = a.reshape(N, N, 4)[..., :3]
    print(mode, 'media', a.mean(), 'p99', np.percentile(a, 99), flush=True)
    try: a = denoise(a)
    except Exception as e: print('SEM DENOISE', e)
    e = np.sqrt(np.clip(a/RNG[mode], 0, 1)); Image.fromarray((e[::-1]*255+.5).astype('u1')).save(f'{OUT}/luz_{mode}.webp', quality=90, method=6)
    S.cycles.samples = SPP*5; bake(OV, 'VERTEX_COLORS'); b = np.empty(len(VV)*4, 'f'); OV.data.color_attributes['luz'].data.foreach_get('color', b); LV[mode] = smooth(b.reshape(-1, 4)[:, :3])
    print(mode, 'ok', flush=True)
# ---------- arquivo binario ----------
blob = bytearray(); meta = {'grupos': [], 'faixa': RNG, 'bulbos': bulbs}
def put(a):
    while len(blob) % 4: blob.append(0)
    o = len(blob); blob.extend(a.tobytes()); return [o, int(a.size)]
B0, BS = np.array([-25, -25, -4.]), 80.0
qp = lambda p: np.concatenate([np.round((p-B0)/BS*65535), np.zeros((len(p), 1))], 1).astype('u2')
q8 = lambda c, r: np.concatenate([np.sqrt(np.clip(c/r, 0, 1))*255+.5, np.zeros((len(c), 1))], 1).astype('u1')
meta['pos'] = [B0.tolist(), BS]
col = lambda c: np.clip(c*127.5, 0, 255).astype('u1')
def tri(f): return [t for q in f for t in ((q[0], q[i], q[i+1]) for i in range(1, len(q)-1))]
keys = sorted(set(K)); K_ = np.array([keys.index(k) for k in K])
for i, (lay, mn) in enumerate(keys):
    s_ = np.where(K_ == i)[0]; n = len(s_); t = (np.arange(n)[:, None]*4+np.array([[0, 1, 2, 0, 2, 3]])).astype('u4')
    meta['grupos'].append({'c': lay, 'm': mn, 't': 'mapa', 'p': put(qp(P[s_].reshape(-1, 3))), 'u': put(U[s_].reshape(-1, 2).astype('f4')), 'l': put(np.round(L[s_].reshape(-1, 2)*65535).astype('u2')), 'v': put(np.repeat(col(np.array(C)[s_]), 4)), 'i': put(t)})
merged = {}
for lay, mn, a, b in VG: merged.setdefault((lay, mn), []).append((a, b))
for (lay, mn), rs in merged.items():
    t = np.array([x for a, b in rs for x in tri(VF[a:b])]); uq, inv = np.unique(t, return_inverse=True)
    f = 1.35 if mn.startswith('folha') else 1
    meta['grupos'].append({'c': lay, 'm': mn, 't': 'vert', 'p': put(qp(VV[uq])), 'd': put(q8(LV['dia'][uq]*f, RNG['dia'])), 'n': put(q8(LV['noite'][uq]*f, RNG['noite'])), 'v': put(col(VC[uq])), 'i': put(inv.astype('u4').reshape(-1))})
for mn in sorted({x[1] for x in plain}):
    for lay in sorted({x[0] for x in plain if x[1] == mn}):
        v, f, k = [], [], 0
        for l_, m_, a, b in plain:
            if m_ == mn and l_ == lay: v.append(a); f += [tuple(i+k for i in q) for q in b]; k += len(a)
        meta['grupos'].append({'c': lay, 'm': mn, 't': 'luz' if mn in ('lampada', 'luz_difusa', 'brasa') else mn, 'p': put(qp(np.concatenate(v))), 'i': put(np.array(tri(f), 'u4').reshape(-1))})
# palmeiras de cenario: uma copa e um tronco repetidos
cr = M.CROWN[0]; v = np.empty(len(cr.vertices)*3, 'f'); cr.vertices.foreach_get('co', v); f = [tuple(p.vertices) for p in cr.polygons]
meta['copa'] = {'p': put(v.reshape(-1).astype('f4')), 'i': put(np.array(tri(f), 'u4').reshape(-1))}
tint = {}
for m in mats:
    b = next(n for n in bpy.data.materials[m].node_tree.nodes if n.type == 'BSDF_PRINCIPLED'); tint[m] = [round(x, 4) for x in b.inputs['Base Color'].default_value[:3]]
meta['cor'] = tint; b64 = base64.b64encode(blob).decode(); meta['bytes'] = len(b64)+2; json.dump(meta, open(OUT+'/cena.json', 'w'), separators=(',', ':')); json.dump(b64, open(OUT+'/geometria.json', 'w'))  # texto: links publicos nao servem .bin
[os.remove(OUT+x) for x in ('/_in.exr', '/_out.exr') if os.path.exists(OUT+x)]
print('bin MB', len(blob)/1e6)
