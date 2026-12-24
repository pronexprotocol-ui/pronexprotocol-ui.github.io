/* PRONEX · marca.js
   A marca PRONEX dentro das duas secções da app: Study (pronex_study/, que se abre em /pronex/) e Freelancer (pronex_link/).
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
  // cada ecrã: [nome, secção, ecrã dessa secção, endereço]
  var MENU = [
    { id: 'inicio', nome: 'Início', subs: [] },
    { id: 'estudar', nome: 'Estudar', subs: [['Hoje', 'study', 'home', ''], ['Aprender', 'study', 'aprender', '#aprender'], ['Praticar', 'study', 'pratica', '#praticar'], ['Matérias', 'study', 'study', '#disciplinas'], ['Nex', 'study', 'nex', '#nex'], ['Dúvidas', 'freelancer', 'estudo', '#estudo']] },
    { id: 'trabalhos', nome: 'Trabalhos', subs: [['Resumo', 'freelancer', 'trabalhos', '#trabalhos'], ['Pedidos', 'freelancer', 'pedidos', '#pedidos']] },
    { id: 'comunidade', nome: 'Comunidade', subs: [['Publicações', 'freelancer', 'inicio', '#inicio'], ['Turma', 'study', 'social', '#turma'], ['Pessoas', 'freelancer', 'freelancers', '#freelancers'], ['Conversas', 'freelancer', 'conversas', '#conversas']] },
    { id: 'perfil', nome: 'Perfil', subs: [['Progresso', 'study', 'profile', '#perfil'], ['Ranking', 'study', 'rank', '#ranking'], ['Portefólio', 'freelancer', 'perfil', '#perfil']] }
  ];
  var PASTA = { study: /\/pronex_study\//.test(location.pathname) ? '../pronex_study/' : '../pronex/', freelancer: '../pronex_link/' };   // 8.4: a app abre em /pronex/; só quem a instalou no endereço antigo continua nele
  // os ícones são os da biblioteca comum (comum/icones.js); o separador aberto usa a versão cheia
  var svg = function (id, cheio) { return pxIco(id, 0, cheio); };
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
        var soma = t.subs.reduce(function (a, s) { return a + n(s); }, 0), dentro = svg(t.id, t === tab) + '<span>' + t.nome + '</span>' + ponto(soma);
        return t.subs.length ? liga(entrada(t), dentro, t === tab ? 'true' : '') : '<a href="../">' + dentro + '</a>';
      };
      var filhos = function (t) { return t.subs.map(function (s) { return liga(s, '<span>' + s[0] + '</span>' + ponto(n(s)), s === sub ? 'page' : ''); }).join(''); };
      por('tabbar', MENU.map(cabeca).join(''));
      // na barra lateral, procurar e os avisos ficam por baixo do menu (no telemóvel estão no topo)
      var extra = function (id, nome, dentro) { return '<button type="button" data-pxa="' + id + '">' + svg(id) + '<span>' + nome + '</span>' + dentro + '</button>'; };
      por('snav', MENU.map(function (t) { return cabeca(t) + (t === tab ? '<div class="pxf" role="group" aria-label="' + t.nome + '">' + filhos(t) + '</div>' : ''); }).join('') + '<hr>' + extra('procurar', 'Procurar', '<kbd>/</kbd>') + extra('avisos', 'Avisos', ponto(o.avisos || 0)));
      var linha = document.getElementById('pxn'), topo = document.querySelector('.main > .topbar');
      if (!linha && topo) { linha = document.createElement('nav'); linha.id = 'pxn'; linha.className = 'pxn'; topo.after(linha); linha.addEventListener('scroll', beiras, { passive: true }); addEventListener('resize', beiras); }
      if (linha) {
        linha.setAttribute('aria-label', tab ? 'Ecrãs de ' + tab.nome : 'Ecrãs'); linha.hidden = !tab;
        por('pxn', tab ? filhos(tab) : '');
        // o ecrã aberto fica à vista, também quando a linha não cabe toda (ecrãs estreitos ou texto maior)
        var at = linha.querySelector('[aria-current]'); if (at && linha.scrollWidth > linha.clientWidth) linha.scrollLeft = Math.max(0, at.offsetLeft - linha.offsetLeft - 24);
        beiras();
      }
    }
  };
  // 8.3: quando há mais ecrãs para o lado, a linha esbate-se desse lado
  function beiras() { var l = document.getElementById('pxn'); if (!l) return; l.classList.toggle('antes', l.scrollLeft > 6); l.classList.toggle('depois', l.scrollLeft + l.clientWidth < l.scrollWidth - 6); }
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

  /* 6. A abertura (comum/abertura.js): uma vez por sessão, seja qual for a parte da app por onde se entra. */
  window.pxSplash = function (fim) {
    var visto = false; try { visto = sessionStorage.getItem('pronex-splash') === '1'; sessionStorage.setItem('pronex-splash', '1'); } catch (e) { /* mostra na mesma */ }
    if (visto || !window.pxAbertura) { if (typeof fim === 'function') fim(); return; }
    window.pxAbertura(fim);
  };
})();
