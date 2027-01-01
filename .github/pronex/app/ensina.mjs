// PRONEX · o que a 9.16 trouxe a quem estuda e a quem trabalha: a explicação vê-se sempre, a pausa e o regresso ao mesmo sítio, a pergunta antes da aula, os separadores
// de Praticar com endereço, os jogos sem tempo, a pesquisa com uma letra errada, o atalho de teclado, os filtros que ficam, a resposta a uma mensagem e as conversas sem avisos.
// Correr em .github/pronex/app:  npm ci && node ensina.mjs
import { readFileSync } from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url'; import { chromium } from 'playwright-core'; import { servir } from './servir.mjs';
const AQUI = path.dirname(fileURLToPath(import.meta.url)), RAIZ = path.resolve(AQUI, '../../..'), { url, fechar } = await servir(RAIZ), b = await chromium.launch(process.env.PW_EXE ? { executablePath: process.env.PW_EXE } : { channel: 'chrome' }); let falhas = 0;
const ok = (c, m) => { console.log((c ? '  ✓ ' : '  ✗ ') + m); if (!c) falhas++; }, j0 = JSON.parse(readFileSync(path.join(AQUI, 'dados-antigos/study-1.48.0.json'), 'utf8')), VISTO = { 'x8-inst': '1', 'x30-video': '1', 'pronex-movimento': 'nao', 'x93-guia': JSON.stringify({ estudar: 1, trabalhos: 1, comunidade: 1, volta: 1 }), 'pronex-tema-comum': 'claro' };
const abre = async D => { const c = await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, reducedMotion: 'reduce', serviceWorkers: 'block' }); await c.route(u => u.hostname !== '127.0.0.1', r => r.abort());
  await c.addInitScript(d => { sessionStorage.setItem('pronex-splash', '1'); for (const k in d) if (localStorage.getItem(k) === null) localStorage.setItem(k, typeof d[k] === 'string' ? d[k] : JSON.stringify(d[k])); }, { ...VISTO, ...D }); const p = await c.newPage(); p.on('pageerror', e => ok(false, 'erro no código: ' + e.message)); return p; };

