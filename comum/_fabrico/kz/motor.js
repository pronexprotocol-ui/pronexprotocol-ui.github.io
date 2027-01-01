/* ---------- o motor ---------- */
// o que se vê do mundo dele: meio corpo (assenta na borda de baixo), corpo inteiro, sentado numa borda (a borda fica a 67,4% da altura) e cara
const QUADROS = { meio: [-345, -912, 690, 529], corpo: [-300, -940, 600, 960], sentado: [-270, -540, 540, 801], cara: [-118, -896, 240, 240] };
const FOTO = { parado: 0, entrar: 1.25, acenar: 1, mostrar: 1, apontar: .5, certo: 1.25, errado: 1.6, pensar: .5, falar: .9, vitoria: .95, coroa: 2.5, desenhar: 4.3, ler: 1, procurar: .6, andar: .5, sentar: 2, letras: 2, entregar: .02, revelar: 1, apresentar: 0, confiante: 1, chamar: 0, uau: .85, explicar: 5.8, indicar: 2.6, cima: 2.4, um: 1, dois: 1, tres: 1, branca: 0, convidar: 0 }, OLHA = { ler: .1, desenhar: .15, procurar: .1, 'andar-e': .3, 'certo-e': .2, 'apontar-e': .4, apontar: .4, pensar: .35, andar: .3, vitoria: .2, certo: .2, coroa: .2, entrar: .2 };
const novaMola = () => ({ cab: { x: 0, y: 0 }, br: 0, co: 0, fi: [0, 0], v: null });
// cabelo, brinco, colar e cordões: ficam para trás e chegam depois
function molas(S, O, dt) { const A = [O.C[0], O.C[1], O.n[0], O.n[1]]; if (!S.v) { S.v = { p: A.slice(), q: [0, 0, 0, 0], a: [0, 0, 0], w: [0, 0, 0] }; return; } const V = S.v; dt = min(dt, .05); const n = max(1, Math.ceil(dt * 120)), h = dt / n;
  for (let i = 0; i < n; i++) { for (let k = 0; k < 4; k++) { V.q[k] += ((A[k] - V.p[k]) * 210 - V.q[k] * 15) * h; V.p[k] += V.q[k] * h; } const f = [(V.p[0] - A[0]) * -.012, (V.p[2] - A[2]) * -.011, (V.p[2] - A[2]) * -.014], w = [150, 95, 70], c = [6, 4.5, 4]; for (let k = 0; k < 3; k++) { V.w[k] += ((f[k] - V.a[k]) * w[k] - V.w[k] * c[k]) * h; V.a[k] += V.w[k] * h; } }
  S.cab.x = clamp((V.p[0] - A[0]) * .62, -20, 20); S.cab.y = clamp((V.p[1] - A[1]) * .42, -20, 16); S.br = clamp(V.a[0], -.6, .6); S.co = clamp(V.a[1], -.6, .6); S.fi = [clamp(-V.a[2], -.6, .6), clamp(-V.a[2] * .85, -.6, .6)]; }
