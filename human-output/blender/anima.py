"""Anima as 8 cenas (24 qps) e renderiza a sequência de quadros.
Uso: python anima.py -- <cena> <pasta_saida> [inicio fim] [--res 540x960] [--amostras 16]
Monta a cena com cenas.py (sem renderizar) e acrescenta o movimento: câmera, garçons andando
com ciclo de passos, clientes vivos (cabeça, aceno), o caminho de luz se desenhando, mesas que
acendem, o prato que nasce / salta do celular, o feixe do AR."""
import sys, os, math, bpy
from mathutils import Vector
AQUI = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, AQUI)

args = sys.argv[sys.argv.index('--') + 1:]
CENA, PASTA = args[0], args[1]
nums = [a for a in args[2:] if a.lstrip('-').isdigit()]
INI, FIM = (int(nums[0]), int(nums[1])) if len(nums) >= 2 else (1, None)
RES = args[args.index('--res') + 1] if '--res' in args else '540x960'
AMOSTRAS = int(args[args.index('--amostras') + 1]) if '--amostras' in args else 16
LARG, ALT = map(int, RES.split('x'))
FPS = 24
DUR = {'c1': 7, 'c2': 7, 'c3': 7, 'c4': 7, 'm1': 7, 'm2': 7, 'm3': 7, 'm4': 7}[CENA]
NF = DUR * FPS
os.makedirs(PASTA, exist_ok=True)

# monta a cena com o cenas.py, sem o render final
sys.argv = ['cenas.py', '--', CENA, os.path.join(AQUI, 'storyboard', 'x.png'), str(LARG), str(ALT), str(AMOSTRAS)]
src = open(os.path.join(AQUI, 'cenas.py')).read()
src = src.replace("bpy.ops.render.render(write_still=True)", "")
g = {'__file__': os.path.join(AQUI, 'cenas.py'), '__name__': 'cenas'}
exec(compile(src, 'cenas.py', 'exec'), g)
R = g['R']; mt = g['mt']
s = bpy.context.scene
s.frame_start, s.frame_end = 1, NF
s.render.fps = FPS
s.render.use_persistent_data = True
s.cycles.samples = AMOSTRAS; s.cycles.max_bounces = 4
s.cycles.use_adaptive_sampling = True; s.cycles.adaptive_threshold = 0.03
s.render.resolution_x, s.render.resolution_y = LARG, ALT
s.render.filepath = os.path.join(PASTA, '####')
s.render.image_settings.file_format = 'PNG'
s.render.use_overwrite = False; s.render.use_placeholder = True   # retoma de onde parou

def ob(n): return bpy.data.objects.get(n)
def t2f(t): return 1 + round(t * FPS)
def ease(x): x = max(0.0, min(1.0, x)); return 1 - (1 - x) ** 3          # sai rápido, assenta
def suave(x): x = max(0.0, min(1.0, x)); return x * x * (3 - 2 * x)

def key(o, path, f, v):
    setattr(o, path, v) if not isinstance(v, (tuple, list)) else setattr(o, path, v)
    o.keyframe_insert(path, frame=f)

def por_quadro(fn, passo=1):
    """chama fn(t) e grava os keyframes que ela devolver em cada quadro"""
    for f in range(1, NF + 1, passo):
        t = (f - 1) / FPS
        for o, path, v in fn(t):
            setattr(o, path, v); o.keyframe_insert(path, frame=f)

# ── câmera: alvo + track-to, para mover os dois ──
cam = s.camera
frente = cam.rotation_euler.to_quaternion() @ Vector((0, 0, -1))
def preparar_camera(dist):
    alvo = bpy.data.objects.new('alvo_cam', None); s.collection.objects.link(alvo)
    alvo.location = cam.location + frente * dist
    c = cam.constraints.new('TRACK_TO'); c.target = alvo; c.track_axis = 'TRACK_NEGATIVE_Z'; c.up_axis = 'UP_Y'
    return alvo

def mover_camera(alvo, de_cam, ate_cam, de_alvo=None, ate_alvo=None, curva=suave):
    def fn(t):
        k = curva(t / DUR)
        r = [(cam, 'location', Vector(de_cam).lerp(Vector(ate_cam), k))]
        if de_alvo: r.append((alvo, 'location', Vector(de_alvo).lerp(Vector(ate_alvo), k)))
        return r
    por_quadro(fn, 4)

