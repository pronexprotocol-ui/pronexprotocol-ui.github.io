/* ---------- o motor ---------- */
// o que se vê do mundo dele: meio corpo (assenta na borda de baixo), corpo inteiro, sentado numa borda (a borda fica a 67,4% da altura) e cara
const QUADROS = { meio: [-345, -912, 690, 529], corpo: [-300, -940, 600, 960], sentado: [-270, -540, 540, 801], cara: [-118, -896, 240, 240] };
const FOTO = { parado: 0, entrar: 1.25, acenar: 1, mostrar: 1, apontar: .5, certo: 1.25, errado: 1.6, pensar: .5, falar: .9, vitoria: .95, coroa: 2.5, desenhar: 4.3, ler: 1, procurar: .6, andar: .5, sentar: 2, revelar: 1, apresentar: 0, confiante: 1, chamar: 0, uau: .85, explicar: 5.8, indicar: 2.6, cima: 2.4, um: 1, dois: 1, tres: 1, branca: 0, convidar: 0 }, OLHA = { ler: .1, desenhar: .15, procurar: .1, 'andar-e': .3, 'certo-e': .2, 'apontar-e': .4, apontar: .4, pensar: .35, andar: .3, vitoria: .2, certo: .2, coroa: .2, entrar: .2 };
const novaMola = () => ({ cab: { x: 0, y: 0 }, br: 0, co: 0, fi: [0, 0], v: null });
// cabelo, brinco, colar e cordões: ficam para trás e chegam depois
function molas(S, O, dt) { const A = [O.C[0], O.C[1], O.n[0], O.n[1]]; if (!S.v) { S.v = { p: A.slice(), q: [0, 0, 0, 0], a: [0, 0, 0], w: [0, 0, 0] }; return; } const V = S.v; dt = min(dt, .05); const n = max(1, Math.ceil(dt * 120)), h = dt / n;
  for (let i = 0; i < n; i++) { for (let k = 0; k < 4; k++) { V.q[k] += ((A[k] - V.p[k]) * 210 - V.q[k] * 15) * h; V.p[k] += V.q[k] * h; } const f = [(V.p[0] - A[0]) * -.012, (V.p[2] - A[2]) * -.011, (V.p[2] - A[2]) * -.014], w = [150, 95, 70], c = [6, 4.5, 4]; for (let k = 0; k < 3; k++) { V.w[k] += ((f[k] - V.a[k]) * w[k] - V.w[k] * c[k]) * h; V.a[k] += V.w[k] * h; } }
  S.cab.x = clamp((V.p[0] - A[0]) * .62, -20, 20); S.cab.y = clamp((V.p[1] - A[1]) * .42, -20, 16); S.br = clamp(V.a[0], -.6, .6); S.co = clamp(V.a[1], -.6, .6); S.fi = [clamp(-V.a[2], -.6, .6), clamp(-V.a[2] * .85, -.6, .6)]; }
const acaso = x => { const v = sin(x * 127.1) * 43758.5453; return v - Math.floor(v); };
function vida(p, t, sem) { p.ar = .5 + .5 * sin(t * 1.75); p.cab = [p.cab[0] + sin(t * .7 + sem) * .012, p.cab[1] + sin(t * 1.75 - .5) * .008, p.cab[2]]; const u = t + sem * 3.1, i = Math.floor(u / 3.3), q = u / 3.3 - i, m = .25 + acaso(i + sem) * .5, d = abs(q - m) * 3.3, e = acaso(i * 3 + sem) > .8 ? min(d, abs(q - m - .09) * 3.3) : d; if (e < .1) { const f = suave(e / .1); p.cara = { ...p.cara, olho: p.cara.olho.map(o => o * (.02 + .98 * f)) }; } return p; }
function pinta(g, p, S, a, t, coroa) { return boneco(g, p, S, coroa && !(a && a.cabeca) ? { ...(a || {}), cabeca: (g, O, q, t_, k, K) => coroaCai(g, O, { k: 2 }, t_, k, K) } : a || {}, t); }
// para fora: um instante exato, sempre igual (vídeos e imagens). o = {gesto, t, quadro, x, y, w (largura do quadro), coroa, fala: [largura, abertura, sorriso, redonda, dentes] quando há uma voz gravada}
function instante(g, o) { const Q = QUADROS[o.quadro || 'meio'], a = G[o.gesto], z = o.w / Q[2], S = novaMola(), faz = t => vida(pose(o.gesto, t), (o.relogio || 0) + t, 2); for (let k = 30; k > 0; k--) molas(S, ossos(faz(max(a.ciclo ? -9 : 0, o.t - k / 60))), 1 / 60); g.save(); g.translate(o.x - Q[0] * z, o.y - Q[1] * z); g.scale(z, z); let p = faz(o.t); if (o.de) { const b = faz2(o.de, o.deT, (o.relogio || 0) + o.t); p = meio(b, p, suave(o.mistura)); } if (o.fala) { const f = o.fala; p.cara = { ...p.cara, boca: { ...p.cara.boca, w: f[0], a: f[1], c: f[2], r: f[3], g: f[4], x: 0, t: 0 } }; p.cab = [p.cab[0], p.cab[1] - f[1] * .035, p.cab[2]]; } const O = pinta(g, p, S, a, o.t, o.coroa); g.restore(); return O; }
function faz2(n, t, r) { return vida(pose(n, t), r, 2); }
window.pxKz = { instante, QUADROS, GESTOS: Object.keys(G), dura: n => G[n].d, FOTO };

