/* Pronex_Study · service worker
   Guarda a app no telemóvel para funcionar sem internet.
   Para publicar uma atualização: muda NUMERO. A app mostra "Nova versão disponível"
   e só passa para a nova versão quando o utilizador carregar em "Atualizar". */
const NUMERO = '8.4.0';
// 8.4: este ficheiro está em /pronex/ (o endereço da app) e em /pronex_study/ (o antigo, para quem a instalou lá). Cada um tem a sua cache:
// com o mesmo nome, a atualização de um apagava os ficheiros do outro.
const ANTIGO = /\/pronex_study\/$/.test(new URL(self.registration.scope).pathname);
const NOME = ANTIGO ? 'pronex-study-' : 'pronex-app-', MATERIAS = ANTIGO ? 'pronex-disc-' : 'pronex-materias-';
const VERSION = NOME + NUMERO;
const FILES = [
  './',
  './index.html',
  '../site.webmanifest',
  './css/marca.css',
  './js/marca.js',
  '../comum/icones.js',
  '../comum/pronex.js',
  '../comum/pronex.css',
  '../comum/abertura.js',
  '../comum/sugestoes.js',
  '../comum/cristal3d.js',
  '../comum/nex3d.js',
  '../comum/nex-fio.js',
  '../comum/logo.webp',
  '../comum/abertura/fundo-v.webp',
  '../comum/nex/guardiao/normal.webp',
  '../comum/nex/guardiao/ola.webp',
  '../comum/nex/guardiao/festejar.webp',
  '../comum/nex/guardiao/pensar.webp',
  '../comum/nex/guardiao/incentivar.webp',
  './js/guarda.js',
  './icons/pronex-80.webp',
  '../comum/marca-800.woff2',
  './config.js',
  './ia-worker.js',
  './css/base.css',
  './css/nova.css',
  './css/disciplinas.css',
  './css/aulas.css',
  './css/app.css',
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
  './js/disciplinas.js',
  './js/aulas.js',
  './js/ajuda.js',
  './js/nex.js',
  './js/cristal.js',
  './js/nova.js',
  './js/painel.js',
  './js/desafios.js',
  './js/sugestoes.js',
  './js/foco.js',
  './py-worker.js',
  './js/lib/qrcode.min.js',
  './icons/v3/icon-192.png',
  './icons/v3/icon-512.png',
  './icons/v3/maskable-512.png',
  './icons/v3/apple-touch-icon.png','./icons/qr.png',
  './fontes/inter-latin.woff2',
  './fontes/jetbrains-mono-latin.woff2',
  './fontes/bricolage-latin-700.woff2',
  './fontes/bricolage-latin-800.woff2',
  './fontes/bricolage-latin-ext-800.woff2',
  './legal/termos.html',
  './legal/privacidade.html',
  './legal/regras.html',
  './legal/licencas.html'
];

// Instala a nova versão em segundo plano, mas não a ativa sozinha.
// Exceção: quem ainda tem a 1.0 ou 1.1 (cujo botão Atualizar falhava) passa logo para a versão nova.
self.addEventListener('install', (e) => {
  e.waitUntil(
    // 1.33: cada ficheiro é confirmado com o servidor, para nunca juntar ficheiros de versões diferentes.
    // 1.38: «no-cache» em vez de «reload»: o servidor responde «não mudou» (304) aos ficheiros iguais e só os que
    // mudaram são descarregados outra vez. Antes, cada atualização voltava a descarregar a app inteira.
    caches.open(VERSION).then((c) => Promise.all(FILES.map((f) => fetch(new Request(f, { cache: 'no-cache' })).then((r) => { if (!r.ok) throw new Error(f + ': ' + r.status); return c.put(f, r); }))))
      .then(() => caches.keys())
      .then((keys) => { if (keys.some((k) => /^pronex-study-1\.[01]\./.test(k))) return self.skipWaiting(); })
  );
});

// Quando o utilizador carrega em "Atualizar", a app envia esta mensagem.
self.addEventListener('message', (e) => {
  if (e.data === 'skipWaiting') self.skipWaiting();
});

