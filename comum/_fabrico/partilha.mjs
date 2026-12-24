/* PRONEX · comum/_fabrico/partilha.mjs — a imagem que aparece quando alguém partilha uma ligação (fonte/imagens/og-9.jpg e og-9-en.jpg, 1200 × 630).
   Uso: node comum/_fabrico/partilha.mjs   (com o servidor local na porta 8000); depois constrói-se o site. */
import { createRequire } from 'node:module'; import path from 'node:path';
const RAIZ = path.resolve(path.dirname(new URL(import.meta.url).pathname), '../..'), { chromium } = createRequire(RAIZ + '/.github/pronex/app/')('playwright-core');
const b = await chromium.launch({ executablePath: process.env.PW_EXE || '/usr/bin/google-chrome' }), p = await b.newPage({ viewport: { width: 1200, height: 630 } });
for (const [n, t] of [['og-9', 'A tua ideia ganha forma'], ['og-9-en', 'Your idea takes shape']]) {
  await p.goto('http://localhost:8000/comum/_fabrico/anuncios/palco.html');
  await p.setContent(`<!DOCTYPE html><base href="http://localhost:8000/"><link rel="stylesheet" href="/comum/estilo.css"><link rel="stylesheet" href="/style.css"><style>body{margin:0;width:1200px;height:630px;background:#5B7CFF;color:#0A0F2C;position:relative;overflow:hidden}h1{position:absolute;left:70px;bottom:62px;width:520px;margin:0;font:800 92px/.94 var(--titulo);letter-spacing:-.035em;text-transform:uppercase}img.c{position:absolute;right:-18px;top:62px;width:660px}.m{position:absolute;left:70px;top:58px;display:flex;align-items:center;gap:18px;font:800 40px/1 var(--titulo)}.m img{height:76px}</style><div class="m"><img src="/comum/logo-p.webp">PRONEX</div><h1>${t}</h1><img class="c" src="/comum/cena/g/63.webp">`, { waitUntil: 'networkidle' });
  await p.waitForTimeout(300); await p.screenshot({ path: `${RAIZ}/fonte/imagens/${n}.jpg`, type: 'jpeg', quality: 86 }); console.log(n); }
await b.close();
