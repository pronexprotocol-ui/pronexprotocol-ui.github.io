/* PRONEX · comum/pronex.js
   O que é UM SÓ em toda a app, usado pelo Study (pronex_study/) e pelo Freelancer (pronex_link/). Um só ficheiro para as duas partes.
   Corre depois de comum/icones.js e antes de js/marca.js. Tem:
     1. as peças 3D da marca (comum/pecas/): pxPeca(nome, px) e que peça pertence a cada disciplina, área e liga;
     2. o cabeçalho do perfil (pxCabecalho): o mesmo nas duas partes, com os números do estudo e dos trabalhos lado a lado;
     3. as pontes (pxPonte): cartões que levam de uma parte à outra, já no sítio certo;
     4. a pesquisa cruzada (pxDestinos): qualquer pesquisa encontra também os ecrãs e as disciplinas;
     5. as passagens entre partes: uma pergunta escrita no Study chega preenchida às Dúvidas (pxPerguntar / pxPerguntaLer).
   Nada aqui guarda registos das pessoas: só lê o resumo do dia (pronex-resumo) e passa texto por sessionStorage. */
(function () {
  'use strict';
  var secao = document.documentElement.getAttribute('data-secao') || 'study';
  // de onde se chega à raiz: «../» no Study, no Freelancer e nas páginas em inglês; nada nas páginas do site; «/» na página 404
  var BASE = ((document.currentScript || {}).getAttribute ? document.currentScript.getAttribute('src') || '' : '../comum/pronex.js').replace(/comum\/pronex\.js.*$/, '');
  var STUDY = BASE + 'pronex_study/', LINK = BASE + 'pronex_link/';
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
    return pxPonte({ peca: 'estudar', titulo: falta === 1 ? 'Falta 1 exercício hoje' : 'Faltam ' + falta + ' exercícios hoje', texto: r.seq ? 'Não percas a sequência de ' + r.seq + (r.seq === 1 ? ' dia' : ' dias') : 'Continua onde ficaste', href: STUDY });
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
})();
