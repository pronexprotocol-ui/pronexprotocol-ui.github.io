/* PRONEX · comum/pronex.js
   O que é UM SÓ em toda a app, usado pelo Study (pronex_study/) e pelo Freelancer (pronex_link/). Um só ficheiro para as duas partes.
   Corre depois de comum/icones.js e antes de js/marca.js. Tem:
     1. as peças 3D da marca (comum/pecas/): pxPeca(nome, px) e que peça pertence a cada disciplina, área e liga;
     2. o cabeçalho do perfil (pxCabecalho): o mesmo nas duas partes, com os números do estudo e dos trabalhos lado a lado;
     3. as pontes (pxPonte): cartões que levam de uma parte à outra, já no sítio certo;
     4. a pesquisa cruzada (pxDestinos): qualquer pesquisa encontra também os ecrãs e as disciplinas;
     5. as passagens entre partes: uma pergunta escrita no Study chega preenchida às Dúvidas (pxPerguntar / pxPerguntaLer);
     6. as capas e o cartão único (pxCapa, pxCartao); 7. o Nex (pxNex, pxNexVivo); 8. os sons (pxSom); 9. o movimento; 10. o leitor de vídeo (pxVideo).
   Nada aqui guarda registos das pessoas: só lê o resumo do dia (pronex-resumo) e passa texto por sessionStorage. */
