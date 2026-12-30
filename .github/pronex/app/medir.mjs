/* PRONEX · mede quanto demora a abrir (9.11)
   Serve o site como o GitHub Pages (HTTP/2 e gzip) e abre-o num telemóvel fraco simulado: rede 4G lenta (1,6 Mb/s, 150 ms) e processador a um quarto.
   Diz, para cada app: quando aparece o ecrã, quando responde, quantos pedidos fez e quantos KB vieram. É a mediana de várias aberturas. A abertura (o logótipo) vê-se, como na vida real.
   Uso: node medir.mjs [vezes]        PASTA=/outra/copia node medir.mjs     mede outra cópia do repositório, para comparar versões */
import { createRequire } from 'node:module'; import { createSecureServer } from 'node:http2'; import { execFileSync } from 'node:child_process'; import { readFileSync, existsSync, statSync, mkdtempSync } from 'node:fs'; import { gzipSync } from 'node:zlib'; import path from 'node:path'; import os from 'node:os';
const { chromium } = createRequire(import.meta.url)('playwright-core'), RAIZ = process.env.PASTA || new URL('../../../', import.meta.url).pathname, VEZES = +process.argv[2] || 5;
const T = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.png': 'image/png', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.mp3': 'audio/mpeg' }, TEXTO = /\.(html|js|css|json|svg|webmanifest)$/;
const D = mkdtempSync(path.join(os.tmpdir(), 'px-')); execFileSync('openssl', ['req', '-x509', '-newkey', 'rsa:2048', '-nodes', '-keyout', D + '/k', '-out', D + '/c', '-days', '2', '-subj', '/CN=localhost'], { stdio: 'ignore' });
const feito = new Map(); let pedidos = 0, bytes = 0;
const s = createSecureServer({ key: readFileSync(D + '/k'), cert: readFileSync(D + '/c'), allowHTTP1: true }, (q, r) => {
  let p = decodeURIComponent(new URL(q.url, 'https://x').pathname); if (p.endsWith('/')) p += 'index.html'; pedidos++;
  const f = path.join(RAIZ, p); if (p.endsWith('/config.js')) { r.writeHead(200, { 'content-type': T['.js'] }); return r.end(''); } if (!f.startsWith(RAIZ) || !existsSync(f) || statSync(f).isDirectory()) { r.writeHead(404); return r.end(); }
  if (!feito.has(f)) feito.set(f, TEXTO.test(f) ? gzipSync(readFileSync(f), { level: 6 }) : readFileSync(f)); const c = feito.get(f); bytes += c.length;
  r.writeHead(200, { 'content-type': T[path.extname(f)] || 'application/octet-stream', 'cache-control': 'max-age=600', ...(TEXTO.test(f) ? { 'content-encoding': 'gzip' } : {}) }); r.end(c); });
await new Promise(k => s.listen(0, '127.0.0.1', k)); const URL_ = 'https://localhost:' + s.address().port + '/';
const j = JSON.parse(readFileSync(new URL('./dados-antigos/study-1.48.0.json', import.meta.url), 'utf8')), DADOS = { ...(j.localStorage || j), 'x8-inst': '1', 'x30-video': '1', 'x30-foco': 'psicologia', 'x93-guia': '{"v":{"trabalhos":1,"comunidade":1,"estudar":1},"t":{"freelancer":1,"study":1}}', 'pronex-link-modo': 'demo' };
const b = await chromium.launch({ executablePath: process.env.PW_EXE || undefined, channel: process.env.PW_EXE ? undefined : 'chrome', args: ['--no-sandbox', '--ignore-certificate-errors', '--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE localhost'] }), meio = L => L.sort((a, b) => a - b)[L.length >> 1];
for (const [pasta, pronto] of [['pronex/', () => typeof XD !== 'undefined' && document.querySelector('#v-home:not([data-pre]) h1') && typeof FOCO !== 'undefined' && document.readyState !== 'loading'], ['pronex_link/', () => document.querySelector('#vista h1, #entrada:not([data-pre]) h1')]]) {
  const R = [];
  for (let k = 0; k < VEZES; k++) {
    const c = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, ignoreHTTPSErrors: true });   // sem «route»: desligava a cópia do navegador
    await c.addInitScript(d => {  for (const k in d) if (localStorage.getItem(k) === null) localStorage.setItem(k, typeof d[k] === 'string' ? d[k] : JSON.stringify(d[k])); }, DADOS);
    const p = await c.newPage(), l = await c.newCDPSession(p); await l.send('Network.enable'); await l.send('Network.emulateNetworkConditions', { offline: false, latency: 150, downloadThroughput: 1.6e6 / 8, uploadThroughput: 750e3 / 8 }); await l.send('Emulation.setCPUThrottlingRate', { rate: 4 });
    const uma = async () => { pedidos = bytes = 0; const t = Date.now(); await p.goto(URL_ + pasta, { waitUntil: 'commit' }); await p.waitForFunction(pronto, null, { timeout: 60000, polling: 50 }); const m = Date.now() - t, n = pedidos, q = bytes; await p.waitForFunction(() => performance.getEntriesByName('first-contentful-paint').length, null, { timeout: 4000 }).catch(() => { }); const v = await p.evaluate(() => Math.round((performance.getEntriesByName('first-contentful-paint')[0] || {}).startTime || 0)); return { v, m, n, q }; };
    const a = await uma(); if (process.env.LISTA && !k) console.log((await p.evaluate(() => performance.getEntriesByType('resource').map(r => [Math.round(r.startTime), Math.round(r.responseEnd), Math.round(r.encodedBodySize / 1024), r.name.replace(location.origin, '')].join('\t')))).join('\n')); await p.evaluate(() => navigator.serviceWorker && Promise.race([navigator.serviceWorker.ready.then(() => 1), new Promise(r => setTimeout(r, 4000))])); await p.waitForTimeout(6000); const g = await uma(); R.push([a, g]); await c.close();
  }
  for (const [i, nome] of [[0, 'primeira visita'], [1, 'volta a abrir   ']]) { const x = q => meio(R.map(r => r[i][q])); console.log((pasta + ' '.repeat(14)).slice(0, 13), nome, ' vê-se aos', x('v') ? (x('v') / 1000).toFixed(2) : '?', 's · responde aos', (x('m') / 1000).toFixed(2), 's ·', x('n'), 'pedidos ·', Math.round(x('q') / 1024), 'KB'); }
}
await b.close(); s.close(); process.exit(0);
