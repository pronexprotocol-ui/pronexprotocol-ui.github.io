/* PRONEX · comum/pronex.js
   O que é UM SÓ em toda a app, usado pelo Study (pronex_study/) e pelo Freelancer (pronex_link/). Um só ficheiro para as duas partes.
   Corre depois de comum/icones.js e antes de js/marca.js. Tem:
     1. as peças (comum/objetos/ e comum/materias/): pxPeca(nome, px), a cor de cada matéria (PXM) e que peça pertence a cada área e liga;
     2. o cabeçalho do perfil (pxCabecalho): o mesmo nas duas partes, com os números do estudo e dos trabalhos lado a lado;
     3. as pontes (pxPonte): cartões que levam de uma parte à outra, já no sítio certo;
     4. a pesquisa cruzada (pxDestinos): qualquer pesquisa encontra também os ecrãs e as disciplinas;
     5. as passagens entre partes: uma pergunta escrita no Study chega preenchida às Dúvidas (pxPerguntar / pxPerguntaLer);
     6. os painéis e o cartão único (pxPainel, pxCapa, pxCartao); 7. a figura (pxNex, pxNexVivo); 8. os sons (pxSom); 9. o movimento; 11. a voz. O leitor de vídeo (pxVideo) está em comum/leitor.js e o guia (primeiro vídeo e volta guiada) em comum/guia.js.
   Nada aqui guarda registos das pessoas: só lê o resumo do dia (pronex-resumo) e passa texto por sessionStorage. */
