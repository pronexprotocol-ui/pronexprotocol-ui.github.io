/* PRONEX · script.js — o que mexe no site. Sem bibliotecas.
   1. tema, menu e pesquisa      4. peça que roda ao arrastar     7. marcação
   2. olhos do Nex               5. vídeo                         8. estado do projeto
   3. cena do início             6. orçamento (uma pergunta de cada vez) */
(function () {
  'use strict';
  const d = document, raiz = d.documentElement, EN = raiz.lang === 'en', $ = (s, e) => (e || d).querySelector(s), $$ = (s, e) => [...(e || d).querySelectorAll(s)];
  const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches, _ = (pt, en) => (EN ? en : pt);
  const guarda = { ler: k => { try { return localStorage.getItem(k); } catch (e) { return null; } }, por: (k, v) => { try { localStorage.setItem(k, v); } catch (e) { /* navegação privada */ } }, tirar: k => { try { localStorage.removeItem(k); } catch (e) { /* idem */ } } };
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const carimbo = ((d.currentScript || {}).src || '').replace(/^[^?]*/, '');   // o mesmo «?v=» deste ficheiro, para nunca juntar versões
  const base = ($('.pxh-l img') || {}).src ? $('.pxh-l img').src.replace(/comum\/.*$/, '') : '/';

  /* a barra de deslizar do computador não conta para «100vw» (o mesmo que comum/menu.js faz nas apps) */
  const barra = () => { const b = innerWidth - raiz.clientWidth; raiz.style.setProperty('--sb', (b > 0 && b < 30 ? b : 0) + 'px'); };
  barra(); addEventListener('resize', barra); if (window.ResizeObserver) new ResizeObserver(barra).observe(raiz);

  /* ---------- 1. Tema, menu e pesquisa ---------- */
  const claro = () => raiz.getAttribute('data-theme') === 'light';
  const tema = v => { if (v) raiz.setAttribute('data-theme', 'light'); else raiz.removeAttribute('data-theme'); };
  const gaveta = $('#pxgav');
  const acoes = {
    tema() { const v = !claro(); tema(v); guarda.por('pronex-tema-comum', v ? 'claro' : 'escuro'); guarda.por('pronex-tema', v ? 'light' : 'dark'); },
    menu() { gaveta.showModal(); }, fechar() { gaveta.close(); },
    procurar() { const abre = () => window.pxProcurar({ base, lingua: EN ? 'en' : 'pt' }); if (window.pxProcurar) abre(); else carrega('comum/icones.js', () => carrega('comum/menu.js', () => carrega('comum/procurar.js', abre))); },
    instalar() { if (pedido) { pedido.prompt(); pedido = null; } else location.href = base + (EN ? 'en/' : '') + 'study.html#instalar'; }
  };
  d.addEventListener('click', e => { const b = e.target.closest('[data-pxa]'); if (b && acoes[b.dataset.pxa]) acoes[b.dataset.pxa](); if (gaveta && e.target === gaveta) gaveta.close(); });
  d.addEventListener('keydown', e => { if (e.key === '/' && !/INPUT|TEXTAREA|SELECT/.test((d.activeElement || {}).tagName)) { e.preventDefault(); acoes.procurar(); } });
  addEventListener('storage', e => { if (e.key === 'pronex-tema-comum' && e.newValue) tema(e.newValue === 'claro' || (e.newValue === 'auto' && matchMedia('(prefers-color-scheme: light)').matches)); });
  let pedido = null; addEventListener('beforeinstallprompt', e => { e.preventDefault(); pedido = e; });
  // a descer a página, os separadores escondem-se; a subir, voltam
  const topo = $('.pxh'); let antes = 0; addEventListener('scroll', () => { const y = scrollY; if (Math.abs(y - antes) < 6) return; topo.classList.toggle('desce', y > antes && y > 160); antes = y; }, { passive: true });
  // carrega um ficheiro só quando faz falta. Se a rede falhar, o botão não fica avariado: diz o que se passou e o toque seguinte tenta outra vez
  let clique = -1e9; d.addEventListener('click', () => { clique = performance.now(); }, true);
  const avisa = t => { let a = $('.avisa'); if (!a) { a = d.createElement('p'); a.className = 'avisa'; a.setAttribute('role', 'status'); d.body.append(a); } a.textContent = t; a.classList.remove('foi'); clearTimeout(a._t); a._t = setTimeout(() => a.classList.add('foi'), 4200); };
  function carrega(f, fim) {
    const v = d.querySelector('script[data-f="' + f + '"]'); if (v) { if (v.dataset.ok) fim(); else v.addEventListener('load', fim); return; }
    const s = d.createElement('script'), meu = performance.now() - clique < 900, demora = meu ? setTimeout(() => raiz.classList.add('a-carregar'), 250) : 0, pronto = () => { clearTimeout(demora); raiz.classList.remove('a-carregar'); };
    s.src = base + f + carimbo; s.dataset.f = f; s.addEventListener('load', () => { s.dataset.ok = '1'; pronto(); fim(); });
    s.addEventListener('error', () => { pronto(); s.remove(); if (meu || performance.now() - clique < 9000) avisa(_('Sem ligação à internet. Toca outra vez.', 'No internet connection. Tap again.')); }); d.head.appendChild(s);
  }
  // o que os botões pedem desce logo a seguir à página, quando não há mais nada para fazer: assim abrem no momento
  addEventListener('load', () => { if ((navigator.connection || {}).saveData || window.pxLeitura && pxLeitura.v.d) return; (window.requestIdleCallback || (f => setTimeout(f, 1200)))(() => ['icones', 'menu', 'procurar', 'leitor', 'guia'].forEach(n => { const l = d.createElement('link'); l.rel = 'prefetch'; l.href = base + 'comum/' + n + '.js' + carimbo; d.head.append(l); }), { timeout: 4000 }); });
  // a abertura, uma vez por visita e igual à das apps
  const abre = $('#pxs'); if (abre) { if (raiz.classList.contains('abre')) { try { sessionStorage.setItem('pronex-splash', '1'); } catch (e) { /* sem acesso */ } const ele = $('.cena-n .kz'); if (ele && !calmo) ele.removeAttribute('data-vivo'); carrega('comum/abertura.js', () => window.pxAbertura(() => { if (!ele) return; ele.setAttribute('data-vivo', ''); if (window.pxKzTodos) window.pxKzTodos(); })); } else abre.remove(); }

  /* ---------- 2. O menu mostra os ecrãs da parte em que está o rato, as filas arrastam-se e o Kaizer mexe-se ---------- */
  { let volta = 0; const bloco = $('.pxh-b'), grupos = $$('.pxn-g', bloco), casa = ($('.pxh-n [aria-current]', bloco) || { dataset: { tab: 'inicio' } }).dataset.tab, mostra = id => grupos.forEach(g => { g.hidden = g.dataset.de !== id; });
    bloco.addEventListener('pointerover', e => { if (e.pointerType !== 'mouse') return; const t = e.target.closest('.pxh-n [data-tab]'); clearTimeout(volta); if (t) volta = setTimeout(() => mostra(t.dataset.tab), 90); });
    bloco.addEventListener('pointerleave', () => { clearTimeout(volta); volta = setTimeout(() => mostra(casa), 260); }); }
  if ($('.pxfl') || ($('#pxn') && innerWidth < 980)) carrega('comum/fila.js', () => {});
  if ($('.kz') && !calmo) { setTimeout(() => carrega('comum/kz.js', () => {}), 80); }   // já, e não depois de tudo: numa rede lenta ele ficava parado

  /* ---------- 2b. Separadores: um assunto de cada vez; #nome no endereço abre o certo ---------- */
  const abreSep = (bt, foco) => { const s = bt.closest('.sepx'); [...s.firstElementChild.children].forEach(x => { const on = x === bt; x.setAttribute('aria-selected', on); x.tabIndex = on ? 0 : -1; const p = d.getElementById(x.getAttribute('aria-controls')); if (p) p.classList.toggle('on', on); }); if (foco) bt.focus(); };
  $$('.sepx-b').forEach(b => { b.addEventListener('click', e => { const t = e.target.closest('[role=tab]'); if (t) abreSep(t); }); b.addEventListener('keydown', e => { const L = [...b.children], i = L.indexOf(d.activeElement), n = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (i < 0 || !n) return; e.preventDefault(); abreSep(L[(i + n + L.length) % L.length], true); }); });
  const porEndereco = () => { const h = location.hash.slice(1); if (!/^[\w-]+$/.test(h)) return; const bt = $$('.sepx-b [role=tab]').find(x => x.getAttribute('aria-controls').replace(/^[^-]+-/, '') === h); if (bt) { abreSep(bt); setTimeout(() => bt.closest('.sepx').scrollIntoView({ block: 'start', behavior: 'instant' }), 60); } }; porEndereco(); addEventListener('hashchange', porEndereco);

  /* ---------- 2c. «Qual é o meu?»: quatro perguntas e o formato certo ---------- */
  const aj = $('#escolher');
  if (aj) { const r = $('.ajuda-r', aj), T = JSON.parse(r.dataset.textos), F = JSON.parse(r.dataset.formatos), v = n => ($('[name="q-' + n + '"]:checked', aj) || {}).value;
    const ver = () => { const a = v('faz'), m = v('marca'), s = v('site'), l = v('lingua'); if (!a || !m || !s || !l) { r.innerHTML = '<p>' + esc(T.falta) + '</p>'; return; } const id = s === 'sim' ? 'redesign' : m === 'nao' && a === 'varios' ? 'pack' : { mostrar: 'cartao', um: 'landing', varios: 'site' }[a], f = F[id]; r.innerHTML = '<small>' + esc(T.sug) + '</small><h3>' + esc(f[0]) + ' <b>' + esc(f[2]) + '</b></h3><p>' + esc(f[1]) + '</p><div class="botoes"><a class="pxb1" href="' + f[4] + (l === 'mais' ? '&extra=ingles' : '') + '">' + esc(T.calc) + '</a><a class="liga" href="' + f[3] + '">' + esc(T.ver) + '</a></div>'; };
    aj.addEventListener('change', ver); aj.addEventListener('submit', e => e.preventDefault()); ver(); }

  /* ---------- 3 e 4. Filas de imagens (a cena do início e a peça que roda) ----------
     Uma animação feita de imagens só corre bem se cada uma já estiver descodificada quando chega a sua vez. Por isso: os ficheiros descem por ordem de utilidade (primeiro uma em cada oito, depois as do meio),
     ficam comprimidos em memória, e só as que estão perto da imagem atual se descodificam, fora da linha principal (createImageBitmap). Enquanto uma não chega, mostra-se a mais próxima. */
  const pelicula = ({ tela, n, ficheiro, volta, perto = 12 }) => {
    const g = tela.getContext('2d'), B = [], M = new Map(), aFazer = new Set(), podeBm = !!window.createImageBitmap; let agora = -1, posto = -1, sentido = 1;
    const dentro = k => volta ? (k % n + n) % n : k, longe = (a, b) => { const x = Math.abs(a - b); return volta ? Math.min(x, n - x) : x; };
    const pinta = forca => { if (agora < 0) return; let bom = -1, d = 1e9; for (const k of M.keys()) { const x = longe(k, agora); if (x < d) { d = x; bom = k; } } if (bom < 0 || bom === posto && !forca) return; posto = bom; g.clearRect(0, 0, tela.width, tela.height); g.drawImage(M.get(bom), 0, 0, tela.width, tela.height); };
    const chega = (k, im) => { aFazer.delete(k); if (longe(k, agora < 0 ? 0 : agora) > perto * 2 + 4) { if (im.close) im.close(); return; } M.set(k, im); pinta(); };
    const abre = k => { if (M.has(k) || aFazer.has(k) || !B[k]) return; aFazer.add(k); if (podeBm) createImageBitmap(B[k]).then(im => chega(k, im), () => aFazer.delete(k)); else { const im = new Image(), u = URL.createObjectURL(B[k]); im.onload = () => { URL.revokeObjectURL(u); chega(k, im); }; im.src = u; } };
    const prepara = () => { const c = agora < 0 ? 0 : agora; for (let i = 0; i <= perto && aFazer.size < 5; i++) for (const k of i ? [c + i * sentido, c - i * sentido] : [c]) { const q = dentro(k); if (q >= 0 && q < n) abre(q); } for (const [k, im] of M) if (longe(k, c) > perto * 2 + 4) { M.delete(k); if (im.close) im.close(); } };
    const ordem = []; for (const p of [8, 4, 2, 1]) for (let k = 0; k < n; k += p) if (!ordem.includes(k)) ordem.push(k);
    let prox = 0, limite = 0, aDescer = 0; const desce = () => { while (aDescer < 5 && prox < limite) { const k = ordem[prox++]; aDescer++; fetch(ficheiro(k)).then(r => r.ok ? r.blob() : Promise.reject(r.status)).then(b => { B[k] = b; prepara(); }).catch(() => { /* sem rede: fica a mais próxima */ }).finally(() => { aDescer--; desce(); }); } };
    return { pede(parte) { limite = Math.max(limite, Math.ceil(n * parte)); desce(); }, vai(k) { k = dentro(Math.round(k)); if (k === agora) return; if (!volta && agora >= 0) sentido = k > agora ? 1 : -1; agora = k; prepara(); pinta(); } };
  }, rede = navigator.connection || {}, poupa = !!rede.saveData || !!(window.pxLeitura && pxLeitura.v.d) || /2g|3g/.test(rede.effectiveType || '');

  // a cena do início: o Nex tem a peça na palma e, ao deslizar, estende o braço e entrega-a; ela cresce, monta-se e acaba numa página. O movimento persegue a posição da página com suavidade, por isso não salta com a roda do rato nem com um gesto rápido
  const cena = $('#cena');
  if (cena) {
    const tela = $('.cena-c', cena), leve = innerWidth < 900, N = 87, lista = $('.cena-p', cena), P = $$('li', lista), eu = $('.cena-n', cena), kz = $('.kz', eu), titulo = $('.cena-t', cena), h1 = $('h1', titulo), filme = pelicula({ tela, n: N, perto: leve ? 9 : 14, ficheiro: k => base + 'comum/cena/' + (leve ? 'p' : 'g') + '/' + String(k).padStart(2, '0') + '.webp' + carimbo });
    if (leve) { tela.width = 720; tela.height = 605; }   // no telemóvel a tela tem o tamanho exato das imagens: nada se redimensiona ao desenhar
    const cl = v => Math.max(0, Math.min(1, v)), su = (a, b, x) => { const t = cl((x - a) / (b - a)); return t * t * (3 - 2 * t); };
    const JAN = [.085, .5, .76];   // onde começa cada frase; uma sai por cima antes de a seguinte entrar por baixo
    // onde está a palma dele em cada instante do gesto «entregar-e» [instante, x, y], em partes do quadro; mede-se com /comum/_fabrico/kz (gestos.js)
    const PALMA = [[0, .108, .60], [.14, .108, .60], [.27, .084, .59], [.4, .022, .535], [.56, .023, .53], [.72, .043, .563], [1, .047, .566]];
    const palma = t => { let i = 0; while (i < PALMA.length - 2 && t > PALMA[i + 1][0]) i++; const a = PALMA[i], b = PALMA[i + 1], k = cl((t - a[0]) / (b[0] - a[0])); return [a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; };
    let alvo = 0, p = -1, quadro = 0, antes_ = 0, m = null;
    const mede = () => {
      const L = tela.offsetParent.getBoundingClientRect(), K = kz.getBoundingClientRect(), topo = (leve ? 104 : 136) - (L.top - $('.palco', cena).getBoundingClientRect().top); lista.style.top = topo + 'px';
      const fx = K.left - L.left, fy = K.top - L.top, baixo = topo + Math.max(...P.map(l => l.offsetHeight)) + 14, menu = leve ? 0 : 22;
      // as frases sobem um pouco: ao deslizar, a segunda placa do menu recolhe e deixa esse lugar. A peça ocupa 84% da largura e 73% da altura da imagem; o resto é margem transparente
      const larg = leve ? L.width - 4 : fx + K.width * .12, alt = Math.max(150, leve ? fy + K.height * .02 - baixo : L.height - baixo - menu), w = Math.min(larg / .84, alt / .73 / .84), a = w * .84, cx = leve ? L.width / 2 : larg / 2, cy = baixo + alt / 2;
      tela.style.width = w.toFixed(0) + 'px'; m = { h: Math.max(1, cena.offsetHeight - innerHeight), y: cena.getBoundingClientRect().top + scrollY, fx, fy, fw: K.width, fh: K.height, w, a, cx, cy: cy - a * .015, z: K.width * .4 / (w * .84) }; cena.classList.add('pronta');
    };
    const poe = () => {
      titulo.style.opacity = cl(1 - p * 12); titulo.style.transform = 'translate3d(0,' + (-140 * p).toFixed(1) + 'px,0)'; cena.classList.toggle('foi', p > .09);
      const t = p < .3 ? p / .3 * .4 : .4 + cl((p - .3) / .6) * .6, s = su(.05, .34, p), [hx, hy] = palma(t); if (kz._kz && kz._kz.guia) kz._kz.guia(t);
      // pousada na palma (o fundo da peça toca na mão) e daí até ao seu lugar
      const z = m.z + (1 - m.z) * s, x0 = m.fx + hx * m.fw, y0 = m.fy + hy * m.fh - m.a * .36 * m.z, x = x0 + (m.cx - x0) * s, y = y0 + (m.cy - y0) * s - Math.sin(Math.PI * s) * m.fh * .06;
      tela.style.transform = 'translate3d(' + (x - m.w / 2).toFixed(1) + 'px,' + (y - m.a / 2).toFixed(1) + 'px,0) scale(' + z.toFixed(4) + ')';
      filme.vai(cl((p - .06) / .86) * (N - 1)); P.forEach((l, i) => { const e = su(JAN[i], JAN[i] + .05, p), v = i < 2 ? su(JAN[i + 1] - .045, JAN[i + 1], p) : 0; l.style.opacity = (e * (1 - v)).toFixed(3); l.style.transform = 'translate3d(0,' + (54 * (1 - e) - 54 * v).toFixed(1) + 'px,0)'; });
    };
    const anda = t => { quadro = 0; const dt = Math.min(.05, (t - (antes_ || t - 16)) / 1000); antes_ = t; const falta = alvo - p; if (Math.abs(falta) < .0004) p = alvo; else p += falta * (1 - Math.exp(-dt * 13)); poe(); if (p !== alvo) quadro = requestAnimationFrame(anda); else antes_ = 0; };
    const rola = () => { alvo = calmo ? 0 : cl((scrollY - m.y) / m.h); if (alvo > 0) filme.pede(1); if (p < 0) { p = alvo; poe(); return; } if (alvo !== p && !quadro) quadro = requestAnimationFrame(anda); };
    filme.pede(.02); mede(); rola(); addEventListener('scroll', rola, { passive: true }); const refaz = () => { mede(); p = -1; rola(); }; addEventListener('resize', refaz); if (document.fonts && document.fonts.ready) document.fonts.ready.then(refaz); if (!calmo) { setTimeout(() => filme.pede(.13), 500); addEventListener('load', () => { refaz(); if (!poupa) { setTimeout(() => filme.pede(.26), 200); setTimeout(() => filme.pede(1), 1500); } }); }
  }

  // uma peça que roda ao arrastar; sozinha, dá uma volta devagar, e só enquanto está à vista
  $$('[data-gira]').forEach(c => {
    const N = 108, f = pelicula({ tela: $('canvas', c), n: N, volta: true, perto: 12, ficheiro: k => base + 'comum/objetos/gira/' + String(k).padStart(3, '0') + '.webp' + carimbo }), POR_SI = calmo || poupa ? 0 : N / 7; let a = 0, vel = POR_SI, x0 = null, t0 = 0, quadro = 0, visto = false;
    f.vai(0); f.pede(1 / N);   // 9.16: ao abrir vem uma imagem; as outras só quando a peça está à vista (com poupança de dados, só quando alguém lhe toca)
    const roda = t => { quadro = 0; if (!visto) return; const dt = Math.min(.05, (t - (t0 || t)) / 1000); t0 = t; if (x0 === null) { vel += (POR_SI - vel) * (1 - Math.exp(-dt * 2.4)); a += vel * dt; f.vai(a); } if (x0 !== null || Math.abs(vel) > .05) quadro = requestAnimationFrame(roda); }, anda = () => { if (!quadro && visto) { t0 = 0; quadro = requestAnimationFrame(roda); } };
    if (window.IntersectionObserver) new IntersectionObserver(l => { visto = l[l.length - 1].isIntersecting; if (visto && !poupa) f.pede(1); anda(); }).observe(c); else { visto = true; f.pede(1); anda(); }
    let tm = 0; c.addEventListener('pointerdown', e => { f.pede(1); x0 = e.clientX; tm = e.timeStamp; vel = 0; try { c.setPointerCapture(e.pointerId); } catch (x) { /* dedo já levantado */ } });
    c.addEventListener('pointermove', e => { if (x0 === null) return; const d = (e.clientX - x0) * N / 460, dt = Math.max(.004, (e.timeStamp - tm) / 1000); tm = e.timeStamp; x0 = e.clientX; a += d; vel = vel * .6 + Math.max(-260, Math.min(260, d / dt)) * .4; f.vai(a); });
    ['pointerup', 'pointercancel'].forEach(n => c.addEventListener(n, () => { x0 = null; anda(); }));
  });

  /* ---------- 4b. O que mexe ao deslizar ----------
     É estilo (comum/estilo.css, parte 12) e não gasta código. Só onde o navegador não sabe ligar uma animação ao deslizar é que cada peça entra uma vez, por aqui. */
  if (!calmo && window.IntersectionObserver && !CSS.supports('animation-timeline: view()')) {
    const io = new IntersectionObserver(l => l.forEach(x => { const e = x.target; if (!e._r) { e._r = 1; if (x.boundingClientRect.top > innerHeight) e.classList.add('r-antes'); else io.unobserve(e); return; } if (!x.isIntersecting) return; io.unobserve(e); e.classList.add('r-vem'); e.classList.remove('r-antes'); setTimeout(() => e.classList.remove('r-vem'), 800); }));
    $$('.sec-c,.grelha>*,.obras3>*,.setor,.sec .pxfil,.convite,.faq>details,.pxfl').forEach(e => io.observe(e));
  }

  /* ---------- 5. Vídeo ---------- */
  // o leitor é o mesmo das apps (comum/leitor.js); carrega-se quando faz falta
  const leitor = fim => carrega('comum/icones.js', () => carrega('comum/leitor.js', fim)), guia = fim => leitor(() => carrega('comum/kz.js', () => carrega('comum/guia.js', fim)));
  $$('[data-filme]').forEach(b => b.addEventListener('click', () => { const n = b.dataset.filme.replace(/^.*\/|\.mp4$/g, ''); leitor(() => window.pxVideo({ nome: n, titulo: b.getAttribute('aria-label'), dois: true, de: +b.dataset.de || 0 })); }));
  acoes.volta = () => { gaveta.close(); guia(() => window.pxGuia.volta('site')); };
  // tocar no Nex e nas figuras (comum/guia.js) chega depois de a página estar pronta
  addEventListener('load', () => setTimeout(() => { if ($('.kz[data-vivo],.pxpn-f>img')) carrega('comum/guia.js', () => {}); }, 900));
  // a primeira vez que alguém chega ao Início: o vídeo dos serviços (salta-se com um toque) e, a seguir, a volta guiada
  let conhece = true; try { conhece = !!((JSON.parse(localStorage.getItem('x93-guia')) || {}).v || {}).marca; } catch (e) { conhece = false; }
  if ($('#casa') && !conhece && !location.hash && (!navigator.webdriver || sessionStorage.getItem('px-guia') === '1')) { const abre = () => guia(() => window.pxGuia.primeira({ id: 'marca', video: EN ? 'marca-en' : 'marca', titulo: _('O que a PRONEX faz', 'What PRONEX makes'), depois: viu => { if (viu) window.pxGuia.volta('site', null, true); } })); const ver = n => { if (!d.getElementById('pxs')) abre(); else if (n < 40) setTimeout(() => ver(n + 1), 150); }; addEventListener('load', () => setTimeout(() => ver(0), 500)); }

  /* ---------- 5b. Quem já usa a app: «Continua onde ficaste» ----------
     Lê só o resumo que Estudar e Trabalhos deixam neste aparelho (pronex-resumo); nada sai daqui. Sem resumo, não aparece nada. */
  const cont = $('#continuar'); if (cont) { let R = {}; try { R = JSON.parse(localStorage.getItem('pronex-resumo')) || {}; } catch (e) { R = {}; } const S = R.study, F = R.freelancer, M = S && S.foco, L = [], cor = c => (/^#[0-9a-f]{6}$/i.test(c || '') ? c : '#C0B2FF');
    if (M && M.nome && (M.ja || S.perfil && S.perfil.feitos)) L.push([_('Continua em ', 'Carry on with ') + M.nome, S.teste === 0 ? _('O teste é hoje', 'Your test is today') : S.teste === 1 ? _('O teste é amanhã', 'Your test is tomorrow') : S.teste > 1 ? _('Faltam ' + S.teste + ' dias para o teste', S.teste + ' days until your test') : S.rever ? S.rever + _(S.rever === 1 ? ' erro para rever hoje' : ' erros para rever hoje', S.rever === 1 ? ' mistake to review today' : ' mistakes to review today') : M.seg ? _('A seguir: ', 'Next: ') + M.seg : M.feitos + _(' de ', ' of ') + M.total + _(' tópicos', ' topics'), 'pronex/', cor(M.cor)]);
    if (F && F.aTratar) L.push([_('Tens ' + F.aTratar + (F.aTratar === 1 ? ' coisa à tua espera' : ' coisas à tua espera'), F.aTratar + (F.aTratar === 1 ? ' thing is' : ' things are') + ' waiting for you'), _('Em Trabalhos', 'In Jobs'), 'pronex_link/#trabalhos', '#FF7F66']);
    if (L.length) { cont.innerHTML = L.map(x => '<a href="' + base + x[2] + '" style="--k:' + x[3] + '"><span><b>' + esc(x[0]) + '</b><small>' + esc(x[1]) + '</small></span><em>' + _('Continuar', 'Continue') + '</em></a>').join(''); cont.hidden = false; } }
  /* ---------- 5c. Comparar dois formatos lado a lado (telemóvel) ---------- */
  $$('[data-dois]').forEach(q => { const T = q.nextElementSibling.querySelector('table'), S = $$('select', q), ver = () => { const [a, b] = S.map(x => +x.value); T.classList.add('dois'); $$('tr', T).forEach(r => [...r.children].forEach((c, i) => c.classList.toggle('some', i > 0 && i !== a && i !== b))); }; S.forEach(s => s.addEventListener('change', e => { const o = S.find(x => x !== e.target); if (o.value === e.target.value) o.value = [...o.options].map(x => x.value).find(v => v !== e.target.value); ver(); })); ver(); });
  /* ---------- 5d. O site em inglês avisa, uma vez, que a app está em português ---------- */
  if (EN) d.addEventListener('click', e => { const a = e.target.closest('a[href*="pronex/"],a[href*="pronex_link/"]'); let v = '1'; try { v = localStorage.getItem('pronex-en-aviso'); } catch (x) { return; } if (!a || v || /legal\//.test(a.href)) return; e.preventDefault(); guarda.por('pronex-en-aviso', '1'); const q = d.createElement('dialog'); q.className = 'pxav'; q.innerHTML = '<h2>The app is in Portuguese</h2><p>Lessons, exercises, jobs and posts are all in Portuguese. This website is the part that exists in English.</p><div><button type="button" class="pxb1 c">Stay here</button><a class="pxb1 t" href="' + esc(a.getAttribute('href')) + '">Open the app</a></div>'; d.body.appendChild(q); q.querySelector('button').onclick = () => { q.close(); q.remove(); }; q.addEventListener('cancel', () => q.remove()); q.showModal(); });

  /* ---------- 6 e 7. Perguntas uma de cada vez: o orçamento e a marcação ---------- */
  const WA = 'https://wa.me/351912507674?text=', MAIL = 'pronex.protocol@gmail.com', euro = n => (EN ? '€' + Math.round(n) : Math.round(n) + ' €');
  const referencia = () => { const t = new Date(), z = n => String(n).padStart(2, '0'), A = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789', b = crypto.getRandomValues(new Uint8Array(4)); return 'PX-' + String(t.getFullYear()).slice(2) + z(t.getMonth() + 1) + z(t.getDate()) + '-' + [...b].map(x => A[x % A.length]).join(''); };
  async function enviar(form, dados) {
    const c = new AbortController(), t = setTimeout(() => c.abort(), 20000);
    try { const r = await fetch(form.action.replace('formsubmit.co/', 'formsubmit.co/ajax/'), { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(dados), signal: c.signal }), j = await r.json().catch(() => null); if (!r.ok || !j || String(j.success) === 'false') throw new Error('envio'); } finally { clearTimeout(t); }
  }
  // o = { saltar(id) → não mostra essa pergunta, mudou(), falta(id) → aviso ou '', resumo() → [[nome, valor]], dados(), texto(), enviado() }
  function passos(form, o) {
    const P = $$('.pg-p', form), voltar = $('[data-ir="-1"]', form), seguir = $('[data-ir="1"]', form), barra = $('.pg-b', form); let i = 0, aEnviar = false;
    const lista = () => P.filter(p => !o.saltar(p.dataset.p)), erro = t => { $('.pg-e', P[i]).textContent = t || ''; };
    const marcado = n => $('input[name="' + n + '"]:checked', form), val = n => { const e = form.elements[n]; return e && e.value ? e.value.trim() : ''; };
    function mostra(k, atras, inicio) {
      P[i].hidden = true; i = k; const p = P[i], L = lista(), n = L.indexOf(p); p.hidden = false; p.classList.toggle('volta', !!atras); erro(); voltar.hidden = n < 1; const fim = n === L.length - 1;
      seguir.textContent = fim ? _('Enviar', 'Send') : _('Continuar', 'Continue'); barra.style.setProperty('--p', Math.max(.04, n / (L.length - 1)).toFixed(3)); barra.setAttribute('aria-valuenow', Math.round(n / (L.length - 1) * 100));
      if (p.dataset.p === 'fim') $('.resumo', p).innerHTML = o.resumo().filter(x => x[1]).map(x => '<li><span>' + esc(x[0]) + '</span><b>' + esc(x[1]) + '</b></li>').join('');
      if (!inicio) { scrollTo({ top: 0, behavior: calmo ? 'auto' : 'smooth' }); const f = $('.campo :is(input,textarea)', p) || $('input', p); if (f) f.focus({ preventScroll: true }); }
      o.mudou();
    }
    const falta = p => { const id = p.dataset.p, r = $('input[type=radio]', p); if (r && !marcado(r.name)) return _('Escolhe uma opção.', 'Choose an option.'); return o.falta(id) || ''; };
    const anda = s => { const L = lista(), n = L.indexOf(P[i]) + s; if (s > 0) { const f = falta(P[i]); if (f) { erro(f); return; } if (n >= L.length) { manda(); return; } } if (L[n]) mostra(P.indexOf(L[n]), s < 0); };
    async function manda() {
      if (aEnviar || (form.elements._honey && form.elements._honey.value)) return; for (const p of lista()) { const f = falta(p); if (f) { mostra(P.indexOf(p), true); erro(f); return; } }
      aEnviar = true; seguir.disabled = true; seguir.textContent = _('A enviar…', 'Sending…'); const ref = referencia(), dados = Object.assign({ referencia: ref }, o.dados());
      $$('input[type=hidden]', form).forEach(h => { if (h.name !== '_subject') dados[h.name] = h.value; });
      try {
        await enviar(form, dados); o.enviado(); const L = $('.lin', form.closest('.pxpn'));
        L.innerHTML = '<div class="pxpn-t"><h1 class="medio" tabindex="-1">' + esc(form.dataset.ok) + '</h1><p>' + _('Respondemos em 24 horas, nos dias úteis.', 'We answer within 24 hours on working days.') + '</p><p>' + _('Número do pedido: ', 'Request number: ') + '<b>' + ref + '</b></p><a class="pxb1 g" href="./">' + _('Voltar ao início', 'Back to home') + '</a></div>'; $('h1', L).focus();
      } catch (e) {
        aEnviar = false; seguir.disabled = false; seguir.textContent = _('Tentar outra vez', 'Try again'); const x = encodeURIComponent(o.texto());
        $('.pg-e', P[i]).innerHTML = _('Não foi possível enviar. As respostas continuam aqui. Podes mandar por ', 'Could not send. Your answers are still here. You can send them by ') + '<a href="' + WA + x + '" target="_blank" rel="noopener noreferrer">WhatsApp</a>' + _(' ou por ', ' or by ') + '<a href="mailto:' + MAIL + '?body=' + x + '">email</a>.';
      }
    }
    form.addEventListener('submit', e => { e.preventDefault(); anda(1); }); voltar.onclick = () => anda(-1); seguir.onclick = () => anda(1);
    form.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.tagName === 'INPUT' && !/checkbox/.test(e.target.type)) { e.preventDefault(); anda(1); } });
    // escolher uma resposta avança sozinho (menos quando se navega com as setas do teclado)
    let toque = false; form.addEventListener('pointerdown', () => { toque = true; }); form.addEventListener('keydown', () => { toque = false; });
    form.addEventListener('change', e => { erro(); o.mudou(e); if (toque && e.target.type === 'radio' && !e.target.closest('[data-p="via"]')) setTimeout(() => anda(1), calmo ? 0 : 260); }); form.addEventListener('input', () => o.mudou());
    return { mostra, marcado, val, P, lista, onde: () => P[i].dataset.p };
  }
  const via = (form, v) => $$('.via', form).forEach(x => { x.hidden = !v || (x.dataset.via === 'email') !== (v === 'email'); });
  const mailOk = v => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v), telOk = v => { const n = v.replace(/\D/g, '').length; return n >= 9 && n <= 15 && /^[0-9+ ()./-]+$/.test(v); };
  const AVISO = { nome: _('Escreve o teu nome.', 'Type your name.'), mail: _('Escreve um email válido.', 'Type a valid email.'), tel: _('Escreve um número com pelo menos 9 algarismos.', 'Type a number with at least 9 digits.'), aceita: _('Falta aceitar o uso dos dados.', 'Please accept the use of your details.') };

  const orc = $('#quoteForm');
  if (orc) {
    const CH = 'pronex-orcamento-rascunho-' + (EN ? 'en' : 'pt'), saida = $('.pg-v', orc), PAG = { 1: '1', 3: '2–3', 5: '4–5', 8: '6–8' };
    let S; const m = n => $('input[name="' + n + '"]:checked', orc), chave = () => (m('tipo') || { dataset: {} }).dataset.key;
    const conta = () => {
      const t = m('tipo'); if (!t || t.dataset.key === 'tresd') return null; const inc = +t.dataset.pages, pg = m('paginas'), n = ['cartao', 'landing'].includes(t.dataset.key) ? 1 : pg ? +pg.value : inc, mais = Math.max(0, n - inc); let v = +t.dataset.base + mais * 50, a = +t.dataset.min + mais, b = +t.dataset.max + mais * 2; const ex = [];
      $$('input[type=checkbox][data-price]:checked', orc).forEach(c => { v += +c.dataset.price; a += +c.dataset.a; b += +c.dataset.b; ex.push(c.dataset.label); });
      const c = m('conteudos'); if (c && +c.dataset.perpage) { v += +c.dataset.perpage * n; b += 3; } const p = m('prazo'); if (p && +p.dataset.mult > 1) { v *= +p.dataset.mult; a = Math.max(2, Math.ceil(a * .5)); b = Math.max(2, Math.ceil(b * .5)); }
      const pl = m('manutencao'); return { v: Math.round(v), a, b, n, ex, mes: pl ? +pl.dataset.monthly : 0 };
    };
    const tempo = r => { const s = r.b > 14, x = s ? Math.max(1, Math.floor(r.a / 7)) : r.a, y = s ? Math.ceil(r.b / 7) : r.b; return (x === y ? y : x + _(' a ', ' to ') + y) + ' ' + (s ? _('semanas', 'weeks') : _('dias', 'days')); };
    const valor = r => euro(r.v) + (r.mes ? ' + ' + euro(r.mes) + _(' por mês', ' a month') : '');
    const linhas = () => { const r = conta(), v = n => { const e = m(n); return e ? e.value : ''; }, x = n => (orc.elements[n].value || '').trim(), L = [[_('Serviço', 'Service'), v('tipo')]]; if (r) L.push([_('Páginas', 'Pages'), ['cartao', 'landing'].includes(chave()) ? '1' : PAG[v('paginas')]], [_('Extras', 'Extras'), r.ex.join(', ')], [_('Textos e fotos', 'Texts and photos'), v('conteudos')], [_('Prazo', 'Time'), v('prazo') + ' (' + tempo(r) + ')'], [_('Manutenção', 'Care'), v('manutencao')]); else L.push([_('Ideia', 'Idea'), x('ideia')]); L.push([_('Nome', 'Name'), x('nome')], [_('Negócio', 'Business'), x('negocio')], [_('Contacto', 'Contact'), v('contacto_preferido') + ': ' + (x('telefone') && (m('contacto_preferido') || { dataset: {} }).dataset.via !== 'email' ? x('telefone') : x('email'))]); if (r) L.push([_('Preço', 'Price'), valor(r)]); return L; };
    S = passos(orc, {
      saltar: id => { const k = chave(); return id === 'ideia' ? k !== 'tresd' : k === 'tresd' ? ['paginas', 'extras', 'conteudos', 'prazo', 'plano'].includes(id) : id === 'paginas' && ['cartao', 'landing'].includes(k); },
      mudou: e => {
        if (e && e.target.name === 'tipo' && +e.target.dataset.pages > 1) { const p = $('input[name=paginas][value="' + e.target.dataset.pages + '"]', orc); if (p) p.checked = true; } if (e && e.target.name === 'contacto_preferido') { via(orc, e.target.dataset.via); const f = $('.via:not([hidden]) input', orc); if (f) f.focus(); }
        const r = conta(); saida.innerHTML = r ? '<span id="estValue">' + euro(r.v) + '</span><small>' + (r.mes ? '+ ' + euro(r.mes) + _(' por mês', ' a month') : tempo(r)) + '</small>' : '';
        const D = {}; $$('input,textarea', orc).forEach(x => { if (!x.name || x.type === 'hidden' || ['_honey', 'consentimento'].includes(x.name)) return; if (/radio|checkbox/.test(x.type)) { if (x.checked) D[x.name] = x.value; } else if (x.value) D[x.name] = x.value; }); if (S && Object.keys(D).length) { D._ecra = S.onde(); guarda.por(CH, JSON.stringify(D)); }
      },
      falta: id => { const x = n => (orc.elements[n].value || '').trim(); if (id === 'ideia' && x('ideia').length < 5) return _('Descreve a tua ideia.', 'Describe your idea.'); if (id === 'nome' && x('nome').length < 2) return AVISO.nome; if (id === 'via') { const v = m('contacto_preferido').dataset.via; if (v === 'email' ? !mailOk(x('email')) : !telOk(x('telefone'))) return v === 'email' ? AVISO.mail : AVISO.tel; } if (id === 'fim' && !orc.elements.consentimento.checked) return AVISO.aceita; return ''; },
      resumo: linhas, enviado: () => guarda.tirar(CH),
      dados: () => { const o = { _subject: _('Orçamento', 'Quote') + ' · ' + linhas()[0][1] + ' · ' + orc.elements.nome.value.trim() }; linhas().forEach(l => { if (l[1]) o[l[0]] = l[1]; }); if (orc.elements.email.value) o.email = orc.elements.email.value.trim(); if (orc.elements.mensagem.value) o[_('Mensagem', 'Message')] = orc.elements.mensagem.value.trim(); o[_('Consentimento', 'Consent')] = orc.elements.consentimento.value; return o; },
      texto: () => _('Olá! Queria um orçamento.', 'Hi! I’d like a quote.') + '\n\n' + linhas().filter(l => l[1]).map(l => l[0] + ': ' + l[1]).join('\n')
    });
    // respostas guardadas neste aparelho e escolhas que vêm no endereço (?tipo=site&extra=ingles&plano=essencial)
    let g = null; try { g = JSON.parse(guarda.ler(CH) || 'null'); } catch (e) { g = null; }
    // quem chega por um serviço diferente do que tinha escolhido começa essa parte de novo (fica só o que escreveu)
    { const novo = new URLSearchParams(location.search).get('tipo'), e = novo && /^[a-z0-9_-]+$/i.test(novo) && $('input[name=tipo][data-key="' + novo + '"]', orc); if (g && e && g.tipo !== e.value) { $$('input[type=radio],input[type=checkbox]', orc).forEach(x => { delete g[x.name]; }); delete g._ecra; } }
    if (g && typeof g === 'object') $$('input,textarea', orc).forEach(x => { if (!x.name || x.type === 'hidden' || typeof g[x.name] !== 'string') return; if (/radio|checkbox/.test(x.type)) x.checked = x.value.toLowerCase() === g[x.name].toLowerCase(); else x.value = g[x.name]; });
    const q = new URLSearchParams(location.search), k = v => (/^[a-z0-9_-]+$/i.test(v || '') ? v : ''), marca = s => { const e = $(s, orc); if (e) e.checked = true; return !!e; }; let abre = null;
    if (k(q.get('tipo')) && marca('input[name=tipo][data-key="' + k(q.get('tipo')) + '"]')) { const t = m('tipo'); if (+t.dataset.pages > 1) marca('input[name=paginas][value="' + t.dataset.pages + '"]'); abre = S.lista()[1]; }
    (q.get('extra') || '').split(',').forEach(x => k(x) && marca('input[data-price][data-key="' + k(x) + '"]')); if (k(q.get('plano'))) marca('input[name=manutencao][data-key="' + k(q.get('plano')) + '"]');
    if (!abre && g && g._ecra) abre = S.lista().find(p => p.dataset.p === g._ecra); const cv = m('contacto_preferido'); if (cv) via(orc, cv.dataset.via);
    S.mostra(abre ? S.P.indexOf(abre) : 0, false, true);
  }

  const mar = $('#bookingForm');
  if (mar) {
    const SEM = ['18:00', '18:30', '19:00', '19:30', '20:00', '20:30'], H = { 1: SEM, 2: SEM, 3: SEM, 4: SEM, 5: SEM, 6: ['10:00', '10:30', '11:00', '11:30', '12:00', '12:30'] };
    const FECHADO = ['2026-12-25', '2027-01-01', '2027-03-26', '2027-04-25', '2027-05-01', '2027-05-27', '2027-06-10', '2027-08-15', '2027-10-05', '2027-11-01', '2027-12-01', '2027-12-08', '2027-12-25'];
    const m = n => $('input[name="' + n + '"]:checked', mar), f = (o) => new Intl.DateTimeFormat(EN ? 'en-GB' : 'pt-PT', Object.assign({ timeZone: 'UTC' }, o));
    const lx = {}; new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Lisbon', hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit' }).formatToParts(new Date()).forEach(p => { lx[p.type] = +p.value; });
    let h = '', n = 0; for (let i = lx.hour < 12 ? 1 : 2; n < 12 && i < 60; i++) { const t = new Date(Date.UTC(lx.year, lx.month - 1, lx.day + i)), iso = t.toISOString().slice(0, 10); if (!H[t.getUTCDay()] || FECHADO.includes(iso)) continue; n++; const l = f({ weekday: 'long', day: 'numeric', month: 'long' }).format(t); h += '<label class="op"><input type="radio" name="dia" value="' + iso + '" data-w="' + t.getUTCDay() + '" data-l="' + l + '" aria-label="' + l + '"><span aria-hidden="true"><small>' + f({ weekday: 'short' }).format(t).replace('.', '') + '</small><b>' + t.getUTCDate() + '</b><small>' + f({ month: 'short' }).format(t).replace('.', '') + '</small></span></label>'; }
    $('#dias', mar).innerHTML = h;
    const horas = () => { const c = m('dia'), a = (m('hora') || {}).value; $('#horas', mar).innerHTML = c ? H[c.dataset.w].map(x => '<label class="op"><input type="radio" name="hora" value="' + x + '"' + (x === a ? ' checked' : '') + '><span><b>' + x + '</b></span></label>').join('') : ''; };
    const linhas = () => { const x = k => (mar.elements[k].value || '').trim(), v = k => { const e = m(k); return e ? e.value : ''; }; return [[_('Formato', 'Format'), v('formato')], [_('Dia', 'Day'), (m('dia') || { dataset: {} }).dataset.l], [_('Hora', 'Time'), v('hora')], [_('Nome', 'Name'), x('nome')], ['Email', x('email')], [_('Telemóvel', 'Phone'), x('telefone')]]; };
    const tel = () => ['phone', 'whatsapp'].includes((m('formato') || { dataset: {} }).dataset.via);
    const S = passos(mar, {
      saltar: () => false, mudou: e => { if (e && e.target.name === 'dia') horas(); $('.via', mar).hidden = !tel(); }, resumo: linhas, enviado() { },
      falta: id => { const x = k => (mar.elements[k].value || '').trim(); return id === 'nome' && x('nome').length < 2 ? AVISO.nome : id === 'contacto' && !mailOk(x('email')) ? AVISO.mail : id === 'contacto' && tel() && !telOk(x('telefone')) ? AVISO.tel : id === 'fim' && !mar.elements.consentimento.checked ? AVISO.aceita : ''; },
      dados: () => { const o = { _subject: _('Marcação', 'Booking') + ' · ' + linhas().slice(1, 4).map(l => l[1]).join(' · ') }; linhas().forEach(l => { if (l[1]) o[l[0]] = l[1]; }); o.email = mar.elements.email.value.trim(); if (mar.elements.nota.value) o[_('Assunto', 'Topic')] = mar.elements.nota.value.trim(); try { o.fuso = Intl.DateTimeFormat().resolvedOptions().timeZone; } catch (e) { /* sem fuso */ } return o; },
      texto: () => _('Olá! Queria marcar uma conversa.', 'Hi! I’d like to book a call.') + '\n\n' + linhas().filter(l => l[1]).map(l => l[0] + ': ' + l[1]).join('\n')
    });
    S.mostra(0, false, true);
  }

  /* ---------- 8. Estado do projeto ---------- */
  const est = $('#estado');
  if (est) {
    const out = $('#fases'), ver = c => { out.textContent = ''; if (!/^PX-\d{6}-[A-Z0-9]{4}$/.test(c)) { out.textContent = _('O número tem este formato: PX-261224-AB12.', 'The number looks like this: PX-261224-AB12.'); return; }
      fetch(base + 'estado/projetos.json', { cache: 'no-store' }).then(r => (r.ok ? r.json() : {})).then(t => { const p = t[c]; if (!p || !Array.isArray(p.fases)) { out.textContent = _('Não encontrámos esse número. Confirma-o ou fala connosco.', 'We couldn’t find that number. Check it or talk to us.'); return; } const ol = d.createElement('ol'); ol.className = 'fases'; p.fases.forEach(f => { const li = d.createElement('li'), b = d.createElement('b'), s = d.createElement('span'); if (f.feita) li.className = 'feita'; b.textContent = String(f.nome || ''); s.textContent = String(f.data || ''); li.append(b, s); ol.appendChild(li); }); out.appendChild(ol); }).catch(() => { out.textContent = _('Não foi possível ler agora. Tenta daqui a pouco.', 'Could not read it now. Try again soon.'); }); };
    est.addEventListener('submit', e => { e.preventDefault(); ver($('#codigo').value.trim().toUpperCase()); }); const c = new URLSearchParams(location.search).get('c'); if (c) { $('#codigo').value = c.toUpperCase(); ver(c.toUpperCase()); }
  }

  // a página que não existe, em inglês
  if (/^\/en\//.test(location.pathname) && !EN && $('link[rel=canonical]') === null && !$('#casa')) location.replace('/en/404.html');
  if ('serviceWorker' in navigator && location.protocol === 'https:') addEventListener('load', () => navigator.serviceWorker.register('/sw.js', { scope: '/' }).catch(() => { /* sem rede guardada, o site funciona na mesma */ }));
  window.PRONEX_OK = true;
})();
