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
  addEventListener('storage', e => { if (e.key === 'pronex-tema-comum' && e.newValue) tema(e.newValue === 'claro'); });
  let pedido = null; addEventListener('beforeinstallprompt', e => { e.preventDefault(); pedido = e; });
  // a descer a página, os separadores escondem-se; a subir, voltam
  const topo = $('.pxh'); let antes = 0; addEventListener('scroll', () => { const y = scrollY; if (Math.abs(y - antes) < 6) return; topo.classList.toggle('desce', y > antes && y > 160); antes = y; }, { passive: true });
  function carrega(f, fim) { const v = d.querySelector('script[data-f="' + f + '"]'); if (v) { if (v.dataset.ok) fim(); else v.addEventListener('load', fim); return; } const s = d.createElement('script'); s.src = base + f + carimbo; s.dataset.f = f; s.addEventListener('load', () => { s.dataset.ok = '1'; fim(); }); d.head.appendChild(s); }
  // a abertura, uma vez por visita e igual à das apps
  const abre = $('#pxs'); if (abre) { if (raiz.classList.contains('abre')) { try { sessionStorage.setItem('pronex-splash', '1'); } catch (e) { /* sem acesso */ } const ele = $('.cena-n .kz'); if (ele && !calmo) { ele.classList.add('espera'); ele.removeAttribute('data-vivo'); } carrega('comum/abertura.js', () => window.pxAbertura(() => { if (!ele) return; ele.setAttribute('data-vivo', ''); if (window.pxKzTodos) window.pxKzTodos(); setTimeout(() => ele.classList.remove('espera'), 1600); })); } else { abre.remove(); const ele = $('.cena-n .kz'); if (ele) ele.dataset.entrada = 'acenar'; } }

  /* ---------- 2. O menu mostra os ecrãs da parte em que está o rato, as filas arrastam-se e o Kaizer mexe-se ---------- */
  { let volta = 0; const bloco = $('.pxh-b'), grupos = $$('.pxn-g', bloco), casa = ($('.pxh-n [aria-current]', bloco) || { dataset: { tab: 'inicio' } }).dataset.tab, mostra = id => grupos.forEach(g => { g.hidden = g.dataset.de !== id; });
    bloco.addEventListener('pointerover', e => { if (e.pointerType !== 'mouse') return; const t = e.target.closest('.pxh-n [data-tab]'); clearTimeout(volta); if (t) volta = setTimeout(() => mostra(t.dataset.tab), 90); });
    bloco.addEventListener('pointerleave', () => { clearTimeout(volta); volta = setTimeout(() => mostra(casa), 260); }); }
  if ($('.pxfl') || ($('#pxn') && innerWidth < 980)) carrega('comum/fila.js', () => {});
  if ($('.kz') && !calmo) { const ir = () => carrega('comum/kz.js', () => {}); if (d.readyState === 'complete') ir(); else addEventListener('load', ir); }

  /* ---------- 2b. Separadores: um assunto de cada vez; #nome no endereço abre o certo ---------- */
  const abreSep = (bt, foco) => { const s = bt.closest('.sepx'); [...s.firstElementChild.children].forEach(x => { const on = x === bt; x.setAttribute('aria-selected', on); x.tabIndex = on ? 0 : -1; const p = d.getElementById(x.getAttribute('aria-controls')); if (p) p.classList.toggle('on', on); }); if (foco) bt.focus(); };
  $$('.sepx-b').forEach(b => { b.addEventListener('click', e => { const t = e.target.closest('[role=tab]'); if (t) abreSep(t); }); b.addEventListener('keydown', e => { const L = [...b.children], i = L.indexOf(d.activeElement), n = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (i < 0 || !n) return; e.preventDefault(); abreSep(L[(i + n + L.length) % L.length], true); }); });
  const porEndereco = () => { const h = location.hash.slice(1); if (!/^[\w-]+$/.test(h)) return; const bt = $$('.sepx-b [role=tab]').find(x => x.getAttribute('aria-controls').replace(/^[^-]+-/, '') === h); if (bt) { abreSep(bt); setTimeout(() => bt.closest('.sepx').scrollIntoView({ block: 'start', behavior: 'instant' }), 60); } }; porEndereco(); addEventListener('hashchange', porEndereco);

  /* ---------- 2c. «Qual é o meu?»: quatro perguntas e o formato certo ---------- */
  const aj = $('#escolher');
  if (aj) { const r = $('.ajuda-r', aj), T = JSON.parse(r.dataset.textos), F = JSON.parse(r.dataset.formatos), v = n => ($('[name="q-' + n + '"]:checked', aj) || {}).value;
    const ver = () => { const a = v('faz'), m = v('marca'), s = v('site'), l = v('lingua'); if (!a || !m || !s || !l) { r.innerHTML = '<p>' + esc(T.falta) + '</p>'; return; } const id = s === 'sim' ? 'redesign' : m === 'nao' && a === 'varios' ? 'pack' : { mostrar: 'cartao', um: 'landing', varios: 'site' }[a], f = F[id]; r.innerHTML = '<small>' + esc(T.sug) + '</small><h3>' + esc(f[0]) + ' <b>' + esc(f[2]) + '</b></h3><p>' + esc(f[1]) + '</p><div class="botoes"><a class="pxb1" href="' + f[4] + (l === 'mais' ? '&extra=ingles' : '') + '">' + esc(T.calc) + '</a><a class="liga" href="' + f[3] + '">' + esc(T.ver) + '</a></div>'; };
    aj.addEventListener('change', ver); aj.addEventListener('submit', e => e.preventDefault()); ver(); }

  /* ---------- 3. A cena do início: o Kaizer abre as mãos, a peça sai de entre elas, monta-se e acaba numa página ---------- */
  const cena = $('#cena');
  if (cena && !calmo) {
    const tela = $('.cena-c', cena), g = tela.getContext('2d'), leve = innerWidth < 900, N = 44, passo = leve ? 2 : 1, I = [], P = $$('.cena-p li', cena), eu = $('.cena-n', cena), kz = $('.kz', eu);
    const cl = v => Math.max(0, Math.min(1, v)), su = (a, b, x) => { const t = cl((x - a) / (b - a)); return t * t * (3 - 2 * t); }; let ultimo = -1, pediu = false, pose = '';
    const pedir = () => { if (pediu) return; pediu = true; let i = 0; const mais = () => { if (i >= N) return; const k = i; i += passo; const im = new Image(); im.onload = () => { I[k] = im; if (k === 0 || Math.abs(k - ultimo) <= passo) pinta(ultimo < 0 ? 0 : ultimo, true); mais(); }; im.onerror = mais; im.src = base + 'comum/cena/' + (leve ? 'p' : 'g') + '/' + String(k).padStart(2, '0') + '.webp'; }; for (let j = 0; j < 4; j++) mais(); };
    const pinta = (k, forca) => { if (k === ultimo && !forca) return; ultimo = k; let im = null; for (let j = 0; j < N && !im; j++) im = I[k - j] || I[k + j]; if (!im) return; g.clearRect(0, 0, tela.width, tela.height); g.drawImage(im, 0, 0, tela.width, tela.height); };
    const muda = n => { if (n === pose || !kz._kz) return; pose = n; kz._kz.casa(n); if (n === 'mostrar') kz._kz.fazer(n); };
    const andar = () => {
      const r = cena.getBoundingClientRect(), p = cl(-r.top / Math.max(1, r.height - innerHeight)); if (p > 0) pedir();
      const s = su(.05, .32, p), sai = su(.24, .42, p); cena.style.setProperty('--p', p.toFixed(4)); cena.style.setProperty('--n', sai.toFixed(3)); cena.classList.toggle('anda', p > .035); cena.classList.toggle('foi', p > .15); if (p > .02) muda('mostrar'); else if (pose) muda('parado');
      // a peça nasce entre as mãos dele e cresce até ao seu lugar
      const w = tela.offsetWidth, h = tela.offsetHeight, mx = eu.offsetLeft + eu.offsetWidth * .5, my = eu.offsetTop + kz.offsetTop + kz.offsetHeight * .4, cx = tela.offsetLeft + w / 2, cy = tela.offsetTop + h / 2; tela.style.transform = 'translate(' + ((mx - cx) * (1 - s)).toFixed(1) + 'px,' + ((my - cy) * (1 - s)).toFixed(1) + 'px) scale(' + (.06 + .94 * s).toFixed(3) + ')';
      pinta(Math.round(cl((p - .2) / .72) * (N - 1))); const f = p < .2 ? -1 : p < .5 ? 0 : p < .76 ? 1 : 2; P.forEach((l, i) => l.classList.toggle('on', i === f));
    };
    let q = 0; addEventListener('scroll', () => { cancelAnimationFrame(q); q = requestAnimationFrame(andar); }, { passive: true }); addEventListener('resize', andar); andar();
    addEventListener('load', () => setTimeout(pedir, 900));
  }

  /* ---------- 4. Uma peça que roda ao arrastar ---------- */
  $$('[data-gira]').forEach(c => {
    const t = $('canvas', c), g = t.getContext('2d'), N = 36, I = []; let a = 0, vel = calmo ? 0 : .12, x0 = null;
    for (let i = 0; i < N; i++) { const im = new Image(); im.onload = () => { I[i] = im; if (i === 0) pinta(); }; im.src = base + 'comum/objetos/gira/' + String(i).padStart(2, '0') + '.webp'; }
    const pinta = () => { const im = I[((Math.round(a) % N) + N) % N]; if (im) { g.clearRect(0, 0, 720, 720); g.drawImage(im, 0, 0, 720, 720); } };
    const roda = () => { if (x0 === null) { a += vel; vel += ((calmo ? 0 : .12) - vel) * .04; if (Math.abs(vel) > .001) pinta(); } requestAnimationFrame(roda); }; roda();
    c.addEventListener('pointerdown', e => { x0 = e.clientX; c.setPointerCapture(e.pointerId); });
    c.addEventListener('pointermove', e => { if (x0 === null) return; vel = (e.clientX - x0) / 14; a += vel; x0 = e.clientX; pinta(); });
    ['pointerup', 'pointercancel'].forEach(n => c.addEventListener(n, () => { x0 = null; }));
  });

  /* ---------- 5. Vídeo ---------- */
  // o leitor é o mesmo das apps (comum/leitor.js); carrega-se quando faz falta
  const leitor = fim => carrega('comum/icones.js', () => carrega('comum/leitor.js', fim)), guia = fim => leitor(() => carrega('comum/kz.js', () => carrega('comum/guia.js', fim)));
  $$('[data-filme]').forEach(b => b.addEventListener('click', () => { const n = b.dataset.filme.replace(/^.*\/|\.mp4$/g, ''); leitor(() => window.pxVideo({ nome: n, titulo: b.getAttribute('aria-label'), dois: true })); }));
  acoes.volta = () => { gaveta.close(); guia(() => window.pxGuia.volta('site')); };
  // tocar no Nex e nas figuras (comum/guia.js) chega depois de a página estar pronta
  addEventListener('load', () => setTimeout(() => { if ($('.kz[data-vivo],.pxpn-f>img')) carrega('comum/guia.js', () => {}); }, 900));
  // a primeira vez que alguém chega ao Início: o vídeo dos serviços (salta-se com um toque) e, a seguir, a volta guiada
  let conhece = true; try { conhece = !!((JSON.parse(localStorage.getItem('x93-guia')) || {}).v || {}).marca; } catch (e) { conhece = false; }
  if ($('#cena') && !conhece && !location.hash && (!navigator.webdriver || sessionStorage.getItem('px-guia') === '1')) { const abre = () => guia(() => window.pxGuia.primeira({ id: 'marca', video: EN ? 'marca-en' : 'marca', titulo: _('O que a PRONEX faz', 'What PRONEX makes'), depois: viu => { if (viu) window.pxGuia.volta('site'); } })); const ver = n => { if (!d.getElementById('pxs')) abre(); else if (n < 40) setTimeout(() => ver(n + 1), 150); }; addEventListener('load', () => setTimeout(() => ver(0), 500)); }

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
  if (/^\/en\//.test(location.pathname) && !EN && $('link[rel=canonical]') === null && !$('#cena')) location.replace('/en/404.html');
  if ('serviceWorker' in navigator && location.protocol === 'https:') addEventListener('load', () => navigator.serviceWorker.register('/sw.js', { scope: '/' }).catch(() => { /* sem rede guardada, o site funciona na mesma */ }));
  window.PRONEX_OK = true;
})();
