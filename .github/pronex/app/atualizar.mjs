// PRONEX · passar de uma versão publicada para a nova (9.1)
// Abre o site, Estudar e Trabalhos numa versão antiga (tirada do git), deixa-as guardadas no aparelho, «publica» a versão nova por cima e confirma que,
// logo na primeira vez que a pessoa volta: a página é a nova · nada abre em branco · nunca se juntam ficheiros de duas versões · os dados continuam lá.
// Correr em .github/pronex/app:  node atualizar.mjs        (precisa das marcas site-v8.4 e site-v9.0.1 no git)
import { createServer } from 'node:http'; import { readFileSync, existsSync } from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url'; import { execFileSync } from 'node:child_process'; import { chromium } from 'playwright-core';
const AQUI = path.dirname(fileURLToPath(import.meta.url)), RAIZ = path.resolve(AQUI, '../../..'), PORTA = 8794, B = 'http://127.0.0.1:' + PORTA; let maus = 0;
const ok = (c, t) => { console.log((c ? '  ✓ ' : '  ✗ ') + t); if (!c) { maus++; console.log('::error title=Atualizar a app::' + t); } };
const PARA = process.env.PARA || '', NOVA = /const NUMERO = '([^']+)'/.exec(PARA ? execFileSync('git', ['show', PARA + ':pronex_study/sw.js'], { cwd: RAIZ }) : readFileSync(path.join(RAIZ, 'pronex_study/sw.js'), 'utf8'))[1];   // PARA=site-v9.0.1 ensaia a passagem para uma versão que já saiu
const TIPOS = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.webmanifest': 'application/manifest+json', '.png': 'image/png', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.json': 'application/json', '.mp3': 'audio/mpeg', '.jpg': 'image/jpeg', '.ico': 'image/x-icon' };
let versao = '', pedidos = []; const guardados = new Map();
const doGit = (v, p) => { const k = v + ':' + p; if (!guardados.has(k)) { let r = null; try { r = execFileSync('git', ['show', k], { cwd: RAIZ, maxBuffer: 64e6, stdio: ['ignore', 'pipe', 'ignore'] }); } catch (e) { /* não existia */ } guardados.set(k, r); } return guardados.get(k); };
const servidor = createServer((req, res) => {
  let p = decodeURIComponent(new URL(req.url, 'http://x').pathname); if (p.endsWith('/')) p += 'index.html'; p = p.slice(1); pedidos.push(p);
  if (p.endsWith('/config.js')) { res.writeHead(200, { 'content-type': TIPOS['.js'], 'cache-control': 'max-age=600' }); res.end('/* ensaio sem servidor */'); return; }
  const c = versao ? doGit(versao, p) : existsSync(path.join(RAIZ, p)) ? readFileSync(path.join(RAIZ, p)) : null;
  // a mesma regra do GitHub Pages: o navegador pode usar a cópia dele durante 10 minutos
  res.writeHead(c ? 200 : 404, { 'content-type': TIPOS[path.extname(p)] || 'application/octet-stream', 'cache-control': 'max-age=600' }); res.end(c || '');
});
await new Promise(r => servidor.listen(PORTA, '127.0.0.1', r));
const b = await chromium.launch(process.env.PW_EXE ? { executablePath: process.env.PW_EXE, headless: true } : { channel: 'chrome', headless: true });
const semente = f => { const j = JSON.parse(readFileSync(path.join(AQUI, 'dados-antigos', f), 'utf8')); return j.localStorage || j; }, DADOS = { ...semente('study-1.48.0.json'), ...semente('freelancer-0.22.0.json'), 'pronex-link-modo': 'demo', 'x8-inst': '1', 'x30-video': '1', 'x30-foco': 'hca' };
const ONDE = [['/', 'site'], ['/pronex/', 'Estudar'], ['/pronex_link/', 'Trabalhos']];
for (const v of (process.env.DE || 'site-v8.4,site-v9.0.1').split(',')) {
  if (!doGit(v, 'index.html')) { ok(false, 'falta a versão ' + v + ' no git (git fetch origin tag ' + v + ')'); continue; }
  const c = await b.newContext({ viewport: { width: 390, height: 844 }, locale: 'pt-PT', reducedMotion: 'reduce' }); await c.route(u => u.hostname !== '127.0.0.1', r => r.abort());
  await c.addInitScript(d => { if (!localStorage.getItem('ensaio')) { localStorage.setItem('ensaio', '1'); for (const k in d) localStorage.setItem(k, typeof d[k] === 'string' ? d[k] : JSON.stringify(d[k])); } }, DADOS);
  const p = await c.newPage(); let erros = []; p.on('pageerror', e => erros.push(e.message));
  versao = v; await p.goto(B + '/'); await p.evaluate(() => navigator.serviceWorker.register('/sw.js', { scope: '/' })); 
  for (const u of ['/pronex/', '/pronex_link/', '/pronex/']) { await p.goto(B + u); await p.evaluate(u => navigator.serviceWorker.register(u + 'sw.js').then(() => navigator.serviceWorker.ready).then(() => 1), u).catch(() => { /* a página recarregou-se */ }); await p.waitForTimeout(5000); }
  const registos = async () => { for (let i = 0; ; i++) try { return await p.evaluate(() => ({ xp: localStorage.getItem('ps-hist') || localStorage.getItem('x8-hist'), n: localStorage.length })); } catch (e) { if (i > 8) throw e; await p.waitForTimeout(700); } }, antes = await registos(); erros = [];
  versao = PARA; console.log('== da ' + v + ' para a ' + NOVA);
  for (let volta = 1; volta <= 2; volta++) for (const [u, nome] of ONDE) {
    pedidos = []; const t0 = Date.now(); await p.goto(B + u).catch(() => {}); let visto = null;
    // conta o tempo até a página ter conteúdo da versão nova
    while (Date.now() - t0 < 30000) { visto = await p.evaluate(() => { const m = document.querySelector('#vista') || document.querySelector('#conteudo'); return { v: typeof APP_VERSION === 'string' ? APP_VERSION : '', texto: (m && m.innerText || '').trim().length, carimbos: [...new Set([...document.querySelectorAll('script[src],link[rel=stylesheet]')].map(e => (/\?v=(.*)$/.exec(e.src || e.href) || [])[1] || 'sem'))] }; }).catch(() => null); if (visto && visto.texto > 20 && (nome === 'site' || visto.v === NOVA)) break; await p.waitForTimeout(150); }
    const s = ((Date.now() - t0) / 1000).toFixed(1);
    ok(visto && visto.texto > 20 && (nome === 'site' || visto.v === NOVA), nome + ', visita ' + volta + ': abre na versão nova em ' + s + ' s (' + JSON.stringify(visto) + ')');
    ok(visto && visto.carimbos.length === 1, nome + ', visita ' + volta + ': todos os ficheiros são da mesma versão');
    await p.waitForTimeout(volta === 1 ? 6000 : 1500); const fica = await p.evaluate(() => (typeof APP_VERSION === 'string' ? APP_VERSION : 'site') + ' ' + ((document.querySelector('#vista') || document.querySelector('#conteudo')).innerText || '').trim().length).catch(() => ''); ok(!/ 0$/.test(fica) && (nome === 'site' || fica.startsWith(NOVA)), nome + ', visita ' + volta + ': continua aberta passados uns segundos (' + fica + ')');
  }
  ok(!erros.length, 'sem erros no código' + (erros.length ? ': ' + [...new Set(erros)].slice(0, 4).join(' | ') : ''));
  const depois = await registos(); ok(depois.xp === antes.xp && depois.n >= antes.n, 'os dados da pessoa continuam no aparelho (' + antes.n + ' registos antes, ' + depois.n + ' depois)');
  const caches_ = await p.evaluate(() => caches.keys()); ok(!caches_.some(k => /^pronex-(study|app|link)-/.test(k) && !k.endsWith(NOVA)) && !caches_.some(k => /pecas/.test(k)), 'as cópias da versão antiga foram retiradas (' + caches_.join(', ') + ')');
  await c.setOffline(true); for (const [u, nome] of ONDE.slice(1)) { await p.goto(B + u).catch(() => {}); await p.waitForTimeout(2500); const t = await p.evaluate(() => ((document.querySelector('#vista') || document.querySelector('#conteudo') || {}).innerText || '').trim().length).catch(() => 0); ok(t > 20, nome + ' abre sem internet'); }
  await c.close();
}
await b.close(); servidor.close(); console.log(maus ? maus + ' problemas.' : 'Atualizar a app: tudo certo.'); process.exit(maus ? 1 : 0);
