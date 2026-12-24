/* PRONEX · comum/_fabrico/arranque.mjs — as imagens que o iPhone e o iPad mostram enquanto a app abre (comum/marca/arranque-LxA.png).
   São o primeiro instante da abertura (comum/estilo.css, .pxs): a cor da marca e o logótipo, no mesmo sítio, para não haver salto.
   Uso: node comum/_fabrico/arranque.mjs   (com o servidor local na porta 8000) */
import { createRequire } from 'node:module'; import { readFileSync } from 'node:fs'; import path from 'node:path';
const RAIZ = path.resolve(path.dirname(new URL(import.meta.url).pathname), '../..'), { chromium } = createRequire(RAIZ + '/.github/pronex/app/')('playwright-core');
const html = readFileSync(RAIZ + '/pronex_study/index.html', 'utf8'), L = [...html.matchAll(/device-width: (\d+)px\) and \(device-height: (\d+)px\) and \(-webkit-device-pixel-ratio: (\d)\)[^>]*arranque-(\d+x\d+)\.png/g)];
const b = await chromium.launch({ executablePath: process.env.PW_EXE || '/usr/bin/google-chrome' });
for (const [, w, h, d, n] of L) { const c = await b.newContext({ viewport: { width: +w, height: +h }, deviceScaleFactor: +d }), p = await c.newPage(); await p.goto('http://localhost:8000/comum/_fabrico/anuncios/palco.html');
  await p.setContent(`<!DOCTYPE html><base href="http://localhost:8000/"><link rel="stylesheet" href="/comum/estilo.css"><body><div class="pxs" id="pxs"><img class="pxs-f" src="/comum/logo-p.webp" width="87" height="128" alt=""><b class="pxs-n">PRONEX</b><span class="pxs-b"></span></div><style>.pxs-f{animation:none!important;opacity:1!important;transform:none!important}.pxs-n,.pxs-b{visibility:hidden}</style>`, { waitUntil: 'networkidle' });
  await p.screenshot({ path: `${RAIZ}/comum/marca/arranque-${n}.png` }); await c.close(); console.log(n); }
await b.close();
