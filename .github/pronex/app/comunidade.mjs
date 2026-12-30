// PRONEX · ensaio da Comunidade (9.13): uma só caixa de mensagens e um só sítio para publicar.
// Abre a app com os dados de exemplo e confirma o que se prometeu: nada do que já lá estava desaparece, os endereços antigos continuam a abrir,
// e cada botão faz o que diz. Correr em .github/pronex/app:  node comunidade.mjs
import { existsSync, readFileSync } from 'node:fs';
import { chromium } from 'playwright-core';
import path from 'node:path'; import { fileURLToPath } from 'node:url';
import { servir } from './servir.mjs';
const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..'); if (!existsSync(path.join(RAIZ, 'pronex/index.html'))) throw new Error('Falta a pasta pronex/: corre o espelho.');
const S = await servir(RAIZ), b = await chromium.launch(process.env.PW_EXE ? { executablePath: process.env.PW_EXE } : { channel: 'chrome' }), erros = [];
const ok = (c, t) => { console.log((c ? '  ✓ ' : '  ✗ ') + t); if (!c) erros.push(t); };
// parte-se dos dados de uma versão antiga: assim o ensaio também confirma que eles continuam a abrir
const antigos = JSON.parse(readFileSync(new URL('./dados-antigos/freelancer-0.22.0.json', import.meta.url), 'utf8')), velho = antigos.localStorage || antigos;
const BASE = { ...Object.fromEntries(Object.entries(velho).map(([k, v]) => [k, typeof v === 'string' ? v : JSON.stringify(v)])), 'pronex-link-modo': 'demo', 'x30-video': '1', 'x30-foco': 'filosofia', 'x93-guia': '{"estudar":1,"trabalhos":1,"comunidade":1}', 'pronex-movimento': 'nao' };
async function abre(W, H, extra = {}) {
  const c = await b.newContext({ viewport: { width: W, height: H }, serviceWorkers: 'block', reducedMotion: 'reduce', locale: 'pt-PT', hasTouch: W < 900, permissions: ['clipboard-read', 'clipboard-write'] });
  await c.route(u => u.hostname !== '127.0.0.1', r => r.abort());
  await c.addInitScript(d => { if (location.protocol === 'about:') return; sessionStorage.setItem('pronex-splash', '1'); for (const k in d) if (localStorage.getItem(k) === null) localStorage.setItem(k, d[k]); }, { ...BASE, ...extra });
  const p = await c.newPage(); p.setDefaultTimeout(9000); p.on('pageerror', e => erros.push('erro na página: ' + e.message)); p.on('console', m => { if (m.type() === 'error' && !/net::|Failed to load|CORS policy/.test(m.text())) erros.push('consola: ' + m.text().slice(0, 200)); });
  const vai = async h => { await p.goto('about:blank'); await p.goto(S.url + h); await p.waitForFunction(() => typeof Loja !== 'undefined' && typeof DB !== 'undefined' && DB && Loja.eu() && document.querySelector('#vista').children.length, null, { timeout: 20000 }); await p.waitForTimeout(350); await p.evaluate(() => document.querySelectorAll('.pxgu,.pxt,.pxmov').forEach(e => e.remove())); };
  return { c, p, vai };
}
const { p, vai, c } = await abre(390, 844);

