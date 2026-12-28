/* PRONEX · comum/_fabrico/ecras.mjs — as fotografias da app para a janela de instalação e para as lojas (comum/marca/ecra-*.png).
   Usa dados de demonstração, nunca contas verdadeiras.   Uso: node comum/_fabrico/ecras.mjs   (com o servidor local na porta 8000) */
import { createRequire } from 'node:module'; import { readFileSync } from 'node:fs'; import path from 'node:path';
const RAIZ = path.resolve(path.dirname(new URL(import.meta.url).pathname), '../..'), { chromium } = createRequire(RAIZ + '/.github/pronex/app/')('playwright-core');
const sem = n => { const j = JSON.parse(readFileSync(RAIZ + '/.github/pronex/app/dados-antigos/' + n, 'utf8')); return j.localStorage || j; };
const DADOS = { ...sem('study-1.48.0.json'), ...sem('freelancer-0.22.0.json'), 'pronex-link-modo': 'demo', 'x8-inst': '1', 'x30-video': '1', 'x30-foco': 'psicologia', 'pronex-tema-comum': 'escuro' };
const b = await chromium.launch({ executablePath: process.env.PW_EXE || '/usr/bin/google-chrome' });
for (const [n, u, w, h, f] of [['estudar', 'pronex/', 390, 844], ['exercicio', 'pronex/', 390, 844, () => { document.querySelector('#fc-go').click(); setTimeout(() => (document.querySelector('#xd-cgo') || document.body).click(), 900); }], ['trabalhos', 'pronex_link/#trabalhos', 390, 844], ['computador', 'pronex/', 1280, 720]]) {
  const c = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 2, serviceWorkers: 'block', reducedMotion: 'reduce', locale: 'pt-PT' }); await c.route(/config\.js(\?|$)/, r => r.fulfill({ contentType: 'text/javascript', body: '' })); await c.route(x => x.hostname !== 'localhost', r => r.abort());
  await c.addInitScript(d => { sessionStorage.setItem('pronex-splash', '1'); for (const k in d) if (localStorage.getItem(k) === null) localStorage.setItem(k, typeof d[k] === 'string' ? d[k] : JSON.stringify(d[k])); }, DADOS);
  const p = await c.newPage(); await p.goto('http://localhost:8000/' + u); await p.waitForTimeout(2500); if (f) { await p.evaluate(f); await p.waitForTimeout(3000); }
  await p.evaluate(() => document.querySelectorAll('#demo,.nsheet,.nsheet-bg,.x8sheet,.x8sheet-bg').forEach(e => e.remove())); await p.screenshot({ path: `${RAIZ}/comum/marca/ecra-${n}.png` }); await c.close(); console.log(n); }
await b.close();