const eu = document.currentScript || document.querySelector('script[src*="kz.js"]'), PASTA = eu ? eu.src.replace(/kz\.js.*$/, 'kz/') : 'comum/kz/', calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;
const olhar = { x: 0, y: 0, viu: 0 }; addEventListener('pointermove', e => { olhar.x = e.clientX; olhar.y = e.clientY; olhar.viu = performance.now(); }, { passive: true }); addEventListener('pointerdown', e => { olhar.x = e.clientX; olhar.y = e.clientY; olhar.viu = performance.now(); }, { passive: true });
const escuro = el => { for (let x = el; x; x = x.parentElement) { const c = getComputedStyle(x).backgroundColor.match(/[\d.]+/g); if (c && (c.length < 4 || +c[3] > .5)) return c[0] * .299 + c[1] * .587 + c[2] * .114 < 58; } return false; };
let vivas = [], anda = 0, antes = 0, fraco = false, conta = 0, soma = 0, ultimo = 0;
function Vivo(el) {
  const v = this, cv = document.createElement('canvas'), g = cv.getContext('2d'), quadro = el.dataset.quadro || 'meio', Q = QUADROS[quadro], fx = quadro === 'cara' ? 0 : quadro === 'meio' ? .1 : .3, fy = quadro === 'cara' ? 0 : quadro === 'meio' ? .36 : .2, fb = quadro === 'meio' || quadro === 'cara' ? 0 : .03;
  v.el = el; v.visto = false; let base = G[el.dataset.kz] ? el.dataset.kz : 'parado', S = novaMola(), sem = Math.random() * 9, coroa = false, tinta2 = null, luz = false, esc_ = 1, ult = 0, lx = 0, ly = 0; const fila = (el.dataset.entrada || '').split(',').filter(n => G[n]); if (!G[base].ciclo) { fila.push(base); coroa = base === 'coroa'; base = 'parado'; }   // um gesto que acaba faz-se uma vez
  const umaVez = n => n && G[n].ciclo ? Math.max(1900, G[n].d * 1000) : 0;   // na chegada, um gesto que se repete faz-se uma vez
  let act = { n: fila[0] || base, t0: 0, ate: 0, ms: umaVez(fila.shift()) }, dePose = null, tm = 0, pUlt = null;
  cv.setAttribute('aria-hidden', 'true'); cv.className = 'kz-v'; cv.style.cssText = 'left:' + -fx * 100 + '%;top:' + -fy * 100 + '%;width:' + (1 + 2 * fx) * 100 + '%;height:' + (1 + fy + fb) * 100 + '%;right:auto;bottom:auto'; el.appendChild(cv);
  v.medir = () => { const d = min(fraco ? 1.25 : 2, devicePixelRatio || 1), W = el.clientWidth; if (!W) return; esc_ = min(W * d, 1300) / Q[2]; const w = Math.round(Q[2] * (1 + 2 * fx) * esc_), h = Math.round(Q[3] * (1 + fy + fb) * esc_); if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; } luz = escuro(el); };
  const passa = (n, agora, ms) => { dePose = pUlt; tm = agora; act = { n, t0: agora, ate: ms ? agora + ms : 0 }; };
  v.fazer = (n, ms) => { if (!G[n]) return; if (n === 'coroa') coroa = true; fila.length = 0; if (!v.visto) { act = { n, t0: 0, ate: 0, ms }; return; } if (act.n === n && G[n].ciclo && !ms) return; passa(n, performance.now(), G[n].ciclo ? ms || 0 : 0); };
  v.casa = n => { if (G[n]) { const era = base; base = n; if (act.n === era && G[era].ciclo) v.visto ? passa(n, performance.now()) : act = { n, t0: 0, ate: 0 }; } };
  v.pinta = agora => {
    if (!act.t0) { act.t0 = agora; if (act.ms) act.ate = agora + act.ms; } let a = G[act.n], t = (agora - act.t0) / 1000;
    if (!a.ciclo && t >= a.d || act.ate && agora > act.ate) { const f = fila.shift(); passa(f || base, agora, umaVez(f)); a = G[act.n]; t = 0; }
    let p = pose(act.n, t); if (dePose) { const k = (agora - tm) / 300; if (k >= 1) dePose = null; else p = meio(dePose, p, suave(k)); }
    // olha para o dedo ou para o rato, se mexeu há pouco
    const r = el.getBoundingClientRect(), perto = olhar.viu && agora - olhar.viu < 4000, o = OLHA[act.n] === undefined ? 1 : OLHA[act.n], ax = perto ? clamp((olhar.x - r.left - r.width / 2) / 420, -1, 1) : 0, ay = perto ? clamp((olhar.y - r.top - r.height * .3) / 420, -1, 1) : 0, dt = min(.05, (agora - (ult || agora)) / 1000), f = 1 - Math.exp(-dt * 7); lx += (ax * o - lx) * f; ly += (ay * o - ly) * f; pUlt = p;
    const m = abs(lx) + abs(ly); p = { ...p, cab: [clamp(p.cab[0] * (1 - min(.7, m * .6)) + lx * .3, -.62, .62), p.cab[1] + ly * .16, p.cab[2]], tronco: [p.tronco[0] + lx * .07, p.tronco[1], p.tronco[2]], cara: { ...p.cara, olhar: [clamp(p.cara.olhar[0] * (1 - min(1, m)) + lx * .8, -1, 1), clamp(p.cara.olhar[1] * (1 - min(1, m)) + ly * .8, -1, 1)] } };
    if (luz) p.chao = 0; p = vida(p, agora / 1000, sem); molas(S, ossos(p), dt); ult = agora;
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cv.width, cv.height); g.setTransform(esc_, 0, 0, esc_, (Q[2] * fx - Q[0]) * esc_, (Q[3] * fy - Q[1]) * esc_); pinta(g, p, S, a, t, coroa);
    if (luz) { if (!tinta2) tinta2 = document.createElement('canvas'); const x = tinta2.getContext('2d'); if (tinta2.width !== cv.width || tinta2.height !== cv.height) { tinta2.width = cv.width; tinta2.height = cv.height; } x.globalCompositeOperation = 'copy'; x.drawImage(cv, 0, 0); x.globalCompositeOperation = 'source-in'; x.fillStyle = '#8C84E8'; x.fillRect(0, 0, cv.width, cv.height); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'destination-over'; const e = max(1.2, 4 * esc_); for (const [i, j] of fraco ? [[.8, .8], [-.8, -.8]] : [[1, 0], [-1, 0], [0, 1], [0, -1]]) g.drawImage(tinta2, i * e, j * e); g.globalCompositeOperation = 'source-over'; }
    if (!v.on) { v.on = 1; el.classList.add('on'); }
  };
  v.calma = () => act.n === 'parado' && !dePose && abs(lx) + abs(ly) < .02;
}
// 60 por segundo enquanto há gesto; parado, 30 chegam e poupam bateria
function ciclo(agora) { anda = 0; const passou = agora - ultimo; ultimo = agora; if (!fraco && passou < 200) { soma += passou; if (++conta >= 24) { if (soma / conta > 27) { fraco = true; vivas.forEach(v => v.visto && v.medir()); } conta = soma = 0; } }   // aparelho cansado: menos pontos e 30 por segundo
  const L = vivas.filter(v => v.visto); if (!L.length || document.hidden) return; const lento = L.every(v => v.calma && v.calma()); if (agora - antes > (lento || fraco ? 30 : 14)) { antes = agora; L.forEach(v => { if (v.el.isConnected) v.pinta(agora); else v.visto = false; }); } anda = requestAnimationFrame(ciclo); }
