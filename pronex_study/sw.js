/* PRONEX · Estudar · service worker
   Guarda a app no aparelho para funcionar sem internet. O modo de guardar está em comum/sw-apps.js, igual para as duas apps.
   Para publicar uma atualização corre-se `node fonte/_nao-publicar/versao.mjs X.Y.Z`, que muda o número em todos os sítios. */
const NUMERO = '9.16.0';
importScripts('../comum/sw-apps.js?v=' + NUMERO);
// 8.4: este ficheiro está em /pronex/ (o endereço da app) e em /pronex_study/ (o antigo, para quem a instalou lá). Cada um tem a sua cópia.
const ANTIGO = /\/pronex_study\/$/.test(new URL(self.registration.scope).pathname);
const NOME = ANTIGO ? 'pronex-study-' : 'pronex-app-', MATERIAS = ANTIGO ? 'pronex-disc-' : 'pronex-materias-', DC = MATERIAS + NUMERO;
// indispensável para abrir
const FILES = [
  './css/primeiro.css',
  './css/base.css',
  './css/app.css',
  '../comum/estilo.css',
  './css/marca.css',
  '../comum/pronex.css',
  './css/aulas.css',
  './config.js',
  './css/nova.css',
  './css/disciplinas.css',
  './js/guarda.js',
  '../comum/icones.js',
  '../comum/depois.js',
  '../comum/movimento.js',
  '../comum/menu.js',
  '../comum/procurar.js',
  '../comum/pronex.js',
  '../comum/leitor.js',
  '../comum/guia.js',
  '../comum/fila.js',
  '../comum/kz.js',
  '../comum/abertura.js',
  '../comum/sugestoes.js',
  './js/marca.js',
  './js/00-matematica-tipos.js',
  './js/01-matematica-geradores.js',
  './js/02-matematica-formulas.js',
  './js/03-nucleo.js',
  './js/04-ecras.js',
  './js/05-contas-mural-painel.js',
  './js/06-entrada-definicoes.js',
  './js/07-cartoes-ferramentas.js',
  './js/08-comunidade.js',
  './js/09-erro-fichas-tema.js',
  './js/10-pontos-ligas.js',
  './js/11-arranque.js',
  './js/figura.js',
  './js/disciplinas.js',
  './js/aulas.js',
  './js/ajuda.js',
  './js/exercicio.js',
  './js/instrumentos.js',
  './js/nex-app.js',
  './js/nex.js',
  './js/nova.js',
  './js/painel.js',
  './js/desafios.js',
  './js/jogos.js',
  './js/sugestoes.js',
  './js/sobre.js',
  './js/foco.js'
];
// guarda-se depois de a app abrir
const RESTO = [
  './js/instr/argumento.js',
  './js/instr/verbos.js',
  './js/instr/portugues.js',
  './js/nex-mais.js',
  './js/instr/ingles.js',
  './js/instr/falar.js',
  './js/instr/desenho.js',
  './js/instr/biblia.js',
  './js/instr/modelo3d.js',
  './js/instr/consola.js',
  './js/instr/psicologia.js',
  './js/instr/artes.js',
  './js/instr/prova.js',
  './css/prova.css',
  './js/esquema.js',
  './css/esquema.css',
  '../site.webmanifest',
  '../comum/marca/icone-192.png',
  '../comum/marca/icone-180.png',
  '../comum/logo-p.webp',
  './ia-worker.js',
  './py-worker.js',
  './js/lib/qrcode.min.js',
  './icons/qr.png',
  '../comum/marca/icone-512.png',
  '../comum/marca-800.woff2',
  './fontes/inter-latin.woff2',
  './fontes/jetbrains-mono-latin.woff2',
  './fontes/bricolage-latin-700.woff2',
  './fontes/bricolage-latin-800.woff2',
  './fontes/bricolage-latin-ext-800.woff2',
  './legal/termos.html',
  './legal/privacidade.html',
  './legal/legal.css',
  './legal/legal.js',
  './legal/regras.html',
  './legal/licencas.html',
  '../comum/sons/abrir.mp3',
  '../comum/sons/aviso.mp3',
  '../comum/sons/capa.mp3',
  '../comum/sons/certo.mp3',
  '../comum/sons/errado.mp3',
  '../comum/sons/escolher.mp3',
  '../comum/sons/fechar.mp3',
  '../comum/sons/menu.mp3',
  '../comum/sons/moeda.mp3',
  '../comum/sons/nex.mp3',
  '../comum/sons/subir.mp3',
  '../comum/sons/toque.mp3',
  '../comum/sons/vitoria.mp3'
];
const FIGURAS = [];
// O conteúdo das matérias fica numa cópia com o número da versão, para o código novo nunca correr com conteúdo antigo.
const DISC = ['filosofia', 'portugues', 'ingles', 'desenho', 'teologia', 'modelacao3d', 'python', 'psicologia', 'hca'];
const CONTEUDO = ['disc/aulas_mat.json', 'disc/aulas_indice.json', 'disc/aulas_palavras.json', 'disc/desafios_mat.json', '_aulas/videos.json', 'disc/prova_hca.json', ...DISC.flatMap((d) => ['disc/' + d + '.json', 'disc/ferr_' + d + '.json', 'disc/aulas_' + d + '.json', 'disc/desafios_' + d + '.json'])];
async function guardarMaterias() {
  const c = await caches.open(DC);
  for (const f of CONTEUDO) if (!await c.match(f)) { const r = await fetch(f, { cache: 'no-cache' }).catch(() => null); if (r && r.ok) await c.put(f, r); }
  // só agora, com tudo guardado, sai a cópia da versão anterior. Quem já usava o dicionário sem internet continua a tê-lo
  for (const k of await caches.keys()) if (k.startsWith(MATERIAS) && k !== DC) {
    for (const q of await (await caches.open(k)).keys()) if (q.url.includes('/disc/dic/') && !await c.match(q)) { const r = await fetch(q.url, { cache: 'no-cache' }).catch(() => null); if (r && r.ok) await c.put(q, r); }
    await caches.delete(k);
  }
}
pxApp({
  nome: NOME, versao: NUMERO, imagens: '96', codigo: FILES, resto: RESTO, figuras: FIGURAS, limpa: ANTIGO ? /^pronex-study-/ : /^pronex-app-/, depois: guardarMaterias,
  fora: [
    [(u) => u.origin === 'https://www.gstatic.com' && u.pathname.startsWith('/firebasejs/'), 'pronex-sdk'],   // o Firebase, para abrir com rede fraca
    [(u) => u.origin === 'https://cdn.jsdelivr.net' && u.pathname.startsWith('/pyodide/'), 'pronex-py'],
    [(u) => u.origin === 'https://cdn.jsdelivr.net' && u.pathname.startsWith('/npm/') && (u.pathname.startsWith('/npm/@mlc-ai/') || u.pathname.endsWith('/+esm')), 'pronex-ia']   // o motor do Nex
  ],
  trata: (e, u) => {
    if (!(u.pathname.includes('/disc/') || u.pathname.includes('/_aulas/')) || !u.pathname.endsWith('.json')) return false;
    // conteúdo desta versão; sem rede, o de qualquer versão guardada
    e.respondWith(caches.open(DC).then((c) => c.match(e.request).then((h) => h || fetch(e.request).then((r) => { if (r.ok) c.put(e.request, r.clone()); return r; }).catch(() => caches.match(e.request).then((x) => x || Response.error())))));
    return true;
  }
});

