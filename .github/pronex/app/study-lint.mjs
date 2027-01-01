// Pronex_Study · verificação do código (ESLint), nos testes do GitHub (desde 1.38).
// A app carrega vários ficheiros normais que partilham variáveis globais, por isso são juntos pela ordem do index.html
// e verificados como um só: variáveis por definir, chaves repetidas, código que nunca corre e variáveis por usar.
// Correr em .github/pronex/app:  node link-lint.mjs
import { ESLint } from 'eslint';
import globals from 'globals';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const APP = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../../pronex_study');
const pagina = readFileSync(path.join(APP, 'index.html'), 'utf8'), ordem = [...pagina.matchAll(/src="(js\/[^"?]+\.js)(?:\?v=[\d.]+)?"/g)].map(m => m[1]).concat((/data-js="([^"]+)"/.exec(pagina) || ['', ''])[1].split(' ').filter(f => f.startsWith('js/'))).concat('js/nex-mais.js');   // 9.11: e o que se descarrega a seguir ao primeiro ecrã; 9.15: as respostas escritas do Nex, na primeira pergunta
const partes = [], inicio = [];
let linha = 1;
for (const f of ordem.concat('sw.js')) {
  if (f === 'sw.js') continue; // o service worker corre noutro contexto; é verificado à parte
  const t = readFileSync(path.join(APP, f), 'utf8');
  inicio.push([linha, f]); partes.push(t); linha += t.split('\n').length;
}
// Globais que a app define com window.X = … (e o RM do mapa de Matemática, e o claude do modo artefacto)
const EXTRA = Object.fromEntries(['CR', 'ESQ', 'PXNEX', 'PX3', 'ERRO_ENTRADA', 'ERRO_RESET', 'FIREBASE_CONFIG', 'PN', 'SYNC_ERR', 'TNEX', 'X26GR', 'XD', 'nexCrise', 'RM', 'claude', 'loadPyodide', 'PRONEX_EMULADOR', 'pxMenu', 'pxResumo'].map(k => [k, 'writable']));
// O que é comum às duas partes (comum/pronex.js, icones.js, leitor.js e guia.js) define globais com window.X = … ou var X
const COMUM = Object.fromEntries([...['pronex.js', 'icones.js', 'leitor.js', 'guia.js', 'movimento.js', 'depois.js'].map(f => readFileSync(path.join(APP, '../comum', f), 'utf8')).join('\n').matchAll(/window\.(px\w+|PX\w+) =/g)].map(m => m[1]).concat('PXI', 'pxVisto', 'pxToque', 'pxNomeLetras', 'pxNome', 'pxIco', 'pxMenu', 'pxAbertura', 'pxAberturaHTML', 'pxBarra', 'pxProcurar', 'require', 'module').map(k => [k, 'writable']));
const regras = { 'no-undef': 'error', 'no-dupe-keys': 'error', 'no-redeclare': 'error', 'no-unreachable': 'error', 'no-self-assign': 'error', 'no-dupe-else-if': 'error', 'no-unsafe-finally': 'error', 'no-unused-vars': 'off' };
const eslint = new ESLint({ overrideConfigFile: true, overrideConfig: [{ languageOptions: { ecmaVersion: 2023, sourceType: 'script', globals: { ...globals.browser, ...EXTRA, ...COMUM } }, rules: regras }] });
const sw = new ESLint({ overrideConfigFile: true, overrideConfig: [{ languageOptions: { ecmaVersion: 2023, sourceType: 'script', globals: { ...globals.serviceworker, pxApp: 'readonly' } }, rules: regras }] });
const [r] = await eslint.lintText(partes.join('\n'), { filePath: 'app.js' });
// comum/ corre em módulos próprios (IIFE): verifica-se à parte
const rc = await Promise.all(['icones.js', 'pronex.js', 'leitor.js', 'guia.js', 'abertura.js', 'menu.js', 'procurar.js', 'sugestoes.js'].map(f => eslint.lintText(readFileSync(path.join(APP, '../comum', f), 'utf8'), { filePath: f })));
const [r2] = await sw.lintText(readFileSync(path.join(APP, 'sw.js'), 'utf8'), { filePath: 'sw.js' });
const onde = n => { let f = '', b = 1; for (const [l, nome] of inicio) if (l <= n) { f = nome; b = l; } return f + ':' + (n - b + 1); };
const msgs = r.messages.map(m => onde(m.line) + '  ' + m.message + ' (' + m.ruleId + ')').concat(rc.flatMap(([x]) => x.messages.filter(m => m.ruleId !== 'no-redeclare' || !/built-in|global variable/.test(m.message)).map(m => 'comum/' + path.basename(x.filePath) + ':' + m.line + '  ' + m.message))).concat(r2.messages.map(m => 'sw.js:' + m.line + '  ' + m.message + ' (' + m.ruleId + ')'));
console.log(msgs.length ? 'Problemas no código:\n  ' + msgs.join('\n  ') : 'Código da Pronex_Study sem problemas (' + ordem.length + ' ficheiros + sw.js).');
process.exit(msgs.length ? 1 : 0);
