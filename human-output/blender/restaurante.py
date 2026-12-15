"""Restaurante 3D (estilo bonecos de massinha / brinquedo) para o reel do cardápio 3D.
Monta a cena no Blender (módulo bpy): salão, mesas, cadeiras, luminárias, passe da cozinha,
personagens (garçom e clientes), prato de massa, celular, QR e o fio de luz âmbar.
Uso: importado por cenas.py."""
import bpy, bmesh, math, random
from mathutils import Vector, Euler

AMBAR = (1.0, 0.56, 0.16, 1)

# ───────────────────────── materiais ─────────────────────────
_mats = {}
def mat(nome, cor, rough=0.5, emis=None, forca=0.0, metal=0.0, sss=0.0, coat=0.0):
    if nome in _mats: return _mats[nome]
    m = bpy.data.materials.new(nome); m.use_nodes = True
    b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = cor
    b.inputs['Roughness'].default_value = rough
    b.inputs['Metallic'].default_value = metal
    if coat: b.inputs['Coat Weight'].default_value = coat
    if sss:
        b.inputs['Subsurface Weight'].default_value = sss
        b.inputs['Subsurface Radius'].default_value = (0.3, 0.12, 0.08)
    if emis:
        b.inputs['Emission Color'].default_value = emis
        b.inputs['Emission Strength'].default_value = forca
    _mats[nome] = m
    return m

def mat_madeira(nome, c1, c2, escala=6.0, rough=0.45):
    if nome in _mats: return _mats[nome]
    m = bpy.data.materials.new(nome); m.use_nodes = True
    nt = m.node_tree; b = nt.nodes['Principled BSDF']
    tc = nt.nodes.new('ShaderNodeTexCoord')
    w = nt.nodes.new('ShaderNodeTexWave'); w.inputs['Scale'].default_value = escala
    w.inputs['Distortion'].default_value = 6; w.inputs['Detail'].default_value = 3
    w.wave_type = 'BANDS'; w.bands_direction = 'X'
    r = nt.nodes.new('ShaderNodeValToRGB')
    r.color_ramp.elements[0].color = c1; r.color_ramp.elements[1].color = c2
    nt.links.new(tc.outputs['Object'], w.inputs['Vector'])
    nt.links.new(w.outputs['Fac'], r.inputs['Fac'])
    nt.links.new(r.outputs['Color'], b.inputs['Base Color'])
    b.inputs['Roughness'].default_value = rough
    _mats[nome] = m
    return m

def mat_tabuas(nome='piso'):
    """piso de tábuas: faixas de madeira com juntas escuras"""
    if nome in _mats: return _mats[nome]
    m = bpy.data.materials.new(nome); m.use_nodes = True
    nt = m.node_tree; b = nt.nodes['Principled BSDF']
    tc = nt.nodes.new('ShaderNodeTexCoord')
    bk = nt.nodes.new('ShaderNodeTexBrick')
    bk.inputs['Scale'].default_value = 1.0
    bk.inputs['Brick Width'].default_value = 1.6
    bk.inputs['Row Height'].default_value = 0.22
    bk.inputs['Mortar Size'].default_value = 0.006
    bk.inputs['Color1'].default_value = (0.32, 0.17, 0.08, 1)
    bk.inputs['Color2'].default_value = (0.22, 0.11, 0.05, 1)
    bk.inputs['Mortar'].default_value = (0.05, 0.025, 0.015, 1)
    nt.links.new(tc.outputs['Object'], bk.inputs['Vector'])
    nt.links.new(bk.outputs['Color'], b.inputs['Base Color'])
    b.inputs['Roughness'].default_value = 0.75
    b.inputs['Coat Weight'].default_value = 0.0
    _mats[nome] = m
    return m

