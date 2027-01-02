/* PRONEX · ensaio do tempo de estudo e do que se lê numa conversa (9.16)
   conversa   uma mensagem seguida da mesma pessoa vê-se inteira e alinhada com as outras; os títulos do ecrã não saltam níveis
   foco       o Modo foco não mostra «Parar» antes de começar, deixa escolher o que se vai praticar, e acaba mesmo com a folha fechada, com o que se fez nesse tempo
   plano      com a data do teste marcada, «Ver o plano» existe em todas as matérias e cada dia abre o que lá está escrito
   preço      em «Calcular o preço», no telemóvel, os preços todos veem-se acima do botão
   Correr em .github/pronex/app:  node foco.mjs      (FOTOS=pasta guarda as fotografias) */
import { createRequire } from 'node:module'; import { readFileSync, mkdirSync } from 'node:fs'; import path from 'node:path'; import { servir } from './servir.mjs';
const AQUI = import.meta.dirname, RAIZ = path.resolve(AQUI, '../../..'), FOTOS = process.env.FOTOS || ''; if (FOTOS) mkdirSync(FOTOS, { recursive: true });
const sem = n => { const j = JSON.parse(readFileSync(path.join(AQUI, 'dados-antigos', n), 'utf8')); return j.localStorage || j; };
const DADOS = { ...sem('study-1.48.0.json'), ...sem('freelancer-0.22.0.json'), 'pronex-link-modo': 'demo', 'x8-inst': '1', 'x30-video': '1', 'pronex-movimento': 'nao', 'x93-guia': JSON.stringify({ estudar: 1, trabalhos: 1, comunidade: 1, volta: 1 }) };
const { chromium } = createRequire(import.meta.url)('playwright-core'), S = await servir(RAIZ), b = await chromium.launch({ executablePath: process.env.PW_EXE || undefined, channel: process.env.PW_EXE ? undefined : 'chrome', args: ['--no-sandbox'] });
let falhas = 0; const certo = (ok, t, x = '') => { console.log((ok ? 'ok    ' : 'FALHA ') + t + (ok || !x ? '' : ': ' + x)); if (!ok) falhas++; };
async function abrir(u, [W, H] = [390, 844], x = {}) {
  const c = await b.newContext({ viewport: { width: W, height: H }, serviceWorkers: 'block', reducedMotion: 'reduce', locale: 'pt-PT', hasTouch: W < 900, bypassCSP: true }); await c.route(h => h.hostname !== '127.0.0.1', r => r.abort());
  await c.addInitScript(d => { sessionStorage.setItem('pronex-splash', '1'); for (const k in d) if (localStorage.getItem(k) === null) localStorage.setItem(k, typeof d[k] === 'string' ? d[k] : JSON.stringify(d[k])); }, { ...DADOS, ...x });
  const p = await c.newPage(); p.on('pageerror', e => certo(false, 'sem erros no código em ' + u, e.message)); await p.goto(S.url + u); return p;
}
const foto = (p, n) => FOTOS ? p.screenshot({ path: path.join(FOTOS, n + '.png') }) : null, TAM = [['telemóvel', [390, 844]], ['tablet', [820, 1180]], ['computador', [1366, 820]]], TEMAS = ['claro', 'escuro'];

for (const [n, t] of TAM) for (const tema of TEMAS) {
  const p = await abrir('/pronex_link/#sala/ca~geral', t, { 'pronex-tema-comum': tema }); await p.waitForSelector('.chat .mrow.segue,.chat .mrow.seg'); await p.waitForTimeout(500);
  const r = await p.evaluate(() => { const L = [...document.querySelectorAll('.chat .mrow:not(.eu)')].map(e => { const m = e.querySelector('.msg').getBoundingClientRect(), l = e.getBoundingClientRect(); return [Math.round(m.left), Math.round(m.bottom - l.bottom)]; }); return { esq: [...new Set(L.map(x => x[0]))], fora: Math.max(...L.map(x => x[1])), fim: (c => Math.round(c.scrollHeight - c.clientHeight - c.scrollTop))(document.querySelector('.chat')) }; });
  certo(r.esq.length === 1, 'conversa, ' + n + ' ' + tema + ': as mensagens estão alinhadas', r.esq.join(' e ') + ' px'); certo(r.fora <= 1, 'conversa, ' + n + ' ' + tema + ': nenhuma mensagem sai da sua linha', r.fora + ' px de fora'); certo(r.fim <= 2, 'conversa, ' + n + ' ' + tema + ': abre na última mensagem', 'faltam ' + r.fim + ' px'); await foto(p, 'conversa-' + t[0] + '-' + tema); await p.context().close();
}
{ const p = await abrir('/pronex_link/#conversas'); await p.waitForSelector('.cv-tit'); const h = await p.evaluate(() => [...document.querySelectorAll('main h1,main h2,main h3')].filter(e => e.getClientRects().length).map(e => +e.tagName[1])); certo(h.every((x, i) => !i || x <= h[i - 1] + 1), 'Mensagens: os títulos não saltam níveis', h.join(' ')); await p.context().close(); }