const acaso = x => { const v = sin(x * 127.1) * 43758.5453; return v - Math.floor(v); };
function vida(p, t, sem) { p.ar = .5 + .5 * sin(t * 1.75); p.cab = [p.cab[0] + sin(t * .7 + sem) * .012, p.cab[1] + sin(t * 1.75 - .5) * .008, p.cab[2]]; const u = t + sem * 3.1, i = Math.floor(u / 3.3), q = u / 3.3 - i, m = .25 + acaso(i + sem) * .5, d = abs(q - m) * 3.3, e = acaso(i * 3 + sem) > .8 ? min(d, abs(q - m - .09) * 3.3) : d; if (e < .1) { const f = suave(e / .1); p.cara = { ...p.cara, olho: p.cara.olho.map(o => o * (.02 + .98 * f)) }; } return p; }
// 9.16: o que ele tem na mão (livro, lápis, lupa, letras) aparece e desaparece com o gesto, em vez de saltar de uma imagem para a outra. b é o gesto de onde vem, tb o segundo em que ia
const SEGURA = ['tras', 'meio', 'peito', 'frente'];
function larga(b, a, k, tb) { if (!b || b === a || SEGURA.every(n => b[n] === a[n])) return a; const H = { ...a }; for (const n of SEGURA) { const x = b[n], y = a[n]; if (x !== y) H[n] = (g, O, p, tp, t, K) => { const z = g.globalAlpha; if (x && k < 1) { g.globalAlpha = z * (1 - k); x(g, O, p, tb, t, K); } if (y && k > 0) { g.globalAlpha = z * k; y(g, O, p, tp, t, K); } g.globalAlpha = z; }; } return H; }
function pinta(g, p, S, a, t, coroa) { return boneco(g, p, S, coroa && !(a && a.cabeca) ? { ...(a || {}), cabeca: (g, O, q, t_, k, K) => coroaCai(g, O, { k: 2 }, t_, k, K) } : a || {}, t); }
// para fora: um instante exato, sempre igual (vídeos e imagens). o = {gesto, t, quadro, x, y, w (largura do quadro), coroa, fala: [largura, abertura, sorriso, redonda, dentes] quando há uma voz gravada}
function instante(g, o) { const Q = QUADROS[o.quadro || 'meio'], a = G[o.gesto], z = o.w / Q[2]; ALVO = o.alvo ? [(o.alvo[0] - o.x) / z + Q[0], (o.alvo[1] - o.y) / z + Q[1]] : null; const S = novaMola(), faz = t => vida(pose(o.gesto, t), (o.relogio || 0) + t, 2); for (let k = 30; k > 0; k--) molas(S, ossos(faz(max(a.ciclo ? -9 : 0, o.t - k / 60))), 1 / 60); g.save(); g.translate(o.x - Q[0] * z, o.y - Q[1] * z); g.scale(z, z); let p = faz(o.t); if (o.de) { const b = faz2(o.de, o.deT, (o.relogio || 0) + o.t); p = meio(b, p, suave(o.mistura)); } if (o.fala) { const f = o.fala; p.cara = { ...p.cara, boca: { ...p.cara.boca, w: f[0], a: f[1], c: f[2], r: f[3], g: f[4], x: 0, t: 0 } }; p.cab = [p.cab[0], p.cab[1] - f[1] * .035, p.cab[2]]; } const O = pinta(g, p, S, o.de ? larga(G[o.de], a, suave(o.mistura), o.deT) : a, o.t, o.coroa); ALVO = null; g.restore(); return O; }
function faz2(n, t, r) { return vida(pose(n, t), r, 2); }
self.pxKz = { instante, QUADROS, GESTOS: Object.keys(G), dura: n => G[n].d, FOTO };

/* ---------- ao vivo ----------
   Um Ator tem o tempo, a pose e a tela de uma figura; não toca na página, por isso tanto corre num trabalhador (Worker, com OffscreenCanvas) como na própria página, quando o navegador não o tem.
   Desenhar a figura toda custa uns 20 ms num telemóvel fraco. Por isso guardam-se camadas: se o corpo não mudou, usa-se a imagem dele; se a cabeça também não, usa-se a dela, uma por cada abertura dos olhos.
   A respiração e o balanço da cabeça fazem-se a esticar e a mover essas imagens, a 60 por segundo. */
