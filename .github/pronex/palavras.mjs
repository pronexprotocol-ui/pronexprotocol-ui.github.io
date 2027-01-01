/* PRONEX · as palavras que não se dizem (9.16). Procura-as nos textos das duas apps e do site, que são os que as pessoas leem; os comentários e os nomes do código não contam.
   A lista e o porquê de cada uma estão em ESCRITA.md. Correr: node .github/pronex/palavras.mjs */
import { readFileSync, readdirSync } from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const R = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..'), F = [];
for (const d of ['pronex_study/js', 'pronex_study/js/instr', 'pronex_link/js', 'comum']) for (const f of readdirSync(path.join(R, d))) if (/\.js$/.test(f) && f !== 'kz.js' && !/^(nex|nex-mais|verbos|guarda)\.js$/.test(f)) F.push(d + '/' + f);   // o Nex tem de conhecer as palavras que as pessoas escrevem; verbos.js é a lista do conjugador
for (const f of readdirSync(path.join(R, 'fonte/_nao-publicar/site/textos'))) if (!/\.en\./.test(f)) F.push('fonte/_nao-publicar/site/textos/' + f);
F.push('fonte/_nao-publicar/site/paginas.js', 'fonte/_nao-publicar/site/dados.js');
const NAO = [[/\bdispositivos?\b/i, 'aparelho'], [/\bdisciplinas?\b/i, 'matéria'], [/\bturmas?\b/i, 'comunidade, pessoas, colegas'], [/\btrilhos?\b/i, 'caminho, tópico'], [/\bTreinar\b/, 'Praticar'], [/\busuári/i, 'pessoa, quem usa'], [/\bcelular(es)?\b/i, 'telemóvel'], [/\btelas?\b/i, 'ecrã'], [/\barquivos?\b/i, 'ficheiro'], [/(?<!\p{L})(clicar?|clique)(?!\p{L})/iu, 'tocar, carregar'], [/\bsalvar\b|\bdeletar\b|\bbaixar\b/i, 'guardar, apagar, transferir'], [/\b(tua|a|na) ofensiva\b|\bstreak\b(?!\))/i, 'dias seguidos'], [/^[A-ZÀ-Ú].*\p{L} →\s*$/u, 'nada: o botão não leva seta'], [/\bLous[ãa]\b(?!nense)/, 'nada: a PRONEX não se identifica por uma terra']];
// onde a palavra está certa: enunciados de Matemática, o diretor de turma, o corpo celular do neurónio, as peças de Desenho e de História da Arte
const SIM = /diretor de turma|delegado de turma|[Cc]orpo celular|[Cc]olega de turma|^Turma$|óleo sobre tela|sobre tela/;
let n = 0; for (const f of F) { if (/01-matematica-geradores/.test(f)) continue;
  const s = readFileSync(path.join(R, f), 'utf8').replace(/\/\*[\s\S]*?\*\//g, m => m.replace(/[^\n]/g, ' ')).replace(/(^|[^:'"`\\])\/\/.*$/gm, '$1');
  s.split('\n').forEach((l, i) => { if (/\bv:\s*'\d+\.\d/.test(l)) return;   // as novidades de versões antigas ficam como foram escritas
    const T = f.endsWith('.html') ? [l.replace(/<[^>]*>/g, ' ')] : [...l.matchAll(/'((?:[^'\\]|\\.)*)'|`((?:[^`\\]|\\.)*)`|>([^<>{}]+)</g)].map(m => (m[1] || m[2] || m[3] || '').replace(/<[^>]*>/g, ' ')).filter(t => / /.test(t.trim()) || /^[A-ZÀ-Ú][a-zà-ú]{4,}$/.test(t));
    for (const t of T) if (!/esc\(|data-[a-z]+=/.test(t)) for (const [p, diz] of NAO) { const m = p.exec(t); if (!m || SIM.test(t.slice(Math.max(0, m.index - 20), m.index + 30).trim())) continue; n++; console.log(`${f}:${i + 1}  «${t.slice(Math.max(0, m.index - 30), m.index + 40).trim()}»  diz-se: ${diz}`); } }); }
console.log(n ? n + ' palavras a trocar (ver ESCRITA.md)' : 'Palavras: ' + F.length + ' ficheiros sem nada a trocar.'); process.exit(n ? 1 : 0);
