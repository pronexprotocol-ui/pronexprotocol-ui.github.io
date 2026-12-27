/* a cabeça: um volume a sério (secções por altura), por isso o queixo, a maçã do rosto e a orelha mudam de sítio certos quando ele roda */
const HE = .86;   // tamanho da cabeça em relação ao corpo
// altura, meia largura, profundidade à frente, centro
const NIV = [[-66, 68, 70, -2], [-34, 71, 75, -2], [-8, 69.5, 69, -2], [12, 69, 72, 0], [33, 64.5, 67, 5], [52, 56.5, 56, 14], [68, 43, 43, 28], [82, 27.5, 29, 41], [91.5, 15, 18, 50], [96.5, 5.5, 10, 56]];
function nivel(y) { let i = 0; while (i < NIV.length - 2 && y > NIV[i + 1][0]) i++; const a = NIV[i], b = NIV[i + 1], k = clamp((y - a[0]) / (b[0] - a[0]), 0, 1); return [lerp(a[1], b[1], k), lerp(a[2], b[2], k), lerp(a[3], b[3], k)]; }
function faceZ(x, y) { const [w, d, z] = nivel(y), u = min(.985, abs(x) / w); return z + d * Math.pow(1 - Math.pow(u, 2.3), 1 / 2.3); }
function cabeca(g, M, C, f, mola, desenha = 1) {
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
  if (desenha) { contorno(pala, 7); pinta(pala, COR.bone[1]); faixa(pala, -2, -6, COR.bone[0]); faixa(pala, 0, 3.5, COR.bone[2]); }
  // cabelo curto e desalinhado: cada madeixa sai da borda do boné e vira para fora
  const LE = [[-74, -40, -8, 0], [-99, -45, -14, .26, 1], [-84, -24, -16, -.14, .2], [-106, -14, -20, .26, 1], [-85, 1, -24, -.14, .2], [-98, 20, -28, .24, 1], [-78, 26, -32, -.14, .2], [-84, 50, -36, .22, 1], [-64, 46, -42, -.12, .2], [-62, 68, -48, .20, .9], [-44, 58, -56, -.10, .2], [-34, 74, -60, .16, .8]],
    LD = [[74, -36, -8, 0], [95, -26, -16, .22, 1], [84, -12, -18, -.12, .2], [101, 4, -22, .26, 1], [82, 14, -26, -.12, .2], [91, 36, -32, .24, 1], [73, 36, -36, -.12, .2], [76, 60, -42, .22, 1], [55, 54, -50, -.10, .2], [49, 74, -56, .18, .9], [30, 62, -62, -.1, .2]];
  const L = LE.map(p => { const q = H(p[0], p[1], p[2], p[4]); return [q[0], q[1], -p[3]]; }), R = LD.map((p, i) => { const q = H(p[0], p[1], p[2], p[4]); return [q[0], q[1], i < LD.length - 1 ? -LD[i + 1][3] : 0]; }).reverse();
  const nuca = curvas(L.concat([[...H(0, 60, -66, .2).slice(0, 2), .1]], R));
  if (desenha) { contorno(nuca, 7, 1); pinta(nuca, COR.cab[1]); dentro(nuca, () => { for (const [a, b, c, d, k] of [[-76, -36, -95, -42, 2], [-78, -16, -100, -13, 2], [-76, 8, -92, 19, 2], [-70, 30, -80, 47, 2], [76, -28, 92, -23, 0], [77, -4, 97, 4, 0], [74, 20, 87, 34, 0], [66, 42, 72, 57, 0]]) risca([H(a, b, -20, .2), H((a + c) / 2, (b + d) / 2 - 4, -24, .6), H(c, d, -26, 1)], [0, 4.5, 0], COR.cab[k]); }); }
  return { pinta, risca, contorno, dentro, faixa, Q, F, H, cap, arco, orla, yaw, S, nuca };
}
// uma madeixa que pertence ao cabelo de trás: o contorno fica só sobre a pele e por fora da silhueta; onde o cabelo toca no cabelo não há linha
function une(g, K, c, w, tras) { const fora = new Path2D(); fora.rect(-3000, -3000, 6000, 6000); fora.addPath(tras); g.save(); g.clip(fora, 'evenodd'); K.contorno(c, w, 1); g.restore(); g.save(); g.clip(contornoCara(K)); K.contorno(c, w, 1); g.restore(); }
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
// 5. olhos: grandes e abertos, altos como largos, com os dois cantos à mesma altura e o canto de fora a direito. Sem bico para o lado: nunca parecem puxados
function olho(g, K, f, s) {
  const { pinta, risca, dentro, F } = K, i = s < 0 ? 0 : 1, a = f.olho[i], h = suave((f.rir - .3) / .4), E = (x, y) => F(s * x, y);
  const X = [15.5, 20.5, 32.5, 44.5, 50.5], C = [2.6, -6.6, -11.6, -9.4, -.6], B = [5.6, 9.6, 11.2, 9.8, 5.2], fe = [7.6, 10.4, 11.8, 10.6, 7.8], ri = [6.6, -1.4, -5.6, -1.6, 6.4];   // cima, baixo, fechado, a rir
  const cy = X.map((_, k) => lerp(lerp(fe[k], C[k] - max(0, a - 1) * [0, 14, 20, 16, 4][k], min(1, a)), ri[k], h)), by = X.map((_, k) => lerp(lerp(fe[k], B[k] + max(0, a - 1) * [0, 6, 8, 6, 0][k], min(1, a * 1.4)), ri[k] + 1, h)), cima = X.map((x, k) => E(x, cy[k])), baixo = X.map((x, k) => E(x, by[k])), aberto = a * (1 - h), pele = '#5E2C17';
  if (aberto > .12) { const c = forma([cima[0], cima[1], cima[2], cima[3], cima[4], baixo[4], baixo[3], baixo[2], baixo[1], baixo[0]]); pinta(c, '#F7F4FB'); dentro(c, () => {
      const ix = 33 + f.olhar[0] * 7.5 * s, iy = -1.4 + f.olhar[1] * 5, [cx, y0] = E(ix, iy), l = E(ix - 10.6, iy), r = E(ix + 10.6, iy), rx = hyp(r[0] - l[0], r[1] - l[1]) / 2 * .98, ry = 12.4 * HE; g.save(); g.translate(cx, y0); g.rotate(Math.atan2(r[1] - l[1], r[0] - l[0]) + (s < 0 ? PI : 0));
      const el = (x, y, a, b, cor) => { g.beginPath(); g.ellipse(x, y, a, b, 0, 0, 7); g.fillStyle = cor; g.fill(); };
      el(0, 0, rx + 1.1, ry + 1.1, T); el(0, 0, rx, ry, COR.iris[0]); el(0, ry * .16, rx * .88, ry * .8, COR.iris[1]); el(0, ry * .5, rx * .66, ry * .42, COR.iris[2]);
      g.lineCap = 'round'; g.lineWidth = .9; for (let k = 0; k < 14; k++) { const q = .25 + k / 13 * 2.64; g.beginPath(); g.moveTo(cos(q) * rx * .5, sin(q) * ry * .5); g.lineTo(cos(q) * rx * .86, sin(q) * ry * .86); g.strokeStyle = k % 2 ? COR.iris[0] : COR.iris[2]; g.globalAlpha = .55; g.stroke(); } g.globalAlpha = 1;
      el(0, 0, rx * .43, ry * .45, T); el(-rx * .36, -ry * .36, rx * .27, ry * .22, '#fff'); el(rx * .42, ry * .44, rx * .12, ry * .1, 'rgba(255,255,255,.85)'); g.restore();
      pinta(forma([E(9, -34), E(60, -34)].concat(X.map((x, k) => E(x, cy[k] + 4.6)).reverse())), 'rgba(24,18,60,.34)'); pinta(forma([E(10, 6), E(14, 1.5), E(19, 3), E(18, 8)]), '#E9A48C'); }); }
  // pestana de cima: um arco cheio que desce a direito no canto de fora; a de baixo é curta e só ao meio
  const ab = h > .5 || aberto < .15; risca(ab ? [E(14, cy[0] + 1), cima[1], cima[2], cima[3], E(52, cy[4] + 1)] : [E(14.6, cy[0] + 3), cima[0], cima[1], cima[2], cima[3], cima[4], E(51.4, cy[4] + 4.6)], ab ? [0, 3.6, 4.8, 3.6, 0] : [0, 2.2, 4.6, 5.8, 6, 5, 0]);
  if (aberto > .3) { risca([E(45.5, by[3] + .2), baixo[2], E(23, by[1] + .9)], [.8, 2.4, 0], '#3A1A10'); risca([E(18, cy[1] - 4.6), E(33, cy[2] - 5.6), E(47, cy[3] - 5)], [0, 2, 0], pele); risca([E(17, by[1] + 4.4), E(24, by[2] + 4.6), E(32, by[2] + 4.4)], [0, 1.2, 0], COR.pele[0]); }
  // sobrancelhas: um arco calmo, quase à mesma altura nas duas pontas
  const b = f.sobr[i], ang = f.sobA[i], S = (x, y, c) => [...E(x, y - b * 7 + ang * (36 - x) * .3), c]; pinta(forma([S(12.5, -21, 1), S(12, -27.6, 1), S(27, -31.4), S(43, -32.8), S(55, -30), S(65, -22.4, 1), S(53, -25.8), S(41, -27.2), S(26, -25.4)]), '#1A1012');
}
// boca: larga e baixa. A linha de cima é quase direita, a de baixo é chata a meio e sobe a direito para os cantos: nunca um «U»
function boca(g, K, f) {
  const { pinta, risca, dentro, F } = K, b = f.boca, r = b.r || 0, w = b.w * lerp(1.2, 1, r), y = 58.5 + (b.y || 0), t = (b.t || 0) - .04 * max(0, b.c), U = (x, dy, k) => { const p = F(x + (b.x || 0) + 1.5, y + dy + x * t); return k ? [...p, 1] : p; }, pele = '#5E2C17', v = b.c;
  if (b.a < .06) { risca([U(-w, -v * 1.6), U(-w * .6, v * .4), U(0, v * .7), U(w * .6, v * .1), U(w, -v * 2.8)], [1.2, 2.8, 2.6, 3, 1.4]); if (v > .2) { risca([U(w - 1.4, -v * 5), U(w + 1.6, -v * 3), U(w + .8, -v * .6)], [0, 3, 0], T); } risca([U(-6, 11.4), U(0, 12.4), U(6, 11.4)], [0, 2.2, 0], pele); return; }
  const h = b.a * lerp(20.5, 24, r), d = b.g || 0, k = r <= .5, cima = [U(-w, -v * 2.4, k), U(-w * .55, -v * .5 - r * 4), U(0, v * .3 - r * 6.5), U(w * .55, -v * .9 - r * 4), U(w, -v * 3.6, k)], q = lerp(.86, .8, r), baixo = [U(w * q, h * .42 - v * 1.2), U(w * .6, h * .9), U(w * .22, h), U(-w * .22, h), U(-w * .6, h * .92), U(-w * q, h * .46 - v * .8)];
  const c = r > .6 ? forma(Array.from({ length: 12 }, (_, i) => { const e = i / 12 * 2 * PI; return U(cos(e) * w * .92, h * .36 + sin(e) * h * (sin(e) > 0 ? .72 : .66)); })) : forma(cima.concat(baixo)); g.strokeStyle = T; g.lineWidth = 4.6; g.lineJoin = 'round'; g.stroke(c); pinta(c, '#3E0E1F'); dentro(c, () => {
    if (h > 8.5 && d < .7) { pinta(forma([U(-w * .6, h * .84), U(-w * .24, h * .64), U(w * .26, h * .64), U(w * .62, h * .84), U(w * .5, h * 1.4), U(-w * .5, h * 1.4)]), '#D9566B'); if (h > 15 && r < .4) pinta(forma([U(-w * .8, h * .88), U(0, h * .95), U(w * .8, h * .88), U(w * .7, h * 1.4), U(-w * .7, h * 1.4)]), '#EFE7E4'); }
    if (b.d !== 0) { const l = lerp(min(h * .4, 6.6), h + 6, d); pinta(forma([U(-w * 1.1, -18), U(-w * 1.04, -v * 2 + l * .8), U(-w * .5, l), U(0, l * 1.02), U(w * .5, l * .98), U(w * 1.04, -v * 3 + l * .78), U(w * 1.1, -18)]), '#FBF8F4'); if (d > .5) { risca([U(-w * .92, h * .3), U(-w * .45, h * .48), U(0, h * .52), U(w * .45, h * .46), U(w * .94, h * .22)], [0, 1.5, 1.8, 1.5, 0], '#B0A4AE'); for (const x of [-.62, -.38, -.13, .13, .38, .62]) risca([U(w * x, -h * .02), U(w * x * 1.01, h * .44)], [0, 1, 0], '#D8CED2'); risca([U(-w * .7, h * .9), U(0, h * .97), U(w * .7, h * .88)], [0, 2.4, 0], '#DCD0D3'); } } });
  if (v > .3 && r < .5) { risca([U(-w + .4, -v * 4.8), U(-w - 2, -v * 2.4), U(-w - .5, v * .4)], [0, 2.6, 0], T); risca([U(w - .4, -v * 6.6), U(w + 2.4, -v * 3.8), U(w + .8, -v * .6)], [0, 3, 0], T); }
  if (h > 5) risca([U(-7, h + 7.4), U(0, h + 8.4), U(7, h + 7.2)], [0, 2.2, 0], pele);
}
function topo(g, K, f) {
  const { pinta, risca, contorno, dentro, faixa, Q, F, H, cap, arco, yaw } = K, v0 = -PI / 2 - yaw, v1 = PI / 2 - yaw, perto = yaw < 0 ? 1 : -1;
  // 6. madeixas que saem por baixo do boné: curtas nas têmporas e duas pontas soltas na testa
  const M = (s, L) => { const cu = s !== perto ? max(0, abs(yaw) - .38) * 46 : 0, c = curvas(L.map(p => { const q = H(s * p[0], p[1] > -45 ? max(-46, p[1] - cu * (p[2] > 34 ? 1 : .4)) : p[1], p[2], p[4] || 0); return [q[0], q[1], p[3] * s]; })); return c; };
  const mechas = [[-1, [[74, -50, 8, 0], [79, -14, 6, -.10, .3], [71, 14, 12, -.14, .7], [68, -10, 24, -.10, .3], [63, -9, 32, -.16, .6], [61, -28, 38, -.12, .2], [53, -52, 48, 0]]], [1, [[74, -50, 8, 0], [79, -12, 6, -.10, .3], [72, 18, 12, -.14, .7], [68, -8, 24, -.10, .3], [64, -5, 31, -.14, .6], [61, -28, 38, -.12, .2], [54, -52, 46, 0]]],
    [-1, [[57, -54, 44, 0], [55, -38, 49, .06, .2], [48, -25, 58, -.18, .9], [46, -38, 60, -.10, .3], [34, -31, 68, -.2, .8], [35, -42, 68, -.10, .2], [31, -56, 66, 0]]], [1, [[58, -54, 44, 0], [56, -38, 48, .06, .2], [50, -25, 56, -.18, .9], [48, -40, 58, -.10, .3], [41, -56, 62, 0]]]].map(([s, L]) => M(s, L));
  mechas.forEach(c => une(g, K, c, 5, K.nuca)); mechas.forEach(c => pinta(c, COR.cab[1])); mechas.slice(2).forEach(c => faixa(c, -3, -3, COR.cab[0]));
  for (const s of [-1, 1]) for (const [a, b, k] of [[-46, -20, 2], [-40, 0, 0], [-34, 12, 2]]) risca([H(s * 77, a, 6), H(s * (82 + k), (a + b) / 2, -2, .4), H(s * (84 + k * 2), b, -10, .8)], [0, 2.6, 0], COR.cab[k]);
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
