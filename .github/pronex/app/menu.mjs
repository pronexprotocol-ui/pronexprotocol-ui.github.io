// PRONEX · ensaio do menu único (site, Estudar e Trabalhos). 9.0
// Confirma que a PRONEX é uma só app: o mesmo menu, a mesma abertura, a mesma pesquisa e o mesmo nome nas três partes, e que se chega a todos
// os ecrãs só com cliques, no telemóvel, no tablet e no computador. Confirma também que as peças e as poses do Nex pedidas pelo código existem.
// Correr em .github/pronex/app:  npm ci && node menu.mjs
import { createServer } from 'node:http'; import { readFile } from 'node:fs/promises'; import { existsSync, readFileSync, readdirSync } from 'node:fs'; import path from 'node:path'; import { createRequire } from 'node:module'; import { fileURLToPath } from 'node:url'; import { chromium } from 'playwright-core';
const AQUI = path.dirname(fileURLToPath(import.meta.url)), RAIZ = path.resolve(AQUI, '../../..'); let falhas = 0;
const ok = (c, m) => { console.log((c ? '  ✓ ' : '  ✗ ') + m); if (!c) falhas++; }, ler = f => readFileSync(path.join(RAIZ, f), 'utf8'), ficheiros = (d, x) => readdirSync(path.join(RAIZ, d)).filter(f => f.endsWith(x)).map(f => d + '/' + f);
const { MENU } = createRequire(import.meta.url)(path.join(RAIZ, 'comum/menu.js')), NOMES = MENU.map(m => m.nome), TAMANHOS = [['telemóvel estreito', 320, 640], ['telemóvel', 390, 844], ['tablet', 820, 1180], ['computador', 1366, 800]];

