// PRONEX · ensaio da imagem nova do site (9.17): quem chega de fora vê o trabalho no primeiro ecrã e um menu de uma linha; quem usa a app mantém o menu inteiro.
// Correr em .github/pronex/app:  node montra.mjs
import path from 'node:path'; import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright-core'; import { servir } from './servir.mjs';
const S = await servir(path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..')), b = await chromium.launch(process.env.PW_EXE ? { executablePath: process.env.PW_EXE } : { channel: 'chrome' }), erros = [];
const ok = (c, t, d) => { console.log((c ? '  ✓ ' : '  ✗ ') + t + (c || d === undefined ? '' : ' · ' + JSON.stringify(d))); if (!c) erros.push(t); };
const TAM = [['telemóvel pequeno', 320, 640], ['telemóvel estreito', 360, 740], ['telemóvel médio', 375, 667], ['telemóvel', 390, 844], ['tablet', 820, 1100], ['computador', 1366, 820], ['ecrã largo', 1920, 1000]];
const abre = async (W, H, tema, pag, dados) => {
  const c = await b.newContext({ viewport: { width: W, height: H }, serviceWorkers: 'block', reducedMotion: 'reduce', locale: 'pt-PT', hasTouch: W < 900 }); await c.route(u => u.hostname !== '127.0.0.1', r => r.abort());
  await c.addInitScript(d => { sessionStorage.setItem('pronex-splash', '1'); for (const k in d) localStorage.setItem(k, d[k]); }, { 'pronex-movimento': 'nao', 'pronex-tema-comum': tema, 'x93-guia': '{"estudar":1,"trabalhos":1,"comunidade":1,"volta":1}', ...dados });
  const p = await c.newPage(); p.on('pageerror', e => erros.push('erro na página: ' + e.message)); await p.goto(S.url + pag); await p.waitForFunction(() => window.PRONEX_OK, null, { timeout: 15000 }); await p.waitForTimeout(400); return p;
};
const medir = p => p.evaluate(() => {
  const V = s => [...document.querySelectorAll(s)].filter(e => e.checkVisibility() && e.getBoundingClientRect().width > 1), R = e => e.getBoundingClientRect(), barra = V('.pxh-b a,.pxh-b button'), L = barra.map(R);
  const marca = R(V('.pxh-b a[aria-label],.pxh-b a').sort((a, c) => R(a).left - R(c).left)[0]), outros = L.filter(r => r.left > marca.left + 1 && r.top < marca.bottom && r.bottom > marca.top);
  let choques = 0; L.forEach((a, i) => L.slice(i + 1).forEach(c => { if (Math.min(a.right, c.right) - Math.max(a.left, c.left) > 1 && Math.min(a.bottom, c.bottom) - Math.max(a.top, c.top) > 1) choques++; }));
  const j = document.querySelector('.montra .janela img');
  return { linhas: new Set(L.map(r => Math.round((r.top + r.bottom) / 2 / 12))).size, folga: Math.round(Math.min(...outros.map(r => r.left)) - marca.right), choques, baixo: V('.tabbar').length, app: V('.pxn-app').length, partes: V('.pxh a').filter(a => /Estudar|Trabalhos/.test(a.innerText)).length + V('.tabbar a').length, trabalho: j ? Math.round(innerHeight - R(j).top) : 0, pronta: !!(j && j.complete && j.naturalWidth), lado: document.documentElement.scrollWidth - innerWidth, h1: document.querySelectorAll('h1').length };
});
for (const [n, W, H] of TAM) for (const tema of ['escuro', 'claro']) {
  console.log(n + ', ' + tema); const p = await abre(W, H, tema, '/'), r = await medir(p);
  ok(r.pronta && r.trabalho >= (W < 360 ? 40 : 120), 'um site de um cliente vê-se no primeiro ecrã', r.trabalho);
  ok(r.linhas === 1 && !r.choques && !r.baixo && !r.partes, 'o menu é uma linha só, sem nada por cima de nada', r);
  ok(r.folga >= 12, 'nada aperta o logótipo', r.folga); ok(r.lado <= 0 && r.h1 === 1, 'a página cabe no ecrã e tem um só título principal', r);
  const a = await p.evaluate(() => [...document.querySelectorAll('.pxb1,.precos a,.pxn a')].filter(e => e.checkVisibility()).filter(e => e.getBoundingClientRect().height < 44).map(e => e.innerText.slice(0, 30))); ok(!a.length, 'os botões têm pelo menos 44 px de altura', a);
  const c = await p.evaluate(() => [...document.querySelectorAll('.precos li')].map(l => Math.round(l.querySelector('em').getBoundingClientRect().right))); ok(c.length === 6 && new Set(c).size === 1, 'os seis preços estão alinhados', c);
  await p.context().close();
  const q = await abre(W, H, tema, '/', { 'x30-foco': 'psicologia' }), u = await medir(q); ok(u.partes >= 2 && !u.app, 'quem já usa a app tem o menu inteiro', u); await q.context().close();
}
console.log('Ligações'); for (const pag of ['/', '/en/', '/servicos.html', '/en/services.html', '/portfolio.html', '/en/portfolio.html']) {
  const p = await abre(1366, 820, 'escuro', pag).catch(e => { ok(false, pag + ' não abriu', e.message.slice(0, 80)); return null; }); if (!p) continue;
  const m = await p.evaluate(async () => { const L = [...new Set([...document.querySelectorAll('main a[href],.pxh a[href],.rod a[href]')].map(a => a.href.split('#')[0]).filter(h => h.startsWith(location.origin)))], M = []; for (const h of L) { const r = await fetch(h); if (!r.ok) M.push(h); } const A = [...document.querySelectorAll('a[href^="#"]')].filter(a => a.hash.length > 1 && !document.getElementById(a.hash.slice(1))).map(a => a.hash); return [...M, ...A]; });
  ok(!m.length, pag + ': todas as ligações levam a algum lado', m); await p.context().close();
}
await b.close(); S.fechar(); console.log(erros.length ? erros.length + ' falha(s)\n' + [...new Set(erros)].join('\n') : 'O site de quem chega de fora está certo.'); process.exit(erros.length ? 1 : 0);