console.log('A caixa de mensagens');
await vai('/pronex_link/#conversas');
ok(await p.evaluate(() => [...document.querySelectorAll('#pxn .pxn-g:not([hidden]) a')].map(a => a.textContent.trim().replace(/\d+$/, '')).join() === 'Publicações,Pessoas,Mensagens'), 'a Comunidade tem três ecrãs: Publicações, Pessoas e Mensagens');
ok(await p.evaluate(() => { const g = document.querySelector('#pxn .pxn-g:not([hidden])'); return g.scrollWidth <= g.clientWidth + 1; }), 'os três nomes cabem no telemóvel, sem deslizar');
for (const n of ['Conversa geral', 'Testes', 'Matemática', 'Sugestões']) ok(await p.locator(`.conv:has(b:text-is("${n}"))`).count() === 1, `a lista tem «${n}»`);
for (const [f, n] of [['Pessoas', 0], ['Grupos', 0], ['Abertas', 4], ['Todas', 4]]) { await p.click(`.cv-fil button:text-is("${f}")`); const m = await p.locator('.conv').count(); ok(n ? m >= n : m === n && await p.isVisible('.vazio'), `o filtro «${f}» mostra ${n || 'uma frase a explicar que ainda não há nada'}`); }
await p.click('.conv:has(b:text-is("Conversa geral"))'); await p.waitForTimeout(200);
ok(p.url().endsWith('#sala/ca~geral') && await p.locator('.mrow').count() >= 4, 'a Conversa geral abre com o que já lá estava escrito');
ok(await p.isVisible('.cv-n:has-text("Quem tem conta na PRONEX lê esta conversa")'), 'diz quem lê esta conversa');
await p.fill('#msg-t', 'Bom dia a todos!'); await p.press('#msg-t', 'Enter'); await p.waitForTimeout(200);
ok(await p.isVisible('.mrow.eu:has-text("Bom dia a todos!")') && await p.inputValue('#msg-t') === '', 'escrever para toda a gente');
await p.fill('#msg-t', 'manda para o 912345678'); await p.press('#msg-t', 'Enter'); await p.waitForTimeout(200); ok(await p.isVisible('.folha:has-text("Isto parece um contacto")') && !(await p.isVisible('.mrow:has-text("912345678")')), 'antes de publicar um número de telemóvel, a app avisa'); await p.click('.folha [data-a="fechar-folha"].btn'); await p.waitForTimeout(150);
await p.fill('#msg-t', ''); await p.click('.mrow.eu .mais'); await p.click('.folha #sm-ap'); await p.click('.folha #cf-ok'); await p.waitForTimeout(200);
ok(!(await p.isVisible('.mrow:has-text("Bom dia a todos!")')), 'apagar uma mensagem minha');
await p.click('[data-a="sala-menu"]'); ok(await p.locator('.folha button:has-text("Ir para")').count() === 3, 'daqui passa-se às outras conversas abertas'); await p.keyboard.press('Escape');

