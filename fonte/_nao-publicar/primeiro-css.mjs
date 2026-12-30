/* PRONEX · os estilos do primeiro ecrã (9.11)
   As duas apps têm 78 KB e 46 KB de estilos, e o primeiro ecrã usa uma pequena parte. Este ficheiro abre-as no Chrome em vários tamanhos, temas e situações
   (quem chega pela primeira vez, quem já estuda, quem tem novidades), vê que regras servem para o que está no ecrã e escreve só essas em css/primeiro.css.
   As folhas inteiras continuam no sítio delas, no index.html, com media="print" disabled data-depois: descarregam sem prender a página e entram todas ao mesmo tempo
   (comum/depois.js). Como as regras são as mesmas e a ordem também, o aspeto não muda.
   Como usar:  node fonte/_nao-publicar/primeiro-css.mjs          escreve as duas folhas (precisa do Chrome); depois, espelho.mjs
               node fonte/_nao-publicar/primeiro-css.mjs --ver    confirma que nenhum .css mudou desde a última vez (corre nos testes)
   Nunca se edita css/primeiro.css à mão. */
import { readFileSync, writeFileSync } from 'node:fs'; import { createHash } from 'node:crypto'; import path from 'node:path'; import { fileURLToPath, pathToFileURL } from 'node:url';
const EU = fileURLToPath(import.meta.url), RAIZ = path.resolve(path.dirname(EU), '../..'), VER = process.argv.includes('--ver'), lê = f => readFileSync(path.join(RAIZ, f), 'utf8');
const APPS = ['pronex_study', 'pronex_link'].map(a => ({ a, sai: a + '/css/primeiro.css', folhas: [...lê(a + '/index.html').matchAll(/<link rel="stylesheet" href="([^"?]+\.css)\?v=[^"]*" media="print" disabled data-depois>/g)].map(m => path.posix.join(a, m[1])) }));
const conta = p => createHash('sha256').update(p.folhas.map(f => f + '\n' + lê(f)).join('\n')).update(lê('fonte/_nao-publicar/primeiro-css.mjs').replace(/\/\*[\s\S]*?\*\//g, '')).digest('hex').slice(0, 16);
if (VER) { let mal = 0; for (const p of APPS) { const tem = (/conta ([0-9a-f]{16})/.exec(lê(p.sai)) || [])[1]; if (tem !== conta(p)) { mal++; console.error(p.sai + ' está desatualizado. Corre: node fonte/_nao-publicar/primeiro-css.mjs e depois espelho.mjs'); } } if (!mal) console.log('Estilos do primeiro ecrã em dia.'); process.exit(mal ? 1 : 0); }

/* ---- parte uma folha em regras: { cab, corpo, filhos } ---- */
function parte(s) {
  s = s.replace(/\/\*[\s\S]*?\*\//g, ''); let i = 0;
  const bloco = () => { const L = []; let ini = i, asp = '';
    for (; i < s.length; i++) { const c = s[i];
      if (asp) { if (c === '\\') i++; else if (c === asp) asp = ''; continue; } if (c === '"' || c === "'") { asp = c; continue; }
      if (c === ';') { L.push({ solta: s.slice(ini, i + 1).trim() }); ini = i + 1; } else if (c === '}') { return L; }
      else if (c === '{') { const cab = s.slice(ini, i).trim(); i++; if (/^@(media|supports|container|layer)/.test(cab)) L.push({ cab, filhos: bloco() }); else { const a = i; let n = 1, q = ''; for (; i < s.length && n; i++) { const d = s[i]; if (q) { if (d === '\\') i++; else if (d === q) q = ''; } else if (d === '"' || d === "'") q = d; else if (d === '{') n++; else if (d === '}') n--; } i--; L.push({ cab, corpo: s.slice(a, i) }); } ini = i + 1; } } return L; };
  return bloco(); }
const seletores = s => { const L = []; let n = 0, a = 0; for (let i = 0; i <= s.length; i++) { const c = s[i]; if (c === '(' || c === '[') n++; else if (c === ')' || c === ']') n--; else if ((c === ',' && !n) || i === s.length) { L.push(s.slice(a, i).trim()); a = i + 1; } } return L; };
// o que só existe com o dedo ou o rato em cima não se vê a olhar para a página: tira-se do seletor antes de o procurar
const VIVO = 'hover|active|focus-visible|focus-within|focus|visited|target|checked|disabled|enabled|placeholder-shown|autofill|popover-open';
// as classes da raiz são escolhas da pessoa (letra maior, contraste, tema…): as regras delas entram sempre que o resto do seletor esteja no ecrã
const limpa = x => x.replace(/^(html|:root|body)(\.[\w-]+)+/, '$1').replace(/(^html\s+body)(\.(?:px|x\d|tema)[\w-]*)+/, '$1').replace(new RegExp(':not\\(\\s*:(' + VIVO + ')\\s*\\)', 'g'), '').replace(new RegExp(':(' + VIVO + ')(?![\\w-])', 'g'), '').replace(/::?(before|after|marker|placeholder|selection|backdrop|first-letter|first-line|file-selector-button|cue)(?![\w-])/g, '').replace(/::-?[\w-]+(\([^)]*\))?/g, '').replace(/([>+~\s])\s*$/, '$1*').replace(/^\s*$/, '*').replace(/:(is|where)\(\s*(,\s*)*\)/g, '');

const T = path.join(RAIZ, '.github/pronex/app/'), { chromium } = await import(pathToFileURL(T + 'node_modules/playwright-core/index.mjs').href), { servir } = await import(pathToFileURL(T + 'servir.mjs').href);
const dados = n => { const j = JSON.parse(readFileSync(T + 'dados-antigos/' + n, 'utf8')); return j.localStorage || j; };
const JA = { 'x8-inst': '1', 'x30-video': '1', 'x93-guia': '{"v":{"trabalhos":1,"comunidade":1,"estudar":1},"t":{"freelancer":1,"study":1}}' }, V = (/\.css\?v=([\d.]+)/.exec(lê('pronex_study/index.html')) || [])[1];
const CASOS = { pronex_study: [['novo', {}], ['sem vídeo', { 'x30-video': '1' }], ['a estudar', { ...dados('study-1.48.0.json'), ...JA, 'ps-ver': V }], ['noutra matéria', { ...dados('study-1.48.0.json'), ...JA, 'ps-ver': V, 'x30-foco': 'psicologia' }], ['com novidades', { ...dados('study-1.48.0.json'), ...JA, 'ps-ver': '9.0.0' }]],
  pronex_link: [['novo', {}], ['demonstração', { ...JA, 'pronex-link-modo': 'demo' }], ['com dados', { ...dados('freelancer-0.22.0.json'), ...JA, 'pronex-link-modo': 'demo' }]] };
const S = await servir(RAIZ), URL_ = S.url.replace(/\/?$/, '/'), b = await chromium.launch({ executablePath: process.env.PW_EXE || undefined, channel: process.env.PW_EXE ? undefined : 'chrome', args: ['--no-sandbox'] });
for (const p of APPS) {
  if (!p.folhas.length) { console.error(p.a + ': nenhuma folha com data-depois no index.html'); process.exit(1); }
  const F = p.folhas.map(f => ({ f, regras: parte(lê(f)) })), procura = new Map(), usa = new Set();
  const corre = (L, fn) => L.forEach(r => (r.filhos ? corre(r.filhos, fn) : fn(r))); F.forEach(x => corre(x.regras, r => { if (r.cab && r.cab[0] !== '@') r.sel = seletores(r.cab).map(q => { const l = limpa(q); procura.set(l, 1); return l; }); }));
  const TODOS = [...procura.keys()];
  for (const [nome, D] of CASOS[p.a]) for (const [W, H] of [[320, 640], [390, 844], [820, 1180], [1366, 860]]) for (const tema of ['claro', 'escuro']) {
    const c = await b.newContext({ viewport: { width: W, height: H }, isMobile: W < 900, hasTouch: W < 900, serviceWorkers: 'block', locale: 'pt-PT' }); await c.route(u => u.origin !== S.url.replace(/\/$/, '') && u.protocol !== 'data:', r => r.abort());
    await c.addInitScript(([d, L, visto]) => { if (visto) sessionStorage.setItem('pronex-splash', '1'); for (const k in d) if (localStorage.getItem(k) === null) localStorage.setItem(k, typeof d[k] === 'string' ? d[k] : JSON.stringify(d[k])); window.__usa = new Set(); let falta = L; const ve = () => { falta = falta.filter(s => { let ha; try { ha = document.querySelector(s); } catch { ha = true; } if (ha) window.__usa.add(s); return !ha; }); }; setInterval(ve, 120); document.addEventListener('DOMContentLoaded', ve); document.addEventListener('readystatechange', ve); }, [{ ...D, 'pronex-tema-comum': tema }, TODOS, tema === 'claro' && nome !== 'novo']);
    const g = await c.newPage(); await g.goto(URL_ + p.a + '/', { waitUntil: 'load' }); await g.waitForTimeout(/novo|sem/.test(nome) ? 3800 : 1700); const junta = async () => (await g.evaluate(() => [...window.__usa])).forEach(s => usa.add(s)); await junta();
    await g.reload({ waitUntil: 'load' }); await g.waitForTimeout(500); await junta(); await c.close();   // da segunda vez, o painel da visita anterior aparece antes do código (pxVisto)
  }
  const anima = new Set(); let texto = '';
  const urls = (t, f) => t.replace(/url\((['"]?)(?!data:|https?:|#|\/)([^'")]+)\1\)/g, (_, q, u) => 'url(' + q + path.posix.relative(path.posix.dirname(p.sai), path.posix.join(path.posix.dirname(f), u)) + q + ')');
  const curto = t => t.replace(/\s+/g, ' ').replace(/\s*([{};,])\s*/g, '$1').replace(/;}/g, '}').trim();
  const escreve = (L, f) => L.map(r => { if (r.filhos) { const d = escreve(r.filhos, f); return d ? r.cab + '{' + d + '}' : ''; } if (r.sel) { const q = seletores(r.cab).filter((_, i) => usa.has(r.sel[i])); if (!q.length) return ''; for (const m of r.corpo.matchAll(/animation(?:-name)?\s*:([^;}]+)/g)) m[1].split(/[\s,]+/).forEach(n => anima.add(n)); return q.join(',') + '{' + urls(r.corpo, f) + '}'; } return ''; }).join('');
  const quadros = (L, f) => L.map(r => (r.filhos ? '' : r.cab && ((/^@(-webkit-)?keyframes\s+([\w-]+)/.exec(r.cab) || [])[2] ? anima.has(/keyframes\s+([\w-]+)/.exec(r.cab)[1]) : /^@(font-face|property)/.test(r.cab)) ? r.cab + '{' + urls(r.corpo, f) + '}' : '')).join('');
  for (const x of F) texto += curto(escreve(x.regras, x.f)) + '\n'; const topo = F.map(x => curto(quadros(x.regras, x.f))).join('');
  writeFileSync(path.join(RAIZ, p.sai), '/* PRONEX · estilos do primeiro ecrã. Faz-se com fonte/_nao-publicar/primeiro-css.mjs; nunca se edita à mão · conta ' + conta(p) + ' */\n' + topo + '\n' + texto);
  console.log(p.sai + ':', Math.round((topo.length + texto.length) / 1024), 'KB de', Math.round(p.folhas.reduce((n, f) => n + lê(f).length, 0) / 1024), 'KB ·', usa.size, 'seletores de', TODOS.length);
}
await b.close(); S.fechar(); process.exit(0);
