/* O que mexe tem de ser fluido e acabar no sítio.
   - as imagens da cena do Início (87) e da peça que roda (108) estão todas lá;
   - no fim do deslizar, cada cartão fica direito, inteiro e opaco; a barra de cima recolhe sem mexer na altura de nada;
   - o Nex desenha-se fora da linha principal, para não prender a página;
   - as legendas têm uma barra de cor sólida só para elas, por baixo da imagem do vídeo, com a linha guia na palavra que se ouve;
   - a primeira entrada lê-se e explica o que falta.
   PW_EXE=/usr/bin/google-chrome node .github/pronex/app/movimento.mjs */
import { chromium } from 'playwright-core'; import { createServer } from 'node:http'; import { readFile } from 'node:fs/promises'; import { readdirSync } from 'node:fs'; import { extname, join, normalize } from 'node:path'; import { fileURLToPath } from 'node:url';
process.on('unhandledRejection', e => { console.log('::error title=Movimento::' + String(e && e.message || e).slice(0, 900)); process.exit(1); }); process.on('uncaughtException', e => { console.log('::error title=Movimento::' + String(e && e.message || e).slice(0, 900)); process.exit(1); });
const RAIZ = fileURLToPath(new URL('../../../', import.meta.url)), TIPO = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.png': 'image/png', '.woff2': 'font/woff2', '.mp4': 'video/mp4', '.vtt': 'text/vtt', '.mp3': 'audio/mpeg' };
const srv = createServer(async (q, r) => { try { let p = normalize(decodeURIComponent(new URL(q.url, 'http://x').pathname)); if (p.endsWith('/')) p += 'index.html'; const b = await readFile(join(RAIZ, p)), t = { 'content-type': TIPO[extname(p)] || 'application/octet-stream', 'accept-ranges': 'bytes' }, m = /bytes=(\d+)-(\d*)/.exec(q.headers.range || ''); if (m) { const a = +m[1], z = m[2] ? +m[2] : b.length - 1; r.writeHead(206, { ...t, 'content-range': `bytes ${a}-${z}/${b.length}` }); r.end(b.subarray(a, z + 1)); } else { r.writeHead(200, t); r.end(b); } } catch (e) { r.writeHead(404); r.end(); } });
await new Promise(ok => srv.listen(0, '127.0.0.1', ok)); const BASE = 'http://127.0.0.1:' + srv.address().port + '/';
let maus = 0; const ver = (ok, t) => { console.log((ok ? 'ok    ' : 'FALHA ') + t); if (!ok) { maus++; if (process.env.GITHUB_ACTIONS) console.log('::error title=Movimento::' + t); } };
const conta = d => readdirSync(join(RAIZ, d)).filter(f => f.endsWith('.webp')).length;
ver(conta('comum/cena/g') === 87 && conta('comum/cena/p') === 87, 'cena do Início até à 9.16: as imagens continuam lá, para quem tem a versão antiga aberta');
const gira = readdirSync(join(RAIZ, 'comum/objetos/gira')); ver(gira.filter(f => /^\d{3}\.webp$/.test(f)).length === 108, 'peça que roda: 108 imagens'); ver(gira.filter(f => /^\d\d\.webp$/.test(f)).length === 36, 'as 36 imagens que a versão 9.3 ainda pede continuam cá');
const b = await chromium.launch({ ...(process.env.PW_EXE ? { executablePath: process.env.PW_EXE } : { channel: 'chrome' }), args: ['--autoplay-policy=no-user-gesture-required'] });
const VISTO = JSON.stringify({ v: { marca: 1, estudar: 1, trabalhos: 1, comunidade: 1 }, t: { site: 1, study: 1, freelancer: 1 } });
async function nova(w, h, dados) { const c = await b.newContext({ viewport: { width: w, height: h }, isMobile: w < 700, hasTouch: w < 1000, serviceWorkers: 'block', locale: 'pt-PT' }); await c.route(u => u.hostname !== '127.0.0.1', r => r.abort()); await c.route(/config\.js/, r => r.fulfill({ contentType: 'text/javascript', body: '' })); await c.addInitScript(d => { sessionStorage.setItem('pronex-splash', '1'); for (const k in d) if (localStorage.getItem(k) === null) localStorage.setItem(k, d[k]); }, dados); const p = await c.newPage(); p.erros = []; p.on('pageerror', e => p.erros.push(e.message)); return p; }
for (const [w, h] of [[390, 844], [1280, 800]]) {
  const p = await nova(w, h, { 'x93-guia': VISTO }); await p.goto(BASE + 'index.html'); await p.waitForTimeout(900);
  const r = await p.evaluate(async () => {
    const S = '.par,.caso-t,.caso-l>.janela,.precos li,.passos17 li,.quem-t,.sec-c,.grelha>*,.obras3>*,.faq>details,.pxfl,.setor,.sec .pxfil,.convite,.rod-w', E = [...document.querySelectorAll(S)].filter(e => e.checkVisibility()), tortos = [], M = e => { const m = new DOMMatrix(getComputedStyle(e).transform), t = getComputedStyle(e), y = parseFloat((t.translate.split(' ')[1]) || 0) || 0, s = t.scale === 'none' ? 1 : parseFloat(t.scale); return { y: y + m.f, s }; };
    for (const e of E) { e.scrollIntoView({ block: 'center', behavior: 'instant' }); await new Promise(ok => requestAnimationFrame(() => requestAnimationFrame(ok))); const m = M(e), o = +getComputedStyle(e).opacity; if (Math.abs(m.y) > 1.5 || Math.abs(m.s - 1) > .01 || o < 1) tortos.push(e.className + ' y' + m.y.toFixed(1) + ' x' + m.s.toFixed(3) + ' o' + o); }
    return { n: E.length, tortos };
  });
  ver(r.n > 12 && !r.tortos.length, `Início ${w}px: as ${r.n} peças acabam direitas e inteiras` + (r.tortos.length ? ' · ' + r.tortos.slice(0, 4).join(' | ') : ''));
  const barra = await p.evaluate(() => getComputedStyle(document.querySelector('.pxh-b>.pxn')).transitionProperty); ver(!/height|all/.test(barra), `Barra de cima ${w}px: recolhe sem refazer a página (${barra})`);
  ver(!p.erros.length, `Início ${w}px: sem erros` + (p.erros.length ? ' · ' + p.erros[0] : '')); await p.context().close();
}
{ // o Nex fora da linha principal
  const p = await nova(390, 844, { 'x93-guia': VISTO }); let trabalhadores = 0; p.on('worker', () => { trabalhadores++; }); await p.goto(BASE + 'sobre.html'); await p.waitForTimeout(2600);
  ver(trabalhadores > 0 || !(await p.evaluate(() => !!HTMLCanvasElement.prototype.transferControlToOffscreen)), 'O Nex desenha-se fora da linha principal'); await p.context().close();
}
{ // legendas
  const p = await nova(390, 844, { 'x93-guia': VISTO }); await p.goto(BASE + 'pronex/'); await p.waitForFunction(() => window.pxVideo); await p.evaluate(() => { window.pxVideo({ nome: 'estudar', titulo: 'Estudar', dois: true }); }); await p.waitForTimeout(1500);
  if (await p.evaluate(() => !document.createElement('video').canPlayType('video/mp4; codecs="avc1.42E01E"'))) console.log('--    legendas: este navegador não lê os vídeos');
  else {
    const l = await p.evaluate(async () => { const v = document.querySelector('.pxt video'); for (let i = 0; i < 40 && v.readyState < 2; i++) await new Promise(ok => setTimeout(ok, 150)); const bt = [...document.querySelectorAll('.pxt button')].find(x => /legenda/i.test(x.getAttribute('aria-label') || x.innerText)); if (bt && bt.getAttribute('aria-pressed') === 'false') bt.click(); v.currentTime = 2.2; for (let i = 0; i < 40; i++) { await new Promise(ok => setTimeout(ok, 120)); const e = document.querySelector('.pxt .pxt-l'), f = e && e.firstChild; if (f && e.innerText.trim() && e.checkVisibility() && +getComputedStyle(f).opacity > .9 && e.querySelector('.guia')) { const a = e.getBoundingClientRect(), V = v.getBoundingClientRect(), s = getComputedStyle(e); return { fundo: s.backgroundColor, img: s.backgroundImage, fora: a.top >= V.bottom - 1 && f.getBoundingClientRect().bottom <= a.bottom, letra: parseFloat(s.fontSize), guia: e.querySelector('.guia').innerText, t: e.innerText }; } } return null; });
    ver(l && /^rgb\(/.test(l.fundo) && l.img === 'none' && l.fora && l.letra >= 18, 'Legendas: barra própria por baixo da imagem, com a linha guia' + (l ? ` («${l.t.trim().slice(0, 40)}», guia em «${l.guia}», letra ${l.letra})` : ' (não apareceram)'));
  } await p.context().close();
}
{ // a primeira entrada em Estudar
  const p = await nova(390, 844, { 'x93-guia': VISTO }); await p.goto(BASE + 'pronex/'); await p.waitForSelector('#x8onb button', { timeout: 20000 }); await p.waitForTimeout(500);
  const contraste = () => p.evaluate(() => { const L = c => { const [r, g, b] = c.match(/[\d.]+/g).map(Number).map(v => { v /= 255; return v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }); return .2126 * r + .7152 * g + .0722 * b; }, F = e => { for (; e; e = e.parentElement) { const c = getComputedStyle(e).backgroundColor; if (!/, 0\)|transparent/.test(c) && !/rgba\([^)]*,\s*0?\.\d+\)/.test(c)) return c; } return 'rgb(10,15,44)'; }, maus = []; for (const e of document.querySelectorAll('#x8onb :is(h1,h2,h3,p,button,b,span,label,a)')) { if (!e.checkVisibility() || ![...e.childNodes].some(n => n.nodeType === 3 && n.data.trim())) continue; const a = L(getComputedStyle(e).color), f = L(F(e)), k = (Math.max(a, f) + .05) / (Math.min(a, f) + .05); if (k < 4.5) maus.push(e.innerText.trim().slice(0, 30) + ' ' + k.toFixed(1)); } return maus; });
  let m = await contraste(); ver(!m.length, 'Estudar, primeiro ecrã: tudo se lê' + (m.length ? ' · ' + m.join(' | ') : ''));
  for (let i = 0; i < 4 && !(await p.locator('text=Aceitar e continuar').count()); i++) { const c = p.locator('#x8onb button').filter({ hasText: /Continuar|Vamos/ }).first(); if (!await c.count()) break; await c.tap(); await p.waitForTimeout(600); }
  if (await p.locator('text=Aceitar e continuar').count()) { m = await contraste(); ver(!m.length, 'Estudar, regras: tudo se lê' + (m.length ? ' · ' + m.join(' | ') : '')); await p.locator('text=Aceitar e continuar').first().tap(); await p.waitForTimeout(250); ver(/Falta marcar/.test(await p.locator('#x8onb').innerText()), 'Estudar, regras: o botão diz o que falta'); } else ver(false, 'Estudar: não cheguei às regras');
  await p.context().close();
}
// um aparelho com as animações desligadas: a PRONEX pergunta uma vez, e «Ligar» põe tudo a mexer
{ const c = await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, serviceWorkers: 'block', locale: 'pt-PT', reducedMotion: 'reduce' }); await c.route(u => u.hostname !== '127.0.0.1', r => r.abort()); await c.addInitScript(v => { sessionStorage.setItem('pronex-splash', '1'); sessionStorage.setItem('px-mov', '1'); if (!localStorage.getItem('x93-guia')) localStorage.setItem('x93-guia', v); }, VISTO); const p = await c.newPage(); await p.goto(BASE + 'index.html'); const q = await p.waitForSelector('.pxmov-s', { timeout: 9000 }).catch(() => null); ver(!!q, 'Animações desligadas no aparelho: a PRONEX pergunta se as quer ligar');
  if (q) { await Promise.all([p.waitForNavigation(), q.click()]); await p.waitForTimeout(2500); const n = await p.evaluate(() => [document.querySelectorAll('.pxmov').length, matchMedia('(prefers-reduced-motion: reduce)').matches]); ver(!n[0] && !n[1], 'Depois de «Ligar»: o site volta a mexer e a pergunta não se repete'); } await c.close(); }
await b.close(); srv.close(); console.log(maus ? maus + ' falha(s)' : 'Tudo mexe como deve.'); process.exit(maus ? 1 : 0);