// Aviso enviado pelo servidor (Firebase Cloud Messaging) com a app fechada.
// A mensagem traz só dados (titulo, texto, id); a etiqueta (tag) igual à do aviso
// mostrado pela app aberta evita avisos repetidos.
self.addEventListener('push', (e) => {
  let p = {};
  try { p = e.data ? e.data.json() : {}; } catch (x) { p = {}; }
  const d = p.data || p;
  const title = String(d.titulo || (p.notification && p.notification.title) || 'PRONEX').slice(0, 80);
  const body = String(d.texto || (p.notification && p.notification.body) || '').slice(0, 300);
  const ideia = /^lembrete-([a-z0-9-]+)$/.exec(d.id || ''); // um lembrete abre o que sugere
  e.waitUntil(self.registration.showNotification(title, {
    body, icon: '../comum/marca/icone-192.png', badge: '../comum/marca/icone-192.png', tag: ideia ? 'lembrete' : d.id || undefined, lang: 'pt-PT', data: { url: ideia ? './#ideia/' + ideia[1] : './', ideia: ideia ? ideia[1] : '' }
  }));
});

// Tocar num aviso abre (ou traz para a frente) a app.
self.addEventListener('notificationclick', (e) => {
  const d = e.notification.data || {};
  e.notification.close();
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((list) => {
    for (const c of list) { if ('focus' in c) { if (d.ideia) c.postMessage({ tipo: 'ideia', id: d.ideia }); return c.focus(); } }
    return self.clients.openWindow(d.url || './');
  }));
});
