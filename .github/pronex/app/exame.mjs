/* PRONEX · exame à app: mede tudo o que serve para encontrar pontos novos (9.14; o método está em METODO.md, na raiz)
   Uso, em .github/pronex/app:   PW_EXE=/usr/bin/google-chrome node exame.mjs <parte>
     ecras [m,p,t,d,l] [claro|escuro]   os 37 ecrãs: altura, onde começa o conteúdo, letras pequenas, texto cortado, acessibilidade, peso. Guarda as fotografias em FOTOS=pasta
     materia                            por matéria: tópicos sem exercício fácil ou difícil, sem nada para escrever, explicações curtas, tamanho das opções
     textos                             os nomes diferentes para a mesma coisa e as palavras que o ESCRITA.md não deixa usar
     nex [ficheiro]                     faz as perguntas do ficheiro (nex-novas.txt) e escreve o que o Nex responde
     pesquisa "palavra, palavra"        o que a pesquisa devolve
   Só mede e escreve no ecrã: não muda nada. Um ponto só entra na lista depois de visto à mão. */
import { createRequire } from 'node:module'; import { readFileSync, readdirSync, mkdirSync } from 'node:fs'; import path from 'node:path'; import { servir } from './servir.mjs';
const AQUI = import.meta.dirname, RAIZ = path.resolve(AQUI, '../../..'), [, , parte = '', a1 = '', a2 = ''] = process.argv, FOTOS = process.env.FOTOS || '';
const dados = n => { const j = JSON.parse(readFileSync(path.join(AQUI, 'dados-antigos', n), 'utf8')); return j.localStorage || j; };
const BASE = x => ({ ...dados('study-1.48.0.json'), ...dados('freelancer-0.22.0.json'), 'pronex-link-modo': 'demo', 'x8-inst': '1', 'x30-video': '1', 'pronex-tema-comum': 'claro', 'pronex-movimento': 'nao', 'x93-guia': JSON.stringify({ estudar: 1, trabalhos: 1, comunidade: 1, volta: 1 }), ...x });
const TAM = { m: [390, 844], p: [320, 640], t: [820, 1180], d: [1366, 820], l: [844, 390] }, curto = (t, n = 60) => String(t).replace(/\s+/g, ' ').trim().slice(0, n);
async function abrir() {
  const { chromium } = createRequire(import.meta.url)('playwright-core'), S = await servir(RAIZ), b = await chromium.launch({ executablePath: process.env.PW_EXE || undefined, channel: process.env.PW_EXE ? undefined : 'chrome', args: ['--no-sandbox'] });
  const pagina = async (t = 'm', d = BASE()) => { const [W, H] = TAM[t], c = await b.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: t === 'd' ? 1 : 1.5, serviceWorkers: 'block', reducedMotion: 'reduce', locale: 'pt-PT', hasTouch: t !== 'd', bypassCSP: true }); await c.route(u => u.hostname !== '127.0.0.1', r => r.abort());
    await c.addInitScript(d => { sessionStorage.setItem('pronex-splash', '1'); for (const k in d) if (localStorage.getItem(k) === null) localStorage.setItem(k, typeof d[k] === 'string' ? d[k] : JSON.stringify(d[k])); }, d); return c.newPage(); };
  return { url: S.url + '/', pagina, fim: async () => { await b.close(); S.fechar(); } };
}
const APPS = [['estudar', 'pronex/'], ['aprender', 'pronex/#aprender'], ['praticar', 'pronex/#praticar'], ['materias', 'pronex/#disciplinas'], ['nex', 'pronex/#nex'], ['ranking', 'pronex/#ranking'], ['progresso', 'pronex/#perfil'], ['trabalhos', 'pronex_link/#trabalhos'], ['pedidos', 'pronex_link/#pedidos'], ['publicacoes', 'pronex_link/#inicio'], ['duvidas', 'pronex_link/#estudo'], ['pessoas', 'pronex_link/#freelancers'], ['mensagens', 'pronex_link/#conversas'], ['conversa', 'pronex_link/#sala/ca~geral'], ['portefolio', 'pronex_link/#perfil']];
const MEDE = () => { const vis = e => (!e.checkVisibility || e.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true })) && e.getBoundingClientRect().width > 1, com = [...document.querySelectorAll('body *')].filter(e => vis(e) && [...e.childNodes].some(x => x.nodeType === 3 && x.data.trim())), painel = document.querySelector('main .pxp9,main .pxpn,main .xhero'), M = document.querySelector('main') || document.body;
  const alvos = [...M.querySelectorAll('button,a,input,select,summary')].filter(vis).filter(e => { const r = e.getBoundingClientRect(); return r.height < 40 && getComputedStyle(e).display !== 'inline'; });
  return { ecras: +(document.documentElement.scrollHeight / innerHeight).toFixed(1), carga: !!document.querySelector('main .pxcarga'), painel: painel ? Math.round(painel.getBoundingClientRect().bottom + scrollY) : 0, botoes: [...M.querySelectorAll('button,a')].filter(vis).length, h1: [...document.querySelectorAll('h1')].filter(vis).length, largo: document.documentElement.scrollWidth - innerWidth, pequenas: [...new Set(com.filter(e => parseFloat(getComputedStyle(e).fontSize) < 13).map(e => e.textContent.trim().slice(0, 18)))].slice(0, 6), cortado: com.filter(e => getComputedStyle(e).textOverflow === 'ellipsis' && e.scrollWidth > e.clientWidth + 1).map(e => e.textContent.trim().slice(0, 40)).slice(0, 4), baixos: alvos.map(e => (e.getAttribute('aria-label') || e.textContent || e.tagName).trim().slice(0, 20)).slice(0, 5) }; };

