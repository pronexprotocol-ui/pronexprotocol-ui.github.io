// PRONEX · ensaio do menu único (site, Study e Freelancer).
// Confirma que as três partes mostram o mesmo menu e que se chega a todos os ecrãs por ele, com cliques a sério,
// no telemóvel, no tablet e no computador. Também confirma «O teu dia» no Início e que o visitante sem conta não o vê.
// Correr em .github/pronex/app:  npm ci && node menu.mjs
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright-core';
const AQUI = path.dirname(fileURLToPath(import.meta.url)), RAIZ = path.resolve(AQUI, '../../..');
let falhas = 0;
const ok = (c, m) => { console.log((c ? '  ✓ ' : '  ✗ ') + m); if (!c) falhas++; };
const ler = f => readFileSync(path.join(RAIZ, f), 'utf8');
const NOMES = ['Início', 'Estudar', 'Trabalhos', 'Comunidade', 'Perfil'];
const TAMANHOS = [['telemóvel estreito', 320, 640], ['telemóvel', 375, 812], ['tablet', 820, 1180], ['computador', 1366, 800]];

/* ---------- código: uma só definição ---------- */
console.log('\n== código ==');
ok(ler('pronex_study/js/marca.js') === ler('pronex_link/js/marca.js'), 'js/marca.js é igual nas duas pastas');
ok(ler('pronex_study/css/marca.css') === ler('pronex_link/css/marca.css'), 'css/marca.css é igual nas duas pastas');
{
  // os ícones do menu vêm do mesmo ficheiro (comum/icones.js) na app e no site
  const { PXI } = createRequire(import.meta.url)(path.join(RAIZ, 'comum/icones.js')), pagina = ler('fonte/index.html');
  ok(/pxIco\(/.test(ler('pronex_study/js/marca.js')) && /comum', 'icones\.js'/.test(ler('fonte/_nao-publicar/menu.js')), 'a app e o site usam comum/icones.js no menu');
  for (const id of ['estudar', 'trabalhos', 'comunidade', 'perfil']) ok(pagina.includes(PXI[id][0]), 'ícone de «' + id + '» do site em dia com comum/icones.js');
  // as peças 3D que o código pede existem todas, nos dois tamanhos
  const pedidas = new Set([...['comum/pronex.js', 'pronex_study/js/07-cartoes-ferramentas.js', 'pronex_study/js/nova.js', 'pronex_link/js/04-pecas.js', 'pronex_link/js/05-ecra-inicio.js'].flatMap(f => [...ler(f).matchAll(/pxPeca\('([a-z0-9_]+)'|peca: '([a-z0-9_]+)'/g)].map(m => m[1] || m[2])), ...[...ler('comum/pronex.js').matchAll(/(?:: \[|Bronze: |Prata: |Ouro: |Safira: |Diamante: )'([a-z0-9_]+)'/g)].map(m => m[1])]);
  const faltam = [...pedidas].filter(n => !existsSync(path.join(RAIZ, 'comum/pecas', n + '.webp')) || !existsSync(path.join(RAIZ, 'comum/pecas', n + '-g.webp')));
  ok(pedidas.size > 25 && !faltam.length, pedidas.size + ' peças 3D pedidas pelo código, todas em comum/pecas/' + (faltam.length ? ': faltam ' + faltam.join(', ') : ''));
  // 6.1: o Nex. As animações existem todas, dão sempre um corpo inteiro (sem contas partidas), e tudo o que o código lhe pede existe
  const w = { document: {}, navigator: {}, performance }; w.window = w; vm.createContext(w); for (const f of ['comum/cristal3d.js', 'comum/nex3d.js']) vm.runInContext(ler(f), w);
  const GE = w.PXNEX.GESTOS, nomes = Object.keys(GE), modelo = JSON.parse(ler('comum/modelos/guardiao.json')), partes = modelo.partes.map(q => q.n), tortas = nomes.filter(k => [0, .3, .5, .8, 1].some(u => { const q = w.PXNEX.pose({ t: u * GE[k].d * .999, acao: k, desde: 0 }); return !q.T.every(Number.isFinite) || Object.entries(q.pose).some(([z, m]) => !partes.includes(z) || (m && !Array.from(m).every(Number.isFinite))); }));
  ok(nomes.length >= 50 && !tortas.length, 'o Nex tem ' + nomes.length + ' animações, todas com o corpo inteiro' + (tortas.length ? ': falham ' + tortas.join(', ') : ''));
  const app = ['comum/pronex.js', 'pronex_study/js/foco.js', 'pronex_study/js/disciplinas.js', ...readdirSync(path.join(RAIZ, 'pronex_link/js')).filter(f => f.endsWith('.js')).map(f => 'pronex_link/js/' + f)].map(ler).join('\n');
  const usos = [...app.matchAll(/(?:const gestoDeHoje = .*|comp\.nex\.fazer\(l.*|const c = s\.combo.*|vida: \[[^\]]*\]|pxNex\([^\n]*?, true, [^\n]*?\) ?[+:]|, GESTO = \{[^}]*\})/g)].flatMap(m => [...m[0].replace(/^pxNex\(.*?, true, /, '').replace(/^, GESTO = |\w+: (?=')/g, '').matchAll(/'([a-z_0-9 ]+)'/g)].flatMap(x => x[1].split(' '))).concat([...app.matchAll(/'nex:([a-z_0-9]+)'/g)].map(m => m[1]));
  const semGesto = [...new Set(usos)].filter(k => !GE[k]); ok(new Set(usos).size > 25 && !semGesto.length, new Set(usos).size + ' animações pedidas pela app, todas em comum/nex3d.js' + (semGesto.length ? ': faltam ' + semGesto.join(', ') : ''));
  for (const f of ['pronex_study/sw.js', 'pronex_link/sw.js']) ok(ler(f).includes('../comum/nex-fio.js'), f + ' guarda o fio do Nex para usar sem rede');
  const poses = [...ler('comum/pronex.js').match(/var POSES = \{([^}]*)\}/)[1].matchAll(/(\w+):/g)].map(m => m[1]); ok(poses.length === 11 && poses.every(k => existsSync(path.join(RAIZ, 'comum/nex/guardiao', k + '.webp'))), 'as ' + poses.length + ' imagens do Nex existem');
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
const GL = ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']; // para haver 3D sem placa gráfica
const b = await chromium.launch(process.env.PW_EXE ? { executablePath: process.env.PW_EXE, headless: true, args: GL } : { channel: 'chrome', headless: true, args: GL });

for (const [nome, W, H] of TAMANHOS) {
  console.log('\n== ' + nome + ' ==');
  const pc = W > 959, erros = [];
  const contexto = async dados => { const c = await b.newContext({ viewport: { width: W, height: H }, locale: 'pt-PT', reducedMotion: 'reduce', serviceWorkers: 'block' });
    await c.addInitScript(d => { try { sessionStorage.setItem('pronex-splash', '1'); if (d && !localStorage.getItem('ensaio')) { localStorage.setItem('ensaio', '1'); Object.keys(d).forEach(k => localStorage.setItem(k, typeof d[k] === 'string' ? d[k] : JSON.stringify(d[k]))); } } catch (e) { /* sem acesso */ } }, dados);
    const p = await c.newPage(); p.on('pageerror', e => erros.push(e.message)); return [c, p]; };
  const separadores = p => p.evaluate(pc => [...document.querySelectorAll(pc ? '#snav > a, .nav-links > li > a' : '.tabbar > a')].filter(a => a.offsetHeight).map(a => ({ n: a.querySelector('span').textContent.trim(), atual: a.getAttribute('aria-current') || '', h: Math.round(a.getBoundingClientRect().height), url: a.href, cabe: (s => { const r = s.getBoundingClientRect(), v = a.getBoundingClientRect(); return s.scrollWidth <= s.clientWidth + 1 || getComputedStyle(s).display === 'inline' ? r.left >= -0.5 && r.right <= innerWidth + 0.5 && r.width <= v.width + 1 : false; })(a.querySelector('span')) })), pc);
  const limpo = async p => { await p.waitForTimeout(350); await p.evaluate(() => document.querySelectorAll('.nsheet,.nsheet-bg,.x8sheet,.x8sheet-bg,.folha .x').forEach(e => (e.classList.contains('x') ? e.click() : e.remove()))); };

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
    ok(partes[k].filter(x => x.atual).length === 1, k + ': um só separador marcado (' + (partes[k].find(x => x.atual) || {}).n + ')');
    ok(partes[k].every(x => x.h >= 44), k + ': separadores com 44 px ou mais');
    ok(partes[k].every(x => x.cabe), k + ': os nomes dos separadores cabem inteiros' + partes[k].filter(x => !x.cabe).map(x => ' (' + x.n + ')').join(''));
  }
  // o que a pessoa fez no Study aparece no Início
  await p.goto(BASE + '/'); await p.waitForTimeout(300);
  ok(await p.isVisible('#teu-dia') && /^(Bom dia|Boa tarde|Boa noite), \S+/.test(await p.textContent('#dia-titulo')), '«O teu dia» aparece a quem usa a app: ' + (await p.textContent('#dia-titulo')));
  ok(/exercício|Objetivo/.test(await p.textContent('.dia-grid')), '«O teu dia» diz o que falta estudar: ' + (await p.textContent('.dia-foco .dia-p')));

  // todos os ecrãs, a partir do Início, só com cliques no menu
  const MENU = await (async () => { await p.goto(BASE + '/pronex_study/'); await p.waitForTimeout(500); return p.evaluate(() => pxMenu.menu.map(t => ({ n: t.nome, subs: t.subs.map(s => s[0]) }))); })();
  let vistos = 0;
  for (const t of MENU) for (const s of t.subs) {
    await p.goto(BASE + '/'); await p.waitForTimeout(150);
    await p.click(`${pc ? '.nav-links > li' : '.tabbar'} > a:has-text("${t.n}")`); await p.waitForSelector(pc ? '#snav .pxf a' : '#pxn a', { timeout: 15000 }); await limpo(p);
    const sub = `${pc ? '#snav .pxf' : '#pxn'} a:has-text("${s}")`;
    await p.click(sub); await p.waitForTimeout(400); await limpo(p);
    await p.waitForSelector(`${pc ? '#snav .pxf' : '#pxn'} a[aria-current="page"]:has-text("${s}")`, { timeout: 15000 }).catch(() => {});
    const r = await p.evaluate(pc => { const a = document.querySelector((pc ? '#snav .pxf' : '#pxn') + ' a[aria-current="page"]'), t = document.querySelector(pc ? '#snav > a[aria-current]' : '.tabbar a[aria-current]');
      const vista = [...document.querySelectorAll('[data-view]')].find(x => !x.hidden) || document.getElementById('vista');
      return { s: a ? a.querySelector('span').textContent : '', t: t ? t.querySelector('span').textContent : '', texto: vista ? vista.innerText.trim().length : 0, sobra: document.documentElement.scrollWidth - innerWidth, onde: location.pathname + location.hash }; }, pc);
    const bom = r.s === s && r.t === t.n && r.texto > 10 && r.sobra <= 0; if (bom) vistos++;
    if (!bom) ok(false, t.n + ' › ' + s + ' ' + JSON.stringify(r));
  }
  ok(vistos === MENU.reduce((a, t) => a + t.subs.length, 0), 'chega-se a todos os ecrãs pelo menu (' + vistos + ')');

  // tudo ligado: do Início abre-se uma disciplina e uma área; do Study passa-se uma pergunta e uma pesquisa para o Freelancer, já escritas
  await p.goto(BASE + '/'); await p.waitForTimeout(300);
  // 6.0: o Início mostra só a matéria em foco; o endereço de cada matéria continua a abrir a página dela
  ok(await p.evaluate(() => document.querySelectorAll('.dia-foco').length === 1 && !document.querySelector('.dia-d')), '«O teu dia» mostra uma só matéria');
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

  // 6.0: na primeira vez aparece o vídeo de boas-vindas, com os botões à vista, e depois a escolha da matéria; o que se escolhe fica à frente
  await p.evaluate(() => { localStorage.removeItem('x30-video'); localStorage.removeItem('x30-foco'); }); await p.goto(BASE + '/pronex_link/'); await p.goto(BASE + '/pronex_study/'); await p.waitForFunction(() => !!localStorage.getItem('x30-foco'), null, { timeout: 9000 }).catch(() => {}); await p.waitForTimeout(1200);
  ok(await p.evaluate(() => !!localStorage.getItem('x30-foco') && !document.querySelector('.fe,.pxt')), 'quem já tem exercícios feitos noutro aparelho não vê outra vez o vídeo nem a escolha: abre na última matéria');   // 8.3
  await p.evaluate(() => { localStorage.removeItem('x30-foco'); FOCO.boasVindas(() => FOCO.escolher({ primeira: true })); }); await p.waitForSelector('.pxt video', { timeout: 15000 }).catch(() => {});
  ok(await p.evaluate(() => [...document.querySelectorAll('.pxt-b button')].every(b => { const r = b.getBoundingClientRect(); return r.height >= 44 && r.right <= innerWidth && b.contains(document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2)); })), 'primeira vez: o vídeo de boas-vindas abre e não tapa os botões');
  await p.click('.pxt [data-t=x]', { timeout: 5000 }).catch(() => {}); await p.waitForSelector('.fe', { timeout: 6000 }).catch(() => {}); await p.waitForTimeout(500);
  ok(await p.evaluate(() => document.querySelectorAll('.fe').length === 1), 'depois do vídeo, a pessoa escolhe a matéria');
  await p.evaluate(() => [...document.querySelectorAll('.fe button')].find(b => /^Escolher/.test(b.textContent)).click()); await p.waitForTimeout(700);
  ok(await p.evaluate(() => !!localStorage.getItem('x30-foco') && document.querySelectorAll('#v-home .fc-go').length === 1 && !document.querySelector('.fe,.pxt')), 'a matéria escolhida fica à frente em Hoje');
  await p.evaluate(() => localStorage.setItem('x30-foco', 'psicologia'));
  // 6.2: o Nex em 3D desenha-se fora da página (comum/nex-fio.js); se esse fio falhar, continua a mexer-se dentro dela
  await p.emulateMedia({ reducedMotion: 'no-preference' });
  for (const semFio of [false, true]) {
    if (semFio) await c.route('**/nex-fio.js', r => r.abort()); await p.goto(BASE + '/pronex_link/'); await p.waitForTimeout(300);
    await p.evaluate(() => { const d = document.createElement('div'); d.id = 'nx'; d.style.cssText = 'position:fixed;left:20px;top:20px;z-index:999'; d.innerHTML = pxNex('normal', 120, true, 'ola'); document.body.appendChild(d); });
    const vivo = await p.waitForSelector('#nx .pxnex.vivo canvas.viva', { timeout: 25000 }).then(() => true).catch(() => false), pinta = async () => (await p.locator('#nx').screenshot()).toString('base64');
    const a = vivo ? await pinta() : 0; await p.waitForTimeout(700); const b2 = vivo ? await pinta() : 0;
    ok(vivo && a !== b2, 'o Nex aparece em 3D e mexe-se ' + (semFio ? 'na página, quando o fio à parte falha' : 'fora da página')); if (semFio) await c.unroute('**/nex-fio.js');
  }
  await p.emulateMedia({ reducedMotion: 'reduce' });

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