# ── personagens ──
def andar(nome, pontos, t0, t1, correndo=False, parar_virado=None):
    """leva o boneco pelos pontos (x, y) com velocidade constante, com ciclo de passos"""
    raiz = ob(nome)
    pts = [Vector((x, y, 0)) for x, y in pontos]
    segs = [(a, b, (b - a).length) for a, b in zip(pts, pts[1:])]
    total = sum(l for _, _, l in segs)
    freq = 3.2 if correndo else 1.9           # passos por segundo (ciclo de 2 passos)
    amp_p = 0.7 if correndo else 0.42
    def pos(d):
        for a, b, l in segs:
            if d <= l: return a.lerp(b, d / l if l else 0), (b - a)
            d -= l
        a, b, _ = segs[-1]; return b, (b - a)
    quad = [ob(f'{nome}_quadril{s_}') for s_ in (-1, 1)]
    omb = [ob(f'{nome}_ombro{s_}') for s_ in (-1, 1)]
    ang_prev = [None]
    def fn(t):
        out = []
        k = (t - t0) / (t1 - t0)
        movendo = 0 < k < 1
        kk = max(0.0, min(1.0, k))
        p, d = pos(total * kk)
        ang = math.atan2(d.x, -d.y)
        if not movendo and kk >= 1 and parar_virado is not None: ang = parar_virado
        fase = (t - t0) * freq * math.pi * 2
        bob = abs(math.sin(fase)) * (0.06 if correndo else 0.03) if movendo else 0.0
        out.append((raiz, 'location', Vector((p.x, p.y, bob))))
        out.append((raiz, 'rotation_euler', (0, 0, ang)))
        if t > t1 + 0.1: return out[:2]       # chegou: braços livres para outras ações
        for i, q in enumerate(quad):
            if q: out.append((q, 'rotation_euler', ((amp_p * math.sin(fase) * (1 if i else -1)) if movendo else 0, 0, 0)))
        for i, o in enumerate(omb):
            if o and not (nome.startswith('garcom') and i == 1 and ob(f'{nome}_bandeja')):
                out.append((o, 'rotation_euler', ((amp_p * 0.8 * math.sin(fase) * (-1 if i else 1)) if movendo else 0, (0.12 if i else -0.12), 0)))
        return out
    por_quadro(fn, 1)

def clientes_vivos():
    """cada cliente sentado mexe a cabeça devagar, cada um no seu tempo; quem acena, acena"""
    cabecas = [o for o in bpy.data.objects if o.name.startswith('cli') and o.name.endswith('_cabeca')]
    def fn(t):
        out = []
        for i, c in enumerate(cabecas):
            ph = i * 1.7
            base = c.get('_base')
            if base is None: c['_base'] = tuple(c.rotation_euler); base = c['_base']
            out.append((c, 'rotation_euler', (base[0] + 0.08 * math.sin(t * 1.3 + ph), base[1] + 0.06 * math.sin(t * 0.9 + ph * 0.7), base[2] + 0.15 * math.sin(t * 0.6 + ph))))
        for o in bpy.data.objects:
            if o.name.startswith('cli') and o.name.endswith('_ombro1') and abs(o.rotation_euler.y) > 2:
                if o.get('_aceno') is None: o['_aceno'] = o.rotation_euler.y
                out.append((o, 'rotation_euler', (o.rotation_euler.x, o['_aceno'] + 0.35 * math.sin(t * 7 + len(o.name)), 0)))
        return out
    por_quadro(fn, 3)

def conversa(nome, t0):
    """o garçom conversando: cabeça que acompanha, mão que gesticula"""
    cab = ob(f'{nome}_cabeca'); om = ob(f'{nome}_ombro-1'); om2 = ob(f'{nome}_ombro1')
    def fn(t):
        if t < t0: return []
        k = suave((t - t0) / 0.6)
        out = [(cab, 'rotation_euler', (0.12 * k + 0.05 * math.sin(t * 2.2) * k, 0.1 * math.sin(t * 1.1) * k, 0.18 * math.sin(t * 0.8) * k))]
        out.append((om, 'rotation_euler', (-(0.2 + 0.7 * k + 0.25 * math.sin(t * 3.1) * k), -0.12 - 0.35 * k, 0)))
        if om2: out.append((om2, 'rotation_euler', (-(0.15 * k + 0.1 * math.sin(t * 2.3 + 1) * k), 0.12, 0)))
        return out
    por_quadro(fn, 2)

# ── luz ──
def desenhar_fio(nome, t0, t1, curva=suave):
    o = ob(nome)
    if not o: return
    o.data.bevel_factor_mapping_end = 'SPLINE'
    def fn(t): return [(o.data, 'bevel_factor_end', max(0.001, curva((t - t0) / (t1 - t0))))]
    por_quadro(fn, 2)

def acender(idm, t0, de=14 * 2.6, ate=60 * 2.6, dur=0.6):
    l = ob(f'lum{idm}_luz')
    if not l: return
    def fn(t): return [(l.data, 'energy', de + (ate - de) * ease((t - t0) / dur))]
    por_quadro(fn, 3)