const pronto = p => p.waitForFunction(() => typeof FOCO !== 'undefined' && window.pxDepois && pxDepois.ja && document.querySelector('#v-pratica [data-fp]'));
for (const x of ['mat', 'psicologia']) {
  const p = await abrir('/pronex/#praticar', undefined, { 'x30-foco': x, 'pronex-tema-comum': x === 'mat' ? 'claro' : 'escuro' }); await pronto(p); await p.keyboard.press('Escape'); await p.evaluate(() => X11.tool('foc')); await p.waitForSelector('#x11-fgo');
  const ve = s => p.evaluate(s => { const e = document.querySelector(s); return !!e && e.getClientRects().length > 0; }, s);
  certo(!await ve('#x11-fst'), 'foco, ' + x + ': «Parar» não aparece antes de começar'); certo(await ve('[data-fq]'), 'foco, ' + x + ': escolhe-se o que se vai fazer'); await foto(p, 'foco-' + x);
  await p.evaluate(() => { window.__d = Date.now; }); if (await ve('[data-fq="papel"]')) await p.click('[data-fq="papel"]'); await p.click('#x11-fgo'); certo(await ve('#x11-fst'), 'foco, ' + x + ': depois de começar, pode parar-se');
  await p.evaluate(() => document.querySelectorAll('.x11sh,.x11sh-bg').forEach(e => e.remove())); await p.evaluate(() => { const d = Date.now; Date.now = () => d() + 26 * 6e4; }); await p.waitForTimeout(1300);
  certo(await p.evaluate(() => Object.values(JSON.parse(localStorage.getItem('x11-focus') || '{}'))[0] === 1), 'foco, ' + x + ': o tempo acaba mesmo com a folha fechada'); await p.context().close();
}
{ const p = await abrir('/pronex/#praticar', undefined, { 'x30-foco': 'psicologia' }); await pronto(p); await p.evaluate(() => X11.tool('foc')); const q = await p.$('[data-fq="seguir"]'); if (q) { await q.click(); await p.click('#x11-fgo'); await p.waitForTimeout(1500); } certo(!!q && await p.evaluate(() => !document.querySelector('.x11foc') && view !== 'pratica' || !!document.querySelector('.fe,.xdsh,[role=dialog]')), 'foco: começar abre logo o que se escolheu'); await foto(p, 'foco-abre'); await p.context().close(); }

const MAT = ['mat', 'filosofia', 'portugues', 'ingles', 'desenho', 'teologia', 'modelacao3d', 'python', 'psicologia', 'hca'], sem0 = [];
for (const x of MAT) {
  const p = await abrir('/pronex/#praticar/teste', undefined, { 'x30-foco': x }); await pronto(p); const d = new Date(Date.now() + 5 * 864e5), data = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  await p.evaluate(v => { ME.teste = v; FOCO.praticar(); }, data); await p.waitForFunction(() => /Faltam \d+ dias/.test(document.querySelector('#v-pratica').textContent)); const b0 = await p.$('[data-fp="t:plan"],[data-fp="plano"]');
  if (!b0) { sem0.push(x); await p.context().close(); continue; } await b0.click(); await p.waitForSelector('.x11pd'); const r = await p.evaluate(() => ({ d: document.querySelectorAll('.x11pd').length, vazio: [...document.querySelectorAll('.x11pd')].some(e => !e.querySelector('.x11pi')) })); if (r.d !== 5 || r.vazio) certo(false, 'plano, ' + x, JSON.stringify(r));
  if (x === 'psicologia') { await foto(p, 'plano'); await p.click('.x11pi'); await p.waitForTimeout(900); certo(!await p.$('.x11plan'), 'plano: tocar num dia abre o que lá está'); await foto(p, 'plano-abre'); } await p.context().close();
}
certo(!sem0.length, 'plano: «Ver o plano» existe nas dez matérias', 'falta em ' + sem0.join(', '));

for (const u of ['/orcamento.html', '/en/quote.html']) { const p = await abrir(u); await p.waitForTimeout(900); const r = await p.evaluate(() => { const c = document.querySelector('.pg-n').getBoundingClientRect().top; return [...document.querySelectorAll('[data-p="tipo"] .op')].filter(e => e.getBoundingClientRect().bottom > c).length; }); certo(!r, 'preço, telemóvel, ' + u + ': as opções todas acima do botão', r + ' por baixo'); await foto(p, 'preco' + u.replace(/\W/g, '')); await p.context().close(); }
await b.close(); S.fechar(); console.log(falhas ? falhas + ' falhas.' : 'Tudo certo.'); process.exit(falhas ? 1 : 0);
