/* PRONEX · foco.js (9.0)
   Uma matéria de cada vez. A pessoa escolhe a matéria em que está interessada (FOCO) e os ecrãs mostram só essa:
     Hoje      um painel com a matéria e o passo seguinte, o trilho do tema em que vai e o que falta hoje;
     Praticar  as maneiras de treinar, as missões, a semana e o teste, um separador para cada coisa;
     Matérias  todas, com o desenho de cada uma. Tocar numa mostra para que serve e o que tem lá dentro.
   A escolha fica em «x30-foco» (só o nome da matéria). Trocar de matéria não apaga nem altera progresso nenhum. */
const FOCO = (() => {
  'use strict';
  const IDS = ['mat', 'filosofia', 'portugues', 'ingles', 'desenho', 'teologia', 'modelacao3d', 'python', 'psicologia', 'hca'];
  const lê = k => { try { return localStorage.getItem(k); } catch (e) { return null; } }, põe = (k, v) => { try { localStorage.setItem(k, v); } catch (e) { } };
  const E = s => esc(s), D = id => (window.XD ? XD.DISC.find(d => d.id === id) : null);
  const nome = id => id === 'mat' ? 'Matemática' : id === 'teologia' ? 'EMR (evangélica)' : (D(id) || {}).n || (PXD[id] || [])[1] || id, curto = id => id === 'hca' ? 'HCA' : id === 'teologia' ? 'EMR' : nome(id);
  const cor = id => PXM[id] || PXM.mat;   // a cor de cada matéria está em comum/pronex.js
  // a última matéria em que trabalhou; sem histórico, a primeira que escolheu na entrada
  function ultima() { let b = null; try { allItems().forEach(i => { if (i && (!b || (i.ts || 0) > (b.ts || 0))) b = i; }); } catch (e) { } if (b) { const m = /^d:([^:]+):/.exec(b.k || ''), x = m ? m[1] : 'mat'; if (IDS.includes(x)) return x; } try { const g = estudoGet(), d = g && (g.disc || []).find(x => IDS.includes(x)); if (d) return d; } catch (e) { } return null; }
  const escolhida = () => { const v = lê('x30-foco'); return IDS.includes(v) ? v : null; };
  const id = () => escolhida() || ultima() || 'mat';
  const semente = x => { try { return x === 'mat' ? HIST.reduce((n, d) => n + (d.items || []).filter(i => !/^d:/.test(i.k || '')).length, 0) : Object.keys(JSON.parse(lê('x24-nodes-' + x) || '{}')).length; } catch (e) { return 0; } };
  const feitas = x => { if (x === 'mat') { try { const a = typeAgg(); return active().filter(t => crownsOf(a[t]) >= 1).length; } catch (e) { return 0; } } return semente(x); };

  /* ---------- a matéria, na mesma forma para todas ---------- */
  function matematica() {
    const ag = typeAgg(), A = active(), nt = nextType(ag), temas = TEMAS.map(tm => ({ t: tm, sub: '', nos: A.filter(t => TYPES[t].t === tm).map(t => ({ id: t, lab: TYPES[t].n, n: CNT(t), feito: crownsOf(ag[t]) >= 1, coroas: crownsOf(ag[t]), meio: !!ag[t], ic: TYPES[t].h === 'maj' ? pxIco('voto', 30, true) : hexIcon(t) })) })).filter(x => x.nos.length);
    let w = 0; try { w = X10.dueCount(); } catch (e) { }
    return { id: 'mat', nome: 'Matemática', cor: cor('mat'), ano: null, anos: [], rotulo: 'Tema', temas, seg: nt == null ? null : { id: nt, lab: TYPES[nt].n, n: CNT(nt), meio: !!ag[nt] }, feitos: A.filter(t => crownsOf(ag[t]) >= 1).length, total: A.length, rever: reviewDue().length, apagar: 0, cartoes: Math.min(15, w) };
  }
  const modelo = x => x === 'mat' ? Promise.resolve(matematica()) : (window.XD ? XD.modelo(x) : Promise.resolve(null)).catch(() => null);
  const abrirNo = (x, n) => x === 'mat' ? openNode(n) : XD.ficha(x, n);
  const abrirTudo = x => { if (x === 'mat') { modTab = 'ex'; go('module'); } else XD.open(x); };

  /* ---------- Hoje ---------- */
  let ultimoM = null, desenhado = '';
  const anel = p => '<svg viewBox="0 0 34 34" aria-hidden="true"><circle cx="17" cy="17" r="14"/><circle cx="17" cy="17" r="14" style="--p:' + Math.min(1, p).toFixed(3) + '"/></svg>';
  function fala(M, S, meta) { // uma só frase do Nex: a mais útil neste momento, e só quando há alguma
    let td = null; try { td = testDays(); } catch (e) { }
    if (M.id === 'mat' && td !== null && td <= 7) return [td === 0 ? 'O teste é hoje.' : 'Faltam ' + pl(td, 'dia', 'dias') + ' para o teste.', 'Fazer simulação', () => startSess('sim'), 'aponta'];
    if (M.rever) return ['Tens ' + pl(M.rever, 'exercício', 'exercícios') + ' para rever.', 'Rever agora', () => M.id === 'mat' ? startSess('rev') : XD.fazer(M.id, 'rev'), 'incentivar'];
    if (S.today >= meta) return ['Objetivo de hoje cumprido.', '', null, 'festejar'];
    if (S.streak > 1 && !S.today) return ['Levas ' + pl(S.streak, 'dia seguido', 'dias seguidos') + '. Um exercício hoje chega.', '', null, 'incentivar'];
    if (M.apagar) return [pl(M.apagar, 'tópico está', 'tópicos estão') + ' a ficar para trás.', 'Relembrar', () => XD.fazer(M.id, 'mem'), 'pensar'];
    return null;
  }
  const estrelas = c => '<span class="pxest" aria-hidden="true">' + [0, 1, 2].map(i => pxIco('estrela', 18, true).replace('<svg', '<svg class="' + (i < c ? 'on' : '') + '"')).join('') + '</span>';
  function janela(M) { // o tema em que vai; se tiver muitos tópicos, os oito à volta do próximo
    let ti = M.seg ? M.temas.findIndex(t => t.nos.some(n => n.id === M.seg.id)) : M.temas.length - 1; if (ti < 0) ti = 0; const T = M.temas[ti] || { t: '', nos: [] }, i = Math.max(0, T.nos.findIndex(n => M.seg && n.id === M.seg.id)), a = Math.max(0, Math.min(i - 2, T.nos.length - 8)); return { ti, T, i, a, L: T.nos.slice(a, a + 8) }; }
  const TEMA_MAT = { 'Eleições': 'Matemática das eleições', Partilha: 'Dividir com justiça', 'Finanças': 'Dinheiro e juros' };   // só o título que se lê; o tema continua o mesmo
  const nomeTema = (M, T) => E(M.id === 'mat' && TEMA_MAT[T.t] || T.t), PASSO = 112;
  function trilho(M) {
    const J = janela(M), T = J.T, f = T.nos.filter(n => n.feito).length;
    return '<section class="fc-tema" aria-labelledby="fc-tt"><header><div><small>Tema ' + (J.ti + 1) + ' de ' + M.temas.length + '</small><h2 id="fc-tt">' + nomeTema(M, T) + '</h2><p>' + (f === T.nos.length ? 'Tema acabado: ' + pl(f, 'tópico feito', 'tópicos feitos') : f + ' de ' + pl(T.nos.length, 'tópico feito', 'tópicos feitos')) + '</p></div><button type="button" class="fc-liga" id="fc-tudo">Ver os ' + M.temas.length + ' temas</button></header><div class="fc-cam" style="height:' + (J.L.length * PASSO + 96 + (M.seg ? 100 : 0)) + 'px"></div></section>';
  }
  const onde = {};   // o tópico em que ele estava da última vez, por matéria: quando avanças, ele anda até ao seguinte
  function caminho(el, M) { // posições medidas: funciona em qualquer largura e volta a desenhar-se quando o ecrã muda
    const c = el.querySelector('.fc-cam'); if (c) camDe(c, M, janela(M), true);
  }
  // 9.6: o mesmo caminho serve em «O meu estudo» e na página da matéria (js/disciplinas.js). eu: ele senta-se no tópico atual; abre: o que faz tocar num tópico
  function camDe(c, M, J, eu0, abre) {
    const W = c.clientWidth; if (!W) return; const g = W > 460, x0 = g ? 96 : 56, amp = g ? 38 : 14, ago = J.L.findIndex(n => M.seg && n.id === M.seg.id), ew = g ? 146 : 126, senta = eu0 && ago >= 0 && W > 280, folga = senta ? (ago ? ew - 44 : g ? ew - 44 : ew - 42) : 0,   // o lugar dele por cima do tópico em que vais
      desce = k => ago >= 0 ? (k >= ago ? folga : 0) + (k > ago ? 14 : 0) : 0, P = J.L.map((n, k) => ({ n, x: x0 + amp * Math.sin((k + J.a) * 1.57), y: 54 + k * PASSO + desce(k) })), fim = { x: x0, y: 54 + J.L.length * PASSO - 14 + desce(J.L.length) };
    c.style.height = fim.y + 56 + 'px';
    const troco = (q, p) => 'M' + q.x + ' ' + q.y + 'C' + q.x + ' ' + (q.y + PASSO * .5) + ' ' + p.x + ' ' + (p.y - PASSO * .5) + ' ' + p.x + ' ' + p.y; let d1 = '', d2 = '';
    P.concat([fim]).forEach((p, k, A) => { if (!k) return; const s = troco(A[k - 1], p); d1 += s; if (A[k - 1].n.feito && (!p.n || p.n.feito || k === ago)) d2 += s; });
    let h = '<svg class="fc-lin" viewBox="0 0 ' + W + ' ' + c.clientHeight + '" aria-hidden="true"><path d="' + d1 + '"/>' + (d2 ? '<path class="ja" d="' + d2 + '"/>' : '') + '</svg>';
    P.forEach((p, k) => { const n = p.n, a = k === ago, ex = pl(n.n, 'exercício', 'exercícios').replace(' ', '\u00a0');
      h += '<button type="button" class="fc-no' + (a ? ' ago' : n.feito ? ' ja' : '') + '" data-no="' + E(String(n.id)) + '" style="--x:' + p.x.toFixed(1) + 'px;top:' + (p.y - 48) + 'px" aria-label="' + E(n.lab + ', ' + (n.feito ? n.coroas + ' de 3 estrelas' + (n.apagar ? ', está na altura de rever' : '') : a ? 'a seguir' : 'por fazer') + ', ' + ex) + '"><i>' + (a ? pxIco('tocar', 38, true) : n.feito ? pxIco('certo', 30, true) : J.a + k + 1) + '</i><span><b>' + E(n.lab) + '</b>' + (n.feito ? estrelas(n.coroas) + (n.apagar ? '<small>Está na altura de rever</small>' : '') : '<small>' + (a ? (n.meio ? 'Vais a meio. ' : M.feitos ? 'É a seguir. ' : 'Começa aqui. ') : '') + ex + '</small>') + '</span></button>'; });
    const seg = M.temas[J.ti + 1]; h += '<div class="fc-fim" style="--x:' + fim.x + 'px;top:' + (fim.y - 36) + 'px">' + pxPeca('trofeu', 76) + '<span><b>Fim do tema</b>' + (seg ? '<small>Depois: ' + nomeTema(M, seg) + '</small>' : '') + '</span></div>';
    // ele senta-se na borda do tópico em que vais e atira ao ar as letras do nome; quando avanças, salta de um tópico para o seguinte
    const A = P[ago], antes = onde[M.id], de = P.findIndex(p => antes && String(p.n.id) === antes.no), andou = senta && de >= 0 && de < ago && !pxCalmo(), marca = () => { if (A) onde[M.id] = { no: String(A.n.id), tema: J.ti }; };
    if (senta) h += '<div class="fc-eu" style="top:' + (A.y - 58 - ew).toFixed(0) + 'px">' + pxNex('letras-e', ew, true, 'sentado') + '</div>';
    c.innerHTML = h; const eu = c.querySelector('.fc-eu');
    if (!eu0) { /* só o caminho */ } else if (!andou) marca();
    else if (eu.animate && 'IntersectionObserver' in window) { const passos = P.slice(de, ago + 1).map(p => p.y - A.y), io = new IntersectionObserver(l => { if (!l[0].isIntersecting) return; io.disconnect(); marca();
      // cada salto sobe a travar e cai a acelerar, e o corpo cede um pouco ao pousar
      const K = [], n = passos.length - 1; passos.forEach((y, k) => { if (k) { const y0 = passos[k - 1], alto = y0 - 46; K.push({ offset: (k - 1 + .3) / n, transform: 'translateY(' + alto + 'px)', easing: 'cubic-bezier(.55,0,1,.6)' }, { offset: (k - 1 + .72) / n, transform: 'translateY(' + y + 'px) scale(1,1)', easing: 'ease-out' }, { offset: (k - 1 + .82) / n, transform: 'translateY(' + y + 'px) scale(1.05,.93)', easing: 'ease-in-out' }); } K.push({ offset: k / n, transform: 'translateY(' + y + 'px) scale(1,1)', easing: 'cubic-bezier(0,.4,.45,1)' }); });
      eu.animate(K, { duration: 900 * n, delay: 350, fill: 'backwards' }); }, { threshold: .6 }); io.observe(eu); }
    c.querySelectorAll('[data-no]').forEach(b => b.onclick = () => { pxSom('abrir'); if (abre) abre(b.dataset.no); else abrirNo(M.id, M.id === 'mat' ? +b.dataset.no : b.dataset.no); });
  }
  const painel = (M, frase, botao) => pxPainel({ figura: M.id, nome: M.nome, cima: '<button type="button" class="pxvolta" id="fc-troca" aria-haspopup="dialog">' + pxIco('trocar', 18) + 'Mudar de matéria</button>', frase, meio: M.total ? pxBarraDe(M.feitos, M.total, 'tópicos') : '', acoes: botao || '' });
  function desenhar(M, anima) {
    const el = document.getElementById('v-home'); if (!el) return; if (!M) { el.removeAttribute('data-pre'); el.innerHTML = '<div class="vazio">' + pxPeca('nuvem', 150) + '<b>Sem ligação</b><p class="muted">Liga-te à internet para abrir ' + E(nome(id())) + ' pela primeira vez.</p><button type="button" class="btn pri" id="fc-rep">Tentar outra vez</button></div>'; el.querySelector('#fc-rep').onclick = () => hoje(); return; }
    ultimoM = M; let S = { today: 0, streak: 0 }; try { S = stats(); } catch (e) { } const meta = (ME && ME.goal) || 15, F = fala(M, S, meta), n = M.seg, sess = st.sess, meioS = M.id === 'mat' && sess && sess.list && sess.list.some(([t, k]) => st.ans[K(t, k)] === undefined);
    if (window.pxJaUsa) pxJaUsa(new Set(HIST.filter(h => (h.items || []).length).map(h => h.date)).size >= 5);
    let bau = ''; try { bau = X12.chestHTML(); } catch (e) { } let inst = ''; try { inst = S.total ? installCardHTML() : ''; } catch (e) { }
    const ver = '<section class="fc-ver"><div><h2>Como estudar com a ' + pxNome('pxnt') + '<span class="pxsr">PRONEX</span></h2><p>Aprender, treinar e rever: o que cada parte faz por ti, em dois minutos e meio.</p></div>' + pxFilme('estudar', 'Como estudar com a PRONEX') + '</section>', novo = !M.feitos && !(n && n.meio) && !pxGuia.visto('v', 'estudar');
    // 9.6: o que falta hoje (erros, o que se está a esquecer, o próximo teste), com o tempo previsto
    let dt = null, rv = 0; try { dt = testDays(); rv = M.id === 'mat' ? reviewDue().length : M.rever || 0; } catch (e) { } const porFazer = Math.max(0, meta - S.today), falta = [];
    if (rv) falta.push(['rever', 'rever', 'Rever ' + pl(rv, 'erro', 'erros'), 'Hoje é o dia certo. Cerca de ' + Math.max(1, Math.round(rv * .8)) + ' min']);
    if (M.apagar) falta.push(['mem', 'nuvem', 'Relembrar ' + pl(M.apagar, 'tópico', 'tópicos'), 'Já passou tempo. Duas perguntas de cada um']);
    falta.push(['teste', 'calendario', dt === null ? 'Marcar o próximo teste' : dt === 0 ? 'O teste é hoje' : dt === 1 ? 'O teste é amanhã' : 'Faltam ' + dt + ' dias para o teste', dt === null ? 'E fazemos-te o plano até lá' : 'Ver o que ainda falta treinar']);
    // o objetivo começa em 5 e só se propõe subir a quem o cumpriu três dias seguidos
    const ult = [1, 2, 3].map(k => { const d = new Date(); d.setDate(d.getDate() - k); return HIST.find(h => h.date === dstr(d)); }), cumpriu = ult.every(h => h && (h.items || []).filter(i => i.ts).length >= meta), acima = [10, 15, 20].find(v => v > meta), sobe = cumpriu && acima && lê('x96-subir') !== String(meta) ? '<div class="fc-nexc fc-sobe"><div class="fc-fala">Cumpriste o objetivo três dias seguidos. Queres subir de ' + meta + ' para ' + acima + ' exercícios por dia?<br><button type="button" class="pxb1 p" id="fc-subir" data-v="' + acima + '">Subir para ' + acima + '</button> <button type="button" class="fc-liga" id="fc-fico">Ficar nos ' + meta + '</button></div></div>' : '';
    el.innerHTML = painel(M, meioS ? 'Ficaste a meio: ' + E(sess.title) : n ? (M.feitos || n.meio ? 'A seguir: ' : 'Começa por: ') + E(n.lab) : 'Já fizeste tudo deste ano. Falta manter: faz um teste.', '<button type="button" class="pxb1 g" id="fc-go" data-som="abrir">' + (meioS || (n && (M.feitos || n.meio)) ? 'Continuar' : n ? 'Começar agora' : 'Fazer um teste') + '</button>')
      + (novo ? ver : '') + '<div class="fc dois" style="--k:' + M.cor + '">' + trilho(M) + '<section class="fc-lado" aria-label="O teu dia"><button type="button" class="fc-hoje" id="fc-meta" aria-label="Hoje: ' + S.today + ' de ' + meta + ' exercícios. Mudar o objetivo">' + anel(S.today / meta) + '<span><b>' + S.today + ' de ' + meta + '</b><small>exercícios feitos hoje</small></span></button>'
      + (F ? '<div class="fc-nexc">' + pxNex(F[3] === 'pensar' ? F[3] : 'cara', 72) + '<div class="fc-fala">' + F[0] + (F[1] ? '<br><button type="button" class="pxb1 p" id="fc-fz">' + F[1] + '</button>' : '') + '</div></div>' : '')
      + sobe + bau + falta.map(l => '<button type="button" class="fc-guard" data-fh="' + l[0] + '">' + pxPeca(l[1], 60) + '<span><b>' + l[2] + '</b><small>' + l[3] + '</small></span></button>').join('') + '<button type="button" class="fc-guard" data-ins="ferramenta" data-d="' + M.id + '">' + pxPeca(INSTR.peca(M.id), 60) + '<span><b>' + INSTR.nome(M.id) + '</b><small>' + INSTR.frase(M.id) + '</small></span></button><button type="button" class="fc-guard" id="fc-jogo">' + pxPeca('dado', 60) + '<span><b>Jogar com a matéria</b><small>Corre contra o Nex, liga os pares ou responde em 60 segundos</small></span></button><button type="button" class="fc-guard" data-fh="caderno">' + pxPeca('marcador', 60) + '<span><b>O meu caderno</b><small>As tuas notas e as frases que guardaste</small></span></button>' + pxPonteTrabalhos() + inst + '</section></div>';
    if (M.id === 'python') XD.pyGuardar();
    pxVisto.pronto(el); { const c = el.querySelector('.pxp9'); if (c && window.pxVisto) pxVisto.primeiro(c.outerHTML); }   // 9.6: da próxima vez, este painel aparece logo
    caminho(el, M); const q = s => el.querySelector(s);
    q('#fc-go').onclick = () => { if (meioS) { go('play'); loadPad(); } else if (n) abrirNo(M.id, n.id); else if (M.id === 'mat') startSess('sim'); else XD.fazer(M.id, 'teste'); };
    q('#fc-troca').onclick = () => escolher({}); q('#fc-tudo').onclick = () => abrirTudo(M.id); q('#fc-jogo').onclick = () => { sepPratica = 'jogar'; go('pratica'); }; el.querySelectorAll('[data-fh]').forEach(b => b.onclick = () => { const a = b.dataset.fh; if (a === 'caderno') EXE.caderno(); else if (a === 'teste') { sepPratica = 'teste'; go('pratica'); } else if (a === 'mem') XD.fazer(M.id, 'mem'); else if (M.id === 'mat') startSess('rev'); else XD.fazer(M.id, 'rev'); });
    { const b = q('#fc-subir'), f = q('#fc-fico'); if (b) b.onclick = () => { ME.goal = +b.dataset.v; saveMeLocal(); syncProfile(); toast('O teu objetivo passou a ' + ME.goal + ' por dia.'); desenhar(M, false); }; if (f) f.onclick = () => { põe('x96-subir', String(meta)); desenhar(M, false); }; }
    q('#fc-meta').onclick = () => X11.tool('goal'); const fz = q('#fc-fz'); if (fz) fz.onclick = F[2]; const b = q('.x12chest'); if (b) b.onclick = e => X12.openChest(+e.currentTarget.dataset.x12c); try { bindInstall(el); } catch (e) { }
    try { X12.seasonDecor(); } catch (e) { } try { resumoDoDia(); SUG.atualizar(); } catch (e) { }
  }
  let vez = 0; function hoje() {
    const x = id(), el = document.getElementById('v-home'); if (!el) return; const anima = desenhado !== x || !el.querySelector('.fc-tema'), eu = ++vez; desenhado = x;
    if (ultimoM && ultimoM.id === x && !anima) { /* fica o que está, até haver dados novos */ } else el.innerHTML = painel({ id: x, nome: nome(x) }, '', '') + '<div class="pxcarga" role="status"><i></i></div>';
    try { X16.subscribe(); } catch (e) { }
    modelo(x).then(M => { if (eu === vez && view === 'home') desenhar(M, anima); });
  }
  addEventListener('resize', (() => { let t = 0, w = innerWidth; return () => { if (Math.abs(innerWidth - w) < 24) return; w = innerWidth; clearTimeout(t); t = setTimeout(() => { if (view === 'home' && ultimoM) desenhar(ultimoM, false); }, 160); }; })());

  /* ---------- Praticar ---------- */
  const SEP = [['treino', 'Exercícios'], ['jogar', 'Jogar'], ['missoes', 'Missões de hoje'], ['semana', 'Últimos 7 dias'], ['teste', 'Próximo teste']];
  function praticar() {
    const el = document.getElementById('v-pratica'), x = id(); if (!el) return;
    const topo = pxPainel({ cor: 'var(--menta)', figura: 'alvo', nome: 'Praticar ' + curto(x), frase: 'Escolhe como queres praticar hoje.', classe: 'baixo fino', cima: '<button type="button" class="pxvolta" data-fp="troca" aria-haspopup="dialog">' + pxIco('trocar', 18) + 'Mudar de matéria</button>' });
    const pinta = M => { if (view !== 'pratica' || !el) return; const cart = (peca, titulo, texto, a, selo) => pxCartao({ peca, titulo, texto, attr: 'data-fp="' + a + '"', selo: selo || '' });
      const porRever = n => n ? n + ' para rever' : ''; let h = '';
      if (sepPratica === 'treino') {
        let L; if (x === 'mat') { const w = weakTypes(6).length, r = reviewDue().length; L = [['teste', 'Simulação do teste', '14 perguntas, pela ordem do teste', 'm:sim'], ['rever', 'Rever os erros', r ? 'O que erraste, no dia certo' : 'Nada para rever hoje', 'm:rev', porRever(r)], ['degraus', 'Pontos fracos', w ? 'Os tipos em que acertas menos' : 'Nenhum neste momento', 'm:weak', w ? w + ' por reforçar' : ''], ['dado', 'Misturado', 'Um pouco de cada tema', 'm:mix'], ['cartoes', 'Cartões de memória', 'Uma palavra em falta de cada vez', 'fc'], ['ficha', 'Fichas de treino', 'Como as do professor', 't:fic'], ['lupa', 'Encontra o erro', 'Descobre onde a conta falhou', 't:err'], ['cronometro', 'Modo exame', 'Com tempo, como no teste', 't:exam'], ['mapa', 'O que já dominas', 'Cada tema, do mais forte ao mais fraco', 't:dom'], ['calculadora', 'Calculadora', 'Com os passos à vista', 't:calc']]; }
        else L = [['teste', 'Teste', 'Escolhes quantas perguntas, os temas e o tempo', 'd:teste'], ['rever', 'Rever os erros', M && M.rever ? 'O que falhaste, no dia certo' : 'Nada para rever hoje', 'd:rev', porRever(M && M.rever)], ['dado', 'Misturado', 'Um pouco de cada tópico que já começaste', 'd:mix'], ['cartoes', 'Cartões de memória', 'Uma palavra em falta de cada vez', 'd:cards', M && M.cartoes ? pl(M.cartoes, 'cartão', 'cartões') : '']].concat(INSTR.PROVAS[x] ? [['ficha', INSTR.PROVAS[x][1], INSTR.PROVAS[x][2], 'prova', INSTR.provaSelo(x)]] : [], M && M.apagar ? [['nuvem', 'Relembrar', 'O que estás a esquecer', 'd:mem', pl(M.apagar, 'tópico', 'tópicos')]] : [], x === 'ingles' ? [['fones', 'Ouvir', 'Ouves o texto e respondes', 'd:ouvir'], ['megafone', 'Falar', 'Gravas a tua voz e comparas com o modelo', 'falar']] : []);
        const n = DESAFIOS.porFazer(x); L.push(['ideia', 'Casos reais', 'Uma situação para resolveres com a matéria', 'casos', n ? n + ' por fazer' : ''], ['podio', 'Duelo', 'As mesmas perguntas, contra um amigo', 'duelo'], ['ampulheta', 'Modo foco', '25 minutos só para isto, com pausa no fim', 't:foc']);
        // 9.16: o que é para hoje (rever e relembrar) vem primeiro; o que hoje está vazio vai para o fim
        const hoje_ = l => /rev$|mem$/.test(l[3]) ? (l[4] ? 0 : 2) : /^Nenhum/.test(l[2]) ? 2 : 1; L = L.map((l, i) => [l, i]).sort((a, b) => hoje_(a[0]) - hoje_(b[0]) || a[1] - b[1]).map(a => a[0]);
        h = '<div class="pxks">' + L.map(l => cart(...l)).join('') + '</div>';
      } else if (sepPratica === 'jogar') h = JOGOS.lista(x);
      else if (sepPratica === 'missoes') {
        const meta = ME.goal || 15, td = HIST.find(d => d.date === today()), Mi = missionsFor((td || { items: [] }).items, (td && td.goal) || meta);
        h = '<div class="fp-h"><h2>Missões de hoje</h2><p>' + Mi.filter(m => m.done).length + ' de ' + Mi.length + ' feitas. Cada uma dá 20 XP e há novas amanhã.</p></div><ul class="fp-mis" style="--k:' + cor(x) + '">' + Mi.map(m => '<li' + (m.done ? ' class="done"' : '') + '><b>' + E(m.n) + '</b><span>' + (m.done ? 'Feita, +20 XP' : m.p + ' de ' + m.m) + '</span><i style="--p:' + (m.p / m.m).toFixed(3) + '"></i></li>').join('') + '</ul>';
      } else if (sepPratica === 'semana') {
        const W = weekData(), wm = Math.max(ME.goal || 15, ...W.map(w => w.n));
        h = '<div class="fp-h"><h2>Os teus últimos 7 dias</h2><p>' + pl(W.reduce((n, w) => n + w.n, 0), 'exercício feito', 'exercícios feitos') + '. O teu objetivo são ' + (ME.goal || 15) + ' por dia.</p></div><div class="fp-sem" style="--k:' + cor(x) + '" role="img" aria-label="Exercícios por dia: ' + W.map(w => w.lab + ' ' + w.n).join(', ') + '">' + W.map((w, i) => '<div><b>' + (w.n || '') + '</b><i class="' + (w.n ? 'on' : '') + '" style="height:' + Math.max(6, Math.round(w.n / wm * 76)) + '%;animation-delay:' + i * 50 + 'ms"></i><span>' + w.lab + '</span></div>').join('') + '</div>';
      } else {
        let dias = null; try { dias = testDays(); } catch (e) { }
        h = '<div class="vazio">' + pxPeca('calendario', 180) + '<b>' + (dias === null ? 'Quando é o próximo teste?' : dias === 0 ? 'O teste é hoje' : dias === 1 ? 'O teste é amanhã' : 'Faltam ' + dias + ' dias para o teste') + '</b><p>' + (dias === null ? 'Marca a data e dizemos-te o que treinar em cada dia.' : 'O que falhares até lá volta a aparecer antes do teste.') + '</p><div class="pxp9-a"><button type="button" class="pxb1" data-fp="data">' + (dias === null ? 'Marcar a data' : 'Mudar a data') + '</button>' + (dias !== null ? '<button type="button" class="pxb1 s" data-fp="' + (x === 'mat' ? 't:plan' : 'plano') + '">Ver o plano</button>' : '') + '</div></div>';
      }
      el.innerHTML = topo + '<div class="pxs9" role="tablist" aria-label="Praticar">' + SEP.map(t => '<button type="button" role="tab" aria-selected="' + (t[0] === sepPratica) + '" data-sep="' + t[0] + '">' + t[1] + '</button>').join('') + '</div><div class="fp" role="tabpanel">' + h + '</div>';
      el.querySelectorAll('[data-sep]').forEach(b => b.onclick = () => { sepPratica = b.dataset.sep; pinta(M); renderChrome(); el.querySelector('[data-sep="' + sepPratica + '"]').focus({ preventScroll: true }); });
      el.querySelectorAll('[data-fp]').forEach(b => b.onclick = () => { const [t, a] = b.dataset.fp.split(':'); if (t === 'troca') escolher({ fica: 'pratica' }); else if (t === 'falar') INSTR.ferramenta('falar'); else if (t === 'prova') INSTR.prova(x); else if (t === 'plano') plano(x); else if (t === 'casos') DESAFIOS.abrir(x); else if (t === 'jogo') JOGOS.abrir(a, x); else if (t === 'm') startSess(a); else if (t === 'd') XD.fazer(x, a); else if (t === 't') X11.tool(a); else if (t === 'fc') X10.open(); else if (t === 'duelo') { commTab = 'rank'; go('comm'); } else if (t === 'data') { profTab = 'edit'; go('profile'); } }); };
    /* 9.13.1: os casos, os jogos e a prova chegam a seguir ao primeiro ecrã (comum/depois.js). Quem entra logo em Praticar, por um endereço ou ao recarregar, espera por eles. */
    if (pxDepois.ja && ultimoM && ultimoM.id === x) pinta(ultimoM); else el.innerHTML = topo + '<div class="pxcarga" role="status"><i></i></div>';
    pxDepois.pronto.then(() => Promise.all([modelo(x), DESAFIOS.carregar(x).catch(() => null)])).then(([M]) => { if (M) ultimoM = M; pinta(M); });
  }

  /* 9.16: o plano até ao teste, que só havia em Matemática. Reparte pelos dias os tópicos por fazer (três por dia, no máximo) e deixa o último para um teste. */
  function plano(x) {
    const dias = testDays(); if (dias === null) return;
    modelo(x).then(M => {
      if (!M) return toast('Não foi possível abrir a matéria. Tenta outra vez.');
      const nos = [].concat(...M.temas.map(t => t.nos)), falta = nos.filter(n => !n.feito), L = falta.length ? falta : nos.filter(n => n.coroas < 3), N = Math.max(1, Math.min(14, dias)), uteis = Math.max(1, N - 1), cada = Math.max(1, Math.min(3, Math.ceil(L.length / uteis)));
      const bot = (a, t) => '<button type="button" class="x11pi" data-pl="' + E(a) + '">' + E(t) + '</button>'; let k = 0, h = '';
      for (let d = 0; d < N; d++) {
        const q = new Date(); q.setDate(q.getDate() + d); const fim = d === N - 1 && dias <= 14, T = dias === 0 || (fim && N > 1) ? [] : L.slice(k, k + cada); k += T.length;
        const I = (d === 0 && M.rever ? bot('rev', 'Rever ' + pl(M.rever, 'erro', 'erros')) : '') + T.map(n => bot('n:' + n.id, n.lab)).join('') + (fim ? bot('teste', 'Fazer um teste') : '');
        h += '<div class="x11pd' + (d ? '' : ' now') + '"><span>' + (d === 0 ? 'Hoje' : d === 1 ? 'Amanhã' : q.toLocaleDateString('pt-PT', { weekday: 'long', day: 'numeric', month: 'short' })) + '</span><div>' + (I || bot('teste', 'Fazer um teste')) + '</div></div>';
      }
      const fora = L.length - k, s = X11.sheet('Plano até ao teste', '<p class="x8sub">' + (dias === 0 ? 'O teste é hoje: revê os erros e faz um teste.' : (dias === 1 ? 'Falta <b>1 dia</b>' : 'Faltam <b>' + dias + ' dias</b>') + '. Toca num tópico para o praticar.') + '</p><div class="x11plan">' + h + '</div>' + (fora > 0 ? '<p class="x8sub">' + (fora === 1 ? 'Fica de fora 1 tópico' : 'Ficam de fora ' + fora + ' tópicos') + '. Pergunta ao professor o que sai e começa por aí.</p>' : ''));
      s.sh.querySelectorAll('[data-pl]').forEach(b => b.onclick = () => { s.close(); const a = b.dataset.pl; if (a.startsWith('n:')) abrirNo(x, a.slice(2)); else XD.fazer(x, a); });
    });
  }

  /* ---------- Matérias ---------- */
  function materias() {
    const el = document.getElementById('v-study'), x = id();
    el.innerHTML = pxPainel({ cor: 'var(--lilas)', figura: 'estudar', nome: 'As tuas matérias', frase: 'Estudas uma de cada vez. As outras guardam o que já fizeste.', classe: 'baixo', meio: '<button type="button" class="pxbusca" data-pxa="procurar">' + pxIco('procurar', 22) + 'Procurar um tema</button>' })
      + '<div class="pxks">' + [x, ...IDS.filter(y => y !== x)].map(y => { const n = feitas(y); return pxCartao({ capa: y, titulo: nome(y), texto: SOBRE[y].gancho, attr: 'data-mt="' + y + '" data-som="abrir"', selo: y === x ? 'À tua frente' : '', fim: n ? pl(n, 'tópico feito', 'tópicos feitos') : 'Por começar' }); }).join('') + '</div>';
    el.querySelectorAll('[data-mt]').forEach(b => b.onclick = () => folha(b.dataset.mt));
  }
  const portas = x => '<ul class="fm-lin"><li><small>Exame nacional</small>' + E(SOBRE[x].exame) + '</li><li><small>Abre portas a</small>' + E(SOBRE[x].portas.join(', ')) + '</li></ul>';
  // o separador «Para que serve» de cada matéria: exame, cursos, e de onde vem a matéria
  function sobre(x, fonte) {
    const S = SOBRE[x], lig = l => '<li><a href="' + l[1] + '" target="_blank" rel="noopener noreferrer">' + E(l[0]) + '</a></li>';
    return '<div class="sb"><section class="sb-e" style="--k:' + cor(x) + '"><h2>Exame nacional</h2><p>' + E(S.exame) + '</p></section>'
      + '<section><h2>Abre portas a</h2><ul class="sb-p">' + S.portas.map(p => '<li>' + E(p) + '</li>').join('') + '</ul></section>'
      + (S.entrar ? '<section><h2>Entrar no curso</h2><p>Cada universidade escolhe as provas. Estas são as de 2026.</p><div class="sb-u">' + S.entrar.map(u => '<details><summary>' + E(u[0]) + pxIco('baixo', 20) + '</summary><p>' + E(u[1]) + '</p><p><a href="' + u[2] + '" target="_blank" rel="noopener noreferrer">Ver na DGES</a></p></details>').join('') + '</div></section>' : '')
      + (S.depois ? '<section><h2>Depois do curso</h2><p>' + E(S.depois) + '</p></section>' : '')
      + '<section><h2>Fontes</h2>' + (fonte ? '<p>' + E(fonte) + '</p>' : '') + '<ul class="sb-f">' + (S.fontes || []).concat(SOBRE_FONTES).map(lig).join('') + '</ul></section></div>';
  }
  function folha(x) {
    const s = X11.sheet(nome(x), '<div class="fm-p" style="--k:' + cor(x) + '"><span><b>' + E(SOBRE[x].gancho) + '</b><small>' + E(SOBRE[x].frase) + '</small></span>' + pxFigura(x, 150) + '</div><ul class="fm-den">' + SOBRE[x].dentro.map(l => '<li>' + pxPeca(l[0], 48) + '<span>' + E(l[1]) + '</span></li>').join('') + '</ul>' + pxFilme('materia-' + x, nome(x), 'id="fm-v"') + portas(x) + '<div class="fm-acts"><button type="button" class="x8p l w" id="fm-ok" data-som="">' + (x === id() ? 'Continuar' : 'Estudar ' + E(curto(x))) + '</button><button type="button" class="x8p w gh" id="fm-ver">Ver os temas</button></div>');
    s.sh.querySelector('#fm-v').onclick = () => anuncio(x); s.sh.querySelector('#fm-ver').onclick = () => { s.close(); abrirTudo(x); };
    s.sh.querySelector('#fm-ok').onclick = () => { pxSom('subir'); s.close(); if (x === id()) go('home'); else mudar(x); };
  }
  const anuncio = (x, fim) => pxVideo({ nome: 'materia-' + x, titulo: 'Vídeo de ' + nome(x), dois: true, fim });
  function mudar(x, ano, fica) {
    põe('x30-foco', x); try { const g = estudoGet() || {}, d = new Set(g.disc || []); d.add(x); const a = ano || g.ano; if (a) põe('x25-estudo', JSON.stringify(Object.assign({}, g, { ano: a, disc: [...d] }))); } catch (e) { }
    if (ano && x !== 'mat') XD.mudarAno(x, ano); ultimoM = null; desenhado = ''; if (fica === 'aprender') AULAS.abrirIndice(x); else go(fica || 'home');
  }

  document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-foco6]'); if (b) { pxEstilhacosDe(b, 22); mudar(b.getAttribute('data-foco6')); } });

  /* ---------- escolher a matéria ---------- */
  function escolher(o) {
    if (document.querySelector('.fe')) return; const antes = document.activeElement, at = id(), d = document.createElement('div'); d.className = 'fe'; d.setAttribute('role', 'dialog'); d.setAttribute('aria-modal', 'true'); d.setAttribute('aria-labelledby', 'fe-t');
    const fecha = f => { document.removeEventListener('keydown', tecla, true); d.classList.add('fora'); setTimeout(() => { d.remove(); if (o.depois) o.depois(); }, 300); if (antes && antes.isConnected && !f) antes.focus({ preventScroll: true }); if (f) f(); };
    const tecla = e => { if (e.key === 'Escape' && !o.primeira) { e.preventDefault(); e.stopPropagation(); fecha(); } if (e.key === 'Tab') { const l = [...d.querySelectorAll('button')].filter(b => b.offsetWidth), i = l.indexOf(document.activeElement); if (e.shiftKey ? i <= 0 : i === l.length - 1) { e.preventDefault(); l[e.shiftKey ? l.length - 1 : 0].focus(); } } };
    const X = o.primeira ? '' : '<button type="button" class="fe-x" aria-label="Fechar">' + pxIco('fechar', 22) + '</button>', ligaX = () => { const x = d.querySelector('.fe-x'); if (x) x.onclick = () => fecha(); };
    const passo2 = sel => {
      if (sel === 'mat' || sel === 'psicologia') { fecha(() => mudar(sel, null, o.fica)); return; } const g = estudoGet(), a0 = g && g.ano;
      if (a0 && !o.primeira) { fecha(() => mudar(sel, null, o.fica)); return; }
      d.innerHTML = X + '<header><h1 id="fe-t">Em que ano estás?</h1></header><div class="fe-anos">' + [10, 11, 12].map(a => '<button type="button" data-a="' + a + '" data-som="subir">' + a + '.º ano</button>').join('') + '</div>'; ligaX();
      d.querySelectorAll('[data-a]').forEach(b => b.onclick = () => fecha(() => mudar(sel, +b.dataset.a, o.fica))); d.querySelector('[data-a]').focus({ preventScroll: true }); };
    d.innerHTML = X + '<header><h1 id="fe-t">' + (o.primeira ? 'O que queres estudar?' : 'Mudar de matéria') + '</h1></header><div class="fe-g">' + IDS.map(x => pxCartao({ capa: x, titulo: curto(x) === 'EMR' ? 'EMR' : nome(x), attr: 'data-x="' + x + '" data-som="escolher"' + (x === at && !o.primeira ? ' aria-current="true"' : '') })).join('') + '</div>'; ligaX();
    d.querySelectorAll('[data-x]').forEach(b => b.onclick = () => passo2(b.dataset.x));
    document.body.appendChild(d); document.addEventListener('keydown', tecla, true); d.querySelector('[data-x]').focus({ preventScroll: true });
  }

  /* ---------- durante um exercício: só o exercício no ecrã (o menu sai) ---------- */
  const sessao = () => { const d = view === 'disc' && window.XD ? XD.emSessao() : null; document.body.classList.toggle('sessao', !!((d && !d.fim) || (view === 'play' && st.sess))); };
  let pedido = 0; const vigia = () => { if (!pedido) pedido = requestAnimationFrame(() => { pedido = 0; try { sessao(); } catch (e) { } }); };
  { const alvo = document.getElementById('conteudo'); if (alvo) new MutationObserver(vigia).observe(alvo, { childList: true, subtree: true, attributes: true, attributeFilter: ['hidden'] }); }
  addEventListener('px-reage', e => { if (e.detail === 'certo') setTimeout(() => { const o = document.querySelector('#v-disc .xdopt.ok,#v-disc .xdvf .ok,#v-play .opt.ok'); if (o) pxEstilhacosDe(o, 16); }, 40); });

  /* ---------- a primeira vez: o vídeo e a escolha ---------- */
  const boasVindas = fim => pxVideo({ nome: 'boas-vindas', titulo: 'Bem-vindo à PRONEX', dois: true, leve: true, saltar: 'Passar à frente', fim });
  function chegada(vezes) {
    if (typeof hasProfile === 'undefined' || !hasProfile || document.querySelector('#x8onb,.pxt,.fe,.pxs')) return; const morada = /^#(disciplina|aula|procurar|ranking|turma|conversa|nex)/.test(location.hash);
    if (morada || view === 'play') return; let u = null; try { if (allItems().length) u = ultima(); } catch (e) { }
    if (u && !escolhida()) { põe('x30-foco', u); if (view === 'home') hoje(); }   // 8.3: já estudou noutro aparelho: não volta a escolher
    if (!escolhida() && !vezes && typeof fbUser !== 'undefined' && fbUser && navigator.onLine) { setTimeout(() => chegada(1), 2600); return; }   // dá tempo ao histórico da conta para chegar
    // 9.3: o vídeo de Estudar uma vez, com «Passar à frente»; depois a matéria e, no fim, a volta guiada pelo Nex
    põe('x30-video', '1'); const nova = !escolhida(), volta = () => setTimeout(() => { if (!pxGuia.visto('t', 'study') && view === 'home' && !document.querySelector('.pxt,.fe,.x11sh')) pxGuia.volta('study', null, true); }, 700);
    pxGuia.primeira({ id: 'estudar', video: 'estudar', titulo: 'Como estudar com a PRONEX', depois: viu => { if (!escolhida()) escolher({ primeira: true, depois: volta }); else if (viu || nova) volta(); } });
  }
  /* Definições: o som, o vídeo de boas-vindas e a matéria em foco */
  function definicoes() {
    const el = document.getElementById('v-profile'); if (!el || typeof profTab === 'undefined' || profTab !== 'defs' || el.querySelector('#fd')) return; const c = el.querySelector('.x8card'); if (!c) return; const V = pxVozes('pt-PT'), minha = pxVoz('pt-PT');
    c.insertAdjacentHTML('beforebegin', '<div class="x8card" id="fd"><h3 aria-level="2">Sons, voz e matéria</h3><label class="x8row"><div><b>Sons</b><span>Botões, respostas e vídeos</span></div><input type="checkbox" class="x11sw" id="fd-som"' + (pxSomLigado() ? ' checked' : '') + '></label><label class="x8row"><div><b>Wikipédia</b><span>O Nex procura lá o que não está nas matérias</span></div><input type="checkbox" class="x11sw" id="fd-wiki"' + (lê('x90-wiki') === '1' ? ' checked' : '') + '></label>' + (V.length ? '<label class="x8row"><div><b>Voz das aulas</b><span>A que lê quando carregas em «Ouvir»</span></div><select id="fd-voz">' + V.map(v => '<option value="' + E(v.voiceURI) + '"' + (v === minha ? ' selected' : '') + '>' + E(v.name.replace(/^(Microsoft|Google)\s+/i, '').replace(/\s+Online\s*\(Natural\)/i, ' (natural)').replace(/\s+-\s+Portugu.*$/i, '').replace(/^portugu[eê]s( do Brasil)?$/i, 'Google')) + (/^pt[-_]BR/i.test(v.lang) ? ', Brasil' : '') + '</option>').join('') + '</select></label>' : '') + '<div class="x8row"><div><b>Matéria à frente</b><span>' + E(nome(id())) + '</span></div><button type="button" class="btn" id="fd-mat">Mudar</button></div><div class="x8row"><div><b>Volta guiada</b><span>O Nex mostra para que serve cada coisa</span></div><button type="button" class="btn" data-pxa="volta" data-volta="study">Começar</button></div><div class="x8row"><div><b>Vídeo de Estudar</b><span>Como a app te ajuda, em dois minutos</span></div><button type="button" class="btn" data-pxvideo="estudar" data-titulo="Como estudar com a PRONEX" data-dois>Ver</button></div><div class="x8row"><div><b>Vídeo de boas-vindas</b><span>O que há na PRONEX, em 20 segundos</span></div><button type="button" class="btn" id="fd-vid" data-som="capa">Ver</button></div></div>');
    el.querySelector('#fd').insertAdjacentHTML('afterend', SUG.cartao()); SUG.ligarCartao(el, () => refresh());
    el.querySelector('#fd-som').onchange = e => pxSomMudar(e.target.checked); el.querySelector('#fd-wiki').onchange = e => { try { if (e.target.checked) localStorage.setItem('x90-wiki', '1'); else localStorage.removeItem('x90-wiki'); } catch (x) { /* sem acesso */ } }; if (V.length) el.querySelector('#fd-voz').onchange = e => { try { localStorage.setItem('x90-voz', e.target.value); } catch (x) { /* sem acesso */ } pxFalar('Olá. É assim que vou ler as tuas aulas.', 'pt-PT'); }; el.querySelector('#fd-mat').onclick = () => escolher({}); el.querySelector('#fd-vid').onclick = () => boasVindas();
  }
  /* Perfil → Progresso: o mês, o objetivo, os pontos e a loja (até à 6.2 estavam em Praticar) */
  function atalhos() {
    const el = document.getElementById('v-profile'); if (!el || typeof profTab === 'undefined' || profTab !== 'stats' || el.querySelector('#fp-at')) return;
    const T = [['ret', 'calendario', 'O teu mês', 'O que estudaste, dia a dia'], ['goal', 'alvo', 'O teu objetivo diário', 'Quantos exercícios queres fazer por dia'], ['pts', 'xp', 'De onde vêm os teus pontos', 'O que deu XP nos últimos dias'], ['loja', 'moeda', 'Trocar moedas', 'Guarda a tua sequência num dia em que não estudes']], rep = el.querySelector('.x39rep');
    const h = '<div id="fp-at" class="pxpl">' + T.map(t => '<button type="button" class="fc-guard" data-at="' + t[0] + '">' + pxPeca(t[1], 60) + '<span><b>' + t[2] + '</b><small>' + t[3] + '</small></span></button>').join('') + '</div>';
    if (rep) rep.insertAdjacentHTML('beforebegin', h); else el.insertAdjacentHTML('beforeend', h); el.querySelectorAll('[data-at]').forEach(b => b.onclick = () => b.dataset.at === 'loja' ? X12.shop() : X11.tool(b.dataset.at));
  }
  /* 9.0: nas Definições vê-se só a lista dos temas; tocar num deles abre-o e fecha o que estava aberto */
  const ABERTA = { tema: '' }, PECAD = { 'Sons, voz e matéria': 'fones', 'Instalar e convidar': 'telefone', 'Objetivos e lembretes': 'alvo', 'Sugestões e problemas': 'ideia', Avisos: 'sino', 'Notificações': 'sino', 'Privacidade e dados': 'cadeado', Nex: 'pergunta', 'Sessão': 'perfil', 'Aparência': 'design', Acessibilidade: 'texto' };
  function dobrar() {
    const el = document.getElementById('v-profile'); if (!el || typeof profTab === 'undefined' || !['defs', 'acc'].includes(profTab)) return;
    if (el.querySelector('.x12sug') && window.__x39tipo) ABERTA.tema = 'Sugestões e problemas';
    pxDobrar(el, [...el.querySelectorAll('.x8card:not(.dob)')].filter(c => c.querySelector(':scope>h2,:scope>h3')), PECAD, ABERTA);
  }
  if (typeof renderProfile === 'function') { const _rp = renderProfile; renderProfile = function () { const r = _rp.apply(this, arguments); try { definicoes(); atalhos(); dobrar(); } catch (e) { } return r; }; }
  const resumo = () => { const M = ultimoM; return M ? { id: M.id, nome: M.nome, cor: M.cor, feitos: M.feitos, total: M.total, seg: M.seg ? M.seg.lab : '', ja: !!(M.feitos || (M.seg && M.seg.meio)) } : { id: id(), nome: nome(id()), cor: cor(id()) }; };
  return { camDe, id, IDS, nome, curto, cor, sobre, modelo, hoje, praticar, materias, folha, anuncio, mudar, escolher, chegada, boasVindas, resumo, escolhida };
})();
renderHome = FOCO.hoje; renderStudy = FOCO.materias; function renderPratica() { FOCO.praticar(); }
/* o que chega da rede espera que o dedo levante (comum/pronex.js, 9b); o que a pessoa pede desenha-se logo */
[['renderHome', f => renderHome = f, renderHome], ['renderStudy', f => renderStudy = f, renderStudy], ['renderModule', f => renderModule = f, renderModule], ['renderComm', f => renderComm = f, renderComm], ['renderProfile', f => renderProfile = f, renderProfile], ['renderPlay', f => renderPlay = f, renderPlay], ['renderChrome', f => renderChrome = f, renderChrome]].forEach(([nome, por, antes]) => { const nova = function () { const a = arguments, eu = this; if (window.pxSossego && pxSossego(nome, () => nova.apply(eu, a))) return; return antes.apply(eu, a); }; por(nova); });
/* este é o último script: o primeiro ecrã já foi pedido antes de estas funções existirem, por isso desenha-se agora, sem esperar pela rede */
try { if (hasProfile && /^(home|aprender|pratica|study|module|profile)$/.test(view)) refresh(); } catch (e) { }
/* 9.11: as aulas e o Nex chegam a seguir ao primeiro ecrã; se for um deles que está aberto, desenha-se quando chegam */
pxDepois.pronto.then(() => { try { if (hasProfile && (view === 'aprender' || view === 'comm')) refresh(); } catch (e) { } });
