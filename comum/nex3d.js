/* PRONEX · comum/nex3d.js — o Nex, a mascote, vivo.
   PXNEX.pose(o) devolve o corpo num instante (sem estado: serve para a app e para os vídeos).
   PXNEX.criar(canvas, o) põe-no a mexer: respira, pisca, segue o dedo ou o rato e reage com nex.fazer('salta').
   O Nex é o guardião de cristal (comum/_fabrico/guardiao.py). Gestos: ola, salta, festeja, sobe (punho no ar), pensa, triste, sim, nao, aponta, espreita, dorme. Com «Reduzir movimento» fica parado, na pose certa. */
(function () {
  'use strict';
  var X = window.PX3, m = X.mul, G = Math.PI / 180;
  var cl = function (v, a, b) { return Math.max(a, Math.min(b, v)); };
  // curva por pontos [tempo, valor], com entrada e saída suaves
  var k = function (t, P) { if (t <= P[0][0]) return P[0][1]; for (var i = 1; i < P.length; i++) if (t < P[i][0]) { var a = P[i - 1], b = P[i], u = (t - a[0]) / (b[0] - a[0]); u = u * u * (3 - 2 * u); return a[1] + (b[1] - a[1]) * u; } return P[P.length - 1][1]; };
  var DUR = { ola: 2.4, salta: 1.15, festeja: 2.6, pensa: 3.2, triste: 2.6, sim: 1.1, nao: 1.2, aponta: 2.6, espreita: 1.6, sobe: 3.2, dorme: 1e9 };
  var ac = function (s) { var x = Math.sin(s * 127.1) * 43758.5453; return x - Math.floor(x); };
  function pisca(t, s) { // pestanejar de 2,4 em 2,4 s, mais ou menos, às vezes duas vezes
    var c = 2.4, n = Math.floor(t / c), at = ac(n + (s || 0) * 9.7) * 1.5 + .3, u = t - n * c - at, d = ac(n * 3.3 + 1) > .78 ? .24 : 9, f = function (q) { return q < 0 || q > .17 ? 1 : 1 - Math.sin(q / .17 * Math.PI) * .94; };
    return Math.min(f(u), f(u - d)); }
  /* o corpo num instante. Braço: ab abre para o lado, fr leva à frente, ce e cf dobram o cotovelo (para o lado e para a frente), gi roda a mão, mf dobra o pulso, de fecha os dedos.
     Cara: so = sobrancelhas (0 decidido, 1 amigável, 2 triste), ol = pálpebras, sor = sorriso, bo = boca aberta. ca = manto ao vento */
  function pose(o) {
    var t = o.t || 0, a = o.acao, u = a ? t - (o.desde || 0) : 0, lx = o.olhar ? o.olhar[0] : 0, ly = o.olhar ? o.olhar[1] : 0, S = o.semente || 0, D = o.dur || DUR[a] || 2; if (a && u > D) a = null;
    var resp = Math.sin(t * 1.9 + S), lento = Math.sin(t * .8 + S);
    var r = { z: 0, sq: 1 + resp * .004, yaw: 0, incl: 0, cx: 0, cy: 0, cz: lento * 1.4, ol: pisca(t, S), lar: 0, sor: .2, so: .7, bo: 0, br: 0, vo: 0, ca: .25 + (o.asas == null ? .1 : o.asas * .6), tx: 0, ty: lento * 1.2, tz: lento * -.8, sad: 0, jo: 0 };
    r.cx = Math.sin(t * 1.9 + S - .5) * .8;
    /* em descanso: um braço solto e o outro com a mão na cintura */
    var B = [{ ab: 3 + resp * .8, fr: 4, ce: -6, cf: 20, gi: 0, mf: 0, de: .30, ap: 0 }, { ab: 27 + resp * .8, fr: -16, ce: -96, cf: 6, gi: -20, mf: 24, de: .72, ap: 0 }], L = [{ fr: -2, ab: 5, jo: 4 }, { fr: 5, ab: 7, jo: 4 }];
    var vai = function (i, w, q) { for (var n in q) B[i][n] += (q[n] - B[i][n]) * w; }, perna = function (i, w, q) { for (var n in q) L[i][n] += (q[n] - L[i][n]) * w; };
    var env = function (en, sa) { return k(u, [[0, 0], [en, 1], [D - sa, 1], [D, 0]]); }, w;
    if (a === 'ola') { w = env(.34, .45); var on = u > .3 && u < D - .4 ? Math.sin((u - .3) * 11) : 0; vai(0, w, { ab: 38, fr: 14, ce: 108 + on * 15, cf: 12, gi: 84, mf: 0, de: .06 }); r.cz += 7 * w; r.ty += 5 * w; r.so += .3 * w; r.sor += .4 * w; r.bo = k(u, [[0, 0], [.2, .8], [1.6, .8], [2.0, 0]]); r.ca += .15 * w; }
    if (a === 'salta' || a === 'festeja') { var n = a === 'salta' ? 1 : 2, d = 1.05, v = u % d, j = Math.floor(u / d), ag = 0; if (j < n) { r.z = v > .22 && v < .78 ? Math.sin((v - .22) / .56 * Math.PI) * (a === 'salta' ? .36 : .50) : 0; ag = k(v, [[0, 0], [.17, 1], [.27, 0], [.74, 0], [.84, .9], [1.02, 0]]); r.ca += k(v, [[0, 0], [.2, -.1], [.45, .9], [.8, 1.1], [1.05, .3]]); }
      w = env(.26, .32); r.jo = ag * 46; var up = { ab: 112, fr: 16, ce: 30, cf: 18, gi: 60, mf: 0, de: .95 }; if (a === 'festeja') { vai(0, w, up); vai(1, w, up); } else { vai(0, w, { ab: 34, fr: 40, ce: 0, cf: 108, gi: 20, mf: 0, de: .98 }); vai(1, w, { ab: 34, fr: 40, ce: 0, cf: 108, gi: 20, mf: 0, de: .98 }); }
      var no = r.z / .4; perna(0, Math.min(1, no), { fr: 34, ab: 6, jo: 66 }); perna(1, Math.min(1, no), { fr: -12, ab: 6, jo: 40 }); r.cx += k(v, [[0, 0], [.17, 7], [.4, -9], [.78, 5], [1.05, 0]]); r.bo = .95 * w; r.sor += .6 * w; r.so += .3 * w; r.br = .12 * w; }
    if (a === 'sobe') { w = k(u, [[0, 0], [.50, 0], [.85, 1], [D - .5, 1], [D, 0]]); var gg = k(u, [[0, 0], [.35, 1], [.55, 1], [.80, 0]]); r.jo = 38 * gg; r.tx += 12 * gg - 5 * w; vai(0, gg, { ab: 20, fr: -20, ce: 0, cf: 80, de: 1 }); vai(0, w, { ab: 138, fr: 14, ce: 22, cf: 0, gi: 70, mf: 0, de: 1 }); r.ty += 9 * w; r.cx += 10 * gg - 13 * w; r.bo = .8 * w * k(u, [[.8, 0], [1.1, 1], [2.1, 1], [2.5, 0]]); r.so = .7 - .7 * w; r.br = .30 * k(u, [[.6, 0], [1.0, 1], [2.6, .25], [D, 0]]); r.ca += 1.0 * w; perna(0, w, { fr: -4, ab: 11, jo: 3 }); perna(1, w, { fr: 6, ab: 11, jo: 3 }); }
    if (a === 'pensa') { w = env(.5, .5); vai(1, w, { ab: -8, fr: 40, ce: -44, cf: 112, gi: 0, mf: 10, de: .70 }); vai(0, w, { ab: -10, fr: 26, ce: -72, cf: 62, gi: 0, mf: 0, de: .5 }); r.cx += -3 * w; r.cy += k(u, [[0, 0], [.5, 12], [1.5, 12], [1.9, -10], [2.7, -10], [3.2, 0]]); r.cz += 8 * w; r.so1 = 1.0 * w; ly += .5 * w; lx += .4 * w; r.lar -= .1 * w; }
    if (a === 'triste') { w = env(.4, .5); vai(0, w, { ab: -3, fr: 9, ce: 0, cf: 10, de: .25, mf: 0, gi: 0 }); vai(1, w, { ab: -3, fr: 9, ce: 0, cf: 10, de: .25, mf: 0, gi: 0 }); r.tx += 8 * w; r.cx += 15 * w; r.ol = Math.min(r.ol, 1 - .34 * w); r.so = .7 + 1.4 * w; r.sad = w; r.ca *= 1 - w; r.sor = 0; r.cz += Math.sin(u * 4) * 2 * w; }
    if (a === 'sim') { r.cx += Math.sin(cl(u / 1.1, 0, 1) * Math.PI * 4) * 9 * k(u, [[0, 1], [.8, 1], [1.1, 0]]); w = env(.2, .3); r.sor += .4 * w; vai(0, w, { ab: 10, fr: 34, ce: 0, cf: 82, gi: 0, mf: 0, de: 1, ap: 1 }); }
    if (a === 'nao') r.cy += Math.sin(cl(u / 1.2, 0, 1) * Math.PI * 5) * 15 * k(u, [[0, 1], [.8, 1], [1.2, 0]]);
    if (a === 'aponta') { w = env(.34, .5); var ld = o.lado || 1, ia = ld > 0 ? 1 : 0; vai(ia, w, { ab: 58, fr: 22, ce: 12, cf: 4, gi: 0, mf: 0, de: 1, ap: 0 }); r['in' + ia] = w; if (!ia) vai(1, w * .0, {}); r.cy += ld * 20 * w; r.ty += ld * 9 * w; lx += ld * .4 * w; r.sor += .3 * w; r.bo = k(u, [[0, 0], [.2, .6], [1.7, .6], [2.0, 0]]); }
    if (a === 'espreita') { r.cy += k(u, [[0, -20], [.8, 14], [1.6, 0]]); r.cz += k(u, [[0, 14], [.8, -6], [1.6, 0]]); r.lar += .3; }
    if (a === 'dorme') { var y = k(u, [[0, 0], [1.2, 1]]); vai(0, y, { ab: -6, fr: 28, ce: -66, cf: 74, de: .7 }); vai(1, y, { ab: -6, fr: 32, ce: -66, cf: 78, gi: 0, mf: 0, de: .7 }); r.cx += 17 * y; r.ol = 1 - .97 * y; r.sq = 1 + Math.sin(t * 1.2) * .008; r.so = 1; r.sor = .2 * y; r.ca = .1; }
    var voo = o.voa ? (o.voa === true ? 1 : o.voa) : 0; if (o.anda) voo = Math.max(voo, .85);
    if (voo) { w = voo; r.vo = w; r.z += (.40 + Math.sin(t * 5) * .05) * w; r.incl = 17 * w; r.cx -= 13 * w; r.ca = r.ca * (1 - w) + (1.35 + Math.sin(t * 9) * .12) * w; vai(0, w, { ab: 10, fr: 118, ce: 0, cf: 6, gi: 0, mf: 0, de: 1 }); vai(1, w, { ab: 20, fr: -22, ce: 0, cf: 14, gi: 0, mf: 0, de: .9 }); perna(0, w, { fr: -22, ab: 3, jo: 16 }); perna(1, w, { fr: 14, ab: 3, jo: 62 }); }
    if (o.fala) r.bo = Math.max(r.bo, o.fala === true ? cl(.34 + Math.sin(t * 19) * .30 + Math.sin(t * 11.3) * .26, 0, 1) : o.fala);
    if (o.cara) for (var c_ in o.cara) r[c_] = o.cara[c_];
    r.cy += lx * 24; r.cx += -ly * 13; r.cz += lx * 3;
    var R = function (x, y, z) { return m(X.rz(z * G), m(X.rx(x * G), X.ry(y * G))); }, P = {}, vt = Math.sin(t * 2.1 + S), vt2 = Math.sin(t * 2.1 + S - .8), vt3 = Math.sin(t * 2.1 + S - 1.6);
    P.tronco = R(r.tx, r.tz, r.ty); P.cabeca = R(r.cx - r.tx * .6, r.cz, r.cy - r.ty * .6); P.franja = X.rx((vt * .8 + r.ca * 1.5) * G); P.cabelo = X.rx((vt2 * .8 + r.ca * 1.2) * G);
    P.capa1 = m(X.ry(vt * 1.2 * G), X.rx((r.ca * 13 + vt * 1.4 - r.tx) * G)); P.capa2 = m(X.ry(vt2 * 1.6 * G), X.rx((r.ca * 10 + vt2 * 2.2) * G)); P.capa3 = m(X.ry(vt3 * 2 * G), X.rx((r.ca * 8 + vt3 * 3) * G));
    var jo = r.jo, des = 0;
    [['e', -1, 0], ['d', 1, 1]].forEach(function (p) {
      var l = p[0], s = p[1], b = B[p[2]], q = L[p[2]], so = r.so + (s > 0 ? r.so1 || 0 : 0), ind = r['in' + p[2]] || 0, i, c;
      P['olho_' + l] = R(-ly * 9, 0, lx * 13); P['palp_' + l] = X.rx((-(r.lar || 0) * 26 - 3 + (1 - r.ol) * 50) * G); P['palb_' + l] = X.rx((-r.sor * 11 - (1 - r.ol) * 10) * G);
      P['sobr_' + l] = m(X.tr(0, 0, Math.max(0, so - .7) * .016), X.ry(s * so * 12 * G));
      P['ombro_' + l] = m(X.ry(-s * b.ab * .42 * G), X.rx(-b.fr * .22 * G));
      P['braco_' + l] = m(X.ry(-s * b.ab * G), X.rx(-b.fr * G)); P['ante_' + l] = m(X.ry(-s * b.ce * G), X.rx(-b.cf * G)); P['mao_' + l] = m(X.rz(s * b.gi * G), X.ry(s * b.mf * G));
      for (i = 0; i < 4; i++) { c = b.de * (i === 0 ? 1 - ind : 1) * (.92 + i * .04); P['dedo' + i + '_' + l] = X.ry(s * c * 80 * G); P['dedo' + i + 'b_' + l] = X.ry(s * c * 92 * G); }
      c = b.de * (1 - b.ap); P['dedo4_' + l] = m(X.ry(s * c * 46 * G), X.rx((c * 22 - b.ap * 40) * G)); P['dedo4b_' + l] = m(X.ry(s * c * 34 * G), X.rx(c * 26 * G));
      P['coxa_' + l] = m(X.ry(-s * q.ab * .5 * G), X.rx((-q.fr - jo) * G)); P['canela_' + l] = X.rx((q.jo + jo * 1.9) * G); P['pe_' + l] = X.rx((q.fr - q.jo - jo * .9 + (r.z > .05 || r.vo ? Math.min(1, r.z * 4 + r.vo) * 34 : 0)) * G);
      des = Math.max(des, 0);
    });
    P.tanga = X.rx((-jo * .5 - Math.max(0, L[0].fr, L[1].fr) * .5 + vt2 * 1.2) * G);
    if (r.bo < .1) { P.boca_a = null; if (r.sad > .5) P.boca = X.es(1, 1, -.8); } else { P.boca = null; P.boca_a = X.es(.92 + r.sor * .08, 1, .30 + .70 * r.bo); }
    var e0 = o.esc || 1, sq = r.sq, pos = o.pos || [0, 0, 0], ag_ = jo * G, desce = .47 * (1 - Math.cos(ag_)) + .52 * (1 - Math.cos(ag_ * .9)), z = r.z - desce;
    var T = m(X.tr(pos[0], pos[1], pos[2] + z * e0), m(X.rz(((o.yaw == null ? -14 : o.yaw) + r.yaw) * G), m(X.rx(r.incl * G), X.es(e0 / Math.sqrt(sq), e0 / Math.sqrt(sq), e0 * sq))));
    return { T: T, pose: P, brilho: r.br, sombra: [pos[0], pos[1] + .06 * e0, pos[2], (1.0 - r.z * .3) * e0, .62 - r.z * .45], z: r.z };
  }
  var CAM = function (z) { return { de: [0, -12.6, 3.5], para: [0, 0, 1.98], fov: z || .385 }; }, MOD = null, espera = null;
  var base = ((document.currentScript || {}).src || '').replace(/nex3d\.js.*$/, '');
  function carregar() { if (MOD) return Promise.resolve(MOD); return espera || (espera = fetch(base + 'modelos/nex.json').then(function (r) { return r.json(); }).then(function (d) { return (MOD = X.modelo(d)); }).catch(function (e) { espera = null; throw e; })); }
  function criar(cv, o) {
    o = o || {}; var P = null, viva = true, visto = true, at = null, desde = 0, t0 = performance.now(), alvo = [0, 0], ol = [0, 0], fala = false, fila = [], ult = 0, raf = 0, parado = function () { return !!(window.RM || (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches)); };
    var yaw = o.yaw == null ? -14 : o.yaw, yv = yaw, andaAte = 0, andaDe = 0;
    var pinta = function (agora) { var ad = agora < andaAte; yv += ((ad ? 48 : yaw) - yv) * .16; if (!P || !MOD) return; P.medir(); var t = (agora - t0) / 1000; ol[0] += (alvo[0] - ol[0]) * .12; ol[1] += (alvo[1] - ol[1]) * .12; var q = pose({ t: parado() ? 1 : t, acao: parado() ? null : at, desde: desde, olhar: ol, fala: fala, yaw: parado() ? yaw : yv, anda: ad && !parado() ? (agora - andaDe) / 1000 : 0, semente: o.semente, lado: o.lado, asas: o.asas }); P.desenhar(CAM(o.fov), [{ m: MOD, T: q.T, pose: q.pose, brilho: q.brilho }], o.sombra === false ? null : q.sombra); if (at && t - desde > (DUR[at] || 2)) { at = null; if (fila.length) fazer(fila.shift()); } };
    // não gasta nada por trás de um vídeo; e num aparelho que não aguenta (15 quadros seguidos abaixo de 9 por segundo) fica a imagem parada
    var lentos = 0, tapado = function () { var v = document.querySelector('.pxt'); return !!v && !v.contains(cv); };
    var passo = function (n) { raf = 0; if (!viva) return; if (!cv.isConnected) { if (n - t0 > 4000) { fechar(); return; } } else if (visto && !document.hidden && n - ult > (at ? 14 : 30) && !tapado()) { if (ult && n - ult < 900) { lentos = n - ult > 110 ? lentos + 1 : 0; if (lentos > 14) { fechar(); if (o.lento) o.lento(); return; } } ult = n; pinta(n); } if (!parado()) raf = requestAnimationFrame(passo); };
    var acorda = function () { if (viva && !raf) raf = requestAnimationFrame(passo); };
    function fazer(a, d) { if (!DUR[a]) return; if (d && at) { fila.push(a); return; } at = a; desde = (performance.now() - t0) / 1000; acorda(); }
    function fechar() { viva = false; if (raf) cancelAnimationFrame(raf); if (P) P.fechar(); removeEventListener('pointermove', segue); if (io) io.disconnect(); }
    var segue = function (e) { if (!visto || o.olhar === false) return; var r = cv.getBoundingClientRect(), x = (e.clientX - r.left - r.width / 2) / (innerWidth / 2), y = -(e.clientY - r.top - r.height * .42) / (innerHeight / 2); alvo = [cl(x, -1, 1), cl(y, -1, 1)]; clearTimeout(segue.t); segue.t = setTimeout(function () { alvo = [0, 0]; }, 2600); };
    var io = window.IntersectionObserver ? new IntersectionObserver(function (l) { visto = l[0].isIntersecting; }) : null; if (io) io.observe(cv); addEventListener('pointermove', segue, { passive: true });
    if (o.toque !== false) cv.addEventListener('click', function () { fazer(['salta', 'ola', 'festeja', 'sobe'][Math.floor(Math.random() * 4)]); if (window.pxSom) pxSom('nex'); });
    var api = { fazer: fazer, andar: function (ms) { andaDe = performance.now(); andaAte = andaDe + ms; acorda(); }, falar: function (v) { fala = v; acorda(); }, olhar: function (x, y) { alvo = [x, y]; }, fechar: fechar, pronto: null };
    api.pronto = carregar().then(function () { P = X.palco(cv); if (!P) throw new Error('sem WebGL'); cv.classList.add('viva'); if (o.gesto) fazer(o.gesto); pinta(performance.now()); acorda(); if (parado()) addEventListener('resize', function () { pinta(performance.now()); }); });
    api.pronto.catch(function () { cv.classList.add('falhou'); }); return api;
  }
  /* posição final de cada parte (para as fotografias em Blender) */
  function matrizes(q) { var g = {}, o = {}; MOD.partes.forEach(function (p) { var b = p.p ? g[p.p] : q.T, l = q.pose[p.n]; g[p.n] = b === null || l === null ? null : l ? m(b, m(X.tr(p.e[0], p.e[1], p.e[2]), m(l, X.tr(-p.e[0], -p.e[1], -p.e[2])))) : b; o[p.n] = g[p.n]; }); return o; }
  window.PXNEX = { pose: pose, matrizes: matrizes, criar: criar, carregar: carregar, camara: CAM, dar: function (d) { MOD = X.modelo(d); return MOD; }, DUR: DUR };
})();
