// PRONEX · imagens paradas do Kaizer em 2D, tiradas de comum/kz.js (para quem tem «menos movimento», para os vídeos de partilha e para o primeiro instante de cada página)
// Correr na raiz do repositório: node comum/_fabrico/kz.mjs      (precisa de Chrome em PW_EXE e de python3 com Pillow)
import { createRequire } from 'node:module'; import { execFileSync } from 'node:child_process'; import { mkdtempSync, writeFileSync, readdirSync, rmSync } from 'node:fs'; import path from 'node:path'; import os from 'node:os';
const { chromium } = createRequire(path.resolve('.github/pronex/app') + '/')('playwright-core'), FORA = path.resolve('comum/kz'), TMP = mkdtempSync(path.join(os.tmpdir(), 'kz-'));
// [gesto, quadro, sufixo, larguras]
const L = [...['parado', 'acenar', 'mostrar', 'apontar', 'certo', 'errado', 'pensar', 'falar', 'vitoria', 'coroa', 'desenhar', 'ler', 'procurar'].map(g => [g, 'meio', '', [480]]), ...['parado', 'acenar', 'mostrar', 'desenhar', 'ler', 'apontar', 'procurar', 'vitoria', 'coroa', 'andar'].map(g => [g, 'corpo', '-c', [360, 820]]), ['sentar', 'sentado', '', [420]], ['parado', 'cara', '-cara', [176]], ['mostrar', 'cara', '-cara', [176]], ['pensar', 'cara', '-cara', [176]]];
const b = await chromium.launch({ executablePath: process.env.PW_EXE, args: ['--no-sandbox', '--allow-file-access-from-files'] }), p = await b.newPage(); await p.goto('file://' + path.resolve('comum/_fabrico/anuncios/palco.html').replace('anuncios/palco.html', 'vazia.html')).catch(() => {}); await p.setContent('<meta charset="utf-8"><body></body>'); await p.addScriptTag({ path: 'comum/kz.js' });
for (const [g, q, s, W] of L) for (const [i, w] of W.entries()) { const url = await p.evaluate(([g, q, w]) => { const Q = pxKz.QUADROS[q], c = document.createElement('canvas'); c.width = w * 2; c.height = Math.round(w * 2 * Q[3] / Q[2]); const o = { gesto: g, t: pxKz.FOTO[g], quadro: q, x: 0, y: 0, w: w * 2, relogio: 1.2 }, x = c.getContext('2d'), O = pxKz.instante(x, o); if (q === 'cara') { const z = w * 2 / Q[2]; x.clearRect(0, 0, c.width, c.height); o.x = -O.C[0] * z; o.y = (-800 - O.C[1]) * z; pxKz.instante(x, o); } return c.toDataURL('image/png'); }, [g, q, w]); writeFileSync(path.join(TMP, g + s + (i ? '-g' : '') + '.png'), Buffer.from(url.split(',')[1], 'base64')); }
await b.close();
execFileSync('python3', ['-c', `
import sys,glob,os
from PIL import Image
for f in glob.glob(sys.argv[1]+'/*.png'):
    im=Image.open(f).convert('RGBA'); im=im.resize((im.width//2,im.height//2),Image.LANCZOS); im.save(os.path.join(sys.argv[2],os.path.basename(f)[:-4]+'.webp'),quality=84,method=6)
`, TMP, FORA]); rmSync(TMP, { recursive: true }); console.log(readdirSync(FORA).length + ' imagens em comum/kz/');