// Ao ativar, apaga as versões antigas guardadas.
// Conteúdo das disciplinas e ferramentas: descarregado em segundo plano quando a versão nova fica ativa,
// para funcionar sem internet mesmo nas disciplinas que ainda não abriste (e já com o conteúdo novo).
const DISC = ['filosofia', 'portugues', 'ingles', 'desenho', 'teologia', 'modelacao3d', 'python', 'psicologia', 'hca'];
// 1.27: o conteúdo fica numa cache com a versão, para o código novo nunca correr com conteúdo antigo.
const DC = MATERIAS + VERSION;
// 6.0: as capas pequenas e altas das matérias também ficam guardadas, para a app ter imagem sem internet
function prefetchCapas() { if (self.navigator.connection && self.navigator.connection.saveData) return Promise.resolve(); return caches.open('pronex-pecas-2').then((c) => Promise.all(['mat', ...DISC].flatMap((d) => ['p', 'v'].map((t) => { const u = new URL('../comum/capas/' + d + '-' + t + '.webp', self.registration.scope).href; return c.match(u).then((h) => h || fetch(u, { cache: 'no-cache' }).then((r) => { if (r.ok) return c.put(u, r); })).catch(() => { }); })))); }
// 8.3: com a poupança de dados ligada não se descarrega nada em segundo plano; cada matéria guarda-se quando é aberta e a cópia da versão anterior fica para usar sem rede
const POUPA = () => !!(self.navigator.connection && self.navigator.connection.saveData);
function prefetchDisc() { if (POUPA()) return caches.keys().then((k) => Promise.all(k.filter((x) => x.startsWith(MATERIAS) && x !== DC).slice(0, -1).map((x) => caches.delete(x)))).then(() => { throw new Error('poupança de dados'); }); return caches.open(DC).then((c) => Promise.all(['disc/aulas_mat.json', 'disc/aulas_indice.json', 'disc/desafios_mat.json', '_aulas/videos.json', ...DISC.flatMap((d) => ['disc/' + d + '.json', 'disc/ferr_' + d + '.json', 'disc/aulas_' + d + '.json', 'disc/desafios_' + d + '.json'])].map((f) => { const u = new URL(f, self.registration.scope).href; return fetch(u, { cache: 'no-cache' }).then((r) => { if (r.ok) return c.put(u, r); }).catch(() => { }); }))); }
self.addEventListener('activate', (e) => {
  prefetchCapas().catch(() => { });
  caches.delete('pronex-pecas-1').catch(() => { });   // 8.2: capas e peças refeitas; só sai a cópia das imagens antigas, que se volta a guardar à medida que aparecem
  prefetchDisc().then(() => caches.keys()).then((keys) => Promise.all(keys.filter((k) => k.startsWith(MATERIAS) && k !== DC).map((k) => caches.delete(k)))).catch(() => { });
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith(NOME) && k !== VERSION).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

// Serve primeiro o que está guardado; se não estiver, vai à internet.
self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  // O Firebase (www.gstatic.com/firebasejs) fica guardado para a app abrir mesmo com rede fraca ou sem rede.
  if (url.origin === 'https://www.gstatic.com' && url.pathname.startsWith('/firebasejs/')) {
    e.respondWith(caches.open('pronex-sdk').then((c) => c.match(req).then((hit) => hit || fetch(req).then((r) => { if (r.ok) c.put(req, r.clone()); return r; }))));
    return;
  }
  // Python (Pyodide em cdn.jsdelivr.net/pyodide) fica guardado depois da primeira vez.
  if (url.origin === 'https://cdn.jsdelivr.net' && url.pathname.startsWith('/pyodide/')) {
    e.respondWith(caches.open('pronex-py').then((c) => c.match(req).then((hit) => hit || fetch(req).then((r) => { if (r.ok) c.put(req, r.clone()); return r; }))));
    return;
  }
  // 1.26: o motor do Nex (WebLLM em cdn.jsdelivr.net/npm/…/+esm) também fica guardado, para o Nex funcionar sem internet.
  if (url.origin === 'https://cdn.jsdelivr.net' && url.pathname.startsWith('/npm/') && (url.pathname.startsWith('/npm/@mlc-ai/') || url.pathname.endsWith('/+esm'))) {
    e.respondWith(caches.open('pronex-ia').then((c) => c.match(req).then((hit) => hit || fetch(req).then((r) => { if (r.ok) c.put(req, r.clone()); return r; }))));
    return;
  }
  if (url.origin !== location.origin) return;
  // 5.0: as peças 3D (comum/pecas/) ficam numa cache comum ao Study, ao Freelancer e ao site; guardam-se à medida que aparecem.
  // 6.0: também as capas, as poses e o modelo do Nex. Os vídeos passam sempre direto para a internet (são grandes e pedidos aos bocados).
  if (url.pathname.includes('/comum/videos/')) return;
  if (/\/comum\/(pecas|capas|nex|modelos)\//.test(url.pathname)) {
    e.respondWith(caches.open('pronex-pecas-2').then((c) => c.match(req).then((hit) => hit || fetch(req, { cache: 'no-cache' }).then((r) => { if (r.ok) c.put(req, r.clone()); return r; }))));
    return;
  }
  // Conteúdo das disciplinas (disc/*.json): usa o desta versão; sem rede, o de qualquer versão guardada.
  if (url.pathname.includes('/disc/') && url.pathname.endsWith('.json')) {
    e.respondWith(caches.open(DC).then((c) => c.match(req).then((hit) => hit || fetch(req).then((r) => { if (r.ok) c.put(req, r.clone()); return r; })
      .catch(() => caches.match(req).then((old) => old || Response.error())))));
    return;
  }
  e.respondWith(
    caches.match(req, { ignoreSearch: true }).then((hit) => {
      if (hit) return hit;
      return fetch(req).catch(() => (req.mode === 'navigate' ? caches.match('./index.html') : Response.error()));
    })
  );
});

// Aviso enviado pelo servidor (Firebase Cloud Messaging) com a app fechada.
// A mensagem traz só dados (titulo, texto, id); a etiqueta (tag) igual à do aviso
// mostrado pela app aberta evita avisos repetidos.
self.addEventListener('push', (e) => {
  let p = {};
  try { p = e.data ? e.data.json() : {}; } catch (x) { p = {}; }
  const d = p.data || p;
  const title = String(d.titulo || (p.notification && p.notification.title) || 'Pronex_Study').slice(0, 80);
  const body = String(d.texto || (p.notification && p.notification.body) || '').slice(0, 300);
  const ideia = /^lembrete-([a-z0-9-]+)$/.exec(d.id || ''); // um lembrete abre o que sugere
  e.waitUntil(self.registration.showNotification(title, {
    body, icon: 'icons/v3/icon-192.png', badge: 'icons/v3/icon-192.png', tag: ideia ? 'lembrete' : d.id || undefined, lang: 'pt-PT', data: { url: ideia ? './#ideia/' + ideia[1] : './', ideia: ideia ? ideia[1] : '' }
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