console.log('Os grupos de estudo');
await vai('/pronex_link/#conversas'); await p.click('[data-a="nova-conversa"]');
ok(await p.locator('.folha .esc9').count() === 3, '«Nova» dá três escolhas: uma pessoa, criar um grupo, entrar num grupo');
await p.click('.folha .esc9:has-text("Entrar num grupo")'); await p.fill('.folha input', 'naoexiste123'); await p.click('.folha .btn.pri'); await p.waitForTimeout(300);
ok(await p.isVisible('.folha .erro'), 'um código errado explica o que se passou');
await p.fill('.folha input', 'exemploFilosofia1'); await p.click('.folha .btn.pri'); await p.waitForTimeout(400);
ok(p.url().endsWith('#sala/ge~g_exemploFilosofia1') && await p.locator('.mrow').count() >= 3, 'com o código certo entra-se no grupo e lê-se a conversa toda');
ok(await p.isVisible('.cv-sala:has-text("a estudar")'), 'vê-se quem está a estudar agora');
await p.click('[data-a="entrar-sala"]'); await p.waitForTimeout(400); ok(/^\d+:\d\d$/.test(await p.textContent('.folha .sala-t')), '«Entrar» abre o relógio, igual para todos');
await p.click('.folha [data-a="sair-sala"]'); await p.waitForTimeout(300); ok(!(await p.isVisible('.folha')) && await p.isVisible('.cv-sala [data-a="entrar-sala"]'), 'sair da sala não fecha a sala dos outros');
await p.click('[data-a="convidar-grupo"]'); await p.click('.folha [data-a="copiar-codigo"]'); await p.waitForTimeout(200); ok(await p.evaluate(() => navigator.clipboard.readText()) === 'exemploFilosofia1', '«Convidar» copia o código'); await p.keyboard.press('Escape');
await vai('/pronex_link/#conversas'); await p.click('[data-a="nova-conversa"]'); await p.click('.folha .esc9:has-text("Criar um grupo")'); await p.fill('.folha input', 'Português para o teste'); await p.click('.folha .btn.pri'); await p.waitForTimeout(400);
ok(/#sala\/ge~g_/.test(p.url()) && await p.isVisible('.mquem:has-text("Português para o teste")'), 'criar um grupo abre logo a conversa dele');
await p.keyboard.press('Escape'); await p.fill('#msg-t', 'Começamos por Camões?'); await p.press('#msg-t', 'Enter'); await p.waitForTimeout(200); ok(await p.isVisible('.mrow.eu:has-text("Camões")'), 'escrever no grupo');
await p.click('[data-a="estudar-juntos"]'); await p.waitForTimeout(200); if (await p.isVisible('.folha .btn.pri')) await p.click('.folha .btn.pri'); await p.waitForTimeout(400); ok(await p.isVisible('.folha .sala-t'), '«Estudar juntos» começa a contar'); await p.click('.folha [data-a="sair-sala"]'); await p.waitForTimeout(300);
ok(await p.evaluate(() => DB.est.salas.filter(s => Loja.naSalaEst(s)).length === 0), 'quem sai sozinho fecha a sala');
await vai('/pronex_link/#conversas'); ok(await p.isVisible('.conv:has-text("Português para o teste")') && await p.isVisible('.conv:has-text("Filosofia para o teste")'), 'os grupos ficam na lista, ao pé das outras conversas');

console.log('As publicações');
await vai('/pronex_link/#inicio');
ok(await p.locator('.feed .post').count() >= 5, 'as publicações, as perguntas e as do antigo Mural aparecem juntas');
ok(await p.isVisible('#post-mu1') && await p.isVisible('#post-mu2'), 'as publicações do antigo Mural continuam lá');
ok(await p.isVisible('#post-mu1 .melhor:has-text("Pode, se uma das premissas for falsa")'), 'com a melhor resposta marcada');
ok(await p.evaluate(() => { const t = Loja.feedTudo('').map(x => x.em); return t.every((x, i) => !i || t[i - 1] >= x) || !!Loja.feedTudo('')[0].fixado; }), 'estão pela ordem do tempo');
await p.click('#post-mu1 [data-a="reagir-mural"]'); await p.waitForTimeout(150); ok(await p.getAttribute('#post-mu1 [data-a="reagir-mural"]', 'aria-pressed') === 'true', 'reagir a uma publicação do antigo Mural');
await p.click('#post-mu1 [data-a="abrir-coms-mural"]'); await p.waitForTimeout(200); await p.fill('#com-mu1', 'Percebi, obrigado.'); await p.press('#com-mu1', 'Enter'); await p.waitForTimeout(250); ok(await p.isVisible('#post-mu1 .com:has-text("Percebi, obrigado.")'), 'responder numa publicação do antigo Mural');
await p.click('.filtros button:text-is("Perguntas")'); await p.waitForTimeout(150); ok(await p.locator('.feed .post').count() >= 2 && await p.locator('.feed .post:not(:has(.chip.pg))').count() === 0, 'o filtro «Perguntas» mostra só perguntas'); await p.click('.filtros button:text-is("Tudo")');
await p.click('#vista [data-a="publicar"]'); ok(await p.locator('.folha .esc9').count() === 4, '«Publicar» pergunta o quê: publicação, pergunta, pedido ou sessão');
await p.click('.folha .esc9:has-text("Uma pergunta")'); await p.waitForTimeout(200); await p.fill('#dv-t', 'O que distingue o utilitarismo de Mill do de Bentham?'); await p.click('.folha .btn.pri'); await p.waitForTimeout(150); ok(await p.isVisible('.folha .erro'), 'sem matéria, a pergunta diz o que falta');
await p.click('.folha [data-mt="filosofia"]'); await p.fill('#dv-x', 'Vi que um fala de qualidade.').catch(() => {}); await p.click('.folha .btn.pri'); await p.waitForTimeout(300);
await vai('/pronex_link/#inicio'); ok(await p.isVisible('.feed .post:has-text("utilitarismo de Mill") .chip.mt:text-is("Filosofia")'), 'a pergunta aparece em Publicações com a matéria');
ok(!(await p.locator('.feed .post:has-text("utilitarismo de Mill")').textContent()).includes('Matéria:'), 'a matéria só aparece como etiqueta');
await vai('/pronex_link/#estudo'); ok(await p.isVisible('.pedb:has-text("utilitarismo de Mill")'), 'e a mesma pergunta está em Dúvidas');
for (const [o, sel] of [['Uma publicação', '#po-t'], ['Um pedido de trabalho', '.folha .passo-c:not([hidden])'], ['Uma sessão de estudo', '.folha form']]) { await vai('/pronex_link/#inicio'); await p.click('#vista [data-a="publicar"]'); await p.click(`.folha .esc9:has-text("${o}")`); await p.waitForTimeout(250); ok(await p.locator(sel).first().isVisible(), `«${o}» abre o formulário certo`); }

console.log('Endereços antigos');
for (const [h, prova, t] of [['/pronex/#conversa', '.mquem:has-text("Conversa geral")', 'a Conversa geral'], ['/pronex/#turma', '.mquem:has-text("Conversa geral")', 'a Conversa geral'], ['/pronex_link/#mural/mu1', '#post-mu1', 'a publicação do antigo Mural'], ['/pronex_link/#conversas', '.conv', 'as Mensagens'], ['/pronex_link/#inicio', '.feed', 'as Publicações'], ['/pronex_link/#post/ps1', '#post-ps1', 'uma publicação'], ['/pronex_link/#duvida/dv2', '#vista h1', 'uma pergunta']]) { await p.goto('about:blank'); await p.goto(S.url + h); ok(await p.locator(prova).first().waitFor({ state: 'visible', timeout: 15000 }).then(() => true).catch(() => false), h + ' abre ' + t); }
await c.close();

console.log('No computador');
{ const { p, vai, c } = await abre(1366, 820);
  await vai('/pronex_link/#sala/ca~geral'); ok(await p.evaluate(() => { const a = document.querySelector('.mlista').getBoundingClientRect(), b = document.querySelector('.mpainel').getBoundingClientRect(); return a.width > 340 && b.left >= a.right && b.width > 600; }), 'a lista e a conversa ficam lado a lado');
  await vai('/pronex_link/#inicio'); ok(await p.isVisible('.esc9-c') && !(await p.isVisible('.pxp9 [data-a="publicar"]')), '«O que queres publicar?» está sempre à vista, uma só vez');
  ok(await p.evaluate(() => Math.abs(document.querySelector('.two').getBoundingClientRect().right - document.querySelector('.lado').getBoundingClientRect().right) < 1.5), 'a coluna do lado acaba onde acaba a página'); await c.close(); }

console.log('Quem só tem conta em Estudar');
{ const { p, vai, c } = await abre(390, 844);
  await vai('/pronex_link/#conversas');
  await p.evaluate(() => { const u = 'so_estudar'; DB.pessoas[u] = { uid: u, nome: 'Leonor Pinto', tipo: 'aluno', curso: '', escola: '', cor: 3, foto: '', areas: [], soEstudo: true, criado: 0 }; DB.eu = u; desenhar(); });
  ok(await p.locator('.conv').count() >= 4 && !(await p.isVisible("#entrada form")), 'abre as Mensagens sem preencher nada');
  await p.click('.conv:has(b:text-is("Conversa geral"))'); await p.waitForTimeout(200); await p.fill('#msg-t', 'Olá!'); await p.press('#msg-t', 'Enter'); await p.waitForTimeout(250); ok(await p.isVisible('.mrow.eu:has-text("Olá!")'), 'e escreve na Conversa geral');
  await p.evaluate(() => ir('inicio')); await p.waitForTimeout(250); ok(await p.isVisible('#post-mu1') && !(await p.isVisible('#f-perfil')), 'abre as Publicações');
  await p.evaluate(() => { location.hash = '#duvida/dv2'; }); await p.waitForTimeout(300); ok(await p.isVisible('#vista h1') && !(await p.isVisible('#entrada form')), 'lê uma pergunta');
  await p.evaluate(() => ir('trabalhos')); await p.waitForTimeout(200); await p.evaluate(() => { location.hash = '#sala/ca~geral'; }); await p.waitForTimeout(350); ok(await p.isVisible('#escrever-sala') && !(await p.isVisible('#entrada form')), 'uma ligação direta abre a conversa, mesmo a partir de um ecrã que pede o perfil');
  await p.evaluate(() => ir('inicio')); await p.waitForTimeout(250); await p.click('#vista [data-a="publicar"]'); await p.click('.folha .esc9:has-text("Uma publicação")'); await p.waitForTimeout(250); ok(await p.isVisible('.folha #f-perfil'), 'ao publicar, a app pede o que falta do perfil, uma vez');
  await p.keyboard.press('Escape'); await p.evaluate(() => ir('trabalhos')); await p.waitForTimeout(250); ok(await p.isVisible('#entrada form'), 'em Trabalhos, o perfil pede-se à entrada'); await c.close(); }

await b.close(); S.fechar();
console.log(erros.length ? '\nFALHAS:\n- ' + erros.join('\n- ') : '\nTudo certo.'); process.exit(erros.length ? 1 : 0);
