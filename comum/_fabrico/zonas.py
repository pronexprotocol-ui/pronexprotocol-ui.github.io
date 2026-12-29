# PRONEX · as zonas em que se toca nas figuras de Psicologia (9.9). Lê o mapa de cores que anatomia.py e neuronio.py fazem com a mesma câmara, tira o contorno de cada zona e
# escreve pronex_study/_aulas/exercicios/zonas.json; passa também as figuras para comum/obras/ (WebP, inteiras, com fundo claro).    python3 zonas.py pasta-das-figuras
import cv2, json, os, sys, numpy as np
from PIL import Image
AQUI = os.path.dirname(os.path.abspath(__file__)) + '/'; R = os.path.abspath(AQUI + '../..') + '/'; J = R + 'pronex_study/_aulas/exercicios/zonas.json'; FUNDO = '#E9EDFF'
# zona: (nome, onde fica, sem dizer o nome, para quem não vê a figura, [número], [ponta da linha]) · números em percentagem da figura; sem eles, o número fica no meio da zona
F = {
 'cer-lobos': dict(lf=('Lobo frontal', 'à frente, por trás da testa'), lp=('Lobo parietal', 'em cima, na metade de trás'), lt=('Lobo temporal', 'de lado, por cima da orelha'), lo=('Lobo occipital', 'na ponta de trás'), cb=('Cerebelo', 'em baixo, atrás, separado do resto'), tr=('Tronco cerebral', 'em baixo, ao centro, a descer para a medula')),
 'cer-areas': dict(pf=('Córtex pré-frontal', 'à frente, por trás da testa'), br=('Área de Broca', 'à frente, em baixo, logo antes da faixa que desce a meio'), mo=('Córtex motor', 'a faixa da frente, das duas que descem a meio'), so=('Córtex somatossensorial', 'a faixa de trás, das duas que descem a meio'), we=('Área de Wernicke', 'de lado, para trás, por cima da orelha'), vi=('Córtex visual', 'na ponta de trás')),
 'cer-dentro': dict(cc=('Corpo caloso', 'o arco no meio, por cima das outras peças'), ta=('Tálamo', 'a peça oval no centro, debaixo do arco'), hi=('Hipocampo', 'a peça comprida e curva, por baixo do centro'), am=('Amígdala', 'a peça pequena, à frente da comprida e curva'), cb=('Cerebelo', 'em baixo, atrás'), tr=('Tronco cerebral', 'em baixo, ao centro, a descer para a medula')),
 'cer-cima': dict(fe=('Lobo frontal esquerdo', 'à frente, do lado esquerdo da pessoa'), fd=('Lobo frontal direito', 'à frente, do lado direito da pessoa'), me=('Córtex motor esquerdo', 'a faixa que atravessa o meio, do lado esquerdo da pessoa'), md=('Córtex motor direito', 'a faixa que atravessa o meio, do lado direito da pessoa'), oe=('Lobo occipital esquerdo', 'na ponta de trás, do lado esquerdo da pessoa'), od=('Lobo occipital direito', 'na ponta de trás, do lado direito da pessoa')),
 'neuronio': dict(de=('Dendrites', 'os ramos finos à volta da parte redonda'), co=('Corpo celular', 'a parte redonda, com uma bola escura no centro'), ax=('Axónio', 'o prolongamento comprido que sai da parte redonda'), mi=('Bainha de mielina', 'os troços grossos que envolvem o prolongamento comprido'), no=('Nós de Ranvier', 'os intervalos destapados entre os troços grossos'), te=('Terminais do axónio', 'as pontas arredondadas, na extremidade')),
 'sinapse': dict(pr=('Terminal que envia', 'a peça de cima, por dentro'), ve=('Vesículas', 'as bolsas redondas, dentro da peça de cima'), rc=('Transportador de recaptação', 'o canal na membrana de cima, à direita'), fe=('Fenda sináptica', 'o espaço entre as duas peças'), re=('Recetores', 'os encaixes na membrana da peça de baixo'), po=('Neurónio que recebe', 'a peça de baixo, por dentro')),
}
JUNTA = {'neuronio': {'ax': ('mi', 'no')}}   # uma zona que é a soma de outras
# posição do número (e ponta da linha), quando o meio da zona não serve
N = {
 'cer-areas': dict(pf=(15, 30), we=(66, 66, 68.5, 51), mo=(45.5, 33), so=(58, 20)), 'cer-cima': dict(oe=(24, 93, 36, 95), od=(76, 93, 64, 95)),
 'cer-dentro': dict(cc=(40, 21, 44, 34.5), ta=(63, 33, 56, 47), hi=(47, 75, 47, 60), am=(28, 72, 36.5, 59), tr=(59, 90)),
 'neuronio': dict(de=(16, 13, 21, 24), co=(28.5, 80, 28, 53), ax=(56, 20, 56, 43), mi=(56, 20, 56, 43), no=(67, 78, 63.6, 53), te=(93, 82, 92, 60)),
 'sinapse': dict(ve=(15, 22, 33, 31), rc=(93, 40, 80, 46), fe=(9, 53.5, 19, 53.5), re=(91, 63, 77, 61), pr=(52, 7), po=(50, 82)),
}
def contorno(m, w, maior=False):
    m = cv2.morphologyEx(m, cv2.MORPH_CLOSE, np.ones((7, 7), np.uint8)); L, _ = cv2.findContours(m, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE); L = sorted(L, key=cv2.contourArea, reverse=True); L = [c for c in L if cv2.contourArea(c) > max(40, cv2.contourArea(L[0]) * .03)][:1 if maior else 24]
    return ''.join('M' + 'L'.join(f'{int(x)} {int(y)}' for x, y in cv2.approxPolyDP(c, w * .0022, True)[:, 0]) + 'Z' for c in L)
