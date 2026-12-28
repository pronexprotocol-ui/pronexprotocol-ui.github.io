/* PRONEX · ensaio do primeiro ecrã (9.6)
   1. Da segunda vez que se abre, o painel de Estudar e o de Trabalhos aparecem antes de o código chegar.
   2. Um toque dado nesse painel conta: faz o que o botão faz assim que a app está pronta.
   3. Sem servidor, Trabalhos e Comunidade mostram o que já lá estava, com a hora, e nada se escreve a partir daí.
   4. Ao sair da conta, essas cópias desaparecem.
   Uso: node primeiro.mjs   (PW_EXE aponta para o Chrome) */
import { createRequire } from 'node:module'; import { readFileSync } from 'node:fs'; import { servir } from './servir.mjs';
const { chromium } = createRequire(import.meta.url)('playwright-core'), RAIZ = new URL('../../../', import.meta.url).pathname, S0 = await servir(RAIZ), S = { url: S0.url.replace(/\/?$/, '/'), fechar: S0.fechar }, L = [], ok = (c, t) => { L.push([!!c, t]); console.log((c ? 'ok    ' : 'FALHA ') + t); };
const sem = n => { const j = JSON.parse(readFileSync(new URL('./dados-antigos/' + n, import.meta.url), 'utf8')); return j.localStorage || j; };
const D = { ...sem('study-1.48.0.json'), ...sem('freelancer-0.22.0.json'), 'x8-inst': '1', 'x30-video': '1', 'x30-foco': 'psicologia', 'x93-guia': '{"v":{"trabalhos":1,"comunidade":1,"estudar":1},"t":{"freelancer":1,"study":1}}' };
const b = await chromium.launch({ executablePath: process.env.PW_EXE || undefined, channel: process.env.PW_EXE ? undefined : 'chrome', args: ['--no-sandbox'] }), c = await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, serviceWorkers: 'block', locale: 'pt-PT' });
await c.route(u => u.origin !== S.url.replace(/\/$/, '') && u.protocol !== 'data:', r => r.abort());
await c.addInitScript(d => { sessionStorage.setItem('pronex-splash', '1'); for (const k in d) if (localStorage.getItem(k) === null) localStorage.setItem(k, typeof d[k] === 'string' ? d[k] : JSON.stringify(d[k])); }, D);
const p = await c.newPage(), erros = []; p.on('pageerror', e => erros.push(e.message));
// o código fica à espera até o ensaio o deixar passar: assim vê-se o que aparece antes dele
let solta = null; const segura = async () => { const espera = new Promise(r => { solta = r; }); await c.route(/\/js\/|\/comum\/[^/]+\.js/, async r => { await espera; await r.fallback(); }); };
for (const [pasta, alvo, botao, depois] of [['pronex/', '#v-home', '#fc-go', () => !!document.querySelector('.x11sh,[role=dialog]:not([hidden]),#v-play:not([hidden]),.fe')], ['pronex_link/', '#entrada', '[data-pxa=menu]', () => !!document.querySelector('#pxgav[open]')]]) {
  await p.goto(S.url + 'pronex_link/?a'); await p.evaluate(() => localStorage.setItem('pronex-link-modo', 'demo')); await p.goto(S.url + pasta); await p.waitForFunction(k => ((JSON.parse(localStorage.getItem('pronex-ecra')) || {})[k] || {}).p, pasta === 'pronex/' ? 'study' : 'freelancer', { timeout: 15000 });
  await segura(); await p.goto(S.url + pasta + '?b', { waitUntil: 'commit' }); const pintou = await p.waitForSelector(alvo + '[data-pre] h1', { timeout: 6000 }).then(() => true, () => false);
  ok(pintou, pasta + ': o painel aparece antes de o código chegar'); ok(await p.isVisible('#tabbar a'), pasta + ': o menu também');
  if (pintou) await p.click(botao); solta(); ok(await p.waitForFunction(depois, null, { timeout: 15000 }).then(() => true, () => false), pasta + ': o toque dado antes de o código chegar conta');
  ok(!(await p.$('[data-pre]')), pasta + ': a app toma o lugar do painel'); await c.unroute(/\/js\/|\/comum\/[^/]+\.js/);
}
// sem servidor
await p.goto(S.url + 'pronex_link/?c'); await p.waitForSelector('#vista h1');
for (const v of ['trabalhos', 'inicio']) { await p.evaluate(v => { location.hash = v; }, v); await p.waitForTimeout(500); await p.evaluate(v => pxVisto.guardar(v, document.querySelector('#vista').innerHTML), v); await p.waitForTimeout(1900); }
const antes = await p.evaluate(() => JSON.stringify(Object.keys(localStorage).filter(k => /^pronex-link-v1|^pl-/.test(k)).map(k => [k, localStorage.getItem(k)])));
await c.route(/config\.js/, r => r.fulfill({ contentType: 'text/javascript', body: readFileSync(RAIZ + 'pronex_study/config.js', 'utf8') }));   // com a conta ligada, mas o servidor fora do alcance
await p.evaluate(() => localStorage.setItem('pronex-link-modo', '')); await p.goto(S.url + 'pronex_link/?d');
ok(await p.waitForSelector('#entrada .ja-visto h1', { timeout: 15000 }).then(() => true, () => false), 'sem servidor, Trabalhos mostra o que já lá estava');
ok(await p.waitForSelector('.visto-a:not([hidden])', { timeout: 12000 }).then(async e => /Estás a ver o que havia (hoje|a \d)/.test(await e.innerText()), () => false), 'e diz de que horas é');
ok(await p.evaluate(() => document.querySelector('.ja-visto').inert), 'é só para ver: os botões de dentro não respondem');
await p.click('#tabbar a[data-tab=comunidade]'); ok(await p.waitForFunction(() => /publica/i.test((document.querySelector('#entrada .ja-visto h1') || {}).textContent || ''), null, { timeout: 6000 }).then(() => true, () => false), 'e passa para a Comunidade');
ok(antes === await p.evaluate(() => JSON.stringify(Object.keys(localStorage).filter(k => /^pronex-link-v1|^pl-/.test(k)).map(k => [k, localStorage.getItem(k)]))), 'nada do que a pessoa tem guardado mudou');
await p.evaluate(() => pxResumo(null)); await p.waitForTimeout(500); ok(await p.evaluate(async () => !localStorage.getItem('pronex-ecra') && !(await pxVisto.ler('inicio'))), 'ao sair da conta, as cópias desaparecem');
ok(!erros.length, 'sem erros na página' + (erros.length ? ': ' + erros[0] : '')); await b.close(); S.fechar && S.fechar();
const mal = L.filter(x => !x[0]).length; console.log(mal ? mal + ' falhas' : 'Primeiro ecrã: ' + L.length + ' provas certas.'); process.exit(mal ? 1 : 0);
