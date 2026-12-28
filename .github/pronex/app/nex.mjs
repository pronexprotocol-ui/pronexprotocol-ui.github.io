// O Nex responde a perguntas reais (nex-perguntas.txt). Falha se acertar menos de 92 % ou se a resposta falar de uma página que a pessoa não vê.
//   node nex.mjs            corre todas        VER=1  mostra as respostas        SO=texto  só as perguntas com esse texto
import { chromium } from 'playwright-core';
import fs from 'node:fs';
import path from 'node:path';
import { servir } from './servir.mjs';
const AQUI = import.meta.dirname, RAIZ = path.resolve(AQUI, '../../..'), MIN = .92;
const L = fs.readFileSync(path.join(AQUI, 'nex-perguntas.txt'), 'utf8').split('\n').filter(l => l.includes(' => ') && !l.startsWith('#')).map(l => { const i = l.indexOf(' => '); return [l.slice(0, i).trim(), l.slice(i + 4).trim()]; }).filter(x => !process.env.SO || x[0].includes(process.env.SO));
const { url, fechar } = await servir(RAIZ), b = await chromium.launch({ executablePath: process.env.PW_EXE || undefined, channel: process.env.PW_EXE ? undefined : 'chrome' }), c = await b.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: 'block', locale: 'pt-PT' });
await c.route(x => x.hostname !== 'localhost' && x.hostname !== '127.0.0.1', r => r.abort());
const p = await c.newPage(), erros = []; let pedidos = 0; p.on('pageerror', e => erros.push(e.message)); p.on('request', r => { if (/\/disc\/.*\.json/.test(r.url())) pedidos++; });
await p.goto(url + '/pronex/#nex'); await p.waitForFunction(() => typeof TNEX !== 'undefined' && TNEX.responder && typeof FOCO !== 'undefined'); await p.waitForTimeout(1200); const noInicio = pedidos;
let certas = 0, pagina = 0, lento = 0;
for (const [q, re] of L) {
  const r = await p.evaluate(async q => { const t = performance.now(); try { const r = await TNEX.responder({ q, foco: FOCO.id(), est: {} }); return { t: [r.text, r.fonte || '', (r.acoes || []).map(a => a.t).join(' ')].join('\n'), ms: performance.now() - t }; } catch (e) { return { t: 'ERRO ' + e.message, ms: 0 }; } }, q);
  const ok = new RegExp(re, 's').test(r.t); if (ok) certas++; if (/· pág\. \d/.test(r.t)) pagina++; lento = Math.max(lento, r.ms);
  if (!ok || process.env.VER) console.log((ok ? '  ' : 'X ') + q + '\n     ' + r.t.replace(/\s+/g, ' ').slice(0, 230));
}
console.log(certas + ' de ' + L.length + ' (' + Math.round(certas / L.length * 100) + ' %). Ficheiros da matéria descarregados ao abrir o Nex: ' + noInicio + '. A resposta mais demorada: ' + Math.round(lento) + ' ms.');
if (pagina) console.log('X ' + pagina + ' respostas falam de uma página do manual.'); if (erros.length) console.log('X erros: ' + [...new Set(erros)].join(' | '));
await b.close(); fechar(); process.exit(!process.env.SO && (certas / L.length < MIN || pagina || erros.length) ? 1 : 0);
