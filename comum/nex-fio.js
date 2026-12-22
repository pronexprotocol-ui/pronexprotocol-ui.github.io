/* PRONEX · comum/nex-fio.js
   O Nex em 3D a correr fora da página, num fio próprio do aparelho: a página fica livre para deslizar e responder ao toque.
   Recebe ordens de comum/nex3d.js (criar, fazer, andar, falar, olhar, ver, medida, fechar) e desenha na tela que a página lhe entrega. */
'use strict';
self.window = self; importScripts('cristal3d.js', 'nex3d.js');
var NEX = {}, pede = self.requestAnimationFrame ? function (f) { return self.requestAnimationFrame(f); } : function (f) { return setTimeout(f, 16); }, larga = self.cancelAnimationFrame ? function (i) { self.cancelAnimationFrame(i); } : clearTimeout;
self.onmessage = function (e) {
  var d = e.data, n = NEX[d.id];
  if (d.q === 'criar') {
    n = NEX[d.id] = { ve: d.v[0], calmo: d.v[1], md: d.md, M: null, fila: [] };
    PXNEX.carregar().then(function () {
      if (!NEX[d.id]) return; var P = PX3.palco(d.cv); if (!P) throw new Error('sem WebGL');
      n.M = PXNEX.motor(P, d.o, { parado: function () { return n.calmo; }, ve: function () { return n.ve; }, quadro: pede, larga: larga, medida: function () { return n.md; }, lento: function () { delete NEX[d.id]; self.postMessage({ id: d.id, q: 'lento' }); } });
      n.M.pinta(); n.M.acorda(); self.postMessage({ id: d.id, q: 'pronto' });
    }).catch(function () { delete NEX[d.id]; self.postMessage({ id: d.id, q: 'falhou' }); });
    return;
  }
  if (!n) return;
  if (d.q === 'fechar') { delete NEX[d.id]; if (n.M) n.M.fechar(); return; }
  if (d.q === 'ver') { n.ve = d.v[0]; n.calmo = d.v[1]; if (n.M && n.ve) n.M.acorda(); return; }
  if (d.q === 'medida') { n.md = d.v; if (n.M && n.calmo) n.M.pinta(); return; }
  if (n.M) n.M[d.q].apply(n.M, d.v || []);
};