(function () {
  'use strict';
  var secao = document.documentElement.getAttribute('data-secao') || 'study';
  // de onde se chega à raiz: «../» no Study, no Freelancer e nas páginas em inglês; nada nas páginas do site; «/» na página 404
  var BASE = ((document.currentScript || {}).getAttribute ? document.currentScript.getAttribute('src') || '' : '../comum/pronex.js').replace(/comum\/pronex\.js.*$/, '');
  var STUDY = BASE + (/\/pronex_study\//.test(location.pathname) ? 'pronex_study/' : 'pronex/'), LINK = BASE + 'pronex_link/';
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var norm = function (s) { return String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase(); };

  /* ---------- 1. Peças 3D ----------
     Imagens feitas em Blender (comum/_fabrico/). Cada uma existe em dois tamanhos: nome.webp (até 160 px no ecrã) e nome-g.webp (maior). */
  window.pxPeca = function (nome, px, classe) {
    var g = px > 150;
    return '<img class="px3d' + (classe ? ' ' + classe : '') + '" src="' + BASE + 'comum/pecas/' + nome + (g ? '-g' : '') + '.webp" width="' + px + '" height="' + px + '" alt=""' + (g ? '' : ' loading="lazy"') + ' decoding="async">';
  };
  // sem internet, uma peça que ainda não foi guardada fica em branco em vez de mostrar o símbolo de imagem partida
  document.addEventListener('error', function (e) { var t = e.target; if (t && t.classList && t.classList.contains('px3d')) t.style.visibility = 'hidden'; }, true);
  // disciplina do Study → peça, nome curto e a área das Dúvidas onde se pergunta sobre ela
  window.PXD = {
    mat: ['matematica', 'Matemática', 'mat'], filosofia: ['filosofia', 'Filosofia', 'outra'], portugues: ['portugues', 'Português', 'pt'], ingles: ['ingles', 'Inglês', 'ing'],
    desenho: ['desenho', 'Desenho A', 'desenho'], teologia: ['teologia', 'Teologia', 'outra'], modelacao3d: ['modelacao3d', 'Modelação 3D', '3d'], python: ['python', 'Python', 'sites'],
    psicologia: ['psicologia', 'Psicologia', 'outra'], hca: ['hca', 'História da Cultura e das Artes', 'outra']
  };
  // área dos Trabalhos → peça; e, quando há, a disciplina do Study que ajuda nessa área
  window.PXA = {
    design: ['design'], sites: ['python', 'python'], video: ['video'], foto: ['foto'], '3d': ['modelacao3d', 'modelacao3d'], som: ['som'], desenho: ['desenho', 'desenho'], texto: ['texto', 'portugues'],
    mat: ['matematica', 'mat'], pt: ['portugues', 'portugues'], ing: ['ingles', 'ingles'], fq: ['quimica'], exames: ['ficha'], outra: ['outra']
  };
  window.PXL = { Bronze: 'liga_bronze', Prata: 'liga_prata', Ouro: 'liga_ouro', Safira: 'liga_safira', Diamante: 'liga_diamante' };
  window.pxDisciplina = function (id) { return STUDY + '#disciplina/' + id; };

  /* ---------- 2. Cabeçalho do perfil ----------
     o = { avatar, nome, etiqueta, linha, fichas (html), cor, capa (imagem já validada), bio, acoes (html), nums: [[valor, legenda, peça, endereço]] } */
  window.pxCabecalho = function (o) {
    return '<section class="pxc"' + (o.cor ? ' style="--pc:' + esc(o.cor) + '"' : '') + '>'
      + '<div class="pxc-capa">' + (o.capa ? '<img src="' + o.capa + '" alt="">' : '') + '</div>'
      + '<div class="pxc-q">' + o.avatar + '<div class="pxc-t">' + (o.etiqueta ? '<span class="pxc-e">' + esc(o.etiqueta) + '</span>' : '') + '<h1>' + esc(o.nome) + '</h1>' + (o.linha ? '<p>' + o.linha + '</p>' : '') + (o.bio ? '<p class="pxc-b">' + esc(o.bio) + '</p>' : '') + (o.fichas ? '<div class="pxc-f">' + o.fichas + '</div>' : '') + '</div>'
      + (o.acoes ? '<div class="pxc-a">' + o.acoes + '</div>' : '') + '</div>'
      + '<div class="pxc-n">' + o.nums.map(function (n) {
        var d = pxPeca(n[2], 40) + '<span><b>' + esc(n[0]) + '</b><small>' + esc(n[1]) + '</small></span>';
        return n[3] ? '<a href="' + esc(n[3]) + '">' + d + '</a>' : '<div>' + d + '</div>';
      }).join('') + '</div>' + (o.extra || '') + '</section>';
  };
  window.pxNum = function (n) { return (Number(n) || 0).toLocaleString('pt-PT'); };
  window.pxResumoDe = function (s) { try { return (JSON.parse(localStorage.getItem('pronex-resumo')) || {})[s] || null; } catch (e) { return null; } };

  /* ---------- 3. Pontes entre as partes ---------- */
  window.pxPonte = function (o) {
    return '<a class="pxp" href="' + esc(o.href) + '"' + (o.disc ? ' data-pxperg="' + esc(o.disc) + '"' : '') + (o.cor ? ' style="--pc:' + esc(o.cor) + '"' : '') + '>' + pxPeca(o.peca, 56) + '<span><b>' + esc(o.titulo) + '</b><small>' + esc(o.texto) + '</small></span>' + pxIco('seguinte', 18) + '</a>';
  };
  // o que há por fazer na outra parte (só quando há mesmo alguma coisa)
  window.pxPonteTrabalhos = function () {
    var r = pxResumoDe('freelancer'); if (!r) return '';
    var msg = (r.pontos && r.pontos.conversas) || 0, conv = (r.pontos && r.pontos.trabalhos) || 0;
    if (conv) return pxPonte({ peca: 'trabalhos', titulo: conv === 1 ? 'Tens 1 convite para um trabalho' : 'Tens ' + conv + ' convites para trabalhos', texto: 'Aceita ou recusa em Trabalhos', href: LINK + '#trabalhos' });
    if (r.aTratar) return pxPonte({ peca: 'trabalhos', titulo: r.aTratar === 1 ? '1 trabalho à tua espera' : r.aTratar + ' trabalhos à tua espera', texto: 'Vê o passo seguinte em Trabalhos', href: LINK + '#trabalhos' });
    if (msg) return pxPonte({ peca: 'comunidade', titulo: msg === 1 ? '1 conversa por ler' : msg + ' conversas por ler', texto: 'Abre as Conversas', href: LINK + '#conversas' });
    return '';
  };
  window.pxPonteEstudo = function () {
    var r = pxResumoDe('study'), d = new Date(), hoje = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); if (!r) return '';
    var feitos = r.dia === hoje ? r.hoje || 0 : 0, falta = Math.max(0, (r.meta || 15) - feitos);
    if (!falta) return pxPonte({ peca: 'feito', titulo: 'Objetivo de estudo cumprido', texto: r.seq ? r.seq + (r.seq === 1 ? ' dia seguido' : ' dias seguidos') : 'Volta amanhã para continuar', href: STUDY });
    return pxPonte({ peca: 'estudar', titulo: falta === 1 ? 'Falta 1 exercício hoje' : 'Faltam ' + falta + ' exercícios hoje', texto: r.seq > 1 ? 'Já vais em ' + r.seq + ' dias seguidos' : 'Continua onde ficaste', href: STUDY });
  };

  /* ---------- 4. Pesquisa cruzada: ecrãs e disciplinas ----------
     Devolve [{ tipo, nome, texto, href, peca }] para juntar aos resultados de cada parte. */
  window.pxDestinos = function (q) {
    var v = norm(q).trim(), out = []; if (v.length < 2) return out;
    Object.keys(PXD).forEach(function (id) { if (norm(PXD[id][1]).indexOf(v) >= 0) out.push({ tipo: 'Disciplina', nome: PXD[id][1], texto: 'Abrir o trilho', href: pxDisciplina(id), peca: PXD[id][0] }); });
    (window.pxMenu ? pxMenu.menu : []).forEach(function (t) { t.subs.forEach(function (s) { if (norm(s[0] + ' ' + t.nome).indexOf(v) >= 0) out.push({ tipo: 'Ecrã', nome: s[0], texto: t.nome, href: (s[1] === 'study' ? STUDY : LINK) + s[3], peca: t.id }); }); });
    return out.slice(0, 6);
  };
  window.pxDestinosHTML = function (q) {
    var l = pxDestinos(q), v = String(q || '').trim(); if (v.length < 2) return '';
    var outra = secao === 'study' ? { href: LINK + '#procurar', t: 'Procurar «' + v + '» em pedidos, pessoas e dúvidas', p: 'comunidade' } : { href: STUDY + '#procurar', t: 'Procurar «' + v + '» na matéria', p: 'estudar' };
    return '<div class="pxr">' + l.map(function (x) { return '<a href="' + esc(x.href) + '">' + pxPeca(x.peca, 34) + '<span><b>' + esc(x.nome) + '</b><small>' + esc(x.tipo + ' · ' + x.texto) + '</small></span></a>'; }).join('')
      + '<a href="' + outra.href + '" data-pxq="' + esc(v) + '">' + pxPeca(outra.p, 34) + '<span><b>' + esc(outra.t) + '</b></span></a></div>';
  };

  /* ---------- 5. Passagens: o texto vai por sessionStorage, para não ficar em endereços nem no histórico ---------- */
  var passar = function (k, v) { try { sessionStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* abre na mesma, sem o texto */ } };
  var tirar = function (k) { try { var v = JSON.parse(sessionStorage.getItem(k)); sessionStorage.removeItem(k); return v; } catch (e) { return null; } };
  // abre «Fazer uma pergunta» nas Dúvidas, já com a disciplina e o texto
  window.pxPerguntar = function (disc, titulo, texto) { passar('pronex-pergunta', { area: (PXD[disc] || [])[2] || '', titulo: String(titulo || '').slice(0, 140), texto: String(texto || '').slice(0, 1200) }); location.href = LINK + '#perguntar'; };
  window.pxPerguntaLer = function () { return tirar('pronex-pergunta'); };
  window.pxProcuraLer = function () { return tirar('pronex-procura'); };
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('[data-pxq]'); if (a) { passar('pronex-procura', a.getAttribute('data-pxq')); return; }
    var p = e.target.closest && e.target.closest('[data-pxperg]'); if (p) { e.preventDefault(); pxPerguntar(p.getAttribute('data-pxperg'), p.getAttribute('data-pxt') || '', ''); }
  });
  /* ---------- 6. Capas e cartões ----------
     Cada matéria (e cada parte da app) tem uma capa feita com as peças 3D (comum/capas/): nome.webp (16:9), nome-v.webp (alta, para telemóvel) e nome-p.webp (16:9 pequena).
     pxCartao é o cartão único da app: imagem sempre 16:9 em cima, título, texto e uma linha final. Serve para matérias, treinos, áreas, vídeos e páginas. */
  var CAPA = { mat: 'mat', filosofia: 'filosofia', portugues: 'portugues', ingles: 'ingles', desenho: 'desenho', teologia: 'teologia', modelacao3d: 'modelacao3d', python: 'python', psicologia: 'psicologia', hca: 'hca' };
  window.pxCapaSrc = function (id, t) { return BASE + 'comum/capas/' + (CAPA[id] || id) + (t ? '-' + t : '') + '.webp'; };
  window.pxCapa = function (id, o) {
    o = o || {}; if (o.auto) return '<picture class="pxcp' + (o.classe ? ' ' + o.classe : '') + '"><source media="(max-width:760px)" srcset="' + pxCapaSrc(id, 'v') + '" width="840" height="945"><img src="' + pxCapaSrc(id, 'h') + '" width="1440" height="810" alt="" decoding="async"></picture>';
    return '<img class="pxcp' + (o.classe ? ' ' + o.classe : '') + '" src="' + pxCapaSrc(id, 'p') + '" srcset="' + pxCapaSrc(id, 'p') + ' 512w, ' + pxCapaSrc(id) + ' 1280w" sizes="' + (o.sizes || '(max-width:760px) 92vw, 360px') + '" width="1280" height="720" alt="" loading="lazy" decoding="async">';
  };
  // o topo de uma matéria: a capa com o nome, o progresso e, se for uma das guardadas, o botão para a pôr em foco
  window.pxTopo = function (o) {
    return '<div class="fc-capa baixa" style="--xd:' + esc(o.cor) + '">' + pxCapa(o.id, { sizes: '(max-width:760px) 100vw, 760px' }) + '<div class="fc-cima"><button type="button" class="fc-vidro" ' + o.voltar + '>' + pxIco('voltar', 16) + esc(o.volta) + '</button>' + (o.foco ? '<button type="button" class="fc-vidro" data-foco6="' + esc(o.id) + '" data-som="subir">Pôr à frente</button>' : '') + '</div>'
      + '<div class="fc-txt"><h1' + (o.nome.length > 16 ? ' class="longo"' : '') + '>' + esc(o.nome) + '</h1><div class="fc-barra" role="img" aria-label="' + o.feitos + ' de ' + o.total + ' feitos"><i style="--p:' + (o.total ? o.feitos / o.total : 0).toFixed(3) + '"></i>' + o.feitos + ' de ' + o.total + '</div></div></div>';
  };
  window.pxCartao = function (o) {
    var t = o.href ? 'a' : 'button', m = o.capa ? pxCapa(o.capa, { sizes: o.sizes }) : o.img ? '<img src="' + esc(o.img) + '" alt="' + esc(o.alt || '') + '" loading="lazy" decoding="async">' : o.peca ? '<span class="pxk-p">' + pxPeca(o.peca, 151) + '</span>' : '';
    return '<' + t + ' class="pxk' + (o.classe ? ' ' + o.classe : '') + '"' + (o.href ? ' href="' + esc(o.href) + '"' : ' type="button"') + (o.attr ? ' ' + o.attr : '') + (o.cor ? ' style="--c:' + esc(o.cor) + '"' : '') + '>' + (m ? '<span class="pxk-m">' + m + (o.selo ? '<em class="pxk-s">' + o.selo + '</em>' : '') + (o.video ? '<i class="pxk-v">' + pxIco('tocar', 20, true) + '</i>' : '') + '</span>' : '')
      + '<span class="pxk-c"><b>' + esc(o.titulo) + '</b>' + (o.texto ? '<small>' + esc(o.texto) + '</small>' : '') + (o.barra != null ? '<span class="pxk-b" role="img" aria-label="' + o.barra + '% feito"><i style="--p:' + (o.barra / 100) + '"></i>' + o.barra + '%</span>' : '') + (o.fim ? '<span class="pxk-f">' + o.fim + '</span>' : '') + '</span></' + t + '>';
  };

  /* ---------- 7. O Nex ----------
     O Nex é o guardião de cristal. pxNex(pose, px, vivo, gesto): imagem parada; em pequeno (até 64 px) mostra só a cara; com «vivo», passa a 3D a mexer assim que aparece no ecrã (comum/nex3d.js, só descarregado nessa altura).
     «gesto» é uma das 82 animações de comum/_fabrico/ANIMACOES.md, ou várias separadas por espaço, e nesse caso sai uma à sorte. */
  var POSES = { normal: 1, ola: 1, festejar: 1, incentivar: 1, pensar: 1, triste: 1, dormir: 1, aponta: 1, sobe: 1, voa: 1, cara: 1 }, GESTO = { ola: 'ola', festejar: 'festeja', sobe: 'sobe', incentivar: 'sim', pensar: 'pensa', triste: 'triste', dormir: 'dorme', aponta: 'aponta' };
  window.pxNex = function (pose, px, vivo, gesto) { var p = POSES[pose] ? pose : pose === 'chama' ? 'sobe' : 'normal'; if (px <= 64 && !vivo) p = 'cara'; return '<span class="pxnex"' + (vivo ? ' data-nexvivo="' + p + '"' + (gesto ? ' data-nexgesto="' + gesto + '"' : '') : '') + ' style="width:' + px + 'px"><img src="' + BASE + 'comum/nex/guardiao/' + p + '.webp" width="480" height="480" alt="" decoding="async"></span>'; };
  var guioes = {}; window.pxGuiao = function (f) { return guioes[f] || (guioes[f] = new Promise(function (ok, mal) { var e = document.createElement('script'); e.src = BASE + 'comum/' + f; e.onload = ok; e.onerror = function () { delete guioes[f]; mal(); }; document.head.appendChild(e); })); };
  var lento = false; // o aparelho não aguentou o 3D: até fechar a app, o Nex fica em imagem
  window.pxNexVivo = function (el, o) { // devolve uma promessa com o Nex a mexer (ou nada, se o aparelho não puder)
    if (el._nex) return Promise.resolve(el._nex); if (el._vai) return el._vai; var pouco = navigator.connection && navigator.connection.saveData; if (pouco || lento) return Promise.resolve(null);
    return (el._vai = pxGuiao('cristal3d.js').then(function () { return pxGuiao('nex3d.js'); }).then(function () { var c = document.createElement('canvas'); c.setAttribute('aria-hidden', 'true'); el.appendChild(c); var q = Object.assign({}, o); q.lento = function () { lento = true; el.classList.remove('vivo'); c.remove(); }; var n = el._nex = PXNEX.criar(c, q); return n.pronto.then(function () { el.classList.add('vivo'); return n; }); }).catch(function () { return null; })); };
  var espreitaNex = window.IntersectionObserver ? new IntersectionObserver(function (l) { l.forEach(function (x) { if (x.isIntersecting) { espreitaNex.unobserve(x.target); var l = (x.target.getAttribute('data-nexgesto') || '').split(' '), g = l[Math.floor(Math.random() * l.length)] || GESTO[x.target.getAttribute('data-nexvivo')]; pxNexVivo(x.target, { gesto: g, fixo: g === 'dorme' }); } }); }, { rootMargin: '60px' }) : null;

  /* ---------- 8. Sons ----------
     Feitos no aparelho, sem ficheiros: sinos e estalos de cristal na mesma escala, por isso soam bem juntos. Ligam-se e desligam-se nas Definições (pronex-som). */
  var AC = null, saida = null, ultSom = 0;
  window.pxSomLigado = function () { try { return localStorage.getItem('pronex-som') !== '0'; } catch (e) { return true; } };
  window.pxSomMudar = function (v) { try { localStorage.setItem('pronex-som', v ? '1' : '0'); } catch (e) { /* só até fechar */ } if (v) pxSom('abrir'); };
  function mesa() { if (AC) return true; var A = window.AudioContext || window.webkitAudioContext; if (!A) return false; AC = new A(); saida = AC.createGain(); saida.gain.value = .55; var c = AC.createDynamicsCompressor(); saida.connect(c); c.connect(AC.destination);
    var d = AC.createDelay(.4), f = AC.createGain(), w = AC.createGain(), lp = AC.createBiquadFilter(); d.delayTime.value = .11; f.gain.value = .28; w.gain.value = .22; lp.type = 'lowpass'; lp.frequency.value = 3200; saida.connect(d); d.connect(lp); lp.connect(f); f.connect(d); lp.connect(w); w.connect(c); return true; }
  function sino(f, t, v, dur, br) { [[1, 1], [2.76, .34 * (br || 1)], [5.4, .12 * (br || 1)]].forEach(function (p, i) { var o = AC.createOscillator(), g = AC.createGain(); o.type = 'sine'; o.frequency.value = f * p[0]; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v * p[1], t + .004); g.gain.exponentialRampToValueAtTime(.0001, t + dur / (1 + i * .9)); o.connect(g); g.connect(saida); o.start(t); o.stop(t + dur + .02); }); }
  function sopro(t, dur, v, de, ate) { var n = Math.floor(AC.sampleRate * dur), b = AC.createBuffer(1, n, AC.sampleRate), x = b.getChannelData(0); for (var i = 0; i < n; i++) x[i] = Math.random() * 2 - 1; var s = AC.createBufferSource(), f = AC.createBiquadFilter(), g = AC.createGain(); s.buffer = b; f.type = 'bandpass'; f.Q.value = 1.1; f.frequency.setValueAtTime(de, t); f.frequency.exponentialRampToValueAtTime(ate, t + dur); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + dur * .35); g.gain.linearRampToValueAtTime(0, t + dur); s.connect(f); f.connect(g); g.connect(saida); s.start(t); }
  function bate(f, t, v) { var o = AC.createOscillator(), g = AC.createGain(); o.type = 'triangle'; o.frequency.setValueAtTime(f * 1.8, t); o.frequency.exponentialRampToValueAtTime(f, t + .05); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0001, t + .12); o.connect(g); g.connect(saida); o.start(t); o.stop(t + .14); }
  var SONS = {
    toque: function (t) { sino(1318.5, t, .05, .10, .5); bate(330, t, .06); }, menu: function (t) { sino(987.8, t, .06, .16, .6); sino(1318.5, t + .035, .04, .16, .5); }, abrir: function (t) { sopro(t, .22, .05, 500, 2600); sino(784, t + .03, .06, .3); sino(1174.7, t + .09, .06, .35); }, fechar: function (t) { sopro(t, .18, .04, 2200, 500); sino(784, t, .045, .18); },
    escolher: function (t) { sino(880, t, .07, .22); sino(1318.5, t + .05, .07, .3); }, certo: function (t) { [784, 987.8, 1318.5].forEach(function (f, i) { sino(f, t + i * .07, .11, .5); }); }, errado: function (t) { bate(196, t, .16); bate(155, t + .11, .16); sino(392, t, .04, .25, .3); }, moeda: function (t) { sino(1568, t, .09, .2); sino(2093, t + .07, .10, .5); },
    vitoria: function (t) { [523.3, 659.3, 784, 1046.5, 1318.5].forEach(function (f, i) { sino(f, t + i * .085, .11, .8); }); sopro(t + .3, .7, .05, 900, 5200); [1568, 2093].forEach(function (f) { sino(f, t + .5, .07, 1.1); }); }, subir: function (t) { [587.3, 784, 987.8, 1174.7].forEach(function (f, i) { sino(f, t + i * .06, .09, .4); }); }, capa: function (t) { sopro(t, .4, .06, 300, 3200); sino(659.3, t + .12, .08, .7); sino(987.8, t + .2, .08, .8); },
    nex: function (t) { bate(520, t, .10); sino(1046.5, t + .06, .08, .25); sino(1396.9, t + .15, .07, .3); }, aviso: function (t) { sino(1174.7, t, .08, .4); sino(880, t + .12, .07, .5); } };
  window.pxSom = function (n) { try { if (!SONS[n] || !pxSomLigado() || document.hidden) return; var a = performance.now(); if (n === 'toque' && a - ultSom < 60) return; ultSom = a; if (!mesa()) return; if (AC.state === 'suspended') AC.resume(); SONS[n](AC.currentTime + .005); } catch (e) { /* sem som */ } };
  document.addEventListener('click', function (e) { // cada botão tem um som conforme o que faz; data-som="" cala
    var b = e.target.closest && e.target.closest('button,a[href],[role=button],summary,label.toggle,label.chk,select'); if (!b || b.disabled || e.detail === 0 && !e.isTrusted) return; if (performance.now() - ultSom < 40) return;
    var s = b.getAttribute('data-som'); if (s === '') return; pxSom(s || (b.closest('.tabbar,.snav,.pxn,.nav-links') ? 'menu' : b.matches('[aria-label^="Fechar"],.xbtn,.x') ? 'fechar' : b.matches('[role=tab],[aria-pressed],[aria-checked]') ? 'escolher' : 'toque')); });

  /* ---------- 9. Movimento ----------
     Uma regra: o movimento mostra de onde vem e o que mudou. As peças entram uma vez, os números sobem, os botões cedem ao toque. Nada mexe com «Reduzir movimento». */
  window.pxCalmo = function () { return !!(window.RM || (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches)); };
  window.pxConta = function (el, ate, ms) { if (pxCalmo() || !ate) { el.textContent = pxNum(ate); return; } var t0 = 0, f = function (n) { if (!t0) t0 = n; var k = Math.min(1, (n - t0) / (ms || 900)); el.textContent = pxNum(Math.round(ate * (1 - Math.pow(1 - k, 3)))); if (k < 1 && el.isConnected) requestAnimationFrame(f); }; requestAnimationFrame(f); };
  // estilhaços de cristal a partir de um ponto (botão certo, moeda, escolha)
  window.pxEstilhacos = function (x, y, n, cores) { if (pxCalmo()) return; cores = cores || ['#7FDDFF', '#7C5CFF', '#FFFFFF', '#FFC63A', '#38E4B2']; var c = document.createElement('div'); c.className = 'pxe'; c.setAttribute('aria-hidden', 'true'); for (var i = 0; i < (n || 16); i++) { var a = Math.random() * 6.283, d = 50 + Math.random() * 110, s = 6 + Math.random() * 11, p = document.createElement('i'); p.style.cssText = 'width:' + s + 'px;height:' + s * 1.5 + 'px;background:' + cores[i % cores.length]; c.appendChild(p); p.animate([{ transform: 'translate(-50%,-50%) rotate(0) scale(.3)', opacity: 1 }, { transform: 'translate(' + Math.cos(a) * d + 'px,' + (Math.sin(a) * d - 34) + 'px) rotate(' + (Math.random() * 300 - 150) + 'deg) scale(1)', opacity: 1, offset: .55 }, { transform: 'translate(' + Math.cos(a) * d * 1.15 + 'px,' + (Math.sin(a) * d + 60) + 'px) rotate(' + (Math.random() * 500 - 250) + 'deg) scale(.2)', opacity: 0 }], { duration: 620 + Math.random() * 380, easing: 'cubic-bezier(.15,.7,.4,1)', fill: 'forwards' }); } c.style.left = x + 'px'; c.style.top = y + 'px'; document.body.appendChild(c); setTimeout(function () { c.remove(); }, 1100); };
  window.pxEstilhacosDe = function (el, n, cores) { var r = el.getBoundingClientRect(); pxEstilhacos(r.left + r.width / 2, r.top + r.height / 2, n, cores); };
  // cartões e blocos entram quando chegam ao ecrã, um a seguir ao outro (só os que estão abaixo do primeiro ecrã)
  var entra = window.IntersectionObserver ? new IntersectionObserver(function (l) { var k = 0; l.forEach(function (x) { if (x.target._ent === 1) { x.target._ent = 2; if (x.boundingClientRect.top > innerHeight * .92) x.target.classList.add('pxesp'); else entra.unobserve(x.target); return; } if (!x.isIntersecting) return; entra.unobserve(x.target); x.target.style.setProperty('--ent', (k++ * 60) + 'ms'); x.target.classList.add('pxja'); }); }, { rootMargin: '0px 0px -6% 0px' }) : null;
  function preparar(r) {
    if (!r.querySelectorAll) return; var L = [].slice.call(r.querySelectorAll('[data-nexvivo]')); if (r.matches && r.matches('[data-nexvivo]')) L.push(r); L.forEach(function (e) { if (espreitaNex && !e._nex && !e._vai) espreitaNex.observe(e); });
    if (!entra || pxCalmo()) return; [].slice.call(r.querySelectorAll('.pxk,.pxp,[data-entra]')).forEach(function (e) { if (e._ent) return; e._ent = 1; entra.observe(e); }); } // 6.2: quem mede é o observador, sem obrigar a página a calcular as posições a meio do trabalho
  function vigia() { preparar(document.body); new MutationObserver(function (l) { l.forEach(function (m) { [].slice.call(m.addedNodes).forEach(function (n) { if (n.nodeType === 1) preparar(n); }); }); }).observe(document.body, { childList: true, subtree: true }); }
  if (document.body) vigia(); else document.addEventListener('DOMContentLoaded', vigia);

  /* ---------- 10. Vídeo ----------
     Um só leitor para toda a app: ecrã inteiro, com capa, barra, som e saída sempre à vista. o = { nome (pasta comum/videos/), titulo, dois: há versão ao alto e ao largo, leve: há versão mais pequena (nome-leve.mp4) para ligações fracas, saltar: texto do botão, fim: função } */
  var TXT = (document.documentElement.lang || '').slice(0, 2) === 'en' ? { fechar: 'Close', ligar: 'Turn sound on', tirar: 'Mute', tocar: 'Play', pausar: 'Pause', pos: 'Position in the video', video: 'Video', net: 'This video needs an internet connection.' }
    : { fechar: 'Fechar', ligar: 'Ligar o som', tirar: 'Tirar o som', tocar: 'Tocar', pausar: 'Pausar', pos: 'Posição no vídeo', video: 'Vídeo', net: 'O vídeo precisa de internet. Podes vê-lo mais tarde em Perfil, Definições.' };
  window.pxVideo = function (o) {
    if (!window.pxIco) { pxGuiao('icones.js').then(function () { pxVideo(o); }); return { fechar: function () { } }; }
    var alto = o.dois && innerHeight > innerWidth, src = BASE + 'comum/videos/' + o.nome + (alto ? '-v' : ''), rede = navigator.connection || {}, leve = o.leve && (rede.saveData || /2g|3g/.test(rede.effectiveType || '') || (rede.downlink && rede.downlink < 3)) ? '-leve' : '', antes = document.activeElement, acabou = false, d = document.createElement('div'); d.className = 'pxt' + (alto ? ' alto' : ''); d.setAttribute('role', 'dialog'); d.setAttribute('aria-modal', 'true'); d.setAttribute('aria-label', o.titulo);
    d.innerHTML = '<div class="pxt-q"><video playsinline preload="' + (rede.saveData ? 'none' : 'auto') + '" poster="' + src + '.webp" src="' + src + leve + '.mp4"></video><button type="button" class="pxt-g" aria-label="' + TXT.tocar + '" data-som="">' + pxIco('tocar', 34, true) + '</button></div><div class="pxt-b"><button type="button" data-t="p" aria-label="' + TXT.pausar + '" data-som="">' + pxIco('pausa', 22, true) + '</button><input type="range" min="0" max="1000" value="0" aria-label="' + TXT.pos + '"><button type="button" data-t="s" aria-label="' + TXT.tirar + '" data-som="">' + pxIco('som', 22) + '</button><button type="button" class="pxt-f" data-t="x" data-som="fechar">' + esc(o.saltar || TXT.fechar) + '</button>' + (o.ir ? '<a class="pxt-x" href="' + esc(o.ir) + '">' + esc(o.irTxt) + '</a>' : '') + '</div>';
    document.body.appendChild(d); var v = d.querySelector('video'), g = d.querySelector('.pxt-g'), p = d.querySelector('[data-t=p]'), s = d.querySelector('[data-t=s]'), x = d.querySelector('[data-t=x]'), r = d.querySelector('input'), mexe = false;
    var fechar = function () { if (acabou) return; acabou = true; document.removeEventListener('keydown', tecla, true); v.pause(); d.classList.add('fora'); setTimeout(function () { d.remove(); }, 260); if (antes && antes.focus && antes.isConnected) antes.focus({ preventScroll: true }); if (o.fim) o.fim(); };
    var tocar = function () { var q = v.play(); if (q) q.catch(function () { v.muted = true; pinta(); v.play().catch(function () { d.classList.add('parado'); }); }); };
    var pinta = function () { d.classList.toggle('parado', v.paused); p.innerHTML = pxIco(v.paused ? 'tocar' : 'pausa', 22, true); p.setAttribute('aria-label', v.paused ? TXT.tocar : TXT.pausar); s.innerHTML = pxIco(v.muted ? 'semsom' : 'som', 22) + (v.muted ? '<span>' + TXT.ligar + '</span>' : ''); s.setAttribute('aria-label', v.muted ? TXT.ligar : TXT.tirar); };
    var tecla = function (e) { if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); fechar(); } else if (e.key === ' ' && e.target.tagName !== 'BUTTON') { e.preventDefault(); v.paused ? tocar() : v.pause(); } else if (e.key === 'Tab') { var f = [p, r, s, x].concat([].slice.call(d.querySelectorAll('a.pxt-x'))), i = f.indexOf(document.activeElement); e.preventDefault(); f[(i + (e.shiftKey ? f.length - 1 : 1)) % f.length].focus(); } };
    document.addEventListener('keydown', tecla, true); g.onclick = p.onclick = function () { v.paused ? tocar() : v.pause(); }; v.onclick = function () { v.paused ? tocar() : v.pause(); }; s.onclick = function () { v.muted = !v.muted; pinta(); }; x.onclick = fechar;
    r.oninput = function () { mexe = true; if (v.duration) v.currentTime = r.value / 1000 * v.duration; r.style.setProperty('--p', r.value / 10 + '%'); }; r.onchange = function () { mexe = false; };
    v.ontimeupdate = function () { if (!mexe && v.duration) { r.value = v.currentTime / v.duration * 1000; r.style.setProperty('--p', r.value / 10 + '%'); } }; v.onplay = v.onpause = v.onvolumechange = pinta; v.onended = function () { d.classList.add('fim'); if (o.ir) { d.classList.add('parado'); d.querySelector('a.pxt-x').focus(); } else if (o.sozinho !== false) setTimeout(fechar, 500); }; v.onerror = function () { d.querySelector('.pxt-q').insertAdjacentHTML('beforeend', '<p>' + TXT.net + '</p>'); };
    if (!pxSomLigado()) v.muted = true; pinta(); if (!rede.saveData) tocar(); x.focus({ preventScroll: true }); return { fechar: fechar };
  };
  document.addEventListener('click', function (e) { var b = e.target.closest && e.target.closest('[data-pxvideo]'); if (!b) return; e.preventDefault(); e.stopPropagation(); if (window.pxSom) pxSom('capa'); pxVideo({ nome: b.getAttribute('data-pxvideo'), titulo: b.getAttribute('data-titulo') || TXT.video, dois: b.hasAttribute('data-dois'), leve: b.hasAttribute('data-leve'), ir: b.hasAttribute('data-ir') ? b.getAttribute('href') : '', irTxt: b.getAttribute('data-ir') }); }, true);
})();
