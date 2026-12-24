/* PRONEX · Trabalhos · service worker: guarda a app para abrir sem internet.
   Ao publicar uma versão nova, mudar VERSION (e FILES, se houver ficheiros novos). */
const VERSION = 'pronex-link-9.0.0';
const FILES = [
  './',
  'index.html',
  '../site.webmanifest',
  '../comum/marca/icone-192.png',
  '../comum/marca/icone-180.png',
  'css/app.css',
  '../comum/estilo.css',
  'css/marca.css',
  '../comum/pronex.css',
  '../comum/logo-p.webp',
  'js/guarda.js',
  '../comum/icones.js',
  '../comum/menu.js',
  '../comum/procurar.js',
  '../comum/pronex.js',
  '../comum/comunidade.js',
  '../comum/abertura.js',
  'js/marca.js',
  'config.js',
  'js/01-dados.js',
  'js/02-loja.js',
  'js/02b-rede.js',
  'js/02c-estudo.js',
  'js/03-ui.js',
  'js/03b-sistema.js',
  'js/04-pecas.js',
  'js/05-ecra-inicio.js',
  'js/06-ecra-pedidos.js',
  'js/07-ecra-pessoas.js',
  'js/08-ecra-conversas.js',
  'js/09-ecra-mais.js',
  'js/10-acoes-pedidos.js',
  'js/11-acoes-perfil.js',
  'js/12-nuvem.js',
  'js/14-ecra-rede.js',
  'js/15-ecra-estudo.js',
  'js/13-arranque.js',
  '../comum/nex2d/nex.svg',
  '../comum/marca-800.woff2',
  'fontes/bricolage-latin-700.woff2',
  'fontes/bricolage-latin-800.woff2',
  'fontes/bricolage-latin-ext-800.woff2',
  'fontes/inter-latin.woff2',
  '../comum/marca/icone-512.png',
  '../comum/objetos/trabalhos.webp',
  '../comum/objetos/trabalhos-g.webp',
  '../comum/objetos/comunidade.webp',
  '../comum/objetos/comunidade-g.webp',
  '../comum/objetos/perfil.webp',
  '../comum/objetos/perfil-g.webp',
  '../comum/objetos/ideia.webp',
  '../comum/objetos/ideia-g.webp',
  '../comum/objetos/outra.webp',
  '../comum/objetos/texto.webp',
  '../comum/objetos/video.webp',
  '../comum/objetos/design.webp'
];
self.addEventListener('install', e => e.waitUntil(caches.open(VERSION).then(c => c.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => { ['pronex-pecas-1', 'pronex-pecas-2'].forEach(x => caches.delete(x).catch(() => { }));   // 9.0: peças novas; só sai a cópia das imagens antigas
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('pronex-link-') && k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
// Carregar num aviso do sistema abre (ou traz para a frente) a app no sítio certo.
self.addEventListener('notificationclick', e => {
  e.notification.close();
  const hash = (e.notification.data && e.notification.data.hash) || '';
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(cs => {
    const c = cs.find(x => x.url.includes('/pronex_link/'));
    if (c) { if (hash) c.postMessage({ abrir: hash }); return c.focus(); }
    return self.clients.openWindow('./' + hash);
  }));
});
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  const cam = new URL(e.request.url).pathname; if (cam.includes('/comum/videos/')) return;   // 6.0: os vídeos vão sempre direto à internet
  // as peças, os avatares e os desenhos ficam numa cache comum ao Study, ao Freelancer e ao site; guardam-se à medida que aparecem.
  if (/\/comum\/(objetos|avatares|materias|pecas|capas|nex)\//.test(cam)) {
    e.respondWith(caches.open('pronex-pecas-3').then(c => c.match(e.request).then(r => r || fetch(e.request, { cache: 'no-cache' }).then(n => { if (n.ok) c.put(e.request, n.clone()); return n; }))));
    return;
  }
  e.respondWith(caches.match(e.request, { ignoreSearch: true }).then(r => r || fetch(e.request)));
});
