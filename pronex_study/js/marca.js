/* PRONEX · marca.js
   A marca PRONEX dentro das duas secções da app: Study (pronex_study/) e Freelancer (pronex_link/).
   Este ficheiro é IGUAL nas duas pastas (pronex_study/js/marca.js e pronex_link/js/marca.js): muda os dois ao mesmo tempo.
   Faz cinco coisas (o menu, o resumo do dia e a abertura rápida estão explicados mais abaixo):
     1. guarda no navegador a última secção aberta ("pronex-secao": "study" ou "freelancer"). A entrada da app (/app/)
        usa isto para abrir logo a secção em que estavas;
     2. pxSplash(fim): mostra o ecrã de arranque da marca (escudo e PRONEX) uma vez por sessão.
        A chave "pronex-splash" é comum às duas secções: ao mudar de Study para Freelancer não volta a aparecer.
   A secção vem do atributo data-secao do <html> (study / freelancer). O escudo vem da imagem do topo (.brand img). */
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

  /* 3. O menu da PRONEX (1.55 / 0.26). É UM só, igual no site, no Study e no Freelancer: Início, Estudar, Trabalhos,
     Comunidade e Perfil. Cada separador tem os seus ecrãs («subs»), venham eles do Study ou do Freelancer.
     Onde aparece: telemóvel e tablet = barra de baixo (#tabbar) e uma linha com os ecrãs do separador aberto (.pxn, criada aqui);
     computador = barra lateral (#snav), com os ecrãs do separador aberto por baixo dele.
     Cada secção chama pxMenu.pintar({ v, pontos, avisos }) sempre que muda de ecrã, e define pxMenu.abrir(v) (abre um ecrã seu
     sem recarregar a página), pxMenu.procurar e pxMenu.avisos. Os ecrãs da outra secção são ligações normais.
     Para juntar um ecrã ao menu: acrescenta-o em MENU. Os endereços que já existiam (#pedidos, #conversas…) não mudam. */
  var ICO = {
    inicio: '<path d="M4 11l8-7 8 7v9h-5v-6H9v6H4z"/>',
    estudar: '<path d="M12 3l9 4-9 4-9-4zM7 9v5c0 2 2.5 3 5 3s5-1 5-3V9"/>',
    trabalhos: '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M9 7V5a2 2 0 012-2h2a2 2 0 012 2v2M3 13h18"/>',
    comunidade: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.6-3.6 3.2-5.5 6.500-5.500s5.900 1.900 6.500 5.500M16 5a3.500 3.500 0 010 7M18 14.800c1.900.700 3.200 2.400 3.600 5.200"/>',
    perfil: '<circle cx="12" cy="8" r="4"/><path d="M4 21c.8-4.200 4-6.500 8-6.500s7.200 2.300 8 6.500"/>',
    procurar: '<circle cx="11" cy="11" r="6.500"/><path d="M16 16l4.500 4.500"/>',
    avisos: '<path d="M6 16v-5a6 6 0 1112 0v5l2 2H4zM10 21h4"/>'
  };
  // cada ecrã: [nome, secção, ecrã dessa secção, endereço]
  var MENU = [
    { id: 'inicio', nome: 'Início', subs: [] },
    { id: 'estudar', nome: 'Estudar', subs: [['Hoje', 'study', 'home', ''], ['Disciplinas', 'study', 'study', '#disciplinas'], ['Nex', 'study', 'nex', '#nex'], ['Dúvidas', 'freelancer', 'estudo', '#estudo'], ['Ranking', 'study', 'rank', '#ranking']] },
    { id: 'trabalhos', nome: 'Trabalhos', subs: [['Resumo', 'freelancer', 'trabalhos', '#trabalhos'], ['Pedidos', 'freelancer', 'pedidos', '#pedidos']] },
    { id: 'comunidade', nome: 'Comunidade', subs: [['Publicações', 'freelancer', 'inicio', '#inicio'], ['Turma', 'study', 'social', '#turma'], ['Pessoas', 'freelancer', 'freelancers', '#freelancers'], ['Conversas', 'freelancer', 'conversas', '#conversas']] },
    { id: 'perfil', nome: 'Perfil', subs: [['Progresso', 'study', 'profile', '#perfil'], ['Portefólio', 'freelancer', 'perfil', '#perfil']] }
  ];
  var PASTA = { study: '../pronex_study/', freelancer: '../pronex_link/' };
  var svg = function (id) { return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + ICO[id] + '</svg>'; };
  var morada = function (s) { return PASTA[s[1]] + s[3]; };
  // O ecrã que um separador abre: «Estudar» abre sempre em Hoje; os outros abrem no primeiro ecrã que já está carregado
  // (o da secção em que a pessoa está), para não recarregar a página sem necessidade.
  var entrada = function (t) { return t.id === 'estudar' ? t.subs[0] : t.subs.filter(function (s) { return s[1] === secao; })[0] || t.subs[0]; };
  var ponto = function (n) { return n ? '<span class="pxb">' + (n > 99 ? '99+' : n) + '<span class="pxsr"> por ver</span></span>' : ''; };
  var liga = function (s, dentro, atual) { return '<a href="' + morada(s) + '"' + (s[1] === secao ? ' data-px="' + s[2] + '"' : '') + (atual ? ' aria-current="' + atual + '"' : '') + '>' + dentro + '</a>'; };
  var ultimo = {};
  var por = function (id, html) { var el = document.getElementById(id); if (el && ultimo[id] !== html) { ultimo[id] = html; el.innerHTML = html; } return el; };
  window.pxMenu = {
    menu: MENU,
    abrir: null, procurar: null, avisos: null,
    /* v: ecrã aberto (o da secção); pontos: { ecrã: número por ver }; avisos: quantos avisos por ler */
    pintar: function (o) {
      var pontos = o.pontos || {}, tab = null, sub = null;
      MENU.forEach(function (t) { t.subs.forEach(function (s) { if (s[1] === secao && s[2] === o.v) { tab = t; sub = s; } }); });
      var fora = pxResumoLer()[secao === 'study' ? 'freelancer' : 'study'] || {}, n = function (s) { return (s[1] === secao ? pontos : fora.pontos || {})[s[2]] || 0; };
      var cabeca = function (t) {
        var soma = t.subs.reduce(function (a, s) { return a + n(s); }, 0), dentro = svg(t.id) + '<span>' + t.nome + '</span>' + ponto(soma);
        return t.subs.length ? liga(entrada(t), dentro, t === tab ? 'true' : '') : '<a href="../">' + dentro + '</a>';
      };
      var filhos = function (t) { return t.subs.map(function (s) { return liga(s, '<span>' + s[0] + '</span>' + ponto(n(s)), s === sub ? 'page' : ''); }).join(''); };
      por('tabbar', MENU.map(cabeca).join(''));
      // na barra lateral, procurar e os avisos ficam por baixo do menu (no telemóvel estão no topo)
      var extra = function (id, nome, dentro) { return '<button type="button" data-pxa="' + id + '">' + svg(id) + '<span>' + nome + '</span>' + dentro + '</button>'; };
      por('snav', MENU.map(function (t) { return cabeca(t) + (t === tab ? '<div class="pxf" role="group" aria-label="' + t.nome + '">' + filhos(t) + '</div>' : ''); }).join('') + '<hr>' + extra('procurar', 'Procurar', '<kbd>/</kbd>') + extra('avisos', 'Avisos', ponto(o.avisos || 0)));
      var linha = document.getElementById('pxn'), topo = document.querySelector('.main > .topbar');
      if (!linha && topo) { linha = document.createElement('nav'); linha.id = 'pxn'; linha.className = 'pxn'; topo.after(linha); }
      if (linha) {
        linha.setAttribute('aria-label', tab ? 'Ecrãs de ' + tab.nome : 'Ecrãs'); linha.hidden = !tab;
        por('pxn', tab ? filhos(tab) : '');
        // o ecrã aberto fica à vista, também quando a linha não cabe toda (ecrãs estreitos ou texto maior)
        var at = linha.querySelector('[aria-current]'); if (at && linha.scrollWidth > linha.clientWidth) linha.scrollLeft = Math.max(0, at.offsetLeft - linha.offsetLeft - 24);
      }
    }
  };
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-pxa]'); if (b) { var f = window.pxMenu[b.getAttribute('data-pxa')]; if (f) f(); return; }
    var a = e.target.closest && e.target.closest('a[data-px]');
    if (!a || e.defaultPrevented || e.button || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey || !window.pxMenu.abrir) return;
    e.preventDefault(); window.pxMenu.abrir(a.getAttribute('data-px'));
  });

  /* 4. O resumo do dia ("pronex-resumo"): o que o Início da PRONEX (o site) mostra em «O teu dia», e os números por ver da outra
     secção. É só um resumo do que já está guardado noutros sítios: pode ser apagado sem se perder nada. Sai quando a pessoa sai da conta. */
  function pxResumoLer() { try { return JSON.parse(localStorage.getItem('pronex-resumo')) || {}; } catch (e) { return {}; } }
  window.pxResumo = function (dados) {
    try {
      if (!dados) { localStorage.removeItem('pronex-resumo'); return; }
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
    if (!('serviceWorker' in navigator) || location.protocol !== 'https:' || !/github\.io$/.test(location.hostname) || rede.saveData || /2g/.test(rede.effectiveType || '')) return;
    setTimeout(function () { navigator.serviceWorker.register(PASTA[secao === 'study' ? 'freelancer' : 'study'] + 'sw.js').catch(function () { /* fica para a próxima */ }); }, 8000);
  });

  window.pxSplash = function (fim) {
    var feito = false;
    var acabar = function () { if (!feito) { feito = true; if (typeof fim === 'function') fim(); } };
    var visto = false;
    try { visto = sessionStorage.getItem('pronex-splash') === '1'; sessionStorage.setItem('pronex-splash', '1'); } catch (e) { /* mostra na mesma */ }
    if (visto) { acabar(); return; }
    var calmo = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
    var logo = document.querySelector('.brand img');
    var s = document.createElement('div');
    s.className = 'pxs';
    s.setAttribute('aria-hidden', 'true');
    s.innerHTML = '<div class="pxs-in"><img src="' + (logo ? logo.getAttribute('src') : '') + '" alt="" width="104" height="106">' +
      '<b class="pxs-marca">PRONEX</b><i class="pxs-linha"></i></div>';
    document.body.appendChild(s);
    setTimeout(function () {
      s.classList.add('out');
      acabar();
      setTimeout(function () { s.remove(); }, calmo ? 0 : 480);
    }, calmo ? 650 : 1200);
  };
})();
