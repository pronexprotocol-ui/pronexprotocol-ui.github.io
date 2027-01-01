// PRONEX · ensaio das filas de botões (9.16): em Praticar, Dúvidas, Pessoas e Pedidos há uma só fila antes do que a pessoa procura.
// Confirma também o que mudou com isso: o que está filtrado lê-se e limpa-se, os filtros de área e de ordem ficam ao recarregar, e cada coisa aparece onde se disse.
// Correr em .github/pronex/app:  node filas.mjs
import { existsSync, readFileSync } from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright-core'; import { servir } from './servir.mjs';
const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..'); if (!existsSync(path.join(RAIZ, 'pronex/index.html'))) throw new Error('Falta a pasta pronex/: corre o espelho.');
const S = await servir(RAIZ), b = await chromium.launch(process.env.PW_EXE ? { executablePath: process.env.PW_EXE } : { channel: 'chrome' }), erros = [];
const ok = (c, t) => { console.log((c ? '  ✓ ' : '  ✗ ') + t); if (!c) erros.push(t); };
const ler = n => { const j = JSON.parse(readFileSync(new URL('./dados-antigos/' + n, import.meta.url), 'utf8')), l = j.localStorage || j; return Object.fromEntries(Object.entries(l).map(([k, v]) => [k, typeof v === 'string' ? v : JSON.stringify(v)])); };
const BASE = { ...ler('study-1.48.0.json'), ...ler('freelancer-0.22.0.json'), 'pronex-link-modo': 'demo', 'x8-inst': '1', 'x30-video': '1', 'x30-foco': 'psicologia', 'x93-guia': '{"estudar":1,"trabalhos":1,"comunidade":1,"volta":1}', 'pronex-movimento': 'nao' };
async function abre(W, H) {
  const c = await b.newContext({ viewport: { width: W, height: H }, serviceWorkers: 'block', reducedMotion: 'reduce', locale: 'pt-PT', hasTouch: W < 900 });
  await c.route(u => u.hostname !== '127.0.0.1', r => r.abort());
  await c.addInitScript(d => { if (location.protocol === 'about:') return; sessionStorage.setItem('pronex-splash', '1'); for (const k in d) if (localStorage.getItem(k) === null) localStorage.setItem(k, d[k]); }, BASE);
  const p = await c.newPage(); p.setDefaultTimeout(6000); p.on('pageerror', e => erros.push('erro na página: ' + e.message));
  const vai = async (h, esp) => { await p.goto('about:blank'); await p.goto(S.url + h); await p.waitForSelector(esp, { timeout: 20000 }); await p.waitForTimeout(500); await p.keyboard.press('Escape'); await p.evaluate(() => document.querySelectorAll('.pxgu,.pxt,.pxmov').forEach(e => e.remove())); await p.waitForTimeout(150); };
  return { c, p, vai };
}
// um passo que rebenta (falta o botão, por exemplo) conta como falha e o ensaio segue
const passo = async (t, f) => { let r = false; try { r = await f(); } catch (e) { t += ' (' + String(e.message).split('\n')[0].slice(0, 90) + ')'; } ok(r, t); };
// as alturas diferentes a que há botões entre o painel e a primeira coisa da lista
const FILAS = ([painel, alvo]) => { const vis = e => e.checkVisibility() && e.getBoundingClientRect().width > 1, y0 = document.querySelector(painel).getBoundingClientRect().bottom, a = [...document.querySelectorAll(alvo)].find(vis), y1 = a.getBoundingClientRect().top, L = [...document.querySelectorAll('main :is(button,a,summary)')].filter(vis).map(e => e.getBoundingClientRect()).filter(r => r.top >= y0 - 2 && r.bottom <= y1 + 2).map(r => r.top + r.height / 2).sort((x, y) => x - y); return { filas: L.filter((y, i) => !i || y - L[i - 1] > 12).length, y: Math.round(y1 + scrollY), largo: document.documentElement.scrollWidth - innerWidth }; };
const ECRAS = [['Praticar', '/pronex/#praticar', '#v-pratica .pxk', 420], ['Dúvidas', '/pronex_link/#estudo', '#duv-lista .ped', 500], ['Pessoas', '/pronex_link/#freelancers', '#pes-lista .pes', 440], ['Pedidos abertos', '/pronex_link/#pedidos', '#ped-lista .ped', 540]];
for (const [n, W, H] of [['telemóvel pequeno', 320, 640], ['telemóvel', 390, 844], ['tablet', 820, 1180], ['computador', 1366, 820]]) {
  console.log('Uma só fila: ' + n); const { c, p, vai } = await abre(W, H);
  for (const [e, h, alvo, max] of ECRAS) await passo(e + ': uma fila de botões' + (W === 390 ? ', e a lista começa antes dos ' + max + ' px' : ''), async () => { await vai(h, alvo); const r = await p.evaluate(FILAS, ['main .pxp9', alvo]); if (r.filas !== 1 || r.largo > 0 || (W === 390 && r.y > max)) console.log('      ' + JSON.stringify(r)); return r.filas === 1 && r.largo <= 0 && (W !== 390 || r.y <= max); });
  await c.close();
}
const { c, p, vai } = await abre(390, 844);
console.log('Praticar');
await vai('/pronex/#praticar', '#v-pratica .pxk');
await passo('«Nada para rever hoje» vai para o fim da lista', () => p.evaluate(() => { const L = [...document.querySelectorAll('#v-pratica .pxk')].map(e => e.textContent), i = L.findIndex(t => /Nada para rever hoje/.test(t)); return i === -1 ? L.findIndex(t => /Rever os erros/.test(t)) < 3 : i === L.length - 1; }));
await passo('o último separador abre e fica à vista', async () => { await p.click('#v-pratica [data-sep="teste"]'); await p.waitForTimeout(200); return p.evaluate(() => { const r = document.querySelector('#v-pratica [data-sep="teste"][aria-selected="true"]').getBoundingClientRect(); return r.left >= 0 && r.right <= innerWidth + 1; }); });
console.log('Pedidos');
await vai('/pronex_link/#pedidos', '#ped-lista .ped');
await passo('em «Abertos» só há pedidos de outras pessoas', () => p.evaluate(() => { const l = listaPedidos(); return l.length > 0 && l.every(x => x.uid !== DB.eu) && DB.pedidos.some(x => x.uid === DB.eu && x.estado === 'aberto'); }));
await passo('o que é meu está em «Os meus»', async () => { await p.click('[data-a="ped-seg"][data-s="meus"]'); const r = await p.evaluate(() => listaPedidos().some(x => x.uid === DB.eu && x.estado === 'aberto')); await p.click('[data-a="ped-seg"][data-s="abertos"]'); return r; });
await passo('«Filtrar» abre por baixo, sem sair do sítio', async () => { const y = () => p.evaluate(() => Math.round(document.querySelector('.afinar summary').getBoundingClientRect().top)), a = await y(); await p.click('.afinar summary'); await p.waitForTimeout(150); return Math.abs(a - await y()) <= 1 && p.isVisible('[data-a="ped-area"][data-area="g:digital"]'); });
await passo('a área escolhida lê-se por baixo da fila', async () => { await p.click('[data-a="ped-area"][data-area="g:digital"]'); await p.selectOption('#ped-ord', 'prazo'); return /Sites e 3D/.test(await p.textContent('.fil-on')); });
await passo('ao recarregar, a área e a ordem continuam', async () => { await vai('/pronex_link/#pedidos', '#ped-lista'); return p.evaluate(() => F.pedArea === 'g:digital' && F.pedOrd === 'prazo'); });
await passo('«Limpar» tira o filtro', async () => { await p.click('.fil-on button'); return p.evaluate(() => F.pedArea === '' && !document.querySelector('.fil-on')); });
await passo('uma área que não existe, guardada no aparelho, não estraga o ecrã', async () => { await p.evaluate(() => localStorage.setItem('pl-filtros', '{"pedArea":"xpto","pesOrd":"<b>"}')); await vai('/pronex_link/#pedidos', '#ped-lista .ped'); return p.evaluate(() => F.pedArea === '' && F.pesOrd === 'sugeridos'); });
await passo('um pedido de vídeo não diz «Ajuda com matéria»', () => p.evaluate(() => { const v = Object.assign({}, DB.pedidos[0], { tipo: 'ajuda', area: 'video' }), m = Object.assign({}, v, { area: 'mat' }); return !/Ajuda com matéria/.test(cartaoPedido(v)) && /Ajuda com matéria/.test(cartaoPedido(m)); }));
await passo('num pedido novo, «Ajuda com matéria» só dá matérias a escolher', () => p.evaluate(() => { const d = document.createElement('select'); d.innerHTML = opcoesArea('video', 'materia'); return ![...d.options].some(o => o.value === 'video') && [...d.options].some(o => o.value === 'mat'); }));
console.log('Pessoas');
await vai('/pronex_link/#freelancers', '#pes-lista .pes');
await passo('a área está dentro de «Filtrar» e fica ao recarregar', async () => { await p.click('.afinar summary'); await p.click('[data-a="pes-area"][data-area="g:criar"]'); await p.selectOption('#pes-ord', 'nome'); await vai('/pronex_link/#freelancers', '#pes-lista'); return p.evaluate(() => F.pesArea === 'g:criar' && F.pesOrd === 'nome' && /Imagem e som/.test(document.querySelector('.fil-on').textContent)); });
console.log('Dúvidas');
await vai('/pronex_link/#estudo', '#duv-lista .ped');
await passo('a fila tem «Ao Nex», «Às pessoas» e «Sessões de estudo»', () => p.evaluate(() => [...document.querySelectorAll('.fil .seg :is(a,button)')].map(e => e.textContent.trim()).join() === 'Ao Nex,Às pessoas,Sessões de estudo'));
await passo('filtram-se pelas dez matérias', async () => { await p.click('.afinar summary'); const n = await p.evaluate(() => Object.keys(PXD).filter(id => document.querySelector('[data-a="est-mat"][data-m="' + id + '"]')).length); const id = await p.evaluate(() => materiaDe(Loja.duvidas({})[0]).id); await p.click('[data-a="est-mat"][data-m="' + (await p.evaluate(x => (PXD[x] ? x : 'outras'), id)) + '"]'); return n === 10 && p.evaluate(x => { const t = Loja.duvidas({}).filter(d => (PXD[x] ? materiaDe(d).id === x : !PXD[materiaDe(d).id])).length; return document.querySelectorAll('#duv-lista .ped').length === t && t > 0; }, id); });
await passo('a ligação para a matéria diz o que lá há', () => p.evaluate(() => /Abre as aulas e os exercícios de Filosofia/.test(ponteMateria('', { id: 'filosofia' }))));
await passo('numa dúvida, a ligação para a matéria vem depois das respostas', async () => { const id = await p.evaluate(() => { const d = Loja.duvidas({}).find(x => ponteMateria(x.area, materiaDe(x))); return d && d.id; }); await vai('/pronex_link/#duvida/' + id, 'article.duv'); return p.evaluate(() => { const r = [...document.querySelectorAll('.dresp,.vazio')].pop(), m = document.querySelector('main .pxp[data-pxperg],main a.pxp'); return !!(r && m && (r.compareDocumentPosition(m) & 4)); }); });
await passo('do lado do Nex, a mesma escolha está também numa só linha', async () => { await vai('/pronex/#nex', '.quem16 a'); return p.evaluate(() => new Set([...document.querySelectorAll('.quem16 a')].map(a => Math.round(a.getBoundingClientRect().top))).size === 1 && document.documentElement.scrollWidth <= innerWidth); });
await passo('do Nex vai-se às sessões de estudo', async () => { await vai('/pronex/#nex', '.quem16 a'); await p.click('a:text-is("Sessões de estudo")'); await p.waitForSelector('[data-a="nova-sessao"]'); return true; });
console.log('Botões pequenos com ícone e texto');
const fora = () => p.evaluate(() => [...document.querySelectorAll('main .btn.mini')].filter(b => b.checkVisibility() && b.textContent.trim() && b.scrollWidth > b.clientWidth + 1).map(b => b.textContent.trim()));
await passo('numa resposta, «Ajudou» cabe dentro do botão', async () => { const id = await p.evaluate(() => DB.respostas.find(r => r.uid !== DB.eu).duvidaId); await vai('/pronex_link/#duvida/' + id, '[data-a="votar-resposta"]'); return !(await fora()).length; });
await passo('em Ligações e em Vagas também', async () => { await vai('/pronex_link/#freelancers', '.fil'); await p.click('[data-s="ligacoes"]'); await p.waitForTimeout(200); const a = await fora(), n = await p.locator('main .btn.mini:has(svg)').count(); await p.evaluate(() => { F.pedSeg = 'vagas'; ir('pedidos'); }); return n > 0 && !a.concat(await fora()).length; });
console.log('Trabalhos, grupos e mensagens');
await passo('os dois lados de Trabalhos estão logo por baixo do painel', async () => { await vai('/pronex_link/#trabalhos', '.dois9'); return p.evaluate(() => { const a = document.querySelector('.dois9'), s = document.querySelector('main .px-s,main .fc-ver'); return !!(a.compareDocumentPosition(s) & 4) && a.getBoundingClientRect().top - document.querySelector('main .pxp9').getBoundingClientRect().bottom < 60; }); });
await passo('num grupo, «Apagar» só está dentro das opções', async () => { await p.evaluate(() => { const g = Loja.grupos()[0]; g.uid = DB.eu; abrir({ t: 'grupo', id: g.id }, 'freelancers'); }); if (await p.locator('main [data-a="apagar-grupo"]').count()) return false; await p.click('[data-a="grupo-menu"]'); await p.click('.folha [data-a="apagar-grupo"]'); return p.isVisible('.folha:has-text("Apagar o grupo?")'); });
await passo('quem não criou o grupo pode denunciá-lo nas opções', async () => { await p.keyboard.press('Escape'); await p.evaluate(() => { const g = Loja.grupos()[0]; g.uid = 'ex_rita'; desenhar(); }); await p.click('[data-a="grupo-menu"]'); return await p.isVisible('.folha [data-a="denunciar"]') && await p.isVisible('.folha [data-a="apagar-grupo"]') === await p.evaluate(() => !!Loja.eAdmin()); });   // a moderação também o pode apagar
await passo('«Abertas a toda a gente» lê-se uma vez, como título', async () => { await vai('/pronex_link/#conversas', '.conv'); const t = await p.textContent('#cv-lista'); return (t.match(/[Aa]bertas? a toda a gente/g) || []).length === 1 && await p.locator('.conv').count() >= 4; });
await c.close(); await b.close(); S.fechar();
console.log(erros.length ? '\n' + erros.length + ' falhas:\n  ' + erros.join('\n  ') : '\nTudo certo.'); process.exit(erros.length ? 1 : 0);