def M():
    return dict(
        pele=[mat('pele1', (0.85, 0.55, 0.38, 1), 0.55, sss=0.15), mat('pele2', (0.55, 0.33, 0.2, 1), 0.55, sss=0.15),
              mat('pele3', (0.95, 0.72, 0.55, 1), 0.55, sss=0.15), mat('pele4', (0.36, 0.2, 0.12, 1), 0.55, sss=0.15)],
        roupa=[mat('r1', (0.12, 0.3, 0.55, 1), 0.7), mat('r2', (0.7, 0.18, 0.2, 1), 0.7), mat('r3', (0.2, 0.5, 0.35, 1), 0.7),
               mat('r4', (0.85, 0.62, 0.2, 1), 0.7), mat('r5', (0.45, 0.3, 0.6, 1), 0.7), mat('r6', (0.9, 0.45, 0.55, 1), 0.7)],
        cabelo=[mat('c1', (0.05, 0.03, 0.02, 1), 0.6), mat('c2', (0.3, 0.15, 0.06, 1), 0.6), mat('c3', (0.75, 0.5, 0.22, 1), 0.6),
                mat('c4', (0.12, 0.06, 0.03, 1), 0.6)],
        olho=mat('olho', (0.02, 0.02, 0.02, 1), 0.15, coat=1),
        bochecha=mat('bochecha', (0.95, 0.42, 0.42, 1), 0.6),
        branco=mat('camisa', (0.92, 0.9, 0.86, 1), 0.6),
        colete=mat('colete', (0.06, 0.05, 0.05, 1), 0.5),
        sapato=mat('sapato', (0.04, 0.03, 0.03, 1), 0.3),
        calca=mat('calca', (0.1, 0.09, 0.1, 1), 0.6),
        gravata=mat('gravata', AMBAR, 0.4),
        toalha=mat('toalha', (0.88, 0.84, 0.76, 1), 0.85),
        madeira=mat_madeira('madeira', (0.35, 0.18, 0.08, 1), (0.2, 0.09, 0.04, 1)),
        madeira_clara=mat_madeira('madeira_clara', (0.55, 0.32, 0.15, 1), (0.36, 0.2, 0.09, 1)),
        parede=mat('parede', (0.16, 0.09, 0.06, 1), 0.9),
        tijolo=mat('tijolo', (0.35, 0.13, 0.07, 1), 0.9),
        prato=mat('porcelana', (0.95, 0.94, 0.91, 1), 0.12, coat=0.6),
        massa=mat('massa', (0.95, 0.72, 0.32, 1), 0.35, sss=0.2),
        molho=mat('molho', (0.55, 0.06, 0.02, 1), 0.2, coat=0.8),
        manjericao=mat('manjericao', (0.12, 0.42, 0.08, 1), 0.4),
        queijo=mat('queijo', (1, 0.96, 0.85, 1), 0.6),
        metal=mat('metal', (0.8, 0.8, 0.8, 1), 0.2, metal=1),
        lampada=mat('lampada', (1, 0.8, 0.5, 1), 0.3, emis=(1, 0.66, 0.3, 1), forca=40),
        cupula=mat('cupula', (0.04, 0.03, 0.03, 1), 0.35, metal=0.6),
        cozinha=mat('cozinha', (1, 0.6, 0.25, 1), 0.5, emis=(1, 0.55, 0.2, 1), forca=6),
        tela_preta=mat('celular', (0.01, 0.01, 0.012, 1), 0.15, coat=1),
        fio=mat('fio', AMBAR, 0.3, emis=(1, 0.5, 0.12, 1), forca=14),
        fio_fraco=mat('fio_fraco', AMBAR, 0.3, emis=(1, 0.5, 0.12, 1), forca=4),
        qr_branco=mat('qr_branco', (0.95, 0.94, 0.9, 1), 0.6),
        qr_preto=mat('qr_preto', (0.02, 0.02, 0.02, 1), 0.6),
        vidro=mat('vidro_garrafa', (0.1, 0.25, 0.12, 1), 0.1, coat=1),
    )

# ───────────────────────── utilitários ─────────────────────────
def col(nome):
    c = bpy.data.collections.get(nome)
    if not c:
        c = bpy.data.collections.new(nome); bpy.context.scene.collection.children.link(c)
    return c

def ligar(o, c):
    for cc in o.users_collection: cc.objects.unlink(o)
    c.objects.link(o)

def suave(o, nivel=2):
    if o.type == 'MESH' and not o.data.get('_suave'):
        for p in o.data.polygons: p.use_smooth = True
        o.data['_suave'] = 1
    if nivel:
        md = o.modifiers.new('sub', 'SUBSURF'); md.levels = nivel; md.render_levels = nivel

_malhas = {}
def _obj(nome, me, loc, material, pai, compartilhada=False):
    o = bpy.data.objects.new(nome, me); bpy.context.scene.collection.objects.link(o)
    o.location = loc
    if compartilhada:
        if not me.materials: me.materials.append(None)
        o.material_slots[0].link = 'OBJECT'; o.material_slots[0].material = material
    else:
        me.materials.append(material)
    if pai: o.parent = pai
    return o

def _esfera_malha(seg):
    k = ('esfera', seg)
    if k not in _malhas:
        me = bpy.data.meshes.new(f'esfera{seg}'); bm = bmesh.new()
        bmesh.ops.create_uvsphere(bm, u_segments=seg, v_segments=seg // 2, radius=1.0)
        bm.to_mesh(me); bm.free()
        for p in me.polygons: p.use_smooth = True
        me['_suave'] = 1
        _malhas[k] = me
    return _malhas[k]

def esfera(nome, loc, esc, material, pai=None, seg=24, sub=1):
    o = _obj(nome, _esfera_malha(seg if sub < 2 else 16), loc, material, pai, True)
    o.scale = esc
    if sub:
        md = o.modifiers.new('sub', 'SUBSURF'); md.levels = sub; md.render_levels = sub
    return o

def caixa(nome, loc, dim, material, pai=None, bisel=0.02, rot=(0, 0, 0)):
    me = bpy.data.meshes.new(nome); bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=1.0)
    for v in bm.verts: v.co.x *= dim[0]; v.co.y *= dim[1]; v.co.z *= dim[2]
    bm.to_mesh(me); bm.free()
    o = _obj(nome, me, loc, material, pai); o.rotation_euler = rot
    if bisel:
        md = o.modifiers.new('bev', 'BEVEL'); md.width = bisel; md.segments = 3
        for p in me.polygons: p.use_smooth = True
        md.harden_normals = False
    return o

