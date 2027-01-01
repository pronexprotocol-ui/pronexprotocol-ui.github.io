// Pronex_Study · ensaio das aulas e das pistas (7.0). Não precisa de Firebase: serve a app sem configuração de servidor.
// Correr em .github/pronex/app:  node aulas.mjs   (PW_EXE=<caminho do Chrome> para usar o Chrome instalado)
//   1. todos os tópicos com exercícios têm aula, e os ficheiros da app correspondem aos textos (_aulas/gerar.mjs --ver);
//   2. cada aula abre sem erros e cabe num telemóvel de 360 px;
//   3. as três pistas de cada exercício existem e a última nunca aponta para a opção certa;
//   4. ler uma aula fica registado neste aparelho, e o endereço, o «voltar» e o cartão do tópico funcionam;
//   5. a pesquisa geral encontra aulas de todas as matérias e o Nex responde com elas.
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { existsSync, statSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright-core';

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..'), PORTA = 8797;
console.log(execFileSync('node', [path.join(RAIZ, 'pronex_study/_aulas/gerar.mjs'), '--ver'], { encoding: 'utf8' }).trim().split('\n').pop());

const TIPOS = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.png': 'image/png', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.woff2': 'font/woff2' };
const servidor = createServer(async (req, res) => {
  let p = decodeURIComponent(new URL(req.url, 'http://x').pathname); if (p.endsWith('/')) p += 'index.html';
  if (p.endsWith('/config.js')) { res.writeHead(200, { 'content-type': TIPOS['.js'] }); res.end(''); return; }
  const f = path.join(RAIZ, p); if (!f.startsWith(RAIZ) || !existsSync(f) || statSync(f).isDirectory()) { res.writeHead(404); res.end(); return; }
  res.writeHead(200, { 'content-type': TIPOS[path.extname(f)] || 'application/octet-stream' }); res.end(await readFile(f));
}).listen(PORTA);