console.log('\n== código ==');
ok(ler('pronex_study/js/marca.js') === ler('pronex_link/js/marca.js') && ler('pronex_study/css/marca.css') === ler('pronex_link/css/marca.css'), 'js/marca.js e css/marca.css são iguais nas duas pastas');
ok(NOMES.join() === 'Início,Estudar,Trabalhos,Comunidade,Perfil', 'os cinco separadores são os de sempre');
{ const paginas = [...ficheiros('fonte', '.html'), ...ficheiros('fonte/en', '.html')].filter(f => !/http-equiv="refresh"/.test(ler(f))), sem = paginas.filter(f => { const h = ler(f); return !/id="snav"/.test(h) || !/id="pxn"|class="pxn"/.test(h) || !/id="tabbar"/.test(h) || !/id="pxs"/.test(h); });
  ok(paginas.length > 50 && !sem.length, 'as ' + paginas.length + ' páginas do site têm o menu e a abertura' + (sem.length ? ': faltam em ' + sem.slice(0, 4).join(', ') : ''));
  const nomes = [...paginas, 'pronex_study/index.html', 'pronex_link/index.html'].filter(f => !/<title>PRONEX<\/title>/.test(ler(f))); ok(!nomes.length, 'o separador do navegador diz só PRONEX em toda a parte' + (nomes.length ? ': ' + nomes.slice(0, 4).join(', ') : '')); }
{ const JS = [...ficheiros('comum', '.js'), ...ficheiros('pronex_study/js', '.js'), ...ficheiros('pronex_link/js', '.js')], T = JS.map(ler).join('\n');
  const pedidas = new Set([...T.matchAll(/(?:pxPeca|pxFigura)\('([a-z0-9_]+)'|(?:peca|figura): '([a-z0-9_]+)'/g)].map(m => m[1] || m[2])), faltam = [...pedidas].filter(n => !['objetos/' + n + '.webp', 'materias/' + n + '.svg'].some(f => existsSync(path.join(RAIZ, 'comum', f))));
  ok(pedidas.size > 12 && !faltam.length, pedidas.size + ' figuras pedidas pelo código, todas em comum/' + (faltam.length ? ': faltam ' + faltam.join(', ') : ''));
  // cada gesto pedido (também os encadeados, «certo>parado») existe em comum/kz.js e tem a imagem parada que se mostra antes de ele se mexer
  const kz = ler('comum/_fabrico/kz/gestos.js'), nomes = Object.fromEntries([...ler('comum/pronex.js').match(/POSES = \{([^}]*)\}/)[1].matchAll(/(\w+): '([\w-]+)'/g)].map(m => [m[1], m[2]])), gestos = new Set([...kz.matchAll(/^ {2}(\w+): \{ d: /gm)].map(m => m[1])); for (const m of kz.match(/for \(const n of \[([^\]]*)\]\) G\[n \+ '-e'\]/)[1].matchAll(/'(\w+)'/g)) gestos.add(m[1] + '-e');
  const usadas = new Set(); for (const m of T.matchAll(/pxNex\(([^)]*?), ?\d+|'nex:([\w-]+)'|\.(?:fazer|casa)\('([\w-]+)'/g)) for (const q of m[1] ? [...m[1].matchAll(/'([\w>-]+)'/g)].flatMap(x => x[1].split('>')) : [m[2] || m[3]]) if (q !== 'cara') usadas.add(nomes[q] || q);
  const sem = [...usadas].filter(g => !gestos.has(g)), semImg = [...usadas].filter(g => !/^(andar|certo)-e$/.test(g) && !existsSync(path.join(RAIZ, 'comum/kz', g + '-c.webp')));
  ok(gestos.size > 15 && usadas.size > 8 && !sem.length && !semImg.length, usadas.size + ' gestos do Kaizer em 2D pedidos, todos desenhados e com imagem parada' + (sem.length ? ': faltam ' + sem.join(', ') : '') + (semImg.length ? '; sem imagem: ' + semImg.join(', ') : ''));
  ok(!existsSync(path.join(RAIZ, 'comum/_fabrico/figuras/kz')) && !['base', 'cabeca', 'corpo', 'gestos'].some(n => /drawImage|new Image|\.(webp|png|jpe?g|svg)/.test(ler('comum/_fabrico/kz/' + n + '.js'))), 'nenhum desenho dele é usado como imagem: o personagem é todo desenhado por código'); }

const TIPOS = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.webmanifest': 'application/manifest+json', '.png': 'image/png', '.jpg': 'image/jpeg', '.avif': 'image/avif', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.json': 'application/json', '.mp4': 'video/mp4', '.mp3': 'audio/mpeg', '.ico': 'image/x-icon' };
const servidor = createServer(async (req, res) => {
  let p = decodeURIComponent(new URL(req.url, 'http://x').pathname); if (p.endsWith('/')) p += 'index.html'; if (p.endsWith('/config.js')) { res.writeHead(200, { 'content-type': TIPOS['.js'] }); res.end('/* ensaio sem servidor */'); return; }
  const f = [path.join(RAIZ, p), path.join(RAIZ, 'fonte', p)].find(x => x.startsWith(RAIZ) && existsSync(x)); if (!f) { res.writeHead(404); res.end(); return; } res.writeHead(200, { 'content-type': TIPOS[path.extname(f)] || 'application/octet-stream' }); res.end(await readFile(f)); });
await new Promise(r => servidor.listen(8798, '127.0.0.1', r)); const BASE = 'http://127.0.0.1:8798';
const semente = n => { const j = JSON.parse(readFileSync(path.join(AQUI, 'dados-antigos', n), 'utf8')); return j.localStorage || j; }, DADOS = { ...semente('study-1.48.0.json'), ...semente('freelancer-0.22.0.json'), 'pronex-link-modo': 'demo', 'x8-inst': '1', 'x30-video': '1', 'x30-foco': 'psicologia' };
const b = await chromium.launch(process.env.PW_EXE ? { executablePath: process.env.PW_EXE, headless: true } : { channel: 'chrome', headless: true });
{ // o personagem (comum/kz.js): cada gesto desenha-se em qualquer instante e em qualquer quadro, sem erros
  const p = await b.newPage(); await p.setContent('<canvas id="c" width="200" height="260"></canvas>'); await p.addScriptTag({ path: path.join(RAIZ, 'comum/kz.js') });
  const r = await p.evaluate(() => { const g = document.getElementById('c').getContext('2d'), maus = new Set(), chao = new Set(), tortos = new Set(); let n = 0; for (const G of pxKz.GESTOS) for (const q of Object.keys(pxKz.QUADROS)) for (let t = -1; t < 7; t += .61) try { const O = pxKz.instante(g, { gesto: G, t, quadro: q, x: 0, y: 0, w: 160, relogio: t * 3 }); n++; if (![...O.C, ...O.n].every(Number.isFinite)) maus.add(G); if (!/^(sentar|letras)/.test(G)) { const an = Math.atan2(O.Mh[2], O.Mh[8]); for (const q of O.pe) { if ([-28, 0, 42, 62].some(z => q.f([0, 0, z])[1] > 9)) chao.add(G + ' aos ' + t.toFixed(1) + ' s'); const a = q.f([0, 0, 0]), b = q.f([0, 0, 20]); let d = Math.atan2(b[0] - a[0], b[2] - a[2]) - an; d = Math.atan2(Math.sin(d), Math.cos(d)); if (Math.abs(d) > .5) tortos.add(G + ' (' + d.toFixed(2) + ')'); } } } catch (e) { maus.add(G + ' (' + e.message + ')'); } return { n, maus: [...maus], chao: [...chao], tortos: [...tortos] }; }); await p.close();
  // a física (pedido de 25-12-2026): os pés não entram no chão e apontam para onde o corpo aponta, nunca um para cada lado
  ok(!r.chao.length, 'os pés nunca entram no chão' + (r.chao.length ? ': ' + r.chao.join(', ') : '')); ok(!r.tortos.length, 'os pés apontam para a frente em todos os gestos' + (r.tortos.length ? ': ' + r.tortos.join(', ') : ''));
  ok(r.n > 900 && !r.maus.length, 'os gestos do Kaizer desenham-se em ' + r.n + ' instantes sem erros' + (r.maus.length ? ': ' + r.maus.join(', ') : '')); }