def cilindro(nome, loc, r, h, material, pai=None, v=48, bisel=0.01, rot=(0, 0, 0)):
    me = bpy.data.meshes.new(nome); bm = bmesh.new()
    bmesh.ops.create_cone(bm, cap_ends=True, cap_tris=False, segments=v, radius1=r, radius2=r, depth=h)
    bm.to_mesh(me); bm.free()
    o = _obj(nome, me, loc, material, pai); o.rotation_euler = rot
    if bisel:
        md = o.modifiers.new('bev', 'BEVEL'); md.width = bisel; md.segments = 3; md.limit_method = 'ANGLE'
        for p in me.polygons: p.use_smooth = True
    return o

def vazio(nome, loc=(0, 0, 0), rotz=0.0, pai=None):
    e = bpy.data.objects.new(nome, None); bpy.context.scene.collection.objects.link(e)
    e.location = loc; e.rotation_euler = (0, 0, rotz)
    if pai: e.parent = pai
    return e

def _boca_malha():
    if 'boca' not in _malhas:
        me = bpy.data.meshes.new('boca'); bm = bmesh.new()
        R_, r_, nu, nv = 0.05, 0.011, 32, 10
        grade = []
        for a in range(nu + 1):
            ang = math.pi + math.pi * a / nu  # metade de baixo
            linha = []
            for b in range(nv):
                t = math.tau * b / nv
                x = (R_ + r_ * math.cos(t)) * math.cos(ang); z = (R_ + r_ * math.cos(t)) * math.sin(ang); y = r_ * math.sin(t)
                linha.append(bm.verts.new((x, y, z)))
            grade.append(linha)
        for a in range(nu):
            for b in range(nv):
                bm.faces.new((grade[a][b], grade[a + 1][b], grade[a + 1][(b + 1) % nv], grade[a][(b + 1) % nv]))
        bm.to_mesh(me); bm.free()
        for p in me.polygons: p.use_smooth = True
        _malhas['boca'] = me
    return _malhas['boca']

def torneado(nome, perfil, material, loc, pai=None, passos=64):
    """sólido de revolução a partir de um perfil [(r, z), ...] (prato, cúpula)"""
    bm = bmesh.new()
    vs = [bm.verts.new((r, 0, z)) for r, z in perfil]
    for a, b in zip(vs, vs[1:]): bm.edges.new((a, b))
    bmesh.ops.spin(bm, geom=bm.verts[:] + bm.edges[:], cent=(0, 0, 0), axis=(0, 0, 1), angle=math.tau, steps=passos)
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-5)
    me = bpy.data.meshes.new(nome); bm.to_mesh(me); bm.free()
    o = bpy.data.objects.new(nome, me); bpy.context.scene.collection.objects.link(o)
    o.location = loc; me.materials.append(material); suave(o, 1)
    if pai: o.parent = pai
    return o

