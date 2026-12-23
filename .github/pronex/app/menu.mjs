// PRONEX · ensaio do menu único (site, Study e Freelancer).
// Confirma que as três partes mostram o mesmo menu e que se chega a todos os ecrãs por ele, com cliques a sério,
// no telemóvel, no tablet e no computador. Também confirma «O teu dia» no Início e que o visitante sem conta não o vê.
// Correr em .github/pronex/app:  npm ci && node menu.mjs
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright-core';
const AQUI = path.dirname(fileURLToPath(import.meta.url)), RAIZ = path.resolve(AQUI, '../../..');
let falhas = 0;
const ok = (c, m) => { console.log((c ? '  ✓ ' : '  ✗ ') + m); if (!c) falhas++; };
const ler = f => readFileSync(path.join(RAIZ, f), 'utf8');
const NOMES = ['Início', 'Estudar', 'Trabalhos', 'Comunidade', 'Perfil'];
const TAMANHOS = process.env.SO === 'pc' ? [['computador', 1366, 800]] : [['telemóvel estreito', 320, 640], ['telemóvel', 375, 812], ['tablet', 820, 1180], ['janela estreita', 1008, 768], ['computador', 1366, 800]];

/* ---------- código: uma só definição ---------- */
console.log('\n== código ==');
ok(ler('pronex_study/js/marca.js') === ler('pronex_link/js/marca.js'), 'js/marca.js é igual nas duas pastas');
ok(ler('pronex_study/css/marca.css') === ler('pronex_link/css/marca.css'), 'css/marca.css é igual nas duas pastas');
{
  // os ícones do menu vêm do mesmo ficheiro (comum/icones.js) na app e no site
  const { PXI } = createRequire(import.meta.url)(path.join(RAIZ, 'comum/icones.js')), pagina = ler('fonte/index.html');
  ok(/pxIco\(/.test(ler('pronex_study/js/marca.js')) && /comum', 'icones\.js'/.test(ler('fonte/_nao-publicar/menu.js')), 'a app e o site usam comum/icones.js no menu');
  for (const id of ['estudar', 'trabalhos', 'comunidade', 'perfil']) ok(pagina.includes(PXI[id][0]), 'ícone de «' + id + '» do site em dia com comum/icones.js');
  // 8.0: cada matéria tem um sinal e uma cor, e todos os ícones que o código pede existem
  const px = ler('comum/pronex.js'), MATS = ['mat', 'filosofia', 'portugues', 'ingles', 'desenho', 'teologia', 'modelacao3d', 'python', 'psicologia', 'hca'];
  ok(MATS.every(m => new RegExp('\\b' + m + ':').test((px.match(/PXCOR = [^;]*;/) || [''])[0].replace(/"/g, ''))), 'as dez matérias têm cor em comum/pronex.js');
  const codigo = ['comum/pronex.js', ...['pronex_study/js', 'pronex_link/js'].flatMap(d => readdirSync(path.join(RAIZ, d)).filter(f => f.endsWith('.js')).map(f => d + '/' + f))].map(ler).join('\n');
  const icones = new Set([...codigo.matchAll(/pxIco\('([a-z0-9]+)'/g)].map(m => m[1])), semIcone = [...icones].filter(i => !PXI[i]); ok(icones.size > 15 && !semIcone.length, icones.size + ' ícones pedidos pelo código, todos em comum/icones.js' + (semIcone.length ? ': faltam ' + semIcone.join(', ') : ''));
  // 8.0: a app não volta a pedir as peças 3D, as capas, a mascote e os filmes antigos
  const velhos = /comum\/(pecas|capas|nex|modelos|videos)\/[a-z{$]|nex3d\.js|cristal3d\.js|nex-fio\.js|abertura\.js|js\/cristal\.js/, com = ['pronex_study/index.html', 'pronex_link/index.html', 'pronex_study/sw.js', 'pronex_link/sw.js', 'fonte/sw.js', ...readdirSync(path.join(RAIZ, 'fonte')).filter(f => f.endsWith('.html')).map(f => 'fonte/' + f)].filter(f => velhos.test(ler(f))); ok(!com.length, 'nada pede os ficheiros antigos' + (com.length ? ': ' + com.join(', ') : ''));
  const lista = f => eval(/const FILES = (\[[\s\S]*?\]);/.exec(ler(f + '/sw.js'))[1]).filter(x => x !== './');
  for (const f of ['pronex_study', 'pronex_link']) { const L = lista(f), faltam = L.filter(x => !existsSync(path.join(RAIZ, f, x))), norma = x => path.join(f, x), usados = [...ler(f + '/index.html').matchAll(/(?:src|href)="([^"#:?]+\.(?:js|css))"/g)].map(m => norma(m[1])).filter(x => !L.map(norma).includes(x)); ok(!faltam.length && !usados.length, f + ': tudo o que a página pede fica guardado para usar sem rede' + [...faltam, ...usados].map(x => ' ' + x).join('')); }
  for (const f of readdirSync(path.join(RAIZ, 'fonte')).filter(x => x.endsWith('.html'))) { const h = ler('fonte/' + f); if (/site-header/.test(h)) ok(NOMES.every(n => h.includes('<span>' + n + '</span>')) && /class="pxn"/.test(h) && /class="tabbar"/.test(h), f + ' tem o menu'); }
}

/* ---------- servidor: o site (fonte/) na raiz e as duas pastas da app ---------- */
const TIPOS = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.webmanifest': 'application/manifest+json', '.png': 'image/png', '.jpg': 'image/jpeg', '.avif': 'image/avif', '.webp': 'image/webp', '.woff2': 'font/woff2', '.json': 'application/json' };
const servidor = createServer(async (req, res) => {
  let p = decodeURIComponent(new URL(req.url, 'http://x').pathname); if (p.endsWith('/')) p += 'index.html';
  if (p.endsWith('/config.js')) { res.writeHead(200, { 'content-type': TIPOS['.js'] }); res.end('/* ensaio sem servidor */'); return; }
  const f = [path.join(RAIZ, 'fonte', p), path.join(RAIZ, p)].find(x => x.startsWith(RAIZ) && existsSync(x));
  if (!f) { res.writeHead(404); res.end(); return; }
  res.writeHead(200, { 'content-type': TIPOS[path.extname(f)] || 'application/octet-stream' }); res.end(await readFile(f));
});
await new Promise(r => servidor.listen(8798, '127.0.0.1', r));
const BASE = 'http://127.0.0.1:8798';
const semente = nome => JSON.parse(readFileSync(path.join(AQUI, 'dados-antigos', nome), 'utf8')).localStorage || JSON.parse(readFileSync(path.join(AQUI, 'dados-antigos', nome), 'utf8'));
const DADOS = Object.assign({}, semente('study-1.48.0.json'), semente('freelancer-0.22.0.json'), { 'pronex-link-modo': 'demo', 'x8-inst': '1', 'x30-video': '1', 'x30-foco': 'psicologia' });
const b = await chromium.launch(process.env.PW_EXE ? { executablePath: process.env.PW_EXE, headless: true } : { channel: 'chrome', headless: true });

for (const [nome, W, H] of TAMANHOS) {
  console.log('\n== ' + nome + ' ==');
  const pc = W > 959, erros = [];
  const contexto = async dados => { const c = await b.newContext({ viewport: { width: W, height: H }, locale: 'pt-PT', reducedMotion: 'reduce', serviceWorkers: 'block' });
    await c.addInitScript(d => { try { sessionStorage.setItem('pronex-splash', '1'); if (d && !localStorage.getItem('ensaio')) { localStorage.setItem('ensaio', '1'); Object.keys(d).forEach(k => localStorage.setItem(k, typeof d[k] === 'string' ? d[k] : JSON.stringify(d[k]))); } } catch (e) { /* sem acesso */ } }, dados);
    const p = await c.newPage(); p.on('pageerror', e => erros.push(e.message)); return [c, p]; };
  const separadores = p => p.evaluate(pc => [...document.querySelectorAll(pc ? '#snav > a, .nav-links > li > a[data-pxt]' : '.tabbar > a')].filter(a => a.offsetHeight).map(a => ({ n: a.querySelector('span').textContent.trim(), atual: a.getAttribute('aria-current') || '', h: Math.round(a.getBoundingClientRect().height), url: a.href, cabe: (s => { const r = s.getBoundingClientRect(), v = a.getBoundingClientRect(); return s.scrollWidth <= s.clientWidth + 1 || getComputedStyle(s).display === 'inline' ? r.left >= -0.5 && r.right <= innerWidth + 0.5 && r.width <= v.width + 1 : false; })(a.querySelector('span')) })), pc);
  const limpo = async p => { await p.waitForTimeout(350); await p.evaluate(() => document.querySelectorAll('.nsheet,.nsheet-bg,.x8sheet,.x8sheet-bg,.folha .x').forEach(e => (e.classList.contains('x') ? e.click() : e.remove()))); };

  // 8.0.2: um ícone sozinho dentro de um botão ou de um círculo tem de estar mesmo ao centro
  const tortos = p => p.evaluate(() => [...document.querySelectorAll('svg')].filter(s => { const c = s.parentElement, r = s.getBoundingClientRect(), v = c.getBoundingClientRect(), e = getComputedStyle(c);
    if (!r.width || c.children.length !== 1 || c.textContent.trim() || v.width > 72 || Math.abs(v.width - v.height) > 6 || !/grid|flex/.test(e.display)) return false;
    return Math.abs(r.x + r.width / 2 - v.x - v.width / 2) > 1.2 || Math.abs(r.y + r.height / 2 - v.y - v.height / 2) > 1.2; }).map(s => location.pathname.split('/')[1] + location.hash + ' .' + s.parentElement.className));
  const foraDoCentro = new Set();
  // 8.0.2: nenhuma palavra se parte a meio por falta de espaço («Fotografi-a»), e no computador o cartão da pessoa cabe no menu
  const partidas = p => p.evaluate(() => { const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT), r = document.createRange(), maus = [];
    while (w.nextNode()) { const n = w.currentNode, e = n.parentElement; if (!e || !e.offsetHeight || e.closest('script,style,pre,code,textarea,[hidden]')) continue;
      for (const m of n.data.matchAll(/[\p{L}]{4,}/gu)) { r.setStart(n, m.index); r.setEnd(n, m.index + m[0].length); const c = [...r.getClientRects()].filter(x => x.width > 1); if (c.length > 1 && c[c.length - 1].top - c[0].top > 6) maus.push(location.pathname.split('/')[1] + location.hash + ' «' + m[0] + '»'); } }
    for (const c of document.querySelectorAll('.card, .post-a, .folha')) { if (!c.offsetHeight || /auto|scroll|hidden|clip/.test(getComputedStyle(c).overflowX)) continue; const v = c.getBoundingClientRect(); const f = [...c.querySelectorAll('button, a, b, p, span')].find(e => { const r = e.getBoundingClientRect(); return r.width && r.right > v.right + 2 && !e.closest('.pxsr,.vh') && ![...(function* () { for (let q = e.parentElement; q && q !== c; q = q.parentElement) yield q; })()].some(q => /auto|scroll|hidden|clip/.test(getComputedStyle(q).overflowX)); }); if (f) maus.push(location.pathname.split('/')[1] + location.hash + ' «' + (f.textContent.trim().slice(0, 24) || f.className) + '» sai do cartão'); }
    const s = document.querySelector('.side'), c = document.getElementById('sidecard'); if (s && c && c.offsetHeight && c.getBoundingClientRect().bottom > innerHeight + 1) maus.push(location.pathname.split('/')[1] + location.hash + ' cartão da pessoa cortado');
    return maus; });
  const cortadas = new Set();

  // visitante sem conta: vê o site, com o menu, e não vê «O teu dia»
  { const [c, p] = await contexto(null); await p.goto(BASE + '/'); ok((await separadores(p)).map(x => x.n).join() === NOMES.join(), 'visitante: o Início tem os cinco separadores'); ok(!(await p.isVisible('#teu-dia')), 'visitante: não vê «O teu dia»'); await c.close(); }
  // o cartão do topo de cada página do site começa por baixo do cabeçalho e da faixa dos separadores
  { const [c, p] = await contexto(null), maus = [];
    for (const u of ['/', '/servicos.html', '/portfolio.html', '/orcamento.html', '/sobre.html', '/contacto.html', '/study.html', '/privacidade.html']) {
      const r = await p.goto(BASE + u); if (!r.ok()) { maus.push(u + ' (não abre)'); continue; }
      const d = await p.evaluate(() => { const v = s => { const e = document.querySelector(s); if (!e || !e.offsetHeight) return null; const r = e.getBoundingClientRect(); return r.width > innerWidth / 2 ? r : null; }, t = document.querySelector('.hero, .page-hero'); const fundo = Math.max(...['.site-header', '.pxn'].map(v).map(r => (r ? r.bottom : 0))); return t ? Math.round(t.getBoundingClientRect().top - fundo) : null; });
      if (d !== null && d < 0) maus.push(u + ' (' + -d + ' px tapados)'); }
    ok(!maus.length, 'site: o topo das páginas não fica tapado pelo cabeçalho' + (maus.length ? ': ' + maus.join(', ') : '')); await c.close(); }

  const [c, p] = await contexto(DADOS);
  const partes = {};
  for (const [parte, url] of [['site', '/'], ['Study', '/pronex_study/'], ['Freelancer', '/pronex_link/']]) { await p.goto(BASE + url); await p.waitForTimeout(700); await limpo(p); partes[parte] = await separadores(p); }
  for (const k of Object.keys(partes)) {
    ok(partes[k].map(x => x.n).join() === NOMES.join(), k + ': os mesmos cinco separadores, pela mesma ordem');
    { const n = partes[k].filter(x => x.atual).length; ok(k === 'site' ? n === 0 : n === 1, k + (k === 'site' ? ': fora da app, nenhum separador marcado' : ': um só separador marcado (' + (partes[k].find(x => x.atual) || {}).n + ')')); }
    ok(partes[k].every(x => x.h >= 44), k + ': separadores com 44 px ou mais');
    ok(partes[k].every(x => x.cabe), k + ': os nomes dos separadores cabem inteiros' + partes[k].filter(x => !x.cabe).map(x => ' (' + x.n + ')').join(''));
  }
  // o que a pessoa fez no Study aparece no Início
  await p.goto(BASE + '/'); await p.waitForTimeout(300);
  ok(await p.isVisible('#teu-dia') && /^(Bom dia|Boa tarde|Boa noite), \S+/.test(await p.textContent('#dia-titulo')), '«O teu dia» aparece a quem usa a app: ' + (await p.textContent('#dia-titulo')));
  ok((await p.textContent('#teu-dia')).trim().length > 30, '«O teu dia» diz como está o dia: ' + (await p.textContent('#teu-dia')).replace(/\s+/g, ' ').trim().slice(0, 90));

  // todos os ecrãs, a partir do Início, só com cliques no menu
  const MENU = await (async () => { await p.goto(BASE + '/pronex_study/'); await p.waitForTimeout(500); return p.evaluate(() => pxMenu.menu.map(t => ({ n: t.nome, subs: t.subs.map(s => s[0]) }))); })();
  let vistos = 0;
  for (const t of MENU) for (const s of t.subs) {
    await p.goto(BASE + '/'); await p.waitForTimeout(150);
    await p.click(`${pc ? '.nav-links > li' : '.tabbar'} > a[data-pxt]:has-text("${t.n}")`); if (t.subs.length < 2) { // um separador com um só ecrã não mostra a segunda linha
      await p.waitForFunction(() => typeof menuV === 'function' || typeof NAV !== 'undefined', null, { timeout: 15000 }); await p.waitForTimeout(500); await limpo(p);
      const r = await p.evaluate(pc => { const n = document.querySelector(pc ? '#snav .pxf' : '#pxn'), v = [...document.querySelectorAll('[data-view]')].find(x => !x.hidden); return { t: document.querySelector(pc ? '#snav > a[aria-current] span' : '.tabbar a[aria-current] span').textContent, linha: !!n && n.offsetHeight > 0, texto: v ? v.innerText.trim().length : 0, sobra: document.documentElement.scrollWidth - innerWidth }; }, pc);
      if (r.t === t.n && !r.linha && r.texto > 10 && r.sobra <= 0) vistos++; else ok(false, t.n + ' ' + JSON.stringify(r)); continue; }
    await p.waitForSelector(pc ? '#snav .pxf a' : '#pxn a', { timeout: 15000 }); await limpo(p);
    const sub = `${pc ? '#snav .pxf' : '#pxn'} a:has-text("${s}")`;
    await p.click(sub); await p.waitForTimeout(400); await limpo(p);
    await p.waitForSelector(`${pc ? '#snav .pxf' : '#pxn'} a[aria-current="page"]:has-text("${s}")`, { timeout: 15000 }).catch(() => {});
    const r = await p.evaluate(pc => { const a = document.querySelector((pc ? '#snav .pxf' : '#pxn') + ' a[aria-current="page"]'), t = document.querySelector(pc ? '#snav > a[aria-current]' : '.tabbar a[aria-current]');
      const vista = [...document.querySelectorAll('[data-view]')].find(x => !x.hidden) || document.getElementById('vista');
      return { s: a ? a.querySelector('span').textContent : '', t: t ? t.querySelector('span').textContent : '', texto: vista ? vista.innerText.trim().length : 0, sobra: document.documentElement.scrollWidth - innerWidth, onde: location.pathname + location.hash }; }, pc);
    const bom = r.s === s && r.t === t.n && r.texto > 10 && r.sobra <= 0; if (bom) vistos++;
    if (!bom) ok(false, t.n + ' › ' + s + ' ' + JSON.stringify(r));
    for (const x of await tortos(p)) foraDoCentro.add(x); for (const x of await partidas(p)) cortadas.add(x);
  }
  ok(vistos === MENU.reduce((a, t) => a + t.subs.length, 0), 'chega-se a todos os ecrãs pelo menu (' + vistos + ')');
  // Aprender, em cada matéria, com um tópico já praticado, outro a meio e outro por ver
  for (const d of ['mat', 'filosofia']) { await p.evaluate(d => localStorage.setItem('x30-foco', d), d); await p.goto(BASE + '/#x'); await p.goto(BASE + '/pronex_study/#aprender'); await p.waitForSelector('.tpt', { timeout: 15000 }).catch(() => {}); await limpo(p);
    await p.evaluate(() => { const [a, b] = document.querySelectorAll('.tpt'); a.className = 'tpt ja'; a.innerHTML = pxIco('certo', 14); b.className = 'tpt meio'; }); for (const x of await tortos(p)) foraDoCentro.add(x); }
  await p.evaluate(() => localStorage.setItem('x30-foco', 'psicologia'));
  ok(!cortadas.size, 'nenhuma palavra partida a meio, nada sai dos cartões e o menu cabe no ecrã' + (cortadas.size ? ': ' + [...cortadas].slice(0, 12).join(' | ') : ''));
  ok(!foraDoCentro.size, 'os ícones estão ao centro dos seus botões' + (foraDoCentro.size ? ': ' + [...foraDoCentro].slice(0, 8).join(' | ') : ''));

  // tudo ligado: do Início abre-se uma disciplina e uma área; do Study passa-se uma pergunta e uma pesquisa para o Freelancer, já escritas
  await p.goto(BASE + '/pronex_study/#disciplina/psicologia'); await p.waitForFunction(() => /Psicologia/.test((document.querySelector('#v-disc h1') || {}).textContent || ''), null, { timeout: 15000 }).catch(() => {});
  ok(/Psicologia/.test(await p.evaluate(() => (document.querySelector('#v-disc h1') || {}).textContent || '')), 'o endereço da matéria abre a página de Psicologia');
  await limpo(p); await p.click('#v-disc [data-pxperg]'); await p.waitForSelector('.folha #nd-titulo, .folha input', { timeout: 15000 }).catch(() => {}); await p.waitForTimeout(300);
  ok(await p.evaluate(() => location.pathname.includes('pronex_link') && /Fazer uma pergunta/.test(document.querySelector('.folha').innerText)), 'da disciplina, «Perguntar» abre a pergunta nas Dúvidas');
  await p.goto(BASE + '/#x'); await p.goto(BASE + '/pronex_link/#area/video'); await p.waitForFunction(() => typeof F !== 'undefined' && F.pedArea === 'video', null, { timeout: 15000 }).catch(() => {});
  ok(await p.evaluate(() => typeof F !== 'undefined' && F.pedArea === 'video' && NAV.v === 'pedidos'), 'o endereço da área de vídeo abre os pedidos dessa área');
  await p.goto(BASE + '/pronex_study/'); await p.waitForTimeout(500); await limpo(p);
  await p.evaluate(() => X11.tool('find')); await p.fill('#x11-sq', 'video'); await p.click('.pxr a[data-pxq]'); await p.waitForSelector('#pg-q', { timeout: 15000 }).catch(() => {}); await p.waitForTimeout(300);
  ok(await p.evaluate(() => (document.querySelector('#pg-q') || {}).value) === 'video', 'uma pesquisa feita no Study continua no Freelancer, com o mesmo texto');
  await p.evaluate(() => { const x = document.querySelector('.folha .x'); if (x) x.click(); });

  // 8.0: na primeira vez a pessoa diz o que quer, escolhe a matéria (e o ano, se houver) e o Início mostra o passo seguinte
  await p.evaluate(() => { for (const k of ['x30-video', 'x30-foco', 'x80-objetivos']) localStorage.removeItem(k); }); await p.goto(BASE + '/pronex_link/'); await p.goto(BASE + '/pronex_study/'); await p.waitForSelector('.fe', { timeout: 15000 }).catch(() => {});
  ok(await p.evaluate(() => document.querySelectorAll('.fe [data-q]').length >= 5), 'primeira vez: a app pergunta o que a pessoa quer conseguir');
  await p.locator('.fe [data-q="exames"]').click(); await p.locator('.fe [data-ok]').click(); await p.waitForTimeout(400); await p.locator('.fe .cad').first().click(); await p.waitForTimeout(300);
  for (let i = 0; i < 3 && await p.locator('.fe').count(); i++) { const x = p.locator('.fe [data-ok]:visible, .fe [data-a]:visible').first(); if (await x.count()) await x.click(); await p.waitForTimeout(500); }
  ok(await p.evaluate(() => !!localStorage.getItem('x30-foco') && JSON.parse(localStorage.getItem('x80-objetivos')).quer.includes('exames') && document.querySelectorAll('#v-home .passo').length === 1 && !document.querySelector('.fe')), 'depois de escolher, o Início mostra um só passo seguinte');
  await p.waitForSelector('#v-home .pdia .ops button', { timeout: 15000 }).catch(() => {}); ok(await p.locator('#v-home .pdia .ops button').count() === 4 && await p.locator('#v-home .sug').count() === 1, 'o Início tem a pergunta do dia e uma sugestão');
  await p.locator('#v-home .pdia .ops button').first().click(); await p.waitForTimeout(200); ok(await p.locator('#v-home .pdia .resp').count() === 1 && await p.evaluate(() => Object.keys(JSON.parse(localStorage.getItem('x80-desafios'))).length === 1), 'responder mostra a explicação e guarda a resposta');
  await p.evaluate(() => localStorage.setItem('x30-foco', 'psicologia'));
  await p.goto(BASE + '/#x'); await p.goto(BASE + '/pronex_study/#caso/filosofia/fil-08'); await p.waitForSelector('.fe h1', { timeout: 15000 }).catch(() => {}); ok(/galinha/.test(await p.textContent('.fe h1').catch(() => '')), 'o endereço de um caso partilhado abre esse caso');
  await p.goto(BASE + '/#x'); await p.goto(BASE + '/pronex_study/#ideia/logotipo'); await p.waitForTimeout(900); ok(/logótipo/.test(await p.textContent('#v-home .sug').catch(() => '')), 'tocar num lembrete abre o Início com essa ideia');

  // recarregar fica no mesmo ecrã; voltar atrás regressa ao ecrã anterior, também de uma parte para a outra
  await p.goto(BASE + '/pronex_study/#ranking'); await p.waitForTimeout(500); await p.reload(); await p.waitForTimeout(500);
  ok(await p.evaluate(() => menuV()) === 'rank', 'recarregar no Ranking fica no Ranking');
  await p.click(`${pc ? '#snav' : '.tabbar'} > a:has-text("Trabalhos")`); await p.waitForFunction(() => typeof NAV !== 'undefined'); await p.waitForTimeout(400);
  await p.goBack(); await p.waitForFunction(() => typeof menuV === 'function'); await p.waitForTimeout(500);
  ok(await p.evaluate(() => menuV()) === 'rank', 'voltar atrás, de Trabalhos, regressa ao Ranking');
  await p.goto(BASE + '/pronex_link/#conversas'); await p.waitForTimeout(400);
  ok(await p.evaluate(() => NAV.v) === 'conversas', 'um endereço antigo do Freelancer (#conversas) abre o ecrã certo');
  // sair da conta apaga o resumo do dia
  await p.evaluate(() => pxResumo(null)); await p.goto(BASE + '/'); ok(!(await p.isVisible('#teu-dia')), 'sem sessão, «O teu dia» deixa de aparecer');
  ok(!erros.length, 'sem erros de JavaScript' + (erros.length ? ': ' + [...new Set(erros)].slice(0, 3).join(' | ') : ''));
  await c.close();
}
await b.close(); servidor.close();
console.log(falhas ? '\n' + falhas + ' problema(s).' : '\nMenu único: sem problemas.');
process.exit(falhas ? 1 : 0);
