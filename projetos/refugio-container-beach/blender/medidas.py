"""Fonte unica de medidas (m). x: 0-5 (largura), y: 0-25 (0 = rua). Usada pelo modelo 3D e pela planta."""
LX, LY, W = 5.0, 25.0, 0.15
XI, XF, YI, YF = W, LX-W, W, LY-W          # faces internas dos muros
GATE = (3.00, 4.20)
SHOWER = (0.35, 1.25, 0.25, 1.35)
POOL = (0.50, 2.70, 1.75, 5.75); COP = 0.15; POOL_D = 1.25
LOUNGERS = [(4.17, 4.82, 1.80, 3.70), (4.17, 4.82, 3.95, 5.85)]
DINING = (0.35, 2.75, 5.92, 6.50)
CUE = 1.45; PLAY = (1.26, 2.53); TABLE = (1.55, 2.83)
CZ = (0.15, 0.15+PLAY[0]+2*CUE, 6.50, 6.50+PLAY[1]+2*CUE)   # zona do taco
TC = ((CZ[0]+CZ[1])/2, (CZ[2]+CZ[3])/2)
SOFA = (4.31, 4.85, 7.60, 10.00)
BENCH = (0.15, 2.59, 11.93, 12.53)
CW, CL, CH = 2.44, 6.06, 2.89
C1, C2 = 12.58, 18.74
CX = (0.15, 2.59)
DOOR = (1.80, 3.90); BWIN = (4.30, 5.50); WWIN = (0.55, 1.15)      # aberturas, y local do container
BRISE = (3.72, 3.80)
VAR1 = (2.59, 3.72, 13.75, 18.64)
GATE2 = 18.69
REAR = 23.60
PERG = (0.0, 5.0, 5.90, 12.55)