const browser = await chromium.launch({ executablePath: process.env.PW_EXE || undefined, channel: process.env.PW_EXE ? undefined : 'chrome', args: ['--no-sandbox'] });
const ctx = await browser.newContext({ viewport: { width: 360, height: 740 }, serviceWorkers: 'block', reducedMotion: 'reduce', locale: 'pt-PT' });
await ctx.addInitScript(() => { try { sessionStorage.setItem('pronex-splash', '1'); localStorage.setItem('x30-video', '1'); if (!localStorage.getItem('x30-foco')) localStorage.setItem('x30-foco', 'filosofia'); } catch (e) { /* sem armazenamento */ } });
const page = await ctx.newPage(), erros = []; page.on('pageerror', e => erros.push(e.message));
const entrar = async (h) => { await page.goto(`http://127.0.0.1:${PORTA}/pronex/${h || ''}`); await page.waitForFunction(() => window.XD && typeof AULAS !== 'undefined' && typeof FOCO !== 'undefined'); await page.waitForSelector('#x8onb', { timeout: 4000 }).catch(() => { }); /* a visita guiada da primeira vez não é o que se ensaia aqui */ await page.evaluate(() => { document.querySelectorAll('#x8onb').forEach(e => e.remove()); ME.nick = 'Rita'; hasProfile = true; st.onb = true; saveMeLocal(); save(); }); };
const passo = t => console.log('  ✓', t);
try {
  await entrar();
  if (!process.env.SO_CAMINHO) {
  const materias = await page.evaluate(() => ['mat', ...XD.DISC.map(d => d.id)]); let n = 0;
  for (const d of materias) {
    const R = await page.evaluate(async d => {
      const I = await AULAS.indice(d), L = AULAS.todos(I), mal = []; await AULAS.carregar(d);
      for (const x of L) {
        AULAS.abrir(d, x.n.id); await new Promise(r => setTimeout(r)); await new Promise(r => setTimeout(r));
        const a = document.querySelector('#v-aprender .au'); if (!a || !a.querySelector('.au-b.ex,.au-form') || !a.querySelector('.au-av.mal')) { mal.push(x.n.id + ' não abriu'); continue; }
        if (document.documentElement.scrollWidth > innerWidth + 1) mal.push(x.n.id + ' passa a largura do ecrã (' + document.documentElement.scrollWidth + ' px)');
      }
      return { n: L.length, mal };
    }, d);
    assert.deepEqual(R.mal, [], d + ': ' + R.mal.slice(0, 8).join('; ')); n += R.n;
  }
  passo(n + ' aulas abrem e cabem em 360 px');

  const P = await page.evaluate(async () => {
    const plano = s => { const e = document.createElement('div'); e.innerHTML = s; return ' ' + e.textContent.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9_]+/g, ' ').trim() + ' '; }; let total = 0; const mal = [];
    for (const D of XD.DISC) { const j = await XD.load(D.id); for (const it of XD.itens(j)) { const r = AJUDA.pistas(it, XD.conceitoDe(j, it)); total++; if (r.textos.length !== 3 || r.textos.some(t => plano(t).length < 12)) mal.push(it.id + ' sem pista'); if (it.tipo === 'mc') { if (r.risca === it.certa) mal.push(it.id + ' risca a certa'); const c = plano(it.opcoes[it.certa]); if (c.trim().length > 5 && plano(r.textos[2]).includes(c)) mal.push(it.id + ' diz a resposta'); } } }
    TYPES.forEach((t, i) => { const r = AJUDA.pistasMat(i, exV(i, 5, 0)); total++; if (r.textos.some(x => plano(x).length < 12)) mal.push('mat ' + i + ' sem pista'); });
    return { total, mal };
  });
  assert.deepEqual(P.mal, [], P.mal.slice(0, 8).join('; ')); passo(P.total + ' exercícios com três pistas que não dizem a resposta');

  }
  // o caminho de quem usa a app, sempre a tocar: separador Aprender, um tópico, a aula seguinte, a anterior e praticar
  for (const d of ['filosofia', 'mat']) {
    await entrar(); await page.evaluate(d => { localStorage.setItem('x30-foco', d); }, d); await entrar('#aprender'); const visivel = async (q, o) => { await page.locator(q).first().waitFor({ state: 'visible', timeout: 8000 }).catch(() => { throw new Error(d + ': ' + o + ' não mostrou ' + q); }); };
    await visivel('.apr-temas', 'o separador Aprender'); await page.locator('.apr-temas details[open] li button').first().click(); await page.waitForTimeout(350); await visivel('#v-aprender .au .pxpn h1', 'tocar num tópico'); const a1 = await page.textContent('.au .pxpn h1');
    await page.locator('.au-vz button').last().click(); await page.waitForTimeout(350); await visivel('#v-aprender .au .pxpn h1', 'a aula seguinte'); assert.notEqual(await page.textContent('.au .pxpn h1'), a1, 'a aula seguinte é a mesma');
    await page.locator('.au-vz button').first().click(); await page.waitForTimeout(350); assert.equal(await page.textContent('.au .pxpn h1'), a1, 'a aula anterior não voltou à primeira');
    await page.locator('.au-seg .btn').first().click(); await visivel(d === 'mat' ? '#qcard .opt' : '.xdopt,.xdta,.xdq', 'praticar a partir da aula');
    await page.evaluate(() => { document.querySelectorAll('.x8sheet,.x8sheet-bg').forEach(e => e.remove()); go('aprender'); AULAS.doMenu(); go('aprender'); }); await page.waitForTimeout(300); await page.locator('#v-aprender .pxpn [data-topico]').first().click(); await page.waitForTimeout(350); await visivel('#v-aprender h1', 'a aula sugerida');
  }
  passo('tocar num tópico, passar à aula seguinte e praticar: nada fica em branco');

  // 9.16: «Também aparece em…» abre a aula da outra matéria, e de lá volta-se pela mesma ligação
  await entrar('#aula/hca/c-hc-renasc'); await page.waitForSelector('.au-tb button'); await page.locator('.au-tb button:has-text("Desenho A")').click(); await page.waitForFunction(() => /PF|[Pp]erspetiva/.test((document.querySelector('.au .pxpn h1') || {}).textContent || ''));
  assert.equal(await page.evaluate(() => location.hash), '#aula/desenho/c-1pf'); await page.locator('.au-tb button:has-text("Renascimento")').click(); await page.waitForFunction(() => /Renascimento/.test((document.querySelector('.au .pxpn h1') || {}).textContent || '')); passo('a mesma ideia noutra matéria: vai e volta');

  await entrar('#aula/filosofia/c-fil-validade'); await page.waitForSelector('.au .pxpn h1'); assert.match(await page.textContent('.au .pxpn h1'), /Validade/); passo('o endereço de uma aula abre-a');
  await page.waitForTimeout(2700); await page.evaluate(() => document.querySelector('.au-fim').scrollIntoView()); await page.waitForFunction(() => (JSON.parse(localStorage.getItem('x70-aulas') || '{}').filosofia || {})['c-fil-validade']); passo('chegar ao fim marca a aula como lida');
  await page.click('#au-volta'); await page.waitForSelector('.apr-temas'); assert.equal(await page.evaluate(() => location.hash), '#aprender');
  await page.fill('#apr-q', 'cogência'); assert.equal(await page.locator('.apr-temas li:visible').count(), 1); await page.fill('#apr-q', ''); passo('o índice procura um tópico');
  await page.evaluate(() => AULAS.folha('filosofia', 'c-fil-validade')); await page.waitForSelector('.at-p'); assert.match(await page.textContent('#at-ler'), /Já leste/); assert(await page.locator('#at-rev').isDisabled());
  await page.click('#xd-cgo'); await page.waitForSelector('.xdopt,.xdta'); for (let i = 0; i < 3; i++) { await page.click('[data-pista]:visible'); await page.waitForSelector(i ? 'details.aj-t >> nth=' + (i - 1) : '.aj-t'); } assert(await page.locator('[data-pista]:visible').isDisabled()); passo('as pistas aparecem uma a uma durante o exercício');
  await page.click('[data-xs="mat"]'); await page.waitForSelector('.au-f .serve'); passo('«Matéria» abre a aula na parte certa');
  const pes = await page.evaluate(async () => (await AULAS.procurar('hondt')).concat(await AULAS.procurar('modus')).map(x => x.d + ' ' + x.nome)); assert(pes.some(x => /^mat .*Hondt/.test(x)) && pes.some(x => /^filosofia /.test(x)), 'a pesquisa não encontrou as aulas: ' + pes.join('; '));
  await page.evaluate(() => X11.tool('find')); await page.waitForSelector('#pxprq'); await page.fill('#pxprq', 'present perfect'); const res = page.locator('.pxprd a:has-text("Inglês")').first(); await res.waitFor({ timeout: 8000 }); await res.click(); await page.waitForSelector('.au .pxpn h1'); passo('a pesquisa geral abre aulas de qualquer matéria');
  const nex = await page.evaluate(async () => { const e = {}, f = async q => (await TNEX.responder({ q, est: e, foco: 'filosofia' })).text; return [await f('Explica-me validade e solidez'), await f('Explica de forma mais simples'), await f('Qual é o erro mais comum?'), await f('Dá-me um exemplo'), await f('O que devo estudar hoje?')]; });
  assert.match(nex[1], /canalização/); assert.match(nex[2], /erro mais comum/i); assert.match(nex[3], /Exemplo resolvido/); assert.match(nex[4], /plano de hoje/); passo('o Nex usa as aulas: mais simples, erro comum, exemplo e plano do dia');
  assert.deepEqual(erros, []); console.log('Aulas e pistas: tudo certo.');
} catch (e) { console.error('✗', e.message, '\nErros na página:', erros.slice(0, 5)); process.exitCode = 1; }
await browser.close(); servidor.close();
