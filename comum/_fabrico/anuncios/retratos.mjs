// PRONEX · retratos da Rita e do Tomás para os avatares da app, tirados do mesmo desenho que aparece nos vídeos (gente.js)
// Correr na raiz do repositório: PW_EXE=… node comum/_fabrico/anuncios/retratos.mjs
import { createRequire } from 'node:module'; import { writeFileSync } from 'node:fs'; import { execFileSync } from 'node:child_process'; import path from 'node:path'; import os from 'node:os';
const { chromium } = createRequire(path.resolve('.github/pronex/app') + '/')('playwright-core');
const b = await chromium.launch({ executablePath: process.env.PW_EXE, args: ['--no-sandbox', '--allow-file-access-from-files'] }), p = await b.newPage(); await p.setContent('<meta charset="utf-8"><body></body>'); await p.addScriptTag({ path: 'comum/_fabrico/anuncios/gente.js' });
for (const [n, cor, gesto, e, dx, dy] of [['rita', '#FF9A52', 'mostrar', .92, 26, 44], ['tomas', '#5B7CFF', 'mostrar', .84, 51, 92]]) {
  const d = await p.evaluate(([n, cor, gesto, e, dx, dy]) => { const P = pxGente[n], c = document.createElement('canvas'); c.width = c.height = 640; const x = c.getContext('2d'), o = { gesto, t: 1, quadro: 'cara', x: 0, y: 0, w: 640, relogio: 1.2 }, O = P.instante(x, o), z = 640 / P.QUADROS.cara[2]; x.clearRect(0, 0, 640, 640); x.fillStyle = cor; x.fillRect(0, 0, 640, 640); o.w = 640 * e; const k = z * e; o.x = dx - O.C[0] * k; o.y = dy + (-777 - O.C[1]) * k; P.instante(x, o); return c.toDataURL('image/png'); }, [n, cor, gesto, e, dx, dy]);
  const f = path.join(os.tmpdir(), n + '-av.png'); writeFileSync(f, Buffer.from(d.split(',')[1], 'base64')); execFileSync('python3', ['-c', "import sys;from PIL import Image;Image.open(sys.argv[1]).convert('RGB').resize((320,320),Image.LANCZOS).save(sys.argv[2],quality=86,method=6)", f, 'comum/avatares/' + n + '.webp']);
}
await b.close();
