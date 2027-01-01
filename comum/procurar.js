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
  var DENTRO = [['Fotografia e avatar', 'foto imagem perfil mudar trocar', '#perfil', 'foto'], ['Definições', 'configuracoes opcoes som privacidade dados', '#perfil-definicoes', 'perfil'],
    ['Tamanho da letra e contraste', 'letra maior grande pequena aumentar texto ver ler leitura acessibilidade dislexia', '#perfil-definicoes', 'texto'], ['Tema claro ou escuro', 'escuro claro noite preto branco modo cor fundo', '#perfil-definicoes', 'ideia'], ['Avisos e lembretes', 'notificacoes notificacao alertas avisar lembrar sino desligar', '#perfil-definicoes', 'som'], ['Conta', 'email palavra-passe sair apagar', '#perfil', 'cadeado'], ['Missões', 'desafios do dia recompensa', '#praticar', 'bandeira'], ['Teste e modo exame', 'simulacao prova cronometro', '#praticar', 'teste'], ['Prova simulada de História da Cultura e das Artes', 'exame 724 hca arte simulacao', '#prova/hca', 'teste'], ['Cartões de memória', 'flashcards', '#praticar', 'cartoes'], ['Calculadora', 'contas', '#praticar', 'calculadora'], ['Rever os erros', 'errei falhei', '#praticar', 'rever'], ['Ligas e duelos', 'bronze prata ouro safira diamante', '#ranking', 'podio'], ['Instalar a app', 'telemovel android iphone descarregar', 'study.html#instalar', 'telefone']];
  var dados = null, palavras = null;
  // 9.16: a matéria que a pessoa está a estudar aparece primeiro
  var foco = function () { try { return String(localStorage.getItem('x30-foco') || '').replace(/"/g, ''); } catch (e) { return ''; } };
  // uma letra a mais, a menos, trocada com a do lado ou errada (duas, em palavras de nove letras ou mais)
  function perto(a, b) { var max = a.length >= 9 ? 2 : 1; if (Math.abs(a.length - b.length) > max) return 9; var A = [], i, j; for (i = 0; i <= a.length; i++) { A[i] = [i]; for (j = 1; j <= b.length; j++) { A[i][j] = !i ? j : Math.min(A[i - 1][j] + 1, A[i][j - 1] + 1, A[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) A[i][j] = Math.min(A[i][j], A[i - 2][j - 2] + 1); } } var d = A[a.length][b.length]; return d <= max ? d : 9; }
  // a palavra conhecida mais parecida com a que se escreveu
  function corrige(q, D) {
    var V = {}, poe = function (t) { norm(t).split(/[^a-z0-9]+/).forEach(function (w) { if (w.length > 3) V[w] = 1; }); }; Object.keys(MAT).forEach(function (k) { poe(MAT[k]); }); DENTRO.forEach(function (x) { poe(x[0] + ' ' + x[1]); }); Object.keys(D.aulas).forEach(function (d) { D.aulas[d].forEach(function (a) { poe(a[1] + ' ' + (a[3] || '')); }); }); var L = Object.keys(V), mudou = false;
    var s = norm(q).trim().split(/\s+/).map(function (w) { if (w.length < 5 || V[w] || L.some(function (x) { return x.indexOf(w) === 0; })) return w; var m = null, n = 9; L.forEach(function (x) { var k = perto(w, x); if (k < n) { n = k; m = x; } }); if (m) mudou = true; return m || w; }).join(' '); return mudou ? s : '';
  }
  // as aulas que falam da palavra no texto, quando o título não chega
  function noTexto(o, q, tem) { var v = norm(q).trim().split(/\s+/).filter(function (w) { return w.length > 3; }); if (!v.length) return Promise.resolve([]);
    return (palavras = palavras || fetch(o.base + (o.study || 'pronex/') + 'disc/aulas_palavras.json').then(function (r) { return r.ok ? r.json() : {}; }).catch(function () { palavras = null; return {}; })).then(function (W) { var R = [], eu = foco(), I = dados ? dados : Promise.resolve({ aulas: {} }); return I.then(function (D) {
      Object.keys(W).forEach(function (d) { var N = {}; (D.aulas[d] || []).forEach(function (a) { N[a[0]] = a[1]; }); Object.keys(W[d]).forEach(function (k) { var x = W[d][k], nome = d === 'mat' ? x[0] : N[k], t = ' ' + (d === 'mat' ? x[1] : x); if (!nome || tem[d + k] || !v.every(function (w) { return t.indexOf(' ' + w) >= 0; })) return; R.push({ g: 'Aulas', t: nome, s: MAT[d] + ', fala disto na aula', p: d, h: o.base + (o.study || 'pronex/') + '#aula/' + d + '/' + k, n: (d === eu ? 5 : 6) + (v.every(function (w) { return (t + ' ').indexOf(' ' + w + ' ') >= 0; }) ? 0 : .5) }); }); }); return R; }); }); }
  function carregar(o) {
    if (dados) return dados; var pede = function (u) { return fetch(o.base + u).then(function (r) { return r.ok ? r.json() : null; }).catch(function () { return null; }); };
    return dados = Promise.all([pede('comum/procura-site.json'), pede((o.study || 'pronex/') + 'disc/aulas_indice.json')]).then(function (r) { if (!r[0] && !r[1]) dados = null; return { site: r[0] || { pt: [], en: [] }, aulas: r[1] || {} }; });
  }
  function resultados(o, q, D) {
    var v = norm(q).trim(), P = v.split(/\s+/), en = o.lingua === 'en', app = o.base + (o.study || 'pronex/'), R = [], tem = function (t) { t = ' ' + t.replace(/[^a-z0-9]+/g, ' '); return P.every(function (w) { return t.indexOf(' ' + w) >= 0; }); };   // cada palavra escrita tem de começar uma palavra do texto
    // palavras inteiras antes de começos de palavra, o título antes do resto e a matéria em uso antes das outras
    var eu = foco(), inteira = function (t) { t = ' ' + t.replace(/[^a-z0-9]+/g, ' ') + ' '; return P.every(function (w) { return t.indexOf(' ' + w + ' ') >= 0 || t.indexOf(' ' + w + 's ') >= 0; }); };
    var junta = function (g, t, s, p, h, chaves) { var a = norm(t), b = norm(chaves), c = a + ' ' + norm(s) + ' ' + b; if (!tem(c)) return; var n = tem(a) ? (inteira(a) ? 0 : 1) - (a.indexOf(v) === 0 ? .3 : 0) : inteira(c) ? 2 : 4; if (p === eu) n -= n > 1 ? 2.5 : .5; R.push({ g: g, t: t, s: s, p: p, h: h, n: n }); };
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
      var R = resultados(o, t, D).concat(E), G = {}, ordem = [], outra = ''; F = [];
      if (!R.length && (outra = corrige(t, D))) { R = resultados(o, outra, D); if (!R.length) outra = ''; }
      var A = R.filter(function (x) { return x.g === (en ? 'Lessons' : 'Aulas'); }); if (!en && A.length < 4) { var ja = {}; A.forEach(function (x) { var m = /#aula\/(\w+)\/(.+)$/.exec(x.h || ''); if (m) ja[m[1] + m[2]] = 1; }); R = R.concat(await noTexto(o, outra || t, ja)); if (eu !== vez) return; }
      R.sort(function (a, b) { return (a.n == null ? 1 : a.n) - (b.n == null ? 1 : b.n); }).forEach(function (x) { if (!G[x.g]) { G[x.g] = []; ordem.push(x.g); } if (G[x.g].length < 6) G[x.g].push(x); });
      r.innerHTML = ordem.length ? (outra ? '<p class="pxprd-v">Não há «' + esc(t) + '». Isto é o que há para «' + esc(outra) + '».</p>' : '') + ordem.map(function (k) { return '<h2>' + esc(k) + '</h2>' + G[k].map(function (x) { var c = '<img src="' + o.base + figura(x.p) + '" width="48" height="48" alt="" loading="lazy"><span><b>' + esc(x.t) + '</b>' + (x.s ? '<small>' + esc(x.s) + '</small>' : '') + '</span>'; if (x.f) { F.push(x.f); return '<button type="button" data-f="' + (F.length - 1) + '">' + c + '</button>'; } return '<a href="' + esc(x.h) + '">' + c + '</a>'; }).join(''); }).join('')
        : '<p class="pxprd-v">' + (en ? 'Nothing found. Try a shorter word.' : 'Não encontrei nada. Experimenta uma palavra mais curta.') + '</p>';
    };
    q.oninput = pintar; d.onkeydown = function (e) { if (e.key === 'Escape') { e.preventDefault(); d.close(); } };   // o navegador só limpava o campo
    r.onclick = function (e) { var s = e.target.closest('[data-q]'); if (s) { q.value = s.dataset.q; pintar(); q.focus(); return; } var b = e.target.closest('[data-f]'); if (b) { d.close(); F[+b.dataset.f](); return; } if (e.target.closest('a')) d.close(); };
    q.value = o.texto || ''; if (!d.open) d.showModal(); q.focus(); pintar(); carregar(o);
  };
})(window);
