# mais fotogramas entre os da cena (fluxo ótico), para os vídeos correrem a 60 imagens por segundo: 48 → 189
# DE=<pasta dos fotogramas>  VOLTA=1 fecha a volta  MAIS=<pasta> usa fotogramas verdadeiros já na numeração final (N=189) onde o movimento é rápido e o fluxo ótico deixaria fantasmas
import cv2, numpy as np, glob, os, sys
DE = os.environ.get('DE', 'cena'); L = sorted(glob.glob(DE + '/*.png')); L += L[:1] if os.environ.get('VOLTA') else []; S = int(sys.argv[1]) if len(sys.argv) > 1 else 4; D = sys.argv[2] if len(sys.argv) > 2 else 'cena60'; os.makedirs(D, exist_ok=True)
le = lambda f: cv2.imread(f, cv2.IMREAD_UNCHANGED).astype(np.float32); pre = lambda a: np.dstack([a[..., :3] * a[..., 3:] / 255, a[..., 3]])
cz = lambda a: cv2.cvtColor(np.clip(a[..., :3] + (255 - a[..., 3:]) * .45, 0, 255).astype(np.uint8), cv2.COLOR_BGR2GRAY)
dis = cv2.DISOpticalFlow_create(cv2.DISOPTICAL_FLOW_PRESET_MEDIUM); h, w = le(L[0]).shape[:2]; X, Y = np.meshgrid(np.arange(w, dtype=np.float32), np.arange(h, dtype=np.float32)); n = 0
def poe(a):
    global n
    al = np.maximum(a[..., 3:], 1e-3); o = np.dstack([np.clip(a[..., :3] * 255 / al, 0, 255), np.clip(a[..., 3], 0, 255)]).astype(np.uint8); cv2.imwrite(f'{D}/{n:03d}.webp', o, [cv2.IMWRITE_WEBP_QUALITY, 92]); n += 1
W = lambda im, f: cv2.remap(im, X + f[..., 0], Y + f[..., 1], cv2.INTER_LINEAR, borderMode=cv2.BORDER_CONSTANT)
K = {i * S: f for i, f in enumerate(L)}; K.update({int(os.path.basename(f)[:3]): f for f in glob.glob(os.environ['MAIS'] + '/*.png')} if os.environ.get('MAIS') else {}); I = sorted(K); A = pre(le(K[0]))
for a0, b0 in zip(I, I[1:]):
    B = pre(le(K[b0])); poe(A); S = b0 - a0
    if S > 1: ga, gb = cz(A), cz(B); f1 = dis.calc(ga, gb, None); f2 = dis.calc(gb, ga, None)
    for k in range(1, S):
        t = k / S; a = W(A, -(1 - t) * t * f1 + t * t * f2); b = W(B, (1 - t) ** 2 * f1 - t * (1 - t) * f2); poe(a * (1 - t) + b * t)
    A = B
poe(A); print(n, 'fotogramas,', len(I), 'verdadeiros')