for (const [nome, W, H] of TAMANHOS) {
  console.log('\n== ' + nome + ' ==');
  const pc = W >= 900, erros = [], SEP = pc ? '#snav > a' : '#tabbar > a', c = await b.newContext({ viewport: { width: W, height: H }, locale: 'pt-PT', reducedMotion: 'reduce', serviceWorkers: 'block' });
  await c.route(u => u.hostname !== '127.0.0.1', r => r.abort());
  await c.addInitScript(d => { try { sessionStorage.setItem('pronex-splash', '1'); if (!localStorage.getItem('ensaio')) { localStorage.setItem('ensaio', '1'); Object.keys(d).forEach(k => localStorage.setItem(k, typeof d[k] === 'string' ? d[k] : JSON.stringify(d[k]))); } } catch (e) { /* sem acesso */ } }, DADOS);
  const p = await c.newPage(); p.setDefaultTimeout(12000); p.on('pageerror', e => erros.push(e.message));
  const limpo = async () => { await p.waitForTimeout(300); await p.evaluate(() => document.querySelectorAll('.nsheet,.nsheet-bg,.x8sheet,.x8sheet-bg,.folha .x').forEach(e => (e.classList.contains('x') ? e.click() : e.remove()))); };
  const partes = {};
  for (const [parte, url] of [['site', '/'], ['Estudar', '/pronex/'], ['Trabalhos', '/pronex_link/']]) {
    await p.goto(BASE + url); await p.waitForTimeout(600); await limpo();
    partes[parte] = await p.evaluate(s => ({ sep: [...document.querySelectorAll(s)].filter(a => a.offsetHeight).map(a => { const t = a.querySelector('span'), r = t.getBoundingClientRect(), v = a.getBoundingClientRect(); return { n: t.textContent.trim(), atual: !!a.getAttribute('aria-current'), h: v.height, cabe: r.left >= -.5 && r.right <= innerWidth + .5 && r.width <= v.width + 1 }; }), titulo: document.title, icone: (document.querySelector('link[rel=icon][type]') || {}).href || '', topo: (r => [Math.round(r.top), Math.round(r.height)])(document.querySelector('.pxh-b').getBoundingClientRect()), acoes: [...document.querySelectorAll('.pxh-a > *')].filter(x => x.offsetWidth).map(x => x.dataset.pxa || 'lingua') }), SEP); }
  for (const k of Object.keys(partes)) { const x = partes[k]; ok(x.sep.map(y => y.n).join() === NOMES.join() && x.sep.filter(y => y.atual).length === 1 && x.sep.every(y => y.h >= (pc ? 38 : 44) && y.cabe), k + ': os cinco separadores, inteiros, com um só marcado (' + (x.sep.find(y => y.atual) || {}).n + ')'); }
  ok(new Set(Object.values(partes).map(x => x.titulo)).size === 1 && partes.site.titulo === 'PRONEX' && new Set(Object.values(partes).map(x => x.icone)).size === 1, 'o nome e o ícone do separador são os mesmos nas três partes');
  ok(new Set(Object.values(partes).map(x => x.topo.join())).size === 1, 'a barra de cima está no mesmo sítio e tem a mesma altura nas três partes: ' + Object.values(partes).map(x => x.topo.join('/')).join(' '));
  ok(Object.values(partes).every(x => x.acoes.includes('procurar') && x.acoes.includes('menu')), 'procurar e o menu completo estão à mão nas três partes');

  // todos os ecrãs, a partir do Início, só com cliques
  let vistos = 0;
  for (const t of MENU) for (const s of t.subs) {
    await p.goto(BASE + '/'); await p.waitForTimeout(150); await p.click(`${SEP}:has-text("${t.nome}")`); await p.waitForSelector('#pxn .pxn-g:not([hidden]) a', { timeout: 15000 }); await limpo();
    await p.click(`#pxn .pxn-g:not([hidden]) a:nth-child(${t.subs.indexOf(s) + 1})`); await p.waitForSelector(`#pxn a[aria-current="page"]:has-text("${s[0]}")`, { timeout: 15000 }).catch(() => {}); await limpo();
    const r = await p.evaluate(SEP => { const a = document.querySelector('#pxn a[aria-current="page"]'), t = document.querySelector(SEP + '[aria-current]'), v = [...document.querySelectorAll('[data-view]')].find(x => !x.hidden) || document.getElementById('vista') || document.querySelector('main'); return { s: a ? a.querySelector('span').textContent : '', t: t ? t.querySelector('span').textContent : '', texto: v ? v.innerText.trim().length : 0, sobra: document.documentElement.scrollWidth - innerWidth, onde: location.pathname + location.hash }; }, SEP);
    if (r.s === s[0] && r.t === t.nome && r.texto > 10 && r.sobra <= 0) vistos++; else ok(false, t.nome + ' › ' + s[0] + ' ' + JSON.stringify(r)); }
  ok(vistos === MENU.reduce((a, t) => a + t.subs.length, 0), 'chega-se a todos os ecrãs pelo menu (' + vistos + ')');
  // 9.16: e por fora, com o endereço de cada um (uma ligação partilhada, um favorito), à primeira e ao recarregar
  if (W === 390 || pc) { let n = 0, d = 0; const pasta = { site: '/', study: '/pronex/', freelancer: '/pronex_link/' };
    for (const t of MENU) for (const s of [...t.subs, ...(t.dentro || [])]) { n++; const nome = s[6] && (t.dentro || []).includes(s) ? null : s[0];
      for (const vez of ['de fora', 'ao recarregar']) { if (vez === 'de fora') { await p.goto('about:blank'); await p.goto(BASE + pasta[s[2]] + s[4]); } else await p.reload(); await p.waitForFunction(x => { const a = document.querySelector('#pxn a[aria-current="page"] span'); const v = [...document.querySelectorAll('[data-view]')].find(x => !x.hidden) || document.getElementById('vista') || document.querySelector('main'); return (x ? a && a.textContent === x : !!a) && v && v.innerText.trim().length > 10; }, nome, { timeout: 15000 }).catch(() => {});   // o menu marca-se antes de o conteúdo chegar: espera-se pelos dois
        const r = await p.evaluate(() => { const a = document.querySelector('#pxn a[aria-current="page"] span'), v = [...document.querySelectorAll('[data-view]')].find(x => !x.hidden) || document.getElementById('vista') || document.querySelector('main'); return { s: a ? a.textContent : '', texto: v ? v.innerText.trim().length : 0 }; });
        if ((!nome || r.s === nome) && r.texto > 10) d++; else ok(false, 'o endereço de «' + s[0] + '» abre o ecrã certo, ' + vez + ' ' + JSON.stringify(r)); } }
    ok(d === n * 2, 'os ' + n + ' endereços do menu abrem o ecrã certo, vindos de fora e ao recarregar'); }

  // a gaveta e a pesquisa, iguais nas três partes
  for (const url of ['/', '/pronex/', '/pronex_link/']) {
    await p.goto(BASE + url); await p.waitForTimeout(500); await limpo(); await p.click('.pxh-a [data-pxa="menu"]'); await p.waitForTimeout(150);
    const g = await p.evaluate(() => { const d = document.getElementById('pxgav'); return { aberta: !!d && d.open, ecras: d ? d.querySelectorAll('ul a').length : 0 }; }); await p.click('#pxgav [data-pxa="fechar"]'); const fechou = !(await p.evaluate(() => document.getElementById('pxgav').open));
    await p.click('.pxh-a [data-pxa="procurar"]'); await p.waitForSelector('#pxprq', { timeout: 8000 }).catch(() => {}); await p.fill('#pxprq', 'orçamento'); await p.waitForTimeout(500); const acha = await p.evaluate(() => /orçamento/i.test(document.querySelector('#pxprd').innerText)); await p.keyboard.press('Escape');
    ok(g.aberta && g.ecras === MENU.reduce((a, t) => a + t.subs.length + (t.dentro || []).length, 0) && fechou && acha, url + ': a gaveta mostra os ' + g.ecras + ' ecrãs, fecha, e a pesquisa encontra o Orçamento'); }

  // o tema escolhido numa parte vale nas outras
  await p.goto(BASE + '/pronex_link/'); await p.waitForTimeout(400); const claro = () => p.evaluate(() => { const h = document.documentElement; return h.classList.contains('claro') || h.classList.contains('x13light') || h.dataset.theme === 'light'; }); const antes = await claro(); await p.evaluate(() => document.querySelector('.pxh-a [data-pxa="tema"]').click()); const T = [await claro()];
  for (const u of ['/pronex/', '/']) { await p.goto(BASE + u); await p.waitForTimeout(400); T.push(await claro()); } ok(T.every(x => x === !antes), 'mudar entre claro e escuro vale para toda a PRONEX');

  // ligações diretas e passagens entre partes
  await p.goto(BASE + '/pronex/#disciplina/psicologia'); await p.waitForFunction(() => /Psicologia/.test((document.querySelector('#v-disc h1') || {}).textContent || ''), null, { timeout: 15000 }).catch(() => {}); ok(/Psicologia/.test(await p.evaluate(() => (document.querySelector('#v-disc h1') || {}).textContent || '')), 'o endereço de uma matéria abre a página dela');
  await p.goto(BASE + '/#x'); await p.goto(BASE + '/pronex_link/#area/video'); await p.waitForFunction(() => typeof F !== 'undefined' && F.pedArea === 'video', null, { timeout: 15000 }).catch(() => {}); ok(await p.evaluate(() => F.pedArea === 'video' && NAV.v === 'pedidos'), 'o endereço de uma área abre os pedidos dessa área');
  for (const h of ['#turma', '#conversa']) { await p.goto(BASE + '/pronex/' + h); await p.waitForFunction(() => /pronex_link/.test(location.pathname) && document.querySelector('.mpainel .mquem'), null, { timeout: 15000 }).catch(() => {}); ok(/pronex_link\/#sala\/ca~geral$/.test(p.url()) && await p.evaluate(() => /Conversa geral/.test((document.querySelector('.mquem') || {}).textContent || '')), 'o endereço antigo ' + h + ' abre a Conversa geral, em Mensagens'); }

  // a primeira vez: vídeo, escolha da matéria, e o que se escolhe fica à frente
  await p.evaluate(() => { localStorage.removeItem('x30-video'); localStorage.removeItem('x30-foco'); }); await p.goto(BASE + '/pronex_link/'); await p.goto(BASE + '/pronex/'); await p.waitForFunction(() => !!localStorage.getItem('x30-foco'), null, { timeout: 9000 }).catch(() => {}); await p.waitForTimeout(1000);
  ok(await p.evaluate(() => !!localStorage.getItem('x30-foco') && !document.querySelector('.fe,.pxt')), 'quem já tem exercícios feitos não vê outra vez o vídeo nem a escolha');
  await p.evaluate(() => { localStorage.removeItem('x30-foco'); FOCO.boasVindas(() => FOCO.escolher({ primeira: true })); }); await p.waitForSelector('.pxt video', { timeout: 15000 }).catch(() => {}); await p.waitForTimeout(300);
  ok(await p.evaluate(() => { const B = [...document.querySelectorAll('.pxt-b button')]; return B.length > 0 && B.every(b => { const r = b.getBoundingClientRect(); return r.height >= 44 && r.right <= innerWidth && b.contains(document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2)); }); }), 'o vídeo de boas-vindas abre com os botões à vista');
  await p.click('.pxt [data-t=x]', { timeout: 5000 }).catch(() => {}); await p.waitForSelector('.fe', { timeout: 6000 }).catch(() => {}); await p.waitForTimeout(400); ok(await p.evaluate(() => document.querySelectorAll('.fe').length === 1), 'depois do vídeo, a pessoa escolhe a matéria');
  await p.evaluate(() => document.querySelector('.fe .fe-g button, .fe .fe-g [data-m], .fe .pxk, .fe .pxcc').click()); await p.waitForTimeout(400); await p.evaluate(() => { const b = [...document.querySelectorAll('.fe button')].find(x => /^Escolher|^Continuar|^Começar/.test(x.textContent.trim())); if (b) b.click(); }); await p.waitForTimeout(700);
  ok(await p.evaluate(() => !!localStorage.getItem('x30-foco') && document.querySelectorAll('#fc-go').length === 1 && !document.querySelector('.fe,.pxt')), 'a matéria escolhida fica à frente em Hoje');

  // 9.3: da primeira vez, cada parte mostra o seu vídeo (com «Passar à frente») e a seguir o Nex dá a volta guiada; à segunda já não aparecem
  for (const [ir, nome] of [['/pronex/', 'Estudar'], ['/pronex_link/', 'Trabalhos'], ['/', 'Início']]) {
    await p.goto(BASE + '/pronex_study/legal/licencas.html'); await p.evaluate(() => { localStorage.removeItem('x93-guia'); sessionStorage.setItem('px-guia', '1'); }); await p.goto(BASE + ir); await p.waitForSelector('.pxt video', { timeout: 15000 }).catch(() => {}); await p.waitForTimeout(400);
    ok(await p.evaluate(() => { const b = document.querySelector('.pxt [data-t=x]'); if (!b) return false; const r = b.getBoundingClientRect(); return r.height >= 44 && r.right <= innerWidth && /Passar à frente/.test(b.textContent); }), nome + ': o vídeo de apresentação abre da primeira vez, com «Passar à frente»'); ok(await p.evaluate(() => /-curto(-v)?\.mp4$/.test((document.querySelector('.pxt video') || {}).src || '')), nome + ': da primeira vez é a versão curta do vídeo');
    await p.click('.pxt [data-t=x]', { timeout: 5000 }).catch(() => {}); await p.waitForSelector('.pxgu', { timeout: 9000 }).catch(() => {}); await p.waitForTimeout(500); let n = 0;
    while (n < 14 && await p.evaluate(() => !!document.querySelector('.pxgu'))) { const bem = await p.evaluate(() => { const c = document.querySelector('.pxgu-c'), r = c && c.getBoundingClientRect(); return !!r && r.left >= 0 && r.right <= innerWidth + 1 && r.top >= 0 && r.bottom <= innerHeight + 1; }); if (!bem) { ok(false, nome + ': o passo ' + (n + 1) + ' da volta guiada cabe no ecrã'); break; } await p.click('.pxgu [data-g=n]', { timeout: 4000 }).catch(() => {}); n++; await p.waitForTimeout(450); }
    ok(n === 3, nome + ': da primeira vez a volta guiada tem três passos e vai até ao fim (' + n + ')');
    await p.reload(); await p.waitForTimeout(2600); ok(await p.evaluate(() => !document.querySelector('.pxt,.pxgu')), nome + ': à segunda vez, nem o vídeo nem a volta voltam a abrir');
  }
  await p.evaluate(() => sessionStorage.removeItem('px-guia'));

  // recarregar fica no mesmo ecrã; voltar atrás regressa ao ecrã anterior, também entre partes
  await p.goto(BASE + '/pronex/#ranking'); await p.waitForTimeout(500); await p.reload(); await p.waitForTimeout(500); ok(await p.evaluate(() => menuV()) === 'rank', 'recarregar no Ranking fica no Ranking');
  await p.click(`${SEP}:has-text("Trabalhos")`); await p.waitForFunction(() => typeof NAV !== 'undefined'); await p.waitForTimeout(400); await p.goBack(); await p.waitForFunction(() => typeof menuV === 'function'); await p.waitForTimeout(500); ok(await p.evaluate(() => menuV()) === 'rank', 'voltar atrás, de Trabalhos, regressa ao Ranking');
  ok(!erros.length, 'sem erros de JavaScript' + (erros.length ? ': ' + [...new Set(erros)].slice(0, 3).join(' | ') : '')); await c.close();
}
await b.close(); servidor.close(); console.log(falhas ? '\n' + falhas + ' problema(s).' : '\nMenu único: sem problemas.'); process.exit(falhas ? 1 : 0);