def meio(m): d = cv2.distanceTransform(cv2.copyMakeBorder(m, 1, 1, 1, 1, cv2.BORDER_CONSTANT), cv2.DIST_L2, 5); y, x = np.unravel_index(d.argmax(), d.shape); return [int(x) - 1, int(y) - 1]
if __name__ == '__main__':
    pasta = sys.argv[1] + '/'; T = json.load(open(J, encoding='utf8')) if os.path.exists(J) else {}
    for f, Z in F.items():
        im = Image.open(pasta + f + '.png').convert('RGBA'); w, h = im.size; q = Image.new('RGBA', im.size, FUNDO); q.alpha_composite(im); q.convert('RGB').save(R + f'comum/obras/{f}.webp', quality=88, method=6)
        M = np.array(Image.open(pasta + f + '-mapa.png').convert('RGB')).astype(int); C = json.load(open(pasta + f + '-mapa.json')); masc = {k: (np.abs(M - np.array(c)).sum(2) < 24).astype(np.uint8) * 255 for k, c in C.items()}
        for k, L in JUNTA.get(f, {}).items(): masc[k] = np.maximum.reduce([masc[x] for x in L])
        if f == 'cer-areas': yy, xx = np.mgrid[:h, :w]; masc['pf'][((xx / w - .05) / .2) ** 2 + ((yy / h - .33) / .45) ** 2 > 1] = 0   # o córtex pré-frontal é só a parte da frente do lobo
        if f == 'sinapse': m = np.zeros((h, w), np.uint8); m[int(h * .497):int(h * .572), int(w * .14):int(w * .88)] = 255; m[masc['re'] > 0] = 0; m[masc['rc'] > 0] = 0; masc['fe'] = m
        T[f + '.webp'] = {}
        for k, x in Z.items():
            n = N.get(f, {}).get(k); c = [round(n[0] * w / 100), round(n[1] * h / 100)] if n else meio(masc[k]); T[f + '.webp'][k] = {'n': x[0], 'o': x[1], 'c': c, 'd': contorno(masc[k], w), **({'l': [round(n[2] * w / 100), round(n[3] * h / 100)]} if n and len(n) > 2 else {})}
        print(f, w, h, os.path.getsize(R + f'comum/obras/{f}.webp') // 1024, 'KB', {k: len(v['d']) for k, v in T[f + '.webp'].items()})
    json.dump(T, open(J, 'w', encoding='utf8'), ensure_ascii=False, indent=0)
