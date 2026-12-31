// Pronex_Link · ensaio da app no Chrome, ligada ao Firebase simulado (emuladores). Nunca toca nos dados reais.
// Duas pessoas, cada uma no seu browser, fazem o percurso completo de um trabalho em tempo real,
// com um professor a recomendar e o administrador a moderar (painel com PIN, como na Pronex_Study).
// Correr em .github/pronex/app:
//   npm ci && npx firebase-tools@13.35.1 emulators:exec --only auth,firestore --project demo-pronex --config ../regras/firebase.json "node link-e2e.mjs"
import { createServer } from 'node:http';
import { ficheiro } from './ficheiro-emulador.mjs';
import { readFile, mkdir } from 'node:fs/promises';
import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createHash } from 'node:crypto';
import { chromium } from 'playwright-core';

const AQUI = path.dirname(fileURLToPath(import.meta.url));
const APP = path.resolve(AQUI, '../../../pronex_link');
const SAIDA = path.join(AQUI, 'resultados');
const PROJETO = 'demo-pronex', AUTH = 'http://127.0.0.1:9099', FS = 'http://127.0.0.1:8080', PORTA = 8798;
const TEL = { width: 390, height: 844 }, PC = { width: 1280, height: 800 };
const TIPOS = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.webmanifest': 'application/manifest+json', '.png': 'image/png', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.woff2': 'font/woff2' };
const CONFIG = `window.FIREBASE_CONFIG={apiKey:"fake-api-key",authDomain:"${PROJETO}.firebaseapp.com",projectId:"${PROJETO}",appId:"1:1:web:1"};window.PRONEX_EMULADOR={auth:"${AUTH}",host:"127.0.0.1",porta:8080};`;
// O email do administrador é o das regras (assim o ensaio não fica desatualizado).
const ADMIN_EMAIL = (readFileSync(path.resolve(AQUI, '../regras/firestore.rules'), 'utf8').match(/token\.get\('email', ''\) == '([^']+)'/) || [])[1];
const PASS = 'Palavra-passe-1234';

const servidor = createServer(async (req, res) => {
  let p = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  // A app PRONEX usa o manifesto do site (../site.webmanifest), que no site publicado está na raiz: aqui serve-se o de fonte/.
  if (p === '/site.webmanifest') { res.writeHead(200, { 'content-type': 'application/manifest+json' }); res.end(await readFile(new URL('../../../fonte/site.webmanifest', import.meta.url))); return; }
  if (p === '/' || p === '') p = '/index.html';
  if (p === '/favicon.ico') { res.writeHead(200, { 'content-type': 'image/x-icon' }); res.end(await readFile(new URL('../../../fonte/favicon.ico', import.meta.url))); return; }
  if (/^\/pronex\/disc\/[a-z_]+\.json$/.test(p) && existsSync(path.join(APP, '..', p))) { res.writeHead(200, { 'content-type': 'application/json' }); res.end(await readFile(path.join(APP, '..', p))); return; }   // a pesquisa também lê o índice das aulas
  if (p === '/config.js') { res.writeHead(200, { 'content-type': TIPOS['.js'] }); res.end(CONFIG); return; }
  const f = path.join(APP, p.startsWith('/comum/') ? '..' : '', p);   // comum/ (peças, ícones, estilo) fica ao lado das apps
  if (!f.startsWith(p.startsWith('/comum/') ? path.join(APP, '../comum') : APP) || !existsSync(f)) { res.writeHead(404); res.end('não existe'); return; }
  res.writeHead(200, { 'content-type': TIPOS[path.extname(f)] || 'application/octet-stream' }); res.end(await ficheiro(f));
});

async function jr(url, op = {}) {
  const r = await fetch(url, { ...op, headers: { 'content-type': 'application/json', authorization: 'Bearer owner', ...(op.headers || {}) } });
  const t = await r.text(); let j = {}; try { j = t ? JSON.parse(t) : {}; } catch { j = { t }; }
  if (!r.ok) throw new Error(`${r.status} ${url}: ${t.slice(0, 200)}`);
  return j;
}
// Conta no emulador, já com o email confirmado (ou não).
async function conta(email, confirmado = true) {
  const j = await jr(`${AUTH}/identitytoolkit.googleapis.com/v1/accounts:signUp?key=fake-api-key`, { method: 'POST', body: JSON.stringify({ email, password: PASS, returnSecureToken: true }) });
  if (confirmado) await jr(`${AUTH}/identitytoolkit.googleapis.com/v1/projects/${PROJETO}/accounts:update`, { method: 'POST', body: JSON.stringify({ localId: j.localId, emailVerified: true }) });
  return j.localId;
}
const docUrl = p => `${FS}/v1/projects/${PROJETO}/databases/(default)/documents/${p}`;
async function escrever(p, campos) {
  const v = o => (typeof o === 'string' ? { stringValue: o } : typeof o === 'number' ? { integerValue: String(o) } : o instanceof Date ? { timestampValue: o.toISOString() } : { booleanValue: !!o });
  await jr(docUrl(p), { method: 'PATCH', body: JSON.stringify({ fields: Object.fromEntries(Object.entries(campos).map(([k, x]) => [k, v(x)])) }) });
}
// Espera até a condição ser verdadeira (as escritas da app são assíncronas).
async function ate(f, ms = 10000) { const fim = Date.now() + ms; while (Date.now() < fim) { if (await f()) return true; await new Promise(r => setTimeout(r, 300)); } return false; }
// os documentos de uma coleção, já em valores simples
const simples = f => Object.fromEntries(Object.entries(f || {}).map(([k, v]) => [k, 'mapValue' in v ? simples(v.mapValue.fields) : 'integerValue' in v ? Number(v.integerValue) : Object.values(v)[0]]));
async function lista(p) { const r = await jr(docUrl(p) + '?pageSize=60').catch(() => ({})); return (r.documents || []).map(d => ({ id: d.name.split('/').pop(), ...simples(d.fields) })); }
async function lerDoc(p) { try { return await jr(docUrl(p)); } catch (e) { if (/^404/.test(e.message)) return null; throw e; } }

const erros = [];
const ok = (c, t) => { if (c) console.log('  ✓', t); else { console.log('  ✗', t); erros.push('FALHOU: ' + t); } };
async function abrir(browser, tam, nome) {
  const ctx = await browser.newContext({ viewport: tam, serviceWorkers: 'block', locale: 'pt-PT' });
  await ctx.addInitScript(() => { try { localStorage.setItem('x30-video', '1'); if (!localStorage.getItem('x30-foco')) localStorage.setItem('x30-foco', 'mat'); } catch (e) { /* sem acesso */ } }); // 6.0: sem o vídeo de boas-vindas nem a escolha da matéria por cima
  const page = await ctx.newPage();
  page.on('pageerror', e => erros.push(`[${nome}] ${e.message}`));
  const registo = []; page.on('console', m => { registo.push(new Date().toISOString().slice(11, 19) + ' ' + m.type() + ' ' + m.text().slice(0, 3200)); if (registo.length > 40) registo.shift(); }); page._registo = registo;
  page.on('console', m => { const t = m.text(); if (m.type() === 'error' && !/Failed to load resource|ERR_|net::/.test(t)) erros.push(`[${nome}] ${t.slice(0, 300)}`); if (/escrita recusada|leitura de|não apagado/.test(t)) erros.push(`[${nome}] ${t.slice(0, 1500)}`);
    // uma recusa por ritmo que o reenvio automático resolveu (11 s depois) não é um problema: sai da lista
    const re = /reenvio aceite (.+)$/.exec(t); if (re) { const ks = re[1].split('|'); for (let i = erros.length - 1; i >= 0; i--) if (erros[i].startsWith(`[${nome}]`) && /escrita recusada/.test(erros[i]) && ks.every(k => erros[i].includes(k))) { erros.splice(i, 1); break; } } });
  // as Definições e a Conta estão dobradas por assunto: antes de cada toque abrem-se todas. Se entretanto chegarem dados e o ecrã se redesenhar, voltam a dobrar-se: abre-se e tenta-se outra vez
  const abre = () => page.evaluate(() => { if (typeof NAV === 'undefined' || NAV.v !== 'perfil' || NAV.sub || !['defs', 'conta', 'painel'].includes(F.perfTab)) return false; document.querySelectorAll('#vista details').forEach(d => { d.open = true; }); document.querySelectorAll('#vista .dob-c').forEach(d => { d.hidden = false; }); return true; }).catch(() => false);
  for (const m of ['click', 'fill', 'check']) { const o = page[m].bind(page), n = m === 'fill' ? 2 : 1; page[m] = async (...x) => { if (!await abre()) return o(...x); for (let k = 0; ; k++) { try { return await o(...x.slice(0, n), { timeout: 5000, ...x[n] }); } catch (e) { if (k > 4 || !/Timeout/.test(e.message)) throw e; await abre(); } } }; }
  await page.goto(`http://127.0.0.1:${PORTA}/`);
  return { ctx, page, nome };
}
const ve = (page, sel, t = 8000) => page.locator(sel).first().waitFor({ state: 'visible', timeout: t }).then(() => true).catch(() => false);
// O menu da PRONEX (js/marca.js): cada ecrã abre-se pelo separador e, dentro dele, pela linha de ecrãs que fica por baixo dos separadores.
const ECRAS = { 'Início': ['Trabalhos', 'Os meus trabalhos'], Pedidos: ['Trabalhos', 'Pedidos abertos'], 'Publicações': ['Comunidade', 'Publicações'], Rede: ['Comunidade', 'Pessoas'], Conversas: ['Comunidade', 'Mensagens'], Perfil: ['Perfil', 'O meu portefólio'], Estudo: ['Estudar', 'Dúvidas'] };
// 9.0: o pedido é uma pergunta de cada vez; aqui mostram-se todas juntas
const novoPedido = async page => { await page.click('#vista .pxpn [data-a="novo-pedido"]'); await page.evaluate(() => { document.querySelectorAll('.folha .passo-c').forEach(x => { x.hidden = false; }); const n = document.querySelector('.folha .passo-n'); if (n) n.remove(); }); };
const nav = async (page, nome, pc) => {
  const [t, e] = ECRAS[nome];
  if (nome === 'Estudo') return page.evaluate(() => ir('estudo'));   // «Estudar» abre no Study; as Dúvidas são o único ecrã dele que vive aqui
  await page.evaluate(() => window.scrollTo(0, 0)); await page.click(`${pc ? '#snav' : '#tabbar'} > a:has-text("${t}")`); await page.click(`#pxn .pxn-g:not([hidden]) a:has-text("${e}")`);
};
async function entrar(page, email, nome, tipo = 'aluno') {
  await page.waitForSelector('#f-email', { timeout: 30000 });
  await page.fill('#en-email', email); await page.fill('#en-pass', PASS); await page.click('#f-email .btn.pri');
  await page.waitForSelector('#f-perfil', { timeout: 20000 });
  await page.fill('#en-nome', nome);
  if (tipo === 'professor') await page.click('#f-perfil [data-tipo="professor"]');
  await page.fill('#en-curso', tipo === 'professor' ? 'Matemática' : '11.º, Multimédia');
  await page.check('#en-idade'); await page.check('#en-regras'); await page.click('#f-perfil .btn.pri');
  await page.waitForSelector('.folha .passosg', { timeout: 20000 }); await page.click('.folha .btn.pri');
  await page.waitForSelector('#vista .pxpn', { timeout: 20000 });
}
const foto = async (page, nome) => page.screenshot({ path: path.join(SAIDA, `link-${nome}.png`) });

