/* PRONEX · Estudar · service worker
   Guarda a app no telemóvel para funcionar sem internet.
   Para publicar uma atualização: muda NUMERO. A app mostra "Nova versão disponível"
   e só passa para a nova versão quando o utilizador carregar em "Atualizar". */
const NUMERO = '9.0.1';
// 8.4: este ficheiro está em /pronex/ (o endereço da app) e em /pronex_study/ (o antigo, para quem a instalou lá). Cada um tem a sua cache:
// com o mesmo nome, a atualização de um apagava os ficheiros do outro.
const ANTIGO = /\/pronex_study\/$/.test(new URL(self.registration.scope).pathname);
const NOME = ANTIGO ? 'pronex-study-' : 'pronex-app-', MATERIAS = ANTIGO ? 'pronex-disc-' : 'pronex-materias-';
const VERSION = NOME + NUMERO;
const FILES = [
  './',
  './index.html',
  '../site.webmanifest',
  '../comum/marca/icone-192.png',
  '../comum/marca/icone-180.png',
  './css/base.css',
  './css/app.css',
  '../comum/estilo.css',
  './css/marca.css',
  '../comum/pronex.css',
  './css/aulas.css',
  './config.js',
  './css/nova.css',
  './css/disciplinas.css',
  '../comum/logo-p.webp',
  './js/guarda.js',
  '../comum/icones.js',
  '../comum/menu.js',
  '../comum/procurar.js',
  '../comum/pronex.js',
  '../comum/abertura.js',
  '../comum/sugestoes.js',
  './js/marca.js',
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
  './js/nex-app.js',
  './js/nex.js',
  './js/nova.js',
  './js/painel.js',
  './js/desafios.js',
  './js/sugestoes.js',
  './js/sobre.js',
  './js/foco.js',
  './ia-worker.js',
  './py-worker.js',
  './js/lib/qrcode.min.js',
  './icons/qr.png',
  '../comum/marca/icone-512.png',
  '../comum/nex2d/nex.svg',
  '../comum/marca-800.woff2',
  './fontes/inter-latin.woff2',
  './fontes/jetbrains-mono-latin.woff2',
  './fontes/bricolage-latin-700.woff2',
  './fontes/bricolage-latin-800.woff2',
  './fontes/bricolage-latin-ext-800.woff2',
  './legal/termos.html',
  './legal/privacidade.html',
  './legal/regras.html',
  './legal/licencas.html',
  '../comum/materias/mat.svg',
  '../comum/materias/filosofia.svg',
  '../comum/materias/portugues.svg',
  '../comum/materias/ingles.svg',
  '../comum/materias/desenho.svg',
  '../comum/materias/teologia.svg',
  '../comum/materias/modelacao3d.svg',
  '../comum/materias/python.svg',
  '../comum/materias/psicologia.svg',
  '../comum/materias/hca.svg',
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
const PECAS = ['aula', 'aula-g', 'alvo', 'alvo-g', 'comunidade', 'comunidade-g', 'trabalhos', 'trabalhos-g', 'perfil', 'perfil-g', 'ofensiva', 'xp', 'trofeu', 'trofeu-g', 'podio', 'podio-g', 'calendario', 'cartoes', 'cartoes-g', 'feito', 'cuidado', 'ideia', 'ideia-g', 'liga_bronze', 'liga_bronze-g'];
// 9.0: as peças que aparecem em mais ecrãs também ficam guardadas, para a app ter imagem sem internet
function prefetchCapas() { if (self.navigator.connection && self.navigator.connection.saveData) return Promise.resolve(); return caches.open('pronex-pecas-3').then((c) => Promise.all(PECAS.map((p) => { const u = new URL('../comum/objetos/' + p + '.webp', self.registration.scope).href; return c.match(u).then((h) => h || fetch(u, { cache: 'no-cache' }).then((r) => { if (r.ok) return c.put(u, r); })).catch(() => { }); }))); }
// 8.3: com a poupança de dados ligada não se descarrega nada em segundo plano; cada matéria guarda-se quando é aberta e a cópia da versão anterior fica para usar sem rede
const POUPA = () => !!(self.navigator.connection && self.navigator.connection.saveData);
function prefetchDisc() { if (POUPA()) return caches.keys().then((k) => Promise.all(k.filter((x) => x.startsWith(MATERIAS) && x !== DC).slice(0, -1).map((x) => caches.delete(x)))).then(() => { throw new Error('poupança de dados'); }); return caches.open(DC).then((c) => Promise.all(['disc/aulas_mat.json', 'disc/aulas_indice.json', 'disc/desafios_mat.json', '_aulas/videos.json', ...DISC.flatMap((d) => ['disc/' + d + '.json', 'disc/ferr_' + d + '.json', 'disc/aulas_' + d + '.json', 'disc/desafios_' + d + '.json'])].map((f) => { const u = new URL(f, self.registration.scope).href; return fetch(u, { cache: 'no-cache' }).then((r) => { if (r.ok) return c.put(u, r); }).catch(() => { }); }))); }
self.addEventListener('activate', (e) => {
  prefetchCapas().catch(() => { });
  ['pronex-pecas-1', 'pronex-pecas-2'].forEach((x) => caches.delete(x).catch(() => { }));   // 9.0: peças novas; só sai a cópia das imagens antigas, que se volta a guardar à medida que aparecem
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
  // 5.0: as peças (comum/objetos/) ficam numa cache comum ao Study, ao Freelancer e ao site; guardam-se à medida que aparecem.
  // 6.0: também as capas, as poses e o modelo do Nex. Os vídeos passam sempre direto para a internet (são grandes e pedidos aos bocados).
  if (url.pathname.includes('/comum/videos/')) return;
  if (/\/comum\/(objetos|avatares|pecas|capas|nex)\//.test(url.pathname)) {
    e.respondWith(caches.open('pronex-pecas-3').then((c) => c.match(req).then((hit) => hit || fetch(req, { cache: 'no-cache' }).then((r) => { if (r.ok) c.put(req, r.clone()); return r; }))));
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
