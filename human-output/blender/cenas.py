"""As 8 cenas do reel (4 por conceito), montadas no Blender e renderizadas em Cycles.
Uso: python cenas.py -- <cena> <saida.png> [largura altura amostras] [--blend arquivo.blend]
cenas: c1 c2 c3 c4 (o caminho do garçom) · m1 m2 m3 m4 (a maquete)"""
import sys, os, math, bpy
from mathutils import Vector
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import restaurante as R

args = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
CENA, SAIDA = args[0], args[1]
W, H, AM = (int(args[2]), int(args[3]), int(args[4])) if len(args) >= 5 and not args[2].startswith('--') else (1080, 1920, 64)
BLEND = args[args.index('--blend') + 1] if '--blend' in args else None

bpy.ops.wm.read_factory_settings(use_empty=True)
mt = R.M()

def mundo_padrao():
    R.mundo((0.012, 0.008, 0.006)); R.luz_geral(260)

def luz_ponto(nome, loc, energia, cor=(1, 0.55, 0.2), raio=0.1):
    l = bpy.data.lights.new(nome, 'POINT'); l.energy = energia; l.color = cor; l.shadow_soft_size = raio
    o = bpy.data.objects.new(nome, l); bpy.context.scene.collection.objects.link(o); o.location = loc
    return o

def pos_mundo(nome):
    bpy.context.view_layer.update()
    return bpy.data.objects[nome].matrix_world.translation.copy()

def esconder(prefixo):
    for o in bpy.data.objects:
        if o.name.startswith(prefixo): o.hide_render = True

# caminhos do garçom (x, y) — corredores entre as mesas
NO = [(0, 3.8), (-1.3, 3.0), (-2.4, 1.1), (-1.3, 0.9), (-0.2, 3.5), (1.3, 2.4), (1.3, 0.9), (2.5, -1.4), (1.3, -1.7),
      (-1.3, -1.8), (-2.5, -1.6), (-1.3, 0.8), (0.2, 3.6), (1.3, -0.3), (1.4, -1.9), (0.3, -4.2), (-1.3, -3.4), (-1.3, -1.7), (0.1, 3.7)]
CURTO = [(0, 3.8), (-0.2, 2.6), (-0.9, 1.4), (-1.1, 0.6), (-0.8, 0.2)]
SERPENTINA = [(0, 3.8), (-1.3, 3.2), (-3.6, 2.9), (-3.7, 1.0), (-1.3, 0.9), (1.3, 0.9), (3.7, 0.9), (3.7, -1.5), (1.3, -1.7),
              (-1.3, -1.7), (-3.7, -1.8), (-3.7, -4.0), (-1.3, -4.2), (1.3, -4.2), (3.6, -4.1)]

def c1():
    """O problema: salão lotado; o caminho do garçom embolado em luz"""
    mundo_padrao()
    R.salao(mt, garcons=[(1.3, -0.2, 0.3, 'correndo'), (-1.35, -1.5, -2.6, 'correndo')],
            clientes_pose={'0-0:0': 'aceno', '2-1:13': 'aceno', '0-2:15': 'aceno'})
    R.fio_de_luz('fio_no', NO, mt, raio=0.03)
    R.camera((0.0, -7.6, 6.4), (0.0, 0.9, 0.0), lente=22)

def c2():
    """A virada: por cima do ombro do cliente, o celular mostra o prato e o prato está na mesa, em AR"""
    mundo_padrao()
    objs = R.salao(mt, sem_pratos=('1-1',), clientes_pose={'1-1:11': 'celular'})
    alvo = Vector((0.0, -0.4, 0.86))
    R.prato('heroi', (0.0, -0.4, 0.778), mt, 2.2)
    R.placa_qr('qr', (0.36, -0.08, 0.778), math.radians(200), mt)
    luz_ponto('ar', (0.0, -0.4, 1.1), 30, raio=0.3)
    # câmera atrás do ombro direito do cliente da frente (210°)
    cab = pos_mundo('cli11_cranio')
    d = Vector((cab.x - alvo.x, cab.y - alvo.y, 0)).normalized(); p = Vector((-d.y, d.x, 0))
    cam_loc = cab + d * 0.55 + p * 0.42 + Vector((0, 0, 0.85))
    # o celular na frente da câmera, de tela para ela, mostrando o mesmo prato
    tela_img = os.path.join(os.path.dirname(os.path.abspath(SAIDA)), 'tela_prato.png')
    tela = R.mat_tela('tela', tela_img if os.path.exists(tela_img) else None, 1.0)
    dir_ = (alvo - cam_loc)
    fpos = cam_loc + dir_ * 0.4 + p * 0.02 + Vector((0, 0, -0.17))
    fone = R.celular('fone', fpos, (0, 0, 0), mt, tela, escala=1.5)
    fone.rotation_euler = (cam_loc - fpos).to_track_quat('-Y', 'Z').to_euler()
    R.feixe('feixe_ar', fpos + dir_.normalized() * 0.02, alvo + Vector((0, 0, 0.04)), 0.05, 0.36, 1.2)
    R.camera(tuple(cam_loc), (alvo.x, alvo.y, alvo.z + 0.02), lente=28, dof=(alvo - cam_loc).length, fstop=4)

def c3():
    """O novo papel: o garçom para na mesa e conversa; a mesa acende, o salão calmo"""
    mundo_padrao()
    R.salao(mt, acesas=('1-1',), garcons=[(0.85, -1.05, math.radians(35), 'conversa')],
            clientes_pose={'1-1': 'conversa'})
    R.fio_de_luz('fio_curto', [(0, 3.8), (0.4, 2.6), (1.1, 1.2), (1.2, 0.0), (0.95, -0.9)], mt, raio=0.025)
    luz_ponto('mesa_acesa', (0.0, -0.4, 1.6), 120, raio=0.4)
    R.camera((2.0, -4.6, 3.3), (0.45, -0.75, 1.25), lente=36, dof=4.3, fstop=4)

