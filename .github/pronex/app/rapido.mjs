/* PRONEX · ensaio rápido (9.6): o que se corre para uma correção pequena, em cerca de cinco minutos.
   Conteúdo, segurança, peso do arranque, código das duas apps, primeiro ecrã, endereço e, sobretudo, a prova de que nenhum registo se perde.
   Não substitui os testes completos: uma versão com coisas novas passa por todos (.github/workflows/pronex-testes.yml).
   Uso, em .github/pronex/app:  npm ci && node rapido.mjs     (PW_EXE aponta para o Chrome) */
import { spawn } from 'node:child_process'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const AQUI = path.dirname(fileURLToPath(import.meta.url)), T0 = Date.now();
const corre = f => new Promise(ok => { const t = Date.now(), [g, ...mais] = f.split(' '), p = spawn(process.execPath, [path.resolve(AQUI, g), ...mais], { cwd: AQUI, env: process.env }); let s = ''; p.stdout.on('data', d => { s += d; }); p.stderr.on('data', d => { s += d; }); p.on('close', c => ok({ f, c, s, t: Math.round((Date.now() - t) / 1000) })); });
// primeiro o que é só ler ficheiros, tudo ao mesmo tempo; depois os que abrem o navegador, dois a dois
const LER = ['../validar-conteudo.mjs', '../verificar-seguranca.mjs', 'filtro.mjs', '../orcamento.mjs', 'study-lint.mjs', 'link-lint.mjs', '../../../fonte/_nao-publicar/primeiro-css.mjs --ver'], VER = ['preservacao.mjs', 'primeiro.mjs', 'morada.mjs', 'nex.mjs', 'depois.mjs'], R = await Promise.all(LER.map(corre));
for (let i = 0; i < VER.length; i += 2) R.push(...await Promise.all(VER.slice(i, i + 2).map(corre)));
for (const r of R) { console.log((r.c ? 'FALHA ' : 'ok    ') + path.basename(r.f) + ' (' + r.t + ' s)'); if (r.c) console.log(r.s.trim().split('\n').slice(-12).map(l => '      ' + l).join('\n')); }
const mal = R.filter(r => r.c).length; console.log((mal ? mal + ' falhas' : 'Tudo certo') + ' em ' + Math.round((Date.now() - T0) / 1000) + ' s.'); process.exit(mal ? 1 : 0);