def lampadas_apagadas(ids, forca=14 * 2.6):
    for idm in ids:
        l = ob(f'lum{idm}_luz')
        if l: l.data.energy = forca

def nascer(nome, t0, dur, escala_final, de=0.02, overshoot=0.12):
    o = ob(nome)
    def fn(t):
        k = max(0.0, min(1.0, (t - t0) / dur))
        e = 1 - math.exp(-6 * k) * math.cos(2 * math.pi * 1.2 * k) if k > 0 else 0
        sc = de + (escala_final - de) * (e if k < 1 else 1)
        return [(o, 'scale', (sc, sc, sc)), (o, 'rotation_euler', (o.rotation_euler.x, o.rotation_euler.y, 0.6 * (1 - ease(k)) + 0.08 * t))]
    por_quadro(fn, 1)

def emissao(mat_nome, t0, dur, ate):
    m = bpy.data.materials.get(mat_nome)
    if not m: return
    n = [x for x in m.node_tree.nodes if x.type == 'EMISSION' or x.type == 'BSDF_PRINCIPLED'][0]
    inp = n.inputs['Strength'] if n.type == 'EMISSION' else n.inputs['Emission Strength']
    def fn(t): return [(inp, 'default_value', ate * ease((t - t0) / dur))]
    por_quadro(fn, 2)

def iso_orbita(az0, az1, elev, escala, alvo, dist=40):
    cam.constraints.clear()
    def fn(t):
        a = math.radians(az0 + (az1 - az0) * suave(t / DUR)); e = math.radians(elev)
        loc = Vector((alvo[0] + dist * math.cos(e) * math.sin(a), alvo[1] - dist * math.cos(e) * math.cos(a), alvo[2] + dist * math.sin(e)))
        rot = (Vector(alvo) - loc).to_track_quat('-Z', 'Y').to_euler()
        return [(cam, 'location', loc), (cam, 'rotation_euler', rot)]
    por_quadro(fn, 2)

# ───────────────────────── as cenas ─────────────────────────
if CENA == 'c1':
    a = preparar_camera(10)
    mover_camera(a, (0.5, -8.1, 6.8), (0.0, -7.3, 6.1), (0.2, 0.9, 0.0), (0.0, 0.8, 0.0))
    desenhar_fio('fio_no', 0.3, 5.0)
    andar('garcom0', [(1.3, 3.0), (1.3, 0.9), (-1.3, 0.9), (-1.3, -1.7), (1.3, -1.7), (1.3, -4.0)], 0.0, 7.0, correndo=True)
    andar('garcom1', [(-1.3, -4.0), (-1.3, -1.7), (1.3, -1.7), (1.3, 0.9), (-1.3, 0.9), (-1.3, 3.0)], 0.0, 7.0, correndo=True)
    clientes_vivos()
elif CENA == 'c2':
    a = preparar_camera(1.6)
    c0 = Vector(cam.location)
    mover_camera(a, c0 + Vector((0.06, 0.04, 0.1)), c0, curva=ease)
    fone = ob('fone'); f0 = Vector(fone.location) + cam.rotation_euler.to_quaternion() @ Vector((0.07, -0.06, 0))   # mais para o canto: o prato aparece
    fone.parent = cam; fone.matrix_parent_inverse = cam.matrix_basis.inverted()   # o celular vai junto com a mão/câmera
    por_quadro(lambda t: [(fone, 'location', f0 + Vector((0, 0, -0.45 * (1 - ease(t / 0.9)))))], 1)
    nascer('heroi', 1.5, 1.2, 2.2)
    emissao('feixe_ar', 1.0, 0.6, 1.2)
    luz = ob('ar'); por_quadro(lambda t: [(luz.data, 'energy', 30 * ease((t - 1.4) / 0.8))], 2)
    clientes_vivos()
elif CENA == 'c3':
    a = preparar_camera(4.3)
    c0 = Vector(cam.location)
    mover_camera(a, c0 + Vector((0.5, -0.5, 0.25)), c0, curva=ease)
    lampadas_apagadas(['1-1'])
    andar('garcom0', [(0.0, 3.4), (0.4, 2.6), (1.1, 1.2), (1.2, 0.0), (0.85, -1.05)], 0.0, 3.0, parar_virado=math.radians(-60))
    desenhar_fio('fio_curto', 0.0, 2.8, curva=lambda x: max(0.0, min(1.0, x)))
    acender('1-1', 3.0, ate=60 * 2.6)
    l2 = ob('mesa_acesa'); por_quadro(lambda t: [(l2.data, 'energy', 120 * ease((t - 3.0) / 0.8))], 2)
    conversa('garcom0', 3.1)
    clientes_vivos()