# ───────────────────────── personagens ─────────────────────────
def pessoa(nome, loc, rotz, mt, papel='cliente', sentado=True, i=0, pose='neutro'):
    """boneco estilizado (tipo massinha): cabeça grande, olhos, bochechas, cabelo, tronco,
    braços e pernas. papel 'garcom' = camisa branca, colete preto, gravata âmbar, bandeja.
    pose: 'neutro' | 'correndo' | 'conversa' | 'celular' | 'aceno'"""
    rnd = random.Random(i * 31 + 7)
    raiz = vazio(nome, loc, rotz)
    pele = mt['pele'][i % 4]
    garcom = papel == 'garcom'
    roupa = mt['branco'] if garcom else mt['roupa'][i % 6]
    z0 = 0.46 if sentado else 0.0          # altura do quadril
    hq = z0 + (0.0 if sentado else 0.78)    # base do tronco
    # pernas
    if sentado:
        for s in (-1, 1):
            esfera(f'{nome}_coxa{s}', (s * 0.11, -0.2, hq + 0.04), (0.09, 0.2, 0.085), mt['calca'], raiz)
            esfera(f'{nome}_canela{s}', (s * 0.11, -0.38, 0.24), (0.075, 0.075, 0.22), mt['calca'], raiz)
            esfera(f'{nome}_pe{s}', (s * 0.11, -0.44, 0.04), (0.08, 0.13, 0.05), mt['sapato'], raiz)
    else:
        passo = 0.0
        for s in (-1, 1):
            ang = 0.0
            if pose == 'correndo': ang = 0.55 * s
            perna = vazio(f'{nome}_quadril{s}', (s * 0.11, 0, hq), 0, raiz)
            perna.rotation_euler = (ang, 0, 0)
            esfera(f'{nome}_perna{s}', (0, 0, -0.38), (0.085, 0.085, 0.4), mt['calca'], perna)
            esfera(f'{nome}_pe{s}', (0, -0.06, -0.76), (0.085, 0.14, 0.055), mt['sapato'], perna)
    # tronco
    tronco = esfera(f'{nome}_tronco', (0, 0, hq + 0.32), (0.25, 0.19, 0.36), roupa, raiz, sub=2)
    if garcom:
        esfera(f'{nome}_colete', (0, 0.006, hq + 0.27), (0.258, 0.198, 0.3), mt['colete'], raiz, sub=2)
        esfera(f'{nome}_avental', (0, -0.05, hq + 0.02), (0.24, 0.16, 0.26), mt['branco'], raiz, sub=2)
        esfera(f'{nome}_gravata', (0, -0.19, hq + 0.6), (0.09, 0.03, 0.04), mt['gravata'], raiz)
    # cabeça
    zc = hq + 0.86
    esfera(f'{nome}_pescoco', (0, 0, hq + 0.66), (0.08, 0.08, 0.08), pele, raiz)
    cab = vazio(f'{nome}_cabeca', (0, 0, zc), 0, raiz)
    if pose == 'conversa': cab.rotation_euler = (0.12, 0.1, 0)
    if pose == 'celular': cab.rotation_euler = (0.35, 0, 0)
    esfera(f'{nome}_cranio', (0, 0, 0), (0.22, 0.21, 0.23), pele, cab, sub=2)
    for s in (-1, 1):
        esfera(f'{nome}_olho{s}', (s * 0.075, -0.19, 0.03), (0.028, 0.018, 0.036), mt['olho'], cab)
        esfera(f'{nome}_bochecha{s}', (s * 0.13, -0.16, -0.05), (0.045, 0.02, 0.03), mt['bochecha'], cab)
        esfera(f'{nome}_orelha{s}', (s * 0.215, 0, 0), (0.035, 0.05, 0.06), pele, cab)
    esfera(f'{nome}_nariz', (0, -0.215, -0.02), (0.035, 0.03, 0.035), pele, cab)
    # sorriso
    _obj(f'{nome}_boca', _boca_malha(), (0, -0.2, -0.06), mt['olho'], cab, True)
    # cabelo
    estilo = i % 4 if not garcom else 0
    cab_m = mt['cabelo'][i % 4]
    if estilo == 0:
        esfera(f'{nome}_cabelo', (0, 0.02, 0.07), (0.235, 0.225, 0.2), cab_m, cab, sub=2)
    elif estilo == 1:
        esfera(f'{nome}_cabelo', (0, 0.04, 0.05), (0.24, 0.23, 0.22), cab_m, cab, sub=2)
        esfera(f'{nome}_coque', (0, 0.12, 0.2), (0.1, 0.1, 0.1), cab_m, cab)
    elif estilo == 2:
        esfera(f'{nome}_cabelo', (0, 0.05, 0.0), (0.245, 0.235, 0.26), cab_m, cab, sub=2)
    else:
        esfera(f'{nome}_cabelo', (0, 0.0, 0.11), (0.2, 0.19, 0.14), cab_m, cab, sub=2)
    # o cabelo não cobre o rosto: corta a frente baixa (o crânio fica por cima)
    # braços (ombro = pivô)
    bracos = {}
    for s in (-1, 1):
        om = vazio(f'{nome}_ombro{s}', (s * 0.27, 0, hq + 0.56), 0, raiz)
        rx, ry = 0.0, s * 0.12
        if sentado and pose in ('neutro', 'conversa'): rx = 1.1  # braços na mesa
        if pose == 'correndo': rx = -0.6 * s
        if pose == 'celular' and s == 1: rx, ry = 1.25, 0.25
        if pose == 'conversa' and garcom and s == -1: rx, ry = 0.9, -0.5
        if pose == 'aceno' and s == 1: rx, ry = 0.3, 2.4
        om.rotation_euler = (-rx, ry, 0)
        esfera(f'{nome}_braco{s}', (0, 0, -0.2), (0.07, 0.07, 0.22), roupa if not garcom else mt['branco'], om)
        esfera(f'{nome}_mao{s}', (0, 0, -0.43), (0.06, 0.06, 0.06), pele, om)
        bracos[s] = om
    if garcom and pose != 'conversa':
        # bandeja na mão direita, à frente, na horizontal
        bracos[1].rotation_euler = (-1.35, 0.1, 0)
        cilindro(f'{nome}_bandeja', (0.29, -0.44, hq + 0.53), 0.2, 0.015, mt['metal'], raiz)
        if pose != 'correndo':
            prato(f'{nome}_prato_bandeja', (0.29, -0.44, hq + 0.54), mt, 1.2, raiz)
    return raiz

