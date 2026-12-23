/* Pronex_Study · foco.js (8.0)
   Uma matéria de cada vez. A pessoa escolhe a matéria em que está interessada (FOCO) e os ecrãs mostram só essa:
     Início     o passo seguinte dessa matéria, a pergunta do dia, uma ideia e o que há para hoje;
     Praticar   as maneiras de treinar essa matéria;
     Matérias   os cadernos: a matéria em foco e as outras, com o que já se fez em cada uma.
   A escolha fica em «x30-foco» (só o nome da matéria). Trocar de matéria não apaga nem altera progresso nenhum.
   Os objetivos e as ideias estão em sugestoes.js; os casos (pergunta do dia) em desafios.js. */
const FOCO = (() => {
  'use strict';
  const IDS = ['mat', 'filosofia', 'portugues', 'ingles', 'desenho', 'teologia', 'modelacao3d', 'python', 'psicologia', 'hca'];
  /* a frase e as três ideias de cada matéria (folha da matéria e escolha) */
  const SOBRE = {
    mat: ['Muda o método e muda quem é eleito.', ['Eleições e partilhas: Borda, Hondt e Sainte-Laguë', 'Salário, IRS e juros, passo a passo', 'Estatística que se lê num gráfico']],
    filosofia: ['E se nunca tiveste escolha?', ['Livre-arbítrio, Kant e Mill', 'Argumentos que se aguentam de pé', 'Descartes, Hume e a ciência']],
    portugues: ['Um texto diz mais do que parece.', ['De Camões a Pessoa e Saramago', 'Gramática, da palavra à frase', 'Treino para o exame 639']],
    ingles: ['How far can your English go?', ['Do B1 ao B2, tema a tema', 'Ler, ouvir e escrever', 'Treino para o exame 550']],
    desenho: ['Ver é o primeiro traço.', ['Luz, volume e espaço', 'Cor, perspetiva e figura humana', 'Desenhas no ecrã ou no papel']],
    teologia: ['De onde vem o sentido da vida?', ['Antigo e Novo Testamento', 'Fé, ética e sociedade', 'Fé, razão e ciência']],
    modelacao3d: ['Tudo começa num cubo.', ['Modelar, iluminar e animar', 'Tarefas práticas no Blender', 'Do Blender ao motor de jogo']],
    python: ['Escreve, executa e vê acontecer.', ['Decisões, ciclos e funções', 'O código corre no teu aparelho', 'Ficheiros, dados e um projeto teu']],
    psicologia: ['Porque é que fazes o que fazes?', ['Cérebro, emoção e memória', 'Como aprendes e como cresces', 'E as cadeiras da licenciatura']],
    hca: ['Cada época deixou uma pista.', ['Antiguidade clássica e Idade Média', 'Idade Moderna e século XIX', 'Dos séculos XX e XXI à arte digital']]
  };
  const lê = k => { try { return localStorage.getItem(k); } catch (e) { return null; } }, põe = (k, v) => { try { localStorage.setItem(k, v); } catch (e) { } };
  const E = s => esc(s), D = id => (window.XD ? XD.DISC.find(d => d.id === id) : null);
  const nome = id => id === 'mat' ? 'Matemática' : id === 'teologia' ? 'EMR (evangélica)' : (D(id) || {}).n || (PXD[id] || [])[1] || id, curto = id => id === 'hca' ? 'HCA' : id === 'teologia' ? 'EMR' : nome(id);
  const cor = id => PXCOR[id] || PXCOR.mat;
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
  const abrirTudo = x => AULAS.abrirIndice(x);   // todos os tópicos de uma matéria: é o mesmo índice de «Aprender»

  /* ---------- Início ---------- */
  let ultimoM = null, desenhado = '';
  const saud = () => { const h = new Date().getHours(); return h < 6 ? 'Boa noite' : h < 12 ? 'Bom dia' : h < 20 ? 'Boa tarde' : 'Boa noite'; };
  const anel = p => '<svg class="an" viewBox="0 0 34 34" aria-hidden="true"><circle cx="17" cy="17" r="14"/><circle cx="17" cy="17" r="14" style="--p:' + Math.min(1, p).toFixed(3) + '"/></svg>';
  const linha = (peca, t, x, a, n) => '<button type="button" class="lin" data-l="' + a + '">' + pxPeca(peca, 56) + '<span><b>' + t + '</b><small>' + x + '</small></span>' + (n ? '<em class="lin-n">' + n + '</em>' : '') + pxIco('seguinte', 18) + '</button>';
  const aulaDe = M => !M.seg ? null : M.id === 'mat' ? AULAS.idMat(M.seg.id) : String(M.seg.id).replace(/~p$/, '');
  // o passo seguinte: retomar o que ficou a meio, ler a explicação ou praticar. Um toque chega para começar
  function passo(M) {
    const sess = st.sess, n = M.seg, d = M.id;
    if (d === 'mat' && sess && sess.list && sess.list.some(([t, k]) => st.ans[K(t, k)] === undefined)) return { t: sess.title, x: 'Ficaste a meio. As respostas que já deste estão guardadas.', b: 'Continuar', f: () => { go('play'); loadPad(); } };
    if (!n) return { t: 'Fizeste tudo o que há aqui', x: 'Um teste curto mostra se ainda está tudo fresco.', b: 'Fazer um teste', f: () => d === 'mat' ? startSess('sim') : XD.fazer(d, 'teste') };
    const a = aulaDe(M), lida = AULAS.lida(d, a), pratica = () => d === 'mat' ? startSess('tipo', n.id) : XD.praticar(d, n.id), ex = pl(n.n, 'exercício', 'exercícios');
    if (!lida && !n.meio) return { t: n.lab, x: 'Lê primeiro a explicação, com um exemplo resolvido. Depois tens ' + ex + '.', b: 'Ler a explicação', f: () => AULAS.abrir(d, a, 'home'), b2: 'Ir já para os exercícios', f2: pratica };
    return { t: n.lab, x: n.meio ? 'Já começaste. São ' + ex + ' ao todo.' : 'Já leste a explicação. Agora são ' + ex + '.', b: n.meio ? 'Continuar' : 'Praticar', f: pratica, b2: 'Rever a explicação', f2: () => AULAS.abrir(d, a, 'home') };
  }
  function desenhar(M) {
    const el = document.getElementById('v-home'); if (!el) return; if (!M) { el.innerHTML = '<div class="card"><h2>Ainda não foi possível abrir ' + E(nome(id())) + '</h2><p class="muted">Liga-te à internet e tenta outra vez. Depois fica disponível sem rede.</p><button type="button" class="btn pri" id="fc-rep">Tentar outra vez</button></div>'; el.querySelector('#fc-rep').onclick = () => hoje(); return; }
    ultimoM = M; let S = { today: 0, streak: 0 }; try { S = stats(); } catch (e) { } const meta = (ME && ME.goal) || 15, P = passo(M), F = (pxResumoDe('freelancer') || {});
    let td = null; try { td = testDays(); } catch (e) { } let inst = ''; try { inst = S.total ? installCardHTML() : ''; } catch (e) { } let bau = ''; try { bau = X12.chestHTML(); } catch (e) { }
    const ti = M.seg ? M.temas.findIndex(t => t.nos.some(n => n.id === M.seg.id)) : -1, L = [];
    if (td !== null && td >= 0 && td <= 21) L.push(linha('calendario', td === 0 ? 'O teste é hoje' : td === 1 ? 'O teste é amanhã' : 'Teste daqui a ' + td + ' dias', 'Uma simulação mostra o que falta rever', 'sim'));
    if (M.rever) L.push(linha('renovar', 'Rever o que erraste', 'Hoje é o dia certo para não esqueceres', 'rev', M.rever));
    if (M.apagar) L.push(linha('ampulheta', 'Relembrar', 'Tópicos que já não vês há algum tempo', 'mem', M.apagar));
    if (M.cartoes) L.push(linha('cartoes', 'Cartões de memória', 'Cerca de ' + Math.max(1, Math.round(M.cartoes / 4)) + ' min', 'cards', M.cartoes));
    if (F.aTratar) L.push(linha('trabalhos', 'Trabalhos à tua espera', 'Propostas, entregas ou respostas por tratar', 'trab', F.aTratar));
    el.innerHTML = '<div class="ini" style="--xd:' + M.cor + '"><div class="ini-t"><p>' + saud() + (ME.nick ? ', ' + E(ME.nick.split(' ')[0]) : '') + '</p><button type="button" class="obj" id="fc-meta" aria-label="Hoje fizeste ' + S.today + ' de ' + meta + ' exercícios. Mudar o objetivo">' + anel(S.today / meta) + S.today + ' de ' + meta + '</button></div>'
      + '<article class="passo"><div class="passo-c">' + pxSinal(M.id, 120, true) + '<button type="button" class="troca" id="fc-troca" aria-haspopup="dialog">Mudar matéria</button></div><div class="passo-t"><div><small>' + E(M.nome) + (ti >= 0 ? ' · ' + E(M.rotulo.toLowerCase()) + ' ' + (ti + 1) + ' de ' + M.temas.length : '') + '</small><h1>' + E(P.t) + '</h1></div><p>' + P.x + '</p><button type="button" class="btn pri" id="fc-go">' + P.b + '</button>' + (P.b2 ? '<button type="button" class="liga" id="fc-go2">' + P.b2 + '</button>' : '') + '</div></article>'
      + '<section class="pdia" id="fc-dia" hidden></section><div class="ini-lado">' + SUG.html(M) + (L.length ? '<section class="bl"><h2>Para hoje</h2><div>' + L.join('') + '</div></section>' : '') + bau + inst + '</div></div>';
    const q = s => el.querySelector(s), x = M.id, mat = x === 'mat'; q('#fc-go').onclick = P.f; if (P.b2) q('#fc-go2').onclick = P.f2; q('#fc-troca').onclick = () => escolher({});
    q('#fc-meta').onclick = () => { profTab = 'edit'; go('profile'); }; const b = q('.x12chest'); if (b) b.onclick = e => X12.openChest(+e.currentTarget.dataset.x12c); try { bindInstall(el); } catch (e) { }
    const A = { sim: () => mat ? startSess('sim') : XD.fazer(x, 'teste'), rev: () => mat ? startSess('rev') : XD.fazer(x, 'rev'), mem: () => XD.fazer(x, 'mem'), cards: () => mat ? X10.open() : XD.fazer(x, 'cards'), trab: () => { location.href = '../pronex_link/#trabalhos'; } }; el.querySelectorAll('[data-l]').forEach(c => c.onclick = A[c.dataset.l]);
    SUG.ligar(el, M, () => desenhar(ultimoM)); DESAFIOS.noInicio(q('#fc-dia'), x); try { resumoDoDia(); SUG.atualizar(); } catch (e) { }
  }
  let vez = 0; function hoje() {
    const x = id(), el = document.getElementById('v-home'); if (!el) return; const eu = ++vez, novo = desenhado !== x || !el.querySelector('.ini'); desenhado = x;
    if (novo) el.innerHTML = '<div class="ini" style="--xd:' + cor(x) + '"><div class="ini-t"><p>' + saud() + '</p></div><article class="passo"><div class="passo-c">' + pxSinal(x, 120, true) + '</div><div class="passo-t"><div><small>' + E(nome(x)) + '</small><h1>A abrir…</h1></div></div></article></div>';
    try { X16.subscribe(); } catch (e) { }
    modelo(x).then(M => { if (eu === vez && view === 'home') desenhar(M); });
  }
  const aulaSeguinte = () => modelo(id()).then(M => { if (M && M.seg) AULAS.abrir(M.id, aulaDe(M), 'home'); else AULAS.abrirIndice(id()); });

  /* ---------- Praticar ---------- */
  function praticar() {
    const el = document.getElementById('v-pratica'), x = id(); if (!el) return; const mat = x === 'mat';
    const pinta = M => { if (view !== 'pratica' || !el) return; const cart = l => pxCartao({ peca: l[0], titulo: l[1], texto: l[2], attr: 'data-fp="' + l[3] + '"', selo: l[4] ? String(l[4]) : '' }), por = DESAFIOS.porFazer(x);
      let L = [['pergunta', 'Casos', 'Uma situação real para resolveres com a matéria', 'casos', por || '']], T;
      if (mat) { const w = weakTypes(6).length, r = reviewDue().length; let k = ''; try { k = X10.tileInfo(); } catch (e) { } L.push(['ficha', 'Simulação do teste', '14 perguntas, pela ordem do teste', 'm:sim'], ['renovar', 'Rever os erros', r ? 'O que erraste, no dia certo' : 'Nada para rever hoje', 'm:rev', r || ''], ['cartoes', 'Cartões de memória', k, 'fc'], ['alvo', 'Pontos fracos', w ? 'Os tipos em que acertas menos' : 'Nenhum neste momento', 'm:weak', w || ''], ['matematica', 'Misturado', 'Um pouco de cada tema', 'm:mix'], ['texto', 'Fichas de treino', 'Como as do professor', 't:fic'], ['lupa', 'Encontra o erro', 'Descobre onde a conta falhou', 't:err'], ['calendario', 'Modo exame', 'Com tempo, como no teste', 't:exam']); T = [['foc', 'ampulheta', 'Modo foco'], ['plan', 'calendario', 'Plano até ao teste'], ['dom', 'barras', 'Mapa de domínio'], ['calc', 'degraus', 'Calculadora']]; }
      else { L.push(['ficha', 'Teste', '10 perguntas deste ano', 'd:teste'], ['renovar', 'Rever os erros', M && M.rever ? 'O que falhaste, no dia certo' : 'Nada para rever hoje', 'd:rev', M && M.rever || ''], ['cartoes', 'Cartões de memória', 'Uma palavra em falta de cada vez', 'd:cards', M && M.cartoes || '']); if (M && M.apagar) L.push(['ampulheta', 'Relembrar', 'Tópicos que já não vês há algum tempo', 'd:mem', M.apagar]); if (x === 'ingles') L.push(['som', 'Ouvir', 'Ouves o texto e respondes', 'd:ouvir']); L.push(['juntos', 'Duelo', 'Desafia um colega', 'duelo']); T = [['foc', 'ampulheta', 'Modo foco']]; }
      const meta = ME.goal || 15, td = HIST.find(d => d.date === today()), Mi = missionsFor((td || { items: [] }).items, (td && td.goal) || meta); let dias = null; try { dias = testDays(); } catch (e) { }
      el.innerHTML = '<div class="pagehead"><h1>Praticar ' + E(curto(x)) + '</h1></div><div class="pxks dois">' + L.map(cart).join('') + '</div>'
        + '<div class="fp"><section class="bl"><header><h2>Missões de hoje</h2><span class="muted">' + Mi.filter(m => m.done).length + ' de 3</span></header><div class="missions">' + Mi.map(m => '<div class="mis' + (m.done ? ' done' : '') + '"><span class="mi">' + (m.done ? IC.check : IC[m.ic]) + '</span><div><b>' + E(m.n) + '</b><div class="bar"><i class="' + (m.done ? 'ok' : '') + '" style="width:' + Math.round(m.p / m.m * 100) + '%"></i></div></div><span class="rw">' + (m.done ? '+20 XP' : m.p + '/' + m.m) + '</span></div>').join('') + '</div></section>'
        + '<section class="bl"><header><h2>Para te organizares</h2></header><div class="fp-t"><button type="button" data-fp="data">' + pxPeca('calendario', 48) + '<span>' + (dias === null ? 'Marcar a data do próximo teste' : dias === 0 ? 'O teste é hoje' : dias === 1 ? 'O teste é amanhã' : 'Teste daqui a ' + dias + ' dias') + '</span></button>' + T.map(t => '<button type="button" data-fp="t:' + t[0] + '">' + pxPeca(t[1], 48) + '<span>' + t[2] + '</span></button>').join('') + '</div></section></div>';
      el.querySelectorAll('[data-fp]').forEach(b => b.onclick = () => { const [t, a] = b.dataset.fp.split(':'); if (t === 'casos') DESAFIOS.abrir(x); else if (t === 'm') startSess(a); else if (t === 'd') XD.fazer(x, a); else if (t === 't') X11.tool(a); else if (t === 'fc') X10.open(); else if (t === 'duelo') { commTab = 'rank'; go('comm'); } else if (t === 'data') { profTab = 'edit'; go('profile'); } }); };
    if (!ultimoM || ultimoM.id !== x) el.innerHTML = '<div class="pagehead"><h1>Praticar ' + E(curto(x)) + '</h1></div>'; else pinta(ultimoM);
    Promise.all([modelo(x), DESAFIOS.carregar(x).catch(() => null)]).then(([M]) => { if (M) ultimoM = M; pinta(M); });
  }

  /* ---------- Matérias: os cadernos ---------- */
  function caderno(x, o) {
    o = o || {}; const f = feitas(x);
    return '<button type="button" class="cad" style="--xd:' + cor(x) + '"' + (o.attr || '') + '><span class="cad-c">' + (o.marca ? '<em>' + o.marca + '</em>' : '') + pxSinal(x, 90, true) + '</span><span><b>' + E(nome(x)) + '</b><small>' + (o.texto || (f ? pl(f, 'tópico feito', 'tópicos feitos') : 'Por começar')) + '</small>' + '</span></button>';
  }
  function materias() {
    const el = document.getElementById('v-study'), x = id(); if (!el) return;
    el.innerHTML = '<div class="pagehead"><h1>Matérias</h1><p class="muted">Estudas uma de cada vez. As outras ficam guardadas, com tudo o que já fizeste.</p></div><div class="cads">' + [x, ...IDS.filter(y => y !== x)].map(y => caderno(y, { attr: ' data-mt="' + y + '"', marca: y === x ? 'A estudar agora' : '' })).join('') + '</div>';
    el.querySelectorAll('[data-mt]').forEach(b => b.onclick = () => folha(b.dataset.mt));
  }
  function folha(x) {
    const eu = x === id(), s = X11.sheet(nome(x), '<div style="--xd:' + cor(x) + '"><div class="fm-t">' + pxSinal(x, 72) + '<p>' + E(SOBRE[x][0]) + '</p></div><ul class="fm-lin">' + SOBRE[x][1].map(l => '<li>' + E(l) + '</li>').join('') + '</ul><div class="fm-acts"><button type="button" class="btn pri" id="fm-ok">' + (eu ? 'Continuar ' : 'Estudar ') + E(curto(x)) + '</button><button type="button" class="btn ghost" id="fm-ver">Ver todos os tópicos</button></div></div>');
    s.sh.querySelector('#fm-ver').onclick = () => { s.close(); abrirTudo(x); }; s.sh.querySelector('#fm-ok').onclick = () => { s.close(); if (eu) go('home'); else mudar(x); };
  }
  function mudar(x, ano, fica) {
    põe('x30-foco', x); try { const g = estudoGet() || {}, d = new Set(g.disc || []); d.add(x); const a = ano || g.ano; if (a) põe('x25-estudo', JSON.stringify(Object.assign({}, g, { ano: a, disc: [...d] }))); } catch (e) { }
    if (ano && x !== 'mat') XD.mudarAno(x, ano); ultimoM = null; desenhado = ''; if (fica === 'aprender') AULAS.abrirIndice(x); else go(fica || 'home');
  }
  document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-foco6]'); if (b) mudar(b.getAttribute('data-foco6')); });

  /* ---------- a primeira vez e «Mudar matéria» ----------
     Primeira vez: o que a pessoa quer conseguir, a matéria e, se for preciso, o ano. Três ecrãs curtos, sem vídeo. */
  function escolher(o) {
    if (document.querySelector('.fe')) return; const antes = document.activeElement, at = id(), d = document.createElement('div'); d.className = 'fe'; d.setAttribute('role', 'dialog'); d.setAttribute('aria-modal', 'true'); d.setAttribute('aria-labelledby', 'fe-t'); let sel = o.primeira ? null : at;
    const fecha = f => { document.removeEventListener('keydown', tecla, true); d.classList.add('fora'); setTimeout(() => d.remove(), 200); if (antes && antes.isConnected && !f) antes.focus({ preventScroll: true }); if (f) f(); };
    const tecla = e => { if (e.key === 'Escape' && !o.primeira) { e.preventDefault(); e.stopPropagation(); fecha(); } if (e.key === 'Tab') { const l = [...d.querySelectorAll('button:not(:disabled)')].filter(b => b.offsetWidth), i = l.indexOf(document.activeElement); if (e.shiftKey ? i <= 0 : i === l.length - 1) { e.preventDefault(); l[e.shiftKey ? l.length - 1 : 0].focus(); } } };
    const ecra = (h, p, dentro, pe) => { d.innerHTML = (o.primeira ? '' : '<button type="button" class="fe-x" aria-label="Fechar">' + pxIco('fechar', 22) + '</button>') + '<div class="fe-q"><header><h1 id="fe-t" tabindex="-1">' + h + '</h1><p>' + p + '</p></header>' + dentro + '</div>' + (pe || ''); const x = d.querySelector('.fe-x'); if (x) x.onclick = () => fecha(); d.scrollTo(0, 0); d.querySelector('#fe-t').focus({ preventScroll: true }); };
    const passoQuer = () => {
      const q = new Set(SUG.quer()); ecra('O que queres conseguir?', 'Escolhe um ou mais. É por aqui que a app decide o que te sugere.', SUG.lista(q), '<div class="fe-pe"><button type="button" class="btn pri" data-ok>Continuar</button></div>');
      const b = d.querySelector('[data-ok]'), v = () => { b.textContent = q.size ? 'Continuar' : 'Passar à frente'; }; SUG.ligarLista(d, q, v); v(); b.onclick = () => { if (q.size) SUG.definir([...q]); passoMateria(); };
    };
    const passoMateria = () => {
      ecra(o.primeira ? 'Por que matéria começas?' : 'Mudar de matéria', o.primeira ? 'Estudas uma de cada vez e trocas quando quiseres.' : 'O que já fizeste em cada uma fica guardado.', '<div class="cads" role="radiogroup" aria-label="Matérias">' + IDS.map(x => caderno(x, { attr: ' role="radio" aria-checked="' + (x === sel) + '" data-x="' + x + '"', texto: o.primeira ? E(SOBRE[x][0]) : '' })).join('') + '</div>');
      d.querySelectorAll('[data-x]').forEach(c => c.onclick = () => { sel = c.dataset.x; d.querySelectorAll('[data-x]').forEach(y => y.setAttribute('aria-checked', String(y === c))); const g = estudoGet(); if (sel === 'mat' || sel === 'psicologia' || (g && g.ano)) fecha(() => mudar(sel, null, o.fica)); else passoAno(); });
    };
    const passoAno = () => { ecra('Em que ano estás?', E(nome(sel)) + ' começa logo na matéria do teu ano.', '<div class="fe-l">' + [10, 11, 12].map(a => '<button type="button" data-a="' + a + '">' + a + '.º ano</button>').join('') + '</div>'); d.querySelectorAll('[data-a]').forEach(b => b.onclick = () => fecha(() => mudar(sel, +b.dataset.a, o.fica))); };
    document.body.appendChild(d); document.addEventListener('keydown', tecla, true); if (o.primeira && !SUG.quer().length) passoQuer(); else passoMateria();
  }

  /* ---------- durante um exercício o ecrã fica só com o exercício ---------- */
  const sessao = () => { const d = view === 'disc' && window.XD ? XD.emSessao() : null; document.body.classList.toggle('sessao', !!((d && !d.fim) || (view === 'play' && st.sess))); };
  let pedido = 0; const vigia = () => { if (!pedido) pedido = requestAnimationFrame(() => { pedido = 0; try { sessao(); } catch (e) { } }); };
  { const alvo = document.getElementById('conteudo'); if (alvo) new MutationObserver(vigia).observe(alvo, { childList: true, subtree: true, attributes: true, attributeFilter: ['hidden'] }); }

  function chegada() {
    if (typeof hasProfile === 'undefined' || !hasProfile || document.querySelector('#x8onb,.pxt,.fe,.pxs')) return; if (/^#(disciplina|aula|procurar|ranking|turma|nex|caso)/.test(location.hash) || view === 'play') return;
    if (!escolhida()) escolher({ primeira: true });
  }
  /* Definições: a matéria, os objetivos, os lembretes e o som */
  function definicoes() {
    const el = document.getElementById('v-profile'); if (!el || typeof profTab === 'undefined' || profTab !== 'defs' || el.querySelector('#fd')) return; const c = el.querySelector('.x8card'); if (!c) return;
    c.insertAdjacentHTML('beforebegin', SUG.cartao() + '<div class="x8card" id="fd"><h3 aria-level="2">A tua app</h3><div class="x8row"><div class="rt"><b>Matéria que estás a estudar</b><span>' + E(nome(id())) + '</span></div><button type="button" class="btn" id="fd-mat">Mudar</button></div><label class="x8row"><div class="rt"><b>Sons</b><span>Só nas respostas e nos avisos</span></div><input type="checkbox" class="x11sw" id="fd-som"' + (pxSomLigado() ? ' checked' : '') + '></label></div>');
    el.querySelector('#fd-som').onchange = e => pxSomMudar(e.target.checked); el.querySelector('#fd-mat').onclick = () => escolher({}); SUG.ligarCartao(el, () => refresh());
  }
  /* Perfil → Progresso: a semana, o mês, o objetivo e os pontos */
  function atalhos() {
    const el = document.getElementById('v-profile'); if (!el || typeof profTab === 'undefined' || profTab !== 'stats' || el.querySelector('#fp-at')) return;
    const T = [['ret', 'calendario', 'O teu mês'], ['goal', 'alvo', 'O meu objetivo'], ['pts', 'xp', 'Os teus pontos'], ['loja', 'moeda', 'Loja de cores']], rep = el.querySelector('.x39rep');
    const h = '<section class="bl" id="fp-at"><h2>Mais sobre ti</h2><div class="fp-t">' + T.map(t => '<button type="button" data-at="' + t[0] + '">' + pxPeca(t[1], 48) + '<span>' + t[2] + '</span></button>').join('') + '</div></section>';
    if (rep) rep.insertAdjacentHTML('beforebegin', h); else el.insertAdjacentHTML('beforeend', h); el.querySelectorAll('[data-at]').forEach(b => b.onclick = () => b.dataset.at === 'loja' ? X12.shop() : X11.tool(b.dataset.at));
  }
  if (typeof renderProfile === 'function') { const _rp = renderProfile; renderProfile = function () { const r = _rp.apply(this, arguments); try { definicoes(); atalhos(); } catch (e) { } return r; }; }
  const resumo = () => { const M = ultimoM; return M ? { id: M.id, nome: M.nome, cor: M.cor, feitos: M.feitos, total: M.total, seg: M.seg ? M.seg.lab : '', ja: !!(M.feitos || (M.seg && M.seg.meio)) } : { id: id(), nome: nome(id()), cor: cor(id()) }; };
  return { id, IDS, nome, curto, cor, SOBRE, modelo, hoje, praticar, materias, folha, mudar, escolher, chegada, resumo, escolhida, aulaSeguinte };
})();
renderHome = FOCO.hoje; renderStudy = FOCO.materias; function renderPratica() { FOCO.praticar(); }
/* um caso partilhado abre-se pela morada: #caso/<matéria>/<id> */
{ const caso = () => { const m = /^#caso\/([a-z0-9]+)\/([a-z0-9-]+)$/.exec(location.hash); if (!m || !FOCO.IDS.includes(m[1])) return; history.replaceState(null, '', location.pathname); DESAFIOS.abrir(m[1], m[2]); }; setTimeout(caso, 0); addEventListener('hashchange', caso); }
/* este é o último script: o primeiro ecrã já foi pedido antes de estas funções existirem, por isso desenha-se agora, sem esperar pela rede */
try { if (hasProfile && /^(home|aprender|pratica|study|profile)$/.test(view)) refresh(); } catch (e) { }
