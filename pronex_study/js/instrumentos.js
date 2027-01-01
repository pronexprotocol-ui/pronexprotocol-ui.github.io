/* Pronex_Study · instrumentos.js (9.5) — pedido do Kaizer de 27-12-2026: todas as matérias com a mesma estrutura de ajuda, cada uma com a sua ferramenta.
     A barra de um exercício é sempre: Pista · Matéria · Fichas (em Matemática, Fórmula) · a ferramenta da matéria · Rascunho.
     «Para consultar», em Aprender, tem as mesmas: a ferramenta, Rascunho, Fichas e o Nex.
   Cada ferramenta está num ficheiro de js/instr/, que só se descarrega quando se abre. O ficheiro regista-se em INSTR_F[matéria] = function (el, E) e desenha dentro de «el».
   Para juntar uma: uma linha em T e um ficheiro. */
window.INSTR_F = window.INSTR_F || {};
const INSTR = (() => {
  'use strict';
  const T = {
    mat: ['Calculadora', 'calculadora', 'Contas com os passos à vista'],
    filosofia: ['Testar argumento', 'cartoes', 'Escreves as frases e vês se a conclusão se segue delas', 'argumento'],
    portugues: ['Verbos e funções', 'texto', 'Conjuga um verbo e descobre a função de um grupo de palavras', 'verbos,portugues'],
    ingles: ['Dicionário', 'livro', 'O que quer dizer cada palavra, em inglês e em português', 'ingles'],
    falar: ['Falar inglês', 'megafone', 'Gravas a tua voz e comparas com o modelo', 'falar'],   // 9.6: não é de uma matéria; abre-se em Praticar, em Inglês
    desenho: ['Folha de desenho', 'quadro', 'Desenha com guias de perspetiva, proporção e terços', 'desenho'],
    teologia: ['Citações da Bíblia', 'marcador', 'Passagens por tema, com o que querem dizer', 'biblia'],
    modelacao3d: ['Peça para mexer', 'modelacao3d', 'Vértices, arestas e faces numa peça que roda', 'modelo3d'],
    python: ['Linha de código', 'python', 'Escreve Python e vê logo o resultado', 'consola'],
    psicologia: ['Cérebro e mente', 'ideia', 'O cérebro, o neurónio, a memória e o condicionamento', 'psicologia'],
    hca: ['Ver os estilos', 'mapa', 'Cada estilo desenhado, com datas e o que o distingue', 'artes'] };
  const E = s => esc(String(s == null ? '' : s)), ficou = {};
  const carrega = f => f.split(',').reduce((p, x) => p.then(() => ficou[x] || (ficou[x] = new Promise((ok, mal) => { const s = document.createElement('script'); s.src = 'js/instr/' + x + '.js' + ((document.querySelector('script[src*="instrumentos.js"]') || { src: '' }).src.match(/\?.*$/) || [''])[0]; s.onload = ok; s.onerror = () => { delete ficou[x]; s.remove(); mal(new Error(x)); }; document.head.appendChild(s); }))), Promise.resolve());
  function ferramenta(d) {
    const t = T[d]; if (!t) return; pxSom('abrir');
    if (d === 'mat') { if (view === 'play' && document.getElementById('playgrid')) openPanel('calc'); else X11.tool('calc'); return; }
    const s = X11.sheet(E(t[0]), '<div class="ins ins-' + d + '" style="--k:' + pxCorDe(d) + '"><div class="pxcarga" role="status"><i></i></div></div>', { wide: true }), el = s.sh.querySelector('.ins');
    const vai = () => carrega(t[3]).then(() => { if (el.isConnected) { el.innerHTML = ''; window.INSTR_F[d](el, E); } }).catch(() => { if (!el.isConnected) return; el.innerHTML = '<div class="vazio">' + pxPeca('nuvem', 130) + '<b>Sem ligação</b><p class="muted">Liga-te à internet uma vez. Depois esta ferramenta fica guardada no aparelho.</p><button type="button" class="btn pri">Tentar outra vez</button></div>'; el.querySelector('button').onclick = vai; }); vai();
  }
  /* ---------- a prova simulada (9.8): js/instr/prova.js e disc/prova_<matéria>.json, que só se descarregam quando se abre ---------- */
  const PROVAS = { hca: ['hca-1', 'Prova simulada', '15 itens em 120 minutos, como no exame 724'] };
  // o que já se fez, para o cartão: a prova a meio ou o último resultado
  const provaSelo = d => { if (!PROVAS[d]) return ''; try { const T = JSON.parse(localStorage.getItem('x98-prova')) || {}, u = fbUser && !fbUser.isAnonymous && uid ? uid : '-', m = Object.assign({}, (T['-'] || {})[PROVAS[d][0]], (T[u] || {})[PROVAS[d][0]]); return m.a ? 'A meio' : (m.f || [])[0] ? 'Última: ' + m.f[0].pts + ' em 200' : ''; } catch (e) { return ''; } };
  let provaVem = false; function prova(d) { if (!PROVAS[d] || provaVem) return; provaVem = true; pxSom('abrir'); toast('A abrir a prova…'); carrega('prova').then(() => window.PROVA.abrir(d)).catch(() => toast('A prova não chegou. Liga-te à internet e toca outra vez.')).then(() => { provaVem = false; }); }
  /* ---------- rascunho: igual em todas as matérias; em Matemática continua a ser o do painel, que se guarda com o exercício ---------- */
  const folhas = {}; let ultima = 'livre';
  function rascunho(chave) {
    if (view === 'play' && document.getElementById('playgrid')) { openPanel('pad'); return; }
    const k = ultima = String(chave || 'livre'), F = folhas[k] = folhas[k] || { t: [], n: '' }; let cor = 0, atual = null; pxSom('abrir');
    const s = X11.sheet('Rascunho', '<div class="ins ins-ras"><canvas aria-label="Folha de rascunho: desenha com o dedo ou com o rato"></canvas><div class="ins-b" role="group" aria-label="Lápis"><button type="button" data-c="0" aria-pressed="true">Escuro</button><button type="button" data-c="1" aria-pressed="false">Azul</button><button type="button" data-c="2" aria-pressed="false">Coral</button><button type="button" data-a="desfaz">Desfazer</button><button type="button" data-a="limpa">Limpar</button></div><label class="ins-l">Notas<textarea rows="3" placeholder="Escreve aqui o que quiseres guardar enquanto resolves"></textarea></label></div>', { wide: true });
    const el = s.sh.querySelector('.ins'), cv = el.querySelector('canvas'), g = cv.getContext('2d'), CORES = ['#0A0F2C', '#2F49E8', '#E2573F'], nt = el.querySelector('textarea'); nt.value = F.n; nt.oninput = () => { F.n = nt.value; };
    const pinta = () => { const w = cv.clientWidth, h = cv.clientHeight, D = Math.min(2, devicePixelRatio || 1); if (cv.width !== Math.round(w * D)) { cv.width = Math.round(w * D); cv.height = Math.round(h * D); } g.setTransform(D, 0, 0, D, 0, 0); g.clearRect(0, 0, w, h); g.lineCap = g.lineJoin = 'round'; g.lineWidth = 3; F.t.forEach(l => { g.strokeStyle = CORES[l.c]; g.beginPath(); l.p.forEach((q, i) => g[i ? 'lineTo' : 'moveTo'](q[0], q[1])); if (l.p.length === 1) g.lineTo(l.p[0][0] + .1, l.p[0][1]); g.stroke(); }); };
    const onde = e => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
    cv.onpointerdown = e => { cv.setPointerCapture(e.pointerId); atual = { c: cor, p: [onde(e)] }; F.t.push(atual); pinta(); }; cv.onpointermove = e => { if (atual) { (e.getCoalescedEvents ? e.getCoalescedEvents() : [e]).forEach(x => atual.p.push(onde(x))); pinta(); } }; cv.onpointerup = cv.onpointercancel = () => { atual = null; };
    el.querySelectorAll('[data-c]').forEach(b => b.onclick = () => { cor = +b.dataset.c; el.querySelectorAll('[data-c]').forEach(x => x.setAttribute('aria-pressed', x === b)); });
    el.querySelector('[data-a=desfaz]').onclick = () => { F.t.pop(); pinta(); }; el.querySelector('[data-a=limpa]').onclick = () => { F.t.length = 0; pinta(); }; requestAnimationFrame(pinta); new ResizeObserver(pinta).observe(cv);
  }
  function fichas(d, modId) { pxSom('abrir'); if (d === 'mat') { if (view === 'play' && document.getElementById('playgrid')) openPanel('help'); else { modTab = 'form'; go('module'); } return; } XD.load(d).then(j => XD.openTools(XD.DISC.find(x => x.id === d), j, modId)); }
  /* ---------- a barra ---------- */
  // 9.16: numa fila só; no telemóvel a ferramenta mostra o nome curto, que é sempre um bocado do nome inteiro
  const CURTO = { mat: 'Calculadora', filosofia: 'Argumento', portugues: 'Verbos', ingles: 'Dicionário', desenho: 'Folha', teologia: 'Bíblia', modelacao3d: 'Peça', python: 'Código', psicologia: 'Cérebro', hca: 'Estilos' };
  const b = (a, peca, nome, extra, curto) => '<button type="button" class="aj-b" data-ins="' + a + '"' + (extra || '') + '>' + pxPeca(peca, 34) + (curto && curto !== nome ? '<span class="aj-c">' + curto + '</span><span class="aj-i">' + nome + '</span>' : '<span>' + nome + '</span>') + '</button>';
  const barra = (d, chave, modId) => b('fichas', 'ficha', d === 'mat' ? 'Fórmula' : 'Fichas', ' data-d="' + d + '" data-mod="' + E(modId || '') + '"') + b('ferramenta', T[d][1], T[d][0], ' data-d="' + d + '"', CURTO[d]) + b('rascunho', 'design', 'Rascunho', ' data-chave="' + E(chave || '') + '"');
  document.addEventListener('click', e => { const x = e.target.closest && e.target.closest('[data-ins]'); if (!x) return; const a = x.dataset.ins; if (a === 'ferramenta') ferramenta(x.dataset.d); else if (a === 'rascunho') rascunho(x.dataset.chave); else fichas(x.dataset.d, x.dataset.mod); });
  // para as ferramentas: separadores iguais em todas
  function separa(el, L, abre) { const id = 'is' + Math.random().toString(36).slice(2, 7); el.innerHTML = '<div class="pxs9" role="tablist">' + L.map((x, i) => '<button type="button" role="tab" id="' + id + i + '" aria-selected="' + !i + '">' + x[0] + '</button>').join('') + '</div><div class="ins-c" role="tabpanel"></div>'; const c = el.querySelector('.ins-c'), B = [...el.querySelectorAll('[role=tab]')]; const vai = i => { B.forEach((x, k) => x.setAttribute('aria-selected', k === i)); c.setAttribute('aria-labelledby', id + i); c.innerHTML = ''; L[i][1](c); }; B.forEach((x, i) => { x.onclick = () => { pxSom('toque'); vai(i); }; }); vai(abre || 0); }
  return { T, PROVAS, prova, provaSelo, barra, ferramenta, rascunho, fichas, separa, nome: d => T[d][0], peca: d => T[d][1], frase: d => T[d][2] };
})();