# ───────────────────────── mobília ─────────────────────────
def cadeira(nome, loc, rotz, mt):
    r = vazio(nome, loc, rotz)
    caixa(f'{nome}_assento', (0, 0, 0.45), (0.42, 0.42, 0.05), mt['madeira'], r, bisel=0.015)
    caixa(f'{nome}_encosto', (0, 0.2, 0.75), (0.42, 0.04, 0.42), mt['madeira'], r, bisel=0.015)
    for x in (-0.18, 0.18):
        for y in (-0.18, 0.18):
            cilindro(f'{nome}_pe', (x, y, 0.22), 0.018, 0.44, mt['madeira'], r, v=12, bisel=0)
    return r

def mesa(nome, loc, mt, toalha=True):
    r = vazio(nome, loc)
    cilindro(f'{nome}_tampo', (0, 0, 0.75), 0.55, 0.04, mt['madeira_clara'], r)
    if toalha:
        torneado(f'{nome}_toalha', [(0, 0.775), (0.56, 0.775), (0.6, 0.76), (0.62, 0.62), (0.63, 0.6)], mt['toalha'], (0, 0, 0), r)
    cilindro(f'{nome}_pe', (0, 0, 0.37), 0.04, 0.74, mt['metal'], r, v=16, bisel=0)
    cilindro(f'{nome}_base', (0, 0, 0.015), 0.22, 0.03, mt['metal'], r)
    return r

def luminaria(nome, loc, mt, potencia=60):
    x, y, ztop = loc
    r = vazio(nome, (x, y, 0))
    cilindro(f'{nome}_cabo', (0, 0, ztop - 0.5), 0.006, 1.0, mt['colete'], r, v=8, bisel=0)
    torneado(f'{nome}_cupula', [(0.02, ztop - 1.0), (0.08, ztop - 1.02), (0.22, ztop - 1.2), (0.26, ztop - 1.32), (0.255, ztop - 1.33)], mt['cupula'], (0, 0, 0), r)
    lp = esfera(f'{nome}_lampada', (0, 0, ztop - 1.24), (0.07, 0.07, 0.07), mt['lampada'], r, sub=0)
    lp.visible_glossy = False
    l = bpy.data.lights.new(f'{nome}_luz', 'SPOT'); l.energy = potencia * 2.6; l.color = (1, 0.72, 0.42)
    l.spot_size = math.radians(110); l.spot_blend = 0.6; l.shadow_soft_size = 0.12
    lo = bpy.data.objects.new(f'{nome}_luz', l); bpy.context.scene.collection.objects.link(lo)
    lo.location = (0, 0, ztop - 1.26); lo.parent = r
    return r, lo

# ───────────────────────── prato, celular, QR ─────────────────────────
def _prato_colecao(mt):
    if 'prato_modelo' in bpy.data.collections: return bpy.data.collections['prato_modelo']
    c = bpy.data.collections.new('prato_modelo')
    cena = bpy.context.scene.collection
    antes = set(bpy.data.objects)
    _prato_modelo(mt)
    for o in set(bpy.data.objects) - antes:
        for cc in o.users_collection: cc.objects.unlink(o)
        c.objects.link(o)
    return c

def prato(nome, loc, mt, escala=1.0, pai=None):
    e = vazio(nome, loc, 0, pai); e.scale = (escala,) * 3
    e.instance_type = 'COLLECTION'; e.instance_collection = _prato_colecao(mt)
    return e

def _prato_modelo(mt):
    nome = 'pm'; r = None
    torneado(f'{nome}_porcelana', [(0, 0.0), (0.09, 0.0), (0.095, 0.008), (0.1, 0.012), (0.115, 0.014), (0.15, 0.022), (0.155, 0.026), (0.15, 0.028),
                                  (0.112, 0.02), (0.098, 0.016), (0, 0.016)], mt['prato'], (0, 0, 0), r)
    # ninho de espaguete: muitas curvas em espiral com bevel
    rnd = random.Random(5)
    for k in range(40):
        cu = bpy.data.curves.new(f'{nome}_fio{k}', 'CURVE'); cu.dimensions = '3D'
        cu.bevel_depth = 0.0032; cu.bevel_resolution = 2
        sp = cu.splines.new('NURBS'); n = 14; sp.points.add(n - 1)
        a0 = rnd.uniform(0, math.tau); rr = rnd.uniform(0.02, 0.075); zz = rnd.uniform(0.0, 0.03)
        for j in range(n):
            a = a0 + j * rnd.uniform(0.5, 0.75)
            rad = rr * (1 + 0.25 * math.sin(j * 0.9 + k))
            z = 0.02 + zz * math.exp(-((rad / 0.08) ** 2)) + 0.012 * math.sin(j + k) ** 2 + (0.08 - rad) * 0.35
            sp.points[j].co = (rad * math.cos(a), rad * math.sin(a), z, 1)
        sp.order_u = 4; sp.use_endpoint_u = True
        o = bpy.data.objects.new(f'{nome}_fio{k}', cu); bpy.context.scene.collection.objects.link(o)
        o.data.materials.append(mt['massa']); o.parent = r
    esfera(f'{nome}_ninho', (0, 0, 0.022), (0.072, 0.072, 0.026), mt['massa'], r)
    # molho por cima, irregular
    mo = esfera(f'{nome}_molho', (0.005, -0.005, 0.058), (0.05, 0.045, 0.022), mt['molho'], r, sub=2)
    md = mo.modifiers.new('disp', 'DISPLACE'); tx = bpy.data.textures.new(f'{nome}_tx', 'CLOUDS'); tx.noise_scale = 0.03
    md.texture = tx; md.strength = 0.008
    for k, (x, y, a) in enumerate([(-0.02, 0.012, 0.4), (0.018, 0.016, -0.6), (0.004, -0.022, 1.6)]):
        f = esfera(f'{nome}_folha{k}', (x, y, 0.082), (0.022, 0.011, 0.004), mt['manjericao'], r)
        f.rotation_euler = (0.25, 0.1, a)
    for k in range(8):
        esfera(f'{nome}_queijo{k}', (rnd.uniform(-0.035, 0.035), rnd.uniform(-0.035, 0.035), 0.078), (0.004, 0.004, 0.003), mt['queijo'], r, sub=0)
    return r