(function () {
  'use strict';
  var secao = document.documentElement.getAttribute('data-secao') || 'study';
  // de onde se chega à raiz: «../» no Study, no Freelancer e nas páginas em inglês; nada nas páginas do site; «/» na página 404
  var BASE = ((document.currentScript || {}).getAttribute ? document.currentScript.getAttribute('src') || '' : '../comum/pronex.js').replace(/comum\/pronex\.js.*$/, '');
  var CARIMBO = ((document.currentScript || {}).src || '').replace(/^[^?]*/, '');   // «?v=9.1.0»: o mesmo número dos ficheiros da página
  var STUDY = BASE + (/\/pronex_study\//.test(location.pathname) ? 'pronex_study/' : 'pronex/'), LINK = BASE + 'pronex_link/';
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var norm = function (s) { return String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase(); };

  /* ---------- 1. Peças ----------
     Objetos 3D de cor sólida (comum/objetos/, feitos em Blender por comum/_fabrico/solido/) e, para as matérias, um desenho em 2D
     (comum/materias/, feito por comum/_fabrico/figuras/mat2d.py). Cada objeto existe em dois tamanhos: nome.webp (até 130 px no ecrã) e nome-g.webp. */
  // cada matéria: a cor do fundo e o desenho
  window.PXM = { mat: '#5B7CFF', filosofia: '#B7A8FF', portugues: '#FF9452', ingles: '#FF7D8B', desenho: '#FF8CC6', teologia: '#35D0B2', modelacao3d: '#4FE0A0', python: '#5CB8FF', psicologia: '#C79BFF', hca: '#FFB84D' };
  var EM2D = { filosofia: 'filosofia', portugues: 'portugues', ingles: 'ingles', psicologia: 'psicologia', hca: 'hca', teologia: 'teologia', matematica: 'mat', mat: 'mat', desenho: 'desenho', modelacao3d: 'modelacao3d', python: 'python' };
  var OUTRO = { balanca: 'degraus', candeia: 'ideia', caravela: 'livro', comando: 'dado', juntos: 'comunidade', neuronio: 'psicologia', robo: 'python', templo: 'filosofia', urna: 'ficha' };
  window.pxPeca = function (nome, px, classe) {
    nome = OUTRO[nome] || nome; var c = classe ? ' ' + classe : '', m = EM2D[nome];
    if (m) return '<img class="px3d pxmat' + c + '" src="' + BASE + 'comum/materias/' + m + '.webp" width="' + px + '" height="' + px + '" alt="" style="background:' + PXM[m] + ';padding:' + Math.round(px * .09) + 'px" decoding="async">';
    return '<img class="px3d' + c + '" src="' + BASE + 'comum/objetos/' + nome + (px > 130 ? '-g' : '') + '.webp" width="' + px + '" height="' + px + '" alt=""' + (px > 130 ? '' : ' loading="lazy"') + ' decoding="async">';
  };
  // sem internet, uma peça que ainda não foi guardada fica em branco em vez de mostrar o símbolo de imagem partida
  document.addEventListener('error', function (e) { var t = e.target; if (t && t.classList && t.classList.contains('px3d')) t.style.visibility = 'hidden'; }, true);
  // disciplina do Study → peça, nome curto e a área das Dúvidas onde se pergunta sobre ela
  window.PXD = {
    mat: ['matematica', 'Matemática', 'mat'], filosofia: ['filosofia', 'Filosofia', 'outra'], portugues: ['portugues', 'Português', 'pt'], ingles: ['ingles', 'Inglês', 'ing'],
    desenho: ['desenho', 'Desenho A', 'desenho'], teologia: ['teologia', 'EMR (evangélica)', 'outra'], modelacao3d: ['modelacao3d', 'Modelação 3D', '3d'], python: ['python', 'Python', 'sites'],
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
     Um painel de cor com a pessoa ao centro. o = { avatar, nome, etiqueta, linha, fichas (html), cor, capa (imagem já validada), bio, acoes (html), nums: [[valor, legenda, peça, endereço]] } */
  window.pxCabecalho = function (o) {
    return '<section class="pxc"' + (o.cor ? ' style="--pc:' + esc(o.cor) + '"' : '') + '><div class="pxc-q">'
      + (o.capa ? '<div class="pxc-capa"><img src="' + o.capa + '" alt=""></div>' : '') + o.avatar + '<h1>' + esc(o.nome) + '</h1>'
      + (o.linha || o.etiqueta ? '<p>' + (o.linha || esc(o.etiqueta)) + '</p>' : '') + (o.bio ? '<p class="pxc-b">' + esc(o.bio) + '</p>' : '') + (o.fichas ? '<div class="pxc-f">' + o.fichas + '</div>' : '') + (o.acoes ? '<div class="pxc-a">' + o.acoes + '</div>' : '') + '</div>'
      + '<div class="pxc-n" style="--n:' + o.nums.length + '">' + o.nums.map(function (n) {
        var d = '<b>' + esc(n[0]) + '</b><small>' + esc(n[1]) + '</small>';
        var q = /^XP/.test(n[1]) ? 'xp' : /^dias? seguidos?$/.test(n[1]) ? 'seq' : '';
        return n[3] ? '<a href="' + esc(n[3]) + '">' + d + '</a>' : q ? '<button type="button" data-oque="' + q + '">' + d + '</button>' : '<div>' + d + '</div>';
      }).join('') + '</div>' + (o.extra || '') + '</section>';
  };
  /* 9.6: enquanto se espera pelo servidor, três linhas a pulsar; ao fim de 5 segundos aparece o motivo (só com estilo, sem relógios) */
  window.pxEspera = function (o) { return '<div class="pxesp" role="status"><span class="pxsr">' + (o || 'A ligar') + '</span><i></i><i></i><i></i><p><b>Está a demorar mais do que é normal.</b> A ligação pode estar lenta, ou a rede onde estás bloqueia o servidor. Experimenta com os dados móveis.</p></div>'; };
  window.pxPorqueNaoLiga = function () { return navigator.onLine === false ? 'Este aparelho está sem internet. Liga o Wi-Fi ou os dados móveis e tenta outra vez.' : 'Não consegui falar com o servidor. Ou a internet está em baixo, ou a rede onde estás (a da escola, por exemplo) bloqueia-o. Experimenta com os dados móveis.'; };
  /* 9.6: o cartão de Acessibilidade, igual em Estudar e em Trabalhos. depois() corre a seguir a cada mudança */
  window.pxLeituraCartao = function (extra) { var v = pxLeitura.v, l = function (k, t, s) { return '<label class="x8row pxle"><div><b>' + t + '</b><span>' + s + '</span></div><input type="checkbox" class="x11sw" data-le="' + k + '"' + (v[k] ? ' checked' : '') + '></label>'; };
    return '<div class="x8row pxle"><div><b>Tamanho da letra</b><span>' + v.t + ' %</span></div><div class="x11seg" role="group" aria-label="Tamanho da letra">' + [[90, 'A−', 'Mais pequena'], [100, 'A', 'Normal'], [115, 'A+', 'Maior'], [130, 'A++', 'Muito maior']].map(function (x) { return '<button type="button" data-let="' + x[0] + '" aria-label="' + x[2] + '" aria-pressed="' + (v.t === x[0]) + '" class="' + (v.t === x[0] ? 'on' : '') + '">' + x[1] + '</button>'; }).join('') + '</div></div>'
      + l('c', 'Alto contraste', 'Texto mais forte e contornos visíveis') + l('f', 'Letra mais fácil de ler', 'Mais espaço entre letras, palavras e linhas. Pode ajudar quem tem dislexia') + l('d', 'Poupar dados', 'Vídeos mais leves, que só tocam quando carregas, e imagens a pedido nos Trabalhos') + (extra || ''); };
  window.pxLeituraLigar = function (el, depois) { [].forEach.call(el.querySelectorAll('[data-let]'), function (b) { b.onclick = function () { pxLeitura.muda('t', +b.getAttribute('data-let')); depois('t'); }; }); [].forEach.call(el.querySelectorAll('[data-le]'), function (i) { i.onchange = function () { pxLeitura.muda(i.getAttribute('data-le'), i.checked ? 1 : 0); depois(i.getAttribute('data-le')); }; }); };
  function lado(aqui) { return function (id, h, t, s) { return '<a href="' + h + '"' + (id === aqui ? ' aria-current="page"' : '') + '><b>' + t + '</b><small>' + s + '</small></a>'; }; }
  // as Definições são uma página só, com dois lados: o que é de Estudar e o que é de Trabalhos e Comunidade. A Acessibilidade está nos dois e vale para a app toda
  window.pxDefinicoesDe = function (aqui) { var b = lado(aqui); return '<nav class="pxper" aria-label="Que definições">' + b('estudar', aqui === 'estudar' ? '#perfil-definicoes' : '../pronex/#perfil-definicoes', 'Estudar', 'Sons, objetivos e lembretes') + b('trabalhos', aqui === 'trabalhos' ? '#perfil-definicoes' : '../pronex_link/#perfil-definicoes', 'Trabalhos', 'Avisos, conversas e pessoas') + '</nav>'; };
  /* 9.6: «Perguntar» tem dois lados: o Nex, que responde logo, e as Dúvidas, onde respondem as pessoas. Cada um está na sua parte da app.
     9.16: uma só fila, igual nos dois. Do Nex para as pessoas muda-se de parte da app; entre pessoas e sessões de estudo, só de separador */
  window.pxQuemPerguntar = function (aqui) { var nex = aqui === 'nex', a = function (h, t, on) { return '<a href="' + h + '"' + (on ? ' aria-current="page"' : '') + '>' + t + '</a>'; }, s = function (k, t) { return '<button type="button" data-a="estudo-seg" data-s="' + k + '" aria-pressed="' + (aqui === k) + '">' + t + '</button>'; };
    return '<nav class="seg quem16" aria-label="A quem perguntar">' + a(nex ? '#nex' : '../pronex/#nex', 'Ao Nex', nex) + (nex ? a('../pronex_link/#estudo', 'Às pessoas') + a('../pronex_link/#estudo-sessoes', 'Sessões de estudo') : s('duvidas', 'Às pessoas') + s('sessoes', 'Sessões de estudo')) + '</nav>'; };
  /* 9.6: quem já estudou em cinco dias diferentes conhece os ecrãs: o painel de cima fica mais baixo no telemóvel. Estudar conta os dias; aqui só se lê */
  window.pxJaUsa = function (sim) { try { if (sim != null) localStorage.setItem('pronex-jausa', sim ? '1' : '0'); sim = localStorage.getItem('pronex-jausa') === '1'; } catch (e) { sim = !!sim; } if (document.body) document.body.classList.toggle('px-jausa', sim); };
  if (document.body) window.pxJaUsa(); else document.addEventListener('DOMContentLoaded', function () { window.pxJaUsa(); });
  /* 9.6: tocar numa palavra da app (XP, liga, dias seguidos…) abre uma frase a dizer o que é. Basta pôr data-oque="xp" num botão */
  var OQUE = { xp: 'XP são os teus pontos de estudo: 10 por cada resposta certa e 2 por cada errada. As missões do dia dão mais 20.', liga: 'As ligas são grupos de até 12 pessoas. De segunda a domingo contam os pontos da semana: os primeiros sobem de liga e os últimos descem.', seq: 'Dias seguidos em que fizeste pelo menos um exercício. Se falhares um dia, uma proteção pode segurar a contagem.', estrelas: 'Cada tópico dá até três estrelas: uma quando passas, duas com três quartos certos e três com tudo certo à primeira.', moedas: 'As moedas ganham-se com as missões e os baús. Trocam-se por proteções da sequência e cores.' }, oq = null;
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-oque]'); if (oq) { oq.remove(); oq = null; } if (!b || !OQUE[b.getAttribute('data-oque')]) return;
    var f = document.createElement('div'), r = b.getBoundingClientRect(); f.className = 'pxfala'; f.setAttribute('role', 'status'); f.textContent = OQUE[b.getAttribute('data-oque')]; document.body.appendChild(f);
    var x = Math.max(10, Math.min(innerWidth - f.offsetWidth - 10, r.left + r.width / 2 - f.offsetWidth / 2)); f.style.left = x + 'px'; f.style.top = Math.max(80, r.top - f.offsetHeight - 14) + 'px'; f.style.setProperty('--b', Math.max(22, Math.min(f.offsetWidth - 22, r.left + r.width / 2 - x)) + 'px'); oq = f; setTimeout(function () { if (oq === f) { f.remove(); oq = null; } }, 7000);
  });
  addEventListener('scroll', function () { if (oq) { oq.remove(); oq = null; } }, { passive: true });
  /* 9.0: um ecrã com muitos cartões mostra só a lista dos temas; tocar num abre-o e fecha o que estava aberto.
     P = { título do cartão: peça }; guarda = objeto onde fica o tema aberto, para continuar aberto quando o ecrã se redesenha */
  window.pxDobrar = function (el, C, P, guarda) {
    if (C.length < 3) return;
    C.forEach(function (c) {
      var t = c.querySelector(':scope>h2,:scope>h3'), n = t.textContent.trim(), d = document.createElement('div'); d.className = 'dob-c'; while (t.nextSibling) d.appendChild(t.nextSibling); c.appendChild(d); c.classList.add('dob');
      t.innerHTML = '<button type="button" class="dob-b" aria-expanded="false">' + pxPeca(P[n] || 'marcador', 52) + '<span>' + esc(n) + '</span>' + pxIco('baixo', 22) + '</button>';
      var b = t.firstChild, abre = function (v) { d.hidden = !v; b.setAttribute('aria-expanded', String(v)); }; abre(guarda.tema === n);
      b.onclick = function () { var v = d.hidden; el.querySelectorAll('.dob-b[aria-expanded="true"]').forEach(function (x) { x.setAttribute('aria-expanded', 'false'); x.closest('.dob').lastChild.hidden = true; }); guarda.tema = v ? n : ''; abre(v); var y = c.getBoundingClientRect().top; if (v && y < 90) scrollBy({ top: y - 150 }); };
    });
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
    if (msg) return pxPonte({ peca: 'comunidade', titulo: msg === 1 ? '1 conversa por ler' : msg + ' conversas por ler', texto: 'Abre as Mensagens', href: LINK + '#conversas' });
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
    Object.keys(PXD).forEach(function (id) { if (norm(PXD[id][1]).indexOf(v) >= 0) out.push({ tipo: 'Matéria', nome: PXD[id][1], texto: 'Abrir os temas', href: pxDisciplina(id), peca: PXD[id][0] }); });
    (window.pxMenu ? pxMenu.menu : []).forEach(function (t) { t.subs.forEach(function (s) { if (norm(s[0] + ' ' + t.nome).indexOf(v) >= 0) out.push({ tipo: 'Ecrã', nome: s[0], texto: t.nome, href: (s[2] === 'study' ? STUDY : s[2] === 'site' ? BASE : LINK) + s[4], peca: t.id }); }); });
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
  window.pxPerguntar = function (disc, titulo, texto) { passar('pronex-pergunta', { area: (PXD[disc] || [])[2] || '', disc: PXD[disc] ? disc : '', titulo: String(titulo || '').slice(0, 140), texto: String(texto || '').slice(0, 1200) }); location.href = LINK + '#perguntar'; };
  window.pxPerguntaLer = function () { return tirar('pronex-pergunta'); };
  window.pxProcuraLer = function () { return tirar('pronex-procura'); };
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('[data-pxq]'); if (a) { passar('pronex-procura', a.getAttribute('data-pxq')); return; }
    var p = e.target.closest && e.target.closest('[data-pxperg]'); if (p) { e.preventDefault(); pxPerguntar(p.getAttribute('data-pxperg'), p.getAttribute('data-pxt') || '', ''); }
  });
  /* ---------- 6. Painéis, capas e cartões ----------
     pxPainel: a primeira vista de cada ecrã. Uma cor, um título, uma frase curta, no máximo um botão e uma figura.
     pxCapa: a cor e o desenho de uma matéria (ou de uma parte da app). pxCartao: o cartão único, com o título em cima e a peça em baixo. */
  var PARTE = { comunidade: ['#FF8CC6', 'comunidade'], trabalhos: ['#FF9A52', 'trabalhos'], perfil: ['#FFCC33', 'perfil'], estudar: ['#A48BFF', 'estudar'] };
  // a cor de cada peça quando está num cartão: a mesma peça tem sempre a mesma cor
  var CARTAO = { ficha: '#6DBBFF', teste: '#6DBBFF', renovar: '#35D6A4', rever: '#35D6A4', alvo: '#FF8CC6', dado: '#A48BFF', cartoes: '#FFCC33', texto: '#C0B2FF', lupa: '#FF9A52', calendario: '#FF7F66', cronometro: '#FF7F66', trofeu: '#A48BFF', podio: '#A48BFF', ideia: '#35D6A4', som: '#6DBBFF', fones: '#6DBBFF', ampulheta: '#FF9A52', aula: '#6DBBFF', livro: '#C0B2FF', quadro: '#FF7F66', calculadora: '#FF9A52', mapa: '#35D6A4', pergunta: '#FFCC33', video: '#FF7F66', foto: '#FF8CC6', design: '#FF8CC6', moeda: '#FFCC33' };
  window.pxCorDe = function (id) { return PXM[id] || (PARTE[id] || [])[0] || CARTAO[id] || '#5B7CFF'; };
  window.pxFigura = function (id, px, classe) { id = EM2D[id] || id; return PXM[id] ? '<img class="px2d' + (classe ? ' ' + classe : '') + '" src="' + BASE + 'comum/materias/' + id + '.webp" width="' + px + '" height="' + px + '" alt="" decoding="async">' : pxPeca((PARTE[id] || [])[1] || id, px, classe); };
  window.pxPainel = function (o) {
    return '<header class="pxpn pxp9' + (o.classe ? ' ' + o.classe : '') + '" style="--k:' + esc(o.cor || pxCorDe(o.figura)) + '"><div class="pxp9-l">' + (o.cima || '') + '<h1' + (o.idTitulo ? ' id="' + o.idTitulo + '"' : '') + (o.nome && o.nome.length > 14 ? ' class="longo"' : '') + ' style="--pl:' + Math.max.apply(null, String(o.nome || '').split(/\s+/).map(function (p) { return p.length; })) + '">' + esc(o.nome) + '</h1>' + (o.frase ? '<p>' + o.frase + '</p>' : '') + (o.meio || '') + (o.acoes ? '<div class="pxp9-a">' + o.acoes + '</div>' : '') + '</div>'
      + (o.fig != null ? o.fig : o.figura ? '<div class="pxp9-f">' + pxFigura(o.figura, 420) + '</div>' : '') + '</header>';
  };
  window.pxCapaSrc = function (id) { return BASE + 'comum/materias/' + id + '.webp'; };
  window.pxCapa = function (id, o) { return '<span class="pxcp' + (o && o.classe ? ' ' + o.classe : '') + '" style="--k:' + pxCorDe(id) + '">' + pxFigura(id, 300) + '</span>'; };
  // a barra que diz quanto já está feito
  window.pxBarraDe = function (feitos, total, nome) { return '<span class="pxpr" role="img" aria-label="' + feitos + ' de ' + total + (nome ? ' ' + nome : ' feitos') + '"><i style="--p:' + (total ? feitos / total : 0).toFixed(3) + '"></i><b>' + feitos + ' de ' + total + (nome ? ' ' + nome : '') + '</b></span>'; };
  // o topo de uma matéria
  window.pxTopo = function (o) {
    return pxPainel({ cor: pxCorDe(o.id), figura: o.id, nome: o.nome, classe: 'baixo', cima: '<button type="button" class="pxvolta" ' + o.voltar + '>' + pxIco('voltar', 18) + esc(o.volta) + '</button>', meio: pxBarraDe(o.feitos, o.total, 'tópicos'), acoes: o.foco ? '<button type="button" class="pxb1 p" data-foco6="' + esc(o.id) + '" data-som="subir">Estudar esta</button>' : '' });
  };
  window.pxCartao = function (o) {
    var t = o.href ? 'a' : 'button', cor = o.fundo ? o.fundo : o.capa ? pxCorDe(o.capa) : o.fundo || (o.peca && (CARTAO[o.peca] || PXM[EM2D[o.peca]])) || o.cor || '#5B7CFF', m = o.capa ? pxFigura(o.capa, 220) : o.img ? '<span class="pxk-i"><img src="' + esc(o.img) + '" alt="' + esc(o.alt || '') + '" loading="lazy" decoding="async"></span>' : o.peca ? (EM2D[o.peca] ? pxFigura(EM2D[o.peca], 220) : pxPeca(o.peca, 220)) : '';
    return '<' + t + ' class="pxk' + (o.classe ? ' ' + o.classe : '') + '"' + (o.href ? ' href="' + esc(o.href) + '"' : ' type="button"') + (o.attr ? ' ' + o.attr : '') + ' style="--k:' + esc(cor) + '"><b>' + esc(o.titulo) + '</b>' + (o.texto ? '<small>' + esc(o.texto) + '</small>' : '') + (o.selo ? '<em class="pxk-s">' + o.selo + '</em>' : '') + m
      + (o.barra != null ? '<span class="pxpr" role="img" aria-label="' + o.barra + '% feito"><i style="--p:' + (o.barra / 100) + '"></i></span>' : '') + (o.fim ? '<span class="pxk-f">' + o.fim + '</span>' : '') + '</' + t + '>';
  };

  /* ---------- 7. A figura ----------
     O Kaizer em 2D: um personagem próprio, desenhado e animado em comum/kz.js. Em pequeno (até 80 px) mostra só a cara; em grande é vivo.
     pxNex(gesto, px, vivo, quadro): gesto é um dos de comum/kz.js («acenar», «certo», «ler»…); «acenar>falar» faz um e fica no outro; os nomes antigos continuam a servir. quadro é «meio» (da cintura para cima: só onde assenta
     numa borda, num painel ou por trás de um cartão), «corpo» (inteiro, o normal até 300 px), «sentado» numa borda ou «cara» (viva). Mexe-se sempre, a não ser com vivo === false.
     pxNexVivo(el).then(n => n.fazer(gesto)) faz um gesto uma vez e volta ao de sempre. */
  var POSES = { normal: 'parado', ola: 'acenar', festejar: 'certo', incentivar: 'errado', pensar: 'pensar', triste: 'errado', dormir: 'parado', aponta: 'apontar', surpresa: 'mostrar', duvida: 'pensar', forca: 'certo', adora: 'mostrar', nao: 'errado', plano: 'parado', cara: 'parado' };
  window.pxNex = function (pose, px, vivo, quadro) {
    var L = String(pose).split('>').map(function (p) { return POSES[p] || p; }), g = L.pop();
    if (!quadro && (pose === 'cara' || px <= 80)) return '<span class="pxnex cara" style="width:' + px + 'px"><img class="kz-c" src="' + BASE + 'comum/kz/' + (g === 'pensar' ? g : g === 'certo' ? 'mostrar' : 'parado') + '-cara.webp" width="' + px + '" height="' + px + '" alt="" decoding="async"></span>';
    if (!quadro && px < 300) { quadro = 'corpo'; px = Math.round(px * .76); } if (quadro === 'meio') quadro = '';
    var c = quadro === 'corpo', r = quadro === 'cara', m = c ? [820, 1312] : r ? [300, 300] : quadro === 'sentado' ? [600, 890] : [1200, 920];
    return '<span class="pxnex kz' + (quadro ? ' q-' + quadro : '') + '" data-kz="' + g + '"' + (quadro ? ' data-quadro="' + quadro + '"' : '') + (vivo === false ? '' : ' data-vivo') + (L.length ? ' data-entrada="' + L.join() + '"' : '') + ' style="width:' + px + 'px"><img src="' + BASE + 'comum/kz/' + (r ? (g === 'pensar' ? g : 'parado') + '-cara' : (L.length && pxCalmo() ? L[0] : g) + (c ? '-c' + (px > 230 ? '-g' : '') : '')) + '.webp" width="' + m[0] + '" height="' + m[1] + '" alt="" decoding="async"></span>';
  };
  var guioes = {}; window.pxGuiao = function (f) { return guioes[f] || (guioes[f] = new Promise(function (ok, mal) { var e = document.createElement('script'); e.src = BASE + 'comum/' + f + CARIMBO; e.onload = ok; e.onerror = function () { delete guioes[f]; mal(); }; document.head.appendChild(e); })); };
  window.pxNexVivo = function (el) { var v = window.pxKzVivo && el ? window.pxKzVivo(el) : null; return Promise.resolve(v ? { fazer: function (p, ms) { v.fazer(POSES[p] || p, ms || 2600); }, casa: function (p) { v.casa(POSES[p] || p); } } : null); };
  // as figuras que as apps desenham depois de a página abrir também ganham vida
  if (window.MutationObserver) { var aVer = 0; new MutationObserver(function () { if (!aVer) aVer = setTimeout(function () { aVer = 0; if (window.pxKzTodos) window.pxKzTodos(document); }, 120); }).observe(document.documentElement, { childList: true, subtree: true }); }

  /* Avatares prontos (comum/avatares/), para quem não quer pôr uma fotografia. A escolha fica guardada como imagem no campo «foto», que já existia. */
  window.pxAvatares = [['grifo', 'Grifo'], ['raposa', 'Raposa'], ['gato', 'Gato'], ['coruja', 'Coruja'], ['dragao', 'Dragão'], ['robo', 'Robô'], ['astronauta', 'Astronauta'], ['rita', 'Rita'], ['tomas', 'Tomás']];
  // fotografias de domínio público (origem em pronex_study/legal/licencas.html), para quem quer uma imagem a sério sem pôr a sua
  window.pxFotos = [['foto-gato', 'Gato'], ['foto-guaxinim', 'Guaxinim'], ['foto-cafe', 'Café'], ['foto-foguetao', 'Foguetão'], ['foto-espaco', 'Espaço'], ['foto-flor', 'Flor'], ['foto-barco', 'Barco'], ['foto-montanha', 'Montanha']];
  window.pxAvataresHTML = function () { var g = function (L, t) { return '<p class="pxav-t">' + t + '</p><div class="pxav" role="group" aria-label="' + t + '">' + L.map(function (a) { return '<button type="button" data-pxav="' + a[0] + '" aria-label="' + a[1] + '"><img src="' + BASE + 'comum/avatares/' + a[0] + '.webp" width="72" height="72" alt="" loading="lazy"></button>'; }).join('') + '</div>'; }; return g(pxFotos, 'Fotografias') + g(pxAvatares, 'Desenhos'); };
  window.pxAvatarImagem = function (n) { return fetch(BASE + 'comum/avatares/' + n + '.webp').then(function (r) { if (!r.ok) throw 0; return r.blob(); }).then(function (b) { return new Promise(function (ok, mal) { var f = new FileReader(); f.onload = function () { ok(String(f.result).replace(/^data:[^;]*;/, 'data:image/webp;')); }; f.onerror = mal; f.readAsDataURL(b); }); }); };

  /* ---------- 8. Sons ----------
     Vêm de bancos de sons CC0 (comum/sons/ORIGEM.md), nunca são feitos por código. Descarregam-se quando tocam pela primeira vez.
     Ligam-se e desligam-se nas Definições (pronex-som). */
  var AC = null, saida = null, ultSom = 0, SONS = { toque: .5, menu: .6, abrir: .6, fechar: .6, escolher: .5, certo: .8, errado: .7, moeda: .7, vitoria: .8, subir: .6, capa: .6, nex: .6, aviso: .7 }, guardados = {};
  window.pxSomLigado = function () { try { return localStorage.getItem('pronex-som') !== '0'; } catch (e) { return true; } };
  window.pxSomMudar = function (v) { try { localStorage.setItem('pronex-som', v ? '1' : '0'); } catch (e) { /* só até fechar */ } if (v) pxSom('abrir'); };
  function mesa() { if (AC) return true; var A = window.AudioContext || window.webkitAudioContext; if (!A) return false; AC = new A(); saida = AC.createGain(); saida.gain.value = .9; saida.connect(AC.destination); return true; }
  function som(n) { return guardados[n] || (guardados[n] = fetch(BASE + 'comum/sons/' + n + '.mp3').then(function (r) { if (!r.ok) throw 0; return r.arrayBuffer(); }).then(function (b) { return new Promise(function (ok, mal) { AC.decodeAudioData(b, ok, mal); }); }).catch(function () { delete guardados[n]; return null; })); }
  window.pxSom = function (n) { try { if (!SONS[n] || !pxSomLigado() || document.hidden) return; var a = performance.now(); if (n === 'toque' && a - ultSom < 60) return; ultSom = a; if (!mesa()) return; if (AC.state === 'suspended') AC.resume(); som(n).then(function (b) { if (!b || performance.now() - a > 400) return; var s = AC.createBufferSource(), g = AC.createGain(); s.buffer = b; g.gain.value = SONS[n]; s.connect(g); g.connect(saida); s.start(); }); } catch (e) { /* sem som */ } };
  document.addEventListener('click', function (e) { // cada botão tem um som conforme o que faz; data-som="" cala
    var b = e.target.closest && e.target.closest('button,a[href],[role=button],summary,label.toggle,label.chk,select'); if (!b || b.disabled || e.detail === 0 && !e.isTrusted) return; if (performance.now() - ultSom < 40) return;
    var s = b.getAttribute('data-som'); if (s === '') return; pxSom(s || (b.closest('.tabbar,.pxh,.pxgav') ? 'menu' : b.matches('[aria-label^="Fechar"],.xbtn,.x') ? 'fechar' : b.matches('[role=tab],[aria-pressed],[aria-checked]') ? 'escolher' : 'toque')); });

  /* ---------- 9. Movimento ----------
     Uma regra: o movimento mostra de onde vem e o que mudou. As peças entram uma vez, os números sobem, os botões cedem ao toque. Nada mexe com «Reduzir movimento». */
  window.pxCalmo = function () { return !!(window.RM || (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches)); };
  window.pxConta = function (el, ate, ms) { if (pxCalmo() || !ate) { el.textContent = pxNum(ate); return; } var t0 = 0, f = function (n) { if (!t0) t0 = n; var k = Math.min(1, (n - t0) / (ms || 900)); el.textContent = pxNum(Math.round(ate * (1 - Math.pow(1 - k, 3)))); if (k < 1 && el.isConnected) requestAnimationFrame(f); }; requestAnimationFrame(f); };
  // confetes a partir de um ponto (botão certo, moeda, escolha)
  window.pxEstilhacos = function (x, y, n, cores) { if (pxCalmo()) return; cores = cores || ['#5B7CFF', '#FFCC33', '#FFFFFF', '#FF7F66', '#35D6A4']; var c = document.createElement('div'); c.className = 'pxe'; c.setAttribute('aria-hidden', 'true'); for (var i = 0; i < (n || 16); i++) { var a = Math.random() * 6.283, d = 50 + Math.random() * 110, s = 6 + Math.random() * 11, p = document.createElement('i'); p.style.cssText = 'width:' + s + 'px;height:' + (i % 3 ? s : s * 1.7) + 'px;border-radius:' + (i % 3 ? '50%' : '3px') + ';background:' + cores[i % cores.length]; c.appendChild(p); p.animate([{ transform: 'translate(-50%,-50%) rotate(0) scale(.3)', opacity: 1 }, { transform: 'translate(' + Math.cos(a) * d + 'px,' + (Math.sin(a) * d - 34) + 'px) rotate(' + (Math.random() * 300 - 150) + 'deg) scale(1)', opacity: 1, offset: .55 }, { transform: 'translate(' + Math.cos(a) * d * 1.15 + 'px,' + (Math.sin(a) * d + 60) + 'px) rotate(' + (Math.random() * 500 - 250) + 'deg) scale(.2)', opacity: 0 }], { duration: 620 + Math.random() * 380, easing: 'cubic-bezier(.15,.7,.4,1)', fill: 'forwards' }); } c.style.left = x + 'px'; c.style.top = y + 'px'; document.body.appendChild(c); setTimeout(function () { c.remove(); }, 1100); };
  window.pxEstilhacosDe = function (el, n, cores) { var r = el.getBoundingClientRect(); pxEstilhacos(r.left + r.width / 2, r.top + r.height / 2, n, cores); };
  /* Os cartões entram com o próprio deslizar da página: é tudo estilo (comum/estilo.css, parte 12), sem código a correr. Só onde o navegador não o sabe fazer é que entram uma vez, por aqui. */
  var SABE = window.CSS && CSS.supports && CSS.supports('animation-timeline: view()');
  var entra = !SABE && window.IntersectionObserver ? new IntersectionObserver(function (l) { l.forEach(function (x) { var e = x.target; if (e._ent === 1) { e._ent = 2; if (x.boundingClientRect.top > innerHeight) e.classList.add('r-antes'); else entra.unobserve(e); return; } if (!x.isIntersecting) return; entra.unobserve(e); e.classList.add('r-vem'); e.classList.remove('r-antes'); setTimeout(function () { e.classList.remove('r-vem'); }, 800); }); }) : null;
  function preparar(r) { if (!r.querySelectorAll || pxCalmo()) return; [].slice.call(r.querySelectorAll('.pxk,.pxp')).forEach(function (e) { if (e._ent) return; e._ent = 1; entra.observe(e); }); }
  function vigia() { if (!entra) return; preparar(document.body); new MutationObserver(function (l) { l.forEach(function (m) { [].slice.call(m.addedNodes).forEach(function (n) { if (n.nodeType === 1) preparar(n); }); }); }).observe(document.body, { childList: true, subtree: true }); }
  if (document.body) vigia(); else document.addEventListener('DOMContentLoaded', vigia);

  /* ---------- 9b. O que chega da rede não estraga um toque ----------
     Um ecrã volta a desenhar-se quando chega uma mensagem, um voto ou um ponto de outra pessoa. Se isso calhar com o dedo em cima de um botão, o botão é trocado por outro igual a meio do toque
     e o toque perde-se: parece um botão avariado. A meio de um deslizar, o mesmo desenho faz a página dar um salto. Por isso o desenho espera que o dedo levante e que a página pare.
     O que a própria pessoa pede (um clique, uma tecla) desenha-se logo. Uso: if (pxSossego('nome', desenhar)) return; */
  var dedo = 0, rolou = 0, porDesenhar = {}, olhar = 0, ja = function () { return performance.now(); }, solta = function () { dedo = rolou = 0; }, passivo = { capture: true, passive: true };
  var ocupado = function () { var t = ja(); return dedo && t - dedo < 4000 || t - rolou < 140; };
  addEventListener('pointerdown', function () { dedo = ja(); }, passivo); addEventListener('pointerup', function () { setTimeout(function () { dedo = 0; }, 80); }, passivo); addEventListener('pointercancel', function () { dedo = 0; rolou = ja(); }, passivo);
  ['click', 'keydown', 'input', 'change', 'submit', 'hashchange', 'popstate'].forEach(function (n) { addEventListener(n, solta, passivo); }); addEventListener('scroll', function () { rolou = ja(); }, passivo);
  var espreita = function () { olhar = 0; if (ocupado()) { olhar = setTimeout(espreita, 60); return; } var L = porDesenhar; porDesenhar = {}; Object.keys(L).forEach(function (k) { try { L[k](); } catch (e) { console.error(e); } }); };
  /* 9.16: uma fila de separadores que não cabe no ecrã mostra sempre o que está escolhido */
  var filas = new WeakSet(), porVer = 0;
  function pxFilas() { porVer = 0; document.querySelectorAll('.pxs9,.seg,.x16modes,.x20sub').forEach(function (f) { if (filas.has(f) || !f.clientWidth) return; filas.add(f); if (f.scrollWidth <= f.clientWidth + 2) return; var s = f.querySelector('[aria-selected="true"],[aria-pressed="true"]'); if (s) f.scrollLeft = s.offsetLeft - f.offsetLeft - (f.clientWidth - s.offsetWidth) / 2; }); }
  new MutationObserver(function () { if (!porVer) porVer = requestAnimationFrame(pxFilas); }).observe(document.documentElement, { childList: true, subtree: true });
  window.pxSossego = function (nome, f) { if (!ocupado()) return false; porDesenhar[nome] = f; if (!olhar) olhar = setTimeout(espreita, 60); return true; };

  /* ---------- 10. Enviar sem ter escrito nada ----------
     Um botão que não responde parece avariado: o campo fica à espera do texto e abana uma vez. */
  document.addEventListener('submit', function (e) {
    var f = e.target, c = f.matches && f.matches('.composer,.xdnform,.linhaf,.escrever') && f.querySelector('input:not([type=hidden]):not([type=file]):not([type=date]):not([type=checkbox]),textarea');
    if (!c || c.disabled || c.value.trim()) return;
    e.preventDefault(); e.stopImmediatePropagation(); c.focus(); c.classList.remove('pxfalta'); void c.offsetWidth; c.classList.add('pxfalta'); setTimeout(function () { c.classList.remove('pxfalta'); }, 700);
  }, true);

  /* ---------- 11. Voz ----------
     Ler em voz alta com a melhor voz que o aparelho tiver: primeiro a que a pessoa escolheu, depois as vozes naturais de Portugal.
     Fala frase a frase, com uma pausa curta entre elas, como quem explica. */
  var HV = window.speechSynthesis, NATURAL = /natural|neural|premium|enhanced|melhorad|superior|siri/i, FRACA = /compact|eloquence|espeak|robosoft/i;
  if (HV) try { HV.getVoices(); if (HV.addEventListener) HV.addEventListener('voiceschanged', function () { }); } catch (e) { /* sem voz */ }
  window.pxVozNatural = function (v) { return NATURAL.test(v.name + ' ' + v.voiceURI); };
  window.pxVozes = function (l) {
    var pais = new RegExp('^' + l.replace('-', '[-_]'), 'i'), lingua = new RegExp('^' + l.slice(0, 2), 'i'), nota = function (v) { return (pais.test(v.lang) ? 100 : 0) + (pxVozNatural(v) ? 40 : 0) - (FRACA.test(v.name + v.voiceURI) ? 30 : 0) + (v.default ? 1 : 0); };
    try { return HV.getVoices().filter(function (v) { return lingua.test(v.lang); }).sort(function (a, b) { return nota(b) - nota(a); }); } catch (e) { return []; }
  };
  window.pxVoz = function (l) { var V = pxVozes(l), q = null; try { q = localStorage.getItem('x90-voz'); } catch (e) { /* sem acesso */ } return (/^pt/i.test(l) && V.filter(function (v) { return v.voiceURI === q; })[0]) || V[0] || null; };
  window.pxCalar = function () { fala++; try { HV.cancel(); } catch (e) { /* sem voz */ } };
  var fala = 0;
  window.pxFalar = function (texto, l, fim, falhou) {
    pxCalar(); var eu = fala, voz = pxVoz(l), F = (String(texto || '').replace(/\s+/g, ' ').match(/[^.!?;:]+[.!?;:]*(?=\s|$)|\S+/g) || []).reduce(function (a, f) { f = f.trim(); if (f) { if (a.length && a[a.length - 1].length < 28) a[a.length - 1] += ' ' + f; else a.push(f); } return a; }, []), i = 0;
    var segue = function () {
      if (eu !== fala) return; if (i >= F.length) { if (fim) fim(); return; }
      var u = new SpeechSynthesisUtterance(F[i++]); u.lang = voz ? voz.lang : l; if (voz) u.voice = voz; u.rate = voz && pxVozNatural(voz) ? 1 : .95;
      u.onend = function () { setTimeout(segue, /[.!?]$/.test(u.text) ? 220 : 90); }; u.onerror = function () { if (eu === fala) { fala++; if (falhou) falhou(); } }; HV.speak(u);
    };
    try { segue(); } catch (e) { if (falhou) falhou(); }
  };

  /* 9.16: quem usa o teclado salta o menu com um toque em Tab, como no site. Leva ao título do ecrã que está aberto */
  var salta = function () {
    if (!document.getElementById('pxh') || document.querySelector('.px-salta')) return;
    var b = document.createElement('button'); b.type = 'button'; b.className = 'px-salta'; b.textContent = 'Saltar para o conteúdo';
    b.onclick = function () {
      var v = function (e) { return e.getClientRects().length > 0 && getComputedStyle(e).visibility !== 'hidden'; }, a = null;
      [].some.call(document.querySelectorAll('main'), function (m) { return (a = [].filter.call(m.querySelectorAll('h1,h2'), v)[0] || [].filter.call(m.querySelectorAll('button,a[href],input,select,textarea'), v)[0]); }); if (!a) return;
      if (!/^(BUTTON|A|INPUT|SELECT|TEXTAREA)$/.test(a.tagName) && !a.hasAttribute('tabindex')) a.setAttribute('tabindex', '-1'); a.focus();
    };
    document.body.insertBefore(b, document.body.firstChild);
  };
  if (document.body) salta(); else document.addEventListener('DOMContentLoaded', salta);

  /* 9.14: o mesmo filtro em Estudar e em Trabalhos (antes havia duas listas curtas). Só trava insultos e ordens para alguém se magoar; não trava uma palavra
     que também tenha um uso normal («movimento retardado», «o burro do moleiro», «reputação»). Apanha letras repetidas, algarismos no lugar de letras,
     letras separadas por pontos ou espaços e um asterisco a tapar uma letra. As frases do ensaio estão em .github/pronex/app/filtro.mjs. */
  var PALAVROES = 'caralhos? foda foda?ss?e fodas? fode[rsm]? fodam fodid[oa]s? putas? putinhas? putedo fdp cabrao cabroes cabronas? paneleir[oa]s? panascas? panilas maricas conas? punhetas? punheteir[oa]s? mongoloides? monhes? escarumbas? otari[oa]s? badalhoc[oa]s? pandeleir[oa]s? viados? fuck(?:er|ing)?s? motherfucker bitch(?:es)? cunts? assholes? nigg(?:er|a)s? fag(?:got)?s? sluts? whores? kys'.split(' '),
    FRASES = 'filh[oa]s? d[ae]s? (?:puta|mae puta) vai te foder vao se foder atrasad[oa]s? menta(?:l|is) de merda chupa m[oa]s? mata te vai te matar devias (?:morrer|matar te) kill yourself'.replace(/ (?=vai te foder|vao se|atrasad|de merda|chupa|mata te|vai te matar|devias|kill)/g, '|').split('|').concat(['(?:tu )?es (?:mesmo |muito |tao |um |uma |so )*(?:burr|estupid|gord|nojent|parv)[oa]', '(?:tu )?es (?:mesmo |muito |tao |um |uma |so )*(?:idiota|imbecil|retardad[oa]|anormal|inutil|corn[oa]|aberracao|porc[oa]|lixo)', '(?:seus?|suas?) (?:idiotas?|imbecis?|imbecil|estupid[oa]s?|nojent[oa]s?|cornud[oa]s?|retardad[oa]s?)']),
    // cada letra pode vir repetida
    estica = function (r) { return r.replace(/(\[[a-z]+\]|[a-z])(\?)?/g, function (x, a, q) { return a + (q ? '*' : '+'); }); },
    MAU = new RegExp(' (?:' + PALAVROES.concat(FRASES).map(estica).join('|') + ') '), TAPADAS = 'caralho foda fodasse foder puta putas cabrao paneleiro cona merda fuck bitch'.split(' '),
    LEET = { '@': 'a', '4': 'a', '3': 'e', '1': 'i', '!': 'i', '0': 'o', '$': 's', '5': 's', '7': 't' };
  window.pxInsulto = function (t) {
    var s = String(t || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''), limpo = function (x) { return ' ' + x.replace(/[^a-z0-9]+/g, ' ').trim() + ' '; };
    if (MAU.test(limpo(s))) return true;
    // algarismos e sinais no lugar de letras, só dentro de uma palavra com letras
    var l = s.replace(/[a-z0-9@$!]*[a-z][a-z0-9@$!]*/g, function (p) { return p.replace(/!+$/, '').replace(/[@431!0$57]/g, function (c) { return LEET[c]; }); });
    if (MAU.test(limpo(l)) || MAU.test(limpo(l.replace(/([a-z])[._\-'](?=[a-z])/g, '$1')))) return true;
    // p.u.t.a, p u t a
    var soltas = l.match(/(?:^|[^a-z])(?:[a-z][ ._\-]+){3,}[a-z](?![a-z])/g) || [];
    if (soltas.some(function (x) { var j = x.replace(/[^a-z]/g, ''); return j !== 'cona' && MAU.test(' ' + j + ' '); })) return true;
    // p*ta, c*ralho
    return (l.match(/[a-z]+\*{1,2}[a-z*]*[a-z]/g) || []).some(function (x) { var r = new RegExp('^' + x.replace(/\*/g, '[a-z]') + '$'); return x.replace(/\*/g, '').length >= 3 && TAPADAS.some(function (p) { return r.test(p); }); });
  };
})();
