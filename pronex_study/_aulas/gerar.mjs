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

const conceitos = d => { const m = JSON.parse(fs.readFileSync(path.join(DISC, d + '.json'), 'utf8')).mapa; return [].concat(...m.anos.map(a => a.temas), (m.extra || {}).temas || []).flatMap(t => t.conceitos).concat(m.exames || []); };
export const topicos = d => {
  if (d === 'mat') { const s = fs.readFileSync(path.join(JS, '01-matematica-geradores.js'), 'utf8'); return [...new Set([...s.matchAll(/\{t:'[^']+',n:'[^']+',(?:pri:1,)?h:'(\w+)'/g)].map(m => 'm-' + m[1]))]; }
  return [...new Set(conceitos(d).filter(c => (c.itens || []).length).map(c => c.id))];
};

if (process.argv[1] && fs.realpathSync(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const ver = process.argv.includes('--ver'), indice = {}; let total = 0, pal = 0;
  const grava = (nome, novo) => { const f = path.join(DISC, nome); if (!ver) fs.writeFileSync(f, novo); else if (!fs.existsSync(f) || fs.readFileSync(f, 'utf8') !== novo) erros.push('disc/' + nome + ' não corresponde ao texto: corre node pronex_study/_aulas/gerar.mjs'); };
  for (const f of fs.readdirSync(AQUI).filter(f => f.endsWith('.txt')).sort()) {
    const d = f.slice(0, -4), txt = fs.readFileSync(path.join(AQUI, f), 'utf8'), aulas = ler(txt, f, d === 'mat' ? Object.fromEntries(topicos('mat').map(t => [t, 'x '.repeat(80)])) /* o cartão da fórmula */ : Object.fromEntries(conceitos(d).map(c => [c.id, ((c.ficha || {}).texto || '') + ' ' + ((c.ficha || {}).exemplo || '')]))), T = topicos(d);
    T.filter(t => !aulas[t]).forEach(t => erros.push(d + ': o tópico ' + t + ' tem exercícios e não tem aula'));
    Object.keys(aulas).filter(t => !T.includes(t)).forEach(t => erros.push(d + ': a aula ' + t + ' não pertence a nenhum tópico'));
    const novo = JSON.stringify({ disc: d, v: 1, aulas }); grava('aulas_' + d + '.json', novo);
    if (d !== 'mat') { const nomes = Object.fromEntries(conceitos(d).map(c => [c.id, c.nome])); const ch = chaves(aulas); indice[d] = T.filter(t => aulas[t]).map(t => [t, nomes[t], aulas[t].q, ch(t, nomes[t])]); } // os nomes da Matemática vêm das fórmulas
    const w = txt.split(/\s+/).length; total += Object.keys(aulas).length; pal += w; console.log(d.padEnd(14), String(Object.keys(aulas).length).padStart(4) + '/' + T.length, 'aulas', String(w).padStart(7), 'palavras', (novo.length / 1024).toFixed(0).padStart(5) + ' KB');
  }
  grava('aulas_indice.json', JSON.stringify(indice)); // a pesquisa da app procura aqui, sem abrir as disciplinas todas
  const semTexto = fs.readdirSync(DISC).filter(f => /^[a-z0-9]+\.json$/.test(f)).map(f => f.slice(0, -5)).filter(d => !fs.existsSync(path.join(AQUI, d + '.txt'))); semTexto.forEach(d => { try { if (topicos(d).length) erros.push(d + ': disciplina sem aulas'); } catch (e) { } });
  console.log(total + ' aulas, ' + pal + ' palavras'); if (erros.length) { console.error(erros.slice(0, 60).join('\n') + '\n' + erros.length + ' problemas'); process.exit(1); }
}
