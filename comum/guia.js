/* PRONEX · comum/guia.js (9.3) — o Nex recebe a pessoa: o vídeo da primeira vez e a volta guiada («para que serve cada coisa»). Igual no site, em Estudar e em Trabalhos.
   pxGuia.primeira({ id, video, titulo, depois }): mostra a versão curta do vídeo (menos de 30 segundos) uma vez por aparelho, com o botão «Passar à frente»; a seguir (ou logo, se já o viu) chama depois(viu).
   pxGuia.volta(id, fim, curta): a volta por uma parte ('site' | 'study' | 'freelancer'). Da primeira vez é curta: três passos. O resto diz-se quando a pessoa chega a cada ecrã (chegou). A volta inteira abre-se em qualquer botão com data-pxa="volta".
   O que já se viu fica em «x93-guia»: { v: { estudar: 1 }, t: { study: 1 }, e: { pratica: 1 } }. Só se acrescenta. Num navegador comandado por um ensaio nada abre sozinho
   (sessionStorage «px-guia» = 1 liga-o). O desenho está em comum/estilo.css (.pxgu e .pxfala).
   Tocar no Nex: reage e diz para que serve o ecrã aberto (FALAS). Tocar ou arrastar a figura 3D de um painel: salta, dá a volta e pousa. */
