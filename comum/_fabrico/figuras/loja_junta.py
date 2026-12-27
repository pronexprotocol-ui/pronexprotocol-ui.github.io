# PRONEX · prepara as camadas da padaria (feitas por loja_fecha.py) para o vídeo as juntar a 60 por segundo.
#   python3 loja_junta.py <camadas/cidade> <seq/loja>   → aberta, apagada, p-NN (placa), g-NN (réguas), frente (o que está à frente da grade) em webp e dados.json
import sys, json, numpy as np, os
from PIL import Image
import cv2
E, S = sys.argv[1:3]; os.makedirs(S, exist_ok=True); Z = json.load(open(E + '/zonas.json')); ab = lambda n: Image.open(f'{E}/{n}.png').convert('RGBA'); W, H = ab('aberta').size
cx = lambda b: (int(b[0] * W), int(b[1] * H), int(np.ceil(b[2] * W)), int(np.ceil(b[3] * H)))
def dentro(im, b):  # só a parte desenhada (o resto do quadro ficou vazio)
    a = np.array(im)[..., 3] > 250; ys, xs = np.where(a); return max(b[0], xs.min() + 1), max(b[1], ys.min() + 1), min(b[2], xs.max()), min(b[3], ys.max())
for n in ('aberta', 'apagada'): ab(n).save(f'{S}/{n}.webp', quality=94, method=5)
bp = dentro(ab('placa-00'), cx(Z['placa'])); bg = dentro(ab('grade-00'), cx(Z['zg']))
for i in range(72): ab(f'placa-{i:02d}').crop(bp).convert('RGB').save(f'{S}/p-{i:02d}.webp', quality=95)
A = np.array(ab('apagada').crop(bg).convert('RGB')).astype(int); G = []
for i in range(12): g = ab(f'grade-{i:02d}').crop(bg).convert('RGB'); g.save(f'{S}/g-{i:02d}.webp', quality=95); G.append(np.array(g).astype(int))
D = np.stack([np.abs(g - A).max(2) for g in G]); m = (D.max(0) < 26).astype(np.uint8)   # não mudou com nenhuma posição da grade: está à frente
q = (np.array(Z['grade']) * [W, H] - [bg[0], bg[1]]).astype(np.float32); poli = np.zeros(m.shape, np.uint8); cv2.fillPoly(poli, [q.astype(np.int32)], 1)
m = cv2.morphologyEx(m, cv2.MORPH_OPEN, np.ones((3, 3), np.uint8)); n, L, st, _ = cv2.connectedComponentsWithStats(m * poli); keep = np.zeros_like(m)
alt = m.shape[0]
for i in range(1, n):
    x, y, w, h, a = st[i]
    if a > 160 and y + h > alt * .62: keep[L == i] = 1   # só o que assenta em baixo (quadro, mesa, vaso); o toldo já vem no próprio desenho da grade
keep = cv2.morphologyEx(keep, cv2.MORPH_CLOSE, np.ones((5, 5), np.uint8)); al = cv2.GaussianBlur(keep.astype(np.float32), (3, 3), 0); fr = np.dstack([A.astype(np.uint8), (al * 255).astype(np.uint8)]); Image.fromarray(fr).save(f'{S}/frente.webp', quality=95)
# o toldo, sozinho: também não muda com a grade, mas está em cima. Desenha-se por fim, para a barra de baixo da grade só aparecer do toldo para baixo (27-12-2026)
tol = np.zeros_like(m); tol[:max(2, int((np.array(Z['grade'])[2:, 1].max() * H) - bg[1]) + 2)] = 1
for i in range(1, n):
    x, y, w, h, a = st[i]
    if a > 160 and y < alt * .12: tol[L == i] = 1
tol = cv2.morphologyEx(tol, cv2.MORPH_CLOSE, np.ones((5, 5), np.uint8)); Image.fromarray(np.dstack([A.astype(np.uint8), (cv2.GaussianBlur(tol.astype(np.float32), (3, 3), 0) * 255).astype(np.uint8)])).save(f'{S}/toldo.webp', quality=95)
json.dump({'w': W, 'h': H, 'bp': [int(v) for v in bp], 'bg': [int(v) for v in bg], 'grade': [[a * W, b * H] for a, b in Z['grade']], 'regua': Z['regua'], 'alto': Z['alto']}, open(f'{S}/dados.json', 'w')); print(bp, bg, 'frente', round(keep.mean(), 3))
