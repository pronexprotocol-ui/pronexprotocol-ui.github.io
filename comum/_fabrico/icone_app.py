# PRONEX · o ícone da app e o do separador do navegador (27-12-2026).
#   O logótipo é sempre o verdadeiro (comum/logo.webp), nunca redesenhado, com espaço livre à volta. O que muda é a festa de cor por trás dele.
#   python3 icone_app.py [pasta]   → sem pasta, escreve comum/marca/ e favicon.ico
import sys, os, math
from PIL import Image
import cairocffi as cairo, numpy as np
AQUI = os.path.dirname(os.path.abspath(__file__)); RAIZ = os.path.join(AQUI, '../..'); LOGO = Image.open(RAIZ + '/comum/logo.webp').convert('RGBA'); LOGO = LOGO.crop(LOGO.getchannel('A').point(lambda v: 255 if v > 8 else 0).getbbox())
C = dict(azul='#5B7CFF', noite='#0A0F2C', sol='#FFCC33', coral='#FF7F66', menta='#35D6A4', rosa='#FF8CC6', roxo='#8A6BFF', branco='#FFFFFF')
def rgb(h): h = C.get(h, h).lstrip('#'); return [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
def tela(n): s = cairo.ImageSurface(cairo.FORMAT_ARGB32, n, n); c = cairo.Context(s); c.scale(n / 100, n / 100); return s, c
def imagem(s): a = np.ndarray((s.get_height(), s.get_width(), 4), np.uint8, bytearray(s.get_data())); a = a[..., [2, 1, 0, 3]].astype(np.float32); k = a[..., 3:] / 255; a[..., :3] = np.where(k > 0, a[..., :3] / np.maximum(k, 1e-4), 0); return Image.fromarray(np.clip(a, 0, 255).astype(np.uint8), 'RGBA')
def rr(c, x, y, l, h, r):
    c.new_sub_path(); c.arc(x + l - r, y + r, r, -math.pi / 2, 0); c.arc(x + l - r, y + h - r, r, 0, math.pi / 2); c.arc(x + r, y + h - r, r, math.pi / 2, math.pi); c.arc(x + r, y + r, r, math.pi, 1.5 * math.pi); c.close_path()
def cartas(c, lado, r):
    """quatro cartões de cor, rodados uns por cima dos outros, e um branco à frente: um por cada parte da app"""
    for a, k in ((66, 'roxo'), (44, 'menta'), (22, 'coral'), (0, 'sol')):
        c.save(); c.translate(50, 50); c.rotate(math.radians(a - 12)); rr(c, -lado / 2, -lado / 2, lado, lado, r); c.set_source_rgb(*rgb(k)); c.fill(); c.restore()
def catavento(c, n=10, volta=.62):
    """um cata-vento de cores sólidas que parece estar a rodar por trás do escudo"""
    k = ['sol', 'coral', 'menta', 'roxo', 'rosa'] if n % 5 == 0 else ['sol', 'coral', 'menta', 'roxo', 'rosa', 'azul']; P = 40
    borda = lambda a: [(50 + 82 * q / P * math.cos(a + volta * (q / P) ** 1.15), 50 + 82 * q / P * math.sin(a + volta * (q / P) ** 1.15)) for q in range(P + 1)]
    for i in range(n):
        a = 2 * math.pi * i / n - math.pi / 2 - volta * .62; b = a + 2 * math.pi / n + .006; A, B = borda(a), borda(b); c.move_to(50, 50); [c.line_to(*q) for q in A]; m = (a + b) / 2 + volta; c.line_to(50 + 100 * math.cos(m), 50 + 100 * math.sin(m)); [c.line_to(*q) for q in B[::-1]]; c.close_path(); c.set_source_rgb(*rgb(k[i % len(k)])); c.fill()
def disco(c, r, cor='branco', x=50, y=50): c.arc(x, y, r, 0, 7); c.set_source_rgb(*rgb(cor)); c.fill()
def com_logo(im, alto, cy=.5):
    n = im.width; h = int(n * alto); l = LOGO.resize((int(h * LOGO.width / LOGO.height), h), Image.LANCZOS); q = Image.new('RGBA', im.size); q.paste(l, ((n - l.width) // 2, int(n * cy - h / 2))); return Image.alpha_composite(im, q)
def icone(n, qual='catavento', folga=1.0):
    S = 1024; s, c = tela(S); c.set_source_rgb(*rgb('azul')); c.paint(); c.translate(50, 50); c.scale(folga, folga); c.translate(-50, -50)
    if qual == 'cartas': cartas(c, 66, 17); disco(c, 31.5)
    elif qual == 'catavento': catavento(c); disco(c, 36.5)
    elif qual == 'quartos':
        for (x, y), k in zip(((0, 0), (50, 0), (0, 50), (50, 50)), ('sol', 'coral', 'menta', 'roxo')): c.rectangle(x - 60 * (x == 0), y - 60 * (y == 0), 110, 110); c.set_source_rgb(*rgb(k)); c.fill()
        disco(c, 37)
    im = com_logo(imagem(s), {'cartas': .50, 'catavento': .555, 'quartos': .56}[qual] * folga, .497); return im.resize((n, n), Image.LANCZOS)
def redondo(im, r=.225): n = im.width; s, c = tela(n * 2); rr(c, 0, 0, 100, 100, r * 100); c.set_source_rgb(1, 1, 1); c.fill(); m = imagem(s).getchannel('A').resize((n, n), Image.LANCZOS); im = im.copy(); im.putalpha(m); return im
def separador(n): q = Image.new('RGBA', (960, 960)); h = 940; l = LOGO.resize((int(h * LOGO.width / LOGO.height), h), Image.LANCZOS); q.paste(l, ((960 - l.width) // 2, 10)); return q.resize((n, n), Image.LANCZOS)   # só o logótipo, a encher o quadrado, sem fundo
if __name__ == '__main__':
    if len(sys.argv) > 1:
        D = sys.argv[1]; S = Image.new('RGB', (1500, 640), (233, 236, 250)); x = 10
        for q in ('catavento', 'cartas', 'quartos'): i = redondo(icone(400, q)); S.paste(i, (x, 10), i); j = redondo(icone(120, q)); S.paste(j, (x, 430), j); j = redondo(icone(60, q)); S.paste(j, (x + 140, 430), j); x += 440
        for k, n in enumerate((16, 32, 48)): f = separador(n); S.paste(f, (1340, 20 + k * 60), f); f = f.resize((n * 3, n * 3), 0); S.paste(f, (1340, 220 + sum((16, 32, 48)[:k]) * 3), f)
        S.save(D + '/opcoes.png')
    else:
        M = RAIZ + '/comum/marca/'; g = icone(1024)
        for n in (192, 512): redondo(g.resize((n, n), Image.LANCZOS)).save(f'{M}icone-{n}.png', optimize=True)
        g.convert('RGB').resize((180, 180), Image.LANCZOS).save(M + 'icone-180.png', optimize=True); g.convert('RGB').resize((512, 512), Image.LANCZOS).save(M + 'mascara-512.png', optimize=True)   # o iPhone e o Android cortam os cantos à maneira deles: a cor vai até à borda e o logótipo fica dentro da zona segura
        for n in (32, 48, 96): separador(n).save(f'{M}favicon-{n}.png', optimize=True)
        for f in ('/favicon.ico', '/fonte/favicon.ico'): separador(48).save(RAIZ + f, sizes=[(16, 16), (32, 32), (48, 48)], append_images=[separador(16), separador(32)])
        print('ícones escritos')
