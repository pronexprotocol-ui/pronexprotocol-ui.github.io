/* PRONEX · o ritmo dos gestos nos ecrãs do telemóvel (passar cartões, descer a página). Serve às capturas (ecras.mjs) e ao filme (filme.js):
   tira-se uma captura por cada imagem do vídeo, na posição exata, e por isso o movimento sai liso. Tempos em segundos desde o início da cena. */
(function (G) {
  var f = function (x) { x = x < 0 ? 0 : x > 1 ? 1 : x; return 1 - Math.pow(1 - Math.pow(x, 1.35), 3.4); }, passa = function (t, de, d) { return f((t - de) / d); };
  G.RITMO = { fps: 60,
    escolher: { cena: 2, de: 1.0, ate: 3.7, dedos: [1.0, 1.85, 2.70], u: function (t) { return 3 - passa(t, 1.0, .95) - passa(t, 1.85, .95) - passa(t, 2.70, 1.0); } },
    materias: { cena: 3, de: 1.35, ate: 3.8, dedos: [1.35, 2.45], u: function (t) { return .52 * passa(t, 1.35, 1.15) + .48 * passa(t, 2.45, 1.3); } },
    errado: { cena: 4, de: 5.1, ate: 6.6, dedos: [5.1], u: function (t) { return passa(t, 5.1, 1.45); } } };
  G.RITMO.n = function (k) { var r = G.RITMO[k]; return Math.round((r.ate - r.de) * G.RITMO.fps) + 1; };
  G.RITMO.i = function (k, t) { var r = G.RITMO[k]; return Math.max(0, Math.min(G.RITMO.n(k) - 1, Math.round((t - r.de) * G.RITMO.fps))); };
})(typeof window !== 'undefined' ? window : globalThis);
