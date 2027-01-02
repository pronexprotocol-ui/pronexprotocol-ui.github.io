/* PRONEX · comum/menu.js (9.0)
   O menu de toda a app, num só sítio: site, Estudar, Trabalhos, Comunidade e Perfil.
   · o site escreve-o nas páginas ao construir (fonte/_nao-publicar/gerar.js);
   · Estudar e Trabalhos desenham-no ao abrir (js/marca.js).
   Para juntar um ecrã: acrescenta-o em MENU. Os endereços que já existem não mudam.
   Cada ecrã: [nome, nome em inglês, parte da app, ecrã dessa parte, endereço, endereço em inglês (só no site), nome curto, nome curto em inglês].
   O nome curto usa-se na linha do telemóvel, para caberem todos. «dentro» são ecrãs que se abrem a partir de um da linha: estão no menu completo e na pesquisa, e na linha acende-se o ecrã a que pertencem (sétimo lugar de cada um). */
(function (g) {
  'use strict';
  var MENU = [
    { id: 'inicio', nome: 'Início', en: 'Home', subs: [['Serviços e preços', 'Services and prices', 'site', 'servicos', 'servicos.html', 'services.html', 'Serviços', 'Services'], ['Projetos entregues', 'Our work', 'site', 'portfolio', 'portfolio.html', 'portfolio.html', 'Projetos', 'Work'], ['Calcular o preço', 'Get a price', 'site', 'orcamento', 'orcamento.html', 'quote.html', 'Preço', 'Price'], ['Quem faz', 'Who makes it', 'site', 'sobre', 'sobre.html', 'about.html', 'Quem faz', 'About'], ['Contacto', 'Contact', 'site', 'contacto', 'contacto.html', 'contact.html']] },
    { id: 'estudar', nome: 'Estudar', en: 'Study', subs: [['O meu estudo', 'My study', 'study', 'home', '', '', 'Estudo', 'Study'], ['Aprender', 'Learn', 'study', 'aprender', '#aprender'], ['Praticar', 'Practise', 'study', 'pratica', '#praticar'], ['Matérias', 'Subjects', 'study', 'study', '#disciplinas'], ['Perguntar', 'Ask', 'study', 'nex', '#nex']], dentro: [['Dúvidas', 'Questions', 'freelancer', 'estudo', '#estudo', '', 'nex']] },
    { id: 'trabalhos', nome: 'Trabalhos', en: 'Jobs', subs: [['Os meus trabalhos', 'My jobs', 'freelancer', 'trabalhos', '#trabalhos', '', 'Os meus', 'Mine'], ['Pedidos abertos', 'Open requests', 'freelancer', 'pedidos', '#pedidos', '', 'Pedidos abertos', 'Requests']] },
    { id: 'comunidade', nome: 'Comunidade', en: 'Community', subs: [['Publicações', 'Posts', 'freelancer', 'inicio', '#inicio'], ['Pessoas', 'People', 'freelancer', 'freelancers', '#freelancers'], ['Mensagens', 'Messages', 'freelancer', 'conversas', '#conversas']] },
    { id: 'perfil', nome: 'Perfil', en: 'Profile', subs: [['O meu progresso', 'My progress', 'study', 'profile', '#perfil', '', 'Progresso', 'Progress'], ['Ranking da semana', 'Weekly ranking', 'study', 'rank', '#ranking', '', 'Ranking', 'Ranking'], ['O meu portefólio', 'My portfolio', 'freelancer', 'perfil', '#perfil', '', 'Portefólio', 'Portfolio']] }
  ];
  var PASTA = { site: '', study: 'pronex/', freelancer: 'pronex_link/' };
  var FLAG = {
    pt: '<svg class="fl" viewBox="0 0 24 24" aria-hidden="true"><path fill="#D8232F" d="M0 0h24v24H0z"/><path fill="#0B7A3E" d="M0 0h9.6v24H0z"/><circle cx="9.6" cy="12" r="4.4" fill="#FFCC33"/><path fill="#fff" stroke="#D8232F" stroke-width="1.5" d="M7.4 9.6h4.4v2.9a2.2 2.2 0 0 1-4.4 0z"/></svg>',
    en: '<svg class="fl" viewBox="0 0 24 24" aria-hidden="true"><path fill="#1C2F7F" d="M0 0h24v24H0z"/><path stroke="#fff" stroke-width="4.6" d="M0 0l24 24M24 0L0 24"/><path stroke="#D8232F" stroke-width="1.8" d="M0 0l24 24M24 0L0 24"/><path stroke="#fff" stroke-width="7" d="M12 0v24M0 12h24"/><path stroke="#D8232F" stroke-width="4" d="M12 0v24M0 12h24"/></svg>'
  };
  var T = {
    pt: { menu: 'Menu da PRONEX', ini: 'PRONEX, ir para o início', proc: 'Procurar', avis: 'Avisos', tema: 'Mudar entre claro e escuro', abre: 'Abrir o menu', fecha: 'Fechar', ecras: 'Ecrãs de ', app: 'Aponta a câmara para abrires a PRONEX no telemóvel', inst: 'Instalar a app', volta: 'Volta guiada', outra: 'English', ver: ' por ver', letra: 'Letra maior', mliga: 'Ligar animações', mdesl: 'Desligar animações' },
    en: { menu: 'PRONEX menu', ini: 'PRONEX, go to home', proc: 'Search', avis: 'Notices', tema: 'Switch between light and dark', abre: 'Open the menu', fecha: 'Close', ecras: 'Screens in ', app: 'Point your camera to open PRONEX on your phone', inst: 'Install the app', volta: 'Guided tour', outra: 'Português', ver: ' unread', letra: 'Bigger text', mliga: 'Turn on animations', mdesl: 'Turn off animations' }
  };
  /* o = { raiz: caminho até à raiz do site, lingua, tab, sub (ecrã aberto), aqui: 'site' | 'study' | 'freelancer',
           study: pasta do Estudar, pontos(sub) → número por ver, avisos: número ou null (sem avisos), outra: endereço da página na outra língua } */
  function ponto(n, t) { return n ? '<span class="pxb">' + (n > 99 ? '99+' : n) + '<span class="pxsr">' + t.ver + '</span></span>' : ''; }
  function morada(o, s) { return s[2] === 'site' ? o.raiz + (o.lingua === 'en' ? 'en/' + s[5] : s[4]) : o.raiz + (s[2] === 'study' && o.study || PASTA[s[2]]) + s[4]; }
  function casa(o) { return o.raiz + (o.lingua === 'en' ? 'en/' : '') || './'; }
  // o ecrã que um separador abre: Estudar abre em Hoje; os outros, no primeiro ecrã da parte em que a pessoa já está (não recarrega a página)
  function entrada(o, t) { return t.id === 'estudar' ? t.subs[0] : t.subs.filter(function (s) { return s[2] === o.aqui; })[0] || t.subs[0]; }
  function liga(o, s, dentro, atual, classe) { return '<a' + (classe ? ' class="' + classe + '"' : '') + ' href="' + morada(o, s) + '"' + (s[2] === o.aqui && s[2] !== 'site' ? ' data-px="' + s[3] + '"' : '') + (atual ? ' aria-current="' + atual + '"' : '') + '>' + dentro + '</a>'; }
  var nome = function (o, x) { return o.lingua === 'en' ? (x.en || x[1]) : (x.nome || x[0]); };
  // na linha do telemóvel mostra-se o nome curto (quando há); no computador, o inteiro. Só um dos dois está à vista
  function nomes(o, s) { var c = s[o.lingua === 'en' ? 7 : 6]; return c && c !== nome(o, s) ? '<span class="n-l">' + nome(o, s) + '</span><span class="n-c">' + c + '</span>' : '<span>' + nome(o, s) + '</span>'; }
  function todos(m) { return m.subs.concat(m.dentro || []); }
  function n(o, s) { return o.pontos ? o.pontos(s) : 0; }
  function abas(o, comIcone) {
    var t = T[o.lingua];
    return MENU.map(function (m) {
      var soma = todos(m).reduce(function (a, s) { return a + n(o, s); }, 0), at = m.id === o.tab, d = (comIcone ? pxIco(m.id, 0, at) : '') + '<span>' + nome(o, m) + '</span>' + ponto(soma, t);
      return m.id === 'inicio' ? '<a data-tab="inicio" href="' + casa(o) + '"' + (at ? ' aria-current="' + (o.sub ? 'true' : 'page') + '"' : '') + '>' + d + '</a>' : liga(o, entrada(o, m), d, at ? 'true' : '').replace('<a', '<a data-tab="' + m.id + '"');
    }).join('');
  }
  // os ecrãs de todas as partes estão no menu; à vista ficam os da parte aberta e, ao passar o rato por outra, os dessa
  function filhos(o) { return MENU.map(function (m) { return '<span class="pxn-g" data-de="' + m.id + '"' + (m.id === o.tab ? '' : ' hidden') + '>' + m.subs.map(function (s) { return liga(o, s, nomes(o, s) + ponto(n(o, s) + (m.dentro || []).reduce(function (a, d) { return a + (d[6] === s[3] ? n(o, d) : 0); }, 0), T[o.lingua]), s[3] === o.sub && m.id === o.tab ? 'page' : ''); }).join('') + '</span>'; }).join(''); }
  function topo(o) {
    var t = T[o.lingua], b = function (id, rot, ic, c, x) { return '<button type="button"' + (c ? ' class="' + c + '"' : '') + ' data-pxa="' + id + '" aria-label="' + rot + '"' + (x || '') + '>' + pxIco(ic) + '</button>'; };
    return '<div class="pxh-b"><a class="pxh-l" href="' + casa(o) + '" aria-label="' + t.ini + '"><img src="' + o.raiz + 'comum/logo-p.webp" width="30" height="44" alt="">' + g.pxNome() + '</a><nav class="pxh-n" id="snav" aria-label="' + t.menu + '">' + abas(o) + '</nav><div class="pxh-a">'
      + b('procurar', t.proc, 'procurar') + (o.avisos == null ? '' : '<button type="button" data-pxa="avisos" id="pxavis" aria-label="' + t.avis + (o.avisos ? ', ' + (o.avisos > 99 ? '99+' : o.avisos) + ' ' + t.ver.trim() : '') + '">' + pxIco('avisos') + ponto(o.avisos, t) + '</button>')
      + (o.outra ? '<a class="so-g" href="' + o.outra + '" hreflang="' + (o.lingua === 'en' ? 'pt' : 'en') + '" lang="' + (o.lingua === 'en' ? 'pt' : 'en') + '" aria-label="' + t.outra + '">' + FLAG[o.lingua] + '</a>' : '') + b('tema', t.tema, 'sol', 'so-g') + b('menu', t.abre, 'linhas', 'm', ' aria-haspopup="dialog"') + '</div>'
      + '<nav class="pxn" id="pxn" aria-label="' + t.ecras + nome(o, MENU.filter(function (x) { return x.id === o.tab; })[0] || MENU[0]) + '">' + (o.aqui === 'site' ? filhos(o).replace('</span><span class="pxn-g" data-de="estudar"', '<a class="pxn-app" href="' + o.raiz + 'pronex/">' + (o.lingua === 'en' ? 'The app' : 'A app') + '</a></span><span class="pxn-g" data-de="estudar"') : filhos(o)) + '</nav></div>';
  }
  function baixo(o) { return abas(o, true); }
  function gaveta(o) {
    var t = T[o.lingua];
    return '<div class="pxgav-t"><a class="pxh-l" href="' + casa(o) + '" aria-label="' + t.ini + '"><img src="' + o.raiz + 'comum/logo-p.webp" width="30" height="44" alt="">' + g.pxNome() + '</a><button type="button" class="pxgav-x" data-pxa="fechar" aria-label="' + t.fecha + '">' + pxIco('fechar', 20) + '</button></div>'
      + MENU.map(function (m) { return '<details name="pxgav"' + (m.id === o.tab ? ' open' : '') + '><summary>' + nome(o, m) + pxIco('baixo', 20) + '</summary><ul>' + todos(m).map(function (s) { return '<li>' + liga(o, s, nome(o, s), s[3] === (o.ecra || o.sub) && m.id === o.tab ? 'page' : '') + '</li>'; }).join('') + '</ul></details>'; }).join('')
      + '<div class="pxgav-p">' + (o.outra ? '<a href="' + o.outra + '" hreflang="' + (o.lingua === 'en' ? 'pt' : 'en') + '" lang="' + (o.lingua === 'en' ? 'pt' : 'en') + '">' + FLAG[o.lingua === 'en' ? 'pt' : 'en'] + t.outra + '</a>' : '') + '<button type="button" data-pxa="tema">' + pxIco('sol', 18) + (o.lingua === 'en' ? 'Theme' : 'Tema') + '</button><button type="button" data-pxa="letra">' + pxIco('texto', 18) + t.letra + '</button><button type="button" data-pxa="movimento">' + pxIco('raio', 18) + '<span class="mv-l">' + t.mliga + '</span><span class="mv-d">' + t.mdesl + '</span></button><button type="button" data-pxa="volta">' + pxIco('mapa', 18) + t.volta + '</button><button type="button" data-pxa="instalar">' + pxIco('telemovel', 18) + t.inst + '</button></div>'
      + '<div class="pxgav-qr" aria-hidden="true"><img src="' + o.raiz + 'pronex/icons/qr.png" alt="" width="150" height="150" loading="lazy"><b>' + t.app + '</b></div>';
  }
  /* abrir e fechar a gaveta (só no navegador) */
  function abrir(o) {
    var d = document.getElementById('pxgav');
    if (!d) { d = document.createElement('dialog'); d.id = 'pxgav'; d.className = 'pxgav'; d.setAttribute('aria-label', T[o.lingua].menu); document.body.appendChild(d); d.addEventListener('click', function (e) { if (e.target === d || (e.target.closest('a') && !e.defaultPrevented)) d.close(); }); }
    d.innerHTML = gaveta(o); d.showModal();
  }
  g.pxBarra = { MENU: MENU, PASTA: PASTA, FLAG: FLAG, topo: topo, baixo: baixo, gaveta: gaveta, abrir: abrir, fechar: function () { var d = document.getElementById('pxgav'); if (d && d.open) d.close(); } };
  /* a barra de deslizar do computador ocupa 15 a 17 px que «100vw» não desconta: sem isto, os painéis de ecrã inteiro ficavam mais largos do que a janela */
  if (typeof document !== 'undefined') {
    var barra = function () { var r = document.documentElement, b = innerWidth - r.clientWidth; r.style.setProperty('--sb', (b > 0 && b < 30 ? b : 0) + 'px'); };
    barra(); addEventListener('resize', barra); if (window.ResizeObserver) new ResizeObserver(barra).observe(document.documentElement);
  }
  /* no computador, passar o rato por uma parte mostra os ecrãs dela na segunda linha; ao sair, voltam os da parte aberta (o site tem o mesmo em script.js) */
  if (typeof document !== 'undefined') {
    var volta = 0, mostra = function (b, id) { [].forEach.call(b.querySelectorAll('.pxn-g'), function (x) { x.hidden = x.getAttribute('data-de') !== id; }); }, casaDe = function (b) { var a = b.querySelector('.pxh-n [aria-current]'); return a ? a.getAttribute('data-tab') : 'inicio'; };
    document.addEventListener('pointerover', function (e) { if (e.pointerType !== 'mouse') return; var b = e.target.closest && e.target.closest('.pxh-b'), t = b && e.target.closest('.pxh-n [data-tab]'); clearTimeout(volta); if (t) { var id = t.getAttribute('data-tab'); volta = setTimeout(function () { mostra(b, id); }, 90); } else if (!b) { var q = document.querySelector('.pxh-b'); if (q && q.querySelector('.pxn-g:not([hidden])') && q.querySelector('.pxn-g:not([hidden])').getAttribute('data-de') !== casaDe(q)) volta = setTimeout(function () { mostra(q, casaDe(q)); }, 260); } });
  }
  if (typeof module !== 'undefined' && module.exports) { g.pxIco = require('./icones.js').pxIco; g.pxNome = require('./icones.js').pxNome; module.exports = g.pxBarra; }
})(typeof window === 'undefined' ? globalThis : window);