console.log('\n== estudar ==');
{
  const p = await abre({ ...(j0.localStorage || j0), 'x30-foco': 'psicologia' });
  const vai = async (h = '') => { await p.goto(url + '/pronex/' + h); await p.waitForFunction(() => typeof XD !== 'undefined' && typeof AULAS !== 'undefined' && typeof FIG !== 'undefined' && document.querySelector('#v-pratica'), null, { timeout: 30000 }); await p.evaluate(() => localStorage.setItem('ps-ver', APP_VERSION)); await p.waitForTimeout(900); for (let k = 0; k < 3 && await p.locator('.x11sh:visible,.x8sheet:visible').count(); k++) { await p.keyboard.press('Escape'); await p.waitForTimeout(300); } };
  await vai(); await vai();
  const J = JSON.parse(readFileSync(path.join(RAIZ, 'pronex/disc/psicologia.json'), 'utf8')), IT = Object.fromEntries(J.modulos.flatMap(m => m.itens).map(i => [i.id, i]));
  const exercicio = async () => { if (await p.locator('#xd-ta').count()) { await p.fill('#xd-ta', 'os genes dão o ponto de partida e o meio decide o que se manifesta em cada pessoa'); await p.click('#xd-check'); } else await p.locator('.xdopt').first().click(); await p.waitForTimeout(250); if (await p.locator('#xd-give').count()) { await p.click('#xd-give').catch(() => 0); await p.waitForTimeout(200); } };
  await p.evaluate(() => XD.praticar('psicologia', 'c-ps-genes')); await p.waitForSelector('.xdopt,#xd-ta'); let vistas = 0, feitos = 0;
  for (let i = 0; i < 7; i++) { await exercicio(); feitos++; const t = await p.evaluate(() => { const e = document.querySelector('.xdfb'); return e && e.offsetParent ? e.innerText : ''; }); if (t.replace(/^(Certo!?|Erraste\.?|Quase\.?)/, '').trim().length > 40) vistas++; await p.click('#xd-next'); await p.waitForTimeout(200); if (await p.locator('#xd-pc').count()) break; }
  ok(vistas === feitos, 'depois de responder vê-se sempre a explicação (' + vistas + ' de ' + feitos + ')'); ok(feitos === 7 && await p.locator('#xd-pc').count() === 1, 'ao fim de sete exercícios há uma pausa');
  await p.click('#xd-pp'); await p.waitForTimeout(500); ok(await p.evaluate(() => !!localStorage.getItem('x916-meio')), 'parar guarda o sítio'); await vai();
  await p.evaluate(() => XD.praticar('psicologia', 'c-ps-genes')); await p.waitForSelector('.xdopt,#xd-ta,#xd-pc'); ok(await p.locator('#xd-pc').count() === 0 && /\b8\s*\/|exercício 8/.test(await p.evaluate(() => document.body.innerText)), 'noutro dia, continua no exercício 8');
  const niveis = await p.evaluate(() => XD.ordem ? XD.ordem() : null); if (niveis) ok(niveis.every((n, i) => !i || n >= niveis[i - 1]), 'o treino vai do mais fácil ao mais difícil');
  // a pergunta antes da aula
  await vai(); await p.evaluate(() => AULAS.abrir('psicologia', 'c-ps-genes')); await p.waitForSelector('#au-an', { state: 'attached', timeout: 15000 });
  await p.evaluate(() => { const d = document.querySelector('#au-an').closest('details'); if (d) d.open = true; }); await p.fill('#au-an', 'acho que depende dos genes e do meio'); await p.locator('#au-an').blur(); await p.waitForTimeout(600);
  ok(await p.evaluate(() => /genes e do meio/.test(localStorage.getItem('x916-antes') || '')), 'o que se escreve antes da aula fica guardado no aparelho');
  for (const [s, n] of [['jogar', 'Um minuto'], ['missoes', ''], ['semana', ''], ['teste', '']]) { await vai('#praticar/' + s); await p.waitForTimeout(600); const t = await p.evaluate(() => { const e = document.querySelector('#v-pratica'); return e && !e.hidden ? e.innerText : ''; }); ok(t.length > 80 && (!n || t.includes(n)), '#praticar/' + s + ' abre no seu separador'); }
  // os jogos sem tempo
  await vai('#praticar/jogar'); await p.click('[data-fp="jogo:minuto"]'); await p.click('[data-r="livre"]'); await p.waitForSelector('.jg-vf button'); ok(/1 de 12/.test(await p.innerText('.jg-t')), '«Um minuto» joga-se sem tempo, com 12 frases');
  for (let i = 0; i < 12; i++) { await p.locator('.jg-vf button').first().click(); await p.waitForTimeout(300); } ok(/Acertaste \d+ de 12/.test(await p.innerText('.jg-c')), 'no fim diz quantas acertou'); ok(!(await p.evaluate(() => ((JSON.parse(localStorage.getItem('x93-jogos') || '{}').psicologia || {}).minuto || {}).r)), 'sem tempo não há recorde');
  // a pesquisa
  await vai(); await p.click('[aria-label*="rocurar"]'); await p.waitForSelector('#pxprq'); const procura = async t => { await p.fill('#pxprq', t); await p.waitForTimeout(900); return p.evaluate(() => [...document.querySelectorAll('#pxprd a,#pxprd button')].filter(e => e.offsetHeight).map(e => e.innerText).join(' | ')); };
  ok(/Psicologia/.test(await procura('psicolgia')), 'a pesquisa aceita uma letra errada («psicolgia»)'); ok(/letra/i.test(await procura('letra maior')), '«letra maior» leva às definições');
  // o atalho de teclado
  await vai(); await p.evaluate(() => document.querySelector('.px-salta').click()); ok(await p.evaluate(() => { const a = document.activeElement, m = document.getElementById('conteudo'); return !!a && m.contains(a); }), '«Saltar para o conteúdo» leva ao ecrã');
  await p.context().close();
}
console.log('\n== trabalhos ==');
{
  const p = await abre({ 'pronex-link-modo': 'demo' }), vai = async h => { await p.goto(url + '/pronex_link/' + h); await p.waitForFunction(() => typeof ir !== 'undefined' && typeof DB !== 'undefined' && DB && DB.pedidos); await p.waitForTimeout(700); };
  await vai('#pedidos'); await p.evaluate(() => { F.pedArea = 'design'; desenhar(true); }); await vai('#pedidos'); ok(await p.evaluate(() => F.pedArea) === 'design', 'a área escolhida fica guardada');
  ok(await p.evaluate(() => semCitacao(comCitacao({ nome: 'Rita M.', texto: 'Gravamos no sábado?' }, 'Sim, às dez.'))).then(t => /Sim, às dez\./.test(t) && !/^>/.test(t)).catch(() => false), 'a resposta a uma mensagem escreve-se e lê-se em texto');
  const mudo = await p.evaluate(() => { const id = DB.conversas[0].id; Loja.silenciar(id, Date.now() + 3.6e6); const a = !!Loja.muda(id) && !!localStorage.getItem('pl-mudas'); Loja.silenciar(id); return a && !Loja.muda(id); }); ok(mudo, 'uma conversa fica sem avisos neste aparelho, e volta a avisar');
  await p.evaluate(() => document.querySelector('.px-salta').click()); ok(await p.evaluate(() => [...document.querySelectorAll('main')].some(m => m.contains(document.activeElement))), '«Saltar para o conteúdo» também em Trabalhos');
  await p.context().close();
}
await b.close(); fechar(); console.log(falhas ? '\n' + falhas + ' falhas' : '\nTudo certo'); process.exit(falhas ? 1 : 0);
