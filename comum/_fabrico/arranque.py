"""Imagens que o iPhone e o iPad mostram enquanto a app abre: fundo liso da 8.0, logótipo e nome.
   python3 comum/_fabrico/arranque.py        escreve comum/abertura/arranque-<largura>x<altura>.png (os tamanhos são os que o index.html pede)"""
import os, re
from PIL import Image, ImageDraw, ImageFont
from fontTools.ttLib import TTFont
AQUI = os.path.dirname(os.path.abspath(__file__)); RAIZ = os.path.join(AQUI, '..', '..')
FUNDO, TEXTO = (21, 24, 30), (241, 243, 247)
ttf = '/tmp/exo-nome.ttf'; f = TTFont(os.path.join(RAIZ, 'comum/letras/exo-2-nome.woff2')); f.flavor = None; f.save(ttf)
logo = Image.open(os.path.join(RAIZ, 'comum/logo.webp')).convert('RGBA')
for w, h in sorted({tuple(map(int, m)) for m in re.findall(r'arranque-(\d+)x(\d+)\.', open(os.path.join(RAIZ, 'pronex_study/index.html')).read())}):
    im = Image.new('RGB', (w, h), FUNDO); L = round(min(w, h) * .26); g = logo.resize((L, round(L * logo.height / logo.width)), Image.LANCZOS)
    im.paste(g, ((w - g.width) // 2, h // 2 - round(g.height * .78)), g)
    t = ImageFont.truetype(ttf, round(L * .3)); d = ImageDraw.Draw(im); b = d.textbbox((0, 0), 'PRONEX', font=t)
    d.text(((w - b[2] + b[0]) // 2 - b[0], h // 2 + round(g.height * .36)), 'PRONEX', font=t, fill=TEXTO)
    im.quantize(200, dither=Image.Dither.NONE).save(os.path.join(RAIZ, f'comum/abertura/arranque-{w}x{h}.png'))
    print(w, h, os.path.getsize(os.path.join(RAIZ, f'comum/abertura/arranque-{w}x{h}.png')) // 1024, 'KB')
