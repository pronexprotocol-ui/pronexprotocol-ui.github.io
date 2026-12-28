/* PRONEX · marca.js
   A marca PRONEX dentro das duas secções da app: Study (pronex_study/, que se abre em /pronex/) e Freelancer (pronex_link/).
   Este ficheiro é IGUAL nas duas pastas (pronex_study/js/marca.js e pronex_link/js/marca.js): muda os dois ao mesmo tempo.
   Faz cinco coisas (o menu, o resumo do dia e a abertura rápida estão explicados mais abaixo):
     1. guarda no navegador a última secção aberta ("pronex-secao": "study" ou "freelancer"). A entrada da app (/app/)
        usa isto para abrir logo a secção em que estavas;
     2. pxSplash(fim): acaba a abertura (comum/abertura.js), que aparece uma vez por sessão.
        A chave "pronex-splash" é comum a toda a app: ao mudar de Estudar para Trabalhos não volta a aparecer.
   A secção vem do atributo data-secao do <html> (study / freelancer). */
(function () {
  'use strict';
  var secao = document.documentElement.getAttribute('data-secao') || 'study';
  /* Tema comum (1.44 / 0.19): o site, o Study e o Freelancer usam a mesma escolha de tema.
     Fica em "pronex-tema-comum" ("escuro", "claro" ou "auto"). Ao abrir uma secção, esta escolha passa à frente da
     que a secção tinha guardada; quando se muda o tema numa secção, ela chama window.pxTema(valor). */
  try {
    var comum = localStorage.getItem('pronex-tema-comum');
    if (comum === 'claro' || comum === 'escuro' || comum === 'auto') {
      var claro = comum === 'claro' || (comum === 'auto' && window.matchMedia && window.matchMedia('(prefers-color-scheme: light)').matches);
      var raiz = document.documentElement;
      if (secao === 'study') { localStorage.setItem('x13-theme', JSON.stringify(comum)); raiz.classList.toggle('x13light', claro); raiz.style.colorScheme = claro ? 'light' : 'dark'; }
      else raiz.classList.toggle('claro', claro);
    }
  } catch (e) { /* sem armazenamento: cada secção fica com o seu tema */ }
  window.pxTema = function (t) { try { if (t === 'claro' || t === 'escuro' || t === 'auto') localStorage.setItem('pronex-tema-comum', t); } catch (e) { /* idem */ } };
  window.pxTemaComum = function () { try { var t = localStorage.getItem('pronex-tema-comum'); return t === 'claro' || t === 'escuro' || t === 'auto' ? t : null; } catch (e) { return null; } };
  try { localStorage.setItem('pronex-secao', secao); } catch (e) { /* sem armazenamento: a entrada mostra a escolha */ }

  /* A app instalada abre sempre a PRONEX (o site). Quem instalou antes o Study ou o Freelancer como app à parte tem um
     ícone que abre direto aqui: na primeira página dessa janela (sem página anterior, sem atalho na morada), passa para o início.
     Os atalhos (?a=…, #pedidos…) e quem vem do site entram na secção normalmente. */
  try {
    var instalada = (window.matchMedia && matchMedia('(display-mode: standalone)').matches) || navigator.standalone === true;
    if (instalada && !document.referrer && !location.search && !location.hash && !sessionStorage.getItem('pronex-dentro')) {
      sessionStorage.setItem('pronex-dentro', '1');
      location.replace('../');
      return;
    }
    sessionStorage.setItem('pronex-dentro', '1');
  } catch (e) { /* sem armazenamento: fica na secção */ }

  /* 3. O menu da PRONEX (9.0). É UM só e está em comum/menu.js: site, Estudar, Trabalhos, Comunidade e Perfil.
     Aqui só se desenha: a barra de cima e os separadores (#pxh), a barra de baixo do telemóvel (#tabbar) e a gaveta.
     Cada secção chama pxMenu.pintar({ v, pontos, avisos }) sempre que muda de ecrã, e define pxMenu.abrir(v) (abre um ecrã seu
     sem recarregar a página), pxMenu.procurar, pxMenu.avisos e, se precisar, pxMenu.aoTema(valor). */
  var ESTUDO = /\/pronex_study\//.test(location.pathname) ? 'pronex_study/' : 'pronex/';   // só quem instalou a app no endereço antigo continua nele
  var ultimo = {}, estado = {};
  var por = function (id, html) { var el = document.getElementById(id); if (el && ultimo[id] !== html) { var n = el.querySelector('.pxn'), x = n ? n.scrollLeft : 0; ultimo[id] = html; el.innerHTML = html; n = el.querySelector('.pxn'); if (n) n.scrollLeft = x; } return el; };
  window.pxMenu = {
    menu: pxBarra.MENU,
    abrir: null, procurar: null, avisos: null, aoTema: null,
    /* v: ecrã aberto (o da secção); pontos: { ecrã: número por ver }; avisos: quantos avisos por ler */
    pintar: function (o) {
      var pontos = o.pontos || {}, tab = null, sub = null, fora = pxResumoLer()[secao === 'study' ? 'freelancer' : 'study'] || {};
      pxBarra.MENU.forEach(function (t) { t.subs.concat(t.dentro || []).forEach(function (s) { if (s[2] === secao && s[3] === o.v) { tab = t; sub = s; } }); });
      estado = { raiz: '../', lingua: 'pt', aqui: secao, study: ESTUDO, tab: tab && tab.id, ecra: sub && sub[3], sub: sub && ((tab.dentro || []).indexOf(sub) >= 0 ? sub[6] : sub[3]), avisos: o.avisos || 0, pontos: function (s) { return (s[2] === secao ? pontos : fora.pontos || {})[s[3]] || 0; } };
      por('pxh', pxBarra.topo(estado)); por('tabbar', pxBarra.baixo(estado));
      // o ecrã aberto fica à vista, também quando a linha não cabe toda (ecrãs estreitos ou texto maior)
      var l = document.getElementById('pxn'), at = l && l.querySelector('[aria-current]'); if (at && l.scrollWidth > l.clientWidth && (at.offsetLeft < l.scrollLeft || at.offsetLeft + at.offsetWidth > l.scrollLeft + l.clientWidth)) l.scrollLeft = Math.max(0, at.offsetLeft - l.offsetLeft - 24);
      document.title = 'PRONEX';
    }
  };
  // o que os botões da barra e da gaveta fazem em qualquer parte da app
  var pedido = null; window.addEventListener('beforeinstallprompt', function (e) { pedido = e; });
  var acoes = {
    menu: function () { pxBarra.abrir(estado); }, fechar: function () { pxBarra.fechar(); },
    tema: function () { var h = document.documentElement, v = h.classList.contains('x13light') || h.classList.contains('claro') ? 'escuro' : 'claro'; window.pxTema(v); if (window.pxMenu.aoTema) window.pxMenu.aoTema(v); },
    instalar: function () { if (pedido) { pedido.prompt(); pedido = null; } else location.href = '../study.html#instalar'; }
  };
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-pxa]'); if (b) { var q = b.getAttribute('data-pxa'), f = typeof window.pxMenu[q] === 'function' ? window.pxMenu[q] : acoes[q]; if (f) f(); return; }
    var a = e.target.closest && e.target.closest('a[data-px]');
    if (!a || e.defaultPrevented || e.button || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey || !window.pxMenu.abrir) return;
    e.preventDefault(); pxBarra.fechar(); window.pxMenu.abrir(a.getAttribute('data-px'));
  });
  // a descer a página, os separadores escondem-se; a subir, voltam
  var antes = 0; addEventListener('scroll', function () { var y = scrollY, t = document.getElementById('pxh'); if (!t || Math.abs(y - antes) < 6) return; t.classList.toggle('desce', y > antes && y > 160); antes = y; }, { passive: true });

  /* 4. O resumo do dia ("pronex-resumo"): o que o Início da PRONEX (o site) mostra em «O teu dia», e os números por ver da outra
     secção. É só um resumo do que já está guardado noutros sítios: pode ser apagado sem se perder nada. Sai quando a pessoa sai da conta. */
  function pxResumoLer() { try { return JSON.parse(localStorage.getItem('pronex-resumo')) || {}; } catch (e) { return {}; } }
  /* 9.6: o que já foi visto. São só cópias para mostrar depressa, nunca registos: saem quando a pessoa sai da conta e podem apagar-se sem se perder nada.
     · primeiro(): o painel do ecrã de entrada («pronex-ecra»), que a página pinta antes de o código chegar (o script no fim do index.html);
     · guardar() e ler(): o último aspeto de cada ecrã de Trabalhos e da Comunidade (IndexedDB «pronex-visto»), para se ver sem internet, com a hora. */
  window.pxVisto = (function () {
    var K = 'pronex-ecra', V = (/[?&]v=([\d.]+)/.exec((document.currentScript || {}).src || '') || [])[1] || '', T = {}, calma = window.requestIdleCallback || function (f) { setTimeout(f, 400); };
    function base(modo, faz) { try { var q = indexedDB.open('pronex-visto', 1); q.onupgradeneeded = function () { q.result.createObjectStore('e'); }; q.onerror = function () { faz(null); }; q.onsuccess = function () { try { faz(q.result.transaction('e', modo).objectStore('e'), q.result); } catch (e) { faz(null); } }; } catch (e) { faz(null); } }
    return {
      // um toque dado no painel antes de o código chegar conta na mesma (o script do index.html guarda-o em pxToque)
      pronto: function (el) { if (!el.hasAttribute('data-pre')) return; el.removeAttribute('data-pre'); var t = window.pxToque; window.pxToque = ''; if (t) setTimeout(function () { var b = document.querySelector(t); if (b) b.click(); }, 60); },
      primeiro: function (html) { calma(function () { try { var r = JSON.parse(localStorage.getItem(K)) || {}, n = { v: V, p: html, h: ultimo.pxh || '', b: ultimo.tabbar || '', j: document.body.classList.contains('px-jausa') }, s = JSON.stringify(n); if (s.length > 60000 || s === JSON.stringify(r[secao])) return; r[secao] = n; localStorage.setItem(K, JSON.stringify(r)); } catch (e) { /* sem espaço: abre como dantes */ } }); },
      guardar: function (ecra, html) { if (html.length > 900000) return; clearTimeout(T[ecra]); T[ecra] = setTimeout(function () { base('readwrite', function (s, d) { if (!s) return; s.put({ v: V, t: Date.now(), h: html }, ecra); s.transaction.oncomplete = function () { d.close(); }; }); }, 1500); },
      ler: function (ecra) { return new Promise(function (ok) { base('readonly', function (s, d) { if (!s) return ok(null); var q = s.get(ecra); q.onsuccess = function () { ok(q.result || null); d.close(); }; q.onerror = function () { ok(null); d.close(); }; }); }); },
      limpar: function () { for (var k in T) clearTimeout(T[k]); try { localStorage.removeItem(K); } catch (e) { /* nada guardado */ } base('readwrite', function (s, d) { if (!s) return; s.clear(); s.transaction.oncomplete = function () { d.close(); }; }); }
    };
  })();
  window.pxResumo = function (dados) {
    try {
      if (!dados) { localStorage.removeItem('pronex-resumo'); window.pxVisto.limpar(); return; }
      var r = pxResumoLer(), novo = JSON.stringify(dados), velho = r[secao] ? JSON.stringify(Object.assign({}, r[secao], { em: undefined })) : '';
      if (novo === velho) return;
      r[secao] = Object.assign({}, dados, { em: Date.now() });
      localStorage.setItem('pronex-resumo', JSON.stringify(r));
    } catch (e) { /* sem armazenamento: o Início fica sem «O teu dia» */ }
  };

  /* 5. Mudar de separador sem esperar: uns segundos depois de abrir, os ficheiros da outra secção ficam guardados no aparelho
     (instala-se o service worker dela), para «Trabalhos» ou «Estudar» abrirem logo e também sem internet.
     Com a poupança de dados ligada não se descarrega nada. */
  window.addEventListener('load', function () {
    var rede = navigator.connection || {};
    if (!('serviceWorker' in navigator) || location.protocol !== 'https:' || !/github\.io$/.test(location.hostname) || rede.saveData || (window.pxLeitura && pxLeitura.v.d) || /2g/.test(rede.effectiveType || '')) return;
    setTimeout(function () { navigator.serviceWorker.register('../' + (secao === 'study' ? 'pronex_link/' : ESTUDO) + 'sw.js').catch(function () { /* fica para a próxima */ }); }, 8000);
  });

  /* 6. A abertura (comum/abertura.js): uma vez por sessão, seja qual for a parte da app por onde se entra. */
  window.pxSplash = function (fim) {
    var visto = false; try { visto = sessionStorage.getItem('pronex-splash') === '1'; sessionStorage.setItem('pronex-splash', '1'); } catch (e) { /* mostra na mesma */ }
    if (visto || !window.pxAbertura) { var ab = document.getElementById('pxs'); if (ab) ab.remove(); if (typeof fim === 'function') fim(); return; }
    window.pxAbertura(fim);
  };
})();
