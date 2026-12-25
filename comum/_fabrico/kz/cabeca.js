/* a cabeça: um volume a sério (secções por altura), por isso o queixo, a maçã do rosto e a orelha mudam de sítio certos quando ele roda */
const HE = .86;   // tamanho da cabeça em relação ao corpo
// altura, meia largura, profundidade à frente, centro
const NIV = [[-66, 68, 70, -2], [-34, 71, 75, -2], [-8, 69.5, 69, -2], [12, 69, 72, 0], [34, 65, 67, 5], [54, 58, 56, 14], [70, 45.5, 43, 28], [83, 31, 29, 41], [91.5, 18.5, 18, 50], [96, 7, 10, 56]];
function nivel(y) { let i = 0; while (i < NIV.length - 2 && y > NIV[i + 1][0]) i++; const a = NIV[i], b = NIV[i + 1], k = clamp((y - a[0]) / (b[0] - a[0]), 0, 1); return [lerp(a[1], b[1], k), lerp(a[2], b[2], k), lerp(a[3], b[3], k)]; }
function faceZ(x, y) { const [w, d, z] = nivel(y), u = min(.985, abs(x) / w); return z + d * Math.pow(1 - Math.pow(u, 2.3), 1 / 2.3); }
function cabeca(g, M, C, f, mola) {
  const Q = (x, y, z) => { const p = ap(M, [x * HE, y * HE, z * HE]); return [C[0] + p[0], C[1] + p[1]]; }, F = (x, y, k = 0) => Q(x, y, faceZ(x, y) + k), yaw = Math.atan2(M[2], M[8]);
  const S = mola || { x: 0, y: 0 }, H = (x, y, z, w = 0, b = 0) => { const p = Q(x, y, z); return [p[0] + S.x * w, p[1] + S.y * w, b]; };
  const pinta = (c, cor) => { g.fillStyle = cor; g.fill(c); }, risca = (P, W, cor = T) => pinta(traco(P, W), cor), contorno = (c, w = 6, bico) => { g.strokeStyle = T; g.lineWidth = w; g.lineJoin = bico ? 'miter' : 'round'; g.miterLimit = 4; g.lineCap = 'round'; g.stroke(c); };
  const dentro = (c, fn) => { g.save(); g.clip(c); fn(); g.restore(); };
  // faixa de luz ou de sombra na borda de uma forma: o que fica de fora quando a forma anda (dx, dy)
  const faixa = (c, dx, dy, cor) => { g.save(); g.clip(c); const k = new Path2D(); k.rect(-3000, -3000, 6000, 6000); k.addPath(c, new DOMMatrix([1, 0, 0, 1, dx, dy])); g.fillStyle = cor; g.fill(k, 'evenodd'); g.restore(); };
  // boné: uma cúpula de verdade, justa à cabeça, um pouco mais baixa atrás
  const orla = a => -47 + (1 - cos(a)) / 2 * 47, cap = (a, v) => { const r = Math.pow(max(0, cos(v * PI / 2)), .66), y0 = orla(a); return Q(81 * sin(a) * r, y0 + (-121 - y0) * Math.pow(sin(v * PI / 2), .92), (cos(a) > 0 ? 80 : 88) * cos(a) * r - 3); };
  const arco = (a0, a1, v, n = 8) => Array.from({ length: n + 1 }, (_, i) => cap(lerp(a0, a1, i / n), v));
  // 1. o que está atrás: a pala (curta, curva, a sair da borda do boné) e o cabelo da nuca
  const pb = (x, z, y) => Q(x, y + abs(x) * .16, z), pala = forma([pb(-60, -66, -8), pb(-60, -106, 4), pb(-46, -138, 16), pb(0, -149, 20), pb(46, -138, 16), pb(60, -106, 4), pb(60, -66, -8), pb(0, -60, -14)]);
  contorno(pala, 7); pinta(pala, COR.bone[1]); faixa(pala, -2, -6, COR.bone[0]); faixa(pala, 0, 3.5, COR.bone[2]);
  // cabelo curto e desalinhado: cada madeixa sai da borda do boné e vira para fora
  const LE = [[-74, -40, -8, 0], [-99, -45, -14, .26, 1], [-84, -24, -16, -.14, .2], [-106, -14, -20, .26, 1], [-85, 1, -24, -.14, .2], [-98, 20, -28, .24, 1], [-78, 26, -32, -.14, .2], [-84, 50, -36, .22, 1], [-64, 46, -42, -.12, .2], [-62, 68, -48, .20, .9], [-44, 58, -56, -.10, .2], [-34, 74, -60, .16, .8]],
    LD = [[74, -36, -8, 0], [95, -26, -16, .22, 1], [84, -12, -18, -.12, .2], [101, 4, -22, .26, 1], [82, 14, -26, -.12, .2], [91, 36, -32, .24, 1], [73, 36, -36, -.12, .2], [76, 60, -42, .22, 1], [55, 54, -50, -.10, .2], [49, 74, -56, .18, .9], [30, 62, -62, -.1, .2]];
  const L = LE.map(p => { const q = H(p[0], p[1], p[2], p[4]); return [q[0], q[1], -p[3]]; }), R = LD.map((p, i) => { const q = H(p[0], p[1], p[2], p[4]); return [q[0], q[1], i < LD.length - 1 ? -LD[i + 1][3] : 0]; }).reverse();
  const nuca = curvas(L.concat([[...H(0, 60, -66, .2).slice(0, 2), .1]], R));
  contorno(nuca, 7, 1); pinta(nuca, COR.cab[1]); dentro(nuca, () => { for (const [a, b, c, d, k] of [[-76, -36, -95, -42, 2], [-78, -16, -100, -13, 2], [-76, 8, -92, 19, 2], [-70, 30, -80, 47, 2], [76, -28, 92, -23, 0], [77, -4, 97, 4, 0], [74, 20, 87, 34, 0], [66, 42, 72, 57, 0]]) risca([H(a, b, -20, .2), H((a + c) / 2, (b + d) / 2 - 4, -24, .6), H(c, d, -26, 1)], [0, 4.5, 0], COR.cab[k]); });
  return { pinta, risca, contorno, dentro, faixa, Q, F, H, cap, arco, orla, yaw, S };
}
function contornoCara(K) { const { Q, yaw } = K, c = cos(yaw), s = sin(yaw), P = l => NIV.map(([y, w, d, z]) => { const h = hyp(w * c, d * s) || 1; return Q(l * w * (w * c / h), y, z + l * d * (d * s / h)); }); return forma(P(-1).concat(P(1).reverse())); }
function orelha(g, K, s) { const { pinta, risca, contorno, dentro, Q } = K, o = (x, y, z) => Q(s * (69 + x), 4 + y, z - 4), or = forma([o(0, -8, 7), o(7, -17, -2), o(14, -13, -15), o(14.5, 2, -19), o(10, 15, -13), o(5, 27, -4), o(-1, 24, 4), o(-3, 8, 7)]); contorno(or, 6); pinta(or, COR.pele[1]);
  dentro(or, () => { pinta(forma([o(3, -8, 0), o(10, -9, -12), o(10, 3, -14), o(5, 13, -8), o(1, 12, -1)]), COR.pele[0]); risca([o(2, -9, 0), o(9.5, -11, -11), o(11, 0, -15), o(6, 11, -10)], [0, 2.6, 2.4, 0], '#5E2C17'); risca([o(3, 3, -3), o(6.5, 1, -9), o(4, 9, -7)], [0, 2.4, 0], '#5E2C17'); }); }
