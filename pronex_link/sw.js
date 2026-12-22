/* Pronex_Link · service worker: guarda a app para abrir sem internet.
   Ao publicar uma versão nova, mudar VERSION (e FILES, se houver ficheiros novos). */
const VERSION = 'pronex-link-6.2.0';
const FILES = ['./', 'index.html', '../site.webmanifest', 'css/app.css', 'css/marca.css', 'js/guarda.js', '../comum/icones.js', '../comum/pronex.js', '../comum/pronex.css', '../comum/abertura.js', '../comum/cristal3d.js', '../comum/nex3d.js', '../comum/nex-fio.js', '../comum/logo.webp', '../comum/abertura/fundo-v.webp', '../comum/capas/trabalhos.webp', '../comum/capas/trabalhos-v.webp', 'js/marca.js',
  'js/01-dados.js', 'js/02-loja.js', 'js/02b-rede.js', 'js/02c-estudo.js', 'js/03-ui.js', 'js/03b-sistema.js', 'js/04-pecas.js', 'js/05-ecra-inicio.js', 'js/06-ecra-pedidos.js', 'js/07-ecra-pessoas.js', 'js/08-ecra-conversas.js', 'js/09-ecra-mais.js', 'js/10-acoes-pedidos.js', 'js/11-acoes-perfil.js', 'js/12-nuvem.js', 'js/14-ecra-rede.js', 'js/15-ecra-estudo.js', 'js/13-arranque.js', 'config.js',
  'fontes/bricolage-latin-700.woff2', 'fontes/bricolage-latin-800.woff2', 'fontes/bricolage-latin-ext-800.woff2', 'fontes/inter-latin.woff2', 'fontes/exo-2-latin.woff2',
  'icons/logo.png', 'icons/pronex-80.webp', 'icons/icon-192.png', 'icons/icon-512.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(VERSION).then(c => c.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => { caches.open('pronex-pecas-1').then((c) => c.keys().then((ks) => Promise.all(ks.filter((r) => /\/comum\/(nex\/\w+\.webp|modelos\/nex\.json)$/.test(new URL(r.url).pathname)).map((r) => c.delete(r))))).catch(() => { });   // 6.1: imagens e modelo da mascote anterior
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
  // as peças 3D, as capas e o Nex ficam numa cache comum ao Study, ao Freelancer e ao site; guardam-se à medida que aparecem.
  if (/\/comum\/(pecas|capas|nex|modelos)\//.test(cam)) {
    e.respondWith(caches.open('pronex-pecas-1').then(c => c.match(e.request).then(r => r || fetch(e.request).then(n => { if (n.ok) c.put(e.request, n.clone()); return n; }))));
    return;
  }
  e.respondWith(caches.match(e.request, { ignoreSearch: true }).then(r => r || fetch(e.request)));
});
