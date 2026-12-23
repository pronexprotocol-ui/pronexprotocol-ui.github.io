/* Pronex_Study · _aulas/casos.mjs
   Passa os casos (_aulas/casos/<disciplina>.txt) para disc/desafios_<disciplina>.json, que é o que a app lê.
     node pronex_study/_aulas/casos.mjs            escreve os ficheiros
     node pronex_study/_aulas/casos.mjs --ver      só confirma que estão certos e atualizados
   Como se escreve um caso está em _aulas/LEIA-ME.md, parte «Casos». */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const AQUI = path.dirname(fileURLToPath(import.meta.url)), DISC = path.join(AQUI, '..', 'disc'), DIR = path.join(AQUI, 'casos'), VER = process.argv.includes('--ver');
const erros = [], TEMAS = ['Eleições', 'Partilha', 'Finanças', 'Estatística'], ids = new Set();
const ORDEM = [2, 0, 3, 1, 1, 3, 0, 2]; // onde fica a certa: espalha-se pelas quatro posições; as numéricas ficam por ordem crescente
const numero = t => { const m = /^[−-]?\d[\d .]*(,\d+)?/.exec(t); return m ? parseFloat(m[0].replace(/[ .]/g, '').replace(',', '.').replace('−', '-')) : null; };

for (const f of fs.readdirSync(DIR).filter(x => x.endsWith('.txt')).sort()) {
  const d = f.slice(0, -4), casos = []; let c = null;
  const topicos = Object.keys(JSON.parse(fs.readFileSync(path.join(DISC, 'aulas_' + d + '.json'), 'utf8')).aulas);
  for (const [i, linha] of fs.readFileSync(path.join(DIR, f), 'utf8').split('\n').entries()) {
    const erro = t => erros.push(f + ':' + (i + 1) + ' ' + t), m = /^@(\S+) (\S+) ([123])(?: (\S+))?$/.exec(linha);
    if (m) { if (ids.has(m[1])) erro('caso repetido ' + m[1]); ids.add(m[1]); if (!topicos.includes(m[2])) erro('não há aula ' + m[2]); if (d === 'mat' && !TEMAS.includes(m[4])) erro('falta o tema'); c = { id: m[1], top: m[2], n: +m[3], tema: m[4], t: '', caso: [], q: '', R: [], f: '' }; casos.push(c); continue; }
    if (!linha.trim()) continue; if (!c) { erro('texto antes do primeiro caso'); continue; }
    if (linha.startsWith('# ')) c.t = linha.slice(2); else if (linha.startsWith('? ')) c.q = linha.slice(2); else if (linha.startsWith('= ')) c.f = linha.slice(2);
    else if (/^[+-] /.test(linha)) { const [o, p] = linha.slice(2).split(' :: '); if (!p) erro('falta o porquê (::)'); c.R.push({ o, p, certa: linha[0] === '+' }); }
    else c.caso.push(linha);
  }
  let compridas = 0;
  const saida = casos.map((c, k) => {
    if (!c.t || !c.caso.length || !c.q || !c.f || c.R.length !== 4 || c.R.filter(r => r.certa).length !== 1) erros.push(f + ' ' + c.id + ': falta uma parte (título, texto, pergunta, quatro respostas com uma certa, ou fecho)');
    const N = c.R.map(r => numero(r.o));
    if (N.every(n => n != null)) c.R.sort((a, b) => numero(a.o) - numero(b.o)); else { const certa = c.R.find(r => r.certa), resto = c.R.filter(r => !r.certa); if (certa) resto.splice(ORDEM[k % ORDEM.length], 0, certa); c.R = resto; }
    const a = c.R.findIndex(r => r.certa), outras = c.R.filter(r => !r.certa).map(r => r.o.length); if (a >= 0 && c.R[a].o.length > Math.max(...outras) * 1.25 && c.R[a].o.length > 12) compridas++;
    const o = { id: c.id, t: c.t, caso: c.caso.join('\n'), q: c.q, o: c.R.map(r => r.o), a, pq: c.R.map(r => r.p), f: c.f, n: c.n, top: c.top }; if (c.tema) o.tema = c.tema; return o;
  });
  if (compridas > saida.length * .2) erros.push(f + ': em ' + compridas + ' de ' + saida.length + ' casos a resposta certa é a mais comprida (dá a pista)');
  const json = JSON.stringify({ casos: saida }), alvo = path.join(DISC, 'desafios_' + d + '.json');
  if (VER) { if (!fs.existsSync(alvo) || fs.readFileSync(alvo, 'utf8') !== json) erros.push(f + ': corre «node pronex_study/_aulas/casos.mjs»'); } else fs.writeFileSync(alvo, json);
  console.log(d.padEnd(12) + saida.length + ' casos, certas ' + [0, 1, 2, 3].map(k => saida.filter(c => c.a === k).length).join('/') + (compridas ? ', ' + compridas + ' compridas' : ''));
}
if (erros.length) { console.error(erros.join('\n')); process.exit(1); }