def celular(nome, loc, rot, mt, tela_mat, escala=1.0):
    r = vazio(nome, loc); r.rotation_euler = rot; r.scale = (escala,) * 3
    caixa(f'{nome}_corpo', (0, 0, 0), (0.075, 0.009, 0.155), mt['tela_preta'], r, bisel=0.008)
    caixa(f'{nome}_tela', (0, -0.0047, 0), (0.068, 0.0005, 0.146), tela_mat, r, bisel=0.004)
    return r

def mat_tela(nome, imagem=None, forca=1.6):
    m = bpy.data.materials.new(nome); m.use_nodes = True
    nt = m.node_tree; b = nt.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = (0, 0, 0, 1); b.inputs['Roughness'].default_value = 0.1
    if imagem:
        tx = nt.nodes.new('ShaderNodeTexImage'); tx.image = bpy.data.images.load(imagem); tx.extension = 'EXTEND'
        tc = nt.nodes.new('ShaderNodeTexCoord'); sep = nt.nodes.new('ShaderNodeSeparateXYZ'); cb = nt.nodes.new('ShaderNodeCombineXYZ')
        nt.links.new(tc.outputs['Generated'], sep.inputs[0])
        inv = nt.nodes.new('ShaderNodeMath'); inv.operation = 'SUBTRACT'; inv.inputs[0].default_value = 1.0
        nt.links.new(sep.outputs['X'], inv.inputs[1])
        nt.links.new(inv.outputs[0], cb.inputs['X']); nt.links.new(sep.outputs['Z'], cb.inputs['Y'])
        nt.links.new(cb.outputs[0], tx.inputs['Vector'])
        nt.links.new(tx.outputs['Color'], b.inputs['Emission Color'])
    else:
        b.inputs['Emission Color'].default_value = (1, 0.6, 0.3, 1)
    b.inputs['Emission Strength'].default_value = forca
    return m

def placa_qr(nome, loc, rotz, mt):
    r = vazio(nome, loc, rotz)
    for s, ang in ((1, -0.28), (-1, 0.28)):
        p = caixa(f'{nome}_face{s}', (0, s * 0.035, 0.07), (0.1, 0.004, 0.14), mt['qr_branco'], r, bisel=0.002)
        p.rotation_euler = (ang, 0, 0)
    # módulos do QR na face da frente
    rnd = random.Random(11); n = 15; t = 0.074 / n
    face = vazio(f'{nome}_qr', (0, -0.039, 0.075), 0, r); face.rotation_euler = (-0.28, 0, 0)
    olho = lambda x, y: (x < 5 and y < 5) or (x >= n - 5 and y < 5) or (x < 5 and y >= n - 5)
    for y in range(n):
        for x in range(n):
            if olho(x, y):
                ox = x - (n - 5) if x >= n - 5 else x; oy = y - (n - 5) if y >= n - 5 else y
                on = ox in (0, 4) or oy in (0, 4) or (ox == 2 and oy == 2)
            else:
                on = rnd.random() > 0.5
            if on:
                caixa(f'{nome}_m', ((x - n / 2 + 0.5) * t, -0.0025, (n / 2 - y - 0.5) * t), (t, 0.001, t), mt['qr_preto'], face, bisel=0)
    return r

def fio_de_luz(nome, pontos, mt, raio=0.025, forte=True, z=0.03):
    """o caminho do garçom: curva suave pelo chão, emissiva âmbar"""
    cu = bpy.data.curves.new(nome, 'CURVE'); cu.dimensions = '3D'; cu.bevel_depth = raio; cu.bevel_resolution = 4
    sp = cu.splines.new('NURBS'); sp.points.add(len(pontos) - 1)
    for j, (x, y) in enumerate(pontos): sp.points[j].co = (x, y, z, 1)
    sp.order_u = 4; sp.use_endpoint_u = True; sp.resolution_u = 24
    o = bpy.data.objects.new(nome, cu); bpy.context.scene.collection.objects.link(o)
    o.data.materials.append(mt['fio'] if forte else mt['fio_fraco'])
    return o

