/* PRONEX · comum/nex3d.js — o Nex, a mascote, vivo.
   PXNEX.pose(o) devolve o corpo num instante (sem estado: serve para a app e para os vídeos).
   PXNEX.criar(canvas, o) põe-no a mexer: respira, pisca, segue o dedo ou o rato e reage com nex.fazer('salta').
   O Nex é um grifo de cristal (comum/_fabrico/grifo.py). Gestos: ola, salta, festeja, sobe (abre as asas), pensa, triste, sim, nao, aponta, espreita, dorme. Com «Reduzir movimento» fica parado, na pose certa. */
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
  /* o corpo num instante. Asas: ab = 0 fechadas, 1 abertas. Braços: be/bd = 0 no chão, 1 erguido. Cara: so = sobrancelhas (0 decidido, 1 amigável, 2 triste), ol = pálpebras, bo = bico */
  function pose(o) {
    var t = o.t || 0, a = o.acao, u = a ? t - (o.desde || 0) : 0, lx = o.olhar ? o.olhar[0] : 0, ly = o.olhar ? o.olhar[1] : 0, S = o.semente || 0, D = o.dur || DUR[a] || 2; if (a && u > D) a = null;
    var base = o.asas == null ? .22 : o.asas, resp = Math.sin(t * 1.9 + S);
    var r = { z: 0, sq: 1 + resp * .008, yaw: 0, incl: 0, cx: 0, cy: 0, cz: Math.sin(t * .8 + S) * 1.6, or0: 0, or1: 0, ol: pisca(t, S), lar: 0, sor: .25, so: .8, rb: Math.sin(t * 1.5 + S) * 7, ab: base + resp * .035, ba: 0, be: 0, bd: 0, ac0: 0, lado: 0, dedos: 0, bo: 0, br: 0, pt: 0, vo: 0 };
    r.cx = Math.sin(t * 1.9 + S - .5) * .9; var e = ac(Math.floor(t / 3.1) + S * 5), ue = (t % 3.1) - 1.2; if (ue > 0 && ue < .35) { var q = Math.sin(ue / .35 * Math.PI * 2) * 9; if (e > .5) r.or0 += q; else r.or1 += q; }
    var env = function (en, sa) { return k(u, [[0, 0], [en, 1], [D - sa, 1], [D, 0]]); }, w;
    if (a === 'ola') { w = env(.34, .45); r.be = w; r.ac0 = u > .3 && u < D - .4 ? Math.sin((u - .3) * 12.5) * 17 : 0; r.cz += 9 * w; r.ab += .55 * w; r.so += .3 * w; r.sor += .55 * w; r.bo = k(u, [[0, 0], [.2, .55], [1.5, .55], [1.9, 0]]); r.rb = Math.sin(t * 9) * 14; }
    if (a === 'salta' || a === 'festeja') { var n = a === 'salta' ? 1 : 2, d = 1.05, v = u % d, j = Math.floor(u / d); if (j < n) { r.z = v > .22 && v < .78 ? Math.sin((v - .22) / .56 * Math.PI) * (a === 'salta' ? .45 : .70) : 0; r.sq *= k(v, [[0, 1], [.17, .90], [.30, 1.06], [.62, 1.03], [.80, .89], [.93, 1.02], [1.05, 1]]); r.ba = v > .12 && v < .95 ? Math.sin((v - .12) / .83 * Math.PI * 4) * 30 : 0; r.cx += k(v, [[0, 0], [.17, 7], [.4, -13], [.78, 6], [1.05, 0]]); r.pt = r.z * 44; }
      w = env(.28, .35); r.ab += (a === 'salta' ? .75 : 1.0) * w; if (a === 'festeja') r.be = r.bd = w; r.bo = .75 * w; r.sor += .75 * w; r.so += .3 * w; r.br = .16 * w; r.or0 = r.or1 = -7 * w; r.rb = Math.sin(t * 10) * 16; }
    if (a === 'sobe') { w = k(u, [[0, 0], [.55, 0], [1.05, 1], [D - .5, 1], [D, 0]]); var ag = k(u, [[0, 0], [.35, 1], [.65, 1], [.95, 0]]); r.sq *= 1 - .07 * ag + .025 * w; r.ab += -.25 * ag + 1.15 * w; r.cx += 13 * ag - 15 * w; r.bo = .9 * w * k(u, [[.8, 0], [1.1, 1], [2.1, 1], [2.5, 0]]); r.so = .8 - .8 * w; r.br = .34 * k(u, [[.7, 0], [1.1, 1], [2.6, .25], [D, 0]]); r.ba = w * Math.sin(t * 5) * 5; r.be = r.bd = .0; }
    if (a === 'pensa') { w = env(.5, .5); r.cx += -8 * w; r.cy += k(u, [[0, 0], [.5, 15], [1.5, 15], [1.9, -13], [2.7, -13], [3.2, 0]]); r.cz += 9 * w; r.or1 = -14 * w; r.so1 = 1.1 * w; ly += .6 * w; lx += .5 * w; r.bd = w; r.pens = w; r.dedos = .55 * w; r.lar -= .12 * w; }
    if (a === 'triste') { w = env(.4, .5); r.cx += 15 * w; r.or0 = r.or1 = 30 * w; r.ol = Math.min(r.ol, 1 - .36 * w); r.so = .8 + 1.35 * w; r.sq *= 1 - .025 * w; r.ab -= .16 * w; r.rb = 0; r.cz += Math.sin(u * 4) * 2.4 * w; r.sor = 0; }
    if (a === 'sim') { r.cx += Math.sin(cl(u / 1.1, 0, 1) * Math.PI * 4) * 9 * k(u, [[0, 1], [.8, 1], [1.1, 0]]); r.sor += .4 * env(.2, .3); r.ab += .15 * env(.2, .4); }
    if (a === 'nao') r.cy += Math.sin(cl(u / 1.2, 0, 1) * Math.PI * 5) * 15 * k(u, [[0, 1], [.8, 1], [1.2, 0]]);
    if (a === 'aponta') { w = env(.34, .5); var ld = o.lado || 1; r.lado = ld * w; r.cy += ld * 24 * w; lx += ld * .5 * w; r.ab += .35 * w; r.sor += .3 * w; r.bo = k(u, [[0, 0], [.2, .45], [1.6, .45], [1.9, 0]]); r.dedos = w; }
    if (a === 'espreita') { r.cy += k(u, [[0, -20], [.8, 14], [1.6, 0]]); r.cz += k(u, [[0, 16], [.8, -6], [1.6, 0]]); r.lar += .3; }
    if (a === 'dorme') { var y = k(u, [[0, 0], [1.2, 1]]); r.cx += 17 * y; r.ol = 1 - .97 * y; r.or0 = r.or1 = 20 * y; r.sq = 1 + Math.sin(t * 1.2) * .016; r.rb = 0; r.ab = .05; r.so = 1; r.sor = .3 * y; }
    if (o.voa) { w = o.voa === true ? 1 : o.voa; r.vo = w; r.z += (.42 + Math.sin(t * 9.5) * .06) * w; r.ab = r.ab * (1 - w) + 1.02 * w; r.ba = Math.sin(t * 9.5 + 1.2) * 34 * w; r.incl = 9 * w; r.pt = 30 * w; }
    if (o.anda) { var h = o.anda * 7.5; r.vo = Math.max(r.vo, .9); r.z += .34 + Math.sin(t * 9.5) * .06; r.ab = 1.0; r.ba = Math.sin(t * 9.5 + 1.2) * 34; r.incl = 10; r.pt = 30; r.cx -= 4 + Math.sin(h) * 2; }
    if (o.fala) r.bo = Math.max(r.bo, o.fala === true ? cl(.30 + Math.sin(t * 19) * .30 + Math.sin(t * 11.3) * .26, 0, 1) : o.fala);
    if (o.cara) for (var c_ in o.cara) r[c_] = o.cara[c_];
    r.cy += lx * 26; r.cx += -ly * 14; r.cz += lx * 3;
    var R = function (x, y, z) { return m(X.rz(z * G), m(X.rx(x * G), X.ry(y * G))); }, P = {};
    P.cabeca = R(r.cx, r.cz, r.cy); P.cauda = R(0, r.rb * .35, r.rb * .7);
    [['e', -1], ['d', 1]].forEach(function (p) {
      var l = p[0], s = p[1], so = r.so + (s > 0 ? r.so1 || 0 : 0), b = s < 0 ? r.be : r.bd, f = 1 - r.ab, bt = r.ba;
      P['orelha_' + l] = R(0, s * (s < 0 ? r.or0 : r.or1), 0); P['olho_' + l] = R(-ly * 11, 0, lx * 15);
      P['palp_' + l] = X.rx((-(r.lar || 0) * 30 - 5 + (1 - r.ol) * 74) * G); P['palb_' + l] = X.rx((-r.sor * 17 - (1 - r.ol) * 24) * G);
      P['sobr_' + l] = m(X.tr(0, 0, Math.max(0, so - .4) * .035), X.ry(s * so * 13 * G));
      /* asas: dobram para trás e para baixo, em dois lances; bater é rodar para cima e para baixo */
      P['asa_' + l] = m(X.rz(s * Math.max(0, f) * 58 * G), X.ry(s * (Math.max(0, f) * 30 + Math.max(0, -f) * 46 - bt) * G)); P['asap_' + l] = m(X.rz(s * Math.max(0, f) * 20 * G), X.ry(s * (Math.max(0, f) * 66 + Math.max(0, -f) * 26 + bt * .55 * Math.cos(t * 9.5)) * G));
      /* braços: ombro, cotovelo, pulso */
      var pl = r.lado * s > 0 ? Math.abs(r.lado) : 0, bb = b * (1 - pl), pe = s > 0 && r.pens ? r.pens : 0, dob = r.pt * .9 * (1 - bb);
      P['braco_' + l] = m(X.ry(-s * (bb * (34 - 30 * pe) + pl * 80) * G), X.rx((-bb * (36 + 2 * pe) - pl * 18 + dob * .5) * G));
      P['ante_' + l] = m(X.ry((s * bb * (76 - 80 * pe) + (s < 0 ? r.ac0 : 0) - s * pl * 14) * G), X.rx((-bb * (106 + 16 * pe) - pl * 22 - dob) * G)); P['mao_' + l] = X.rx((bb * 78 + pl * 80 + dob * .7) * G);
      for (var i = 0; i < 4; i++) P['dedo' + i + '_' + l] = X.rx((i === 3 ? -1 : 1) * ((pl * r.dedos * (i === 1 ? 0 : 74)) + pe * r.dedos * (i === 1 ? 10 : 60) + dob * .5) * G);
      P['perna_' + l] = X.rx(r.pt * .7 * G);
    });
    P.bico_b = X.rx(r.bo * 21 * G);
    var e0 = o.esc || 1, sq = r.sq, pos = o.pos || [0, 0, 0], T = m(X.tr(pos[0], pos[1], pos[2] + r.z * e0), m(X.rz(((o.yaw == null ? -14 : o.yaw) + r.yaw) * G), m(X.rx(r.incl * G), X.es(e0 / Math.sqrt(sq), e0 / Math.sqrt(sq), e0 * sq))));
    return { T: T, pose: P, brilho: r.br, sombra: [pos[0], pos[1] + .2 * e0, pos[2], (1.35 - r.z * .4) * e0, .62 - r.z * .45], z: r.z };
  }
  var CAM = function (z) { return { de: [0, -12.6, 3.5], para: [0, 0, 1.94], fov: z || .43 }; }, MOD = null, espera = null;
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
