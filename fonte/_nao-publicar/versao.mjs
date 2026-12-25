/* PRONEX · muda o número da versão em todos os sítios de uma vez
   Como usar:  node fonte/_nao-publicar/versao.mjs 9.1.0     põe esse número no Estudar, nos Trabalhos e no site
               node fonte/_nao-publicar/versao.mjs --ver     confirma que estão todos iguais (corre nos testes)
   As novidades de cada versão escrevem-se à mão: CHANGELOG em pronex_study/js/03-nucleo.js, NOVIDADES em pronex_link/js/01-dados.js e CHANGELOG.md. */
import { readFileSync, writeFileSync } from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..'), VER = process.argv.includes('--ver'), novo = process.argv[2];
const N = '\\d+\\.\\d+\\.\\d+';
if (!VER && !new RegExp('^' + N + '$').test(novo || '')) { console.error('Falta o número da versão, por exemplo: node versao.mjs 9.1.0'); process.exit(1); }
const SITIOS = [
  ['pronex_study/sw.js', "(const NUMERO = ')(" + N + ")(')"], ['pronex_link/sw.js', "(const NUMERO = ')(" + N + ")(')"],
  ['pronex_study/js/04-ecras.js', "(APP_VERSION ?= ?')(" + N + ")(')"], ['pronex_link/js/01-dados.js', "(APP_VERSION ?= ?')(" + N + ")(')"],
  ['pronex_study/index.html', '((?:href|src)="(?!https?:)[^"?]+\\.(?:css|js))(?:\\?v=(' + N + '))?(")'], ['pronex_link/index.html', '((?:href|src)="(?!https?:)[^"?]+\\.(?:css|js))(?:\\?v=(' + N + '))?(")']
];
const vistos = new Map();
for (const [f, exp] of SITIOS) {
  const p = path.join(RAIZ, f), s = readFileSync(p, 'utf8'); let n = 0;
  const t = s.replace(new RegExp(exp, 'g'), (tudo, a, v, b) => { n++; const k = v || 'sem número'; vistos.set(k, (vistos.get(k) || []).concat(f)); return a + (/index\.html$/.test(f) ? '?v=' : '') + novo + b; });
  if (!n) { console.error(f + ': não encontrei onde está o número da versão.'); process.exit(1); }
  if (!VER && t !== s) writeFileSync(p, t);
}
if (VER && (vistos.size !== 1 || vistos.has('sem número'))) { console.error('Há números de versão diferentes: ' + [...vistos].map(([k, L]) => k + ' (' + [...new Set(L)].join(', ') + ')').join('; ')); process.exit(1); }
console.log(VER ? 'Versão ' + [...vistos.keys()][0] + ' em todos os sítios.' : 'Versão ' + novo + ' escrita em ' + SITIOS.length + ' ficheiros. Falta correr espelho.mjs e gerar.js.');
