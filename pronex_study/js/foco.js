/* Pronex_Study · foco.js (6.0)
   Uma matéria de cada vez. A pessoa escolhe a matéria em que está interessada (FOCO) e os ecrãs mostram só essa:
     Hoje      a capa da matéria, o passo seguinte e o trilho do tema em que vai, com o Nex ao lado;
     Praticar  as maneiras de treinar essa matéria, o que falta hoje e as ferramentas;
     Matérias  a matéria em foco e as outras, guardadas. Tocar numa guardada mostra a capa, o anúncio e o que tem lá dentro.
   A escolha fica em «x30-foco» (só o nome da matéria). Trocar de matéria não apaga nem altera progresso nenhum. */
const FOCO = (() => {
  'use strict';
  const IDS = ['mat', 'filosofia', 'portugues', 'ingles', 'desenho', 'teologia', 'modelacao3d', 'python', 'psicologia', 'hca'];
  /* o que cada anúncio diz, também em texto (folha da matéria); as três ideias têm a peça que aparece no vídeo */
  const SOBRE = {
    mat: ['Muda o método e muda quem é eleito.', [['urna', 'Eleições: Borda, Hondt e Sainte-Laguë'], ['moeda', 'Salário, IRS e juros, passo a passo'], ['barras', 'Estatística que se lê num gráfico']]],
    filosofia: ['E se nunca tiveste escolha?', [['balanca', 'Livre-arbítrio, Kant e Mill'], ['filosofia', 'Argumentos que se aguentam de pé'], ['lupa', 'Descartes, Hume e a ciência']]],
    portugues: ['Um texto diz mais do que parece.', [['caravela', 'De Camões a Pessoa e Saramago'], ['texto', 'Gramática, da palavra à frase'], ['ficha', 'Treino para o exame 639']]],
    ingles: ['How far can your English go?', [['aviao', 'Do B1 ao B2, tema a tema'], ['som', 'Ler, ouvir e escrever'], ['ficha', 'Treino para o exame 550']]],
    desenho: ['Ver é o primeiro traço.', [['desenho', 'Luz, volume e espaço'], ['perfil', 'Cor, perspetiva e figura humana'], ['design', 'Desenhas no ecrã ou no papel']]],
    teologia: ['De onde vem o sentido da vida?', [['teologia', 'Antigo e Novo Testamento'], ['candeia', 'Fé, ética e sociedade'], ['quimica', 'Fé, razão e ciência']]],
    modelacao3d: ['Tudo começa num cubo.', [['foguetao', 'Modelar, iluminar e animar'], ['inicio', 'Tarefas práticas no Blender'], ['comando', 'Do Blender ao motor de jogo']]],
    python: ['Escreve, executa e vê acontecer.', [['robo', 'Decisões, ciclos e funções'], ['python', 'O código corre no teu aparelho'], ['ficha', 'Ficheiros, dados e um projeto teu']]],
    psicologia: ['Porque é que fazes o que fazes?', [['neuronio', 'Cérebro, emoção e memória'], ['perfil', 'Como aprendes e como cresces'], ['estudar', 'E as cadeiras da licenciatura']]],
    hca: ['Cada época deixou uma pista.', [['templo', 'Antiguidade clássica e Idade Média'], ['hca', 'Idade Moderna e século XIX'], ['video', 'Dos séculos XX e XXI à arte digital']]]
  };
  const lê = k => { try { return localStorage.getItem(k); } catch (e) { return null; } }, põe = (k, v) => { try { localStorage.setItem(k, v); } catch (e) { } };
  const E = s => esc(s), D = id => (window.XD ? XD.DISC.find(d => d.id === id) : null);
  const nome = id => id === 'mat' ? 'Matemática' : id === 'teologia' ? 'EMR (evangélica)' : (D(id) || {}).n || (PXD[id] || [])[1] || id, curto = id => id === 'hca' ? 'HCA' : id === 'teologia' ? 'EMR' : nome(id);
  const cor = id => id === 'mat' ? '#7C5CFF' : (D(id) || {}).cor || '#7C5CFF';
  // a última matéria em que trabalhou; sem histórico, a primeira que escolheu na entrada
  function ultima() { let b = null; try { allItems().forEach(i => { if (i && (!b || (i.ts || 0) > (b.ts || 0))) b = i; }); } catch (e) { } if (b) { const m = /^d:([^:]+):/.exec(b.k || ''), x = m ? m[1] : 'mat'; if (IDS.includes(x)) return x; } try { const g = estudoGet(), d = g && (g.disc || []).find(x => IDS.includes(x)); if (d) return d; } catch (e) { } return null; }
  const escolhida = () => { const v = lê('x30-foco'); return IDS.includes(v) ? v : null; };
  const id = () => escolhida() || ultima() || 'mat';
  const semente = x => { try { return x === 'mat' ? HIST.reduce((n, d) => n + (d.items || []).filter(i => !/^d:/.test(i.k || '')).length, 0) : Object.keys(JSON.parse(lê('x24-nodes-' + x) || '{}')).length; } catch (e) { return 0; } };
  const feitas = x => { if (x === 'mat') { try { const a = typeAgg(); return active().filter(t => crownsOf(a[t]) >= 1).length; } catch (e) { return 0; } } return semente(x); };

  /* ---------- a matéria, na mesma forma para todas ---------- */
  function matematica() {
    const ag = typeAgg(), A = active(), nt = nextType(ag), temas = TEMAS.map(tm => ({ t: tm, sub: '', nos: A.filter(t => TYPES[t].t === tm).map(t => ({ id: t, lab: TYPES[t].n, n: CNT(t), feito: crownsOf(ag[t]) >= 1, coroas: crownsOf(ag[t]), meio: !!ag[t], ic: hexIcon(t) })) })).filter(x => x.nos.length);
    let w = 0; try { w = X10.dueCount(); } catch (e) { }
    return { id: 'mat', nome: 'Matemática', cor: cor('mat'), ano: null, anos: [], rotulo: 'Tema', temas, seg: nt == null ? null : { id: nt, lab: TYPES[nt].n, n: CNT(nt), meio: !!ag[nt] }, feitos: A.filter(t => crownsOf(ag[t]) >= 1).length, total: A.length, rever: reviewDue().length, apagar: 0, cartoes: Math.min(15, w) };
  }
  const modelo = x => x === 'mat' ? Promise.resolve(matematica()) : (window.XD ? XD.modelo(x) : Promise.resolve(null)).catch(() => null);
  const abrirNo = (x, n) => x === 'mat' ? openNode(n) : XD.ficha(x, n);
  const abrirTudo = x => { if (x === 'mat') { modTab = 'ex'; go('module'); } else XD.open(x); };

  /* ---------- Hoje ---------- */
  let ultimoM = null, desenhado = '';
  const saud = () => { const h = new Date().getHours(); return h < 6 ? 'Boa noite' : h < 12 ? 'Bom dia' : h < 20 ? 'Boa tarde' : 'Boa noite'; };
  // o objetivo pessoal (Perfil, «O meu objetivo») aparece por baixo da saudação
  const objetivo = () => { try { const g = JSON.parse(lê('x11-goal') || '{}'); return g.t ? '<small>' + E(g.t) + (g.a != null && g.b != null ? ' (de ' + g.a + ' para ' + g.b + ')' : '') + '</small>' : ''; } catch (e) { return ''; } };
  const anel = (p) => '<svg viewBox="0 0 34 34" aria-hidden="true"><circle cx="17" cy="17" r="14"/><circle cx="17" cy="17" r="14" style="--p:' + Math.min(1, p).toFixed(3) + '"/></svg>';
  function fala(M, S, meta) { // uma só frase do Nex: a mais útil neste momento
    let td = null; try { td = testDays(); } catch (e) { } const n = M.seg;
    if (M.id === 'mat' && td !== null && td <= 7) return [td === 0 ? '<b>O teste é hoje.</b> Faz uma simulação rápida.' : '<b>Faltam ' + pl(td, 'dia', 'dias') + ' para o teste.</b> Uma simulação mostra o que falta rever.', 'Fazer simulação', () => startSess('sim')];
    if (M.rever) return ['Tens <b>' + pl(M.rever, 'exercício', 'exercícios') + ' para rever</b>. Hoje é o dia certo para não os esqueceres.', 'Rever agora', () => M.id === 'mat' ? startSess('rev') : XD.fazer(M.id, 'rev')];
    if (S.today >= meta) return ['<b>Objetivo de hoje cumprido.</b> O que fizeres agora é avanço.', '', null];
    if (S.streak > 0 && !S.today) return ['Levas <b>' + pl(S.streak, 'dia seguido', 'dias seguidos') + '</b>. Um exercício hoje mantém a sequência.', '', null];
    if (M.apagar) return ['<b>' + pl(M.apagar, 'conceito está', 'conceitos estão') + ' a desvanecer.</b> Uma revisão curta chega.', 'Relembrar', () => XD.fazer(M.id, 'mem')];
    if (!M.feitos && !(n && n.meio)) return ['Toca no cristal que brilha. É por aí que <b>' + E(M.nome) + '</b> começa.', '', null];
    return [n ? 'A seguir vem <b>' + E(n.lab) + '</b>. ' + (n.meio ? 'Já vais a meio.' : 'São ' + pl(n.n, 'exercício', 'exercícios') + '.') : 'Fizeste tudo o que há aqui. <b>Que tal outra matéria?</b>', '', null];
  }
  // o que o Nex faz quando se abre Hoje: combina com o que ele diz
  const gestoDeHoje = (M, S, meta) => { const h = new Date().getHours(); return S.today >= meta ? 'orgulho consegui polegar' : M.rever ? 'procura pensa conta' : S.streak > 0 && !S.today ? 'tu convida' : h >= 22 || h < 6 ? 'boceja espreguica' : 'ola venia continencia coroa'; };
  const coroas = c => '<span class="cor" aria-hidden="true">' + [0, 1, 2].map(i => pxIco('coroa', 14, true).replace('<svg', '<svg class="' + (i < c ? 'on' : '') + '"')).join('') + '</span>';
  function janela(M) { // o tema em que vai e, dentro dele, até 5 conceitos à volta do próximo
    let ti = M.seg ? M.temas.findIndex(t => t.nos.some(n => n.id === M.seg.id)) : M.temas.length - 1; if (ti < 0) ti = 0; const T = M.temas[ti] || { t: '', nos: [] }, i = Math.max(0, T.nos.findIndex(n => M.seg && n.id === M.seg.id)), a = Math.max(0, Math.min(i - 1, T.nos.length - 5)); return { ti, T, i, a, L: T.nos.slice(a, a + 5) }; }
  function trilho(M) {
    const J = janela(M), h0 = J.L.length, f = J.T.nos.filter(n => n.feito).length;
    return '<section class="fc-tema" aria-labelledby="fc-tt"><header><div><small>' + E(M.rotulo) + ' ' + (J.ti + 1) + ' de ' + M.temas.length + ' · ' + f + ' de ' + J.T.nos.length + ' feitos</small><h2 id="fc-tt">' + E(J.T.t) + '</h2></div><button type="button" class="fc-liga" id="fc-tudo">Ver tudo ' + pxIco('seguinte', 16) + '</button></header><div class="fc-cam" style="height:' + (h0 * 124 + 52) + 'px"></div></section>';
  }
  function caminho(el, M) { // posições medidas: funciona em qualquer largura e volta a desenhar-se quando o ecrã muda
    const c = el.querySelector('.fc-cam'); if (!c) return; const J = janela(M), W = c.clientWidth, meio = W / 2, amp = Math.min(118, W * .27), S = [0, 1, .2, -1, -.2], P = J.L.map((n, k) => ({ n, x: meio + amp * S[(k + J.a) % 5], y: 74 + k * 124 })), ago = J.L.findIndex(n => M.seg && n.id === M.seg.id);
    const claro = document.documentElement.classList.contains('x13light'); let d1 = '', d2 = ''; P.forEach((p, k) => { if (!k) return; const q = P[k - 1], s = 'M' + q.x + ' ' + q.y + 'C' + q.x + ' ' + (q.y + 66) + ' ' + p.x + ' ' + (p.y - 66) + ' ' + p.x + ' ' + p.y; if (q.n.feito && (p.n.feito || k === ago)) d2 += s; else d1 += s; });
    let h = '<svg class="fc-lin" viewBox="0 0 ' + W + ' ' + c.clientHeight + '" aria-hidden="true">' + (d1 ? '<path class="vai" pathLength="1" d="' + d1 + '"/>' : '') + (d2 ? '<path class="ja" pathLength="1" d="' + d2 + '"/>' : '') + '</svg>';
    P.forEach((p, k) => { const n = p.n, a = k === ago, g = window.CR ? CR.hexFacets(String(n.id), M.cor, a ? 'prog' : n.feito ? 'done' : claro ? 'claro' : 'new').replace(/"/g, "'") : M.cor;
      h += '<button type="button" class="fc-no' + (a ? ' ago' : n.feito ? ' ja' : ' fut') + '" data-no="' + E(String(n.id)) + '" style="left:' + p.x + 'px;top:' + (p.y - (a ? 51 : 37)) + 'px;--k:' + k + ';--g:' + g + '" aria-label="' + E(n.lab + ', ' + (n.feito ? n.coroas + ' de 3 coroas' : a ? 'a seguir' : 'por fazer') + ', ' + pl(n.n, 'exercício', 'exercícios')) + '"><i>' + n.ic + '</i>' + (n.feito ? coroas(n.coroas) : '') + '<span>' + E(n.lab) + '</span></button>'; });
    if (ago >= 0 && innerWidth < 1100) { const p = P[ago], dir = p.x <= meio ? 1 : -1, w = Math.min(138, W * .36), x = dir > 0 ? Math.min(W - w + 10, p.x + 62) : Math.max(-10, p.x - 62 - w); h += '<div class="fc-nex" style="left:' + x + 'px;top:' + (p.y - w * .66) + 'px">' + pxNex(M.feitos ? 'incentivar' : 'ola', Math.round(w), true, M.feitos ? 'aponta tu convida' : 'ola apresenta') + '</div>'; }
    c.innerHTML = h; c.querySelectorAll('[data-no]').forEach(b => b.onclick = () => { pxSom('abrir'); abrirNo(M.id, M.id === 'mat' ? +b.dataset.no : b.dataset.no); });
  }
  function desenhar(M, anima) {
    const el = document.getElementById('v-home'); if (!el) return; if (!M) { el.innerHTML = '<div class="fc"><div class="card"><h2>Ainda não foi possível abrir ' + E(nome(id())) + '</h2><p class="muted">Liga-te à internet e tenta outra vez. Depois fica disponível sem rede.</p><button type="button" class="btn pri" id="fc-rep">Tentar outra vez</button></div></div>'; el.querySelector('#fc-rep').onclick = () => hoje(); return; }
    ultimoM = M; let S = { today: 0, streak: 0 }; try { S = stats(); } catch (e) { } const meta = (ME && ME.goal) || 15, F = fala(M, S, meta), n = M.seg, sess = st.sess, meioS = M.id === 'mat' && sess && sess.list && sess.list.some(([t, k]) => st.ans[K(t, k)] === undefined);
    const outras = IDS.filter(x => x !== M.id), nm = E(M.nome);
    let bau = ''; try { bau = X12.chestHTML(); } catch (e) { } let inst = ''; try { inst = S.total ? installCardHTML() : ''; } catch (e) { }
    el.innerHTML = '<div class="fc' + (anima ? ' fc-entra' : '') + '" style="--xd:' + M.cor + '"><div class="fc-topo"><p>' + saud() + (ME.nick ? ', ' + E(ME.nick.split(' ')[0]) : '') + objetivo() + '</p><button type="button" class="fc-meta' + (S.today >= meta ? ' feito' : '') + '" id="fc-meta" aria-label="Hoje: ' + S.today + ' de ' + meta + ' exercícios. Mudar o objetivo">' + anel(S.today / meta) + '<span>' + S.today + ' de ' + meta + ' hoje</span></button></div>'
      + '<article class="fc-capa">' + pxCapa(M.id, { auto: true }) + '<div class="fc-cima"><button type="button" class="fc-vidro" id="fc-troca" aria-haspopup="dialog">' + pxIco('baixo', 16) + 'Mudar matéria</button><button type="button" class="fc-vidro" id="fc-anuncio" data-som="capa">' + pxIco('tocar', 16, true) + 'Ver anúncio</button></div>'
      + '<div class="fc-txt"><h1' + (M.nome.length > 16 ? ' class="longo"' : '') + '>' + nm + '</h1><p>' + (meioS ? 'Ficaste a meio: <b>' + E(sess.title) + '</b>' : n ? (M.feitos || n.meio ? 'A seguir: ' : 'Começa por ') + '<b>' + E(n.lab) + '</b>' : 'Dominaste tudo neste ano') + '</p><div class="fc-barra" role="img" aria-label="' + M.feitos + ' de ' + M.total + ' conceitos feitos"><i style="--p:' + (M.total ? M.feitos / M.total : 0).toFixed(3) + '"></i>' + M.feitos + ' de ' + M.total + '</div><button type="button" class="fc-go" id="fc-go" data-som="abrir">' + (meioS || (n && (M.feitos || n.meio)) ? 'Continuar' : n ? 'Começar' : 'Fazer um teste') + pxIco('seta', 20) + '</button></div></article>'
      + trilho(M) + '<aside class="fc-lado">' + bau + '<div class="fc-nexc">' + (innerWidth >= 1100 ? pxNex(S.today >= meta ? 'festejar' : M.rever ? 'pensar' : 'ola', 118, true, gestoDeHoje(M, S, meta)) : pxNex(M.rever ? 'pensar' : 'normal', 104)) + '<div class="fc-fala">' + F[0] + (F[1] ? '<br><button type="button" id="fc-fz">' + F[1] + '</button>' : '') + '</div></div>'
      + AULAS.convite(M.id) + '<button type="button" class="fc-guard" id="fc-prat">' + pxPeca('alvo', 52) + '<span><b>Praticar ' + E(curto(M.id)) + '</b><small>' + (M.cartoes ? pl(M.cartoes, 'cartão', 'cartões') + ' de memória e testes' : 'Testes e cartões de memória') + '</small></span>' + pxIco('seguinte', 18) + '</button>'
      + '<button type="button" class="fc-guard" id="fc-out"><span class="fc-mini" aria-hidden="true">' + outras.slice(0, 3).map(x => '<img src="' + pxCapaSrc(x, 'p') + '" alt="" loading="lazy">').join('') + '</span><span><b>Outras matérias</b><small>' + outras.length + ' guardadas</small></span>' + pxIco('seguinte', 18) + '</button>' + pxPonteTrabalhos() + inst + '</aside></div>';
    caminho(el, M); const q = s => el.querySelector(s);
    q('#fc-go').onclick = e => { pxEstilhacosDe(e.currentTarget, 14); if (meioS) { go('play'); loadPad(); } else if (n) abrirNo(M.id, n.id); else if (M.id === 'mat') startSess('sim'); else XD.fazer(M.id, 'teste'); };
    q('#fc-troca').onclick = () => escolher({}); q('#fc-anuncio').onclick = () => anuncio(M.id); q('#fc-tudo').onclick = () => abrirTudo(M.id); q('#fc-prat').onclick = () => go('pratica'); q('#fc-out').onclick = () => go('study');
    q('#fc-meta').onclick = () => { profTab = 'edit'; go('profile'); }; const fz = q('#fc-fz'); if (fz) fz.onclick = F[2]; const b = q('.x12chest'); if (b) b.onclick = e => X12.openChest(+e.currentTarget.dataset.x12c); try { bindInstall(el); } catch (e) { }
    try { X12.seasonDecor(); } catch (e) { } try { resumoDoDia(); SUG.atualizar(); } catch (e) { }
  }
  let vez = 0; function hoje() {
    const x = id(), el = document.getElementById('v-home'); if (!el) return; const anima = desenhado !== x || !el.querySelector('.fc'), eu = ++vez; desenhado = x;
    if (ultimoM && ultimoM.id === x && !anima) { /* fica o que está, até haver dados novos */ } else el.innerHTML = '<div class="fc"><div class="fc-capa" style="--xd:' + cor(x) + '">' + pxCapa(x, { auto: true }) + '<div class="fc-txt"><h1>' + E(nome(x)) + '</h1><p>A abrir…</p></div></div></div>';
    try { X16.subscribe(); } catch (e) { }
    modelo(x).then(M => { if (eu === vez && view === 'home') desenhar(M, anima); });
  }
  addEventListener('resize', (() => { let t = 0, w = innerWidth; return () => { if (Math.abs(innerWidth - w) < 24) return; w = innerWidth; clearTimeout(t); t = setTimeout(() => { if (view === 'home' && ultimoM) desenhar(ultimoM, false); }, 160); }; })());

  /* ---------- Praticar ---------- */
  function praticar() {
    const el = document.getElementById('v-pratica'), x = id(); if (!el) return; const c = cor(x);
    const pinta = M => { if (view !== 'pratica' || !el) return; const cart = (peca, titulo, texto, a, selo) => pxCartao({ peca, titulo, texto, attr: 'data-fp="' + a + '"', cor: c, selo: selo || '' });
      let L; if (x === 'mat') { const w = weakTypes(6).length, r = reviewDue().length; let k = ''; try { k = X10.tileInfo(); } catch (e) { } L = [['ficha', 'Simulação do teste', '14 perguntas, pela ordem do teste', 'm:sim'], ['renovar', 'Rever os erros', r ? 'O que erraste, no dia certo' : 'Nada para rever hoje', 'm:rev', r || ''], ['alvo', 'Pontos fracos', w ? 'Os tipos em que acertas menos' : 'Nenhum neste momento', 'm:weak', w || ''], ['matematica', 'Misturado', 'Um pouco de cada tema', 'm:mix'], ['cartoes', 'Cartões de memória', k, 'fc'], ['texto', 'Fichas de treino', 'Como as do professor', 't:fic'], ['lupa', 'Encontra o erro', 'Descobre onde a conta falhou', 't:err'], ['calendario', 'Modo exame', 'Com tempo, como no teste', 't:exam']]; }
      else L = [['ficha', 'Teste', '10 perguntas deste ano', 'd:teste'], ['renovar', 'Rever os erros', M && M.rever ? 'O que falhaste, no dia certo' : 'Nada para rever hoje', 'd:rev', M && M.rever || ''], ['cartoes', 'Cartões de memória', 'Uma palavra em falta de cada vez', 'd:cards', M && M.cartoes || '']].concat(M && M.apagar ? [['ampulheta', 'Relembrar', 'Conceitos que estão a desvanecer', 'd:mem', M.apagar]] : [], x === 'ingles' ? [['som', 'Ouvir', 'Ouves o texto e respondes', 'd:ouvir']] : [], [['trofeu', 'Duelo', 'Desafia um colega', 'duelo']]);
      { const n = DESAFIOS.porFazer(x); L.push(['ideia', 'Casos', 'Uma situação real para resolveres com a matéria', 'casos', n || '']); }
      const meta = ME.goal || 15, td = HIST.find(d => d.date === today()), Mi = missionsFor((td || { items: [] }).items, (td && td.goal) || meta); let dias = null; try { dias = testDays(); } catch (e) { } const W = weekData(), wm = Math.max(meta, ...W.map(w => w.n));
      // 7.0: as fichas, o glossário e as fórmulas estão em «Aprender»; o mês, o objetivo, os pontos e a loja estão em Perfil → Progresso
      const T = [['foc', 'ampulheta', 'Modo foco']].concat(x === 'mat' ? [['plan', 'foguetao', 'Plano até ao teste'], ['dom', 'alvo', 'Mapa de domínio'], ['calc', 'calculadora', 'Calculadora']] : []);
      el.innerHTML = '<div class="pagehead"><h1>Praticar ' + E(curto(x)) + '</h1><p class="muted">Escolhe como queres treinar hoje.</p></div><div class="pxks dois">' + L.map(l => cart(l[0], l[1], l[2], l[3], l[4] ? String(l[4]) : '')).join('') + '</div>'
        + '<div class="fp"><section class="card"><div class="cardh"><h2>Missões de hoje</h2><span>' + Mi.filter(m => m.done).length + ' de 3</span></div><div class="missions">' + Mi.map(m => '<div class="mis' + (m.done ? ' done' : '') + '"><span class="mi">' + (m.done ? IC.check : IC[m.ic]) + '</span><div><b>' + E(m.n) + '</b><div class="bar"><i class="' + (m.done ? 'ok' : '') + '" style="width:' + Math.round(m.p / m.m * 100) + '%"></i></div></div><span class="rw">' + (m.done ? '+20 XP' : m.p + '/' + m.m) + '</span></div>').join('') + '</div></section>'
        + (T.length === 1 ? '<button type="button" class="fc-guard" data-fp="t:foc">' + pxPeca('ampulheta', 52) + '<span><b>Modo foco</b><small>25 minutos só para isto, com pausa no fim</small></span>' + pxIco('seguinte', 18) + '</button>' : '<section class="card"><div class="cardh"><h2>Para te organizares</h2></div><div class="fp-t">' + T.map(t => '<button type="button" data-fp="t:' + t[0] + '">' + pxPeca(t[1], 44) + '<span>' + t[2] + '</span></button>').join('') + '</div></section>')
        + '<section class="card"><div class="cardh"><h2>Esta semana</h2><span>' + pl(W.reduce((n, w) => n + w.n, 0), 'exercício', 'exercícios') + '</span></div><div class="week">' + W.map(w => '<div><em>' + (w.n || '') + '</em><i class="' + (w.n ? 'on' : '') + (w.today ? ' today' : '') + '" style="height:' + Math.max(4, Math.round(w.n / wm * 86)) + 'px"></i><span>' + w.lab + '</span></div>').join('') + '</div></section>'
        + '<button type="button" class="fc-guard" data-fp="data">' + pxPeca('calendario', 52) + '<span><b>' + (dias === null ? 'Quando é o próximo teste?' : dias === 0 ? 'O teste é hoje' : dias === 1 ? 'O teste é amanhã' : 'Teste daqui a ' + dias + ' dias') + '</b><small>' + (dias === null ? 'Marca a data e o Nex diz-te o que treinar' : 'Toca para mudar a data') + '</small></span>' + pxIco('seguinte', 18) + '</button></div>';
      el.querySelectorAll('[data-fp]').forEach(b => b.onclick = () => { const [t, a] = b.dataset.fp.split(':'); if (t === 'casos') DESAFIOS.abrir(x); else if (t === 'm') startSess(a); else if (t === 'd') XD.fazer(x, a); else if (t === 't') X11.tool(a); else if (t === 'fc') X10.open(); else if (t === 'duelo') { commTab = 'rank'; go('comm'); } else if (t === 'data') { profTab = 'edit'; go('profile'); } }); };
    if (!ultimoM || ultimoM.id !== x) el.innerHTML = '<div class="pagehead"><h1>Praticar ' + E(curto(x)) + '</h1></div>'; else pinta(ultimoM);
    Promise.all([modelo(x), DESAFIOS.carregar(x).catch(() => null)]).then(([M]) => { if (M) ultimoM = M; pinta(M); });
  }

  /* ---------- Matérias: a que está em foco e as guardadas ---------- */
  function materias() {
    const el = document.getElementById('v-study'), x = id(), f = feitas(x);
    el.innerHTML = '<div class="pagehead"><h1>Matérias</h1><p class="muted">Tens uma à frente. As outras ficam aqui guardadas, com o que já fizeste.</p></div>'
      + '<div class="fs-topo"><button type="button" class="fc-capa fs-foco" style="--xd:' + cor(x) + '" data-mt="' + x + '">' + pxCapa(x, { auto: true }) + '<span class="fc-txt"><span class="fs-e">À tua frente</span><span class="fs-n">' + E(nome(x)) + '</span><span class="fs-l">' + (f ? pl(f, 'conceito feito', 'conceitos feitos') : 'Por começar') + '</span></span></button><div class="fs-sobre"><p class="fm-g">' + E(SOBRE[x][0]) + '</p><ul class="fm-lin">' + SOBRE[x][1].map(l => '<li>' + pxPeca(l[0], 44) + '<span>' + E(l[1]) + '</span></li>').join('') + '</ul><button type="button" class="btn" data-anuncio="' + x + '" data-som="capa">' + pxIco('tocar', 16, true) + ' Ver anúncio</button></div></div>'
      + '<h2 class="fs-h">Guardadas</h2><div class="pxks dois">' + IDS.filter(y => y !== x).map(y => { const n = feitas(y); return pxCartao({ capa: y, titulo: nome(y), texto: SOBRE[y][0], attr: 'data-mt="' + y + '" data-som="abrir"', cor: cor(y), fim: n ? pl(n, 'conceito feito', 'conceitos feitos') : 'Por começar' }); }).join('') + '</div>';
    el.querySelector('[data-anuncio]').onclick = () => anuncio(x); el.querySelectorAll('[data-mt]').forEach(b => b.onclick = () => b.dataset.mt === x ? go('home') : folha(b.dataset.mt));
  }
  function folha(x) {
    const s = X11.sheet(nome(x), '<div style="--xd:' + cor(x) + '"><div class="fm-capa">' + pxCapa(x, { sizes: '(max-width:760px) 92vw, 560px' }) + '<button type="button" id="fm-v" aria-label="Ver o anúncio de ' + E(nome(x)) + '" data-som="capa">' + pxIco('tocar', 30, true) + '</button></div><p class="fm-g">' + E(SOBRE[x][0]) + '</p><ul class="fm-lin">' + SOBRE[x][1].map(l => '<li>' + pxPeca(l[0], 38) + '<span>' + E(l[1]) + '</span></li>').join('') + '</ul><div class="fm-acts"><button type="button" class="x8p l w" id="fm-ok" data-som="">Estudar ' + E(curto(x)) + '</button><button type="button" class="x8p gh w" id="fm-ver">Só espreitar o trilho</button></div></div>');
    s.sh.querySelector('#fm-v').onclick = () => anuncio(x); s.sh.querySelector('#fm-ver').onclick = () => { s.close(); abrirTudo(x); };
    s.sh.querySelector('#fm-ok').onclick = e => { pxSom('subir'); pxEstilhacosDe(e.currentTarget, 26); s.close(); mudar(x); };
  }
  const anuncio = (x, fim) => pxVideo({ nome: 'materia-' + x, titulo: 'Anúncio de ' + nome(x), dois: true, fim });
  function mudar(x, ano, fica) {
    põe('x30-foco', x); try { const g = estudoGet() || {}, d = new Set(g.disc || []); d.add(x); const a = ano || g.ano; if (a) põe('x25-estudo', JSON.stringify(Object.assign({}, g, { ano: a, disc: [...d] }))); } catch (e) { }
    if (ano && x !== 'mat') XD.mudarAno(x, ano); ultimoM = null; desenhado = ''; if (fica === 'aprender') AULAS.abrirIndice(x); else go(fica || 'home');
  }

  document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-foco6]'); if (b) { pxEstilhacosDe(b, 22); mudar(b.getAttribute('data-foco6')); } });

  /* ---------- escolher a matéria ---------- */
  function escolher(o) {
    if (document.querySelector('.fe')) return; const antes = document.activeElement, at = id(), d = document.createElement('div'); d.className = 'fe'; d.setAttribute('role', 'dialog'); d.setAttribute('aria-modal', 'true'); d.setAttribute('aria-labelledby', 'fe-t'); let sel = at;
    const fecha = f => { document.removeEventListener('keydown', tecla, true); d.classList.add('fora'); setTimeout(() => d.remove(), 300); if (antes && antes.isConnected && !f) antes.focus({ preventScroll: true }); if (f) f(); };
    const tecla = e => { if (e.key === 'Escape' && !o.primeira) { e.preventDefault(); e.stopPropagation(); fecha(); } if (e.key === 'Tab') { const l = [...d.querySelectorAll('button')].filter(b => b.offsetWidth), i = l.indexOf(document.activeElement); if (e.shiftKey ? i <= 0 : i === l.length - 1) { e.preventDefault(); l[e.shiftKey ? l.length - 1 : 0].focus(); } } };
    const passo1 = () => {
      const L = [at, ...IDS.filter(x => x !== at)];
      d.innerHTML = '<div class="fe-luz"></div>' + (o.primeira ? '' : '<button type="button" class="fe-x" aria-label="Fechar">' + pxIco('fechar', 20) + '</button>') + '<header><h1 id="fe-t">' + (o.primeira ? 'O que te interessa mais?' : 'Mudar de matéria') + '</h1><p>' + (o.primeira ? 'Escolhe uma matéria. Só essa fica à tua frente; as outras ficam guardadas e podes trocar quando quiseres.' : 'O que já fizeste em cada uma fica guardado.') + '</p></header><div class="fe-fila" role="radiogroup" aria-label="Matérias">' + L.map(x => '<button type="button" class="fe-c" role="radio" aria-checked="false" data-x="' + x + '" data-som="escolher"><img src="' + pxCapaSrc(x, 'v') + '" width="840" height="945" alt=""><span>' + E(nome(x)) + '<small>' + E(SOBRE[x][0]) + '</small></span></button>').join('') + '</div><div class="fe-pe"><div class="fe-pts" aria-hidden="true">' + L.map(() => '<i></i>').join('') + '</div><button type="button" class="fc-go" data-som=""></button></div>';
      const f = d.querySelector('.fe-fila'), C = [...d.querySelectorAll('.fe-c')], P = [...d.querySelectorAll('.fe-pts i')], b = d.querySelector('.fc-go'), grelha = () => getComputedStyle(f).display === 'grid';
      const marca = (x, som) => { if (som && x !== sel) pxSom('menu'); sel = x; C.forEach((c, i) => { const on = c.dataset.x === x; c.classList.toggle('on', on); c.setAttribute('aria-checked', String(on)); c.tabIndex = on || grelha() ? 0 : -1; P[i].classList.toggle('on', on); }); d.style.setProperty('--xd', cor(x)); b.textContent = 'Escolher ' + curto(x); };
      let q = 0; f.addEventListener('scroll', () => { if (grelha()) return; cancelAnimationFrame(q); q = requestAnimationFrame(() => { const m = f.scrollLeft + f.clientWidth / 2; let k = C[0]; C.forEach(c => { if (Math.abs(c.offsetLeft + c.offsetWidth / 2 - m) < Math.abs(k.offsetLeft + k.offsetWidth / 2 - m)) k = c; }); if (k.dataset.x !== sel) marca(k.dataset.x, true); }); }, { passive: true });
      C.forEach(c => c.onclick = () => { if (c.dataset.x === sel && !grelha()) { b.click(); return; } marca(c.dataset.x); if (!grelha()) f.scrollTo({ left: c.offsetLeft + c.offsetWidth / 2 - f.clientWidth / 2, behavior: pxCalmo() ? 'auto' : 'smooth' }); });
      f.addEventListener('keydown', e => { const p = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]; if (!p) return; e.preventDefault(); const i = C.findIndex(c => c.dataset.x === sel), c = C[(i + p + C.length) % C.length]; c.click(); c.focus({ preventScroll: !grelha() }); });
      marca(at); const x = d.querySelector('.fe-x'); if (x) x.onclick = () => fecha();
      b.onclick = () => { pxSom('subir'); pxEstilhacosDe(b, 30); const g = estudoGet(); if (sel === 'mat' || sel === 'psicologia' || (g && g.ano)) fecha(() => mudar(sel, null, o.fica)); else passo2(); };
      setTimeout(() => { const c = C.find(y => y.dataset.x === sel); if (c && document.activeElement !== c) c.focus({ preventScroll: true }); }, 60);
    };
    const passo2 = () => { d.innerHTML = '<div class="fe-luz"></div><header><h1 id="fe-t">Em que ano estás?</h1><p>' + E(nome(sel)) + ' começa logo na matéria do teu ano.</p></header><div class="fe-anos">' + [10, 11, 12].map(a => '<button type="button" data-a="' + a + '" data-som="">' + a + '.º ano</button>').join('') + '</div>'; d.querySelectorAll('[data-a]').forEach(b => b.onclick = () => { pxSom('subir'); pxEstilhacosDe(b, 26); fecha(() => mudar(sel, +b.dataset.a, o.fica)); }); d.querySelector('[data-a]').focus({ preventScroll: true }); };
    document.body.appendChild(d); document.addEventListener('keydown', tecla, true); passo1();
  }

  /* ---------- durante um exercício: ecrã limpo e o Nex a andar por cima da barra ----------
     O menu sai do ecrã no telemóvel. O Nex avança com cada pergunta, salta quando se acerta e fica triste quando se falha. */
  let comp = null, cx = -1; const barra = () => document.querySelector(view === 'play' ? '#v-play .segs' : '#v-disc .xdbar');
  function sessao() {
    const d = view === 'disc' && window.XD ? XD.emSessao() : null, m = view === 'play' && st.sess ? { i: st.sess.i, n: st.sess.list.length, combo: st.sess.combo || 0 } : null, s = d && !d.fim ? d : m; document.body.classList.toggle('sessao', !!s);
    if (!s) { if (comp) comp.el.classList.add('fora'); cx = -1; return; } const b = barra(); if (!b) return;
    if (!comp) { const el = document.createElement('div'); el.className = 'cp'; el.setAttribute('aria-hidden', 'true'); el.innerHTML = pxNex('normal', 76); document.body.appendChild(el); comp = { el, nex: null }; pxNexVivo(el.firstChild, { toque: false, sombra: false, olhar: false, vida: ['cara_pisca', 'cara_alegre', 'cara_concentrado', 'espreita'] }).then(n => { comp.nex = n; }); }
    const r = b.getBoundingClientRect(), x = r.left + (s.i + .5) / s.n * r.width - 38, y = r.top - 62; comp.el.classList.toggle('fora', r.top < 30 || r.width < 40); comp.el.style.transform = 'translate(' + Math.round(x) + 'px,' + Math.round(y) + 'px)'; if (cx >= 0 && x - cx > 4 && comp.nex) comp.nex.andar(620); cx = x;
  }
  let pedido = 0; const vigia = () => { if (!pedido) pedido = requestAnimationFrame(() => { pedido = 0; try { sessao(); } catch (e) { } }); };
  { const alvo = document.getElementById('conteudo'); if (alvo) new MutationObserver(vigia).observe(alvo, { childList: true, subtree: true, attributes: true, attributeFilter: ['hidden'] }); addEventListener('scroll', vigia, { passive: true }); addEventListener('resize', vigia); }
  addEventListener('px-reage', e => { const ok = e.detail !== 'errado', s = (view === 'disc' && window.XD && XD.emSessao()) || (st.sess || {}); if (comp && comp.nex) { const c = s.combo || 0, l = !ok ? ['triste', 'talvez', 'pensa'] : c >= 5 ? ['sobe', 'gira'] : c >= 2 ? ['festeja', 'consegui'] : ['salta', 'polegar', 'sim']; comp.nex.fazer(l[Math.floor(Math.random() * l.length)]); }
    if (e.detail === 'certo') setTimeout(() => { const o = document.querySelector('#v-disc .xdopt.ok,#v-disc .xdvf .ok,#v-play .opt.ok'); if (o) pxEstilhacosDe(o, 18, ['#38E4B2', '#FFFFFF', '#7FDDFF', '#FFC63A']); }, 40); });

  /* ---------- a primeira vez: o vídeo e a escolha ---------- */
  const boasVindas = fim => pxVideo({ nome: 'boas-vindas', titulo: 'Bem-vindo à PRONEX', dois: true, leve: true, saltar: 'Passar à frente', fim });
  function chegada(vezes) {
    if (typeof hasProfile === 'undefined' || !hasProfile || document.querySelector('#x8onb,.pxt,.fe,.pxs')) return; const morada = /^#(disciplina|aula|procurar|ranking|turma|nex)/.test(location.hash);
    if (morada || view === 'play') return; let u = null; try { if (allItems().length) u = ultima(); } catch (e) { }
    if (u && !escolhida()) { põe('x30-foco', u); põe('x30-video', '1'); if (view === 'home') hoje(); return; }   // 8.3: já estudou noutro aparelho: não vê outra vez o vídeo nem a escolha
    if (!escolhida() && !vezes && typeof fbUser !== 'undefined' && fbUser && navigator.onLine) { setTimeout(() => chegada(1), 2600); return; }   // dá tempo ao histórico da conta para chegar
    const seguir = () => { if (!escolhida()) escolher({ primeira: true }); };
    if (lê('x30-video') !== '1') { põe('x30-video', '1'); boasVindas(seguir); } else seguir();
  }
  /* Definições: o som, o vídeo de boas-vindas e a matéria em foco */
  function definicoes() {
    const el = document.getElementById('v-profile'); if (!el || typeof profTab === 'undefined' || profTab !== 'defs' || el.querySelector('#fd')) return; const c = el.querySelector('.x8card'); if (!c) return;
    c.insertAdjacentHTML('beforebegin', '<div class="x8card" id="fd"><h3 aria-level="2">A tua app</h3><label class="x8row"><div><b>Sons</b><span>Botões, respostas e vídeos</span></div><input type="checkbox" class="x11sw" id="fd-som"' + (pxSomLigado() ? ' checked' : '') + '></label><div class="x8row"><div><b>Matéria à frente</b><span>' + E(nome(id())) + '</span></div><button type="button" class="btn" id="fd-mat">Mudar</button></div><div class="x8row"><div><b>Vídeo de boas-vindas</b><span>O que há na PRONEX, num minuto</span></div><button type="button" class="btn" id="fd-vid" data-som="capa">Ver</button></div></div>');
    el.querySelector('#fd').insertAdjacentHTML('afterend', SUG.cartao()); SUG.ligarCartao(el, () => refresh());
    el.querySelector('#fd-som').onchange = e => pxSomMudar(e.target.checked); el.querySelector('#fd-mat').onclick = () => escolher({}); el.querySelector('#fd-vid').onclick = () => boasVindas();
  }
  /* Perfil → Progresso: o mês, o objetivo, os pontos e a loja (até à 6.2 estavam em Praticar) */
  function atalhos() {
    const el = document.getElementById('v-profile'); if (!el || typeof profTab === 'undefined' || profTab !== 'stats' || el.querySelector('#fp-at')) return;
    const T = [['ret', 'trofeu', 'O teu mês'], ['goal', 'feito', 'O meu objetivo'], ['pts', 'xp', 'Os teus pontos'], ['loja', 'moeda', 'Loja do Nex']], rep = el.querySelector('.x39rep');
    const h = '<section class="card" id="fp-at"><div class="cardh"><h2>Atalhos</h2></div><div class="fp-t">' + T.map(t => '<button type="button" data-at="' + t[0] + '">' + pxPeca(t[1], 44) + '<span>' + t[2] + '</span></button>').join('') + '</div></section>';
    if (rep) rep.insertAdjacentHTML('beforebegin', h); else el.insertAdjacentHTML('beforeend', h); el.querySelectorAll('[data-at]').forEach(b => b.onclick = () => b.dataset.at === 'loja' ? X12.shop() : X11.tool(b.dataset.at));
  }
  if (typeof renderProfile === 'function') { const _rp = renderProfile; renderProfile = function () { const r = _rp.apply(this, arguments); try { definicoes(); atalhos(); } catch (e) { } return r; }; }
  const resumo = () => { const M = ultimoM; return M ? { id: M.id, nome: M.nome, cor: M.cor, feitos: M.feitos, total: M.total, seg: M.seg ? M.seg.lab : '', ja: !!(M.feitos || (M.seg && M.seg.meio)) } : { id: id(), nome: nome(id()), cor: cor(id()) }; };
  return { id, IDS, nome, curto, cor, SOBRE, modelo, hoje, praticar, materias, folha, anuncio, mudar, escolher, chegada, boasVindas, resumo, escolhida };
})();
renderHome = FOCO.hoje; renderStudy = FOCO.materias; function renderPratica() { FOCO.praticar(); }
/* este é o último script: o primeiro ecrã já foi pedido antes de estas funções existirem, por isso desenha-se agora, sem esperar pela rede */
try { if (hasProfile && /^(home|aprender|pratica|study|profile)$/.test(view)) refresh(); } catch (e) { }