const agora_ = () => performance.now(), tela = (w, h) => { if (typeof OffscreenCanvas !== 'undefined') return new OffscreenCanvas(w, h); const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const conta_ = (k, v) => typeof v === 'number' ? abs(v) < 4 ? Math.round(v * 220) / 220 : Math.round(v * 2.5) / 2.5 : v, chave = o => JSON.stringify(o, conta_), OLHOS = [1, .62, .28, .02];
let fraco = false, rola = false;
function Ator(cv, o) {
  const v = this, g = cv.getContext('2d'), Q = QUADROS[o.quadro], [fx, fy, fb] = FOLGA[o.quadro]; let base = G[o.gesto] ? o.gesto : 'parado', S = novaMola(), sem = o.sem === undefined ? Math.random() * 9 : o.sem, coroa = false, luz = false, W = 0, D = 1, e = 1, ult = 0, lx = 0, ly = 0, ax = 0, ay = 0, tinta2 = null;
  const fila = o.fila.filter(n => G[n]); if (!G[base].ciclo && !G[base].guiado) { fila.push(base); coroa = base === 'coroa'; base = 'parado'; }   // um gesto que acaba faz-se uma vez
  const umaVez = n => n && G[n].ciclo ? Math.max(1900, G[n].d * 1000) : 0;   // na chegada, um gesto que se repete faz-se uma vez
  let act = { n: fila[0] || base, t0: 0, ate: 0, ms: umaVez(fila.shift()) }, dePose = null, deA = null, deT = 0, tm = 0, pUlt = null, corpo = null, cabs = new Map(), kc = '', kh = '', nc = 0, nh = 0; v.visto = false; v.ultimo = 0; v.custo = 8;
  v.mede = m => { W = m.W; D = m.D; luz = m.luz; ajusta(); };
  const ajusta = () => { e = min(W * min(fraco ? 1.5 : 2, D), 1300) / Q[2]; const w = Math.round(Q[2] * (1 + 2 * fx) * e), h = Math.round(Q[3] * (1 + fy + fb) * e); if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; } solta(); }, solta = () => { corpo = null; cabs.clear(); kc = kh = ''; v.ultimo = 0; }; v.ajusta = ajusta;
  const passa = (n, agora, ms) => { dePose = pUlt; deA = G[act.n]; deT = act.t0 ? (agora - act.t0) / 1000 : 0; tm = agora; act = { n, t0: agora, ate: ms ? agora + ms : 0 }; };
  v.fazer = (n, ms) => { if (!G[n]) return; if (n === 'coroa') coroa = true; fila.length = 0; if (!v.visto) { act = { n, t0: 0, ate: 0, ms }; return; } if (act.n === n && G[n].ciclo && !ms) return; passa(n, agora_(), G[n].ciclo ? ms || 0 : 0); };
  v.casa = n => { if (G[n]) { const era = base; base = n; if (act.n === era && G[era].ciclo) v.visto ? passa(n, agora_()) : act = { n, t0: 0, ate: 0 }; } };
  v.olha = (x, y) => { ax = x; ay = y; }; let guia = 0, vai = 0; v.guia = x => { guia = clamp(x, 0, 1); };
  const ox = () => (Q[2] * fx - Q[0]) * e, oy = () => (Q[3] * fy - Q[1]) * e, mundo = (c, k = 1) => c.setTransform(e, 0, 0, e * k, ox(), oy());
  const camada = (p, n) => { const c = tela(cv.width, cv.height), x = c.getContext('2d'); mundo(x); CAM = n; try { boneco(x, p, S, {}, 0); } finally { CAM = 15; } return c; };
  // em fundo escuro a figura leva um contorno claro: a silhueta, um pouco para cada lado, por trás
  const silhueta = c => { const t = tela(c.width, c.height), x = t.getContext('2d'); x.drawImage(c, 0, 0); x.globalCompositeOperation = 'source-in'; x.fillStyle = '#8C84E8'; x.fillRect(0, 0, t.width, t.height); return t; }, LADOS = [[1, 0], [-1, 0], [0, 1], [0, -1]], contorna = c => { const s = silhueta(c), t = tela(c.width, c.height), x = t.getContext('2d'), k = max(1.2, 4 * e); for (const [i, j] of LADOS) x.drawImage(s, i * k, j * k); return t; };
  v.pinta = agora => {
    if (!act.t0) { act.t0 = agora; if (act.ms) act.ate = agora + act.ms; } let a = G[act.n], t = (agora - act.t0) / 1000; if (a.guiado) { vai += (guia - vai) * .35; if (abs(guia - vai) < .002) vai = guia; t = vai * a.d; }
    if (!a.ciclo && !a.guiado && t >= a.d || act.ate && agora > act.ate) { const f = fila.shift(); passa(f || base, agora, umaVez(f)); a = G[act.n]; t = 0; }
    let p = pose(act.n, t); if (dePose) { const k = (agora - tm) / 300; if (k >= 1) dePose = deA = null; else { p = meio(dePose, p, suave(k)); a = larga(deA, a, suave(k), deA && deA.guiado ? deA.d : deT); } }
    // olha para o dedo ou para o rato, se mexeu há pouco
    const o_ = OLHA[act.n] === undefined ? 1 : OLHA[act.n], dt = min(.05, (agora - (ult || agora)) / 1000), f = 1 - Math.exp(-dt * 7); lx += (ax * o_ - lx) * f; ly += (ay * o_ - ly) * f; if (!ax && !ay && abs(lx) + abs(ly) < .004) lx = ly = 0; pUlt = p;
    const m = abs(lx) + abs(ly); if (m) p = { ...p, cab: [clamp(p.cab[0] * (1 - min(.7, m * .6)) + lx * .3, -.62, .62), p.cab[1] + ly * .16, p.cab[2]], tronco: [p.tronco[0] + lx * .07, p.tronco[1], p.tronco[2]], cara: { ...p.cara, olhar: [clamp(p.cara.olhar[0] * (1 - min(1, m)) + lx * .8, -1, 1), clamp(p.cara.olhar[1] * (1 - min(1, m)) + ly * .8, -1, 1)] } };
    if (luz) p.chao = 0; p.ar = .5; const s = agora / 1000, O = ossos(p); molas(S, O, dt); ult = agora;
    // o que mudou desde o último fotograma?
    const livre = !coroa && !a.tras && !a.meio && !a.peito && !a.cabeca && !a.frente && !O.br.some(b => b.W[2] > O.C[2] - 20 && b.W[1] < O.n[1] + 50), { cab, cara, ar, ...resto } = p;
    if (livre) { const k1 = chave([resto, S.co, S.fi]), k2 = k1 + chave([cab, cara, S.cab, S.br]); nc = k1 === kc ? nc + 1 : 0; nh = k2 === kh ? nh + 1 : 0; kc = k1; kh = k2; } else { nc = nh = 0; kc = kh = ''; }
    // respirar é esticar a figura toda um pouco, a partir do chão; a cabeça balança por cima. Faz-se igual com camadas e sem elas, para não haver saltos ao passar de umas para outras
    const pisca = vida({ ...p }, s, sem).cara.olho[0] / (cara.olho[0] || 1), bal = [sin(s * .7 + sem) * .9, sin(s * 1.75 - .5) * .6], k = 1 + sin(s * 1.75) * .0036, viva = { ...p, bal, cara: { ...cara, olho: cara.olho.map(x => x * pisca) } }, w = cv.width, h = cv.height;
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, w, h); v.leve = false; v.on = 1; v.guiado = a.guiado;
    if (nc < 2) { mundo(g, k); pinta(g, viva, S, a, t, coroa); if (luz) fundo(); return; }
    if (!corpo || corpo.k !== kc) { corpo = { k: kc, c: camada(p, 2) }; if (luz) corpo.l = contorna(corpo.c); cabs.clear(); }
    // copia-se só a zona de cada camada; X, Y em pontos da tela
    const X = O.br.flatMap(b => [b.O[0], b.E[0], b.W[0]]).concat(O.pe.map(q => q.chao[0])), zona = (x0, y0, x1, y1) => { const a = Math.floor(clamp(x0 * e + ox(), 0, w)), b = Math.floor(clamp(y0 * e + oy(), 0, h)); return [a, b, Math.ceil(min(w, x1 * e + ox())) - a, Math.ceil(min(h, y1 * e + oy())) - b]; };
    const zb = zona(Math.min(...X) - 95, O.n[1] - 90, Math.max(...X) + 95, 60), zc = zona(O.C[0] - 165, O.C[1] - 185, O.C[0] + 165, O.C[1] + 165), copia = (i, z, dx = 0, dy = 0) => { if (z[2] > 0 && z[3] > 0) { g.setTransform(1, 0, 0, k, dx * e, oy() * (1 - k) + dy * e * k); g.drawImage(i, ...z, ...z); } };
    if (nh < 2) { mundo(g, k); CAM = 1; try { boneco(g, viva, S, {}, t); copia(corpo.c, zb); mundo(g, k); CAM = 4; boneco(g, viva, S, {}, t); } finally { CAM = 15; } if (luz) fundo(); return; }
    const ab = OLHOS.reduce((x, y) => abs(y - pisca) < abs(x - pisca) ? y : x), ck = kh + ab; let c = cabs.get(ck);
    if (!c) { if (cabs.size > 7) cabs.clear(); const q = { ...p, cara: { ...cara, olho: cara.olho.map(x => x * ab) } }; c = { t: camada(q, 1), f: camada(q, 4) }; if (luz) { const j = tela(w, h), y = j.getContext('2d'); y.drawImage(c.t, 0, 0); y.drawImage(c.f, 0, 0); c.l = contorna(j); } cabs.set(ck, c); }
    const cabeca_ = i => copia(i, zc, ...bal), tronco = i => copia(i, zb);
    if (luz) { cabeca_(c.l); tronco(corpo.l); } cabeca_(c.t); tronco(corpo.c); cabeca_(c.f); v.leve = true;
  };
  const fundo = () => { if (!tinta2 || tinta2.width !== cv.width || tinta2.height !== cv.height) tinta2 = tela(cv.width, cv.height); const x = tinta2.getContext('2d'); x.globalCompositeOperation = 'copy'; x.drawImage(cv, 0, 0); x.globalCompositeOperation = 'source-in'; x.fillStyle = '#8C84E8'; x.fillRect(0, 0, cv.width, cv.height); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'destination-over'; const k = max(1.2, 4 * e); for (const [i, j] of LADOS) g.drawImage(tinta2, i * k, j * k); g.globalCompositeOperation = 'source-over'; };
}
self.pxKz.Ator = Ator;   // para os ensaios
const FOLGA = { meio: [.1, .36, 0], corpo: [.3, .2, .03], sentado: [.3, .2, .03], cara: [0, 0, 0] };   // espaço à volta do quadro, para os braços e os saltos não ficarem cortados
// o relógio de todos os que estão à vista: 60 por segundo; num aparelho cansado, os gestos passam a 30 e com menos pontos, e param enquanto a página desliza
const Relogio = (avisa) => { const L = new Map(); let anda = 0, antes = 0, n = 0, soma = 0;
  const volta = agora => { anda = 0; const passou = agora - antes; antes = agora; let algum = false, cheio = false;
    for (const [id, v] of L) { if (!v.visto) continue; algum = true; const pesa = !v.leve; if (pesa && fraco && (rola && v.on && !v.guiado || agora - v.ultimo < 30)) continue; v.ultimo = agora; v.pinta(agora); if (!v.leve) cheio = true; if (!v.dito) { v.dito = 1; avisa(id); } }
    if (cheio && passou < 200) { soma += passou; if (++n >= 24) { if (!fraco && soma / n > 27) { fraco = true; for (const v of L.values()) if (v.visto) v.ajusta(); } n = soma = 0; } }
    if (algum) acorda(); };
  const acorda = () => { if (!anda) anda = requestAnimationFrame(volta); }; return { L, acorda }; };
