/* Pronex_Study · _aulas/gerar.mjs
   Passa os textos das aulas (_aulas/<disciplina>.txt, um bloco por tópico) para disc/aulas_<disciplina>.json, que é o que a app lê.
     node pronex_study/_aulas/gerar.mjs            escreve os ficheiros
     node pronex_study/_aulas/gerar.mjs --ver      só confirma: todos os tópicos com exercícios têm aula e os ficheiros estão atualizados
   Como se escreve uma aula está em _aulas/LEIA-ME.md. */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const AQUI = path.dirname(fileURLToPath(import.meta.url)), DISC = path.join(AQUI, '..', 'disc'), JS = path.join(AQUI, '..', 'js');
const erros = [];

const contar = t => String(t || '').replace(/[^\p{L}\p{N}]+/gu, ' ').trim().split(' ').length;
// fichas: { tópico: texto da ficha curta }, só para o tempo de leitura
export function ler(texto, nome, fichas) {
  const aulas = {}; let A = null, B = null, codigo = null, n = 0;
  const poe = (tipo, valor, juntar) => {
    if (!B) { B = { h: '', c: [] }; A.b.push(B); }
    const u = B.c[B.c.length - 1];
    if (juntar && u && u[0] === tipo) u[1].push(valor); else B.c.push([tipo, juntar ? [valor] : valor]);
  };
  for (const linha of texto.split('\n')) {
    n++;
    if (codigo) { if (/^```/.test(linha)) { poe('cod', codigo.join('\n')); codigo = null; } else codigo.push(linha); continue; }
    const id = /^@([cxm]-[\w-]+)\s*$/.exec(linha);
    if (id) { if (aulas[id[1]]) erros.push(nome + ':' + n + ' tópico repetido ' + id[1]); A = aulas[id[1]] = { q: '', b: [], e: [], s: '' }; B = null; continue; }
    if (!linha.trim()) continue;
    if (!A) { erros.push(nome + ':' + n + ' texto antes do primeiro tópico'); continue; }
    if (/^```/.test(linha)) { codigo = []; continue; }
    const m = /^([?#=!~*]) (.+)$/.exec(linha);
    if (m) {
      const t = m[2].trim();
      if (m[1] === '?') A.q = t;
      else if (m[1] === '#') { B = { h: t, c: [] }; A.b.push(B); }
      else if (m[1] === '=') { B = { x: 1, h: t, c: [] }; A.b.push(B); }
      else if (m[1] === '!') A.e.push(t);
      else if (m[1] === '~') A.s = A.s ? A.s + ' ' + t : t;
      else (A.r = A.r || []).push(t);
      continue;
    }
    if (/^\|/.test(linha)) { poe('tab', linha.split('|').slice(1).map(x => x.trim()).filter((x, i, L) => i < L.length - 1 || x), true); continue; }
    const p = /^(\d+)\. (.+)$/.exec(linha); if (p) { poe('passos', p[2].trim(), true); continue; }
    if (/^- /.test(linha)) { poe('lista', linha.slice(2).trim(), true); continue; }
    poe('p', linha.trim());
  }
  if (codigo) erros.push(nome + ': bloco de código por fechar');
  for (const [k, a] of Object.entries(aulas)) {
    const palavras = contar(JSON.stringify(a));
    a.min = Math.max(1, Math.round((palavras + contar((fichas || {})[k])) / 130)); // ler com atenção e pensar no exemplo: cerca de 130 palavras por minuto
    if (!a.q) erros.push(k + ': falta a pergunta de arranque'); if (!a.s) erros.push(k + ': falta a versão simples');
    if (!a.e.length) erros.push(k + ': falta o erro comum'); if (!a.b.some(b => b.x)) erros.push(k + ': falta um exemplo resolvido');
    a.b.forEach(b => { if (!b.c.length) erros.push(k + ': «' + b.h + '» está vazio'); b.c.forEach(c => { if (c[0] === 'tab') { const w = c[1][0].length; if (c[1].some(l => l.length !== w)) erros.push(k + ': tabela com linhas de tamanhos diferentes em «' + b.h + '»'); } }); });
  }
  return aulas;
}

// palavras por onde se procura um tópico na pesquisa da app: as que distinguem a aula das outras da mesma disciplina
const plano = t => String(t).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
const termos = a => plano(JSON.stringify([a.b.map(b => [b.h, b.c.map(c => c[1])]), a.e])).match(/[a-z_]{4,}/g) || [];
function chaves(aulas) {
  const em = {}, N = Object.keys(aulas).length; Object.values(aulas).forEach(a => new Set(termos(a)).forEach(w => { em[w] = (em[w] || 0) + 1; }));
  return (id, nome) => {
    const n = {}, v = plano(nome + ' ' + aulas[id].q); termos(aulas[id]).forEach(w => { n[w] = (n[w] || 0) + 1; });
    return Object.keys(n).filter(w => !v.includes(w)).sort((x, y) => n[y] * Math.log(N / em[y]) - n[x] * Math.log(N / em[x]) || (x < y ? -1 : 1)).slice(0, 24).join(' ');
  };
}

// 9.10: a segunda camada de cada aula (_aulas/aprofundar/<disciplina>.txt): «@tópico» e, em cada linha, «+ título :: texto». Devolve { tópico: [[título, texto], …] }
export function lerAprofundar(texto, nome) {
  const R = {}; let k = null;
  texto.split('\n').forEach((l, i) => { const mal = t => erros.push(nome + ':' + (i + 1) + ' ' + t); if (!l.trim()) return;
    if (l[0] === '@') { k = l.slice(1).trim(); if (R[k]) mal('tópico repetido ' + k); R[k] = []; return; }
    const m = /^\+ (.+?) :: (.+)$/.exec(l); if (!m || !k) return mal('linha que não percebo'); const w = m[2].split(/\s+/).length;
    if (m[1].length > 60) mal('título comprido'); if (w < 22 || w > 75) mal('texto com ' + w + ' palavras (de 22 a 75)'); if ((m[2].match(/`/g) || []).length % 2) mal('falta fechar o código'); if (/→/.test(m[1])) mal('seta no título'); R[k].push([m[1], m[2]]); });
  Object.entries(R).forEach(([t, L]) => { if (L.length < 2) erros.push(nome + ': ' + t + ' tem ' + L.length + ' parte(s); são pelo menos duas'); }); return R;
}
// 9.10: o esquema de cada aula (_aulas/esquemas/<disciplina>.txt). Devolve { tópico: { t, h, m, i, r } }
const FORMAS = { fluxo: [2, 6], ciclo: [3, 6], soma: [3, 5], arvore: [2, 6], lados: [1, 6], cruz: [4, 4], linha: [2, 6], escala: [2, 7], camadas: [3, 7], estratos: [2, 8], dentro: [2, 4], frase: [2, 12] };
export function lerEsquemas(texto, nome) {
  const R = {}; let G = null, n = 0; const mal = t => erros.push(nome + ':' + n + ' ' + t);
  for (const linha of texto.split('\n')) {
    n++; if (!linha.trim() || /^\/\//.test(linha)) continue;
    const c = /^@([cxm]-[\w-]+) (\w+)( mono)? (.+)$/.exec(linha);
    if (c) { if (!FORMAS[c[2]]) mal('forma desconhecida ' + c[2]); if (R[c[1]]) mal('esquema repetido ' + c[1]); G = R[c[1]] = { t: c[2], h: c[4].trim(), i: [] }; if (c[3]) G.m = 1; continue; }
    if (!G) { mal('texto antes do primeiro esquema'); continue; }
    const v = linha.split(/ \|(?= |$)/).map(x => x.trim());
    if (/^= /.test(linha) && G.t !== 'soma' && G.t !== 'frase') { G.r = linha.slice(2).trim(); continue; }
    if (G.t === 'arvore') { const p = /^(-{1,2}) (.*)$/.exec(linha); if (!p) { if (G.i.length) mal('a árvore já tem raiz'); G.i.push([v[0], v[1] || '', []]); continue; } const w = p[2].split(/ \|(?= |$)/).map(x => x.trim()), no = [w[0], w[1] || '']; if (p[1] === '-') G.i[0][2].push([...no, []]); else { const r = G.i[0][2]; if (!r.length) mal('folha sem ramo'); else r[r.length - 1][2].push(no); } continue; }
    if (G.t === 'soma') v[0] = v[0].replace(/^= /, '');
    G.i.push(v.length > 1 || G.t === 'lados' ? v : [v[0], '']);
  }
  for (const [k, g] of Object.entries(R)) {
    const [a, b] = FORMAS[g.t] || [0, 99], q = g.t === 'arvore' ? (g.i[0] || [0, 0, []])[2].length : g.i.length - (g.t === 'lados' || g.t === 'escala' ? 1 : g.t === 'cruz' ? 2 : 0), P = JSON.stringify(g.i).match(/"[^"]*"/g) || [];
    if (q < a || q > b) erros.push(k + ': o esquema «' + g.t + '» tem ' + q + ' peças (de ' + a + ' a ' + b + ')'); if (g.h.length > 60) erros.push(k + ': título do esquema comprido'); P.filter(x => x.length > 88).forEach(x => erros.push(k + ': texto comprido no esquema: ' + x));
    if (g.t === 'lados' && g.i.some(l => l.length !== g.i[0].length)) erros.push(k + ': colunas diferentes no esquema'); if (/→/.test(g.h)) erros.push(k + ': seta no título');
  }
  return R;
}

const conceitos = d => { const m = JSON.parse(fs.readFileSync(path.join(DISC, d + '.json'), 'utf8')).mapa; return [].concat(...m.anos.map(a => a.temas), (m.extra || {}).temas || []).flatMap(t => t.conceitos).concat(m.exames || []); };
export const topicos = d => {
  if (d === 'mat') { const s = fs.readFileSync(path.join(JS, '01-matematica-geradores.js'), 'utf8'); return [...new Set([...s.matchAll(/\{t:'[^']+',n:'[^']+',(?:pri:1,)?h:'(\w+)'/g)].map(m => 'm-' + m[1]))]; }
  return [...new Set(conceitos(d).filter(c => (c.itens || []).length).map(c => c.id))];
};

if (process.argv[1] && fs.realpathSync(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const ver = process.argv.includes('--ver'), indice = {}, palavras = {}; let total = 0, pal = 0, desenhos = 0, fundo = 0;
  const grava = (nome, novo) => { const f = path.join(DISC, nome); if (!ver) fs.writeFileSync(f, novo); else if (!fs.existsSync(f) || fs.readFileSync(f, 'utf8') !== novo) erros.push('disc/' + nome + ' não corresponde ao texto: corre node pronex_study/_aulas/gerar.mjs'); };
  // 9.16: «Também aparece em…»: cada par de ligacoes.txt fica nas duas aulas, como [matéria, tópico, nome, frase]
  const LIGA = {}; fs.readFileSync(path.join(AQUI, 'ligacoes.txt'), 'utf8').split('\n').forEach((l, i) => { if (!l.trim() || l.startsWith('//')) return;
    const m = /^([a-z0-9]+)\/([\w-]+)(?:=([^<]+?))? <> ([a-z0-9]+)\/([\w-]+)(?:=([^:]+?))? :: (.+)$/.exec(l); if (!m) { erros.push('ligacoes.txt:' + (i + 1) + ' não percebo a linha'); return; }
    const nome = (d, k, n) => { if (n) return n; const c = d === 'mat' ? null : conceitos(d).find(c => c.id === k); if (!c) erros.push('ligacoes.txt:' + (i + 1) + ' não há o tópico ' + d + '/' + k); return c ? c.nome : k; }, [, d1, k1, n1, d2, k2, n2, x] = m, A = nome(d1, k1, n1), B = nome(d2, k2, n2);
    if (d1 === d2) erros.push('ligacoes.txt:' + (i + 1) + ' liga a matéria a si própria'); if (x.length > 150) erros.push('ligacoes.txt:' + (i + 1) + ' frase comprida');
    (LIGA[d1 + '/' + k1] = LIGA[d1 + '/' + k1] || []).push([d2, k2, B, x]); (LIGA[d2 + '/' + k2] = LIGA[d2 + '/' + k2] || []).push([d1, k1, A, x]); });
  for (const f of fs.readdirSync(AQUI).filter(f => f.endsWith('.txt') && f !== 'ligacoes.txt').sort()) {
    const d = f.slice(0, -4), txt = fs.readFileSync(path.join(AQUI, f), 'utf8'), aulas = ler(txt, f, d === 'mat' ? Object.fromEntries(topicos('mat').map(t => [t, 'x '.repeat(80)])) /* o cartão da fórmula */ : Object.fromEntries(conceitos(d).map(c => [c.id, ((c.ficha || {}).texto || '') + ' ' + ((c.ficha || {}).exemplo || '')]))), T = topicos(d);
    const fe = path.join(AQUI, 'esquemas', f); if (fs.existsSync(fe)) { const G = lerEsquemas(fs.readFileSync(fe, 'utf8'), 'esquemas/' + f); for (const [k, g] of Object.entries(G)) if (aulas[k]) { aulas[k].g = g; desenhos++; } else erros.push('esquemas/' + f + ': não há aula ' + k); }
    const fa = path.join(AQUI, 'aprofundar', f); if (fs.existsSync(fa)) for (const [k, m] of Object.entries(lerAprofundar(fs.readFileSync(fa, 'utf8'), 'aprofundar/' + f))) if (aulas[k]) { aulas[k].m = m; fundo++; } else erros.push('aprofundar/' + f + ': não há aula ' + k);
    for (const k of Object.keys(LIGA).filter(k => k.startsWith(d + '/'))) { const t = k.slice(d.length + 1); if (aulas[t]) aulas[t].l = LIGA[k]; else erros.push('ligacoes.txt: não há aula ' + k); }
    // 9.12: todas as aulas têm esquema e «Aprofundar»; em Psicologia, a segunda camada pode vir do cartão (ficha.mais)
    const comMais = d === 'mat' ? new Set() : new Set(conceitos(d).filter(c => ((c.ficha || {}).mais || []).length).map(c => c.id));
    for (const k of Object.keys(aulas)) { if (!aulas[k].g) erros.push(d + ': a aula ' + k + ' não tem esquema (_aulas/esquemas/' + f + ')'); if (!aulas[k].m && !comMais.has(k)) erros.push(d + ': a aula ' + k + ' não tem «Aprofundar» (_aulas/aprofundar/' + f + ')'); }
    T.filter(t => !aulas[t]).forEach(t => erros.push(d + ': o tópico ' + t + ' tem exercícios e não tem aula'));
    Object.keys(aulas).filter(t => !T.includes(t)).forEach(t => erros.push(d + ': a aula ' + t + ' não pertence a nenhum tópico'));
    const novo = JSON.stringify({ disc: d, v: 1, aulas }); grava('aulas_' + d + '.json', novo);
    if (d !== 'mat') { const nomes = Object.fromEntries(conceitos(d).map(c => [c.id, c.nome])); const ch = chaves(aulas); indice[d] = T.filter(t => aulas[t]).map(t => [t, nomes[t], aulas[t].q, ch(t, nomes[t])]); } // os nomes da Matemática vêm das fórmulas
    // 9.16: as palavras próprias de cada aula, para a pesquisa achar «juros» ou «autismo» mesmo que não estejam no título. Só se descarrega quando a pesquisa não chega lá pelos títulos
    { const W = Object.fromEntries(Object.entries(aulas).map(([k, a]) => [k, new Set(plano(JSON.stringify(a).replace(/\\n|\\u[0-9a-f]{4}/g, ' ')).split(/[^a-z0-9]+/).filter(x => x.length >= 5 && !/\d/.test(x)))])), em = {}; Object.values(W).forEach(s => s.forEach(x => { em[x] = (em[x] || 0) + 1; })); const max = Math.max(6, Object.keys(aulas).length * .08);
      const ja = new Map((indice[d] || []).map(x => [x[0], plano(x.slice(1).join(' '))])), nomesM = d === 'mat' ? Object.fromEntries([...fs.readFileSync(path.join(JS, '02-matematica-formulas.js'), 'utf8').matchAll(/(\w+):\s*\{n:'([^']+)'/g)].map(m => ['m-' + m[1], m[2]])) : {};
      palavras[d] = Object.fromEntries(T.filter(k => W[k]).map(k => { const l = [...W[k]].filter(x => em[x] <= max && !(ja.get(k) || '').includes(x)).sort().join(' '); return [k, d === 'mat' ? [nomesM[k] || '', l] : l]; })); }
    const w = txt.split(/\s+/).length; total += Object.keys(aulas).length; pal += w; console.log(d.padEnd(14), String(Object.keys(aulas).length).padStart(4) + '/' + T.length, 'aulas', String(w).padStart(7), 'palavras', (novo.length / 1024).toFixed(0).padStart(5) + ' KB');
  }
  grava('aulas_palavras.json', JSON.stringify(palavras));
  grava('aulas_indice.json', JSON.stringify(indice)); // a pesquisa da app procura aqui, sem abrir as disciplinas todas
  const semTexto = fs.readdirSync(DISC).filter(f => /^[a-z0-9]+\.json$/.test(f)).map(f => f.slice(0, -5)).filter(d => !fs.existsSync(path.join(AQUI, d + '.txt'))); semTexto.forEach(d => { try { if (topicos(d).length) erros.push(d + ': disciplina sem aulas'); } catch (e) { } });
  console.log(total + ' aulas, ' + desenhos + ' com esquema, ' + fundo + ' com «Aprofundar» (e as ' + conceitos('psicologia').filter(c => ((c.ficha || {}).mais || []).length).length + ' de Psicologia), ' + pal + ' palavras'); if (erros.length) { console.error(erros.slice(0, 60).join('\n') + '\n' + erros.length + ' problemas'); process.exit(1); }
}
