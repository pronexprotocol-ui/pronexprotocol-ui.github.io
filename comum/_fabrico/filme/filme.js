/* PRONEX · os filmes: boas-vindas (cerca de 1 minuto) e o anúncio de cada matéria (14 s). Cada fotograma depende só do tempo.
   O mundo é um vale de cristal comprido: cada cena é um sítio desse vale e o Nex voa de uma para a outra. */
(function () {
  const { Quadro, poe, E, cl, mix, ac, rgba, hx, G } = CENA, X = PX3, m = X.mul;
  const IMG = {}; const img = async (n, src) => IMG[n] || (IMG[n] = await new Promise((ok, mal) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => mal(new Error('falta ' + src)); i.src = src; }));
  const s01 = (t, a, b) => E.suave((t - a) / (b - a)), rc = (g, x, y, w, h, r) => { g.beginPath(); g.roundRect(x, y, w, h, r); };
  const misto = (A, B, k) => A.map((c, i) => { const p = hx(c), q = hx(B[i]); return '#' + p.map((x, j) => Math.round(mix(x, q[j], k) * 255).toString(16).padStart(2, '0')).join(''); });
  /* ---------- telemóvel em perspetiva: rodado no eixo vertical, desenhado em tiras ---------- */
  const off = document.createElement('canvas'); off.width = 640; off.height = 1290; const og = off.getContext('2d');
  function tel(g, o) { // o: a, b (imagens), k (0..1 passagem de a para b), modo 'lado'|'troca', cx, cy, h, yaw, alfa, dedo [u,v,força]
    const W = off.width, H = off.height, B = 15, sx = B, sy = B, sw = W - 2 * B, sh = H - 2 * B; og.clearRect(0, 0, W, H);
    const c = og.createLinearGradient(0, 0, W, H); c.addColorStop(0, '#5A66C8'); c.addColorStop(.3, '#1A1F4E'); c.addColorStop(.7, '#141842'); c.addColorStop(1, '#6A54D8'); og.fillStyle = c; rc(og, 0, 0, W, H, 78); og.fill(); og.fillStyle = '#05060F'; rc(og, 5, 5, W - 10, H - 10, 73); og.fill();
    og.save(); rc(og, sx, sy, sw, sh, 64); og.clip(); og.fillStyle = '#080A18'; og.fillRect(0, 0, W, H); const k = cl(o.k || 0), ds = (i, x, a) => { if (!i || a <= 0) return; og.globalAlpha = a; og.drawImage(i, sx + x, sy, sw, sw * i.height / i.width); og.globalAlpha = 1; };
    if (o.b && k > 0) { if (o.modo === 'lado') { ds(o.a, -sw * k * .32, 1); og.fillStyle = `rgba(5,6,20,${.5 * k})`; og.fillRect(0, 0, W, H); og.save(); og.shadowColor = 'rgba(0,0,0,.6)'; og.shadowBlur = 40; ds(o.b, sw * (1 - k), 1); og.restore(); } else { ds(o.a, 0, 1); ds(o.b, 0, k); } } else ds(o.a, 0, 1);
    if (o.dedo && o.dedo[2] > 0) { const [u, v, f] = o.dedo, x = sx + u * sw, y = sy + v * sh, r = 34 + (1 - f) * 60; og.globalAlpha = f * .85; og.fillStyle = 'rgba(255,255,255,.5)'; og.beginPath(); og.arc(x, y, r * .62, 0, 7); og.fill(); og.lineWidth = 5; og.strokeStyle = '#fff'; og.beginPath(); og.arc(x, y, r, 0, 7); og.stroke(); og.globalAlpha = 1; }
    const lz = og.createLinearGradient(-W * .2 + (o.yaw || 0) * 9, 0, W * .8 + (o.yaw || 0) * 9, H * .7); lz.addColorStop(.30, 'rgba(255,255,255,0)'); lz.addColorStop(.42, 'rgba(255,255,255,.07)'); lz.addColorStop(.5, 'rgba(255,255,255,0)'); og.fillStyle = lz; og.fillRect(0, 0, W, H); og.restore();
    const a = o.alfa == null ? 1 : o.alfa; if (a <= 0) return; const h = o.h, w = h * W / H, f = 2.7 * h, y = (o.yaw || 0) * G, N = 160, P = u => { const z = u * w * Math.sin(y), s = f / (f + z); return [o.cx + u * w * Math.cos(y) * s, s]; };
    g.save(); g.globalAlpha = a; const q = g.createRadialGradient(0, 0, 0, 0, 0, 1); q.addColorStop(0, 'rgba(3,4,20,.60)'); q.addColorStop(1, 'rgba(3,4,20,0)'); g.save(); g.translate(o.cx + h * .02, o.cy + h * .05); g.scale(w * 1.05, h * .72); g.fillStyle = q; g.fillRect(-1, -1, 2, 2); g.restore();
    if (o.roll) { g.translate(o.cx, o.cy); g.rotate(o.roll * G); g.translate(-o.cx, -o.cy); } g.imageSmoothingQuality = 'high';
    for (let i = 0; i < N; i++) { const [x0, s0] = P(i / N - .5), [x1, s1] = P((i + 1) / N - .5), s = (s0 + s1) / 2, hh = h * s; g.drawImage(off, i * W / N, 0, W / N, H, x0, o.cy - hh / 2, x1 - x0 + .7, hh); } g.restore(); }
  /* cartão com a capa de uma matéria */
  function carta(g, id, nome, cx, cy, w, a, roda) { if (a <= 0) return; const i = IMG['c_' + id], h = w * 9 / 16, r = w * .07; g.save(); g.globalAlpha = a; g.translate(cx, cy); if (roda) g.rotate(roda * G); g.shadowColor = 'rgba(3,4,24,.6)'; g.shadowBlur = w * .10; g.shadowOffsetY = w * .04; g.fillStyle = '#12162E'; rc(g, -w / 2, -h / 2, w, h * 1.30, r); g.fill(); g.shadowColor = 'transparent'; g.save(); rc(g, -w / 2, -h / 2, w, h * 1.30, r); g.clip(); g.drawImage(i, -w / 2, -h / 2, w, h); g.restore(); g.fillStyle = '#fff'; g.font = `700 ${w * .072}px Bricolage`; g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillText(nome, -w / 2 + w * .06, h / 2 + h * .15); g.restore(); }
  let ALTO = null; const nex = o => { const q = PXNEX.pose(o); return { it: { m: ALTO, T: q.T, pose: q.pose, brilho: q.brilho }, so: q.sombra }; };
  const pop = (t, a) => E.mola((t - a) / .85), AZ = { ceu: ['#070A26', '#1B2494', '#5468F0'], cor: '#7C8CFF' };
  const CEUS = [AZ, { ceu: ['#080A28', '#2A229C', '#6E5CF0'], cor: '#8E7BFF' }, { ceu: ['#0A0A2C', '#3A1E94', '#9A5CEB'], cor: '#B58BFF' }, { ceu: ['#0B0A2A', '#3C1C80', '#B45CC8'], cor: '#E08BE0' }, { ceu: ['#070C2A', '#143A9C', '#3E8CF0'], cor: '#6FC0FF' }, { ceu: ['#061030', '#0F4A9C', '#2FA4E8'], cor: '#7FDDFF' }, { ceu: ['#0A0A2C', '#34208A', '#7C5CFF'], cor: '#A08BFF' }, { ceu: ['#0D0A2A', '#4A2078', '#E08A4A'], cor: '#FFC77A' }];
  /* ---------- BOAS-VINDAS ---------- */
  const DX = 9.5, C = [ // início de cada cena, em segundos, e o sítio do vale
    { t: 0, x: 0, c: 0 }, { t: 7.4, x: 1, c: 1 }, { t: 12.8, x: 2, c: 2 }, { t: 19.4, x: 3, c: 3 }, { t: 24.2, x: 4, c: 4 }, { t: 33.2, x: 5, c: 5 }, { t: 39.2, x: 6, c: 4 }, { t: 47.0, x: 7, c: 6 }, { t: 53.0, x: 8, c: 7 }];
  const FIM = 62.2;
  function boas(Q, cfg, t, alto) {
    const g = Q.g, W = Q.W, H = Q.H, u = alto ? W / 720 : W / 1280; let i = 0; while (i < C.length - 1 && t >= C[i + 1].t) i++;
    // viagem entre cenas: 1,1 s, com o Nex a voar
    const V = 1.1, pr = C[i + 1], vai = pr ? s01(t, pr.t - V * .55, pr.t + V * .45) : 0, vem = i ? s01(t, C[i].t - V * .55, C[i].t + V * .45) : 1, xc = vem < 1 ? mix(C[i - 1].x, C[i].x, vem) : pr ? mix(C[i].x, pr.x, vai) : C[i].x, de = vem < 1 ? C[i - 1] : C[i], pa = vem < 1 ? C[i] : pr || C[i], kk = vem < 1 ? vem : vai, X0 = xc * DX;
    cfg.ceu = misto(CEUS[de.c].ceu, CEUS[pa.c].ceu, kk); cfg.cor = misto([CEUS[de.c].cor], [CEUS[pa.c].cor], kk)[0]; const voo = Math.sin(kk * Math.PI);
    const cen = vem < .5 && i ? i - 1 : vai > .5 && pr ? i + 1 : i, c = C[cen], v = t - c.t, L = [], S = [], larga = !alto, HX = larga ? 7.64 : 3.18; // HX = largura visível no plano y=0
    const cam = larga ? { de: [X0 + Math.sin(t * .21) * .35, -10.6 + voo * -1.2, 2.5 + voo * .5], para: [X0, 0, .62 + voo * .1], fov: .40 } : { de: [X0 + Math.sin(t * .21) * .2, -12.0 - voo * 1.2, 2.9 + voo * .5], para: [X0, 0, .30], fov: .465 };
    const fx = (a, b) => (larga ? (a - .5) * HX : (b - .5) * HX); // posição no ecrã: [deitado, ao alto]
    // onde está o Nex e o que faz em cada cena
    const N = [
      { x: [.72, .50], e: [.60, .52], y: -.4, yaw: -16, g: [[3.0, 'ola'], [5.45, 'venia']], f: [[3.4, 5.2], [5.5, 7.2]] },
      { x: [.12, .22], e: [.50, .36], y: larga ? .5 : -2.6, yaw: 16, g: [[.6, 'apresenta', 1], [3.4, 'polegar']], f: [[.7, 4.4]] },
      { x: [.50, .15], e: [.49, .37], y: larga ? .3 : -.9, yaw: 14, g: [[.6, 'procura'], [4.0, 'consegui']], f: [[.7, 3.6], [4.3, 5.7]] },
      { x: [.50, .85], e: [.49, .37], y: larga ? .3 : -.9, yaw: larga ? 14 : -20, g: [[.8, 'aponta', larga ? 1 : -1]], f: [[.6, 3.4]] },
      { x: [.50, .15], e: [.49, .37], y: larga ? .3 : -.9, yaw: 14, g: [[.8, 'aponta', 1], [3.7, 'encolhe'], [5.9, 'ideia']], f: [[.6, 3.4], [4.8, 7.6]] },
      { x: [.50, .85], e: [.52, .38], y: larga ? .1 : -.9, yaw: larga ? 12 : -20, g: [[.7, 'duvida'], [3.5, 'escuta']], f: [[.6, 4.6]] },
      { x: [.50, .15], e: [.49, .37], y: larga ? .3 : -.9, yaw: 14, g: [[.8, 'aponta', 1], [4.7, 'orgulho']], f: [[.6, 4.2], [4.9, 7.2]] },
      { x: [.14, .50], e: [.52, .44], y: larga ? .2 : 1.4, yaw: larga ? 14 : 0, g: [[.7, 'convida'], [3.2, 'festeja']], f: [[.6, 4.4]] },
      { x: [.50, .50], e: [.66, .56], y: -.4, yaw: -8, g: [[.6, 'sobe'], [3.8, 'tu'], [6.0, 'ola']], f: [[1.2, 4.2]] }];
    const p1 = N[de === C[i] || !i ? C.indexOf(de) : C.indexOf(de)], p2 = N[C.indexOf(pa)], no = N[cen], pos = p => [C[N.indexOf(p)].x * DX + fx(p.x[0], p.x[1]), p.y], a1 = pos(p1), a2 = pos(p2), kn = E.suave(cl((kk - .02) / .96));
    let ge = null; no.g.forEach(q => { if (v >= q[0] && v < q[0] + (PXNEX.DUR[q[1]] || 2)) ge = q; }); const fala = no.f.some(q => v > q[0] && v < q[1]);
    let nx = mix(a1[0], a2[0], kn), ny = mix(a1[1], a2[1], kn), nz = -1.02 + voo * .85, ne = larga ? mix(p1.e[0], p2.e[0], kn) : mix(p1.e[1], p2.e[1], kn), ny2 = mix(p1.yaw, p2.yaw, kn), voa = Math.min(1, voo * 2.4);
    if (t < 2.9) { // entrada: vem de muito longe, a voar, e pousa
      const e = E.suave(t / 2.5); nx = mix(larga ? -7.2 : -3.4, fx(.72, .50), Math.pow(e, .85)) + Math.sin(e * 3.1) * (larga ? 1.2 : .6); ny = mix(6.4, -.4, e); nz = mix(larga ? .05 : .5, -1.02, Math.pow(e, 1.6)) + Math.sin(e * Math.PI) * .25; voa = 1 - s01(t, 2.35, 2.75); ny2 = mix(58, -16, s01(t, 1.1, 2.5)); }
    const q = nex({ t: t + 20, acao: voa > .5 ? null : ge && ge[1], desde: ge ? c.t + ge[0] + 20 : 0, lado: ge && ge[2], yaw: ny2 + voo * 34, esc: ne, pos: [nx, ny, nz], voa: voa, fala: fala && voa < .3, asas: cen === 0 || cen === 8 ? .5 : .25, cara: voa > .5 ? { ol: 1 } : null });
    if (t > 2.45 && t < 3.0) q.it.T = m(q.it.T, X.es(1 + .05 * Math.sin((t - 2.45) / .55 * Math.PI), 1, 1 - .08 * Math.sin((t - 2.45) / .55 * Math.PI)));
    const por = (cena, k, dx, y, z, e, ini, yaw, fim) => { const tt = t - C[cena].t, f = pop(tt, ini) * (fim ? 1 - E.dentro((tt - fim) / .35) : 1); if (f <= .01 || Math.abs(C[cena].x - xc) > .9) return; const x = C[cena].x * DX + dx; L.push(poe(k, x, y, z + Math.sin(t * 1.3 + dx * 3) * .05 + (1 - Math.min(1, f)) * 1.1, e * f, (yaw || -20) + Math.sin(t * .7 + dx) * 10 + (1 - Math.min(1, f)) * 150, 4)); S.push([x, y + .15, -1.0, e * 1.15 * f, .5 * f]); };
    // cena 1: as três partes da app
    if (larga) { por(1, 'estudar', fx(.41), .2, .10, .70, .9); por(1, 'trabalhos', fx(.645), .2, .10, .66, 1.9); por(1, 'comunidade', fx(.88), .2, .10, .68, 2.9); }
    else { por(1, 'estudar', -.72, .8, .55, .62, .9); por(1, 'trabalhos', .72, .8, .55, .60, 1.9); por(1, 'comunidade', .52, -.2, -.62, .62, 2.9); }
    if (larga) { por(3, 'bau', fx(.90), 1.4, -.30, .62, 1.4); por(5, 'comunidade', fx(.93), 1.7, .4, .60, 2.2); por(6, 'design', fx(.90), 1.4, .75, .52, 1.2); por(6, 'video', fx(.96), 1.6, -.35, .52, 1.5); por(4, 'alvo', fx(.93), 1.6, .7, .56, 1.0); }
    // cena 7: as ligas, a subir
    ['liga_bronze', 'liga_prata', 'liga_ouro', 'liga_safira', 'liga_diamante'].forEach((k, j) => { const a = larga ? fx(.345 + j * .138) : (j - 2) * .58; por(7, k, a, larga ? .3 : -1.6, larga ? -.42 + j * .25 : -.62 + j * .20, larga ? .44 + j * .035 : .26 + j * .02, 1.4 + j * .34); });
    L.push(q.it); S.push(q.so); Q.ceu(t, { de: [xc * 1.4] }); S.push([X0 + (nx - X0), ny + .3, -1.005, 2.6, .34, hx(cfg.cor)]); Q.tres(t, cam, L, S); Q.sinais(t + 30, null, 16, cfg.cor);
    if (larga && cen >= 2 && cen <= 6) Q.veu(0, W * .52, .62); if (!larga && cen >= 1 && cen <= 7) { const q3 = g.createLinearGradient(0, 0, 0, H * .30); q3.addColorStop(0, 'rgba(5,7,26,.80)'); q3.addColorStop(1, 'rgba(5,7,26,0)'); g.fillStyle = q3; g.fillRect(0, 0, W, H * .3); }
    // os telemóveis
    const F = (n, k) => IMG[n + '_' + String(Math.round(cl(k) * (n === 'escolher' ? 24 : n === 'errado' ? 8 : 16))).padStart(2, '0')], T = (cena, o) => { const tt = t - C[cena].t, prox = C[cena + 1] ? C[cena + 1].t - C[cena].t : 99, en = E.fora((tt - .25) / .7), sa = E.dentro((tt - prox + .62) / .45); if (en <= 0 || sa >= 1) return; const bal = Math.sin(t * .8) * 2.4; tel(g, Object.assign({ cx: (larga ? .735 : cena === 3 || cena === 5 ? .435 : .565) * W + (1 - en) * W * .16 - sa * W * .22, cy: (larga ? .5 : .615) * H + (1 - en) * H * .10, h: (larga ? .885 : .60) * H * (.9 + .1 * en), yaw: (larga ? -17 : -11) + bal + (1 - en) * -34 + sa * 30, roll: (1 - en) * 5, alfa: en * (1 - sa) }, o(tt))); };
    const de_ = (tt, a) => { const z = tt - a; return z < 0 || z > .55 ? 0 : Math.sin(z / .55 * Math.PI); };
    T(2, tt => tt < 4.25 ? { a: F('escolher', 1 - cl((tt - 1.0) / 2.4)), dedo: [.5, .935, de_(tt, 3.75)] } : { a: IMG.escolher_00, b: IMG.hoje, k: E.suave((tt - 4.25) / .5), modo: 'lado' });
    T(3, tt => ({ a: IMG.hoje, b: F('materias', (tt - 1.25) / 2.2), k: E.suave((tt - .75) / .45), modo: 'lado', dedo: [.42, .108, de_(tt, .35)] }));
    T(4, tt => tt < 2.2 ? { a: IMG.hoje, b: IMG.exercicio, k: E.suave((tt - 1.5) / .5), modo: 'lado', dedo: [.5, .672, de_(tt, 1.0)] } : tt < 4.0 ? { a: IMG.exercicio, dedo: [.5, .472, de_(tt, 3.45)] } : { a: IMG.exercicio, b: tt < 5.0 ? IMG.errado0 : F('errado', E.suave((tt - 5.0) / 1.1)), k: E.suave((tt - 4.0) / .22) });
    T(5, tt => tt < 1.9 ? { a: IMG.nex, b: IMG.nexperg, k: cl((tt - 1.0) / .1), dedo: [.85, .802, de_(tt, 1.6)] } : { a: IMG.nexperg, b: IMG.nexresp, k: E.suave((tt - 2.1) / .35) });
    T(6, tt => tt < 2.4 ? { a: IMG.trabalhos, b: IMG.pedidos, k: E.suave((tt - 1.9) / .5), modo: 'lado', dedo: [.5, .668, de_(tt, 1.45)] } : { a: IMG.pedidos, b: IMG.perfil, k: E.suave((tt - 4.6) / .55), modo: 'lado', dedo: [.89, .945, de_(tt, 4.2)] });
    // o texto
    const tx = (cena, a, b, txt, o) => { const tt = t - C[cena].t; if (tt < a - .1 || tt > b + .5) return; const s = (o && o.s || 1) * (larga ? 47 : 43) * u, base = Object.assign({ x: (larga ? .055 : .07) * W, y: (larga ? .30 : .085) * H + s * .8, s, larg: (larga ? .37 : .86) * W, entra: a, sai: b }, o && { ...o, s }); Q.texto(tt, txt, base); };
    tx(0, 3.0, 6.9, 'Olá!\nEu sou o Nex.', { s: 1.45, x: larga ? .075 * W : .5 * W, alinha: larga ? null : 'c', y: (larga ? .40 : .13) * H }); tx(0, 5.1, 6.9, 'Num minuto, mostro-te a PRONEX.', { s: .60, f: 500, cor: '#DDE4FF', x: larga ? .075 * W : .5 * W, alinha: larga ? null : 'c', y: (larga ? .40 : .13) * H + (larga ? 47 : 43) * u * 1.45 * 2.05 });
    const cc = { x: .5 * W, alinha: 'c', larg: (larga ? .72 : .86) * W, y: (larga ? .145 : .105) * H }; tx(1, .5, 4.8, 'Uma só app para estudar, trabalhar e encontrar pessoas.', cc);
    if (cen === 1 || t < C[2].t) [['Estudar', .9, .42, .27, .565], ['Trabalhos', 1.9, .645, .73, .565], ['Comunidade', 2.9, .865, .67, .80]].forEach(([n, a, x, xa, ya]) => tx(1, a + .25, 4.8, n, { s: .62, alinha: 'c', x: (larga ? x : xa) * W, y: (larga ? .765 : ya) * H, larg: W }));
    tx(2, .6, 3.9, 'Escolhe a matéria que mais te interessa.'); tx(2, 4.3, 6.1, 'Só essa fica\nà tua frente.');
    tx(3, .6, 4.3, 'As outras ficam guardadas, a um toque.');
    tx(4, .6, 3.6, 'Carregas em Continuar e aparece o exercício certo.'); tx(4, 4.1, 8.5, 'Erraste?\nA app explica-te porquê.');
    tx(5, .6, 5.3, 'Ficou uma dúvida? Pergunta ao Nex ou a um colega.');
    tx(6, .6, 4.1, 'Em Trabalhos, pedes ajuda ou fazes o projeto de alguém.'); tx(6, 4.6, 7.7, 'O que fizeres fica\nno teu portefólio.');
    tx(7, .6, 5.3, 'Fala com a tua turma e sobe de liga todas as semanas.', { ...cc, larg: larga ? .72 * W : .86 * W });
    tx(8, 1.0, 4.9, 'Agora é contigo.', { s: larga ? 1.7 : 1.5, alinha: 'c', x: .5 * W, larg: .9 * W, y: (larga ? .19 : .15) * H });
    // fim: o logótipo da marca, inteiro
    const z = t - (C[8].t + 5.4); if (z > 0) { const a = E.suave(z / .5); g.fillStyle = `rgba(8,10,38,${.90 * a})`; g.fillRect(0, 0, W, H); const rg = g.createRadialGradient(W / 2, H * .44, 0, W / 2, H * .44, H * .6); rg.addColorStop(0, `rgba(92,80,255,${.55 * a})`); rg.addColorStop(1, 'rgba(20,20,90,0)'); g.fillStyle = rg; g.fillRect(0, 0, W, H); const l = IMG.logo, lh = (larga ? .36 : .22) * H * (.7 + .3 * E.mola(z / .9)), lw = lh * l.width / l.height; g.globalAlpha = a; g.drawImage(l, W / 2 - lw / 2, (larga ? .42 : .43) * H - lh / 2, lw, lh); g.globalAlpha = 1; Q.texto(z, 'PRONEX', { s: 74 * u, x: W / 2, y: (larga ? .765 : .62) * H, larg: W, alinha: 'c', entra: .35 }); Q.texto(z, 'Escolhe a tua primeira matéria.', { s: 28 * u, f: 500, cor: '#DDE4FF', x: W / 2, y: (larga ? .85 : .665) * H, larg: W, alinha: 'c', entra: .75 }); }
    Q.vinheta(.42); Q.preto(1 - s01(t, 0, .6)); Q.preto(s01(t, FIM - .5, FIM));
  }
  /* ---------- ANÚNCIO DE UMA MATÉRIA (14 s) ---------- */
  const DUR_A = 14.4, MOV = { mat: 0, filosofia: 1, portugues: 2, ingles: 3, desenho: 4, teologia: 1, modelacao3d: 5, python: 3, psicologia: 4, hca: 2 };
  // cada matéria acaba com um gesto do Nex só dela
  const ACENO = { mat: 'ideia', filosofia: 'duvida', portugues: 'venia', ingles: 'ola', desenho: 'apresenta', teologia: 'orgulho', modelacao3d: 'capa', python: 'polegar', psicologia: 'convida', hca: 'coroa' };
  function anuncio(Q, id, t, alto) {
    const M = MATERIAS[id], g = Q.g, W = Q.W, H = Q.H, larga = !alto, u = larga ? W / 1280 : W / 720, mv = MOV[id], L = [], S = [], I0 = 3.3, ID = 2.45, F0 = I0 + ID * 3, he = M.heroi[0], tam = M.tam || 1;
    const fz = t < I0 ? 0 : t < F0 ? 1 + Math.floor((t - I0) / ID) : 4, v = fz === 0 ? t : fz === 4 ? t - F0 : (t - I0) % ID, hxx = larga ? 1.75 : 0;
    // movimento de câmara próprio de cada matéria
    const gi = t / DUR_A, on = Math.sin(gi * Math.PI * 2), base = larga ? { de: [0, -10.6, 2.5], para: [0, 0, .62], fov: .40 } : { de: [0, -12.0, 3.2], para: [0, 0, .30], fov: .465 }, k0 = 1 - E.fora(t / 2.6);
    const D = [[on * 1.2, k0 * 5, k0 * 1.6], [mix(-1.6, 1.6, gi), 0, k0 * 3.2 + .3], [mix(2.0, -1.4, gi), k0 * 3, .2], [on * 1.6, -k0 * 4, k0 * -1.2], [Math.sin(gi * 5) * .9, k0 * 6.4, k0 * .8], [mix(-2.6, 2.6, gi), 0, .8 + k0 * 2]][mv], cam = { ...base, de: [base.de[0] + D[0], base.de[1] + D[1], base.de[2] + D[2]] };
    const entra = (k, ini, dur, e, x, y, z, est) => { const a = t - ini; if (a < -.05 || a > dur + .4) return; const f = pop(a, .02), s = dur > 90 ? 0 : E.dentro((a - dur + .30) / .34), b = Math.min(1, Math.max(0, f)); let dx = 0, dz = 0, ro = 0, ya = -22 + Math.sin(t * .9) * 12; if (mv === 0 || mv === 2) dz = (1 - b) * 3.2; if (mv === 1 || mv === 4) ya += (1 - b) * 260; if (mv === 3) dx = (1 - b) * 5; if (mv === 5) ro = (1 - b) * 180; dx -= s * 5.5; ya -= s * 120; L.push(poe(k, x + dx, y, z + dz + Math.sin(t * 1.4) * .05, e * f * (1 - s * .5), ya + (est || 0), 4, ro)); S.push([x + dx, y + .2, -1.0, e * 1.2 * f, .6 * f * (1 - s)]); };
    // abertura: a peça da matéria; ideias: uma peça de cada vez; fim: todas, como na capa
    if (fz === 0) entra(he, .25, I0 - .25, 1.62 * tam, hxx, 0, larga ? M.alto || .52 : (M.alto || .52) - .35); M.ideias.forEach(([p], j) => { if (t > I0 + ID * j - .1 && t < I0 + ID * (j + 1) + .2) entra(p, I0 + ID * j, ID, (larga ? 1.42 : 1.24) * (p === he ? tam : .96), hxx, 0, larga ? .46 : .08); });
    const pos = larga ? [[-2.5, 1.7, -.08, .72], [3.25, 2.9, 1.15, .66], [.12, 3.2, 1.72, .60]] : [[-1.05, 1.0, .75, .52], [1.05, 1.2, .85, .52], [0, 3.4, 1.35, .60]];
    if (fz === 4) { entra(he, F0, 99, (larga ? 1.5 : 1.12) * tam, larga ? 2.05 : 0, .3, larga ? M.alto || .52 : .0); M.outras.forEach((k, i) => { const f = pop(t, F0 + .18 + i * .14), p = pos[i]; if (larga && i === 0) return; L.push(poe(k, p[0] + (larga ? .5 : 0), p[1], p[2] + Math.sin(t + i * 2) * .05, p[3] * f, -20 + Math.sin(t * .6 + i) * 14, 4)); S.push([p[0], p[1] + .2, -1, .9 * f, .5 * f]); });
      const q = nex({ t: t + 20, acao: v > .9 && v < .9 + PXNEX.DUR[ACENO[id]] ? ACENO[id] : null, desde: F0 + .9 + 20, yaw: larga ? 16 : 10, esc: larga ? .40 : .36, pos: [larga ? .22 : -.95, -.9, -1.02 + (1 - E.fora(v / .8)) * 3.4], voa: 1 - s01(v, .5, .85), asas: .4, semente: 2 }); L.push(q.it); S.push(q.so); } // o Nex chega a voar
    Q.ceu(t, cam); Q.tres(t, cam, L, S); Q.sinais(t + 40, M.sinais, 18);
    if (larga) Q.veu(0, W * .60, .74); else { const q = g.createLinearGradient(0, 0, 0, H * .46); q.addColorStop(0, 'rgba(5,7,22,.82)'); q.addColorStop(1, 'rgba(5,7,22,0)'); g.fillStyle = q; g.fillRect(0, 0, W, H * .46); }
    // risco de luz a cada troca
    [I0, I0 + ID, I0 + 2 * ID, F0].forEach(c => { const z = (t - c + .22) / .44; if (z > 0 && z < 1) { g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = Math.sin(z * Math.PI) * .55; const x = mix(-W * .3, W * 1.3, z), q = g.createLinearGradient(x - W * .22, 0, x + W * .22, 0); q.addColorStop(0, 'rgba(0,0,0,0)'); q.addColorStop(.5, rgba(M.cor, 1)); q.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = q; g.transform(1, 0, -.35, 1, H * .17, 0); g.fillRect(-W, 0, W * 3.4, H); g.restore(); } });
    const x = (larga ? .06 : .075) * W, lg = (larga ? .46 : .85) * W, y0 = (larga ? .40 : .12) * H;
    Q.texto(t, M.gancho, { x, y: y0, larg: lg, s: (larga ? 62 : 58) * u, entra: .7, sai: I0 - .35 });
    M.ideias.forEach(([, txt], j) => { const a = I0 + ID * j; if (t < a - .1 || t > a + ID + .1) return; // três barras: em que ideia vamos
      const f = s01(t, a, a + .4) * (1 - s01(t, a + ID - .35, a + ID - .05)); for (let b = 0; b < 3; b++) { g.globalAlpha = f; g.fillStyle = 'rgba(255,255,255,.26)'; rc(g, x + b * 62 * u, y0 - 84 * u, 52 * u, 7 * u, 4 * u); g.fill(); g.fillStyle = '#fff'; const p = b < j ? 1 : b === j ? cl((t - a) / ID) : 0; if (p > 0) { rc(g, x + b * 62 * u, y0 - 84 * u, 52 * u * p, 7 * u, 4 * u); g.fill(); } g.globalAlpha = 1; }
      Q.texto(t, txt, { x, y: y0, larg: lg, s: (larga ? 54 : 52) * u, entra: a + .12, sai: a + ID - .38 }); });
    if (fz === 4) { const n = Q.texto(t, M.curto || M.nome, { x, y: (larga ? .40 : .105) * H, larg: lg, s: (M.nome.length > 14 ? .74 : 1) * (larga ? 88 : 82) * u, entra: F0 + .15 }); Q.texto(t, M.fim, { x, y: (larga ? .40 : .105) * H + n.h - 14 * u, larg: lg, s: 27 * u, f: 500, cor: '#E2E8FF', entra: F0 + .7 });
      const a = s01(v, 1.2, 1.6), l = IMG.logo, lh = 54 * u; g.globalAlpha = a; g.drawImage(l, x, (larga ? .84 : .93) * H - lh / 2, lh * l.width / l.height, lh); g.fillStyle = '#fff'; g.font = `800 ${26 * u}px Bricolage`; g.textBaseline = 'middle'; g.textAlign = 'left'; g.fillText('PRONEX', x + lh * 1.14, (larga ? .84 : .93) * H + 1); g.globalAlpha = 1; }
    Q.vinheta(.46); Q.preto(1 - s01(t, 0, .35)); Q.preto(s01(t, DUR_A - .35, DUR_A));
  }
  async function prepara() { ALTO = PX3.modelo(await (await fetch('m/g_alto.json')).json()); await img('logo', 'logo3.png'); }
  window.FILME = { FIM, DUR_A, C, prepara, IMG, img,
    async boas(W, H) { await prepara(); const l = ['hoje', 'exercicio', 'errado0', 'nex', 'nexperg', 'nexresp', 'trabalhos', 'pedidos', 'perfil', ...Array.from({ length: 25 }, (_, i) => 'escolher_' + String(i).padStart(2, '0')), ...Array.from({ length: 9 }, (_, i) => 'errado_0' + i), ...Array.from({ length: 17 }, (_, i) => 'materias_' + String(i).padStart(2, '0'))]; await Promise.all(l.map(n => img(n, 'ecras/' + n + '.png'))); await CENA.modelos(['estudar', 'trabalhos', 'comunidade', 'bau', 'design', 'video', 'alvo', 'liga_bronze', 'liga_prata', 'liga_ouro', 'liga_safira', 'liga_diamante']);
      const cfg = { ceu: AZ.ceu, cor: AZ.cor, cristal: ['#06137A', '#1450DC', '#22A6F7', '#A6F2FF', '#8A3FFC'], semente: 5, w: 118, nx: 190, ncr: 110, x0: -16, brilho: .14, noite: 1 }, Q = Quadro(W, H, cfg), alto = H > W; return { Q, dur: FIM, faz: t => boas(Q, cfg, t, alto) }; },
    async materia(id, W, H) { await prepara(); const M = MATERIAS[id]; await CENA.modelos([...new Set([M.heroi[0], ...M.outras, ...M.ideias.map(x => x[0])])]); const Q = Quadro(W, H, { ...M, semente: id.length * 3 + id.charCodeAt(0) % 7 }), alto = H > W; return { Q, dur: DUR_A, faz: t => anuncio(Q, id, t, alto) }; } };
})();
