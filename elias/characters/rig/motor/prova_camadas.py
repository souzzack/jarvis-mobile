"""Prova das camadas do quarto: monta as camadas e compara com a base.
Também renderiza um teste de câmera com parallax.

Uso: python3 -I prova_camadas.py <pasta elias/> <saida.mp4> [ceu.png]

Esta é uma prova técnica em Python/OpenCV. O render de verdade fica no motor PixiJS.
Profundidade: cada camada tem um z. O piso e o tapete usam um z por linha,
porque o chão se aproxima da câmera de cima para baixo.
"""
import sys, os, subprocess, tempfile
import cv2, numpy as np

raiz, saida = sys.argv[1], sys.argv[2]
ceu_png = sys.argv[3] if len(sys.argv) > 3 else None
E = os.path.join(raiz, 'backgrounds/bedroom/_entrada/')
C = os.path.join(raiz, 'backgrounds/bedroom/camadas/')
base = cv2.imread(E + '2026-12-15_quarto_noite_chuva_base_v1.png')
Hb, Wb = base.shape[:2]
L = lambda n: cv2.imread(C + n, cv2.IMREAD_UNCHANGED).astype(np.float32)

# --- profundidades ---------------------------------------------------------
yy, xx = np.mgrid[0:Hb, 0:Wb].astype(np.float32)
PISO_Y = 1060.0          # rodapé da parede do fundo
def z_piso():
    z = np.full((Hb, Wb), 6.2, np.float32)
    t = np.clip((yy - PISO_Y) / (Hb - PISO_Y), 0, 1)
    z = np.where(yy > PISO_Y, 6.2 + (1.3 - 6.2) * t, z)          # piso chega a 1,3 embaixo
    lado = np.clip((205 - xx) / 205, 0, 1)                          # parede esquerda recua
    return np.minimum(z, 6.2 - 3.0 * lado)
ZP = z_piso()

if ceu_png:
    ceu = cv2.imread(ceu_png, cv2.IMREAD_UNCHANGED).astype(np.float32)
    if ceu.shape[2] == 3: ceu = np.dstack([ceu, np.full(ceu.shape[:2], 255, np.float32)])
else:  # provisório: vista da base com cortinas, janela e planta apagadas
    tira = np.zeros((Hb, Wb), np.uint8)
    for n in ['q_04_cortina_e_v1.png', 'q_04_cortina_d_v1.png', 'q_03_janela_v1.png', 'q_03_planta_peitoril_v1.png']:
        tira |= (L(n)[..., 3] > 20).astype(np.uint8) * 255
    ceu = cv2.inpaint(base, cv2.dilate(tira, np.ones((9, 9), np.uint8)), 11, cv2.INPAINT_TELEA).astype(np.float32)
    ceu = np.dstack([ceu, np.full((Hb, Wb), 255, np.float32)])

camadas = [  # (imagem, z: número ou mapa)
    (ceu, 50.0),
    (L('q_05_parede_v2.png'), ZP),
    (L('q_03_janela_v1.png'), 6.0),
    (L('q_03_planta_peitoril_v1.png'), 5.9),
    (L('q_04_cortina_e_v1.png'), 5.8),
    (L('q_04_cortina_d_v1.png'), 5.8),
    (L('q_06_escrivaninha_v1.png'), 4.5),
    (L('q_06_abajur_v1.png'), 4.4),
    (L('q_07_cama_tras_v1.png'), 3.2),
    (L('q_08_cama_frente_v1.png'), 3.2),
    (L('q_09_tapete_v1.png'), ZP),
]

# --- 1) soma das camadas parada = base? -----------------------------------
acc = np.zeros((Hb, Wb, 3), np.float32)
for im, _ in camadas:
    a = im[..., 3:] / 255; acc = im[..., :3] * a + acc * (1 - a)
dif = np.abs(acc - base).mean(2)
print('montagem parada x base: dif média %.2f, px com dif>30: %.2f%%' % (dif.mean(), 100 * (dif > 30).mean()))
cv2.imwrite(os.path.join(raiz, 'renders/quarto_camadas_montagem_v1.png'), np.clip(acc, 0, 255).astype(np.uint8))

# --- 2) teste de câmera ----------------------------------------------------
W, H, N = 1080, 1920, 120
bs = H / Hb
ZREF = 6.2
tmp = tempfile.mkdtemp()
uu, vv = np.meshgrid(np.arange(W, dtype=np.float32), np.arange(H, dtype=np.float32))
for f in range(N):
    t = f / (N - 1); e = t * t * (3 - 2 * t)
    zoom, dx, dy = 1.0 + 0.16 * e, -45 + 90 * e, -12 * e
    out = np.zeros((H, W, 3), np.float32)
    for im, z in camadas:
        def proj(k):
            s = bs * (1 + (zoom - 1) * k); cx = 512 + dx * k; cy = 760 + dy * k
            return (uu - W / 2) / s + cx, (vv - H / 2) / s + cy
        if np.isscalar(z):
            mx, my = proj(ZREF / z)
        else:
            mx, my = proj(ZREF / 4.0)
            for _ in range(3):
                zz = cv2.remap(z, mx, my, cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE)
                mx, my = proj(ZREF / zz)
        bm = cv2.BORDER_REPLICATE if (np.isscalar(z) and z >= 50) else cv2.BORDER_CONSTANT
        w = cv2.remap(im, mx.astype(np.float32), my.astype(np.float32), cv2.INTER_CUBIC, borderMode=bm)
        a = np.clip(w[..., 3:] / 255, 0, 1); out = w[..., :3] * a + out * (1 - a)
    cv2.imwrite(os.path.join(tmp, '%03d.png' % f), np.clip(out, 0, 255).astype(np.uint8))
subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-framerate', '24', '-i', os.path.join(tmp, '%03d.png'),
                '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '18', saida], check=True)
cv2.imwrite(saida.replace('.mp4', '_ultimo.png'), cv2.imread(os.path.join(tmp, '%03d.png' % (N - 1))))
print('ok', saida, tmp)
