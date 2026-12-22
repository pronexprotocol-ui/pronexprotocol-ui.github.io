// acoes.mjs <modelo.json> <saida.json> [imagens por segundo] — todas as animações do Nex, peça a peça, para o ficheiro do Blender (acoes_blend.py)
import { createRequire } from 'node:module'; const require = createRequire(new URL('../../../.github/pronex/app/', import.meta.url)); const { chromium } = require('playwright-core'); import { writeFileSync } from 'node:fs';
const [mod, sai, fps = '30'] = process.argv.slice(2);
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] }), p = await b.newPage(); p.on('pageerror', e => console.log('ERRO', e.message)); await p.goto('http://localhost:8210/estudio.html');
const R = await p.evaluate(async ([mod, F]) => {
  const M = PXNEX.dar(await (await fetch(mod)).json()), I = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1], cur = a => a && Array.from(a, x => Math.round(x * 1e5) / 1e5), A = [];
  for (const [k, g] of Object.entries(PXNEX.GESTOS)) { const n = Math.round(g.d * F), D = n / F, T = [], P = {}; M.partes.forEach(q => P[q.n] = []);
    for (let i = 0; i <= n; i++) { const q = PXNEX.pose({ t: i / F, acao: k, desde: 0, ciclo: D, yaw: 0 }); T.push(cur(q.T)); M.partes.forEach(z => { const l = q.pose[z.n]; P[z.n].push(l === null ? 0 : cur(l || I)); }); }
    A.push({ k, nome: g.n, cat: g.c, d: D, n, l: g.l ? 1 : 0, T, P }); }
  return { fps: F, partes: M.partes.map(q => ({ n: q.n, e: q.e, p: q.p })), acoes: A }; }, [mod, +fps]);
writeFileSync(sai, JSON.stringify(R)); console.log(R.acoes.length, 'animações', R.partes.length, 'peças'); await b.close();
