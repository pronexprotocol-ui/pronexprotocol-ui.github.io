# mais fotogramas entre os da cena (fluxo ótico), para o vídeo da marca correr sem saltos: 44 → 173
import cv2, numpy as np, glob, os, sys
L = sorted(glob.glob('cena/*.png')); S = int(sys.argv[1]) if len(sys.argv) > 1 else 4; D = sys.argv[2] if len(sys.argv) > 2 else 'cena60'; os.makedirs(D, exist_ok=True)
le = lambda f: cv2.imread(f, cv2.IMREAD_UNCHANGED).astype(np.float32); pre = lambda a: np.dstack([a[..., :3] * a[..., 3:] / 255, a[..., 3]])
cz = lambda a: cv2.cvtColor(np.clip(a[..., :3] + (255 - a[..., 3:]) * .45, 0, 255).astype(np.uint8), cv2.COLOR_BGR2GRAY)
dis = cv2.DISOpticalFlow_create(cv2.DISOPTICAL_FLOW_PRESET_MEDIUM); h, w = le(L[0]).shape[:2]; X, Y = np.meshgrid(np.arange(w, dtype=np.float32), np.arange(h, dtype=np.float32)); n = 0
def poe(a):
    global n
    al = np.maximum(a[..., 3:], 1e-3); o = np.dstack([np.clip(a[..., :3] * 255 / al, 0, 255), np.clip(a[..., 3], 0, 255)]).astype(np.uint8); cv2.imwrite(f'{D}/{n:03d}.webp', o, [cv2.IMWRITE_WEBP_QUALITY, 92]); n += 1
W = lambda im, f: cv2.remap(im, X + f[..., 0], Y + f[..., 1], cv2.INTER_LINEAR, borderMode=cv2.BORDER_CONSTANT)
A = pre(le(L[0]))
for i in range(len(L) - 1):
    B = pre(le(L[i + 1])); ga, gb = cz(A), cz(B); f1 = dis.calc(ga, gb, None); f2 = dis.calc(gb, ga, None); poe(A)
    for k in range(1, S):
        t = k / S; a = W(A, -(1 - t) * t * f1 + t * t * f2); b = W(B, (1 - t) ** 2 * f1 - t * (1 - t) * f2); poe(a * (1 - t) + b * t)
    A = B
poe(A); print(n)