function rosto(g, K, f) {
  const { pinta, risca, contorno, dentro, faixa, Q, F, yaw } = K, perto = yaw < 0 ? 1 : -1, traz = abs(yaw) > .1;
  // 2. a orelha do lado de lá fica atrás da cara; a do lado de cá, por cima
  for (const s of [-1, 1]) if (!traz || s !== perto) orelha(g, K, s);
  // 3. cara: maçãs do rosto, maxilar e queixo marcados
  const cara = contornoCara(K), W = y => nivel(y)[0]; contorno(cara, 7); pinta(cara, COR.pele[1]);
  dentro(cara, () => {
    const S = (k, y) => F(W(y) * k, y); pinta(forma([S(.98, -60), S(.86, -30), S(.8, -6), S(.86, 13), S(.74, 30), S(.62, 46), S(.6, 62), S(.5, 76), S(.12, 90), Q(6, 112, 56), Q(90, 110, 30), Q(110, 20, 0), Q(100, -66, 0)]), COR.pele[0]);
    faixa(cara, 4, -2, COR.pele[2]);
    pinta(forma([Q(-90, -90, 10), F(-70, -20), F(-54, -30), F(-28, -35), F(0, -36.5), F(28, -35), F(54, -29), F(70, -18), Q(92, -90, 0)]), COR.pele[0]);
  });
  if (traz) orelha(g, K, perto);
  // 4. nariz: a sombra de um lado, a aresta do lado de lá e a ponta
  const n = yaw < 0 ? -1 : 1, linha = '#5E2C17', q = clamp((abs(yaw) - .06) / .2, 0, 1); pinta(forma([F(2.5, 13, 7), F(6.5, 26, 11), F(9.5, 36, 6), F(4, 40, 13), F(1.5, 33, 19), F(1, 22, 13)]), COR.pele[0]); pinta(forma([F(-3.5, 25, 14), F(-.8, 20, 13), F(.4, 31, 19), F(-2.6, 33.5, 18)]), COR.pele[2]);
  if (q > 0) risca([F(n * 7.5, 4, 1), F(n * 6, 17, 8), F(n * 5.5, 28, 15), F(n * 5, 35, 18), F(n * 1, 39.5, 17)], [0, 1.8 * q, 2.8 * q, 3.4 * q, .6], linha);
  risca([F(-n * 1, 39.5, 17), F(-n * 4.5, 40, 12), F(-n * 8, 37.5, 6)], [q > 0 ? 1 : 2.6, 2.8, 0], linha); if (q < 1) risca([F(n * 1, 39.5, 17), F(n * 4.5, 39.6, 12)], [2.6 * (1 - q), 0], linha);
  for (const s of [-1, 1]) olho(g, K, f, s);
  boca(g, K, f);
}
// 5. olhos: amêndoa, pálpebra de cima cheia, íris roxa meio coberta. Quem lhes dá a expressão são as sobrancelhas
function olho(g, K, f, s) {
  const { pinta, risca, dentro, F } = K, i = s < 0 ? 0 : 1, a = f.olho[i], h = suave((f.rir - .3) / .4), E = (x, y) => F(s * x, y);
  const X = [17, 24, 34, 44.5, 53], C = [6, -3, -8, -7.2, 0], B = [6.6, 10, 10.8, 7.8, 1.2], fe = [7, 9.6, 10.4, 8, 3], ri = [8, 1, -4, -1.2, 6];   // cima, baixo, fechado, a rir
  const cy = X.map((_, k) => lerp(lerp(fe[k], C[k] - max(0, a - 1) * [0, 14, 20, 16, 4][k], min(1, a)), ri[k], h)), cima = X.map((x, k) => E(x, cy[k])), baixo = X.map((x, k) => E(x, lerp(lerp(fe[k], B[k] + max(0, a - 1) * [0, 6, 8, 6, 0][k], min(1, a * 1.4)), ri[k] + 1, h))), aberto = a * (1 - h), pele = '#5E2C17';
  if (aberto > .12) { const c = forma([[...cima[0], 1], cima[1], cima[2], cima[3], [...cima[4], 1], baixo[3], baixo[2], baixo[1]]); pinta(c, '#F6F2FB'); dentro(c, () => {
      const ix = 35 + f.olhar[0] * 9.5 * s, iy = .8 + f.olhar[1] * 5, [cx, y0] = E(ix, iy), l = E(ix - 11, iy), r = E(ix + 11, iy), rx = hyp(r[0] - l[0], r[1] - l[1]) / 2 * .8, ry = 9.8 * HE; g.save(); g.translate(cx, y0); g.rotate(Math.atan2(r[1] - l[1], r[0] - l[0]) + (s < 0 ? PI : 0));
      const el = (x, y, a, b, cor) => { g.beginPath(); g.ellipse(x, y, a, b, 0, 0, 7); g.fillStyle = cor; g.fill(); };
      el(0, 0, rx + 1.3, ry + 1.3, T); el(0, 0, rx, ry, COR.iris[0]); el(0, ry * .3, rx * .84, ry * .66, COR.iris[1]); el(0, ry * .66, rx * .5, ry * .26, COR.iris[2]); el(0, 0, rx * .42, ry * .46, T); el(-rx * .36, -ry * .4, rx * .3, ry * .27, '#fff'); el(rx * .42, ry * .36, rx * .15, ry * .13, '#fff'); g.restore();
      pinta(forma([E(12, -26), E(60, -26)].concat(X.map((x, k) => E(x, cy[k] + 4.2)).reverse())), 'rgba(34,16,70,.42)'); }); }
  // pálpebra de cima: fina no canto de dentro, cheia no de fora, com uma ponta curta
  risca([E(13.5, cy[0] + .8), cima[0], cima[1], cima[2], cima[3], cima[4], E(56, cy[4] - .6)], h > .5 || aberto < .15 ? [0, 2.4, 4.2, 5, 4.6, 3, 0] : [0, 1.8, 4, 5, 4.8, 3.4, 0]);
  if (aberto > .3) { risca([baixo[4], baixo[3], baixo[2], E(27, 11.8)], [1, 1.8, 1.2, 0], pele); risca([E(26, cy[1] - 6), E(36, cy[2] - 5.4), E(50, cy[3] - 4.4)], [0, 1.6, 0], pele); }
  const b = f.sobr[i], ang = f.sobA[i], S = (x, y, c) => [...E(x, y - b * 8 + ang * (36 - x) * .3), c]; pinta(forma([S(12, -13.5, 1), S(11.5, -21.5, 1), S(28, -27.5), S(45, -30.5), S(56, -27), S(65, -17.5, 1), S(53, -21.6), S(42, -22.6), S(27, -18.6)]), '#1A1012');
}
function boca(g, K, f) {
  const { pinta, risca, dentro, F } = K, b = f.boca, w = b.w, y = 60 + (b.y || 0), t = b.t || 0, U = (x, dy, k) => { const p = F(x + (b.x || 0), y + dy + x * t); return k ? [...p, 1] : p; }, pele = '#5E2C17';
  if (b.a < .06) { risca([U(-w, -b.c * 6), U(-w * .55, b.c * 1.4), U(0, b.c * 2.6), U(w * .55, b.c * 1.2), U(w, -b.c * 6.5)], [1.2, 3, 2.6, 3.2, 1.4]); if (b.c > .2) { risca([U(w + 1.5, -b.c * 8 - 4), U(w + 3.5, -b.c * 6), U(w + 1, -b.c * 3)], [0, 2.4, 0], pele); } risca([U(-6, 11), U(0, 12.2), U(6, 11)], [0, 2.2, 0], pele); return; }
  const h = b.a * 27, r = b.r || 0, d = b.g || 0, cima = [U(-w, -b.c * 7, r <= .5), U(-w * .55, -b.c * 1 - r * 4), U(0, b.c * 1.6 - r * 7), U(w * .55, -b.c * 1 - r * 4), U(w, -b.c * 7.6, r <= .5)], baixo = [U(w * .8, h * .42), U(w * .42, h * .9), U(0, h), U(-w * .42, h * .9), U(-w * .8, h * .42)];
  const c = forma(cima.concat(baixo)); g.strokeStyle = T; g.lineWidth = 5; g.lineJoin = 'round'; g.stroke(c); pinta(c, '#3E0E1F'); dentro(c, () => { if (h > 9 && d < .7) pinta(forma([U(-w * .5, h * .74), U(0, h * .6), U(w * .5, h * .74), U(w * .5, h * 1.3), U(-w * .5, h * 1.3)]), '#D9566B'); if (b.d !== 0) { const l = lerp(min(h * .42, 7.5), h + 6, d); pinta(forma([U(-w * 1.1, -16), U(-w * 1.02, -b.c * 7 + l * .7), U(-w * .5, l), U(0, l + 1.4), U(w * .5, l), U(w * 1.02, -b.c * 7 + l * .7), U(w * 1.1, -16)]), '#FBF7F2'); if (d > .5) { risca([U(-w * .86, -b.c * 2 + h * .2), U(-w * .4, h * .5), U(0, h * .56), U(w * .4, h * .5), U(w * .86, -b.c * 2 + h * .2)], [0, 1.6, 1.8, 1.6, 0], '#B7A9B4'); } } });
  if (h > 5) risca([U(-7, h + 8), U(0, h + 9.2), U(7, h + 8)], [0, 2.2, 0], pele); if (b.c > .5) { risca([U(-w - 2, -b.c * 9 - 3), U(-w - 4, -b.c * 6.5), U(-w - 2, -b.c * 3)], [0, 2.4, 0], pele); risca([U(w + 2, -b.c * 9.6 - 3), U(w + 4, -b.c * 7), U(w + 2, -b.c * 3.6)], [0, 2.4, 0], pele); }
}
function topo(g, K, f) {
  const { pinta, risca, contorno, dentro, faixa, Q, F, H, cap, arco, yaw } = K, v0 = -PI / 2 - yaw, v1 = PI / 2 - yaw, perto = yaw < 0 ? 1 : -1;
  // 6. madeixas que saem por baixo do boné: curtas nas têmporas e duas pontas soltas na testa
  const M = (s, L) => { const cu = s !== perto ? max(0, abs(yaw) - .38) * 46 : 0, c = curvas(L.map(p => { const q = H(s * p[0], p[1] > -45 ? max(-46, p[1] - cu * (p[2] > 34 ? 1 : .4)) : p[1], p[2], p[4] || 0); return [q[0], q[1], p[3] * s]; })); contorno(c, 5.5, 1); return c; };
  const mechas = [[-1, [[74, -50, 8, 0], [79, -14, 6, -.10, .3], [70, 16, 14, -.14, .7], [66, -6, 26, -.10, .3], [57, 1, 40, -.16, .6], [58, -20, 42, -.12, .2], [50, -52, 50, 0]]], [1, [[74, -50, 8, 0], [79, -12, 6, -.10, .3], [71, 20, 14, -.14, .7], [66, -4, 26, -.10, .3], [60, 6, 36, -.14, .6], [58, -20, 42, -.12, .2], [52, -52, 48, 0]]],
    [-1, [[55, -54, 46, 0], [52, -32, 52, .06, .2], [43, -14, 62, -.18, .9], [43, -32, 62, -.10, .3], [30, -22, 70, -.2, .8], [32, -38, 70, -.10, .2], [28, -56, 68, 0]]], [1, [[56, -54, 46, 0], [54, -32, 50, .06, .2], [46, -15, 58, -.18, .9], [45, -34, 60, -.10, .3], [38, -56, 64, 0]]]].map(([s, L]) => M(s, L));
  mechas.forEach(c => { pinta(c, COR.cab[1]); faixa(c, -3, -3, COR.cab[0]); });
  risca([H(-73, -44, 10), H(-75, -16, 9, .3), H(-71, 4, 14, .6)], [0, 4.5, 0], COR.cab[2]); risca([H(-50, -50, 52), H(-49, -34, 56, .3), H(-45, -21, 62, .7)], [0, 3.6, 0], COR.cab[2]); risca([H(72, -44, 10), H(74, -14, 9, .3), H(71, 8, 14, .6)], [0, 3, 0], COR.cab[2]); risca([H(-38, -46, 66), H(-37, -34, 67, .3), H(-33, -26, 70, .6)], [0, 3, 0], COR.cab[2]);
  // 7. boné
  const lad = (a, n = 7) => Array.from({ length: n }, (_, i) => cap(a, i / n)), bone = forma([[...cap(v0, 0), 1]].concat(lad(v0).slice(1), [cap(0, 1)], lad(v1).reverse().slice(0, -1), [[...cap(v1, 0), 1]], arco(v1, v0, 0, 10).slice(1, -1)));
  contorno(bone, 7.5); pinta(bone, COR.bone[1]); faixa(bone, -4, -1, COR.bone[2]);
  dentro(bone, () => {
    pinta(forma(lad(lerp(v0, v1, .68)).concat([cap(0, 1)], lad(v1).reverse().map(p => [p[0] - 4, p[1]]))), COR.bone[0]);
    risca([cap(lerp(v0, v1, .1), .24), cap(lerp(v0, v1, .15), .5), cap(lerp(v0, v1, .26), .76)], [0, 9, 0], COR.bone[2]);
    for (const a of [-PI / 3, PI / 3, -PI * .72, PI * .72, PI]) if (a > v0 && a < v1 || a - 2 * PI > v0) { risca([.02, .25, .5, .75, 1].map(v => cap(a, v)), [2.6, 2.6, 2.2, 1.8, 1]); risca([.06, .3, .55, .8].map(v => cap(a - .045, v)), [1.2, 1.2, 1], COR.bone[2]); }
    // a janela da tira, com o cabelo a ver-se
    const A = .43, jan = forma([[...cap(-A, .16), 1], cap(-A * .97, .29), cap(-A * .68, .43), cap(0, .5), cap(A * .68, .43), cap(A * .97, .29), [...cap(A, .16), 1]]); pinta(jan, COR.cab[0]); dentro(jan, () => { for (const k of [-.3, -.17, -.02, .14, .29]) risca([cap(k * 1.35, .12), cap(k * 1.1, .28), cap(k * .7, .46)], [0, 6, 0], k < 0 ? COR.cab[2] : COR.cab[1]); }); g.lineWidth = 4.5; g.strokeStyle = T; g.stroke(jan); risca(arco(-A * 1.12, A * 1.12, .565, 6), [0, 2, 0], COR.bone[2]);
    for (const a of [-.95, .95]) { const p = cap(a, .55); g.beginPath(); g.ellipse(p[0], p[1], 3, 2.4, 0, 0, 7); g.lineWidth = 1.8; g.strokeStyle = COR.bone[2]; g.stroke(); g.fillStyle = T; g.fill(); }
  });
  const A = .52, tira = forma([[...cap(-A, .0), 1], ...arco(-A, A, .165, 6).map((p, i, l) => i === 0 || i === l.length - 1 ? [...p, 1] : p), [...cap(A, .0), 1], ...arco(A, -A, .0, 6).slice(1, -1)]); contorno(tira, 4.5); pinta(tira, COR.bone[0]); risca(arco(-A * .92, A * .92, .14, 6), [0, 2, 0], COR.bone[2]); for (const k of [-.3, -.18, -.06, .06, .18, .3]) { const p = cap(k * 1.2, .075); g.beginPath(); g.ellipse(p[0], p[1], 2.4, 2, 0, 0, 7); g.fillStyle = COR.bone[2]; g.fill(); }
  risca(arco(v0, v1, 0, 9), [4, 4, 4]); risca(arco(v0 + .05, -A, .05, 4), [0, 1.8, 1.8], COR.bone[2]); risca(arco(A, v1 - .05, .05, 4), [1.8, 1.8, 0], COR.bone[2]);
  const bt = cap(0, 1); g.beginPath(); g.ellipse(bt[0], bt[1] + 1, 9.5, 4.4, 0, 0, 7); g.lineWidth = 5; g.strokeStyle = T; g.stroke(); g.fillStyle = COR.bone[2]; g.fill();
}
// 8. brinco: uma placa roxa pendurada no lóbulo, com o seu próprio peso
function brinco(g, K, an) { const { Q, yaw } = K; if (yaw > .3) return; const p = Q(73, 30, -8); g.save(); g.translate(p[0], p[1]); g.scale(HE, HE); g.rotate(an); g.lineCap = 'round'; g.strokeStyle = T; g.lineWidth = 6; g.beginPath(); g.ellipse(0, 5, 3.4, 6, 0, 0, 7); g.stroke(); g.strokeStyle = COR.prata[1]; g.lineWidth = 2.6; g.stroke();
  g.beginPath(); g.rect(-9.5, 12, 19, 40); g.lineWidth = 5.5; g.strokeStyle = T; g.lineJoin = 'round'; g.stroke(); g.fillStyle = COR.tee[1]; g.fill(); g.save(); g.clip(); g.fillStyle = COR.tee[2]; g.fillRect(-10, 34, 20, 20); g.fillStyle = COR.tee[0]; for (const [x, l] of [[-7, 40], [-3.5, 45], [0, 50], [3.5, 45], [7, 40]]) { g.beginPath(); g.moveTo(x - 2.4, 24); g.lineTo(x + 2.4, 24); g.lineTo(x * 1.2, l); g.fill(); } g.restore(); g.beginPath(); g.arc(0, 23, 5.4, 0, 7); g.fillStyle = '#B04BFF'; g.fill(); g.lineWidth = 2.4; g.strokeStyle = '#E8794A'; g.stroke(); g.restore(); }
