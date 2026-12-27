/* PRONEX · comum/_fabrico/kz/junta.mjs — junta o personagem num só ficheiro e compacta-o para comum/kz.js (o que as páginas abrem).
   Edita-se aqui, nunca em comum/kz.js: 1. base.js (geometria, tinta e cores) · 2. cabeca.js · 3. corpo.js (tronco, mãos, pernas, pés e a ordem das camadas) ·
   4. letras.js (as do nome, com que ele brinca) e gestos.js (G: um gesto novo é uma linha com tempos e poses) · 5. motor.js (enquadramentos, molas, movimento ao vivo e pxKz).
   Uso, na raiz: node comum/_fabrico/kz/junta.mjs   (precisa do esbuild: npx o traz sozinho); depois node comum/_fabrico/kz.mjs para as imagens paradas. */
import { readFileSync, writeFileSync } from 'node:fs'; import { execFileSync } from 'node:child_process'; import path from 'node:path';
const A = path.dirname(new URL(import.meta.url).pathname), tudo = "(function () {\n'use strict';\n" + ['base', 'cabeca', 'corpo', 'letras', 'gestos', 'motor'].map(n => readFileSync(`${A}/${n}.js`, 'utf8')).join('\n') + '\n})();';
const curto = execFileSync('npx', ['--yes', 'esbuild@0.25.10', '--minify', '--target=es2020', '--charset=utf8'], { input: tudo, encoding: 'utf8', maxBuffer: 1e7 });
const topo = `/* PRONEX · o Kaizer em 2D (9.2). Um personagem desenhado e animado por código, só para a PRONEX; os desenhos dele serviram só de referência.
   Compactado: edita-se em comum/_fabrico/kz/ e junta-se com junta.mjs.
   Uso: <span class="kz" data-kz="parado" data-vivo data-entrada="entrar,acenar" data-quadro="corpo"><img …></span>; pxKzVivo(el).fazer('certo') faz o gesto uma vez; .casa('ler') muda o de sempre.
   Sem este ficheiro, ou com «menos movimento» ligado, fica a imagem parada. */\n`;
writeFileSync(path.resolve(A, '../../kz.js'), topo + curto); console.log((topo.length + curto.length) + ' letras em comum/kz.js');
