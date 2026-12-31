/* PRONEX · Trabalhos · service worker: guarda a app para abrir sem internet. O modo de guardar está em comum/sw-apps.js, igual para as duas apps.
   Para publicar uma versão nova: `node fonte/_nao-publicar/versao.mjs X.Y.Z`. */
const NUMERO = '9.13.1';
importScripts('../comum/sw-apps.js?v=' + NUMERO);
const FILES = [
  'css/primeiro.css',
  'css/app.css',
  '../comum/estilo.css',
  'css/marca.css',
  '../comum/pronex.css',
  'js/guarda.js',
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
  '../comum/comunidade.js',
  '../comum/abertura.js',
  'js/marca.js',
  'config.js',
  'js/01-dados.js',
  'js/02-loja.js',
  'js/02b-rede.js',
  'js/02c-estudo.js',
  'js/02d-estudar.js',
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
  'js/16-ecra-estudar.js',
  'js/13-arranque.js'
];
const RESTO = [
  'index.html',
  '../site.webmanifest',
  '../comum/marca/icone-192.png',
  '../comum/marca/icone-180.png',
  '../comum/logo-p.webp',
  '../comum/marca-800.woff2',
  'fontes/bricolage-latin-700.woff2',
  'fontes/bricolage-latin-800.woff2',
  'fontes/bricolage-latin-ext-800.woff2',
  'fontes/inter-latin.woff2',
  '../comum/marca/icone-512.png'
];
pxApp({ nome: 'pronex-link-', versao: NUMERO, imagens: '95', codigo: FILES, resto: RESTO, figuras: [], limpa: /^pronex-link-/, recarrega: true });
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