def c4():
    """O resultado: o salão inteiro aceso, ligado por um caminho só"""
    mundo_padrao()
    R.salao(mt, garcons=[(-1.25, 0.2, math.radians(-60), 'neutro'), (1.3, -2.6, math.radians(140), 'neutro')],
            clientes_pose={'0-0': 'conversa', '2-0': 'conversa', '1-2': 'conversa'})
    R.fio_de_luz('fio_serpentina', SERPENTINA, mt, raio=0.03)
    R.camera((0.0, -7.9, 7.0), (0.0, 0.9, 0.0), lente=22)

# ── a maquete ──
def maquete_mundo():
    R.mundo((0.008, 0.005, 0.004)); R.luz_geral(320)

def cam_iso(azimute=-45, elev=35, escala=17, alvo=(0, 0, 0.4), dist=40):
    a, e = math.radians(azimute), math.radians(elev)
    loc = (alvo[0] + dist * math.cos(e) * math.sin(a), alvo[1] - dist * math.cos(e) * math.cos(a), alvo[2] + dist * math.sin(e))
    return R.camera(loc, alvo, orto=escala)

def m1():
    """O problema: a maquete inteira, três garçons correndo com rastro de pressa"""
    maquete_mundo()
    R.salao(mt, maquete=True, garcons=[(1.3, 0.2, 0.4, 'correndo'), (-1.3, -1.6, -2.3, 'correndo'), (0.2, -3.9, 1.7, 'correndo')],
            clientes_pose={'0-0:0': 'aceno', '2-1:13': 'aceno'})
    for n, (pts) in enumerate([[(1.3, 2.4), (1.4, 1.2), (1.3, 0.4)], [(-0.4, -0.9), (-1.0, -1.3), (-1.25, -1.55)], [(-1.8, -4.1), (-0.6, -4.0), (0.1, -3.9)]]):
        R.fio_de_luz(f'pressa{n}', pts, mt, raio=0.04, forte=False, z=0.05)
    cam_iso(-38, 34, 17.5, (0.4, 0.6, 0.2))

def m2():
    """A virada: o celular deitado na mesa e o prato saltando da tela para a mesa"""
    maquete_mundo()
    R.salao(mt, maquete=True, sem_pratos=('1-1',))
    tela_img = os.path.join(os.path.dirname(os.path.abspath(SAIDA)), 'tela_prato.png')
    tela = R.mat_tela('tela', tela_img if os.path.exists(tela_img) else None, 1.6)
    fone = R.celular('fone', (0.24, -0.66, 0.79), (math.radians(-90), 0, math.radians(18)), mt, tela, escala=2.0)
    # o prato no ar, saltando, um pouco inclinado
    p = R.prato('heroi', (-0.06, -0.3, 1.12), mt, 2.2)
    p.rotation_euler = (math.radians(14), math.radians(-8), 0)
    luz_ponto('feixe', (0.2, -0.6, 0.86), 18, raio=0.08)
    luz_ponto('ar', (-0.05, -0.3, 1.5), 25, raio=0.3)
    R.feixe('feixe_ar', (0.24, -0.66, 0.8), (-0.06, -0.3, 1.1), 0.07, 0.38, 0.9)
    esconder('cli12_'); esconder('cad12')
    R.camera((1.05, -1.75, 1.5), (0.0, -0.4, 0.98), lente=34, dof=1.75, fstop=2.0)

def m3():
    """O novo papel: a maquete de perto, o garçom na mesa acesa conversando"""
    maquete_mundo()
    R.salao(mt, maquete=True, acesas=('1-1',), garcons=[(0.85, -1.05, math.radians(35), 'conversa')], clientes_pose={'1-1': 'conversa'})
    luz_ponto('mesa_acesa', (0.0, -0.4, 1.6), 120, raio=0.4)
    cam_iso(-34, 30, 6.4, (0.5, -0.2, 0.7))

def m4():
    """O resultado: a maquete inteira acesa, girando como vitrine"""
    maquete_mundo()
    R.salao(mt, maquete=True, garcons=[(-1.25, 0.2, math.radians(-60), 'neutro'), (1.3, -2.6, math.radians(140), 'neutro')],
            clientes_pose={'0-0': 'conversa', '2-0': 'conversa', '1-2': 'conversa'})
    cam_iso(-55, 36, 17.5, (0.5, 0.6, 0.2))

def tela():
    """o print do cardápio no celular: o prato em close, fundo escuro quente"""
    R.mundo((0.03, 0.018, 0.01)); R.luz_geral(300)
    R.caixa('fundo', (0, 0, -0.01), (3, 3, 0.02), mt['madeira'], bisel=0)
    R.prato('heroi', (0, 0, 0), mt, 1.0)
    luz_ponto('k', (0.2, -0.3, 0.5), 30, (1, 0.85, 0.7), 0.2)
    R.camera((0, -0.32, 0.36), (0, 0, 0.03), lente=50)

{'c1': c1, 'c2': c2, 'c3': c3, 'c4': c4, 'm1': m1, 'm2': m2, 'm3': m3, 'm4': m4, 'tela': tela}[CENA]()
R.preparar_render(SAIDA, W, H, AM)
if BLEND: bpy.ops.wm.save_as_mainfile(filepath=BLEND)
bpy.ops.render.render(write_still=True)