# ───────────────────────── o salão ─────────────────────────
COLS = (-2.6, 0.0, 2.6)
LINHAS = (2.2, -0.4, -3.0)

def salao(mt, maquete=False, lugares_extra=True, acesas=None, garcons=(), clientes_pose=None, sem_pratos=None):
    """monta o restaurante. maquete=True: chão com espessura e só duas paredes, no vazio."""
    L, P = 10.0, 9.0   # largura (x) e profundidade (y)
    if maquete:
        caixa('chao', (0, 0, -0.15), (L, P, 0.3), mat_tabuas(), bisel=0.03)
        caixa('base', (0, 0, -0.55), (L + 0.1, P + 0.1, 0.5), mt['parede'], bisel=0.02)
        caixa('parede_fundo', (0, P / 2 + 0.1, 1.5), (L, 0.2, 3.0), mt['parede'], bisel=0.02)
        caixa('parede_lado', (L / 2 + 0.1, 0, 1.5), (0.2, P + 0.4, 3.0), mt['parede'], bisel=0.02)
    else:
        caixa('chao', (0, 0, -0.05), (30, 30, 0.1), mat_tabuas(), bisel=0)
        caixa('parede_fundo', (0, P / 2 + 0.2, 2.2), (30, 0.3, 4.4), mt['parede'], bisel=0)
    # tijolinhos no fundo (faixa)
    for k in range(-9, 10):
        for j in range(5):
            if maquete and abs(k * 0.52 + (j % 2) * 0.26) > L / 2 - 0.3: continue
            caixa(f'tij{k}_{j}', (k * 0.52 + (j % 2) * 0.26, P / 2 - 0.01, 1.6 + j * 0.2), (0.48, 0.04, 0.16), mt['tijolo'], bisel=0.01)
    # passe da cozinha: balcão + janela de luz quente
    caixa('balcao', (0, P / 2 - 0.6, 0.55), (4.2, 0.7, 1.1), mt['madeira'], bisel=0.03)
    caixa('balcao_tampo', (0, P / 2 - 0.6, 1.12), (4.4, 0.8, 0.06), mt['madeira_clara'], bisel=0.015)
    caixa('janela_cozinha', (0, P / 2 + 0.02, 1.9), (3.6, 0.05, 0.9), mt['cozinha'], bisel=0)
    lc = bpy.data.lights.new('luz_cozinha', 'AREA'); lc.energy = 900; lc.color = (1, 0.62, 0.3); lc.size = 3.6; lc.size_y = 0.9
    lc.shape = 'RECTANGLE'
    lo = bpy.data.objects.new('luz_cozinha', lc); bpy.context.scene.collection.objects.link(lo)
    lo.location = (0, P / 2 - 0.2, 1.9); lo.rotation_euler = (math.radians(90), 0, 0)
    # pratos prontos no passe
    for k, x in enumerate((-1.2, -0.4, 0.4, 1.2)):
        prato(f'passe_prato{k}', (x, P / 2 - 0.6, 1.15), mt, 1.35)
    # mesas, cadeiras, clientes, luminárias
    objs = {'mesas': {}, 'luzes': {}, 'pessoas': {}}
    k = 0
    for j, y in enumerate(LINHAS):
        for i, x in enumerate(COLS):
            idm = f'{i}-{j}'
            objs['mesas'][idm] = mesa(f'mesa{idm}', (x, y, 0), mt)
            n = 2 if (i + j) % 2 else 3
            angs = [math.radians(a) for a in ((90, 270) if n == 2 else (90, 210, 330))]
            for a in angs:
                cx, cy = x + 0.78 * math.cos(a), y + 0.78 * math.sin(a)
                rot = a - math.pi / 2
                cadeira(f'cad{k}', (cx, cy, 0), rot, mt)
                pose = (clientes_pose or {}).get(f'{idm}:{len(objs["pessoas"])}', (clientes_pose or {}).get(idm, 'neutro'))
                objs['pessoas'][f'cli{k}'] = pessoa(f'cli{k}', (x + 0.66 * math.cos(a), y + 0.66 * math.sin(a), 0), rot, mt, 'cliente', True, k, pose)
                k += 1
            # pratos e copos na mesa
            for a in (angs if idm not in (sem_pratos or ()) else ()):
                prato(f'p{idm}_{a:.1f}', (x + 0.3 * math.cos(a), y + 0.3 * math.sin(a), 0.778), mt, 1.35)
                cilindro(f'copo{idm}{a:.1f}', (x + 0.3 * math.cos(a + 0.6), y + 0.3 * math.sin(a + 0.6), 0.84), 0.03, 0.12, mt['vidro'], bisel=0.003)
            acesa = acesas is None or idm in acesas
            lr, lo = luminaria(f'lum{idm}', (x, y, 3.2), mt, 60 if acesa else 14)
            objs['luzes'][idm] = lo
    for n_, (x, y, rz, pose) in enumerate(garcons):
        objs['pessoas'][f'garcom{n_}'] = pessoa(f'garcom{n_}', (x, y, 0), rz, mt, 'garcom', False, 40 + n_, pose)
    return objs