async function principal() {
  await mkdir(SAIDA, { recursive: true });
  if (!ADMIN_EMAIL) throw new Error('Não encontrei o email do administrador nas regras.');
  await new Promise(r => servidor.listen(PORTA, '127.0.0.1', r));
  const ANA = 'ana.link@exemplo.pt', RUI = 'rui.link@exemplo.pt', PROF = 'prof.link@exemplo.pt', NOVO = 'novo.link@exemplo.pt', PROF2 = 'prof2.link@exemplo.pt';
  const uP2 = await conta(PROF2);
  const uRui = await conta(RUI); await conta(ANA); const uProf = await conta(PROF); await conta(ADMIN_EMAIL); await conta(NOVO, false);
  await escrever('link_professores/' + PROF, { por: 'ensaio', em: Date.now() });
  const browser = await chromium.launch({ channel: 'chrome', headless: true });
  const T = 'Logótipo para o clube de música da escola';
  try {
    // ---------- entrada ----------
    const nv = await abrir(browser, TEL, 'novo');
    await nv.page.waitForSelector('#f-email', { timeout: 30000 });
    await nv.page.fill('#en-email', NOVO); await nv.page.fill('#en-pass', 'errada'); await nv.page.click('#f-email .btn.pri');
    ok(await ve(nv.page, '#en-erro'), 'palavra-passe errada mostra o erro');
    await nv.page.fill('#en-pass', PASS); await nv.page.click('#f-email .btn.pri');
    ok(await ve(nv.page, 'h1:has-text("Confirma o teu email")', 15000), 'conta por confirmar pede a confirmação do email');
    await nv.ctx.close();

    const ana = await abrir(browser, TEL, 'Ana'), rui = await abrir(browser, PC, 'Rui');
    await entrar(ana.page, ANA, 'Ana Costa'); ok(true, 'Ana entra e cria o perfil (telemóvel)');
    await entrar(rui.page, RUI, 'Rui Matos'); ok(true, 'Rui entra e cria o perfil (computador)');
    ok(!!(await lerDoc('consent/' + uRui)), 'a entrada regista a aceitação dos termos');

    // ---------- 0.26: um só registo. Quem já tem perfil no Study não repete o nome nem a idade ----------
    {
      const MARTA = 'marta.link@exemplo.pt', uM = await conta(MARTA);
      await escrever('perfis/' + uM, { nick: 'Marta Dias', curso: '12.º, Multimédia', cor: 3, foto: '', nivel: 2, streak: 1, xp: 40 });
      await escrever('consent/' + uM, { versao: '1.9', idade13: true, termos: true });
      const m = await abrir(browser, TEL, 'Marta');
      await m.page.waitForSelector('#f-email', { timeout: 30000 }); await m.page.fill('#en-email', MARTA); await m.page.fill('#en-pass', PASS); await m.page.click('#f-email .btn.pri');
      await m.page.waitForSelector('#f-perfil', { timeout: 20000 });
      ok(await m.page.isVisible('.entrada .quem:has-text("Marta Dias")') && !(await m.page.isVisible('#en-nome')) && !(await m.page.isVisible('#en-idade')), 'quem já estuda na PRONEX não repete o nome nem a idade');
      ok(await m.page.inputValue('#en-curso') === '12.º, Multimédia', 'o ano e curso vêm preenchidos');
      // 9.13: com a conta de Estudar, as Mensagens e as Publicações abrem-se sem preencher mais nada
      await m.page.evaluate(() => { location.hash = '#sala/ca~geral'; });
      ok(await ve(m.page, '#escrever-sala', 20000) && !(await m.page.isVisible('#f-perfil')), 'quem só tem conta em Estudar abre a Conversa geral sem preencher mais nada');
      await m.page.fill('#msg-t', 'Olá a todos, sou a Marta.'); await m.page.press('#msg-t', 'Enter');
      ok(await ate(async () => (await lista('canais/geral/msgs')).some(d => d.uid === uM && d.text === 'Olá a todos, sou a Marta.'), 20000), 'e escreve nela: a mensagem fica onde Estudar sempre a guardou');
      ok(!(await lerDoc('link_pessoas/' + uM)), 'sem criar um perfil de Trabalhos às escondidas');
      await m.page.evaluate(() => ir('trabalhos')); await m.page.waitForSelector('#f-perfil', { timeout: 20000 });
      await m.page.click('#f-perfil .btn.pri'); ok(await ve(m.page, '#en-erro'), 'sem aceitar as regras dos trabalhos não entra');
      await m.page.check('#en-regras'); await m.page.click('#f-perfil .btn.pri');
      await m.page.waitForSelector('.folha .passosg', { timeout: 20000 }); await m.page.click('.folha .btn.pri');
      ok(await ate(async () => { const d = await lerDoc('link_pessoas/' + uM); return !!(d && d.fields.nome.stringValue === 'Marta Dias'); }, 15000), 'o perfil fica criado com o nome do registo');
      await m.ctx.close();
    }

    // ---------- perfil do Rui ----------
    await nav(rui.page, 'Perfil', true); await rui.page.click('[data-a="editar-perfil"]');
    await rui.page.fill('#ep-bio', 'Faço logótipos e cartazes em Illustrator.');
    await rui.page.click('.folha [data-area="design"]'); await rui.page.check('#ep-disp'); await rui.page.click('.folha form .btn.pri');
    ok(await ve(rui.page, '.pxc .chip.ok'), 'Rui fica disponível');
    ok(await ve(rui.page, '.pxc .av'), 'o perfil mostra o avatar ao estilo da Pronex_Study');

    // ---------- Ana publica ----------
    await novoPedido(ana.page);
    await ana.page.fill('#np-titulo', T);
    await ana.page.fill('#np-precisa', 'Um logótipo com uma nota musical, a cores e a uma cor.');
    await ana.page.fill('#np-objetivo', 'Usar nos cartazes e nas redes sociais do clube.');
    await ana.page.evaluate(() => { document.querySelectorAll('.folha .passo-c').forEach(x => { x.hidden = false; }); document.querySelectorAll('.folha details').forEach(d => { d.open = true; }); }); await ana.page.selectOption('#np-tam', 'p');
    await ana.page.check('#np-nota'); await ana.page.click('.folha form .btn.pri');
    ok(await ve(ana.page, '.passos'), 'Ana publica o pedido');
    ok(await ve(ana.page, '#gravacao:has-text("Guardado")', 8000) || await ve(ana.page, '#gravacao:has-text("A guardar")', 500), 'a app mostra que o pedido ficou guardado'); await foto(ana.page, '01-pedido');

    // ---------- Rui vê em tempo real e propõe ----------
    await nav(rui.page, 'Pedidos', true);
    ok(await ve(rui.page, `.pedb:has-text("${T}")`, 15000), 'o pedido aparece ao Rui sem recarregar'); ok(await ve(rui.page, `.pedb:has-text("${T}") .chip:has-text("Pequeno")`), 'o Rui vê o tamanho do trabalho antes de o abrir');
    await rui.page.click(`.pedb:has-text("${T}")`);
    await rui.page.fill('#pergunta-t', 'É para imprimir ou só para ecrã?'); await rui.page.click('#f-pergunta .btn');
    ok(await ve(rui.page, '#toast:has-text("Pergunta publicada")'), 'Rui publica uma pergunta');
    // ritmo (como a Pronex_Study): entre duas publicações têm de passar 10 segundos
    await rui.page.click('[data-a="propor"]'); await rui.page.fill('#pp-t', 'Faço-te duas propostas e afinamos a melhor.'); await rui.page.fill('#pp-d', '5'); await rui.page.click('.folha form .btn.pri');
    ok(await ve(rui.page, '.folha .erro:has-text("segundos")'), 'publicar logo a seguir pede para esperar');
    await rui.page.keyboard.press('Escape'); await rui.page.waitForTimeout(11000);
    await rui.page.click('[data-a="propor"]'); await rui.page.fill('#pp-t', 'Faço-te duas propostas e afinamos a melhor.'); await rui.page.fill('#pp-d', '5'); await rui.page.click('.folha form .btn.pri');
    ok(await ve(rui.page, 'text=A tua proposta foi enviada'), 'Rui envia a proposta');

    // ---------- Ana recebe, responde e escolhe ----------
    ok(await ve(ana.page, '#pxavis .pxb', 15000), 'Ana recebe o aviso em tempo real');
    ok(await ve(ana.page, '.prop:has-text("Entrega em 5 dias")', 15000), 'a proposta aparece no pedido da Ana');
    // 5.0: um só sino. O que o professor manda no Study (coleção notifs) aparece ao lado da proposta do Rui
    await escrever('notifs/ensaio_sino', { titulo: 'Teste de Matemática na sexta', texto: 'Revê a matéria do módulo P1.', alvo: 'todos', tipo: 'aviso', por: 'equipa', criadoEm: new Date() });
    const sino = async t => ate(async () => { await ana.page.evaluate(() => { fecharFolha(); ACOES.avisos({}); }); return ve(ana.page, '.folha:has-text("' + t + '")', 800); }, 15000);
    ok(await sino('Teste de Matemática na sexta'), 'os avisos do Study aparecem nos Avisos dos Trabalhos');
    ok(await sino('enviou uma proposta'), 'na mesma lista está a proposta do Rui');
    await ana.page.evaluate(() => fecharFolha());
    await ana.page.click('[data-a="responder"]'); await ana.page.fill('#ft-t', 'Para as duas coisas.'); await ana.page.click('.folha form .btn.pri');
    await ana.page.click('.prop [data-a="aceitar"]');
    ok(await ve(ana.page, '#chat', 15000), 'Ana escolhe o Rui e abre a conversa');
    await ana.page.fill('#msg-t', 'Olá Rui! As cores são azul e amarelo.'); await ana.page.keyboard.press('Enter');
    ok(await ve(ana.page, '.msg.eu'), 'Ana envia uma mensagem');

    // ---------- Rui conversa, entrega ----------
    await nav(rui.page, 'Conversas', true);
    ok(await ve(rui.page, '.conv:has-text("Ana Costa")', 15000), 'a conversa aparece ao Rui');
    await rui.page.click('.conv:has-text("Ana Costa")');
    ok(await ve(rui.page, '.msg:has-text("azul e amarelo")', 15000), 'Rui lê a mensagem da Ana');
    await rui.page.fill('#msg-t', 'Combinado, começo hoje.'); await rui.page.keyboard.press('Enter');
    ok(await ve(ana.page, '.msg:has-text("começo hoje")', 15000), 'a resposta chega à Ana em tempo real');
    ok(await ve(ana.page, '.mrow:not(.eu) .who b:has-text("Rui Matos")'), 'cada mensagem mostra o nome e o avatar de quem a escreveu');
    // a Ana apaga uma mensagem sua; denuncia uma do Rui (com o texto citado para o administrador)
    await ana.page.waitForTimeout(3500); // ritmo das mensagens: 3 s
    await ana.page.fill('#msg-t', 'Mensagem enviada por engano'); await ana.page.keyboard.press('Enter');
    if (!(await ve(ana.page, '.mrow.eu .msg:has-text("por engano")', 10000))) throw new Error('mensagem da Ana não apareceu; aviso: ' + (await ana.page.locator('#toast').textContent().catch(() => '')) + ' | caixa: ' + (await ana.page.inputValue('#msg-t').catch(() => '?')));
    await ana.page.click('.mrow.eu:has-text("por engano") [data-a="msg-menu"]'); await ana.page.click('#mm-apagar'); await ana.page.click('.folha .btn.perigo');
    await ana.page.waitForTimeout(800);
    ok(await ana.page.locator('.msg:has-text("por engano")').count() === 0 && !(await ve(rui.page, '.msg:has-text("por engano")', 2500)), 'Ana apaga a sua mensagem (sai das duas conversas)');
    await ana.page.click('.mrow:not(.eu):has-text("começo hoje") [data-a="msg-menu"]'); await ana.page.click('#mm-den');
    await ana.page.click('.folha [data-mt="spam"]'); await ana.page.click('.folha form .btn.pri');
    ok(await ve(ana.page, '#toast:has-text("Denúncia registada")'), 'Ana denuncia uma mensagem');
    await rui.page.click('[data-a="ver-pedido"]');
    await rui.page.fill('#tarefa-t', 'Esboços a lápis'); await rui.page.click('#f-tarefa .btn');
    ok(await ve(rui.page, '.tarefas li:has-text("Esboços")'), 'tarefa guardada');
    await rui.page.click('[data-a="entregar"]'); await rui.page.fill('#et-t', 'Logótipo em SVG e PNG, a cores e a uma cor.'); await rui.page.fill('#et-l', 'https://exemplo.pt/pasta'); await rui.page.check('#et-ok'); await rui.page.click('.folha form .btn.pri');
    ok(await ve(rui.page, 'text=Entregaste o trabalho'), 'Rui entrega'); await foto(rui.page, '02-entregue');

    // ---------- Ana conclui e avalia; portefólio do Rui ----------
    await ana.page.click('[data-a="ver-pedido"]');
    ok(await ve(ana.page, '[data-a="concluir"]', 15000), 'Ana vê a entrega');
    await ana.page.click('[data-a="concluir"]'); await ana.page.click('.folha [data-n="5"]'); await ana.page.selectOption('#cc-qualidade', '5'); await ana.page.selectOption('#cc-prazo', '4'); await ana.page.fill('#cc-t', 'Rápido e com boas ideias.'); await ana.page.click('.folha form .btn.pri');
    ok(await ve(ana.page, '.passos li.feito:has-text("Concluído")'), 'Ana conclui e avalia');
    await nav(rui.page, 'Perfil', true);
    ok(await ve(rui.page, `.peca:has-text("${T}")`, 15000), 'o trabalho entra no portefólio do Rui');
    await rui.page.click('[data-a="perf-tab"][data-t="sobre"]'); ok(await ve(rui.page, '.pxselos:has-text("Primeiro trabalho")'), 'Rui ganha o selo do primeiro trabalho');
    await nav(rui.page, 'Início', true); await rui.page.click('.mao .pxp:has-text("Falta avaliares quem pediu")');
    await rui.page.click('[data-a="avaliar-dono"]'); await rui.page.click('.folha [data-n="5"]'); await rui.page.click('.folha form .btn.pri');
    ok(await ve(rui.page, '.card:has-text("Avaliação de quem pediu")'), 'Rui avalia quem pediu'); await foto(rui.page, '03-perfil');

    // ---------- professor recomenda ----------
    const prof = await abrir(browser, TEL, 'Professor');
    await entrar(prof.page, PROF, 'Prof. Helena', 'professor'); ok(true, 'professor confirmado entra como professor');
    await nav(prof.page, 'Rede'); await prof.page.click('.pesb:has-text("Rui Matos")');
    await prof.page.click('[data-a="recomendar"]'); await prof.page.fill('#ft-t', 'O Rui é cuidadoso e cumpre os prazos que combina.'); await prof.page.click('.folha form .btn.pri');
    await prof.page.click('[data-a="pes-tab"][data-t="aval"]'); ok(await ve(prof.page, '.card:has-text("Recomendações de professores")'), 'professor publica a recomendação');

    // ---------- «visto» (só com as duas pessoas de acordo) ----------
    await nav(ana.page, 'Perfil'); await ana.page.click('[data-a="perf-tab"][data-t="defs"]'); await ana.page.click('[data-a="visto"]');
    await nav(rui.page, 'Perfil', true); await rui.page.click('[data-a="perf-tab"][data-t="defs"]'); await rui.page.click('[data-a="visto"]');
    await nav(rui.page, 'Conversas', true); await rui.page.click('.conv:has-text("Ana Costa")');
    ok(await ve(rui.page, '.mrow.eu .visto', 15000), '«visto»: o Rui vê até onde a Ana leu (os dois ligaram a opção)');
    ok(!!(await lerDoc('link_vistos/cv_' + (await ana.page.evaluate(() => DB.conversas[0].pedidoId)) + '_' + uRui + '_' + (await ana.page.evaluate(() => DB.eu)))), 'o «visto» fica em link_vistos/{conversa}_{pessoa}');

    // ---------- denúncia e moderação ----------
    await nav(ana.page, 'Pedidos'); await ana.page.click('[data-a="ped-seg"][data-s="abertos"]');
    await nav(prof.page, 'Início');
    await novoPedido(prof.page); await prof.page.fill('#np-titulo', 'Vídeo do clube de Matemática');
    await prof.page.fill('#np-precisa', 'Um vídeo curto com imagens das sessões do clube.'); await prof.page.fill('#np-objetivo', 'Mostrar o clube aos alunos novos.'); await prof.page.check('#np-nota'); await prof.page.click('.folha form .btn.pri');
    ok(await ve(ana.page, '.pedb:has-text("Vídeo do clube")', 15000), 'o pedido do professor aparece à Ana');
    await ana.page.click('.pedb:has-text("Vídeo do clube")');
    // ritmo nas denúncias (10 s, como as publicações): se a anterior foi há pouco, a app pede para esperar
    const denunciarPedido = async () => { await ana.page.click('[data-a="denunciar"]'); await ana.page.click('.folha [data-mt="improprio"]'); await ana.page.click('.folha form .btn.pri'); };
    await denunciarPedido();
    if (await ve(ana.page, '.folha .erro:has-text("segundos")', 2000)) { ok(true, 'denúncias seguidas pedem para esperar'); await ana.page.keyboard.press('Escape'); await ana.page.waitForTimeout(11000); await denunciarPedido(); }
    ok(await ve(ana.page, '#toast:has-text("Denúncia registada")'), 'Ana denuncia o pedido');
    const adm = await abrir(browser, PC, 'Admin');
    await entrar(adm.page, ADMIN_EMAIL, 'Administração');
    await nav(adm.page, 'Perfil', true);
    ok(await ve(adm.page, '[data-a="perf-tab"][data-t="painel"]', 15000), 'o administrador vê o separador Painel');
    await adm.page.click('[data-a="perf-tab"][data-t="painel"]');
    ok(await ve(adm.page, '#f-pin #pin2'), 'o painel pede para criar o PIN (como na Pronex_Study)');
    await adm.page.fill('#pin1', '2468'); await adm.page.fill('#pin2', '1357'); await adm.page.click('#f-pin .btn');
    ok(await ve(adm.page, '#f-pin .erro:has-text("não são iguais")'), 'PIN diferentes são recusados');
    await adm.page.fill('#pin2', '2468'); await adm.page.click('#f-pin .btn');
    ok(await ve(adm.page, '[data-a="pn-sep"][data-s="mod"]', 15000), 'o PIN abre o painel');
    // compara com o hash esperado: procurar «2468» no texto do documento falhava quando o hash, o sal ou as horas calhavam a ter esses algarismos
    let docPin = null;
    ok(await ate(async () => {
      docPin = await lerDoc('config/admin'); const c = docPin && docPin.fields; if (!c || !c.pinHash || !c.salt) return false;
      return c.pinHash.stringValue === createHash('sha256').update(c.salt.stringValue + ':2468').digest('hex')
        && Object.keys(c).sort().join() === 'atualizado,pinHash,salt';
    }), 'o PIN fica guardado em config/admin (só o hash)' + (docPin && docPin.fields ? '' : ' [sem documento]'));
    await adm.page.click('[data-a="pn-sep"][data-s="mod"]');
    ok(await ve(adm.page, '.citacao:has-text("começo hoje")', 15000), 'o administrador vê a mensagem denunciada');
    await adm.page.click('[data-a="pn-apagar-msg"]'); await adm.page.click('.folha .btn.perigo');
    ok(await ve(adm.page, '#toast:has-text("Mensagem apagada")', 10000), 'o administrador apaga a mensagem denunciada');
    await adm.page.click('[data-a="pn-mod"][data-o="ocultar"]');

    // ---------- anúncio para todos ----------
    await adm.page.click('[data-a="pn-sep"][data-s="res"]'); await adm.page.fill('#an-t', 'Semana da escola: há pedidos de vídeo para os clubes.'); await adm.page.click('#f-anuncio .btn');
    ok(await ve(adm.page, '#toast:has-text("Anúncio publicado")'), 'o administrador publica um anúncio');
    await nav(ana.page, 'Início'); ok(await ve(ana.page, '.aviso.anuncio:has-text("Semana da escola")', 15000), 'o anúncio chega ao Início da Ana em tempo real');

    // ---------- professor por confirmar pede a confirmação na app ----------
    const p2 = await abrir(browser, TEL, 'Professor2');
    await p2.page.waitForSelector('#f-email', { timeout: 30000 }); await p2.page.fill('#en-email', PROF2); await p2.page.fill('#en-pass', PASS); await p2.page.click('#f-email .btn.pri');
    await p2.page.waitForSelector('#f-perfil', { timeout: 20000 }); await p2.page.fill('#en-nome', 'Prof. Rui Gomes'); await p2.page.click('#f-perfil [data-tipo="professor"]');
    await p2.page.fill('#en-curso', 'Físico-Química'); await p2.page.check('#en-idade'); await p2.page.check('#en-regras'); await p2.page.click('#f-perfil .btn.pri');
    ok(await ve(p2.page, '#en-erro:has-text("Pedimos ao administrador")', 15000), 'professor por confirmar pede a confirmação na própria app');
    await p2.page.click('#f-perfil [data-tipo="aluno"]'); await p2.page.click('#f-perfil .btn.pri');
    await p2.page.waitForSelector('.folha .passosg', { timeout: 20000 }); await p2.page.click('.folha .btn.pri');
    await adm.page.click('[data-a="pn-sep"][data-s="prof"]');
    ok(await ve(adm.page, '.pnrow:has-text("Prof. Rui Gomes")', 15000), 'o pedido de professor aparece no painel');
    await adm.page.click('.pnrow:has-text("Prof. Rui Gomes") [data-a="pn-prof"][data-ok="1"]');
    ok(await ate(async () => !!(await lerDoc('link_professores/' + PROF2))), 'o administrador confirma o professor');
    await p2.page.reload(); await p2.page.waitForSelector('#vista .pxpn', { timeout: 20000 });
    await nav(p2.page, 'Perfil'); await p2.page.click('[data-a="perf-tab"][data-t="conta"]'); await p2.page.click('[data-a="passar-professor"]');
    ok(await ate(async () => { const d = await lerDoc('link_pessoas/' + uP2); return !!(d && d.fields.tipo.stringValue === 'professor'); }), 'depois de confirmado, passa a professor');
    await p2.ctx.close();
    await adm.page.click('[data-a="pn-sep"][data-s="reg"]');
    ok(await ve(adm.page, '.aval:has-text("ocultar pedido")', 15000) && await ve(adm.page, '.aval:has-text("apagar mensagem")', 3000), 'as ações ficam no registo (audit)');
    await nav(ana.page, 'Início'); await nav(ana.page, 'Pedidos');
    ok(await ana.page.locator('#ped-lista .pedb:has-text("Vídeo do clube")').count() === 0, 'o pedido ocultado sai da lista da Ana');
    await nav(ana.page, 'Perfil');
    ok(await ana.page.locator('[data-a="perf-tab"][data-t="painel"]').count() === 0, 'alunos não veem o painel');

    // ---------- suspensão (como a Pronex_Study: bans/{uid}) ----------
    await adm.page.click('[data-a="pn-sep"][data-s="uti"]'); await adm.page.fill('#pn-q', 'Rui');
    await adm.page.click('.pnrow:has-text("Rui Matos") [data-a="pn-suspender"]');
    await adm.page.click('.folha [data-dias="1"]'); await adm.page.fill('#sp-m', 'Ensaio de suspensão'); await adm.page.click('.folha .btn.perigo');
    ok(await ate(async () => !!(await lerDoc('bans/' + uRui))), 'a suspensão fica em bans/{uid}');
    await rui.page.reload(); await rui.page.waitForSelector('#demo.susp, #vista .pxpn', { timeout: 20000 });
    ok(await ve(rui.page, '#demo.susp', 10000), 'o Rui vê o aviso de conta suspensa');
    await nav(rui.page, 'Início', true); await novoPedido(rui.page);
    await rui.page.fill('#np-titulo', 'Cartaz para a festa de Natal'); await rui.page.fill('#np-precisa', 'Um cartaz A3 com as horas e o local da festa.');
    await rui.page.fill('#np-objetivo', 'Afixar nos corredores da escola.'); await rui.page.check('#np-nota'); await rui.page.click('.folha form .btn.pri');
    ok(await ve(rui.page, '.folha .erro:has-text("suspensa")'), 'conta suspensa não publica');
    await rui.page.keyboard.press('Escape');
    await adm.page.click('.pnrow:has-text("Rui Matos") [data-a="pn-retirar"]');
    ok(await ate(async () => !(await lerDoc('bans/' + uRui))), 'o administrador retira a suspensão');

    // ---------- equipa com contas: a Ana procura 2 pessoas, escolhe o Rui e junta a professora ----------
    await rui.page.reload(); await rui.page.waitForSelector('#vista .pxpn', { timeout: 20000 });
    await nav(ana.page, 'Início'); await novoPedido(ana.page); await ana.page.click('.folha [data-tipo="equipa"]'); await ana.page.selectOption('#np-vagas', '2');
    await ana.page.fill('#np-titulo', 'Equipa para o jornal da escola'); await ana.page.fill('#np-precisa', 'Procuro quem escreva e quem paginar o jornal do período.');
    await ana.page.fill('#np-objetivo', 'Publicar o jornal no fim do período.'); await ana.page.check('#np-nota'); await ana.page.click('.folha form .btn.pri');
    // ritmo das publicações: se a app pedir para esperar, espera os segundos indicados e tenta outra vez
    const espera = /Espera (\d+)/.exec((await ana.page.locator('.folha .erro').textContent({ timeout: 1500 }).catch(() => '')) || '');
    if (espera) { ok(true, 'publicar logo depois de uma denúncia pede para esperar ' + espera[1] + ' s'); await ana.page.waitForTimeout((Number(espera[1]) + 1) * 1000); await ana.page.click('.folha form .btn.pri'); }
    const publicou = await ve(ana.page, '.passos', 15000);
    if (!publicou) console.log('  · erro ao publicar:', await ana.page.locator('.folha .erro').textContent().catch(() => '(sem folha)'), '| aviso:', await ana.page.locator('#toast').textContent().catch(() => ''), '| ecrã:', (await ana.page.locator('#vista h1, .folha h2').first().textContent().catch(() => '')));
    ok(publicou, 'Ana publica um pedido de equipa com 2 vagas');
    for (const [pg, pc, t] of [[rui.page, true, 'Escrevo as notícias do desporto escolar.'], [prof.page, false, 'Ajudo na paginação e na revisão dos textos.']]) {
      await nav(pg, 'Pedidos', pc); await pg.click('[data-a="ped-seg"][data-s="abertos"]').catch(() => {});
      await pg.click('.pedb:has-text("Equipa para o jornal")', { timeout: 15000 }); await pg.click('[data-a="propor"]'); await pg.fill('#pp-t', t); await pg.fill('#pp-d', '7'); await pg.click('.folha form .btn.pri');
    }
    const chegaram = await ve(ana.page, '.prop:has-text("desporto escolar")', 30000) && await ve(ana.page, '.prop:has-text("paginação")', 30000);
    if (!chegaram) { const ua = await ana.page.evaluate(() => DB.eu), pidx = await ana.page.evaluate(() => (DB.pedidos.find(x => x.titulo === 'Equipa para o jornal da escola') || {}).id); const d = new Date(), dia = d.getUTCFullYear() + '-' + (d.getUTCMonth() + 1) + '-' + d.getUTCDate();
      for (const k of ['utilizadores/' + uRui, 'link_cotas/' + uRui + '_' + dia, 'bans/' + uRui, 'bansEmail/' + RUI, 'link_privado/' + ua, 'link_pedidos/' + pidx, 'consent/' + uRui]) console.log('  · servidor ' + k + ':', JSON.stringify(await lerDoc(k).catch(e => e.message)).slice(0, 700)); }
    if (!chegaram) for (const [n, pg] of [['ana', ana.page], ['rui', rui.page], ['prof', prof.page]]) { console.log('  · ' + n + ' (diag):', await pg.evaluate(() => JSON.stringify(Object.assign(Nuvem.diag(), { propostas: DB.propostas.length, toast: (document.querySelector('#toast') || {}).textContent }))).catch(e => e.message)); console.log('  · ' + n + ' consola:\n    ' + (pg._registo || []).join('\n    ')); }
    ok(chegaram, 'as duas propostas chegam à Ana');
    await ana.page.click('.prop:has-text("desporto escolar") [data-a="aceitar"]'); await ana.page.waitForSelector('#chat', { timeout: 15000 }); await ana.page.click('[data-a="ver-pedido"]');
    ok(await ve(ana.page, '.card h2:has-text("Equipa · 1 de 2")', 15000), 'a equipa começa com o Rui e ainda tem uma vaga');
    await ana.page.click('.card:has(h2:has-text("Equipa")) [data-a="aceitar"]');
    ok(await ve(ana.page, '.card h2:has-text("Equipa · 2 de 2")', 15000), 'a Ana junta a professora à equipa (logo a seguir, sem erro de ritmo)');
    const pid = await ana.page.evaluate(() => (DB.pedidos.find(x => x.titulo === 'Equipa para o jornal da escola') || {}).id);
    ok(await ate(async () => { const d = await lerDoc('link_pedidos/' + pid); return !!(d && d.fields.equipa && d.fields.equipa.mapValue.fields && d.fields.equipa.mapValue.fields[uProf]); }), 'a equipa fica guardada no servidor');
    const temConv = await ate(async () => prof.page.evaluate(id => !!DB && DB.conversas.some(c => c.pedidoId === id), pid), 45000);
    if (!temConv) { console.log('  · professora (diag):', await prof.page.evaluate(() => JSON.stringify(Nuvem.diag()))); console.log('  · professora consola:\n    ' + (prof.page._registo || []).join('\n    ')); }
    if (!temConv) console.log('  · professora:', await prof.page.evaluate(id => JSON.stringify({ conversas: DB && DB.conversas.length, pedido: !!(DB && DB.pedidos.find(x => x.id === id)), equipa: DB && (DB.pedidos.find(x => x.id === id) || {}).equipa, nav: NAV }), pid));
    await nav(prof.page, 'Conversas');
    ok(temConv && await ve(prof.page, '.conv:has-text("Ana Costa")', 10000), 'a professora tem a sua conversa com a Ana');

    // ---------- rede (0.13): publicar, reagir, comentar, ligar e mensagem direta ----------
    const uAna = await ana.page.evaluate(() => DB.eu);
    await ana.page.waitForTimeout(11000); // o último pedido da Ana foi há pouco (ritmo de 10 s)
    await nav(ana.page, 'Publicações'); await ana.page.click('#vista [data-a="publicar"]'); await ana.page.click('.folha .esc9:has-text("Uma publicação")'); await ana.page.fill('#po-t', 'Acabámos o cartaz do desporto escolar. Obrigada à equipa!'); await ana.page.setInputFiles('#po-i', path.resolve(AQUI, '../../../pronex_study/icons/icon-192.png')); await ana.page.waitForTimeout(600); await ana.page.fill('#po-a', 'Cartaz azul com uma bola'); await ana.page.click('#f-post .btn.pri');
    const achaPs = () => ana.page.evaluate(() => { const p = DB.posts.find(x => x.texto.startsWith('Acabámos o cartaz')); return p ? p.id : ''; });
    await ate(async () => !!(await achaPs()), 10000); const psId = await achaPs();
    ok(!!psId && await ate(async () => !!(await lerDoc('link_posts/' + psId)), 15000), 'a Ana publica no feed e fica no servidor');
    await nav(rui.page, 'Publicações', true);
    ok(await ate(() => rui.page.evaluate(() => !!document.querySelector('.post-img[alt="Cartaz azul com uma bola"]')), 15000), 'a descrição da imagem chega a quem usa leitor de ecrã');
    ok(await ve(rui.page, '#post-' + psId, 20000), 'a publicação chega ao Rui ao abrir Comunidade > Publicações');
    await rui.page.click('#post-' + psId + ' [data-a="reagir"]');
    ok(await ate(async () => !!(await lerDoc('link_reacoes/' + psId + '_' + uRui)), 15000), 'o Rui reage (documento próprio no servidor)');
    await rui.page.click('#post-' + psId + ' .post-a [data-a="abrir-comentarios"]'); await rui.page.fill('#com-' + psId, 'Ficou mesmo bem!'); await rui.page.press('#com-' + psId, 'Enter');
    ok(await ve(ana.page, '#post-' + psId + ' [data-a="abrir-comentarios"][aria-label="Comentar, 1"]', 20000), 'o comentário do Rui chega à Ana');
    await rui.page.evaluate(u => Loja.pedirLigacao(u, 'Fizemos o cartaz juntos.'), uAna);
    await nav(ana.page, 'Rede'); await ana.page.click('[data-a="rede-seg"][data-s="ligacoes"]');
    ok(await ve(ana.page, '[data-a="aceitar-ligacao"]', 20000), 'o convite de ligação do Rui chega à Ana');
    await ana.page.click('[data-a="aceitar-ligacao"]');
    const lid = uAna < uRui ? uAna + '_' + uRui : uRui + '_' + uAna;
    ok(await ate(async () => { const d = await lerDoc('link_ligacoes/' + lid); return !!(d && d.fields.estado.stringValue === 'aceite'); }, 15000), 'a Ana aceita e ficam ligados');
    await ana.page.waitForTimeout(3500);
    await ana.page.evaluate(u => ACOES['mensagem-direta']({ uid: u }), uRui);
    ok(await ve(ana.page, '#msg-t', 15000), 'a Ana abre a conversa direta com o Rui');
    await ana.page.fill('#msg-t', 'Obrigada pela ajuda no cartaz!'); await ana.page.click('#escrever .enviar');
    const cdm = 'cv_dm_' + [uAna, uRui].sort().join('_');
    await nav(rui.page, 'Conversas', true);
    ok(await ve(rui.page, '.conv:has-text("Mensagem direta")', 20000), 'a mensagem direta chega ao Rui');
    ok(await ate(async () => !!(await lerDoc('link_conversas/' + cdm)), 10000), 'a conversa direta existe no servidor');
    ok(await ate(async () => { const r = await jr(docUrl('link_conversas/' + cdm + '/msgs') + '?pageSize=5').catch(() => null); return !!(r && r.documents && r.documents.length); }, 20000), 'a mensagem direta fica no servidor');

    // ---------- estudo (0.14): dúvida com resposta, e a conversa da equipa ----------
    await nav(ana.page, 'Estudo'); await ana.page.click('[data-a="nova-duvida"]');
    await ana.page.fill('#dv-t', 'Como se calcula a média ponderada das notas?'); await ana.page.click('.folha [data-mt="mat"]'); await ana.page.click('.folha form .btn.pri');
    { const esp = /Espera (\d+)/.exec((await ana.page.locator('.folha .erro').textContent({ timeout: 1500 }).catch(() => '')) || ''); // ritmo de 10 s depois da última publicação
      if (esp) { await ana.page.waitForTimeout((Number(esp[1]) + 1) * 1000); await ana.page.click('.folha form .btn.pri'); }
      const er = await ana.page.locator('.folha .erro:visible').textContent({ timeout: 1000 }).catch(() => ''); if (er) console.log('  · erro ao perguntar:', er); }
    const achaDv = () => ana.page.evaluate(() => { const d = DB.duvidas.find(x => x.titulo.startsWith('Como se calcula a média')); return d ? d.id : ''; });
    await ate(async () => !!(await achaDv()), 10000); const dvId = await achaDv();
    if (!dvId) console.log('  · ana (diag):', await ana.page.evaluate(() => JSON.stringify({ toast: (document.querySelector('#toast') || {}).textContent, folha: !!document.querySelector('.folha'), nav: NAV, duvidas: DB.duvidas.length })).catch(e => e.message));
    ok(!!dvId && await ate(async () => !!(await lerDoc('link_duvidas/' + dvId)), 25000), 'a Ana faz uma pergunta e fica no servidor');
    await nav(rui.page, 'Estudo', true);
    ok(await ve(rui.page, '[data-a="ver-duvida"]:has-text("média ponderada")', 20000), 'a dúvida chega ao Rui ao abrir o Estudo');
    await rui.page.click('[data-a="ver-duvida"]:has-text("média ponderada")'); await rui.page.click('[data-a="responder-duvida"]');
    await rui.page.fill('#rd-t', 'Multiplica cada nota pelo seu peso, soma tudo e divide pela soma dos pesos.'); await rui.page.click('.folha form .btn.pri');
    ok(await ate(async () => !!(await lerDoc('link_respostas/' + dvId + '_' + uRui)), 15000), 'a resposta do Rui fica no servidor');
    ok(await ate(async () => ana.page.evaluate(id => DB.avisos.some(a => a.alvo && a.alvo.t === 'duvida' && a.alvo.id === id), dvId), 20000), 'a Ana é avisada da resposta');
    await ana.page.evaluate(id => { location.hash = '#duvida/' + id; }, dvId);
    ok(await ve(ana.page, '.dresp:has-text("soma dos pesos")', 25000), 'a resposta aparece na dúvida da Ana');
    await ana.page.click('[data-a="escolher-resposta"]');
    ok(await ate(async () => { const d = await lerDoc('link_duvidas/' + dvId); return !!(d && d.fields.resolvida.stringValue === dvId + '_' + uRui); }, 15000), 'a Ana escolhe a resposta que resolveu a dúvida');
    // conversa da equipa do jornal (Ana, Rui e a professora)
    const sid = 'eq~' + pid;
    ok(await rui.page.evaluate(s => Loja.naSala(s), sid), 'o Rui está na conversa da equipa');
    await rui.page.waitForTimeout(3500);
    const rs = await rui.page.evaluate(s => Loja.enviarSala(s, 'Reunião da equipa amanhã no intervalo?', ''), sid);
    ok(rs && rs.ok, 'o Rui escreve na conversa da equipa');
    const smId = await rui.page.evaluate(s => (DB.salamsgs.find(m => m.sala === s && m.texto.startsWith('Reunião da equipa')) || {}).id, sid);
    ok(!!smId && await ate(async () => !!(await lerDoc('link_salas/' + encodeURIComponent(sid) + '/msgs/' + smId)), 15000), 'a mensagem de grupo fica no servidor');
    await nav(prof.page, 'Inicio'.replace('Inicio', 'Início')); await nav(prof.page, 'Conversas');
    ok(await ve(prof.page, '.conv[data-a="ver-sala"]:has-text("Equipa para o jornal")', 25000), 'a conversa da equipa aparece à professora');
    await prof.page.click('.conv[data-a="ver-sala"]:has-text("Equipa para o jornal")');
    ok(await ve(prof.page, '.mrow:has-text("Reunião da equipa")', 20000), 'a professora lê a mensagem do Rui em tempo real');

    // ---------- 9.13: as conversas abertas, os grupos de estudo e o antigo Mural, na mesma Comunidade ----------
    ok(await rui.page.evaluate(() => Loja.salas().some(s => s.id === 'ca~geral')), 'a Conversa geral está nas Mensagens de quem tem perfil de Trabalhos');
    await rui.page.evaluate(() => { location.hash = '#sala/ca~geral'; });
    ok(await ve(rui.page, '.mrow:has-text("sou a Marta")', 20000), 'o Rui lê o que a Marta escreveu, com o nome dela');
    await ana.page.evaluate(() => { location.hash = '#sala/ca~geral'; }); await ve(ana.page, '#escrever-sala', 15000);
    await rui.page.waitForTimeout(3500);   // o Rui acabou de escrever à equipa: entre duas mensagens passam 3 segundos
    await rui.page.fill('#msg-t', 'Bem-vinda, Marta!'); await rui.page.press('#msg-t', 'Enter');
    ok(await ve(ana.page, '.mrow:has-text("Bem-vinda, Marta!")', 25000), 'uma mensagem na Conversa geral chega a toda a gente em tempo real');
    { const d = (await lista('canais/geral/msgs')).find(x => x.text === 'Bem-vinda, Marta!'); ok(!!d && Object.keys(d).sort().join() === 'id,text,ts,uid', 'guardada com os mesmos campos de sempre (as versões antigas leem-na)'); }
    await ana.page.waitForTimeout(11000);
    await ana.page.evaluate(() => ir('conversas')); await ana.page.click('[data-a="nova-conversa"]'); await ana.page.click('.folha .esc9:has-text("Criar um grupo")'); await ana.page.fill('.folha input', 'Filosofia para o teste'); await ana.page.click('.folha .btn.pri');
    ok(await ve(ana.page, '.mquem:has-text("Filosofia para o teste")', 40000), 'a Ana cria um grupo de estudo');
    const gId = await ana.page.evaluate(() => (Loja.gruposEstudo().find(g => g.nome === 'Filosofia para o teste') || {}).id || '');
    ok(!!gId && !!(await lerDoc('grupos/' + gId)), 'o grupo fica no servidor, na coleção de sempre');
    if (await ana.page.isVisible('.folha')) await ana.page.keyboard.press('Escape');
    await rui.page.evaluate(() => ir('conversas')); await rui.page.click('[data-a="nova-conversa"]'); await rui.page.click('.folha .esc9:has-text("Entrar num grupo")'); await rui.page.fill('.folha input', gId.slice(2)); await rui.page.click('.folha .btn.pri');
    ok(await ve(rui.page, '.mquem:has-text("Filosofia para o teste")', 30000), 'o Rui entra com o código');
    await rui.page.fill('#msg-t', 'Eu fico com o Kant.'); await rui.page.press('#msg-t', 'Enter');
    ok(await ve(ana.page, '.mrow:has-text("Eu fico com o Kant.")', 25000), 'a mensagem do grupo chega à Ana');
    ok(await prof.page.evaluate(g => !Loja.sala('ge~' + g), gId), 'quem não é do grupo não o vê');
    await ana.page.waitForTimeout(11000); await ana.page.click('[data-a="estudar-juntos"]'); if (await ve(ana.page, '.folha .btn.pri', 2000) && !(await ana.page.isVisible('.folha .sala-t'))) await ana.page.click('.folha .btn.pri');
    ok(await ve(ana.page, '.folha .sala-t', 40000), '«Estudar juntos» começa a contar');
    ok(await ve(rui.page, '[data-a="entrar-sala"]', 25000), 'o Rui vê que a Ana está a estudar'); await rui.page.click('[data-a="entrar-sala"]');
    ok(await ve(rui.page, '.folha .sala-t', 20000) && await ate(async () => (await lista('salas')).some(s => s.grupo === gId && Object.keys(s.membros).length === 2), 15000), 'e entra na mesma sala, com o mesmo relógio');
    await rui.page.click('.folha [data-a="sair-sala"]'); await ate(async () => (await lista('salas')).some(s => s.grupo === gId && Object.keys(s.membros).length === 1), 15000); await ana.page.click('.folha [data-a="sair-sala"]');
    ok(await ate(async () => !(await lista('salas')).some(s => s.grupo === gId), 15000), 'quando sai a última pessoa, a sala fecha');
    // uma pergunta que já estava no Mural (feita pelo Rui numa versão antiga)
    { const t = { integerValue: String(Date.now() - 3600000) }, s = x => ({ stringValue: x }), mapa = { mapValue: { fields: {} } };
      await jr(docUrl('posts/muralantigo1'), { method: 'PATCH', body: JSON.stringify({ fields: { uid: s(uRui), text: s('Num argumento válido, a conclusão pode ser falsa?'), img: s(''), ts: t, likes: mapa, tipo: s('pergunta') } }) }); }
    await ana.page.evaluate(() => { Object.assign(NAV, { v: 'inicio', sub: null }); location.hash = '#inicio'; }); await ana.page.reload();
    ok(await ve(ana.page, '#post-muralantigo1', 40000), 'uma pergunta do antigo Mural aparece em Publicações');
    await ana.page.click('#post-muralantigo1 [data-a="reagir-mural"]');
    ok(await ate(async () => { const d = (await lista('posts')).find(x => x.id === 'muralantigo1'); return !!(d && d.reac && d.reac[uAna] === 'gosto'); }, 15000), 'reagir a ela fica no sítio de sempre');
    await ana.page.click('#post-muralantigo1 [data-a="abrir-coms-mural"]'); await ana.page.fill('#com-muralantigo1', 'Pode, se uma premissa for falsa.'); await ana.page.press('#com-muralantigo1', 'Enter');
    ok(await ate(async () => (await lista('posts/muralantigo1/coments')).some(c => c.uid === uAna), 25000), 'e responder também');
    const cAna = ((await lista('posts/muralantigo1/coments')).find(c => c.uid === uAna) || {}).id;
    await rui.page.goto(rui.page.url().replace(/#.*/, '') + '#mural/muralantigo1'); await rui.page.reload();
    ok(await ve(rui.page, '#post-muralantigo1 [data-a="melhor-mural"]', 40000), 'o endereço da publicação abre-a, e quem perguntou pode escolher a melhor resposta'); await rui.page.click('#post-muralantigo1 [data-a="melhor-mural"]');
    ok(await ate(async () => (await lista('posts')).some(x => x.id === 'muralantigo1' && x.melhor === cAna), 15000), 'a melhor resposta fica marcada');
    await nav(rui.page, 'Conversas', true);

    // ---------- 9.14: sessões com o sítio reservado, ligações, bloqueios e o que a moderação esconde ----------
    const novas = await ana.page.evaluate(() => Nuvem.regras14());   // com as regras antigas (antes de o Kaizer as publicar), a app tem de funcionar como antes
    ok(novas, '9.14: a app reconhece as regras novas do servidor');
    if (novas) {
    const ses = await prof.page.evaluate(() => Loja.marcarSessao({ titulo: 'Revisões para o teste', area: 'mat', quando: Date.now() + 3 * 864e5, duracao: 60, formato: 'escola', onde: 'Biblioteca, mesa 3', lugares: 6, texto: '' }));
    ok(ses.ok && await ate(async () => { const d = await lerDoc('link_sessoes/' + ses.id); return !!d && d.fields.onde.stringValue === ''; }, 30000) && ((await lerDoc('link_sessoesonde/' + ses.id)) || { fields: { onde: {} } }).fields.onde.stringValue === 'Biblioteca, mesa 3', '9.14: a sessão fica no servidor sem o sítio, e o sítio à parte');
    const vejoSes = pg => ate(() => pg.evaluate(id => { if (!Loja.sessao(id)) { Nuvem.carregarRede(true); return false; } return true; }, ses.id), 60000);
    await vejoSes(ana.page); await vejoSes(rui.page);
    ok(await ana.page.evaluate(id => Loja.ondeSessao(id) === '' && !Loja.vejoSessao(Loja.sessao(id)), ses.id), '9.14: a Ana vê a sessão, mas não o sítio');
    await ana.page.evaluate(id => Loja.inscrever(id), ses.id);
    ok(await ate(() => ana.page.evaluate(id => Loja.ondeSessao(id) === 'Biblioteca, mesa 3', ses.id), 40000), '9.14: depois de se inscrever, a Ana vê o sítio');
    await rui.page.evaluate(() => Nuvem.carregarRede(true));
    ok(await ate(() => rui.page.evaluate(id => Loja.livres(Loja.sessao(id)) === 5, ses.id), 40000) && await rui.page.evaluate(id => !DB.inscricoes.some(i => i.sessaoId === id) && Loja.ondeSessao(id) === '', ses.id), '9.14: o Rui vê que sobram 5 lugares, sem saber quem se inscreveu nem onde é');
    ok(await ate(() => prof.page.evaluate(id => { Nuvem.carregarRede(true); return Loja.inscritos(id).length === 1; }, ses.id), 40000), '9.14: a professora vê quem se inscreveu na sessão que marcou');
    ok(await prof.page.evaluate(l => !DB.ligacoes.some(x => x.id === l), lid) && await rui.page.evaluate(l => DB.ligacoes.some(x => x.id === l), lid), '9.14: uma ligação só chega às duas pessoas');
    // o que a moderação escondeu (como a tarefa automática o deixa): quem escreveu e a moderação veem-no; as outras pessoas não
    { const s = x => ({ stringValue: x }), n = { integerValue: String(Date.now() - 60000) }, mapa = { mapValue: { fields: {} } }, em = { timestampValue: new Date().toISOString() };
      await jr(docUrl('posts/esc1'), { method: 'PATCH', body: JSON.stringify({ fields: { uid: s(uRui), text: s(''), img: s(''), ts: n, likes: mapa, oculto: { booleanValue: true } } }) });
      await jr(docUrl('ocultos/posts~esc1'), { method: 'PATCH', body: JSON.stringify({ fields: { uid: s(uRui), text: s('O texto que estava escondido'), img: s(''), em } }) });
      await jr(docUrl('denuncias/de1'), { method: 'PATCH', body: JSON.stringify({ fields: { by: s(uAna), tipo: s('post'), post: s('esc1'), autor: s(uRui), text: s('O texto que estava escondido'), ts: n, motivo: s('spam') } }) }); }
    ok(await ate(() => rui.page.evaluate(() => { Nuvem.est.lerMural(); return DB.est.mural.some(p => p.id === 'esc1' && p.texto === 'O texto que estava escondido'); }), 40000), '9.14: quem escreveu continua a ver o que a moderação escondeu');
    ok(await ate(() => ana.page.evaluate(() => { Nuvem.est.lerMural(); return DB.est.mural.some(p => p.id === 'esc1'); }), 40000) && await ana.page.evaluate(() => !Loja.muralVisivel().some(p => p.id === 'esc1') && !DB.est.mural.some(p => p.texto === 'O texto que estava escondido')), '9.14: as outras pessoas não o recebem');
    ok(await ate(() => adm.page.evaluate(async () => { await Nuvem.est.lerDenuncias(); return (Loja.denunciasEst() || []).some(g => g.k === 'posts/esc1' && g.texto === 'O texto que estava escondido' && g.oculto); }), 40000), '9.14: a denúncia de Estudar aparece na moderação, com o texto');
    ok(await adm.page.evaluate(async () => (await Loja.moderarEst('posts/esc1', 'manter')).ok) && await ate(async () => { const p = (await lista('posts')).find(x => x.id === 'esc1'); return !!p && p.oculto === false && p.text === 'O texto que estava escondido'; }, 15000) && !(await lista('denuncias')).some(d => d.id === 'de1'), '9.14: voltar a mostrar repõe o texto e resolve a denúncia');
    } else {
      const s = await prof.page.evaluate(() => Loja.marcarSessao({ titulo: 'Revisões para o teste', area: 'mat', quando: Date.now() + 3 * 864e5, duracao: 60, formato: 'escola', onde: 'Biblioteca, mesa 3', lugares: 6, texto: '' }));
      ok(s.ok && await ate(async () => { const d = await lerDoc('link_sessoes/' + s.id); return !!d && d.fields.onde.stringValue === 'Biblioteca, mesa 3'; }, 30000), 'regras antigas: a sessão guarda-se como na versão anterior');
      await ate(() => ana.page.evaluate(id => { if (!Loja.sessao(id)) { Nuvem.carregarRede(true); return false; } return true; }, s.id), 60000);
      await ana.page.evaluate(id => Loja.inscrever(id), s.id);
      ok(await ate(async () => (await lista('link_inscricoes')).some(i => i.sessaoId === s.id && i.uid === uAna && !i.lugar), 30000) && await ana.page.evaluate(id => Loja.ondeSessao(id) === 'Biblioteca, mesa 3', s.id), 'regras antigas: inscrever-se funciona e mostra o sítio');
    }
    // bloquear com um trabalho a decorrer: conta logo, nos dois lados, e o trabalho continua a poder andar
    await rui.page.waitForTimeout(11000); await rui.page.evaluate(u => Loja.bloquear(u), uAna);
    const temBloq = async (c, campo) => { const d = await lerDoc(c); return !!d && JSON.stringify((d.fields || {})[campo] || {}).includes(uAna); };
    ok(await ate(() => temBloq('link_privado/' + uRui, 'bloqueios'), 20000) && await ate(() => temBloq('data/users/' + uRui + '/bloqueios', 'ids'), 20000), '9.14: o bloqueio fica escrito nos Trabalhos e em Estudar');
    ok(await ate(async () => (await lista('link_denuncias')).some(d => d.uid === uRui && d.alvo === pid && d.tipo === 'pedido'), 40000), '9.14: a moderação fica a saber que há um trabalho entre as duas pessoas');
    await ana.page.waitForTimeout(3000); await ana.page.evaluate(id => Loja.cancelarPedido(id, 'Já não vamos fazer o jornal.'), pid);
    ok(await ate(async () => { const d = await lerDoc('link_pedidos/' + pid); return !!d && d.fields.estado.stringValue === 'cancelado'; }, 60000), '9.14: quem foi bloqueado continua a poder cancelar o trabalho');
    await rui.page.evaluate(u => Loja.desbloquear(u), uAna);
    ok(await ate(async () => !(await temBloq('link_privado/' + uRui, 'bloqueios')) && !(await temBloq('data/users/' + uRui + '/bloqueios', 'ids')), 20000), '9.14: desbloquear tira dos dois lados');
    // apagar a conta: as mensagens da outra pessoa ficam
    { const antes = (await lista('link_conversas/' + cdm + '/msgs')).length; await rui.page.waitForTimeout(3500); await rui.page.evaluate(c => Loja.enviarMensagem(c, 'Esta mensagem é do Rui.'), cdm); await ate(async () => (await lista('link_conversas/' + cdm + '/msgs')).length > antes, 20000); }

    // ---------- 0.24: o que se faz sem internet não se perde, mesmo fechando a app ----------
    await rui.page.waitForTimeout(11000);   // ritmo do servidor entre publicações
    await rui.ctx.setOffline(true);
    const off = await rui.page.evaluate(() => Loja.publicarPedido({ titulo: 'Cartaz feito sem internet', precisa: 'Um cartaz A3 para a feira do livro da escola.', objetivo: 'Anunciar a feira do livro nos corredores.', area: 'design', tipo: 'ajuda', naoNota: true }));
    ok(off && off.ok && !!off.id, 'sem internet, o Rui publica um pedido');
    await rui.page.waitForTimeout(1500);
    ok((await rui.page.evaluate(() => Nuvem.fila().length)) > 0, 'a escrita fica na fila do aparelho');
    ok(!(await lerDoc('link_pedidos/' + off.id)), 'e ainda não chegou ao servidor');
    // fecha a app sem ligação; mais tarde abre-a outra vez, já com ligação
    const rui2 = await rui.ctx.newPage(); await rui.page.close(); await rui.ctx.setOffline(false);
    await rui2.goto(`http://127.0.0.1:${PORTA}/`);
    ok(await ate(async () => !!(await lerDoc('link_pedidos/' + off.id)), 70000), 'ao reabrir com internet, o pedido feito sem internet chega ao servidor');
    ok(await ate(async () => (await rui2.evaluate(() => (typeof Nuvem !== 'undefined' && Nuvem.ativa() ? Nuvem.fila().length : -1))) === 0, 30000), 'e a fila do aparelho fica vazia');

    // ---------- sair e voltar ----------
    await nav(ana.page, 'Perfil'); await ana.page.click('[data-a="perf-tab"][data-t="conta"]');
    await ana.page.click('[data-a="sair"]');
    ok(await ve(ana.page, '#f-email', 15000), 'sair volta ao ecrã de entrada');
    await ana.page.fill('#en-email', ANA); await ana.page.fill('#en-pass', PASS); await ana.page.click('#f-email .btn.pri');
    ok(await ve(ana.page, '#vista .pxpn', 20000), 'voltar a entrar abre a app com o perfil guardado');
    await foto(ana.page, '04-inicio');
    // 9.14: apagar a conta leva só as mensagens de quem a apaga, e fica escrito o dia
    await ana.page.waitForTimeout(6000);
    const apagou = await ana.page.evaluate(() => { DB.pedidos.filter(p => ['em_curso', 'entregue'].includes(p.estado)).forEach(p => { if (p.uid === DB.eu) Loja.cancelarPedido(p.id, 'Vou sair da app.'); else Loja.desistir(p.id, 'Vou sair da app.'); }); return new Promise(r => setTimeout(() => r(Loja.apagarConta()), 9000)); });
    ok(apagou && apagou.ok && await ate(async () => !(await lerDoc('link_pessoas/' + uAna)), 60000), 'a Ana apaga os dados dos Trabalhos' + (apagou && apagou.erro ? ': ' + apagou.erro : ''));
    ok(await ate(async () => { const m = await lista('link_conversas/' + cdm + '/msgs'); return m.length > 0 && m.every(x => x.uid === uRui); }, 30000), '9.14: na conversa ficam as mensagens do Rui e saem as da Ana');
    ok(!novas || await ate(async () => !!(await lerDoc('contasapagadas/' + uAna)), 15000), '9.14: fica só o dia em que apagou');
    ok(!(await lista('link_posts')).some(x => x.uid === uAna) && !(await lista('link_pecas')).some(x => x.uid === uAna) && !(await lista('link_avisos')).some(x => x.para === uAna) && !(await lerDoc('link_privado/' + uAna)), 'as publicações, as peças, os avisos e as preferências da Ana saíram todos');
  } finally { await browser.close(); servidor.close(); }
  console.log(erros.length ? '\nPROBLEMAS:\n' + erros.join('\n') : '\nPronex_Link: ensaio sem erros.');
  if (erros.length && process.env.GITHUB_ACTIONS) console.log('::error title=Freelancer com contas::' + erros.join('%0A').replace(/\r?\n/g, '%0A').slice(0, 1500));
  process.exit(erros.length ? 1 : 0);
}
// Se um passo rebentar a meio, mostra na mesma os problemas já apanhados (escritas recusadas, erros da consola).
principal().catch(e => { console.error(e); if (process.env.GITHUB_ACTIONS) console.log('::error title=Freelancer com contas::' + (e.message + ' | ' + erros.join(' | ')).slice(0, 1500).replace(/\r?\n/g, '%0A')); if (erros.length) console.log('\nPROBLEMAS:\n' + erros.join('\n')); process.exit(1); });