const ordem = (R, m) => { if (m.q === 'rola') { rola = m.v; return; } const v = R.L.get(m.id); if (!v) return; if (m.q === 'mede') v.mede(m); else if (m.q === 'visto') { v.visto = m.v; if (m.v) R.acorda(); } else if (m.q === 'olha') v.olha(m.x, m.y); else if (m.q === 'guia') v.guia(m.x); else if (m.q === 'fora') R.L.delete(m.id); else v[m.q](m.n, m.ms); };

if (typeof document === 'undefined') {
  // dentro do trabalhador: só recebe ordens e pinta
  const R = Relogio(id => postMessage({ on: id })), ok = typeof requestAnimationFrame === 'function' && typeof Path2D === 'function' && typeof DOMMatrix === 'function' && typeof OffscreenCanvas === 'function';
  onmessage = ev => { const m = ev.data; if (m.q === 'novo') R.L.set(m.id, new Ator(m.cv, m)); else ordem(R, m); }; postMessage({ pronto: ok });
} else {
const eu = document.currentScript || document.querySelector('script[src*="kz.js"]'), PASTA = eu ? eu.src.replace(/kz\.js.*$/, 'kz/') : 'comum/kz/', calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;
const escuro = el => { for (let x = el; x; x = x.parentElement) { const c = getComputedStyle(x).backgroundColor.match(/[\d.]+/g); if (c && (c.length < 4 || +c[3] > .5)) return c[0] * .299 + c[1] * .587 + c[2] * .114 < 58; } return false; };
let vivas = [], id = 0, T = null, estado = 0, espera = [];   // estado: 0 ainda não se sabe, 1 há trabalhador, 2 desenha a própria página
const acendeu = n => { const v = vivas.find(x => x.id === n); if (v && !v.on) { v.on = 1; v.el.classList.add('on'); } }, R = Relogio(acendeu);
const decide = n => { if (estado) return; estado = n; if (n === 2 && T) { T.terminate(); T = null; } espera.forEach(f => f()); espera = []; };
const comeca = () => { if (estado || T) return; const c = document.createElement('canvas'); if (!eu || !window.Worker || !c.transferControlToOffscreen || typeof OffscreenCanvas === 'undefined') { decide(2); return; }
  try { T = new Worker(eu.src); T.onmessage = m => { if ('pronto' in m.data) decide(m.data.pronto ? 1 : 2); else if (m.data.on) acendeu(m.data.on); }; T.onerror = () => { if (!estado) decide(2); }; setTimeout(() => decide(2), 2500); } catch (x) { T = null; decide(2); } };
const manda = m => estado === 1 ? T.postMessage(m) : ordem(R, m);
function Vivo(el) {
  const v = this, quadro = QUADROS[el.dataset.quadro] ? el.dataset.quadro : 'meio', [fx, fy, fb] = FOLGA[quadro], cv = document.createElement('canvas'); v.el = el; v.id = ++id; v.visto = false; let feito = false, por = [];
  cv.setAttribute('aria-hidden', 'true'); cv.className = 'kz-v'; cv.style.cssText = 'left:' + -fx * 100 + '%;top:' + -fy * 100 + '%;width:' + (1 + 2 * fx) * 100 + '%;height:' + (1 + fy + fb) * 100 + '%;right:auto;bottom:auto'; el.appendChild(cv);
  const dados = { q: 'novo', id: v.id, quadro, gesto: el.dataset.kz, fila: (el.dataset.entrada || '').split(',') }, diz = m => { m.id = v.id; feito ? manda(m) : por.push(m); };
  const nasce = () => { if (estado === 1) { const t = cv.transferControlToOffscreen(); T.postMessage({ ...dados, cv: t }, [t]); } else R.L.set(v.id, new Ator(cv, dados)); feito = true; por.forEach(manda); por = []; };
  v.medir = () => { const W = el.clientWidth; if (W) diz({ q: 'mede', W, D: devicePixelRatio || 1, luz: escuro(el) }); };
  v.fazer = (n, ms) => diz({ q: 'fazer', n, ms }); v.casa = n => diz({ q: 'casa', n }); v.olha = (x, y) => diz({ q: 'olha', x, y }); v.guia = x => diz({ q: 'guia', x }); v.ver = s => { v.visto = s; if (s) v.medir(); diz({ q: 'visto', v: s }); }; v.fora = () => diz({ q: 'fora' });
  estado ? nasce() : espera.push(nasce); comeca();
}
const vista = 'IntersectionObserver' in window ? new IntersectionObserver(l => l.forEach(x => { const v = x.target._kz; if (v && v.ver) v.ver(x.isIntersecting); }), { rootMargin: '60px' }) : null;
// o olhar segue o dedo ou o rato, e volta à frente quatro segundos depois
let dedo = 0, olhou = 0; const olham = ev => { const n = agora_(); if (ev.type === 'pointermove' && n - olhou < 60) return; olhou = n; vivas.forEach(v => { if (!v.visto) return; const r = v.el.getBoundingClientRect(); v.olha(clamp((ev.clientX - r.left - r.width / 2) / 420, -1, 1), clamp((ev.clientY - r.top - r.height * .3) / 420, -1, 1)); }); clearTimeout(dedo); dedo = setTimeout(() => vivas.forEach(v => v.visto && v.olha(0, 0)), 4000); };
addEventListener('pointermove', olham, { passive: true }); addEventListener('pointerdown', olham, { passive: true });
let fimRola = 0; addEventListener('scroll', () => { if (!fimRola) { if (estado) manda({ q: 'rola', v: true }); } else clearTimeout(fimRola); fimRola = setTimeout(() => { fimRola = 0; if (estado) manda({ q: 'rola', v: false }); }, 140); }, { passive: true });
const mede = () => vivas.forEach(v => v.visto && v.medir()); let q = 0; addEventListener('resize', () => { clearTimeout(q); q = setTimeout(mede, 80); }); document.addEventListener('visibilitychange', () => { if (!document.hidden && estado === 2) R.acorda(); });
new MutationObserver(() => setTimeout(mede, 60)).observe(document.documentElement, { attributes: true, attributeFilter: ['class', 'data-tema', 'data-theme'] });
window.pxKzVivo = el => { if (!el) return null; if (el._kz) return el._kz; const img = el.querySelector('img');
  if (calmo || !vista) return el._kz = { fazer() { /* fica a imagem */ }, guia() { /* idem */ }, casa(n) { if (img && G[n]) img.src = PASTA + n + (el.dataset.quadro === 'corpo' ? '-c' : '') + '.webp'; } };
  vivas = vivas.filter(v => v.el.isConnected || (vista.unobserve(v.el), v.fora(), false)); if (vivas.length > 6) return null; const v = el._kz = new Vivo(el); vivas.push(v); vista.observe(el); return v; };
const todos = r => (r || document).querySelectorAll('.kz[data-vivo]').forEach(window.pxKzVivo); window.pxKzTodos = todos; todos();
}