def mundo(cor=(0.006, 0.004, 0.003)):
    w = bpy.data.worlds.new('noite'); bpy.context.scene.world = w; w.use_nodes = True
    bg = w.node_tree.nodes['Background']; bg.inputs['Color'].default_value = (*cor, 1); bg.inputs['Strength'].default_value = 1

def luz_geral(energia=250):
    l = bpy.data.lights.new('preenchimento', 'AREA'); l.energy = energia; l.size = 8; l.color = (1, 0.8, 0.62)
    o = bpy.data.objects.new('preenchimento', l); bpy.context.scene.collection.objects.link(o)
    o.location = (-3, -6, 7); o.rotation_euler = (math.radians(45), 0, math.radians(-25))
    l2 = bpy.data.lights.new('recorte', 'AREA'); l2.energy = 160; l2.size = 6; l2.color = (1, 0.6, 0.3)
    o2 = bpy.data.objects.new('recorte', l2); bpy.context.scene.collection.objects.link(o2)
    o2.location = (4, 6, 5); o2.rotation_euler = (math.radians(-130), 0, math.radians(20))

def camera(loc, alvo, lente=35, orto=None, dof=None, fstop=2.8):
    c = bpy.data.cameras.new('cam'); c.lens = lente
    if orto: c.type = 'ORTHO'; c.ortho_scale = orto
    o = bpy.data.objects.new('cam', c); bpy.context.scene.collection.objects.link(o)
    o.location = loc
    d = Vector(alvo) - Vector(loc); o.rotation_euler = d.to_track_quat('-Z', 'Y').to_euler()
    if dof:
        c.dof.use_dof = True; c.dof.focus_distance = dof; c.dof.aperture_fstop = fstop
    bpy.context.scene.camera = o
    return o

def preparar_render(saida, largura=1080, altura=1920, amostras=96):
    s = bpy.context.scene
    s.render.engine = 'CYCLES'; s.cycles.device = 'CPU'; s.cycles.samples = amostras
    s.cycles.use_denoising = True
    s.render.resolution_x = largura; s.render.resolution_y = altura; s.render.resolution_percentage = 100
    s.view_settings.view_transform = 'AgX'; s.view_settings.look = 'AgX - Medium High Contrast'
    s.render.filepath = saida; s.render.image_settings.file_format = 'PNG'
    s.cycles.max_bounces = 6; s.cycles.caustics_reflective = False; s.cycles.caustics_refractive = False

def feixe(nome, base, topo, raio_base, raio_topo, forca=3.0):
    """cone de luz âmbar translúcido (sem borda dura): o AR saindo da tela"""
    m = bpy.data.materials.new(nome); m.use_nodes = True; nt = m.node_tree
    for n in list(nt.nodes): nt.nodes.remove(n)
    out = nt.nodes.new('ShaderNodeOutputMaterial'); em = nt.nodes.new('ShaderNodeEmission'); tr = nt.nodes.new('ShaderNodeBsdfTransparent')
    mix = nt.nodes.new('ShaderNodeMixShader'); lw = nt.nodes.new('ShaderNodeLayerWeight'); lw.inputs['Blend'].default_value = 0.35
    inv = nt.nodes.new('ShaderNodeMath'); inv.operation = 'MULTIPLY'; inv.inputs[1].default_value = 0.55
    em.inputs['Color'].default_value = (1, 0.55, 0.18, 1); em.inputs['Strength'].default_value = forca
    nt.links.new(lw.outputs['Facing'], inv.inputs[0])
    # o centro do cone (de frente) mais visível; as bordas somem
    one = nt.nodes.new('ShaderNodeMath'); one.operation = 'SUBTRACT'; one.inputs[0].default_value = 1.0
    nt.links.new(inv.outputs[0], one.inputs[1])
    nt.links.new(one.outputs[0], mix.inputs['Fac'])
    nt.links.new(tr.outputs[0], mix.inputs[2]); nt.links.new(em.outputs[0], mix.inputs[1])
    nt.links.new(mix.outputs[0], out.inputs['Surface'])
    base, topo = Vector(base), Vector(topo); h = (topo - base).length
    me = bpy.data.meshes.new(nome); bm = bmesh.new()
    bmesh.ops.create_cone(bm, cap_ends=False, segments=48, radius1=raio_base, radius2=raio_topo, depth=h)
    bm.to_mesh(me); bm.free()
    for p in me.polygons: p.use_smooth = True
    o = _obj(nome, me, (base + topo) / 2, m, None)
    o.rotation_euler = (topo - base).to_track_quat('Z', 'Y').to_euler()
    o.visible_shadow = False
    return o
