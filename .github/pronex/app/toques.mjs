/* Um toque tem de contar sempre, mesmo que cheguem dados da rede enquanto o dedo está no ecrã.
   Põe o dedo num botão, manda a app desenhar tudo outra vez (é o que faz uma mensagem nova), levanta o dedo e confirma que o botão respondeu.
   Confirma também que não há chamadas a funções que não existem num módulo (era o caso de «Falta alguém para competir contigo?»).
   PW_EXE=/usr/bin/google-chrome node .github/pronex/app/toques.mjs */
import { chromium } from 'playwright-core'; import { createServer } from 'node:http'; import { readFile } from 'node:fs/promises'; import { readFileSync } from 'node:fs'; import { extname, join, normalize } from 'node:path'; import { fileURLToPath } from 'node:url';
process.on('unhandledRejection', e => { console.log('::error title=Toques::' + String(e && e.message || e).slice(0, 900)); process.exit(1); }); process.on('uncaughtException', e => { console.log('::error title=Toques::' + String(e && e.message || e).slice(0, 900)); process.exit(1); });
const RAIZ = fileURLToPath(new URL('../../../', import.meta.url)), TIPO = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.png': 'image/png', '.woff2': 'font/woff2' };
const srv = createServer(async (q, r) => { try { let p = normalize(decodeURIComponent(new URL(q.url, 'http://x').pathname)); if (p.endsWith('/')) p += 'index.html'; const b = await readFile(join(RAIZ, p)); r.writeHead(200, { 'content-type': TIPO[extname(p)] || 'application/octet-stream' }); r.end(b); } catch (e) { r.writeHead(404); r.end(); } });
await new Promise(ok => srv.listen(0, '127.0.0.1', ok)); const BASE = 'http://127.0.0.1:' + srv.address().port + '/';
const dados = n => { const j = JSON.parse(readFileSync(new URL('dados-antigos/' + n, import.meta.url), 'utf8')); return j.localStorage || j; };
const VERSAO = (readFileSync(join(RAIZ, 'pronex_study/index.html'), 'utf8').match(/\?v=(\d+\.\d+\.\d+)/) || [])[1];   // sem isto abria «O que há de novo» por cima
const D = { ...dados('study-1.48.0.json'), ...dados('freelancer-0.22.0.json'), 'pronex-link-modo': 'demo', 'x8-inst': '1', 'ps-ver': VERSAO, 'x30-video': '1', 'x30-foco': 'psicologia', 'x93-guia': JSON.stringify({ v: { marca: 1, estudar: 1, trabalhos: 1 }, t: { site: 1, study: 1, freelancer: 1 } }) };
let maus = 0; const ver = (ok, t) => { console.log((ok ? 'ok    ' : 'FALHA ') + t); if (!ok) { maus++; if (process.env.GITHUB_ACTIONS) console.log('::error title=Toques::' + t); } };
const b = await chromium.launch(process.env.PW_EXE ? { executablePath: process.env.PW_EXE } : { channel: 'chrome' }), c = await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, serviceWorkers: 'block', locale: 'pt-PT' });
await c.route(u => u.hostname !== '127.0.0.1', r => r.abort()); await c.route(/config\.js/, r => r.fulfill({ contentType: 'text/javascript', body: '' }));
await c.addInitScript(d => { sessionStorage.setItem('pronex-splash', '1'); for (const k in d) if (localStorage.getItem(k) === null) localStorage.setItem(k, typeof d[k] === 'string' ? d[k] : JSON.stringify(d[k])); }, D);
const p = await c.newPage(), cdp = await c.newCDPSession(p);
const abre = async u => { await p.goto('about:blank'); await p.goto(BASE + u); await p.waitForFunction(() => document.querySelectorAll('button').length > 6); await p.waitForTimeout(1100); };
/* Com o rato (e no Safari do iPhone) o clique só conta se o botão que recebeu o dedo ainda lá estiver quando ele levanta. */
async function toca(sel, desenha, prova, nome, rato) {
  const e = p.locator(sel).first(); await e.evaluate(e => e.scrollIntoView({ block: 'center', behavior: 'instant' })); await p.waitForTimeout(400); const r = await e.boundingBox(), P = { x: r.x + r.width / 2, y: r.y + Math.min(r.height / 2, 60) };
  if (rato) { await p.mouse.move(P.x, P.y); await p.mouse.down(); await p.waitForTimeout(50); await p.evaluate(desenha); await p.waitForTimeout(40); await p.mouse.up(); }
  else { await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [P] }); await p.waitForTimeout(50); await p.evaluate(desenha); await p.waitForTimeout(40); await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); }
  await p.waitForTimeout(700);
  ver(await p.evaluate(prova), nome);
}
const modulos = async nome => { const js = await p.evaluate(() => Promise.all([...document.scripts].filter(s => s.src && s.src.startsWith(location.origin)).map(s => fetch(s.src).then(r => r.text())))), usos = new Set(); for (const t of js) for (const m of t.matchAll(/(?<![\w$.'"])([A-Z][A-Z0-9]{2,8}|px[A-Z]\w+)\.([a-zA-Z_]\w*)(?=\()/g)) usos.add(m[1] + '.' + m[2]);
  const falta = await p.evaluate(l => l.filter(k => { const [o, m] = k.split('.'); try { const v = (0, eval)(o); return v && (typeof v === 'object' || typeof v === 'function') && !(m in Object(v)); } catch (e) { return false; } }), [...usos]); ver(!falta.length, nome + ': nenhuma chamada a uma função que não existe' + (falta.length ? ' (' + falta.join(', ') + ')' : '') + ' [' + usos.size + ' vistas]'); };
await abre('pronex/#ranking'); await modulos('Estudar');
await toca('#x20-inv', () => renderComm(), () => !!document.querySelector('.x13qr'), 'Ranking: «Falta alguém para competir contigo?» abre o código QR, mesmo com o ecrã a redesenhar-se a meio do toque');
await abre('pronex/#hoje'); await toca('#v-home .pxb1, #v-home .x8p', () => { renderChrome(); renderHome(); }, () => view !== 'home' || !!document.querySelector('.x11sh,.x8sheet'), 'O meu estudo: o botão principal responde a meio de um desenho novo');
await abre('pronex/#nex'); await p.locator('.pxenv').first().tap(); await p.waitForTimeout(150); ver(await p.evaluate(() => document.activeElement.id === 'tu-in'), 'Nex: enviar sem texto leva à caixa de escrever');
await abre('pronex_link/#pedidos'); await modulos('Trabalhos');
await toca('#vista [data-a="ver-pedido"]', () => desenhar(), () => !!NAV.sub || !!document.querySelector('dialog[open],.folha'), 'Pedidos: abrir um pedido a meio de um desenho novo');
// com o rato
await abre('pronex/#hoje'); await toca('#v-home .pxb1, #v-home .x8p', () => { renderChrome(); renderHome(); }, () => view !== 'home' || !!document.querySelector('.x11sh,.x8sheet'), 'O meu estudo, com o rato: o botão principal responde a meio de um desenho novo', true);
await abre('pronex_link/#pedidos'); await toca('#vista [data-a="ver-pedido"]', () => desenhar(), () => !!NAV.sub || !!document.querySelector('dialog[open],.folha'), 'Pedidos, com o rato: abrir um pedido a meio de um desenho novo', true);
// no site: se a rede falhar quando se toca num botão, ele avisa e o toque seguinte já funciona
await p.goto('about:blank'); let falha = true; await p.route(/comum\/(icones|procurar|menu)\.js/, r => falha ? r.abort() : r.continue()); await p.goto(BASE + 'servicos.html'); await p.waitForTimeout(900);
await p.locator('.pxh [data-pxa="procurar"]').first().tap(); await p.waitForTimeout(700); ver(/Sem ligação/.test(await p.evaluate(() => (document.querySelector('.avisa:not(.foi)') || {}).textContent || '')), 'Site: sem rede, o botão de procurar diz o que se passa');
falha = false; await p.locator('.pxh [data-pxa="procurar"]').first().tap(); await p.waitForTimeout(1200); ver(await p.evaluate(() => !!document.querySelector('dialog[open]')), 'Site: com a rede de volta, o mesmo botão abre a pesquisa');
await b.close(); srv.close(); console.log(maus ? maus + ' falha(s)' : 'Todos os toques contam.'); process.exit(maus ? 1 : 0);