const PARTES = {
  ecras: async () => {
    const { url, pagina, fim } = await abrir(), AXE = readFileSync(path.join(AQUI, 'node_modules/axe-core/axe.min.js'), 'utf8'), SITE = readdirSync(RAIZ).filter(f => f.endsWith('.html') && !/^(404|apps|obrigado)/.test(f)).map(f => [f.replace('.html', ''), f]); if (FOTOS) mkdirSync(FOTOS, { recursive: true });
    for (const t of (a1 || 'm').split(',')) for (const [n, u] of [...APPS, ...SITE]) { const p = await pagina(t, BASE({ 'pronex-tema-comum': a2 || 'claro' })), E = []; let kb = 0; p.on('pageerror', e => E.push(curto(e.message, 120))); p.on('response', async r => { try { kb += (await r.body()).length / 1024; } catch (e) { /* sem corpo */ } });
      await p.goto(url + u); await p.waitForTimeout(2600); await p.keyboard.press('Escape'); await p.waitForTimeout(500); const m = await p.evaluate(MEDE); await p.addScriptTag({ content: AXE }); const x = await p.evaluate(async () => (await axe.run(document, { resultTypes: ['violations'] })).violations.map(v => v.id + ' ' + v.nodes[0].target.join(' ').slice(0, 50)));
      console.log(`${n} ${t}: ${m.ecras} ecrãs, painel até ${m.painel} px, ${m.botoes} botões, ${Math.round(kb)} KB` + (m.carga ? ' | FICOU A CARREGAR' : '') + (m.h1 !== 1 ? ' | ' + m.h1 + ' h1' : '') + (m.largo > 0 ? ' | mais largo ' + m.largo + ' px' : '') + (E.length ? ' | ERRO ' + E[0] : '') + (x.length ? ' | axe: ' + x.join('; ') : '') + (m.cortado.length ? ' | cortado: ' + m.cortado.join('; ') : '') + (m.baixos.length ? ' | baixos: ' + m.baixos.join('; ') : ''));
      if (FOTOS) { await p.screenshot({ path: path.join(FOTOS, `${n}-${t}-${a2 || 'claro'}.png`) }); } await p.context().close(); }
    await fim();
  },
  materia: async () => {
    const D = path.join(RAIZ, 'pronex/disc'), pal = t => (String(t || '').replace(/<[^>]+>/g, ' ').match(/[\p{L}\d’'-]+/gu) || []).length, ESCREVE = ['escrita', 'texto', 'codigo', 'desenho', 'tarefa3d'];
    for (const f of readdirSync(D).filter(f => /^[a-z0-9]+\.json$/.test(f))) { const j = JSON.parse(readFileSync(path.join(D, f), 'utf8')); if (!j.modulos) continue; const I = new Map(j.modulos.flatMap(m => m.itens).map(i => [i.id, i])), T = new Map(); (function anda(o) { if (!o || typeof o !== 'object') return; if (o.id && o.nome && Array.isArray(o.itens)) T.set(o.id, o.itens.map(x => I.get(x)).filter(Boolean)); Object.values(o).forEach(anda); })(j.mapa);
      const L = [...I.values()], t = [...T.values()].filter(x => x.length), F = L.filter(i => i.tipo === 'mc' || i.tipo === 'vf'), mc = L.filter(i => i.tipo === 'mc'), longa = mc.filter(i => { const n = i.opcoes.map(pal); return n.every((x, k) => k === i.certa || x < n[i.certa]); });
      console.log(`${f.replace('.json', '')}: ${L.length} exercícios, ${t.length} tópicos | sem fácil ${t.filter(x => !x.some(i => i.nivel === 1)).length}, sem difícil ${t.filter(x => !x.some(i => i.nivel === 3)).length}, sem nada para escrever ${t.filter(x => !x.some(i => ESCREVE.includes(i.tipo))).length} | explicações com 10 palavras ou menos ${F.filter(i => pal(i.explicacao) <= 10).length} em ${F.length} | a certa é a mais comprida em ${Math.round(longa.length / mc.length * 100)} % | um só critério ${L.filter(i => i.tipo === 'escrita' && i.criterios.length < 2).length} | «o curso» ${L.filter(i => /\bo curso (refere|diz|pede|cita|define|usa|trata|apresenta|inclui)|\bO curso\b|fontes (públicas )?consultadas/.test(JSON.stringify(i))).length}`); }
  },
  textos: async () => {   // as novidades das versões antigas e o que tenha um contacto não contam
    const T = []; for (const d of ['pronex_study/js', 'pronex_link/js', 'comum']) for (const f of readdirSync(path.join(RAIZ, d)).filter(f => f.endsWith('.js') && f !== 'kz.js')) for (const m of readFileSync(path.join(RAIZ, d, f), 'utf8').split('\n').filter(l => !/\{\s*v:\s*'\d+\.\d+/.test(l)).join('\n').matchAll(/'((?:[^'\\\n]|\\.)*)'|"((?:[^"\\\n]|\\.)*)"|`((?:[^`\\]|\\.)*)`/g)) { const x = (m[1] || m[2] || m[3] || '').replace(/<[^>]*>/g, ' ').trim(); if (/[a-zà-ú]{3} [a-zà-ú]/.test(x) && !x.includes('@')) T.push([f, x]); }
    if (a1) { const r = new RegExp(a1, 'iu'); T.filter(([, x]) => r.test(x)).forEach(([f, x]) => console.log(f + ' | ' + x.slice(0, +a2 || 200))); return; }   // textos '!' mostra todos os que batem certo
    const conta = r => T.reduce((n, [, x]) => n + (x.match(r) || []).length, 0);
    for (const G of [['tópicos?', 'conceitos?', 'temas?'], ['praticar', 'treinar'], ['carrega', 'toca'], ['dispositivos?', 'aparelhos?'], ['matérias?', 'disciplinas?'], ['perguntas?', 'exercícios?']]) console.log(G.map(w => w.replace('s?', '') + ' ' + conta(new RegExp('(?<![\\p{L}])' + w + '(?![\\p{L}])', 'giu'))).join(', '));
    for (const [n, r] of [['trilho', /\btrilho/], ['turma', /\bturma/], ['seta', /→/], ['clica', /\bclica/i], ['ofensiva', /\bofensiva\b/], ['exclamação', /!/], ['notificações', /notificaç/i], ['mais de 32 palavras', { test: x => x.split(/\s+/).length > 32 }]]) { const L = T.filter(([, x]) => r.test(x)); console.log(`\n${n}: ${L.length}`); L.slice(0, 5).forEach(([f, x]) => console.log('   ' + f + ' | ' + curto(x, 110))); }
  },
  nex: async () => {
    const { url, pagina, fim } = await abrir(), p = await pagina('m', BASE({ 'x30-foco': process.env.MATERIA || 'psicologia' })); await p.goto(url + 'pronex/#nex'); await p.waitForFunction(() => typeof TNEX !== 'undefined' && TNEX.responder && typeof FOCO !== 'undefined'); await p.waitForTimeout(1200);
    for (const q of readFileSync(path.resolve(AQUI, a1 || 'nex-novas.txt'), 'utf8').split('\n').filter(l => l.trim() && !l.startsWith('#'))) console.log('? ' + q + '\n   ' + await p.evaluate(async q => { try { const r = await TNEX.responder({ q, foco: FOCO.id(), est: {} }); return [r.text, r.fonte, (r.acoes || []).map(a => '[' + a.t + ']').join(' ')].filter(Boolean).join(' ').replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').slice(0, 260); } catch (e) { return 'ERRO ' + e.message; } }, q));
    await fim();
  },
  pesquisa: async () => {
    const { url, pagina, fim } = await abrir(), p = await pagina('m', BASE({ 'x30-foco': process.env.MATERIA || 'psicologia' })); await p.goto(url + 'pronex/'); await p.waitForTimeout(3000); await p.keyboard.press('Escape'); await p.waitForTimeout(300); await p.click('[aria-label*="rocurar"]'); await p.waitForTimeout(500);
    for (const q of (a1 || 'gene, juros, escuro, letra maior, psicolgia').split(',').map(x => x.trim())) { await p.fill('#pxprq', q); await p.waitForTimeout(260); console.log(q + ': ' + (await p.evaluate(() => [...document.querySelectorAll('#pxprd a,#pxprd button')].filter(e => e.offsetHeight && e.innerText.trim()).map(e => e.innerText.trim().replace(/\n+/g, ' / ')).slice(0, 6).join(' | ')) || 'nada')); }
    await fim();
  }
};
if (!PARTES[parte]) { console.log('Escolhe: ' + Object.keys(PARTES).join(', ')); process.exit(1); }
await PARTES[parte]();
