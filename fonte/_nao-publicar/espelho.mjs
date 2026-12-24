/* PRONEX · o endereço da app
   A app de estudo edita-se em pronex_study/ e abre-se em /pronex/ (8.4). Este ficheiro copia a primeira pasta para a segunda, sem mudar nada:
   as duas têm de ser iguais, porque a app instalada antes no endereço antigo continua a abrir lá.
   Ficam de fora os textos de trabalho (as fontes das aulas e os .md) e as imagens de divulgação, que a app não pede.
   Como usar:  node fonte/_nao-publicar/espelho.mjs          copia
               node fonte/_nao-publicar/espelho.mjs --ver    só confirma que estão iguais (corre nos testes) */
import { readdirSync, readFileSync, writeFileSync, mkdirSync, rmSync, existsSync } from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..'), DE = path.join(RAIZ, 'pronex_study'), PARA = path.join(RAIZ, 'pronex'), VER = process.argv.includes('--ver');
const fora = f => f.endsWith('.md') || f.startsWith('screens/') || (f.startsWith('_aulas/') && f !== '_aulas/videos.json');
const lista = p => (existsSync(p) ? readdirSync(p, { recursive: true, withFileTypes: true }).filter(e => e.isFile()).map(e => path.relative(p, path.join(e.parentPath || e.path, e.name)).split(path.sep).join('/')) : []);
const certos = lista(DE).filter(f => !fora(f)), diferentes = [];
for (const f of certos) { const a = readFileSync(path.join(DE, f)), d = path.join(PARA, f); if (existsSync(d) && readFileSync(d).equals(a)) continue; diferentes.push(f); if (!VER) { mkdirSync(path.dirname(d), { recursive: true }); writeFileSync(d, a); } }
for (const f of lista(PARA)) if (!certos.includes(f)) { diferentes.push(f + ' (a mais)'); if (!VER) rmSync(path.join(PARA, f)); }
if (VER && diferentes.length) { console.error('pronex/ não é igual a pronex_study/: ' + diferentes.slice(0, 12).join(', ') + '\nCorre: node fonte/_nao-publicar/espelho.mjs'); process.exit(1); }
console.log(VER ? 'pronex/ é igual a pronex_study/ (' + certos.length + ' ficheiros).' : diferentes.length + ' ficheiros atualizados em pronex/ (' + certos.length + ' no total).');