const acorda = () => { if (!anda && !document.hidden) anda = requestAnimationFrame(ciclo); }; document.addEventListener('visibilitychange', acorda);
const vista = 'IntersectionObserver' in window ? new IntersectionObserver(l => l.forEach(e => { const v = e.target._kz; if (!v || !v.medir) return; v.visto = e.isIntersecting; if (v.visto) { v.medir(); acorda(); } }), { rootMargin: '60px' }) : null;
addEventListener('resize', () => vivas.forEach(v => v.medir && v.medir())); new MutationObserver(() => setTimeout(() => vivas.forEach(v => v.visto && v.medir()), 60)).observe(document.documentElement, { attributes: true, attributeFilter: ['class', 'data-tema', 'data-theme'] });
window.pxKzVivo = el => { if (!el) return null; if (el._kz) return el._kz; const img = el.querySelector('img');
  if (calmo || !vista) return el._kz = { fazer() { /* fica a imagem */ }, casa(n) { if (img && G[n]) img.src = PASTA + n + (el.dataset.quadro === 'corpo' ? '-c' : '') + '.webp'; } };
  vivas = vivas.filter(v => v.el.isConnected || (vista.unobserve(v.el), false)); if (vivas.length > 6) return null; const v = el._kz = new Vivo(el); vivas.push(v); vista.observe(el); return v; };
const todos = r => (r || document).querySelectorAll('.kz[data-vivo]').forEach(window.pxKzVivo); window.pxKzTodos = todos; todos();