elif CENA == 'c4':
    a = preparar_camera(10)
    mover_camera(a, (-0.8, -8.6, 7.6), (0.5, -7.6, 6.8), (-0.3, 1.0, 0.0), (0.2, 0.9, 0.0))
    desenhar_fio('fio_serpentina', 0.2, 4.2)
    ordem = ['1-0', '0-0', '0-1', '1-1', '2-1', '2-0', '2-2', '1-2', '0-2']
    lampadas_apagadas(ordem)
    for i, idm in enumerate(ordem): acender(idm, 0.5 + i * 0.42)
    clientes_vivos()
elif CENA == 'm1':
    iso_orbita(-44, -32, 34, 17.5, (0.4, 0.6, 0.2))
    for n in ('pressa0', 'pressa1', 'pressa2'):
        if ob(n): ob(n).hide_render = True
    andar('garcom0', [(1.3, 3.0), (1.3, -1.7), (-1.3, -1.7), (-1.3, 0.9), (1.3, 0.9), (1.3, 3.0)], 0.0, 7.0, correndo=True)
    andar('garcom1', [(-1.3, -1.6), (-1.3, 3.0), (1.3, 3.0), (1.3, -4.1), (-1.3, -4.1)], 0.0, 7.0, correndo=True)
    andar('garcom2', [(-1.3, -4.0), (1.3, -4.0), (1.3, -1.7), (-1.3, -1.7), (-1.3, 0.9), (1.3, 0.9)], 0.0, 7.0, correndo=True)
    clientes_vivos()
elif CENA == 'm2':
    a = preparar_camera(1.75)
    c0 = Vector(cam.location)
    mover_camera(a, c0 + Vector((0.25, -0.3, 0.05)), c0 - Vector((0.05, -0.05, 0.03)))
    p = ob('heroi'); fone = ob('fone')
    ini = Vector(fone.location) + Vector((0, 0, 0.02)); fim = Vector(p.location)
    def salto(t):
        k = max(0.0, min(1.0, (t - 1.0) / 1.1))
        e = ease(k)
        pos = ini.lerp(fim, e) + Vector((0, 0, 0.25 * math.sin(math.pi * e)))
        pos.z += 0.015 * math.sin(t * 2.4) * suave((t - 2.1) / 0.5)          # flutua
        sc = 0.15 + (2.2 - 0.15) * (1 - math.exp(-6 * k) * math.cos(2 * math.pi * 1.1 * k)) if k > 0 else 0.02
        return [(p, 'location', pos), (p, 'scale', (sc,) * 3), (p, 'rotation_euler', (math.radians(14) * e, math.radians(-8) * e, math.pi * (1 - e) + 0.1 * t))]
    por_quadro(salto, 1)
    emissao('feixe_ar', 0.6, 0.6, 0.9)
    for n, e_ in (('feixe', 18), ('ar', 25)):
        l = ob(n); por_quadro(lambda t, l=l, e_=e_: [(l.data, 'energy', e_ * ease((t - 0.6) / 0.8))], 2)
    clientes_vivos()
elif CENA == 'm3':
    iso_orbita(-40, -30, 30, 6.4, (0.5, -0.2, 0.7))
    lampadas_apagadas(['1-1'])
    andar('garcom0', [(1.3, 1.6), (1.3, 0.2), (0.85, -1.05)], 0.0, 2.6, parar_virado=math.radians(-60))
    acender('1-1', 2.6)
    l2 = ob('mesa_acesa'); por_quadro(lambda t: [(l2.data, 'energy', 120 * ease((t - 2.6) / 0.8))], 2)
    conversa('garcom0', 2.7)
    clientes_vivos()
elif CENA == 'm4':
    iso_orbita(-75, -45, 36, 17.5, (0.5, 0.6, 0.2))
    ordem = ['0-2', '1-2', '2-2', '0-1', '1-1', '2-1', '0-0', '1-0', '2-0']
    lampadas_apagadas(ordem)
    for i, idm in enumerate(ordem): acender(idm, 0.3 + i * 0.38)
    clientes_vivos()

s.frame_start = INI; s.frame_end = FIM or NF
if '--quadros' in args:   # prévia: só alguns quadros
    for f in map(int, args[args.index('--quadros') + 1].split(',')):
        s.frame_set(f); s.render.filepath = os.path.join(PASTA, f'{f:04d}'); bpy.ops.render.render(write_still=True)
    sys.exit(0)
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(PASTA, f'{CENA}.blend'))
bpy.ops.render.render(animation=True)
