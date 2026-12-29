/* PRONEX · procurar.js (9.0) — a pesquisa, igual no site, em Estudar e em Trabalhos.
   pxProcurar({ base, lingua, study, texto, extra })
     base    caminho até à raiz do site          study   pasta do Estudar («pronex/»)
     texto   o que já vem escrito                extra   função (texto sem acentos, texto) → lista de resultados da parte aberta
   Procura em: ecrãs da app, páginas do site, matérias, aulas (nome, pergunta e palavras-chave), definições e o que a parte aberta juntar.
   Resultado: { g: grupo, t: título, s: linha de baixo, p: peça ou matéria, h: endereço ou f: função }. */
(function (g) {
  'use strict';
  var norm = function (t) { return String(t || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''); }, esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var MAT = { mat: 'Matemática', filosofia: 'Filosofia', portugues: 'Português', ingles: 'Inglês', desenho: 'Desenho A', teologia: 'EMR (evangélica)', modelacao3d: 'Modelação 3D', python: 'Python', psicologia: 'Psicologia', hca: 'História da Cultura e das Artes' };
  // coisas que as pessoas procuram pelo nome e que estão dentro de um ecrã
  var DENTRO = [['Fotografia e avatar', 'foto imagem perfil', '#perfil', 'foto'], ['Definições', 'configuracoes som tema letra acessibilidade privacidade dados avisos', '#perfil', 'perfil'], ['Conta', 'email palavra-passe sair apagar', '#perfil', 'cadeado'], ['Missões', 'desafios do dia recompensa', '#praticar', 'alvo'], ['Teste e modo exame', 'simulacao prova cronometro', '#praticar', 'teste'], ['Prova simulada de História da Cultura e das Artes', 'exame 724 hca arte simulacao', '#prova/hca', 'teste'], ['Cartões de memória', 'flashcards', '#praticar', 'cartoes'], ['Calculadora', 'contas', '#praticar', 'calculadora'], ['Rever os erros', 'errei falhei', '#praticar', 'rever'], ['Ligas e duelos', 'bronze prata ouro safira diamante', '#ranking', 'podio'], ['Instalar a app', 'telemovel android iphone descarregar', 'study.html#instalar', 'telefone']];
  var dados = null;
  function carregar(o) {
    if (dados) return dados; var pede = function (u) { return fetch(o.base + u).then(function (r) { return r.ok ? r.json() : null; }).catch(function () { return null; }); };
    return dados = Promise.all([pede('comum/procura-site.json'), pede((o.study || 'pronex/') + 'disc/aulas_indice.json')]).then(function (r) { if (!r[0] && !r[1]) dados = null; return { site: r[0] || { pt: [], en: [] }, aulas: r[1] || {} }; });
  }
  function resultados(o, q, D) {
    var v = norm(q).trim(), P = v.split(/\s+/), en = o.lingua === 'en', app = o.base + (o.study || 'pronex/'), R = [], tem = function (t) { t = ' ' + t.replace(/[^a-z0-9]+/g, ' '); return P.every(function (w) { return t.indexOf(' ' + w) >= 0; }); };   // cada palavra escrita tem de começar uma palavra do texto
    var junta = function (g, t, s, p, h, chaves) { var a = norm(t), c = a + ' ' + norm(s) + ' ' + norm(chaves); if (!tem(c)) return; R.push({ g: g, t: t, s: s, p: p, h: h, n: a.indexOf(v) === 0 ? 0 : tem(a) ? 1 : 4 }); };
    var gE = en ? 'Screens' : 'Ecrãs', gM = en ? 'Subjects' : 'Matérias', gA = en ? 'Lessons' : 'Aulas', gS = en ? 'Website' : 'Site';
    pxBarra.MENU.forEach(function (t) { t.subs.concat(t.dentro || []).forEach(function (s) { if (s[2] !== 'site') junta(gE, en ? s[1] : s[0], en ? t.en : t.nome, t.id, s[2] === 'study' ? app + s[4] : o.base + 'pronex_link/' + s[4], ''); }); });
    DENTRO.forEach(function (x) { junta(gE, x[0], '', x[3], x[2][0] === '#' ? app + x[2] : o.base + x[2], x[1]); });
    Object.keys(MAT).forEach(function (d) { junta(gM, MAT[d], '', d, app + '#disciplina/' + d, d === 'teologia' ? 'religiao moral' : d === 'hca' ? 'hca arte' : ''); });
    Object.keys(D.aulas).forEach(function (d) { D.aulas[d].forEach(function (a) { junta(gA, a[1], MAT[d] || '', d, app + '#aula/' + d + '/' + a[0], (a[2] || '') + ' ' + (a[3] || '')); }); });
    ((en ? D.site.en : D.site.pt) || []).forEach(function (p) { junta(gS, p[0], p[1], 'marca_site', o.base + p[2], ''); });
    return R;
  }
  function figura(p) { var m = MAT[p] ? 'comum/materias/' + p + '.webp' : 'comum/objetos/' + ({ inicio: 'inicio', estudar: 'estudar', trabalhos: 'trabalhos', comunidade: 'comunidade', perfil: 'perfil' }[p] || p) + '.webp'; return m; }
  g.pxProcurar = function (o) {
    var en = o.lingua === 'en', d = document.getElementById('pxprd'), vez = 0;
    if (!d) {
      d = document.createElement('dialog'); d.id = 'pxprd'; d.className = 'pxprd'; d.setAttribute('aria-label', en ? 'Search' : 'Procurar');
      d.innerHTML = '<form method="dialog" class="pxprd-t"><label>' + pxIco('procurar', 24) + '<input type="search" id="pxprq" maxlength="60" autocomplete="off" enterkeyhint="search" placeholder="' + (en ? 'Search all of PRONEX' : 'Procurar em toda a PRONEX') + '" aria-label="' + (en ? 'Search' : 'Procurar') + '"></label><button type="submit" value="x" formnovalidate aria-label="' + (en ? 'Close' : 'Fechar') + '">' + pxIco('fechar', 22) + '</button></form><div class="pxprd-r" id="pxprr" role="status" aria-live="polite"></div>';
      document.body.appendChild(d); d.addEventListener('click', function (e) { if (e.target === d) d.close(); });
    }
    var q = d.querySelector('#pxprq'), r = d.querySelector('#pxprr'), F = [];
    d.querySelector('form').onsubmit = function (e) { if (e.submitter && e.submitter.value === 'x') return; e.preventDefault(); var a = r.querySelector('a,button'); if (a) a.click(); };
    var inicio = function () { r.innerHTML = '<div class="pxprd-s">' + (en ? ['Prices', 'Portfolio', 'Subjects', 'Contact'] : ['Preços', 'Exames', 'Avatar', 'Pedidos', 'Psicologia']).map(function (x) { return '<button type="button" data-q="' + x + '">' + x + '</button>'; }).join('') + '</div>'; };
    var pintar = async function () {
      var t = q.value.trim(), eu = ++vez; if (norm(t).length < 2) { inicio(); return; }
      var D = await carregar(o), E = []; if (o.extra) try { E = await o.extra(norm(t).trim(), t) || []; } catch (e) { E = []; } if (eu !== vez) return;
      var R = resultados(o, t, D).concat(E), G = {}, ordem = []; F = [];
      R.sort(function (a, b) { return (a.n == null ? 1 : a.n) - (b.n == null ? 1 : b.n); }).forEach(function (x) { if (!G[x.g]) { G[x.g] = []; ordem.push(x.g); } if (G[x.g].length < 6) G[x.g].push(x); });
      r.innerHTML = ordem.length ? ordem.map(function (k) { return '<h2>' + esc(k) + '</h2>' + G[k].map(function (x) { var c = '<img src="' + o.base + figura(x.p) + '" width="48" height="48" alt="" loading="lazy"><span><b>' + esc(x.t) + '</b>' + (x.s ? '<small>' + esc(x.s) + '</small>' : '') + '</span>'; if (x.f) { F.push(x.f); return '<button type="button" data-f="' + (F.length - 1) + '">' + c + '</button>'; } return '<a href="' + esc(x.h) + '">' + c + '</a>'; }).join(''); }).join('')
        : '<p class="pxprd-v">' + (en ? 'Nothing found. Try a shorter word.' : 'Não encontrei nada. Experimenta uma palavra mais curta.') + '</p>';
    };
    q.oninput = pintar; d.onkeydown = function (e) { if (e.key === 'Escape') { e.preventDefault(); d.close(); } };   // o navegador só limpava o campo
    r.onclick = function (e) { var s = e.target.closest('[data-q]'); if (s) { q.value = s.dataset.q; pintar(); q.focus(); return; } var b = e.target.closest('[data-f]'); if (b) { d.close(); F[+b.dataset.f](); return; } if (e.target.closest('a')) d.close(); };
    q.value = o.texto || ''; if (!d.open) d.showModal(); q.focus(); pintar(); carregar(o);
  };
})(window);
