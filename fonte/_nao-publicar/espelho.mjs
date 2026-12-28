/* PRONEX · o endereço da app
   A app de estudo edita-se em pronex_study/ e abre-se em /pronex/ (8.4). Este ficheiro copia a primeira pasta para a segunda.
   Desde a 9.6, o código e os estilos (js/ e css/) vão compactados: sem comentários nem espaços a mais (menos 50 KB para abrir). O que fazem é o mesmo e os nomes
   não mudam; o que se lê e edita é sempre pronex_study/. Precisa do esbuild, que o npx traz sozinho (versão fixa, para dar sempre o mesmo resultado).
   Ficam de fora os textos de trabalho (as fontes das aulas e os .md) e as imagens de divulgação, que a app não pede.
   Como usar:  node fonte/_nao-publicar/espelho.mjs          copia
               node fonte/_nao-publicar/espelho.mjs --ver    só confirma que estão iguais (corre nos testes) */
import { readdirSync, readFileSync, writeFileSync, mkdirSync, mkdtempSync, rmSync, existsSync } from 'node:fs'; import os from 'node:os'; import { execFileSync } from 'node:child_process'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..'), DE = path.join(RAIZ, 'pronex_study'), PARA = path.join(RAIZ, 'pronex'), VER = process.argv.includes('--ver');
const fora = f => f.endsWith('.md') || f.startsWith('screens/') || (f.startsWith('_aulas/') && f !== '_aulas/videos.json');
const lista = p => (existsSync(p) ? readdirSync(p, { recursive: true, withFileTypes: true }).filter(e => e.isFile()).map(e => path.relative(p, path.join(e.parentPath || e.path, e.name)).split(path.sep).join('/')) : []);
const certos = lista(DE).filter(f => !fora(f)), diferentes = [];
const codigo = certos.filter(f => /^(js|css)\/.*\.(js|css)$/.test(f)), CURTO = mkdtempSync(path.join(os.tmpdir(), 'pronex-'));
execFileSync('npx', ['--yes', 'esbuild@0.25.10', ...codigo, '--minify-whitespace', '--minify-syntax', '--charset=utf8', '--target=es2020', '--legal-comments=none', '--log-level=error', '--outbase=.', '--outdir=' + CURTO], { cwd: DE, stdio: ['ignore', 'ignore', 'inherit'] });
for (const f of certos) { const a = readFileSync(path.join(codigo.includes(f) ? CURTO : DE, f)), d = path.join(PARA, f); if (existsSync(d) && readFileSync(d).equals(a)) continue; diferentes.push(f); if (!VER) { mkdirSync(path.dirname(d), { recursive: true }); writeFileSync(d, a); } }
for (const f of lista(PARA)) if (!certos.includes(f)) { diferentes.push(f + ' (a mais)'); if (!VER) rmSync(path.join(PARA, f)); }
rmSync(CURTO, { recursive: true, force: true });
if (VER && diferentes.length) { console.error('pronex/ não corresponde a pronex_study/: ' + diferentes.slice(0, 12).join(', ') + '\nCorre: node fonte/_nao-publicar/espelho.mjs'); process.exit(1); }
console.log(VER ? 'pronex/ corresponde a pronex_study/ (' + certos.length + ' ficheiros).' : diferentes.length + ' ficheiros atualizados em pronex/ (' + certos.length + ' no total).');
