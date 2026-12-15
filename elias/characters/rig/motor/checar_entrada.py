"""Confere uma imagem que chegou do ChatGPT: tamanho, proporção, transparência e fundo verde.
Uso: python3 -I checar_entrada.py <arquivo.png> [--chave]   (--chave troca o fundo #00FF00 por transparência)"""
import sys
from PIL import Image
import numpy as np

arq = sys.argv[1]
im = Image.open(arq)
print(f'{arq}: {im.size[0]}x{im.size[1]} modo {im.mode} proporção {im.size[0] / im.size[1]:.3f}')
a = np.asarray(im.convert('RGBA')).astype(np.int16)
alpha = a[..., 3]
print(f'transparência: {(alpha < 255).mean() * 100:.1f}% dos pixels' if (alpha < 255).any() else 'sem transparência')
verde = (a[..., 1] > 200) & (a[..., 0] < 80) & (a[..., 2] < 80)
print(f'fundo verde: {verde.mean() * 100:.1f}% dos pixels')
if '--chave' in sys.argv and verde.any():
    out = a.copy()
    dom = np.clip(a[..., 1] - np.maximum(a[..., 0], a[..., 2]), 0, 255)  # quanto o verde domina
    out[..., 3] = np.clip(255 - dom * 2, 0, 255) * (alpha > 0)
    out[..., 1] = np.minimum(a[..., 1], np.maximum(a[..., 0], a[..., 2]) + 10)  # tira o reflexo verde da borda
    destino = arq.rsplit('.', 1)[0] + '_alpha.png'
    Image.fromarray(out.astype(np.uint8), 'RGBA').save(destino)
    print('salvo:', destino)