/* global NAV, view, menuV */   // só existem dentro de Trabalhos (NAV) e de Estudar (view, menuV); ecra() confirma antes de usar
(function () {
  'use strict';
  var BASE = ((document.currentScript || {}).getAttribute ? document.currentScript.getAttribute('src') || '' : '').replace(/comum\/guia\.js.*$/, ''), CHAVE = 'x93-guia', EN = (document.documentElement.lang || '').slice(0, 2) === 'en';
  var ler = function () { try { return JSON.parse(localStorage.getItem(CHAVE)) || {}; } catch (e) { return {}; } };
  var visto = function (g, id) { return !!(ler()[g] || {})[id]; };
  var marcar = function (g, id) { var d = ler(); d[g] = d[g] || {}; d[g][id] = 1; try { localStorage.setItem(CHAVE, JSON.stringify(d)); } catch (e) { /* sem espaço: volta a mostrar da próxima vez */ } };
  var sozinho = function () { var t = null; try { t = sessionStorage.getItem('px-guia'); } catch (e) { /* sem acesso */ } return t === '1' || !navigator.webdriver; };
  function primeira(o) {
    var depois = o.depois || function () { };
    if (visto('v', o.id) || !sozinho() || !window.pxVideo || navigator.onLine === false || (window.pxLeitura && pxLeitura.v.d)) { depois(false); return; }
    marcar('v', o.id); window.pxVideo({ nome: o.video + '-curto', titulo: o.titulo, dois: true, primeira: true, saltar: EN ? 'Skip' : 'Passar à frente', fim: function () { depois(true); } });
  }

  /* ---------- a volta ---------- cada passo: [o que se mostra, título, para que serve, gesto do Nex]. Sem nada para mostrar, o Nex fala ao meio do ecrã */
  var TAB = function (id) { return '#tabbar [data-tab=' + id + '],.pxbaixo [data-tab=' + id + '],.pxh-n [data-tab=' + id + ']'; }, SUB = function (id) { return '#pxn [data-px=' + id + ']'; }, LIG = function (f) { return '#pxn a[href$="' + f + '"]'; };
  var VOLTAS = {
    study: [
      ['', 'Olá, sou o Nex!', 'Mostro-te para que serve cada coisa de Estudar. Demora menos de um minuto.', 'acenar'],
      [SUB('home'), 'O meu estudo', 'Abre sempre no passo seguinte. Carregas no botão e continuas onde ficaste.', 'cima'],
      [SUB('aprender'), 'Aprender', 'Aulas curtas: a ideia, um exemplo resolvido e o erro mais comum. Também as podes ouvir.', 'cima'],
      [SUB('pratica'), 'Praticar', 'Testes, cartões, jogos e casos reais. O que errares volta a aparecer no dia certo.', 'cima'],
      [SUB('study'), 'Matérias', 'É aqui que mudas de matéria. O que já fizeste nas outras fica guardado.', 'cima'],
      [SUB('nex'), 'Tutor Nex', 'Perguntas-me o que não percebeste e eu explico passo a passo. A conversa é só tua.', 'cima'],
      ['[data-pxa=procurar]', 'Procurar', 'Escreves uma palavra e encontras aulas, exercícios e ferramentas.', 'cima'],
      ['#fc-go', 'Começa por aqui', 'Este botão leva-te sempre ao que tens a seguir. Bom estudo.', 'certo']],
    freelancer: [
      ['', 'Olá, sou o Nex!', 'Mostro-te como se pede e como se faz um trabalho aqui. Demora menos de um minuto.', 'acenar'],
      [SUB('trabalhos'), 'Os meus trabalhos', 'O que pediste e o que estás a fazer, com a conversa, as tarefas e as entregas.', 'cima'],
      [SUB('pedidos'), 'Pedidos abertos', 'O que as pessoas precisam. Escolhes a tua área e mandas a tua proposta.', 'cima'],
      ['[data-a=novo-pedido]', 'Fazer um pedido', 'Precisas de alguma coisa? Respondes a uma pergunta de cada vez, e o pedido fica pronto.', 'mostrar'],
      ['#pxavis', 'Avisos', 'Quando chega uma proposta, uma mensagem ou uma entrega, vês aqui.', 'cima'],
      [TAB('comunidade'), 'Comunidade', 'Mostras o que fizeste, segues pessoas e falas com elas.', 'mostrar'],
      [TAB('perfil'), 'Perfil', 'É o teu portefólio: cada trabalho acabado entra lá sozinho, com a opinião de quem o recebeu.', 'certo']],
    site: [
      ['', 'Olá, sou o Nex!', 'Mostro-te o que há na PRONEX. Demora menos de um minuto.', 'acenar'],
      [LIG('servicos.html'), 'Serviços e preços', 'O que fazemos: sites, modelos 3D e animações, com tudo o que cada um inclui.', 'cima'],
      [LIG('portfolio.html'), 'Projetos entregues', 'Sites verdadeiros, feitos para clientes. Podes abri-los e usá-los.', 'cima'],
      [LIG('orcamento.html'), 'Calcular o preço', 'Quatro perguntas simples, e ficas a saber quanto custa o que queres.', 'cima'],
      [LIG('contacto.html'), 'Contacto', 'Falas connosco ou marcas uma conversa.', 'cima'],
      [TAB('estudar') + ',.pxn-app,#app .pxb1', 'Estudar', 'A parte para a escola: aulas, exercícios e jogos de dez matérias, sem pagar.', 'mostrar'],
      [TAB('trabalhos'), 'Trabalhos', 'A parte para quem precisa de ajuda num projeto e para quem quer fazer portefólio.', 'certo']]
  };
  if (EN) VOLTAS.site = [
    ['', 'Hi, I’m Nex!', 'Let me show you what PRONEX has. It takes less than a minute.', 'acenar'],
    [LIG('services.html'), 'Services and prices', 'What we make: websites, 3D models and animations, and what each one includes.', 'cima'],
    [LIG('portfolio.html'), 'Our work', 'Real websites made for clients. Open them and try them.', 'cima'],
    [LIG('quote.html'), 'Get a price', 'Four simple questions, and you know how much it costs.', 'cima'],
    [LIG('contact.html'), 'Contact', 'Write to us or book a call.', 'cima'],
    [TAB('estudar') + ',.pxn-app,#app .pxb1', 'Study', 'The school side: lessons, exercises and games in ten subjects, free of charge.', 'mostrar'],
    [TAB('trabalhos'), 'Jobs', 'For people who need help with a project and for people building a portfolio.', 'certo']];
  // da primeira vez: só estes três passos (o lugar de cada um em VOLTAS)
  var CURTA = { study: [0, 7, 3], freelancer: [0, 3, 2], site: [0, 1, 5] };
  var T = EN ? { seg: 'Next', sair: 'Close', fim: 'Start', de: ' of ' } : { seg: 'Seguinte', sair: 'Sair', fim: 'Começar', de: ' de ' };
  function aVista(sel) { if (!sel) return null; var L = [].slice.call(document.querySelectorAll(sel)); for (var i = 0; i < L.length; i++) { var r = L[i].getBoundingClientRect(); if (r.width > 4 && r.height > 4 && getComputedStyle(L[i]).visibility !== 'hidden') return L[i]; } return null; }
  var aberta = null;
  function volta(id, fim, curta) {
    if (aberta) return; id = VOLTAS[id] ? id : document.getElementById('v-home') ? 'study' : window.Loja || document.getElementById('entrada') ? 'freelancer' : 'site'; marcar('t', id);
    var P = (curta ? CURTA[id].map(function (n) { return VOLTAS[id][n]; }) : VOLTAS[id]).filter(function (p) { return !p[0] || document.querySelector(p[0]); }), i = 0, antes = document.activeElement, calmo = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches, d = document.createElement('div'); aberta = d; d.className = 'pxgu'; d.setAttribute('role', 'dialog'); d.setAttribute('aria-modal', 'true'); d.setAttribute('aria-labelledby', 'pxgu-t'); d.setAttribute('aria-describedby', 'pxgu-p');
    d.innerHTML = '<i class="pxgu-f" aria-hidden="true"></i><div class="pxgu-c"><span class="pxnex kz pxgu-n" data-kz="falar" data-vivo aria-hidden="true"><img src="' + BASE + 'comum/kz/falar.webp" width="1200" height="920" alt=""></span><div class="pxgu-b"><h2 id="pxgu-t" tabindex="-1"></h2><p id="pxgu-p"></p><div class="pxgu-a"><button type="button" data-g="s"></button><small></small><button type="button" data-g="n"></button></div></div></div>';
    document.body.appendChild(d); var f = d.querySelector('.pxgu-f'), c = d.querySelector('.pxgu-c'), nex = d.querySelector('.pxgu-n'), alvo = null, quadro = 0;
    var onde = function () { quadro = 0; if (!aberta) return; var r = alvo && alvo.getBoundingClientRect(), H = innerHeight; if (r && r.width) { f.style.cssText = 'left:' + (r.left - 8) + 'px;top:' + (r.top - 6) + 'px;width:' + (r.width + 16) + 'px;height:' + (r.height + 12) + 'px;border-radius:' + Math.min(28, (r.height + 12) / 2) + 'px'; d.classList.toggle('acima', r.top > H * .55); d.classList.remove('meio'); } else { f.style.cssText = ''; d.classList.add('meio'); d.classList.remove('acima'); } };
    var pede = function () { if (!quadro) quadro = requestAnimationFrame(onde); };
    var mostra = function () {
      var p = P[i]; alvo = aVista(p[0]); if (p[0] && !alvo && i < P.length - 1) { i++; mostra(); return; }
      d.querySelector('h2').textContent = p[1]; d.querySelector('p').textContent = p[2]; d.querySelector('small').textContent = (i + 1) + T.de + P.length; d.querySelector('[data-g=s]').textContent = T.sair; d.querySelector('[data-g=n]').textContent = i === P.length - 1 ? T.fim : T.seg;
      if (alvo) alvo.scrollIntoView({ block: 'nearest', inline: 'center', behavior: calmo ? 'auto' : 'smooth' }); onde(); setTimeout(pede, 180); setTimeout(pede, 420);
      if (window.pxSom && i) pxSom('escolher'); if (window.pxKzVivo) { var v = window.pxKzVivo(nex); if (v) v.fazer(p[3], 2400); } c.classList.remove('entra'); void c.offsetWidth; c.classList.add('entra');
      d.querySelector('h2').focus({ preventScroll: true });
    };
    var fecha = function () { if (!aberta) return; aberta = null; document.removeEventListener('keydown', tecla, true); removeEventListener('resize', pede); removeEventListener('scroll', pede, true); d.classList.add('fora'); setTimeout(function () { d.remove(); }, calmo ? 0 : 240); if (antes && antes.isConnected && antes.focus) antes.focus({ preventScroll: true }); if (fim) fim(); };
    var tecla = function (e) { if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); fecha(); } else if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); if (e.key === 'ArrowRight') { if (i < P.length - 1) { i++; mostra(); } } else if (i) { i--; mostra(); } } else if (e.key === 'Tab') { var B = d.querySelectorAll('button'), k = document.activeElement === B[1] ? 0 : 1; e.preventDefault(); B[k].focus(); } };
    d.addEventListener('click', function (e) { var b = e.target.closest('[data-g]'); if (!b) return; if (b.getAttribute('data-g') === 's' || i === P.length - 1) fecha(); else { i++; mostra(); } });
    document.addEventListener('keydown', tecla, true); addEventListener('resize', pede); addEventListener('scroll', pede, true); mostra();
  }
  /* o resto da volta: da primeira vez que a pessoa chega a um ecrã, uma frase curta por baixo do nome dele, no menu. Um toque ou deslizar fá-la sair */
  function chegou() {
    if (aberta || fala || !sozinho() || document.querySelector('.pxt,.pxgu,.pxmov,.fe,.jg,.pv,.folha,.x11sh,.x8sheet,dialog[open]')) return; var id = document.getElementById('v-home') ? 'study' : document.getElementById('entrada') || window.Loja ? 'freelancer' : ''; if (!id || !visto('t', id)) return;
    var e = ecra(), sel = SUB(e), p = VOLTAS[id].filter(function (x) { return x[0] === sel; })[0], a = p && aVista(sel); if (!a || visto('e', e) || CURTA[id].some(function (n) { return VOLTAS[id][n] === p; })) return; marcar('e', e);
    var b = document.createElement('div'), r = a.getBoundingClientRect(); b.className = 'pxfala baixo'; b.setAttribute('role', 'status'); b.textContent = p[2]; document.body.appendChild(b); var w = b.offsetWidth, m = r.left + r.width / 2, x = Math.max(10, Math.min(innerWidth - w - 10, m - w / 2)); b.style.left = x + 'px'; b.style.top = r.bottom + 14 + 'px'; b.style.setProperty('--b', Math.max(22, Math.min(w - 22, m - x)) + 'px'); fala = b; setTimeout(function () { if (fala === b) cala(); }, 7000);
  }
  var ecraDe = ''; document.addEventListener('click', function () { setTimeout(function () { var e = ecra(); if (e !== ecraDe) { ecraDe = e; chegou(); } }, 900); });
  document.addEventListener('click', function (e) { var b = e.target.closest && e.target.closest('[data-pxa=volta]'); if (!b) return; if (window.pxBarra && pxBarra.fechar) pxBarra.fechar(); var g = document.getElementById('pxgav'); if (g && g.open) g.close(); setTimeout(function () { volta(b.getAttribute('data-volta') || ''); }, 120); });
  /* ---------- tocar no Nex ---------- onde quer que esteja, ele reage e diz uma coisa útil sobre o ecrã aberto (nunca a mesma duas vezes seguidas) */
  var FALAS = {
    home: ['Toca no botão branco: leva-te sempre ao que tens a seguir.', 'Pouco de cada vez, em vários dias: é assim que a matéria fica.', 'Estuda aqui sem rede: as matérias que abriste ficam guardadas.'],
    aprender: ['Cada aula tem a ideia, um exemplo resolvido e o erro mais comum.', 'Olhos cansados? Abre uma aula, toca em «Ouvir» e eu leio.', 'Lê a aula e faz logo os exercícios. É aí que ficas a saber.'],
    pratica: ['Não sabes por onde começar? «Rever os erros» é uma boa escolha.', 'Farto de exercícios? Abre «Jogar» e corre contra mim.', 'Em «Próximo teste» dizes-me o dia, e eu reparto a matéria.'],
    study: ['Cada matéria tem a sua cor, sempre a mesma.', 'Muda de matéria quando quiseres. O que fizeste fica guardado.'],
    nex: ['Escreve a dúvida como a dirias a um colega.', 'Pede-me um exemplo, e eu resolvo-o passo a passo.', 'Escreve uma conta, e eu mostro-te como se faz.'],
    disc: ['Faz os tópicos por ordem: cada um prepara o seguinte.', 'Um tópico que já fizeste pode repetir-se quando quiseres.'],
    rank: ['Sobes de liga com os pontos que fazes durante a semana.'],
    profile: ['Aqui vês o que já sabes e o que ainda falta.', 'Toca numa conquista para veres como se ganha.'],
    trabalhos: ['Precisas de alguma coisa? Publica um pedido: são poucas perguntas.', 'Um trabalho acabado entra sozinho no teu portefólio.'],
    pedidos: ['Escolhe a tua área em cima, e vês só o que te interessa.', 'Numa proposta, diz o que vais fazer e em quantos dias.'],
    estudo: ['Explicar a um colega é das melhores maneiras de aprender.', 'Junta uma fotografia do exercício: ajuda quem responde.'],
    inicio: ['Mostra o que estás a fazer, mesmo que ainda não esteja acabado.', 'Uma pergunta aparece aqui e também em Dúvidas. Assim, mais gente a vê.'],
    conversas: ['Está tudo aqui: pessoas, grupos e as conversas abertas a toda a gente.', 'Vais ter um teste? Em «Nova», cria um grupo de estudo e convida os colegas.'],
    freelancers: ['Segue as pessoas de quem gostas do trabalho.', 'Procura por área para encontrares quem faz o que precisas.'],
    perfil: ['Dois ou três trabalhos bem escolhidos valem mais do que dez.', 'Escreve uma frase sobre o que sabes fazer. É a primeira coisa que se lê.'],
    site: ['Em «Calcular o preço» são só quatro perguntas.', 'Toca nas figuras desta página. Mexem-se todas.', 'Os sites que mostramos existem mesmo. Abre-os e experimenta.'],
    en: ['“Get a price” takes four questions.', 'Tap the objects on this page. They all move.', 'The sites we show are real. Open them and try them.']
  };
  var GRACA = ['explicar', 'convidar', 'certo', 'chamar', 'confiante'], ultima = '', fala = null;
  function ecra() { try { if (typeof NAV !== 'undefined' && NAV.v) return NAV.v; } catch (e) { /* não é Trabalhos */ } try { if (typeof view !== 'undefined') return view === 'disc' || typeof menuV !== 'function' ? view : menuV(); } catch (e) { /* não é Estudar */ } return EN ? 'en' : 'site'; }
  function cala() { if (!fala) return; var f = fala; fala = null; f.classList.add('fora'); setTimeout(function () { f.remove(); }, 220); }
  function diz(n) {
    var L = FALAS[ecra()] || FALAS[EN ? 'en' : 'site'].slice(1, 2), t; do t = L[Math.floor(Math.random() * L.length)]; while (t === ultima && L.length > 1); ultima = t; if (fala) fala.remove();
    var b = document.createElement('div'), r = n.getBoundingClientRect(), m = r.left + r.width / 2, cima = (document.querySelector('.pxh') || document.body).getBoundingClientRect().bottom; if (cima > innerHeight / 2) cima = 0;
    b.className = 'pxfala'; b.setAttribute('role', 'status'); b.textContent = t; document.body.appendChild(b); var h = b.offsetHeight, w = b.offsetWidth, x = Math.max(10, Math.min(innerWidth - w - 10, m - w / 2)), y0 = r.top - h - 6 + r.height * .04, y = Math.max(cima + 8, y0);
    if (y - y0 > 14 && m - r.width * .16 - w - 12 > 10) { x = m - r.width * .16 - w - 12; y = Math.max(cima + 8, r.top + r.height * .12); b.className += ' lado'; }   // sem espaço por cima da cabeça, fala ao lado
    b.style.left = x + 'px'; b.style.top = y + 'px'; b.style.setProperty('--b', Math.max(22, Math.min(w - 22, m - x)) + 'px'); fala = b; var eu = b; setTimeout(function () { if (fala === eu) cala(); }, 5200);
  }
  document.addEventListener('click', function (e) {
    var n = e.target.closest && e.target.closest('.kz[data-vivo]'); if (!n || e.target.closest('button,a,summary,.pxgu') || !window.pxKzVivo) { cala(); return; } var v = window.pxKzVivo(n); if (!v) return;
    v.fazer(GRACA[Math.floor(Math.random() * GRACA.length)], 3000); if (window.pxSom) pxSom('nex'); diz(n);
  });
  addEventListener('scroll', cala, { passive: true });

  /* ---------- brincar com as figuras 3D dos painéis ---------- arrastam-se e voltam ao sítio com balanço; um toque fá-las saltar, dar uma volta e pousar */
  var FIG = '.pxp9-f>img,.pxpn-f>img', calmo = function () { return matchMedia('(prefers-reduced-motion:reduce)').matches; };
  document.addEventListener('dragstart', function (e) { if (e.target.matches && e.target.matches(FIG)) e.preventDefault(); });
  document.addEventListener('pointerdown', function (e) {
    var f = e.target.closest && e.target.closest(FIG); if (!f || calmo() || e.button > 0) return; var x0 = e.clientX, y0 = e.clientY, x = 0, y = 0, mexeu = 0, vivo = 1; if (f._volta) cancelAnimationFrame(f._volta); f.style.animation = 'none';
    var poe = function (r, sx, sy) { f.style.transform = 'translate(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px) rotate(' + r.toFixed(2) + 'deg) scale(' + sx.toFixed(3) + ',' + sy.toFixed(3) + ')'; };
    function mexe(a) { if (!vivo) return; x = (a.clientX - x0) * .5; y = (a.clientY - y0) * .5; mexeu = Math.max(mexeu, Math.hypot(x, y)); poe(x * .1, 1.04, 1.04); }
    function larga() {
      if (!vivo) return; vivo = 0; removeEventListener('pointermove', mexe); removeEventListener('pointerup', larga); removeEventListener('pointercancel', larga); var t0 = performance.now(), ax = x, ay = y, salta = mexeu < 5; if (salta && window.pxSom) pxSom('subir');
      var lado = Math.random() < .5 ? -1 : 1, D = .62, alt = Math.min(110, f.offsetHeight * .3), caiu = 0;
      (function q(agora) {
        var t = (agora - t0) / 1000;
        if (salta) {   // sobe a travar, cai a acelerar, achata ao pousar
          var s = t - D, k = t / D; if (t < 0) k = 0;
          if (k < 1) { x = 0; y = -alt * 4 * k * (1 - k); poe(lado * 360 * k * k * (3 - 2 * k), 1, 1); }
          else { if (!caiu) { caiu = 1; if (window.pxSom) pxSom('toque'); if (window.pxEstilhacosDe) pxEstilhacosDe(f, 14); } var a = Math.exp(-s * 6) * Math.cos(s * 21) * .13; y = f.offsetHeight * a * .5; poe(0, 1 + a, 1 - a); if (s > .9) { f.style.transform = ''; return; } }
        } else { var m = Math.exp(-t * 5) * Math.cos(t * 15); x = ax * m; y = ay * m; poe(x * .1, 1, 1); if (t > 1.1) { f.style.transform = ''; return; } }
        f._volta = requestAnimationFrame(q);
      })(t0);
    }
    addEventListener('pointermove', mexe); addEventListener('pointerup', larga); addEventListener('pointercancel', larga);
  });
  window.pxGuia = { primeira: primeira, volta: volta, visto: visto, marcar: marcar, VOLTAS: VOLTAS };
})();
