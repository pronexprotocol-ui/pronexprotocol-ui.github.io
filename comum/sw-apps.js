/* PRONEX · como as apps se guardam no aparelho (9.1; usado por pronex_study/sw.js e pronex_link/sw.js)
   Até à 9.0 uma app podia ir buscar um ficheiro à cópia de outra versão (ou à da outra app) e abrir em branco ou às voltas.
   Agora:
   1. A página (HTML) vem sempre da internet; só sem rede, ou se a rede não responder em 3 segundos, se usa a cópia guardada.
   2. Cada ficheiro de código é pedido com o número da versão (?v=9.1.0). Só se usa a cópia que tiver exatamente esse endereço: nunca se juntam versões.
   3. Primeiro guarda-se o indispensável e a versão nova entra logo; o resto (tipos de letra, sons, desenhos) guarda-se depois, sem atrasar a app.
   Os dados da pessoa não passam por aqui: este ficheiro só guarda e apaga cópias de ficheiros. */
'use strict';
self.pxApp = function (o) {
  const CACHE = o.nome + o.versao, IMAGENS = 'pronex-imagens-' + o.imagens, V = '?v=' + o.versao, url = f => new URL(f, self.registration.scope).href;
  const poupa = () => !!(self.navigator.connection && self.navigator.connection.saveData);
  const buscar = (c, f, v) => fetch(new Request(url(f) + (v ? V : ''), { cache: 'reload' })).then(r => { if (!r.ok) throw new Error(f + ': ' + r.status); return c.put(url(f) + (v ? V : ''), r); });
  const aosPoucos = async (L, n, fn) => { const fila = L.slice(); await Promise.all(Array.from({ length: n }, async () => { while (fila.length) await fn(fila.shift()); })); };

  self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(async c => { await buscar(c, './', false); await aosPoucos(o.codigo, 8, f => buscar(c, f, true)); }).then(() => self.skipWaiting())));
  self.addEventListener('message', e => { if (e.data === 'skipWaiting') self.skipWaiting(); if (e.data === 'versao?' && e.source) e.source.postMessage({ pxVersao: o.versao }); });

  self.addEventListener('activate', e => {
    e.waitUntil(caches.keys().then(async ks => {
      // quem ainda tinha a app aberta numa versão até à 9.0 (que servia a página da cópia guardada) passa já para a nova: a antiga não o sabia fazer
      const velha = o.recarrega && ks.some(k => o.limpa.test(k) && /-(0|[1-8]|9\.0)\.[\d.]+$/.test(k));
      await Promise.all(ks.filter(k => (o.limpa.test(k) && k !== CACHE) || (/^pronex-(pecas|imagens)-/.test(k) && k !== IMAGENS)).map(k => caches.delete(k)));
      await self.clients.claim();
      if (velha) for (const c of await self.clients.matchAll({ type: 'window' })) c.navigate(c.url).catch(() => { /* a pessoa fechou-a entretanto */ });
    }));
    // o resto fica para depois, devagar, e só se a pessoa não estiver a poupar dados
    if (!poupa()) setTimeout(() => {
      caches.open(CACHE).then(c => aosPoucos(o.resto || [], 2, f => { const v = /^\.\/js\//.test(f); return c.match(url(f) + (v ? V : '')).then(h => h || buscar(c, f, v)).catch(() => { /* fica para quando for preciso */ }); }))
        .then(() => caches.open(IMAGENS)).then(c => aosPoucos(o.figuras || [], 2, f => c.match(url(f)).then(h => h || buscar(c, f, false)).catch(() => { /* idem */ }))).then(() => o.depois && o.depois()).catch(() => { /* sem espaço ou sem rede */ });
    }, 4000);
  });

  const guardado = (nome, req, quer) => caches.open(nome).then(c => c.match(req).then(h => h || fetch(req).then(r => { if (r.ok && r.status === 200 && quer(r)) c.put(req, r.clone()); return r; })));
  self.addEventListener('fetch', e => {
    const req = e.request; if (req.method !== 'GET') return;
    const u = new URL(req.url), p = u.pathname;
    for (const [teste, nome] of o.fora || []) if (teste(u)) { e.respondWith(guardado(nome, req, () => true)); return; }
    if (u.origin !== location.origin) return;
    if (p.includes('/comum/videos/')) return;   // os vídeos vão sempre direto à internet: são grandes e pedidos aos bocados
    if (req.mode === 'navigate') {
      const copia = () => caches.open(CACHE).then(c => c.match(url('./')));
      e.respondWith(new Promise(ok => {
        let feito = false; const da = r => { if (!feito && r) { feito = true; ok(r); } };
        const demora = setTimeout(() => copia().then(da), 3000);
        fetch(req).then(r => { clearTimeout(demora); da(r); }, () => { clearTimeout(demora); copia().then(r => da(r || Response.error())); });
      }));
      return;
    }
    if (u.search.startsWith('?v=')) { if (u.search === V) e.respondWith(guardado(CACHE, req, () => true)); return; }
    if (/\/comum\/(objetos|avatares|materias|kz|cena|obras)\//.test(p)) { e.respondWith(guardado(IMAGENS, req, () => true)); return; }
    if (o.trata && o.trata(e, u)) return;
    e.respondWith(caches.open(CACHE).then(c => c.match(req, { ignoreSearch: true })).then(h => h || fetch(req)));
  });
};
