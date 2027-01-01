/* Pronex_Study · disciplinas novas (1.22)
   Filosofia, Português, Inglês, Desenho A, Teologia, Modelação 3D e Python.
   O conteúdo vem dos manuais e está em disc/<id>.json (formato em .github/pronex/CONTEUDO.md).
   Cada resposta entra no histórico do dia (HIST) como as de Matemática: dá XP, conta para a sequência,
   para as missões, para o ranking e sincroniza entre aparelhos. A chave do exercício é d:<disc>:<id>.

   Tipos de exercício:
   mc / vf    escolha múltipla e verdadeiro/falso
   escrita    resposta por escrito, corrigida por critérios (ideias-chave com sinónimos): está certa quando
              chega ao objetivo da pergunta, seja qual for a forma de escrever
   texto      excerto + perguntas de interpretação
   codigo     Python a correr no próprio aparelho (Pyodide), verificado com testes
   desenho    desenhar no ecrã ou fotografar o desenho em papel + autoavaliação + perguntas de verificação
   tarefa3d   fazer no Blender, enviar captura de ecrã + autoavaliação + perguntas de verificação
   As imagens (desenhos e capturas) ficam só no aparelho. */
(() => {
  'use strict';
  const DISC = [
    { id: 'filosofia', n: 'Filosofia', ic: 'owl', cor: '#B3A2FF', d: 'Perguntas de resposta escrita e escolha múltipla' },
    { id: 'portugues', n: 'Português', ic: 'book', cor: '#FF7A3D', d: 'Gramática, interpretação de texto e escrita' },
    { id: 'ingles', n: 'Inglês', ic: 'globe', cor: '#FFC93C', d: 'Leitura, gramática, vocabulário e escrita (B1–B2)' },
    { id: 'desenho', n: 'Desenho A', ic: 'pen', cor: '#E879C0', d: 'Teoria ao estilo do exame e desenho' },
    { id: 'teologia', n: 'Teologia', ic: 'book', cor: '#7FE7FF', d: 'Escolha múltipla e resposta escrita' },
    { id: 'modelacao3d', n: 'Modelação 3D', ic: 'cube', cor: '#2DD4A0', d: 'Blender: teoria e tarefas práticas com captura' },
    { id: 'python', n: 'Python', ic: 'code', cor: '#4F8CFF', d: 'Escreve código e vê-o a correr aqui' },
    // 1.35: disciplinas novas, escritas a partir dos programas oficiais (sem manual carregado)
    { id: 'psicologia', n: 'Psicologia', ic: 'brain', cor: '#FF8FB1', d: 'O programa do 12.º ano e as cadeiras da licenciatura' },
    { id: 'hca', n: 'História da Cultura e das Artes', curto: 'HCA', ic: 'col', cor: '#F2B45A', d: 'Da Grécia antiga à arte digital' }
  ];
  DISC.forEach(d => { d.cor = PXM[d.id] || d.cor; });   // 9.0: a cor de cada matéria está em comum/pronex.js
  // num aparelho partilhado, o treino a meio e a última nota são só de quem os fez
  const daConta = () => typeof fbUser !== 'undefined' && fbUser && !fbUser.isAnonymous && uid ? String(uid).slice(0, 10) + '|' : '';
  const L = { get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } } };
  const E = s => (typeof esc === 'function' ? esc(s) : String(s == null ? '' : s));
  const T = m => { try { toast(m); } catch (e) { } };
  const CACHE = {};
  const S = { disc: null, sess: null, grp: null, abertos: {} }; // estado da vista: matéria, sessão, ano e temas abertos

  /* ---------- conteúdo ---------- */
  // 1.53: «ver» num tema do separador extra aponta para conceitos do separador do ano; aqui passam a ser o mesmo objeto nos dois sítios
  function verRefs(j) { const ex = j.mapa && j.mapa.extra; if (!ex) return; const by = {};
    (j.mapa.anos || []).forEach(a => (a.temas || []).forEach(t => (t.conceitos || []).forEach(c => { by[c.id] = c; })));
    (ex.temas || []).forEach(t => { if (t.ver) t.conceitos = t.ver.map(id => by[id]).filter(Boolean).concat(t.conceitos || []); }); }
  function load(id) {
    if (CACHE[id]) return Promise.resolve(CACHE[id]);
    setTimeout(() => { try { loadFerr(id).catch(() => { }); } catch (e) { } }, 0); return fetch('disc/' + id + '.json').then(r => { if (!r.ok) throw new Error('http ' + r.status); return r.json(); })
      .then(j => { mix(j); verRefs(j); j.mods = j.modulos || []; j.byId = {}; j.mods.forEach(m => (m.itens || []).forEach(it => { it._m = m.id; it._d = j.disc; j.byId[it.id] = it; if (it.z) it.zonas = it.z.map(k => j.zonas[it.img.f][k]); (it.perguntas || []).forEach((q, k) => { q.id = q.id || (it.id + '-' + (k + 1)); q._m = m.id; q._pai = it.id; q._d = j.disc; }); })); CACHE[id] = j; return j; });
  }
  // A posição da opção certa é baralhada de forma fixa por exercício (a mesma em todos os aparelhos),
  // para a resposta certa não cair sempre na mesma letra.
  function seeded(str) { let h = 2166136261; for (const ch of String(str)) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619); } return () => { h ^= h << 13; h ^= h >>> 17; h ^= h << 5; return ((h >>> 0) % 100000) / 100000; }; }
  // não baralhar quando o texto se refere às opções pela letra (ex.: «a opção B»)
  const LETR = t => /\b(op[cç][aã]o|option|al[ií]nea|letra|answer|resposta)\s*\(?[A-D]\b/i.test(t) || /(^|[\s«"])\(?[A-D]\)[\s.,;:]/.test(t);
  function mixOne(q, key) { if (!q || q.z || q.tipo === 'vf' || !Array.isArray(q.opcoes) || q.opcoes.length < 2 || typeof q.certa !== 'number' || q._mx || LETR(String(q.explicacao || '') + ' ' + String(q.enunciado || ''))) return; const r = seeded(key), idx = q.opcoes.map((_, i) => i); for (let i = idx.length - 1; i > 0; i--) { const k = Math.floor(r() * (i + 1)); [idx[i], idx[k]] = [idx[k], idx[i]]; } q.opcoes = idx.map(i => q.opcoes[i]); if (Array.isArray(q.porque) && q.porque.length === idx.length) q.porque = idx.map(i => q.porque[i]); q.certa = idx.indexOf(q.certa); q._mx = 1; }
  function mix(j) { (j.modulos || []).forEach(m => (m.itens || []).forEach(it => { mixOne(it, j.disc + it.id); (it.perguntas || []).forEach((q, k) => mixOne(q, j.disc + it.id + 'p' + k)); (it.verificacao || []).forEach((q, k) => mixOne(q, j.disc + it.id + 'v' + k)); })); }
  // Os itens "texto" desdobram-se: o excerto aparece com cada pergunta.
  function flat(it) { return it.tipo === 'texto' ? (it.perguntas || []).map(q => Object.assign({ nivel: it.nivel, pag: it.pag }, q, { _excerto: it.excerto, _titulo: it.enunciado, _ouvir: !!it.ouvir, img: q.img || it.img, dados: q.dados || it.dados })) : [it]; }
  const allOf = j => j.mods.flatMap(m => (m.itens || []).flatMap(flat));

  /* ---------- progresso a partir do histórico (igual em todos os aparelhos) ---------- */
  function stat(disc) {
    const o = {}; const pre = 'd:' + disc + ':';
    (typeof allItems === 'function' ? allItems() : []).forEach(i => { if (!i || !i.k || i.k.indexOf(pre) !== 0) return; const id = i.k.slice(pre.length); const a = o[id] || (o[id] = { n: 0, ok: 0, last: 0, lastOk: false }); a.n++; if (i.ok) a.ok++; if ((i.ts || 0) >= a.last) { a.last = i.ts || 0; a.lastOk = !!i.ok; } });
    return o;
  }
  // Revisão espaçada: o que erraste volta ao fim de 1, 3 e 7 dias
  function isDue(a, now) { const D = 864e5; if (!a) return false; if (!a.lastOk) return now - a.last > 0.5 * D; const gap = a.ok >= 4 ? 35 : a.ok >= 3 ? 7 : a.ok === 2 ? 3 : 1; return a.ok < 5 && now - a.last > gap * D && a.n > a.ok; }   // 9.16: mais uma vez aos 35 dias, para confirmar que ficou
  // na revisão entram as perguntas (as tarefas práticas inteiras ficam no trilho)
  function due(j, st) { const now = Date.now(); return allOf(j).filter(i => !['desenho', 'tarefa3d'].includes(i.tipo) && isDue(st[i.id], now)); }

  /* ---------- registo da resposta (XP, sequência, ranking) ---------- */
  function record(disc, it, ok, ans, calado) {
    try {
      const kk = 'd:' + disc + ':' + it.id; st.seen = st.seen || {}; st.seen[kk] = 1; save();
      // só é «repetido» (0 XP) se já acertaste antes; acertar depois de errar ainda dá XP
      const rt = (typeof allItems === 'function' ? allItems() : []).some(i => i && i.k === kk && i.ok) ? 1 : 0;
      const date = today(); let day = HIST.find(d => d.date === date); if (!day) { day = { date, goal: ME.goal || 15, items: [] }; HIST.unshift(day); } if (!day.goal) day.goal = ME.goal || 15;
      const D = it._tema ? { n: it._tema } : DISC.find(x => x.id === disc) || { n: disc }; // «_tema»: os casos de Matemática contam no tema a que pertencem
      const x = { ts: Date.now(), t: -1, tn: D.n, tema: D.n, q: String(it.enunciado || '').slice(0, 280), esc: String(ansTxt(it, ans)).slice(0, 280), cert: String(certTxt(it)).slice(0, 280), ok: !!ok, mode: 'disc', k: kk };
      if (rt) x.rt = 1; day.items.push(x); persistDay(date); syncProfile();
      if (calado) return rt;   // 9.8: a prova simulada entrega dez respostas de uma vez
      if (ok && !rt && !(S.sess && S.sess.exam)) { try { if (typeof haptic === 'function') haptic(10); if (typeof tone === 'function' && typeof SND !== 'undefined') tone(SND.ok); } catch (e) { } }
      // 1.26: a resposta errada também tem som e vibração (em exame, só uma vibração curta)
      else if (!ok && !rt) { try { if (S.sess && S.sess.exam) { if (typeof haptic === 'function') haptic(8); } else { if (typeof haptic === 'function') haptic([30, 40, 30]); if (typeof tone === 'function' && typeof SND !== 'undefined') tone(SND.bad); } } catch (e) { } }
      return rt;
    } catch (e) { return 0; }
  }
  function certTxt(it) { if (it.tipo === 'mc') return (it.opcoes || [])[it.certa] || ''; if (it.tipo === 'vf') return it.certa ? 'Verdadeiro' : 'Falso'; if (it.tipo === 'escrita') return it.modelo || ''; if (it.tipo === 'codigo') return it.solucao || ''; return it.resultado || ''; }

  /* ---------- correção das respostas escritas ---------- */
  // Inglês: contrações por extenso antes de corrigir («I've not» = «I have not»)
  const enx = s => String(s || '').replace(/[’‘]/g, "'").replace(/\bwon't\b/gi, 'will not').replace(/\bcan't\b/gi, 'can not').replace(/\bcannot\b/gi, 'can not').replace(/\bshan't\b/gi, 'shall not').replace(/n't\b/gi, ' not').replace(/'ve\b/gi, ' have').replace(/'re\b/gi, ' are').replace(/'ll\b/gi, ' will').replace(/'m\b/gi, ' am').replace(/'d\b/gi, ' would');
  const norm = s => String(s || '').replace(/¬/g, ' nao ').replace(/∧/g, ' e ').replace(/∨/g, ' ou ').replace(/→|⊃/g, ' entao ').replace(/↔/g, ' se e so se ').replace(/√\s*(\d+)/g, ' raiz de $1 ').replace(/√/g, ' raiz ').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9\s]/g, ' ').replace(/\s+/g, ' ').trim();
  function lev(a, b) { if (Math.abs(a.length - b.length) > 2) return 9; const m = a.length, n = b.length; let p = Array.from({ length: n + 1 }, (_, j) => j); for (let i = 1; i <= m; i++) { const c = [i]; for (let j = 1; j <= n; j++) c[j] = Math.min(p[j] + 1, c[j - 1] + 1, p[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); p = c; } return p[n]; }
  // «válido» e «inválido», «indutivo» e «dedutivo»… não são a mesma palavra mal escrita
  const NEGP = /^(in|im|i|ir|des|dis|a|an|un|non|nao|anti|contra|sub|ob|de|in)$/;
  function opposite(t, w) { if (t === w) return false; const [a, b] = t.length < w.length ? [t, w] : [w, t]; if (b.endsWith(a.slice(Math.min(3, a.length - 3))) && NEGP.test(b.slice(0, b.length - a.length))) return true; return t.slice(0, 2) !== w.slice(0, 2); }
  function wordAt(tokens, w, exact) { if (exact || w.length < 4) return tokens.indexOf(w); const st6 = w.slice(0, Math.max(4, Math.min(w.length - 1, 7)));
    return tokens.findIndex(t => t === w || (!opposite(t, w) && ((t.length >= 4 && (t.startsWith(st6) || w.startsWith(t.slice(0, Math.max(5, t.length - 1))) && t.length >= 5)) || (w.length >= 5 && lev(t, w) <= (w.length >= 8 ? 2 : 1))))); }
  const NEGW = new Set(['nao', 'not', 'nunca', 'nem', 'never', 'no', 'nenhum', 'nenhuma', 'jamais', 'sem']);
  const negated = (tokens, i) => i > 0 && (NEGW.has(tokens[i - 1]) || (i > 1 && NEGW.has(tokens[i - 2]) && !/^(so|apenas|mas)$/.test(tokens[i - 1])));
  function keyHit(text, tokens, k, en) {
    const n = norm(en ? enx(k) : k); if (!n) return false; const kNeg = n.split(' ').some(w => NEGW.has(w));
    if (!en && n.indexOf(' ') < 0 && n.length <= 3 && !/\d/.test(n)) return false; // chaves curtas sem números apanham tudo
    const at = (' ' + text + ' ').indexOf(' ' + n + ' ');
    if (at >= 0) { const i = text.slice(0, at).split(' ').filter(Boolean).length; return en || kNeg || !negated(tokens, i); }
    if (en && n.indexOf(' ') > 0) return false; // em Inglês as expressões têm de estar certas, palavra a palavra
    if (n.length >= 6 && n.indexOf(' ') > 0 && text.indexOf(n) >= 0) return true;
    const ws = [...new Set(n.split(' ').filter(w => w.length > 2 && !STOP.has(w) && !NEGW.has(w)))]; if (!(ws.length >= 2 || (ws.length === 1 && ws[0].length >= 5))) return false;
    return ws.every(w => { const i = wordAt(tokens, w, en); return i >= 0 && (en || kNeg || !negated(tokens, i)); });
  }
  const STOP = new Set('que com para por uma uns umas dos das nos nas aos the and for with from that this ser sao sua seu suas seus como mais pelo pela este esta isso isto aquele qual quais porque'.split(' '));
  // Quanto da resposta é texto copiado (do enunciado, do excerto ou das ideias mostradas na ajuda)
  function copied(tokens, src) { const S0 = new Set(norm(src).split(' ').filter(w => w.length > 2)); const own = tokens.filter(w => w.length > 2 && !STOP.has(w)); if (!own.length) return 1; return own.filter(w => S0.has(w)).length / own.length; }
  const QUOTED = /«[^»]*»|“[^”]*”|"[^"]{12,}"|'[^']{12,}'|‘[^’]{12,}’/g;
  // 1.26: o mínimo de palavras é uma função própria, para a app o mostrar ao aluno enquanto escreve
  function minWordsOf(it) {
    const ln = +it.linhas || 1, rng = String(it.enunciado || '').match(/(\d{2,3})\s*[–-]\s*(\d{2,3})\s*(words|palavras)/i);
    return rng ? Math.round(+rng[1] * 0.75) : ln >= 5 ? Math.max(8, Math.round(norm(it.modelo).split(' ').length * 0.4)) : ln >= 3 ? 8 : ln === 2 ? 2 : 1;
  }
  const wcount = t => norm(t || '').split(' ').filter(Boolean).length;
  // 1.27.1: resposta de uma palavra ou expressão (completar espaços, formação de palavras) — a caixa e a indicação não pedem frases
  const shortAns = it => (+it.linhas || 1) <= 1 && wcount(it.modelo) <= 3;
  function grade(it, ans, shown) {
    const en = (it._d || S.disc) === 'ingles', text = norm(en ? enx(ans) : ans), tokens = text.split(' ').filter(Boolean);
    const cr = (it.criterios || []).map(c => ({ c, hit: (c.chaves || []).some(k => keyHit(text, tokens, k, en)) }));
    const tot = cr.reduce((s, x) => s + (+x.c.peso || 1), 0), got = cr.filter(x => x.hit).reduce((s, x) => s + (+x.c.peso || 1), 0);
    const min = +it.minimo || Math.ceil(tot * 0.6);
    const minWords = minWordsOf(it);
    // copiar o enunciado ou as ideias da ajuda não é responder
    const cp = tokens.length >= 4 && !/→|_{3,}/.test(it.enunciado || '') && !/transcrev|transcri|cita |citando|retira do texto|identifica a (palavra|express)|copia/i.test(it.enunciado || '') ? copied(tokens, [String(it.enunciado || '').replace(QUOTED, ' '), shown].join(' ')) : 0, copy = cp >= 0.8 || (tokens.length >= 4 && !/→|_{3,}/.test(it.enunciado || '') && (() => { const ins = [...new Set(norm(String(it.enunciado || '').replace(QUOTED, ' ')).split(' ').filter(w => w.length > 3 && !STOP.has(w)))]; return ins.length >= 3 && ins.filter(w => tokens.includes(w)).length / ins.length >= 0.5 && copied(tokens, it.enunciado) >= 0.9; })());
    const ok = got >= min && tokens.length >= minWords && !copy;
    return { ok, got, tot, min, cr, short: tokens.length < minWords, copy };
  }

  /* ---------- Python (Pyodide num worker; nada sai do aparelho) ---------- */
  let PY = null, pyReady = null; const PYQ = {};
  function pyReset() { try { if (PY) PY.terminate(); } catch (e) { } PY = null; pyReady = null; Object.keys(PYQ).forEach(k => { PYQ[k]({ out: '', err: 'O Python foi reiniciado. Tenta outra vez.', tests: [] }); delete PYQ[k]; }); }
  function pyWorker() {
    if (PY) return pyReady;
    PY = new Worker('py-worker.js');
    pyReady = new Promise((res, rej) => {
      const fail = m => { clearTimeout(t); pyReset(); rej(new Error(m)); };
      const t = setTimeout(() => fail('O Python demorou demasiado a carregar. Verifica a internet (só é preciso da primeira vez) e tenta outra vez.'), 90000);
      PY.onerror = () => fail('Não foi possível carregar o Python. Verifica a internet e tenta outra vez.');
      PY.onmessage = e => { const d = e.data || {};
        if (d.ready) { clearTimeout(t); res(); return; }
        if (d.error && !d.id) { fail(d.error); return; }
        if (d.started && PYQ['s' + d.id]) { PYQ['s' + d.id](); delete PYQ['s' + d.id]; return; }
        if (d.id && PYQ[d.id]) { const f = PYQ[d.id]; delete PYQ[d.id]; f(d); } };
    });
    return pyReady;
  }
  // 9.6: quem estuda Python fica com ele guardado no aparelho (cerca de 10 MB), para o usar sem internet. Só com rede boa, sem poupança de dados, e uma vez
  function pyGuardar() {
    const r = navigator.connection || {}; if (L.get('x96-py', 0) || PY || navigator.onLine === false || !navigator.serviceWorker || !navigator.serviceWorker.controller || r.saveData || /2g|3g/.test(r.effectiveType || '') || r.type === 'cellular' || pxLeitura.v.d) return;
    setTimeout(() => { if (PY || S.sess) return; pyWorker().then(() => { L.set('x96-py', 1); setTimeout(() => { if (!Object.keys(PYQ).length) pyReset(); }, 1500); }).catch(() => { }); }, 6000);
  }
  let pyN = 0;
  // Um pedido de cada vez; os 8 segundos só contam depois de o Python ter os módulos de que o programa precisa.
  function pyRun(code, tests) {
    return pyWorker().then(() => new Promise(res => {
      const id = ++pyN; let kill = null;
      PYQ[id] = d => { clearTimeout(kill); res(d); };
      PYQ['s' + id] = () => { kill = setTimeout(() => { if (!PYQ[id]) return; delete PYQ[id]; pyReset(); res({ out: '', err: 'O programa demorou mais de 8 segundos (ciclo infinito?). Foi parado.', tests: [] }); }, 8000); };
      PY.postMessage({ id, code, tests: tests || [] });
    }));
  }

  /* ---------- vistas ---------- */
  function host() { let el = document.getElementById('v-disc'); if (!el) { el = document.createElement('section'); el.id = 'v-disc'; el.dataset.view = 'disc'; el.hidden = true; const ref = document.getElementById('v-module'); ref.parentNode.insertBefore(el, ref.nextSibling); } return el; }
  function open(id) { host(); S.disc = id; S.sess = null; S.forceR = true; go('disc'); }
  function render() {
    const el = host(); const D = DISC.find(x => x.id === S.disc); if (!D) { go('study'); return; }
    if (S.sess) { renderSess(el); return; }
    el.innerHTML = '<div class="xdload"><span class="xdspin"></span>A abrir ' + E(D.n) + '…</div>';
    // um endereço de matéria abre-se logo ao arrancar: espera-se que o código todo tenha chegado (comum/depois.js)
    Promise.all([load(D.id), pxDepois.pronto]).then(([j]) => { if (view !== 'disc' || S.disc !== D.id || S.sess) return; renderMapa(el, D, j); })
      .catch(() => { el.innerHTML = '<div class="xdwrap"><button type="button" class="xdback" data-xd="back">Matérias</button><div class="card"><h2>' + E(D.n) + '</h2><p class="muted">Ainda não foi possível abrir esta matéria. Liga-te à internet e tenta outra vez (depois fica disponível sem rede).</p></div></div>'; bind(el); });
  }
  /* ---------- trilho: um passo por tópico ---------- */
  const trail = j => j._trail || (j._trail = mapNodes(j));
  // Cada lição/desafio guarda as estrelas da última vez que foi jogada (as mesmas do resumo). Sem registo (outro
  // aparelho, versões antigas), uma lição conta como feita quando acertaste 60% dos seus exercícios; o Desafio só
  // conta quando é jogado.
  const NDK = d => 'x24-nodes-' + d;
  function nodeState(nd, st0) { const its = nd.items, rec = (L.get(NDK(nd.disc), {}) || {})[nd.id];
    if (rec) return { done: true, stars: rec.s || 1, rev: rec.r || 0, dom: (rec.s || 1) === 3 && (rec.r || 0) >= 2 };
    if (!its.length) return { done: true, stars: 3 };
    // 1.50: os exercícios acrescentados mais tarde a um conceito (campo «ad») não contam aqui, para quem já o tinha feito não o perder
    const b0 = its.filter(i => !i.ad), bs = b0.length ? b0 : its, tried = bs.filter(i => st0[i.id] && st0[i.id].n > 0).length, lastOk = bs.filter(i => st0[i.id] && st0[i.id].lastOk).length;
    const done = tried === bs.length && lastOk / bs.length >= 0.6; return { done, stars: done ? (lastOk === bs.length ? 3 : lastOk / bs.length >= 0.75 ? 2 : 1) : 0 }; }
  // 1.36: «r» conta as revisões espaçadas (feitas pelo menos um dia depois da anterior); cada uma afasta a seguinte
  function saveNode(disc, id, stars) { const o = L.get(NDK(disc), {}) || {}, a = o[id] || {}, espacada = a.ts && Date.now() - a.ts > 0.8 * 864e5; o[id] = { s: Math.max(stars, a.s || 0), ts: Date.now(), r: (a.r || 0) + (espacada ? 1 : 0) }; L.set(NDK(disc), o); }
  /* 1.36: memória. Um conceito dominado vai perdendo o brilho com o tempo, como na curva do esquecimento.
     Cada revisão certa, feita depois de um intervalo, afasta a próxima: 3, 7, 16, 35 e 75 dias (mais 30% com 3 coroas).
     t é a fração do intervalo já passada: 0 acabado de rever, 1 ou mais a desvanecer. */
  const GAPS = [3, 7, 16, 35, 75];
  function memoria(nd, st0, s0) { s0 = s0 || nodeState(nd, st0); if (!s0.done || nd.kind === 'p') return null;
    const rec = (L.get(NDK(nd.disc), {}) || {})[nd.id] || {}; let last = rec.ts || 0; nd.items.forEach(i => { const a = st0[i.id]; if (a && a.last > last) last = a.last; });
    if (!last) return null; const gap = GAPS[Math.min(GAPS.length - 1, rec.r || 0)] * (s0.stars === 3 ? 1.3 : 1) * 864e5, t = (Date.now() - last) / gap;
    return { t, fade: t >= 1, dias: Math.max(0, Math.ceil((last + gap - Date.now()) / 864e5)) }; }
  const memFrac = m => m ? Math.max(0, Math.min(1, (m.t - 0.4) / 0.6)) : 0;
  function nextNode(j, st0, fromId) { const ns = trail(j);
    const cur = ns.find(x => x.id === fromId && x.grp === S.grp) || ns.find(x => x.id === fromId), g = cur ? cur.grp : 'a' + curAno(j, st0), pool = ns.filter(x => x.grp === g), i = cur ? pool.indexOf(cur) : -1;
    return pool.slice(i + 1).find(nd => !nodeState(nd, st0).done) || pool.find(nd => !nodeState(nd, st0).done) || null; }

  /* ---------- mapa v2: ano → tema → conceito, como a Matemática ----------
     Cada passo do trilho é UM conceito com nome («Argumento válido»), com 4 a 8 exercícios do mais fácil para o mais
     difícil. A teoria está numa ficha curta (abre ao tocar no conceito) e nas Ferramentas; nada de cartões longos
     antes de praticar. Os ids dos exercícios não mudam, por isso o progresso de antes conta. */
  function mapNodes(j) { const out = [], mp = j.mapa;
    const add = (grp, ano, t, ti, c) => { const items = (c.itens || []).map(id => j.byId[id]).filter(Boolean).flatMap(flat); if (!items.length) return;
      // tarefas grandes (desenhar, Blender) ficam num passo próprio «Projeto», a seguir ao conceito
      const PR = ['desenho', 'tarefa3d'], quick = items.filter(i => !PR.includes(i.tipo)), proj = items.filter(i => PR.includes(i.tipo));
      if (quick.length) out.push({ id: c.id, disc: j.disc, grp, ano, tema: t, ti, c, kind: 'c', items: quick, cards: [], lab: c.nome, m: { id: t.id, titulo: t.titulo } });
      if (proj.length) out.push({ id: c.id + '~p', disc: j.disc, grp, ano, tema: t, ti, c: Object.assign({}, c, { icone: j.disc === 'desenho' ? 'desenho' : 'cubo' }), kind: 'p', items: proj, cards: [], lab: 'Projeto: ' + c.nome, m: { id: t.id, titulo: t.titulo } }); };
    (mp.anos || []).forEach(a => (a.temas || []).forEach((t, ti) => (t.conceitos || []).forEach(c => add('a' + a.ano, a.ano, t, ti, c))));
    (mp.exames || []).forEach(x => add('x', null, { id: 'exames', titulo: 'Treino de exame' }, 0, Object.assign({ icone: 'exame' }, x)));
    if (mp.extra) (mp.extra.temas || []).forEach((t, ti) => (t.conceitos || []).forEach(c => add('e', null, t, ti, c)));
    return out; }
  const ANOK = d => 'x25-ano-' + d;
  function groups(j) { const g = (j.mapa.anos || []).map(a => ({ k: 'a' + a.ano, n: a.titulo || a.ano + '.º ano' })); if ((j.mapa.exames || []).length || INSTR.PROVAS[j.disc]) g.push({ k: 'x', n: 'Exame' }); if (j.mapa.extra) g.push({ k: 'e', n: j.mapa.extra.aba || 'Extra' }); return g; }
  function curAno(j, st0) { const saved = L.get(ANOK(j.disc), null), anos = (j.mapa.anos || []).map(a => a.ano); if (saved && (anos.includes(+saved) )) return +saved;
    try { const e0 = typeof estudoGet === 'function' && estudoGet(); if (e0 && anos.includes(+e0.ano)) return +e0.ano; } catch (e) { }
    const ns = trail(j), first = anos.find(a => ns.some(nd => nd.grp === 'a' + a && !nodeState(nd, st0).done)); return first || anos[0]; }
  // ícone de cada tópico, pelo campo «icone» de disc/*.json
  const CIC = Object.fromEntries(Object.entries({ ler: 'livro', escrever: 'lapis', logica: 'arvore', etica: 'balanca', livro: 'livro', ouvir: 'auscultadores', falar: 'conversas', gramatica: 'letras', vocab: 'cartoes', desenho: 'pincel', cor: 'paleta', perspetiva: 'perspetiva',
    cubo: 'cubo', codigo: 'codigo', dados: 'barras', fe: 'cruz', historia: 'pergaminho', arte: 'trincha', ciencia: 'frasco', exame: 'prova', ideia: 'ideia' }).map(([k, n]) => [k, pxIco(n, 28)]));
  function renderMapa(el, D, j) {
    const st0 = stat(D.id), ns = trail(j), gs = groups(j); let g = S.grp && gs.some(x => x.k === S.grp) ? S.grp : 'a' + curAno(j, st0); if (S.grp !== 'sobre') S.grp = g;
    const main = ns.filter(nd => nd.grp[0] === 'a'), mainDone = main.filter(nd => nodeState(nd, st0).done).length;
    const pool = ns.filter(nd => nd.grp === g), nx = (pool.length ? pool : ns.filter(nd => nd.grp === 'a' + curAno(j, st0))).find(nd => !nodeState(nd, st0).done), dv = due(j, st0), title = j.titulo_app || D.n;
    const emFoco = FOCO.id() === D.id;
    const sobre = S.grp === 'sobre';
    let h = '<div class="xdwrap xdmapa" style="--k:' + D.cor + '">' + pxPainel({ figura: D.id, nome: title, classe: 'baixo', cima: '<button type="button" class="pxvolta" data-xd="back">' + pxIco('voltar', 18) + (emFoco ? 'O meu estudo' : 'Matérias') + '</button>', meio: pxBarraDe(mainDone, main.length),
      acoes: (nx ? '<button type="button" class="pxb1 g" data-xd="cpt" data-n="' + E(nx.id) + '">' + (pool.some(nd => nodeState(nd, st0).done) ? 'Continuar' : 'Começar') + '</button>' : '<button type="button" class="pxb1 g" data-xd="teste">Fazer um teste</button>') + (emFoco ? '' : '<button type="button" class="pxvolta" data-foco6="' + D.id + '" data-som="subir">Pôr em Hoje</button>') });
    h += '<div class="pxs9" role="tablist" aria-label="Partes de ' + E(title) + '">' + gs.concat([{ k: 'sobre', n: 'Para que serve' }]).map(x => '<button type="button" role="tab" aria-selected="' + (sobre ? x.k === 'sobre' : x.k === g) + '" data-xd="grp" data-g="' + x.k + '">' + E(x.n.replace(' · Filosofia A', '')) + '</button>').join('') + '</div>';
    if (sobre) { h += FOCO.sobre(D.id, j.fonte) + '</div>'; el.innerHTML = h; bind(el, j); return; }
    if (g === 'x' && INSTR.PROVAS[D.id]) { const pv = INSTR.PROVAS[D.id]; h += '<div class="pxks">' + pxCartao({ peca: 'teste', titulo: pv[1], texto: pv[2], attr: 'data-xd="prova" data-som="abrir"', selo: INSTR.provaSelo(D.id) }) + '</div>'; }
    if (g === 'e') h += '<p class="xdnote">' + E(j.mapa.extra.nota || 'Vai além do programa do secundário.') + '</p>';
    // cada tema abre e fecha: só fica aberto aquele em que se vai (ou os que a pessoa abriu)
    const temasG = [...new Set(pool.map(nd => nd.tema))], atual = nx ? nx.tema : temasG[0]; let z = 0;
    h += '<div class="tms" style="--xd:' + D.cor + '">' + temasG.map((tema, ti) => {
      const nos = pool.filter(nd => nd.tema === tema), feitos = nos.filter(nd => nodeState(nd, st0).done).length, k = D.id + g + tema.id;
      return AULAS.tema({ n: ti + 1, t: short(tema.titulo), sub: tema.sub, feitos, total: nos.length, k, aberto: S.abertos[k] != null ? S.abertos[k] : tema === atual }, '<div class="fc-cam" data-cam="' + E(tema.id) + '" style="--k:' + D.cor + '"></div>'); }).join('');
    // 9.6: o caminho é o mesmo de «O meu estudo», com números (js/foco.js)
    const traca = c => { const ti = temasG.findIndex(t => String(t.id) === c.dataset.cam); if (ti < 0) return;
      FOCO.camDe(c, { id: D.id, feitos: mainDone, seg: nx ? { id: nx.id } : null, temas: temasG.map(t => ({ t: short(t.titulo) })) }, { ti, a: 0, L: pool.filter(nd => nd.tema === temasG[ti]).map(nd => { const s0 = nodeState(nd, st0), mem = memoria(nd, st0, s0); return { id: nd.id, lab: nd.lab, n: nd.items.length, feito: s0.done, coroas: s0.stars, meio: !s0.done && nd.items.some(q => st0[q.id]), apagar: !!(mem && mem.fade) }; }) }, false, no => conceptSheet(j, no)); };
    h += '</div>' + pxPonte({ peca: 'comunidade', titulo: 'Ficaste com uma dúvida?', texto: 'Pergunta a alunos e professores', href: '../pronex_link/#perguntar', disc: D.id }) + '</div>';
    el.innerHTML = h; bind(el, j); el.querySelectorAll('.fc-cam').forEach(traca); S.camR = () => { if (el.isConnected) el.querySelectorAll('.fc-cam').forEach(traca); };
    el.querySelectorAll('.tm').forEach(t => t.addEventListener('toggle', () => { S.abertos[t.dataset.tm] = t.open; if (t.open) t.querySelectorAll('.fc-cam').forEach(traca); }));
    setTimeout(() => { const r = el.querySelector('.fc-no.ago'); /* 1.27: só desce se o conceito atual estiver abaixo do ecrã; o título e o «voltar» ficam à vista */ if (r && !S.noScroll) { const y = r.getBoundingClientRect().top; if (y > innerHeight - 120) r.scrollIntoView({ block: 'center' }); } S.noScroll = false; }, 30);
  }
  addEventListener('resize', (() => { let t = 0, w = innerWidth; return () => { if (Math.abs(innerWidth - w) < 24) return; w = innerWidth; clearTimeout(t); t = setTimeout(() => { if (S.camR) S.camR(); }, 160); }; })());
  // tocar num conceito abre o cartão do tópico: Aprender, Praticar e Rever (js/aulas.js)
  const conceptSheet = (j, id) => AULAS.folha(j.disc, id, id);
  // 1.27: «Praticar outra vez» traz outra ordem (dentro de cada nível) e as opções baralhadas de outra forma
  function startConcept(j, nd) {
    const TK = 'x27-tries', tr = L.get(TK, {}) || {}, k = j.disc + ':' + nd.id, n = tr[k] | 0; tr[k] = n + 1; L.set(TK, tr);
    // 9.16: também da primeira vez se vai do mais simples para o mais difícil, e as perguntas de um mesmo texto ficam seguidas
    const r = seeded(k + '#' + n), G = []; nd.items.forEach(it => { const p = it._excerto ? it._excerto : it.id, u = G[G.length - 1]; if (u && u.p === p) u.l.push(it); else G.push({ p, l: [it], lv: it.nivel || 1, i: G.length }); });
    let list = G.map(g => Object.assign(g, { o: n ? r() : 0 })).sort((a, b) => a.lv - b.lv || a.o - b.o || a.i - b.i).flatMap(g => g.l);
    if (n > 0) {
      list = list.map(it => { if (!Array.isArray(it.opcoes) || it.tipo === 'vf') return it; const c = Object.assign({}, it, { _mx: 0 }); mixOne(c, k + it.id + '#' + n); return c; });
    }
    // 9.16: quem parou a meio continua no exercício em que ficou
    const M = (L.get(MEIO, {}) || {})[daConta() + k], por = {}; list.forEach(it => { por[it.id] = it; });
    if (M && Date.now() - M.em < 14 * 864e5) { const ja = M.o.filter(id => por[id]); if (ja.length && ja.length < list.length) { const s1 = new Set(ja), res = {}, first = {}; ja.forEach(id => { first[id] = !!M.f[id]; res[id] = { ok: !!M.f[id], ans: null, rt: true, xp: 0 }; });
      const L2 = ja.map(id => por[id]).concat(list.filter(it => !s1.has(it.id)), ja.filter(id => !M.f[id] && ['mc', 'vf'].includes(por[id].tipo)).map(id => Object.assign({}, por[id], { _rq: true, _key: id + '#2' })));
      start(j, L2, nd.lab, false, { node: nd.id, requeue: true, i: ja.length, res, first, vistas: { [ja.length]: 1 } }); T('Continuas onde paraste: exercício ' + (ja.length + 1) + ' de ' + list.length + '.'); return; } }
    start(j, list, nd.lab, false, { node: nd.id, requeue: true });
  }
  const MEIO = 'x916-meio', chMeio = s => daConta() + s.j.disc + ':' + s.node;
  function guardaMeio(s) { if (!s || !s.node || s.exam || s.duel) return; const o = L.get(MEIO, {}) || {}, ids = s.list.filter(x => !x._rq && x.id in s.first && s.res[KK(x)]).map(x => x.id); if (s.done || !ids.length) delete o[chMeio(s)]; else { const f = {}; ids.forEach(id => { f[id] = s.first[id] ? 1 : 0; }); o[chMeio(s)] = { o: ids, f, em: Date.now() }; } const ks = Object.keys(o); if (ks.length > 40) delete o[ks.sort((a, b) => o[a].em - o[b].em)[0]]; L.set(MEIO, o); }
  // a cada sete exercícios, uma pausa: o que já fez, e a escolha de parar ou continuar
  const pausar = s => s.node && !s.exam && !s.duel && s.i % 7 === 0 && !(s.vistas || {})[s.i] && s.list.slice(s.i).filter(x => !x._rq).length >= 4;
  function pausa(el) { const s = S.sess, n = s.list.filter(x => !x._rq).length, ok = s.list.slice(0, s.i).filter(x => s.first[x.id]).length, mal = ok / s.i < .6, D = DISC.find(x => x.id === s.j.disc) || DISC[0];
    el.innerHTML = '<div class="xdwrap"><div class="card xdsum xdpausa" style="--xd:' + D.cor + '">' + pxNex(mal ? 'explicar' : 'convidar', 170, true, 'corpo') + '<h1 tabindex="-1">Já fizeste ' + s.i + ' de ' + n + '</h1><p class="muted">Acertaste ' + ok + ' à primeira.' + (mal ? ' Lê a aula antes de continuares: os próximos são mais difíceis.' : ' Faltam ' + (n - s.i) + ', e podes fazê-los agora ou noutro dia.') + '</p><div class="xdacts">' + (mal ? '<button type="button" class="x8p l" id="xd-pa">Ler a aula</button>' : '') + '<button type="button" class="x8p ' + (mal ? 'gh' : 'l') + '" id="xd-pc">Continuar</button><button type="button" class="x8p gh" id="xd-pp">Parar aqui</button></div></div></div>';
    const q = x => el.querySelector(x); q('#xd-pc').onclick = () => { (s.vistas = s.vistas || {})[s.i] = 1; render(); scrollTo(0, 0); }; q('#xd-pp').onclick = () => { guardaMeio(s); T('Da próxima vez continuas daqui.'); sair(s); }; if (q('#xd-pa')) q('#xd-pa').onclick = () => { guardaMeio(s); S.sess = null; AULAS.abrir(s.j.disc, String(s.node).replace(/~p$/, ''), s.volta === 'home' ? 'home' : 'disc'); }; q('h1').focus({ preventScroll: true }); }
  const IC2 = { clock: pxIco('relogio', 14), tool: pxIco('ferramenta', 22), ear: pxIco('som', 22) };
  const short = t => String(t || '').replace(/^(Unidade|Módulo|Capítulo|Unit|Chapter)\s*\d+\s*[—–:-]\s*/i, '');
  function kindsHint(id) {
    return ({ python: 'Os exercícios de código correm aqui, no teu aparelho (da primeira vez descarrega o Python, cerca de 10 MB). Escreves, tocas em Executar e vês se passou nos testes.',
      modelacao3d: 'As tarefas práticas fazem-se no Blender: segues os passos, envias a captura de ecrã e respondes a perguntas para confirmar. A captura fica só no teu aparelho.',
      desenho: 'Os exercícios de desenho fazem-se no ecrã ou em papel (fotografas o desenho). Depois avalias com os critérios e respondes a perguntas sobre a técnica.',
      filosofia: 'Nas respostas escritas não precisas de usar as palavras do manual: a resposta está certa quando chega às ideias que a pergunta pede.',
      teologia: 'Nas respostas escritas não precisas de usar as palavras do manual: a resposta está certa quando chega às ideias que a pergunta pede.' })[id] || 'Nas respostas escritas a correção procura as ideias que a pergunta pede, escritas à tua maneira.';
  }
  const TAG = { mc: 'Escolha', vf: 'V / F', escrita: 'Escrita', codigo: 'Código', desenho: 'Desenho', tarefa3d: 'Blender' };
  const tagOf = it => it._excerto ? 'Texto' : (TAG[it.tipo] || 'Exercício');

  function bind(el, j) {
    el.querySelectorAll('[data-xd]').forEach(b => b.onclick = () => {
      const a = b.dataset.xd, D = S.disc;
      if (a === 'back') { back(); return; }
      if (!j) return; const st0 = stat(D);
      if (a === 'tools') { openTools(DISC.find(x => x.id === D), j, null); return; }
      if (a === 'cpt') { conceptSheet(j, b.dataset.n); return; }
      if (a === 'grp') { S.grp = b.dataset.g; if (b.dataset.g[0] === 'a') L.set(ANOK(D), b.dataset.g.slice(1)); render(); return; }
      if (a === 'cards') { startFlash(j); return; }
      if (a === 'prova') { INSTR.prova(D); return; }
      if (a === 'ouvir') { const pool = shuffle(allOf(j).filter(x => x._excerto && x.tipo === 'mc' && !FIG.tem(x) && x._excerto.length <= 900 && !/paragraph|line \d|lines? \d|gap|parágrafo/i.test(x.enunciado + ' ' + (x.opcoes || []).join(' ')))).slice(0, 6); if (!pool.length) { T('Não há textos para ouvir.'); return; } start(j, pool, 'Ouvir e responder', false, { listen: true }); return; }
      if (a === 'rev') start(j, shuffle(due(j, st0)).slice(0, 12), 'Revisão');
      if (a === 'mem') { memStart(j); return; }
      // 9.16: «Misturado» em todas as matérias: um exercício de cada tópico já começado, primeiro os que não se veem há mais tempo
      if (a === 'mix') { const ns = shuffle(trail(j).filter(nd => nd.kind !== 'p' && nd.items.some(i => st0[i.id]))), cada = ns.length < 5 ? 3 : ns.length < 10 ? 2 : 1, serve = i => ['mc', 'vf', 'escrita', 'codigo'].includes(i.tipo) && !i._excerto;
        if (ns.length < 2) { T('Treina primeiro dois tópicos. Depois misturam-se aqui.'); return; }
        start(j, shuffle(ns.slice(0, 10).flatMap(nd => shuffle(nd.items.filter(serve)).sort((x, y) => ((st0[x.id] || {}).last || 0) - ((st0[y.id] || {}).last || 0)).slice(0, cada))).slice(0, 10), 'Misturado', false, { requeue: true }); return; }
      if (a === 'teste') { const its = trail(j).filter(nd => nd.grp === (S.grp || nd.grp)).flatMap(nd => nd.items), serve = i => ['mc', 'vf', 'escrita', 'codigo'].includes(i.tipo), nos = trail(j).filter(nd => nd.grp === (S.grp || nd.grp)), temas = []; nos.forEach(nd => { if (nd.items.some(serve) && !temas.some(t => t[0] === nd.tema.id)) temas.push([nd.tema.id, short(nd.tema.titulo)]); });
        // 9.6: a pessoa escolhe quantas perguntas, que temas e se há tempo
        EXE.preparar({ nome: (DISC.find(x => x.id === D) || {}).n || '', temas }, o => { const uso = o.temas ? nos.filter(nd => o.temas.includes(nd.tema.id)).flatMap(nd => nd.items) : its, dif = uso.filter(i => (i.nivel || 1) >= 2 && serve(i)), P = dif.length >= o.n ? dif : uso.filter(serve), lista = shuffle(P).slice(0, o.n); start(j, lista, 'Teste', true, o.tempo ? { ate: Date.now() + lista.length * 9e4 } : {}); }); return; }
    });
  }
  // 1.36: revisão da memória — até 5 conceitos a desvanecer, 2 exercícios de cada, misturados (prática intercalada)
  function memStart(j) { const st0 = stat(j.disc);
    const ns = trail(j).filter(nd => nd.grp[0] === 'a').map(nd => [nd, memoria(nd, st0)]).filter(([, m]) => m && m.fade).sort((a, b) => b[1].t - a[1].t).slice(0, 5);
    if (!ns.length) { T('Ainda te lembras de tudo o que dominaste. Volta daqui a uns dias.'); return; }
    const list = shuffle(ns.flatMap(([nd]) => shuffle(nd.items.filter(i => ['mc', 'vf', 'escrita', 'codigo'].includes(i.tipo))).slice(0, 2)));
    start(j, list, 'Relembrar, ' + pl(ns.length, 'tópico', 'tópicos'), false, { mem: ns.map(([nd]) => nd.id) }); }
  function shuffle(a) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const k = Math.floor(Math.random() * (i + 1)); [a[i], a[k]] = [a[k], a[i]]; } return a; }

  const KK = it => it._key || it.id;
  /* ---------- matéria de cada exercício (1.33) ----------
     Cada exercício pertence a um conceito do mapa: a ficha desse conceito (regra + exemplo), as ideias-chave da lição
     e as fichas de consulta ficam a um toque de distância durante o exercício e entram na explicação quando se erra. */
  function conceitoDe(j, it) {
    if (!j || !it) return null;
    if (!j._cOf) { const m = j._cOf = {}, nm = j._cNome = {}; const add = (c, t) => { (c.itens || []).forEach(id => { if (!m[id]) m[id] = { c, t }; }); if (c.nome && c.ficha && c.ficha.texto) nm[chave(c.nome)] = c; };
      (j.mapa.anos || []).forEach(a => (a.temas || []).forEach(t => (t.conceitos || []).forEach(c => add(c, t))));
      if (j.mapa.extra) (j.mapa.extra.temas || []).forEach(t => (t.conceitos || []).forEach(c => add(c, t)));
      (j.mapa.exames || []).forEach(x => add(x, { titulo: 'Treino de exame' })); }
    return j._cOf[it._pai] || j._cOf[it.id] || null;
  }
  const chave = t => String(t || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9 ]+/g, ' ').replace(/\s+/g, ' ').trim();
  // definição de uma opção de resposta, se for o nome de um conceito ou um termo do glossário
  function defDe(j, txt) { const t = chave(txt); if (!j || t.length < 3 || t.length > 70) return null;
    conceitoDe(j, { id: '' }); const c = j._cNome && j._cNome[t]; if (c) return { t: c.nome, d: c.ficha.texto };
    const F = FERR[j.disc]; if (F) { const g = (F.glossario || []).find(x => String(x.termo).split(/\s*\/\s*/).some(a => chave(a) === t)); if (g) return { t: g.termo, d: g.def }; }
    return null; }
  // as ideias-chave da lição mais próximas do exercício (quando não há ficha de conceito)
  function pontosDe(m, it, n) { const P = ((m && m.licao) || {}).pontos || []; if (!P.length) return [];
    const q = new Set(chave(String(it.enunciado || '') + ' ' + certTxt(it)).split(' ').filter(w => w.length > 3));
    return P.map((p, i) => ({ p, i, s: chave(p).split(' ').filter(w => q.has(w)).length })).sort((a, b) => b.s - a.s || a.i - b.i).slice(0, n || 2).filter((x, i) => x.s > 0 || i === 0).map(x => x.p); }
  const ctxDe = it => { const d = it._d || S.disc, D0 = DISC.find(x => x.id === d) || DISC[0], J0 = CACHE[D0.id] || (S.sess && S.sess.j), M0 = J0 && J0.mods.find(x => x.id === (it.m ? it.m.id : it._m)); return { D0, J0, M0, cx: conceitoDe(J0, it) }; };
  // 1.51: secções de aprofundamento de um conceito (teorias, estudos de referência, críticas)
  // «Matéria»: abre a aula do tópico já na parte que serve para o exercício (js/ajuda.js). Antes de responder, a procura usa só a pergunta.
  function materia(it) {
    const { D0, J0, M0, cx } = ctxDe(it), r = S.sess && S.sess.res[KK(it)], fichas = () => openTools(D0, J0, M0 ? M0.id : null); if (!cx) { fichas(); return; }
    const texto = String(it.enunciado || '') + ' ' + (it.opcoes || []).join(' ') + (r ? ' ' + String(it.explicacao || '') + ' ' + certTxt(it) : '');
    AJUDA.materia({ d: D0.id, id: cx.c.id, texto, fichas, nexo: S.sess && !S.sess.duel ? () => nexOpen({ key: 's:' + KK(it) + ':' + (r ? 1 : 0), D: D0, m: M0, it: it.tipo === 'flash' ? null : it, r, conceito: cx.c }, 'simple') : null }).catch(fichas);
  }
  // «Certo: o fenótipo é…» passa a «O fenótipo é…». Em Python só se a primeira palavra for portuguesa: «len» não pode virar «Len»
  function semPrefixo(t) { t = String(t || ''); const x = t.replace(/^(Errado|Certo):\s*/i, ''); if (x === t || !/^[a-zà-ü]/.test(x)) return x;
    if (S.disc === 'python' && !/^(os?|as?|uma?|é|são|não|se|em|n[oa]s?|d[oea]s?|com|sem|por|para|est[ea]s?|ess[ea]s?|isto|isso|quando|como|porque|cada|há|só|aqui|falta|faltam|dá|ao?s?|à)\s/.test(x)) return x;
    return x[0].toUpperCase() + x.slice(1); }
  /* ---------- sessão de prática ---------- */
  function start(j, list, title, exam, opt) {
    if (!list.length) { T('Não há exercícios aqui por agora.'); return; }
    [...new Set(list.map(x => x._d || j.disc))].forEach(d => AULAS.carregar(d).catch(() => { })); // as aulas ficam prontas para as pistas
    hush(); S.sess = Object.assign({ j, list: list.slice(), i: 0, title, exam: !!exam, res: {}, att: {}, drafts: {}, shown: {}, combo: 0, best: 0, first: {}, xp0: xpNow(), volta: ['home', 'pratica', 'aprender'].includes(view) ? view : '' }, opt || {}); render(); if (view !== 'disc') { host(); go('disc'); } scrollTo(0, 0);
  }
  // sai da sessão para o sítio de onde ela começou
  function sair(s) { S.sess = null; if (s && s.volta) go(s.volta); else render(); }
  const xpNow = () => { try { return X16.total(); } catch (e) { return 0; } };
  const hush = () => pxCalar();
  // rascunhos (escrita e código) guardados no aparelho até acertares
  const DRK = 'x24-drafts', drGet = (it) => (L.get(DRK, {}) || {})[(it._d || S.disc) + ':' + it.id], drSet = (it, v) => { const o = L.get(DRK, {}) || {}, k = (it._d || S.disc) + ':' + it.id; if (v == null || v === '') delete o[k]; else o[k] = String(v).slice(0, 8000); const ks = Object.keys(o); if (ks.length > 60) delete o[ks[0]]; L.set(DRK, o); };
  function renderSess(el) {
    if (!S.sess.done && S.sess.i && pausar(S.sess)) { pausa(el); return; }
    const s = S.sess, it = s.list[s.i], D = DISC.find(x => x.id === (it._d || S.disc)) || DISC[0], r = s.res[KK(it)];
    let h = '<div class="xdwrap xdplay" style="--xd:' + D.cor + '"><h1 class="pxsr">' + E(s.title || D.n) + '</h1><div class="xdtop"><button type="button" class="xdback" data-xs="quit" aria-label="Sair">' + pxIco('fechar', 20) + '</button><div class="xdbar" role="progressbar" aria-label="Progresso" aria-valuemin="1" aria-valuemax="' + s.list.length + '" aria-valuenow="' + (s.i + 1) + '">' + s.list.map((x, k) => '<i class="' + (x.tipo === 'flash' ? (k < s.i ? 'ok' : '') : s.res[KK(x)] ? (s.exam ? 'pick' : s.res[KK(x)].ok ? 'ok' : 'bad') : '') + (k === s.i ? ' cur' : '') + '"></i>').join('') + '</div>' + (s.combo >= 2 && !s.exam ? '<span class="xdcombo">' + s.combo + ' seguidas</span>' : '') + '<span class="xdcnt">' + (s.i + 1) + '/' + s.list.length + '</span>' + (s.ate && !s.done ? '<span class="exe-rl" id="xd-rl" role="timer" aria-label="Tempo que falta"></span>' : '') + '</div>';
    const nPista = (s.pista || {})[KK(it)] || 0, comAjuda = !s.exam && !s.duel && !r && it.tipo !== 'flash';
    const ajudas = comAjuda ? '<div class="aj-l" role="group" aria-label="Ajudas para este exercício">' + AJUDA.botao(nPista) + '<button type="button" class="aj-b" data-xs="mat">' + pxPeca('aula', 34) + '<span>Matéria</span></button>' + INSTR.barra(it._d || S.disc, KK(it), it.mod) + '</div>' : '';
    if (s.done) { if (s.duel && !s.sent) { s.sent = 1; duelSend(s); } el.innerHTML = summary(); bindSess(el, it); return; }
    if (it.tipo === 'flash') { const rv = s.drafts[KK(it)]; h += '<div class="xdteach xdflash"><div class="eyebrow">' + E(short(it.m.titulo)) + '</div><p>' + E(rv ? it.full : it.front) + '</p>' + (rv ? '<p class="xdhint">A palavra era: <b>' + E(it.word) + '</b></p>' : '<p class="xdhint">Lembras-te da palavra que falta? Pensa nela e depois vê.</p>') + '</div><div class="xdnav">' + (rv ? '<button type="button" class="x8p gh" id="xd-fno">Não sabia</button><button type="button" class="x8p l" id="xd-fyes">Sabia</button>' : '<button type="button" class="x8p l" id="xd-frev">Ver a resposta</button>') + '</div></div>'; el.innerHTML = h; bindSess(el, it); return; }
    if (it._rq && !r) h += '<p class="xdrq">Outra vez: este falhou há pouco.</p>';
    h += '<div class="xdcard" style="--xd:' + D.cor + '"><div class="xdmeta">' + (it._excerto || !['mc', 'vf'].includes(it.tipo) ? '<span class="xdtag">' + tagOf(it) + '</span>' : '') + (it.nivel >= 3 ? '<span class="xdtag ex">Exame</span>' : '') + '</div>';
    if (it._excerto) h += (it._d === 'ingles' || S.disc === 'ingles' ? '<button type="button" class="x8p gh sm xdspk" id="xd-spk">' + IC2.ear + ((s.listen || it._ouvir) && !r ? ' Ouvir o texto' : ' Ouvir') + '</button>' : '') + ((s.listen || it._ouvir) && !r ? '<p class="xdhint">Ouve o texto (podes repetir) e responde sem o ler. O texto aparece depois de responderes.</p>' : '<details class="xdexc" open><summary>' + E(it._titulo || 'Lê o texto') + '</summary><div>' + E(it._excerto).replace(/\n/g, '<br>') + '</div></details>');
    if (FIG.tem(it) && !it.zonas) h += FIG.html(it, !!r && !s.exam);   // 9.7: imagem de uma obra ou números de um estudo
    const en = String(it.enunciado || ''), cut = en.indexOf('\n');
    h += '<div class="xdq-l"><h2 class="xdq' + (en.length > 200 ? ' lg' : '') + '"' + (D.id === 'ingles' && !/[ãõçáéíóúâêô]/i.test(en) ? ' lang="en" data-lingua="en"' : '') + '>' + E(cut > 0 ? en.slice(0, cut) : en) + '</h2>' + (it._excerto || D.id === 'python' ? '' : EXE.botaoOuvir('p', 'Ouvir a pergunta')) + '</div>' + (cut > 0 ? (S.disc === 'python' || /[=#{}()\[\]]|^\s{2,}/m.test(en.slice(cut)) ? '<pre class="xdpre">' + E(en.slice(cut + 1)) + '</pre>' : '<p class="xdsubq">' + E(en.slice(cut + 1)).replace(/\n/g, '<br>') + '</p>') : '') + body(it, r) + (!r && !s.duel && ['mc', 'vf'].includes(it.tipo) ? '<label class="exe-cz"><input type="checkbox" id="xd-cz"' + (s.cz ? ' checked' : '') + '><span>Tenho a certeza' + (L.get('x916-certeza', 0) < 3 ? '<small>Marca antes de responder. No fim vês o que acertaste por sorte.</small>' : '') + '</span></label>' : '') + '</div>' + ajudas;   // 9.16: a pergunta primeiro; as ajudas por baixo das opções
    if (comAjuda && nPista) h += AJUDA.painel(AJUDA.pistas(it, conceitoDe(CACHE[it._d || S.disc] || s.j, it)), nPista);
    if (r && !s.exam) h += feedback(it, r) + (it.zonas ? FIG.nomes(it, r) : '');
    else if (r && s.exam) h += '<p class="xdhint" role="status">Resposta guardada. Vês as correções no fim.</p>';
    h += '<div class="xdnav' + (r ? ' xdfix' : '') + '">' + navBtns(it, r) + '</div></div>';
    el.innerHTML = h; bindSess(el, it);
    if (s.ate) { const rl = document.getElementById('xd-rl'); if (rl) EXE.relogio(rl, s.ate, () => { if (S.sess !== s || s.done) return; s.acabou = 1; s.done = true; render(); scrollTo(0, 0); }); }
    if (s.listen && it._excerto && !r && s.spoke !== KK(it)) { s.spoke = KK(it); setTimeout(() => speak(it._excerto), 300); }
  }
  // 9.16: o editor de código cresce com o que se escreve (8 a 22 linhas) e, no telemóvel, tem uma fila com os sinais que custam a encontrar no teclado: [o que se lê, [texto, quantas casas volta atrás], nome para o leitor de ecrã]
  const TECLAS = [['⇥', ['    ', 0], 'Avançar quatro espaços'], ['( )', ['()', 1], 'Parênteses'], [':', [':', 0], 'Dois pontos'], ['=', [' = ', 0], 'Igual'], ['" "', ['""', 1], 'Aspas'], ['[ ]', ['[]', 1], 'Parênteses retos'], ['{ }', ['{}', 1], 'Chavetas'], ['_', ['_', 0], 'Traço em baixo'], ['#', ['# ', 0], 'Cardinal'], ['<', [' < ', 0], 'Menor'], ['>', [' > ', 0], 'Maior'], ['*', [' * ', 0], 'Asterisco'], ['\\', ['\\', 0], 'Barra invertida']];
  const linhas = t => Math.max(8, Math.min(22, String(t).split('\n').length + 2)), codigoDe = (it, lock) => { const s = S.sess, d = s.drafts[KK(it)]; return d != null ? d : (!lock && drGet(it)) || it.inicio || ''; };
  const metePy = (ed, t, volta) => { const a = ed.selectionStart; ed.setRangeText(t, a, ed.selectionEnd, 'end'); if (volta) ed.selectionStart = ed.selectionEnd = a + t.length - volta; ed.dispatchEvent(new Event('input')); };
  function body(it, r) {
    const s = S.sess, lock = !!r;
    if (it.zonas) return FIG.toque(it, { r, exame: s.exam, sel: (s.zona || {})[KK(it)], risca: s.risca ? s.risca[KK(it)] : null });   // 9.9: a resposta é um sítio da figura
    if (it.tipo === 'mc') return '<div class="xdopts">' + (it.opcoes || []).map((o, k) => '<button type="button" class="xdopt' + (lock && !s.exam ? (k === it.certa ? ' ok' : (r.ans === k ? ' bad' : '')) : (lock && r.ans === k ? ' pick' : '')) + (!lock && s.risca && s.risca[KK(it)] === k ? ' risca' : '') + '" data-o="' + k + '" ' + (lock ? 'disabled' : '') + '>' + EXE.sinal('ABCD'[k], lock && !s.exam ? (k === it.certa ? 'ok' : r.ans === k ? 'bad' : '') : '') + E(o) + '</button>').join('') + '</div>';
    if (it.tipo === 'vf') return '<div class="xdopts vf">' + [[true, 'Verdadeiro'], [false, 'Falso']].map(([v, n]) => '<button type="button" class="xdopt' + (lock && !s.exam ? (v === it.certa ? ' ok' : (r.ans === v ? ' bad' : '')) : (lock && r.ans === v ? ' pick' : '')) + '" data-v="' + v + '" ' + (lock ? 'disabled' : '') + '>' + EXE.sinal('', lock && !s.exam ? (v === it.certa ? 'ok' : r.ans === v ? 'bad' : '') : '') + n + '</button>').join('') + '</div>';
    if (it.tipo === 'escrita') { const att = s.att[KK(it)] || 0; const curta = shortAns(it), enD = (it._d || S.disc) === 'ingles'; return '<textarea class="xdta" id="xd-ta" aria-label="A tua resposta" rows="' + (curta ? 2 : Math.max(3, Math.min(10, (it.linhas || 3) + 1))) + '" placeholder="' + (curta ? 'Escreve a palavra ou expressão pedida…' : enD ? 'Escreve a tua resposta…' : 'Escreve a tua resposta por palavras tuas…') + '" ' + (lock ? 'disabled' : '') + '>' + E(s.drafts[KK(it)] != null ? s.drafts[KK(it)] : (lock ? '' : drGet(it) || '')) + '</textarea>' + (lock ? '' : (() => { const mw = minWordsOf(it), cur = wcount(s.drafts[KK(it)] != null ? s.drafts[KK(it)] : drGet(it) || ''); return '<p class="xdhint">' + (att ? 'Tentativa 2 de 2: acrescenta o que falta.' : mw >= 8 ? 'Escreve pelo menos ' + mw + ' palavras, por palavras tuas.' : (it.linhas || 3) >= 3 ? 'Desenvolve: explica com 2 ou 3 frases.' : curta ? 'Escreve só a palavra ou expressão pedida.' : enD && (+it.linhas || 1) <= 1 ? 'Uma frase chega.' : 'Uma ou duas frases chegam.') + (mw >= 8 ? ' <span class="xdwc' + (cur >= mw ? ' ok' : '') + '" id="xd-wc" data-min="' + mw + '">' + cur + ' / ' + mw + ' palavras</span>' : '') + '</p>'; })()); }
    if (it.tipo === 'codigo') return '<div class="xdcode"><div class="xded"><textarea id="xd-code" aria-label="Editor de código Python (Esc e depois Tab para sair)" spellcheck="false" autocapitalize="off" autocomplete="off" autocorrect="off" rows="' + linhas(codigoDe(it, lock)) + '" ' + (lock ? 'readonly' : '') + '>' + E(codigoDe(it, lock)) + '</textarea></div>' + (lock ? '' : '<div class="xdks" role="group" aria-label="Teclas para escrever código">' + TECLAS.map(([n, , d], k) => '<button type="button" data-k="' + k + '"' + (d ? ' aria-label="' + d + '"' : '') + '>' + E(n) + '</button>').join('') + '</div>') + '<div class="xdrun"><button type="button" class="x8p gh sm" id="xd-run">▶ Executar</button>' + (it.dica && !s.exam ? '<button type="button" class="x8p gh sm" id="xd-dica">Dica</button>' : '') + '</div><pre class="xdout" id="xd-out">' + E(s.out && s.out[KK(it)] || 'A saída do programa aparece aqui.') + '</pre></div>';
    if (it.tipo === 'desenho' || it.tipo === 'tarefa3d') return practical(it, r);
    return '<p class="muted">Este tipo de exercício ainda não é suportado.</p>';
  }
  function practical(it, r) {
    const s = S.sess, p = s.drafts[KK(it)] || (s.drafts[KK(it)] = { img: null, ticks: {}, ver: {} }), is3d = it.tipo === 'tarefa3d';
    let h = '';
    if (is3d && it.passos) h += '<ol class="xdsteps">' + it.passos.map(x => '<li>' + E(x) + '</li>').join('') + '</ol>' + (it.resultado ? '<p class="xdres"><b>A captura tem de mostrar:</b> ' + E(it.resultado) + '</p>' : '');
    if (!is3d) h += (it.materiais ? '<p class="xdres"><b>Materiais:</b> ' + E(Array.isArray(it.materiais) ? it.materiais.join(', ') : it.materiais) + '</p>' : '') + (it.tempo ? '<p class="xdres"><b>Tempo:</b> ' + E(it.tempo) + ' min</p>' : '');
    h += '<div class="xdstep"><b>1. ' + (is3d ? 'Envia a captura de ecrã' : 'Desenha aqui ou fotografa o desenho em papel') + '</b>';
    if (!is3d) h += '<div class="xdcanvas"><canvas id="xd-cv" width="900" height="640" role="img" aria-label="Quadro de desenho"></canvas><div class="xdtools"><button type="button" data-pc="#111">Preto</button><button type="button" data-pc="#d33">Vermelho</button><button type="button" data-pc="#2563eb">Azul</button><button type="button" data-pw="2">Fino</button><button type="button" data-pw="6">Grosso</button><button type="button" data-pe="1">Borracha</button><button type="button" id="xd-undo">Anular</button><button type="button" id="xd-clr">Limpar</button></div></div>';
    h += '<input type="file" accept="image/*" id="xd-file" hidden><input type="file" accept="image/*" capture="environment" id="xd-cam" hidden><div class="xdacts"><button type="button" class="x8p gh sm xdup" data-up="xd-file">' + (is3d ? 'Escolher captura de ecrã' : 'Escolher foto do desenho') + '</button>' + (is3d ? '' : '<button type="button" class="x8p gh sm xdup" data-up="xd-cam">Tirar foto agora</button>') + '</div>' + (p.img ? '<img class="xdimg" src="' + p.img + '" alt="A tua imagem">' : '') + '</div>';
    h += '<div class="xdstep"><b>2. Avalia com os critérios</b>' + (it.criterios || []).map((c, k) => '<label class="xdchk"><input type="checkbox" data-ck="' + k + '" ' + (p.ticks[k] ? 'checked' : '') + ' ' + (r ? 'disabled' : '') + '> ' + E(c) + '</label>').join('') + '</div>';
    if ((it.verificacao || []).length) h += '<div class="xdstep"><b>3. Confirma que percebeste</b>' + it.verificacao.map((q, qi) => '<div class="xdvq"><p>' + E(q.enunciado) + '</p>' + (q.tipo === 'vf' ? [[true, 'Verdadeiro'], [false, 'Falso']].map(([v, n]) => '<button type="button" class="xdopt sm' + (p.ver[qi] === v ? ' pick' : '') + (r ? (v === q.certa ? ' ok' : (p.ver[qi] === v ? ' bad' : '')) : '') + '" data-vq="' + qi + '" data-vv="' + v + '" ' + (r ? 'disabled' : '') + '>' + n + '</button>').join('') : (q.opcoes || []).map((o, k) => '<button type="button" class="xdopt sm' + (p.ver[qi] === k ? ' pick' : '') + (r ? (k === q.certa ? ' ok' : (p.ver[qi] === k ? ' bad' : '')) : '') + '" data-vq="' + qi + '" data-vv="' + k + '" ' + (r ? 'disabled' : '') + '><span>' + 'ABCD'[k] + '</span>' + E(o) + '</button>').join('')) + (r && Array.isArray(q.porque) && p.ver[qi] != null && p.ver[qi] !== q.certa && q.porque[p.ver[qi]] ? '<p class="xdwhy"><b>A tua escolha:</b> ' + E(q.porque[p.ver[qi]]) + '</p>' : '') + '</div>').join('') + '</div>';
    return h;
  }
  function navBtns(it, r) {
    const s = S.sess, last = s.i === s.list.length - 1;
    if (!r) {
      const livre = !s.exam && !s.duel; // em prova e em duelo não se vê a resposta antes
      if (it.tipo === 'escrita') return '<button type="button" class="x8p l" id="xd-check">Verificar resposta</button>' + (livre || s.att[KK(it)] ? '<button type="button" class="x8p gh" id="xd-give">' + (s.att[KK(it)] ? 'Ver a resposta-modelo' : 'Não sei') + '</button>' : '');
      if (it.tipo === 'codigo') return '<button type="button" class="x8p l" id="xd-check">Verificar com os testes</button>' + (livre || (s.att[KK(it)] || 0) >= 2 ? '<button type="button" class="x8p gh" id="xd-give">' + ((s.att[KK(it)] || 0) >= 2 ? 'Ver a solução' : 'Não sei') + '</button>' : '');
      if (it.tipo === 'desenho' || it.tipo === 'tarefa3d') return '<button type="button" class="x8p l" id="xd-check">Concluir exercício</button>';
      return (it.zonas ? '<button type="button" class="x8p l" id="xd-zr">Responder</button>' : '') + (livre ? '<button type="button" class="x8p gh" id="xd-skip">Não sei</button>' : '');
    }
    return '<button type="button" class="x8p l" id="xd-next">' + (last ? 'Ver resultado' : 'Seguinte') + '</button>';
  }
  // duas frases que dizem o mesmo por palavras quase iguais: só se mostra uma
  const repete = (a, b) => { const P = t => new Set(String(t || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').match(/[a-z0-9]{3,}/g) || []), A = P(a), B = P(b); if (!A.size || !B.size) return false; let n = 0; A.forEach(w => { if (B.has(w)) n++; }); return n / A.size > .7; };
  function feedback(it, r) {
    const { D0, J0, M0, cx } = ctxDe(it), f = (cx && cx.c.ficha) || {}, mcvf = it.tipo === 'mc' || it.tipo === 'vf', limpa = t => semPrefixo(t);
    let h = '<div class="xdfb ' + (r.ok ? 'ok' : 'bad') + '" role="status" tabindex="-1">' + pxNex(r.ok ? 'certo>parado' : 'errado>parado', 160, true, 'meio') + (D0.id !== 'python' ? EXE.botaoOuvir('e', 'Ouvir a explicação') : '') + '<b>' + (r.ok ? 'Certo!' + (r.rt ? '' : ' <small>+' + (r.xp || 10) + ' XP</small>') : r.gaveup ? 'Vê como se faz' : 'Erraste.') + '</b>';
    // 1. porque falhou e qual era a resposta; o resto fica em «Saber mais»
    const pq = it.tipo === 'mc' && Array.isArray(it.porque) ? it.porque : null, porqueErra = pq && !r.ok && typeof r.ans === 'number' && pq[r.ans], porqueCerta = pq && pq[it.certa] ? limpa(pq[it.certa]) : it.explicacao || '';
    if (porqueErra) h += '<p>' + E(limpa(porqueErra)) + '</p>'; else if (porqueCerta && it.tipo !== 'escrita' && it.tipo !== 'codigo') h += '<p>' + E(porqueCerta) + '</p>';
    if (mcvf && !r.ok) h += '<p class="xdcerta"><span>Resposta certa</span><b>' + E(ansTxt(it, it.certa)) + '</b>' + (porqueErra && porqueCerta && !repete(porqueCerta, porqueErra) ? '<small>' + E(porqueCerta.charAt(0).toUpperCase() + porqueCerta.slice(1)) + '</small>' : '') + '</p>';
    // 9.16: a explicação do exercício (a regra, outro exemplo ou a maneira de não confundir) vê-se sempre, certo ou errado; até à 9.15, nas perguntas de escolha, nunca aparecia
    const ensina = it.explicacao && (pq || it.tipo === 'escrita' || it.tipo === 'codigo') && !(pq && repete(it.explicacao, porqueCerta)) ? '<div class="xdens"><span>Fica a saber</span><p>' + E(it.explicacao) + '</p></div>' : '';
    if (mcvf) h += ensina;
    if (it.depois) h += FIG.html({ img: it.depois }, true);   // 9.9: o desenho corrigido ou completo
    if (it.tipo === 'escrita' && r.g) h += '<ul class="xdcr">' + r.g.cr.map(x => '<li class="' + (x.hit ? 'ok' : '') + '">' + (x.hit ? '✓ ' : '○ ') + E(x.c.ideia) + '</li>').join('') + '</ul>' + (!r.ok && !r.gaveup && (r.g.short || r.g.copy) ? '<p class="xdwhy"><b>Porque ainda não:</b> ' + (r.g.copy ? 'a resposta repete o enunciado ou a ajuda. Só conta quando explicas por palavras tuas.' : (r.g.got >= r.g.min ? 'tens as ideias certas, mas a resposta ficou curta. ' : 'a resposta ficou curta. ') + 'Esta pergunta pede pelo menos ' + minWordsOf(it) + ' palavras.') + '</p>' : '') + (!r.ok && r.g.cr.some(x => !x.hit) ? '<p class="xdwhy"><b>O que faltou:</b> ' + r.g.cr.filter(x => !x.hit).map(x => E(x.c.ideia)).join('; ') + '.</p>' : '') + '<div class="xdmodel"><b>Resposta-modelo</b><p>' + E(it.modelo || '') + '</p></div>'
      /* 9.6: a app só confere ideias por palavras; numa resposta longa, a pessoa compara com os critérios e pode pedir a alguém que a leia */
      + ((it.linhas || 1) >= 4 && S.sess && S.sess.drafts[KK(it)] && !r.gaveup ? '<div class="xdler"><p>A app procura as ideias pelas palavras que usaste. Compara tu com a resposta-modelo: uma ideia dita de outra maneira também conta.</p><button type="button" class="x8p gh sm" id="xd-ler">Pedir a leitura de alguém</button></div>' : '');
    if (it.tipo === 'codigo') h += (r.tests ? '<ul class="xdcr">' + r.tests.map(t => '<li class="' + (t.ok ? 'ok' : '') + '">' + (t.ok ? '✓ ' : '✗ ') + E(t.msg || t.codigo) + (t.err && !t.ok ? '<small>' + E(t.err) + '</small>' + ptErr(t.err) : '') + '</li>').join('') + '</ul>' : '') + (r.gaveup || r.ok ? '<div class="xdmodel"><b>' + (r.ok ? 'Uma solução possível' : 'Solução') + '</b><pre>' + E(it.solucao || '') + '</pre></div>' : '');
    if ((it.tipo === 'desenho' || it.tipo === 'tarefa3d') && FB && fbUser && !isAnon()) h += '<button type="button" class="x8p gh sm xdpeer" id="xd-peer">Pedir a um colega do grupo para confirmar</button><p class="xdhint">A imagem vai só para o teu grupo de estudo e é apagada ao fim de 30 dias.</p>';
    if (!mcvf) h += ensina;
    // o erro mais comum da aula aparece logo quando fala do que a pessoa acabou de trocar; senão, fica em «Saber mais»
    const aula = cx && AULAS.de(D0.id, cx.c.id), comum = aula && !r.ok && aula.e && aula.e[0] ? '<div class="xdens mal"><span>O erro mais comum neste tópico</span><p>' + AULAS.linha(aula.e[0]) + '</p></div>' : '', bate = comum && AULAS.fala(aula.e[0], String(it.enunciado || '') + ' ' + (typeof r.ans === 'number' && it.opcoes ? it.opcoes[r.ans] + ' ' + it.opcoes[it.certa] : ''));
    if (bate) h += comum;
    let m = bate ? '' : comum;
    // 3. não confundir: o que é a opção escolhida e o que é a certa (quando são conceitos ou termos do glossário)
    if (it.tipo === 'mc' && !r.ok && typeof r.ans === 'number' && !(pq && pq[r.ans])) { const a = defDe(J0, it.opcoes[r.ans]), c = defDe(J0, it.opcoes[it.certa]);
      if (a && (!cx || chave(a.t) !== chave(cx.c.nome))) m += '<div class="xdconf"><span>Não confundas</span><p><b>' + E(a.t) + ':</b> ' + E(a.d) + '</p>' + (c && (!cx || chave(c.t) !== chave(cx.c.nome)) ? '<p><b>' + E(c.t) + ':</b> ' + E(c.d) + '</p>' : '') + '</div>'; }
    // 4. a regra do conceito e um exemplo (aberta quando se erra; recolhida quando se acerta)
    if (cx && f.texto) { const corpo = '<p>' + E(f.texto) + '</p>' + (f.exemplo ? '<div class="xdrex"><b>Exemplo</b>' + (D0.id === 'python' ? '<pre>' + E(f.exemplo) + '</pre>' : '<p>' + E(f.exemplo) + '</p>') + '</div>' : '');
      m += '<div class="xdrule"><b>' + E(cx.c.nome) + '</b>' + corpo + '</div>'; }
    else if (!r.ok) { const pts = pontosDe(M0, it, 2); if (pts.length) m += '<div class="xdrule"><span>Da lição' + (M0 ? ' · ' + E(short(M0.titulo)) : '') + '</span><ul class="xdpts">' + pts.map(x => '<li>' + E(x) + '</li>').join('') + '</ul></div>'; }
    // 5. o que fazer a seguir
    m += '<div class="xdfba">' + (S.sess.duel ? '' : '<button type="button" class="x8p gh sm" data-xs="mat">' + 'Ler a aula' + '</button>') + (!S.sess.duel && nexOk() ? '<button type="button" class="x8p gh sm xdnexb" id="xd-nex">' + 'Perguntar ao Nex' + '</button>' : '') + (!S.sess.duel && !r.ok ? '<button type="button" class="x8p gh sm" data-pxperg="' + E(D0.id) + '" data-pxt="' + E(String(it.enunciado || '').slice(0, 140)) + '">Perguntar a um colega</button>' : '') + '</div>';
    h += '<details class="xdmais"><summary>Saber mais' + pxIco('baixo', 18) + '</summary>' + m + '<button type="button" class="xdrep" data-xdrep="' + E(it.id) + '">Há um erro neste exercício</button></details>';
    return h + '</div>';
  }
  function finish(it, ok, ans, extra) {
    const s = S.sess, x0 = xpNow(); const rt = record(it._d || S.disc, it, ok, ans); s.res[KK(it)] = Object.assign({ ok, ans, rt, xp: Math.max(0, xpNow() - x0) }, extra || {});
    if (!(it.id in s.first)) s.first[it.id] = !!ok;
    if (ok) drSet(it, null);
    if (s.duel) L.set('x24-dl-' + s.duel, { first: s.first, field: s.duelField });
    if (['mc', 'vf'].includes(it.tipo) && !it._rq) { const c = document.getElementById('xd-cz'); (s.certeza = s.certeza || {})[it.id] = !!(c && c.checked); s.cz = 0; if (c && c.checked) L.set('x916-certeza', Math.min(3, L.get('x916-certeza', 0) + 1)); }
    s.combo = ok ? s.combo + 1 : 0; s.best = Math.max(s.best, s.combo);
    if (ok && !s.exam && s.combo >= 3 && s.combo % 3 === 0) { try { if (typeof floatXP === 'function') (() => { const el = document.querySelector('.xdcombo') || document.querySelector('.xdtop'); const r = el ? el.getBoundingClientRect() : { left: innerWidth / 2, width: 0, top: 120 }; floatXP(r.left + r.width / 2, r.top, s.combo + ' seguidas!'); })(); } catch (e) { } }
    // à moda do Duolingo: o que falhou volta no fim da lição (com as opções noutra ordem), até acertares
    if (!ok && s.requeue && !s.exam && !it._rq && ['mc', 'vf'].includes(it.tipo)) {
      const c = Object.assign({}, it, { _rq: 1, _key: it.id + '#2' });
      if (it.tipo === 'mc' && !it.zonas && (it.opcoes || []).length > 1) { const ord = shuffle(it.opcoes.map((_, k) => k)); if (ord.every((v, k) => v === k)) ord.push(ord.shift()); c.opcoes = ord.map(k => it.opcoes[k]); if (Array.isArray(it.porque)) c.porque = ord.map(k => it.porque[k]); c.certa = ord.indexOf(it.certa); }
      s.list.push(c); }
    render();
    setTimeout(() => { const f = document.querySelector('.xdfb,.xdplay [role=status],#xd-next'); if (f) { /* 8.3: só desce o que faltar para ler a resposta; uma explicação comprida começa a dois quintos do ecrã, e a pergunta fica à vista por cima */ const n = document.querySelector('.xdnav.xdfix'), t = document.querySelector('.xdtop'), r = f.getBoundingClientRect(), falta = Math.min(r.bottom + 16 - innerHeight + (n ? n.offsetHeight + 12 : 0), r.top - Math.max(innerHeight * .4, t ? t.offsetHeight + 24 : 0)), z = it.zonas && document.querySelector('.xdplay .zn'), desce = z ? Math.min(Math.max(falta, 0), z.getBoundingClientRect().top - 112) : falta; /* 9.9: a figura marcada fica sempre à vista, por cima da correção */ if (desce > 0 || (z && desce < 0)) scrollBy({ top: desce, behavior: 'smooth' }); try { f.focus({ preventScroll: true }); } catch (e) { } } }, 60);
  }
  function bindSess(el, it) {
    const s = S.sess, q = sel => el.querySelector(sel);
    el.querySelectorAll('[data-xs="quit"]').forEach(b => b.onclick = () => {
      const quit = () => { hush(); guardaMeio(s); if (s.duel && !s.sent) { s.sent = 1; duelSend(s); } sair(s); };
      const busy = !s.done && (Object.keys(s.res).length || Object.values(s.drafts).some(v => v && (typeof v === 'string' ? v.trim() : v.img || v.drawn)));
      if (!busy || typeof X11 === 'undefined') { quit(); return; }
      const sh = X11.sheet('Sair da ' + (s.duel ? 'partida' : s.exam ? 'prova' : 'lição') + '?', '<p>' + (s.duel ? 'Se saíres agora, o duelo acaba com as respostas que já deste.' : 'O que já respondeste fica guardado. ' + (s.node ? 'Da próxima vez continuas daqui.' : '')) + '</p><div class="xdacts"><button type="button" class="x8p gh" id="xd-q-no">Continuar</button><button type="button" class="x8p l" id="xd-q-yes">Sair</button></div>');
      sh.sh.querySelector('#xd-q-no').onclick = sh.close; sh.sh.querySelector('#xd-q-yes').onclick = () => { sh.close(); quit(); }; });
    const pe = q('#xd-peer'); if (pe) pe.onclick = () => peer(it, s.drafts[KK(it)] || {});
    const D0 = DISC.find(x => x.id === (it._d || S.disc)) || DISC[0], J0 = CACHE[D0.id] || s.j, M0 = J0 && J0.mods.find(x => x.id === (it.m ? it.m.id : it._m));
    el.querySelectorAll('[data-xs="tools"]').forEach(b => b.onclick = () => openTools(D0, J0, M0 ? M0.id : null));
    el.querySelectorAll('[data-xs="mat"]').forEach(b => b.onclick = () => materia(it));
    el.querySelectorAll('[data-pista]').forEach(b => b.onclick = () => AULAS.carregar(it._d || S.disc).catch(() => null).then(() => {
      const k = KK(it), n = Math.min(AJUDA.MAX, ((s.pista = s.pista || {})[k] || 0) + 1), P = AJUDA.pistas(it, conceitoDe(CACHE[it._d || S.disc] || s.j, it)), ta0 = q('#xd-ta'); s.pista[k] = n; if (ta0) s.drafts[k] = ta0.value; pxSom('abrir');
      if (n === AJUDA.MAX) { if (!(it.id in s.first)) s.first[it.id] = false; if (P.risca >= 0) (s.risca = s.risca || {})[k] = P.risca; if (it.tipo === 'escrita') s.shown[k] = (it.criterios || []).slice(0, 1).map(c => c.ideia).join('. '); }
      const y = scrollY; render(); scrollTo(0, y); const p = document.querySelector('.aj-p'); if (p && p.getBoundingClientRect().bottom > innerHeight - 90) p.scrollIntoView({ block: 'nearest', behavior: RM ? 'auto' : 'smooth' });
    }));
    const au = q('#xd-aula'); if (au) au.onclick = () => { const nd = s.node; S.sess = null; AULAS.abrir(s.j.disc, String(nd).replace(/~p$/, ''), s.volta === 'home' ? 'home' : 'disc'); };
    const sk = q('#xd-skip'); if (sk) sk.onclick = () => finish(it, false, null, { gaveup: true });
    const nb = q('#xd-nex'); if (nb) nb.onclick = () => { const r0 = s.res[KK(it)]; const cx0 = conceitoDe(J0, it); nexOpen({ key: 's:' + KK(it) + ':' + (r0 ? 1 : 0), D: D0, m: M0, it, r: r0, conceito: cx0 && cx0.c }, r0 && !r0.ok ? 'simple' : null); };
    const sp = q('#xd-spk'); if (sp) sp.onclick = () => speak(it._excerto);
    const lr = q('#xd-ler'); if (lr) lr.onclick = () => pxPerguntar(it._d || S.disc, 'Podes ler a minha resposta?', 'Pergunta: ' + String(it.enunciado || '').slice(0, 400) + '\n\nA minha resposta: ' + String(S.sess.drafts[KK(it)] || '').slice(0, 700));
    const nx = q('#xd-next'); if (nx) nx.onclick = () => { hush(); if (s.i < s.list.length - 1) { s.i++; render(); scrollTo(0, 0); } else { s.done = true; guardaMeio(s); render(); scrollTo(0, 0); } };
    const again = q('#xd-again'); if (again) again.onclick = () => start(s.j, shuffle(s.list.filter(x => !(s.res[KK(x)] && s.res[KK(x)].ok))), s.title);
    const back = q('#xd-end'); if (back) back.onclick = () => { S.noScroll = false; if (s.from === 'home') { S.sess = null; go('home'); } else sair(s); };
    const cont = q('#xd-cont'); if (cont) cont.onclick = () => { const nd = trail(s.j).find(x => x.id === cont.dataset.n); if (nd) startConcept(s.j, nd); };
    const fr = q('#xd-frev'); if (fr) fr.onclick = () => { s.drafts[KK(it)] = 1; render(); };
    const adv = () => { if (s.i < s.list.length - 1) { s.i++; render(); } else { T('Cartões revistos. Voltam quando for altura de os rever.'); sair(s); } };
    const fy = q('#xd-fyes'); if (fy) fy.onclick = () => { flashRate(it, true); s.combo++; s.best = Math.max(s.best, s.combo); adv(); };
    const fn = q('#xd-fno'); if (fn) fn.onclick = () => { flashRate(it, false); s.combo = 0; adv(); };
    if (s.done) return;
    if (it.zonas && !s.res[KK(it)]) { const K = KK(it), esc1 = k => { (s.zona = s.zona || {})[K] = k; FIG.escolhe(el, k); try { if (typeof haptic === 'function') haptic(6); } catch (e) { } }, zr = q('#xd-zr');
      el.querySelectorAll('[data-zn]').forEach(b => b.onclick = () => esc1(+b.dataset.zn)); el.querySelectorAll('[data-zp]').forEach(z => z.onclick = () => esc1(+z.dataset.zp));
      if (zr) zr.onclick = () => { const k = (s.zona || {})[K]; if (k == null) { T('Toca primeiro numa zona da figura.'); return; } finish(it, k === it.certa, k); }; }
    el.querySelectorAll('[data-o]').forEach(b => b.onclick = () => { const k = +b.dataset.o; finish(it, k === it.certa, k); });
    el.querySelectorAll('[data-v]').forEach(b => b.onclick = () => { const v = b.dataset.v === 'true'; finish(it, v === it.certa, v); });
    if (it.tipo === 'escrita') {
      const ta = q('#xd-ta'); if (ta) { ta.oninput = () => { s.drafts[KK(it)] = ta.value; if (!s.exam) drSet(it, ta.value); const wc = q('#xd-wc'); if (wc) { const n = wcount(ta.value), m = +wc.dataset.min; wc.textContent = n + ' / ' + m + ' palavras'; wc.classList.toggle('ok', n >= m); } }; if (!s.res[KK(it)]) setTimeout(() => { try { ta.focus({ preventScroll: true }); } catch (e) { } }, 50); }
      const ck = q('#xd-check'); if (ck) ck.onclick = () => {
        const ans = (ta && ta.value || '').trim(); if (ans.length < 3) { T('Escreve a tua resposta primeiro.'); return; }
        const g = grade(it, ans, s.shown[KK(it)]); const att = (s.att[KK(it)] || 0) + 1; s.att[KK(it)] = att;
        if (!g.ok && !(it.id in s.first)) s.first[it.id] = false;
        if (g.ok || att >= 2 || s.exam) finish(it, g.ok, ans, { g });
        else { s.drafts[KK(it)] = ans; render(); const miss = g.cr.filter(x => !x.hit).map(x => x.c.ideia); const box = document.createElement('div'); box.className = 'xdfb bad'; box.setAttribute('role', 'status'); const lv3 = (it.nivel || 1) >= 3 || (it._d || S.disc) === 'ingles'; if (!lv3 && miss[0]) s.shown[KK(it)] = (s.shown[KK(it)] || '') + ' ' + miss[0]; box.innerHTML = '<b>' + (g.copy ? 'Responde por palavras tuas: copiar o enunciado ou a ajuda não conta.' : g.short ? 'Desenvolve mais: faltam ' + Math.max(1, minWordsOf(it) - wcount(ans)) + ' palavras.' : 'Quase! ' + (miss.length === 1 ? 'Falta uma ideia' : 'Faltam ' + miss.length + ' ideias')) + '</b>' + (g.copy || g.short ? '' : lv3 ? '<p>Relê a pergunta: o que é que ela pede exatamente? Usa as palavras da aula.</p>' : '<p>Pensa nisto: ' + E(miss[0]) + '.</p>'); const c = document.querySelector('.xdcard'); if (c) c.appendChild(box); }
      };
      const gv = q('#xd-give'); if (gv) gv.onclick = () => finish(it, false, (ta && ta.value) || '', { g: grade(it, (ta && ta.value) || '', s.shown[KK(it)]), gaveup: true });
    }
    if (it.tipo === 'codigo') {
      const ed = q('#xd-code'), out = q('#xd-out');
      if (ed) {
        ed.oninput = () => { s.drafts[KK(it)] = ed.value; if (!s.exam) drSet(it, ed.value); const n = linhas(ed.value); if (ed.rows !== n) ed.rows = n; };
        // Tab avança quatro espaços, Enter mantém o avanço da linha (e avança mais quatro depois de «:») e Apagar recua quatro de uma vez
        ed.onkeydown = e => { if (e.isComposing) return; if (e.key === 'Escape') { ed._esc = 1; return; } if (e.key === 'Tab' && ed._esc) { ed._esc = 0; return; } ed._esc = 0; const a = ed.selectionStart, l = ed.value.slice(ed.value.lastIndexOf('\n', a - 1) + 1, a);
          if (e.key === 'Tab' && !e.shiftKey) { e.preventDefault(); metePy(ed, '    '); } else if (e.key === 'Enter' && !e.ctrlKey && !e.metaKey) { const av = /^ */.exec(l)[0] + (/:\s*(#.*)?$/.test(l) ? '    ' : ''); if (av) { e.preventDefault(); metePy(ed, '\n' + av); } } else if (e.key === 'Backspace' && a === ed.selectionEnd && l && !l.trim() && l.length % 4 === 0) { e.preventDefault(); ed.selectionStart = a - 4; metePy(ed, ''); } };
        el.querySelectorAll('.xdks button').forEach(b => { b.onpointerdown = e => e.preventDefault(); /* o teclado do telemóvel não se fecha */ b.onclick = () => { const [t, v] = TECLAS[b.dataset.k][1]; if (document.activeElement !== ed) ed.focus({ preventScroll: true }); metePy(ed, t, v); }; });
      }
      const show = t => { s.out = s.out || {}; s.out[KK(it)] = t; if (out) out.textContent = t; };
      const run = (tests) => { if (s.pyBusy) return Promise.resolve(null); s.pyBusy = 1; el.querySelectorAll('#xd-run,#xd-check').forEach(b => b.disabled = true); show(PY ? 'A correr…' : 'A preparar o Python (só da primeira vez demora)…'); return pyRun(ed.value, tests).catch(e => ({ out: '', err: e.message, tests: [] })).then(r => { s.pyBusy = 0; el.querySelectorAll('#xd-run,#xd-check').forEach(b => b.disabled = false); return r; }); };
      const rb = q('#xd-run'); if (rb) rb.onclick = () => run([]).then(r => { if (!r) return; show((r.out || '') + (r.err ? (r.out ? '\n' : '') + r.err : '') || '(o programa não escreveu nada)'); const ex = el.querySelector('.xderr'); if (ex) ex.remove(); if (r.err && out) out.insertAdjacentHTML('afterend', '<div class="xderr">' + ptErr(r.err) + '</div>'); });
      const db = q('#xd-dica'); if (db) db.onclick = () => T(it.dica);
      const ck = q('#xd-check'); if (ck) ck.onclick = () => { run(it.testes || []).then(r => { if (!r) return;
        ck.disabled = false; let tests = r.tests || []; let ok;
        if (it.saida != null) { const okOut = String(r.out || '').trim() === String(it.saida).trim(); tests = [{ ok: okOut && !r.err, msg: 'O programa escreve exatamente: ' + String(it.saida).slice(0, 120), err: okOut ? '' : 'Escreveu: ' + String(r.out || '').slice(0, 200) }]; }
        if (r.err && !tests.length) tests = [{ ok: false, msg: 'O programa correu sem erros', err: r.err }];
        ok = tests.length > 0 && tests.every(t => t.ok) && !r.err;
        show((r.out || '') + (r.err ? (r.out ? '\n' : '') + r.err : ''));
        const att = (s.att[KK(it)] || 0) + 1; s.att[KK(it)] = att;
        if (ok || s.exam) finish(it, ok, ed.value, { tests });
        else { render(); const box = document.createElement('div'); box.className = 'xdfb bad'; box.innerHTML = '<b>Ainda não passou em todos os testes</b><ul class="xdcr">' + tests.map(t => '<li class="' + (t.ok ? 'ok' : '') + '">' + (t.ok ? '✓ ' : '✗ ') + E(t.msg || t.codigo) + (t.err && !t.ok ? '<small>' + E(t.err) + '</small>' + ptErr(t.err) : '') + '</li>').join('') + '</ul>'; const c = document.querySelector('.xdcard'); if (c) c.appendChild(box); }
      }); };
      const gv = q('#xd-give'); if (gv) gv.onclick = () => finish(it, false, ed.value, { gaveup: true });
    }
    if (it.tipo === 'desenho' || it.tipo === 'tarefa3d') {
      const p = s.drafts[KK(it)];
      el.querySelectorAll('[data-ck]').forEach(c => c.onchange = () => { p.ticks[c.dataset.ck] = c.checked; });
      el.querySelectorAll('[data-vq]').forEach(b => b.onclick = () => { const qi = +b.dataset.vq, q2 = it.verificacao[qi]; p.ver[qi] = q2.tipo === 'vf' ? b.dataset.vv === 'true' : +b.dataset.vv; el.querySelectorAll('[data-vq="' + qi + '"]').forEach(x => x.classList.toggle('pick', x === b)); });
      el.querySelectorAll('[data-up]').forEach(b => b.onclick = () => { const i = q('#' + b.dataset.up); if (i) i.click(); });
      ['#xd-file', '#xd-cam'].forEach(sel => { const f = q(sel); if (f) f.onchange = () => { const file = f.files && f.files[0]; if (!file) return; shrink(file).then(u => { p.img = u; p.drawn = false; render(); }); }; });
      const cv = q('#xd-cv'); if (cv) canvas(cv, p);
      const ck = q('#xd-check'); if (ck) ck.onclick = () => {
        if (it.tipo === 'tarefa3d' && !p.img) { T('Envia a captura de ecrã do Blender primeiro.'); return; }
        if (it.tipo === 'desenho' && !p.img && !p.drawn) { T('Desenha no quadro ou fotografa o teu desenho primeiro.'); return; }
        const vs = it.verificacao || []; if (vs.some((_, i) => p.ver[i] == null)) { T('Responde às perguntas de verificação.'); return; }
        const n = (it.criterios || []).length, t = Object.values(p.ticks).filter(Boolean).length, vOk = vs.every((q2, i) => p.ver[i] === q2.certa);
        const ok = vOk && (n === 0 || t >= Math.ceil(n * 0.7));
        if (!p.img && p.drawn) { try { const cv2 = q('#xd-cv'); if (cv2) p.cvimg = cv2.toDataURL('image/jpeg', .8); } catch (e) { } }
        finish(it, ok, (p.img ? '[imagem] ' : '') + t + '/' + n + ' critérios', { pr: true });
        if (!vOk) T('Revê as perguntas de verificação: a técnica não ficou certa.'); else if (!ok) T('Ainda faltam critérios: melhora o trabalho e tenta outra vez mais tarde.');
      };
    }
  }
  function shrink(file) { return new Promise(res => { const r = new FileReader(); r.onload = () => { const im = new Image(); im.onload = () => { const k = Math.min(1, 1100 / Math.max(im.width, im.height)); const c = document.createElement('canvas'); c.width = Math.round(im.width * k); c.height = Math.round(im.height * k); c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); res(c.toDataURL('image/jpeg', .82)); }; im.onerror = () => res(r.result); im.src = r.result; }; r.readAsDataURL(file); }); }
  function canvas(cv, p) {
    const ctx = cv.getContext('2d'); ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, cv.width, cv.height); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    const hist = p.strokes || (p.strokes = []); let cur = null, col = '#111', w = 3, er = false;
    const redraw = () => { ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, cv.width, cv.height); hist.forEach(s => { ctx.strokeStyle = s.c; ctx.lineWidth = s.w; ctx.beginPath(); s.p.forEach((pt, i) => i ? ctx.lineTo(pt[0], pt[1]) : ctx.moveTo(pt[0], pt[1])); ctx.stroke(); }); };
    redraw();
    const pos = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) * cv.width / r.width, (e.clientY - r.top) * cv.height / r.height]; };
    cv.onpointerdown = e => { e.preventDefault(); cv.setPointerCapture(e.pointerId); const pr = e.pressure && e.pointerType === 'pen' ? e.pressure : 1; cur = { c: er ? '#fff' : col, w: (er ? 22 : w) * (0.6 + pr * 0.6), p: [pos(e)] }; hist.push(cur); };
    cv.onpointermove = e => { if (!cur) return; const pt = pos(e); cur.p.push(pt); const a = cur.p[cur.p.length - 2]; ctx.strokeStyle = cur.c; ctx.lineWidth = cur.w; ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(pt[0], pt[1]); ctx.stroke(); };
    cv.onpointerup = cv.onpointercancel = () => { if (cur && cur.p.length === 1) { const pt = cur.p[0]; ctx.fillStyle = cur.c; ctx.beginPath(); ctx.arc(pt[0], pt[1], cur.w / 2, 0, 7); ctx.fill(); } if (cur) { const len = st2 => st2.p.reduce((a, pt, i) => i ? a + Math.hypot(pt[0] - st2.p[i - 1][0], pt[1] - st2.p[i - 1][1]) : 0, 0); p.drawn = hist.filter(x => x.c !== '#fff').reduce((a, x) => a + len(x), 0) > 120; } cur = null; };
    const box = cv.parentNode;
    const mark = () => box.querySelectorAll('[data-pc],[data-pw],[data-pe]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.pc ? !er && b.dataset.pc === col : b.dataset.pw ? !er && +b.dataset.pw === w : er)));
    box.querySelectorAll('[data-pc]').forEach(b => b.onclick = () => { col = b.dataset.pc; er = false; mark(); });
    box.querySelectorAll('[data-pw]').forEach(b => b.onclick = () => { w = +b.dataset.pw; er = false; mark(); });
    box.querySelectorAll('[data-pe]').forEach(b => b.onclick = () => { er = true; mark(); }); mark();
    const u = box.querySelector('#xd-undo'); if (u) u.onclick = () => { hist.pop(); redraw(); p.drawn = hist.some(s => s.c !== '#fff'); };
    const c = box.querySelector('#xd-clr'); if (c) c.onclick = () => { hist.length = 0; redraw(); p.drawn = false; };
  }
  // 9.6: um tópico só fica dominado com três estrelas e duas revisões espaçadas (3 e 10 dias depois)
  function falta(s, nd) {
    if (!nd) return ''; const e = nodeState(nd, stat(s.j.disc)), n = Math.max(0, 2 - (e.rev || 0));
    return '<p class="muted">' + (e.dom ? 'Este tópico está dominado.' : e.stars < 3 ? 'Refaz as que falhaste para chegares às três estrelas.' : 'Faltam ' + (n === 2 ? 'duas revisões curtas' : 'uma revisão curta') + ' para o dares por dominado: a próxima é daqui a ' + (n === 2 ? '3' : '7') + ' dias, em Praticar, Rever.').replace('Faltam uma', 'Falta uma') + '</p>';
  }
  // o que se acertou sem ter a certeza e o que se julgava saber: só aparece a quem usou «Tenho a certeza»
  function certeza(s, ex) {
    const C = s.certeza || {}; if (!Object.values(C).some(Boolean)) return ''; const f = (x, sim) => x.id in C && !!s.first[x.id] === sim && C[x.id] !== sim, sorte = ex.filter(x => f(x, true)), engano = ex.filter(x => f(x, false));
    const lista = L0 => '<ul>' + L0.slice(0, 6).map(x => '<li>' + E(String(x.enunciado || '').split('\n')[0].slice(0, 160)) + '</li>').join('') + '</ul>';
    return sorte.length || engano.length ? '<div class="exe-sr">' + (engano.length ? '<h2>Julgavas saber</h2>' + lista(engano) : '') + (sorte.length ? '<h2>Acertaste sem ter a certeza</h2>' + lista(sorte) : '') + '</div>' : '<p class="muted">Sabias bem o que sabias: acertaste sempre que tiveste a certeza.</p>';
  }
  function summary() {
    const s = S.sess, ex = s.list.filter(x => !x._rq), n = ex.length;
    const ok1 = ex.filter(x => s.first[x.id]).length, okAll = ex.filter(x => (s.res[KK(x)] && s.res[KK(x)].ok) || s.list.some(y => y._rq && y.id === x.id && s.res[KK(y)] && s.res[KK(y)].ok)).length;
    const xp = Math.max(0, xpNow() - (s.xp0 || 0));
    const stars = n ? (ok1 === n ? 3 : ok1 / n >= 0.75 ? 2 : 1) : 3, nota = n ? Math.round(ok1 / n * 200) / 10 : 0;
    if (s.node && !s.saved) { s.saved = 1; const nd = trail(s.j).find(x => x.id === s.node); if (nd && okAll / Math.max(1, n) >= 0.6) saveNode(s.j.disc, s.node, stars); }
    if (s.node && !s.duel && s.ult === undefined) { const U = L.get('x916-ult', {}) || {}, ku = daConta() + s.j.disc + ':' + s.node; s.ult = U[ku] || null; U[ku] = [ok1, n, Date.now()]; L.set('x916-ult', U); }
    const comparar = s.ult && s.ult[1] ? '<p class="muted">Da última vez acertaste à primeira ' + s.ult[0] + ' de ' + s.ult[1] + '. Hoje, ' + ok1 + (n === s.ult[1] ? '' : ' de ' + n) + '.</p>' : '';
    try { if (stars === 3 && !s.exam && typeof burst === 'function') burst(innerWidth / 2, innerHeight / 3, 40); } catch (e) { }
    let nxt = null; if (s.node && s.j) { const st0 = stat(s.j.disc); nxt = nextNode(s.j, st0, s.node); }
    const nd0 = s.node && trail(s.j).find(x => x.id === s.node), passed = !nd0 || nodeState(nd0, stat(s.j.disc)).done;
    // 9.15: o título diz o que aconteceu desta vez. Abaixo de 60 % não há estrelas nem «Quase!»: diz-se quantas acertou e o que falhou
    const foi = !n || okAll / n >= .6, naoFoi = () => { const F = ex.filter(x => !((s.res[KK(x)] && s.res[KK(x)].ok) || s.list.some(y => y._rq && y.id === x.id && s.res[KK(y)] && s.res[KK(y)].ok))), C = [...new Set(F.map(x => { const c = conceitoDe(CACHE[x._d || S.disc] || s.j, x); return c && c.c.nome; }).filter(Boolean))], L = C.length > 1 ? C : F.map(x => String(x.enunciado || '').split('\n')[0]).filter(Boolean);
      return '<p class="muted">' + (!passed ? 'Com 60% de respostas certas passas este tópico. Lê a aula e volta a treinar.' : nd0 ? 'Já tinhas passado este tópico, e isso não se perde. Vê o que falhou e volta a treinar.' : 'Vê o que falhou antes de continuares.') + '</p>' + (L.length ? '<div class="exe-sr"><h2>O que falhou</h2><ul>' + L.slice(0, 4).map(x => '<li>' + E(x.length > 130 ? x.slice(0, 127) + '…' : x) + '</li>').join('') + (L.length > 4 ? '<li>e mais ' + (L.length - 4) + ', em «Rever as respostas»</li>' : '') + '</ul></div>' : ''); };
    let memMsg = '';
    if (s.mem && s.j) { if (!s.memDone) { s.memDone = []; const st1 = stat(s.j.disc); s.mem.forEach(id => { const nd = trail(s.j).find(x => x.id === id); if (!nd) return; const its = ex.filter(x => nd.items.some(i => i.id === x.id)); if (its.length && its.every(x => s.first[x.id])) { saveNode(s.j.disc, id, nodeState(nd, st1).stars); s.memDone.push(nd.lab); } }); }
      memMsg = '<p class="muted xdmemmsg">' + (s.memDone.length ? 'Já te lembras outra vez: ' + E(s.memDone.join(', ')) + '. A próxima revisão destes tópicos fica mais afastada.' : 'Nenhum tópico ficou com tudo certo à primeira: voltam a aparecer para rever.') + '</p>'; }
    if (s.duel) return '<div class="xdwrap"><div class="card xdsum"><div class="eyebrow">' + E(s.title) + '</div><h1>' + Math.min(5, ok1) + ' de 5</h1><p class="muted">O resultado foi enviado. Vês quem ganhou na Comunidade, em Duelos, quando o teu colega jogar.</p>' + review(s, ex) + '<div class="xdacts"><button type="button" class="x8p l" id="xd-end">Fechar</button></div></div></div>';
    return '<div class="xdwrap"><div class="card xdsum">' + pxNex(!foi || (n && ok1 / n < 0.5) ? 'errado' : n && ok1 === n ? 'coroa' : 'vitoria', 170, true, 'corpo') +
      (s.exam ? '<h1>' + ok1 + ' de ' + n + ' certas</h1><p class="xdnota">' + nota.toLocaleString('pt-PT') + ' valores</p>' : !foi ? '<h1>Acertaste ' + okAll + ' de ' + n + '</h1>' + naoFoi() : '<div class="xdstars" role="img" aria-label="' + stars + (stars === 1 ? ' estrela' : ' estrelas') + ' em 3">' + [1, 2, 3].map(k => '<span class="' + (k <= stars ? 'on' : '') + '">' + (pxIco('estrela', 54, true)) + '</span>').join('') + '</div><h1>' + (stars === 3 ? 'Acertaste tudo à primeira' : stars === 2 ? 'Passaste, com poucos erros' : 'Passaste.') + '</h1>' + falta(s, nd0)) +
      (s.acabou ? '<p class="muted">O tempo acabou. O que ficou por responder conta como errado.</p>' : '') +
      '<div class="xdsg"><div><b>+' + xp + '</b><span>XP</span></div><div><b>' + (n ? Math.round(ok1 / n * 100) : 0) + '%</b><span>à primeira</span></div><div><b>' + s.best + '</b><span>seguidas</span></div></div>' +
      comparar + memMsg + (okAll < n ? '<p class="muted">Os que falhaste voltam mais tarde, para rever.</p>' : (ex.some(x => s.res[KK(x)] && s.res[KK(x)].rt) ? '<p class="muted">Os exercícios em que já tinhas acertado não dão XP outra vez.</p>' : '')) +
      certeza(s, ex) + (n ? review(s, ex) : '') +
      '<div class="xdacts">' + (s.node && !passed ? (s.volta === 'aprender' ? '' : '<button type="button" class="x8p l" id="xd-aula">Ler a aula</button>') + '<button type="button" class="x8p ' + (s.volta === 'aprender' ? 'l' : 'gh') + '" id="xd-cont" data-n="' + E(s.node) + '">' + 'Praticar outra vez</button>' : nxt && s.node ? '<button type="button" class="x8p l" id="xd-cont" data-n="' + E(nxt.id) + '">Continuar: ' + E(nxt.lab) + (nxt.m.id !== (nd0 || {}).m?.id ? ' · ' + E(short(nxt.m.titulo)) : '') + '</button>' : '') + (!s.node && okAll < n ? '<button type="button" class="x8p l" id="xd-again">Refazer os errados (' + (n - okAll) + ')</button>' : '') + '<button type="button" class="x8p gh" id="xd-end">' + (s.volta === 'pratica' ? 'Voltar a Praticar' : s.volta === 'aprender' ? 'Voltar à aula' : s.volta === 'home' || s.from === 'home' ? 'Voltar ao meu estudo' : 'Voltar aos temas') + '</button></div></div></div>';
  }
  // correção de cada pergunta no fim da prova (no teste e no duelo não se vê nada antes)
  function review(s, ex) { const bad = ex.filter(x => !(s.res[KK(x)] || {}).ok).length;
    return '<details class="xdrev"' + (bad && bad <= 4 ? ' open' : '') + '><summary>Rever as respostas' + (bad ? ' · ' + bad + (bad === 1 ? ' errada' : ' erradas') : ' · todas certas') + '</summary><ol>' + ex.map(x => { const r = s.res[KK(x)] || {}, pq = x.tipo === 'mc' && Array.isArray(x.porque) ? x.porque : null, cx = conceitoDe(CACHE[x._d || S.disc] || s.j, x);
      return '<li class="' + (r.ok ? 'ok' : 'bad') + '"><b>' + (r.ok ? '✓ ' : '✗ ') + E(String(x.enunciado || '').slice(0, 220)) + '</b>' +
        (r.ans != null && r.ans !== '' && !r.ok && !['desenho', 'tarefa3d'].includes(x.tipo) ? '<span class="rv-a">A tua resposta: ' + E(String(ansTxt(x, r.ans)).slice(0, 300)) + '</span>' : '') +
        (x.tipo === 'escrita' && r.g ? '<span>' + r.g.cr.map(c => (c.hit ? '✓ ' : '○ ') + E(c.c.ideia)).join(' · ') + '</span>' : '') +
        '<span class="rv-c">' + (r.ok ? 'Resposta: ' : 'Resposta certa: ') + E(String(x.tipo === 'mc' || x.tipo === 'vf' ? ansTxt(x, x.certa) : certTxt(x)).slice(0, 400)) + '</span>' +
        (!r.ok && pq && typeof r.ans === 'number' && pq[r.ans] ? '<small>' + E(semPrefixo(pq[r.ans])) + '</small>' : '') +
        (x.explicacao ? '<small>' + E(x.explicacao) + '</small>' : pq && pq[x.certa] ? '<small>' + E(semPrefixo(pq[x.certa])) + '</small>' : '') +
        (!r.ok && cx && cx.c.ficha && cx.c.ficha.texto ? '<details class="rv-r"><summary>' + E(cx.c.nome) + ': rever a matéria</summary><p>' + E(cx.c.ficha.texto) + '</p></details>' : '') + '</li>'; }).join('') + '</ol></details>'; }
  /* ---------- revisão por um colega (desenhos e capturas do Blender) ---------- */
  function small(url) { return new Promise(res => { const im = new Image(); im.onload = () => { const k = Math.min(1, 640 / Math.max(im.width, im.height)); const c = document.createElement('canvas'); c.width = Math.round(im.width * k); c.height = Math.round(im.height * k); const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(im, 0, 0, c.width, c.height); let q = .7, u = c.toDataURL('image/jpeg', q); while (u.length > 150000 && q > .3) { q -= .1; u = c.toDataURL('image/jpeg', q); } res(u); }; im.onerror = () => res(null); im.src = url; }); }
  function peer(it, p) {
    const src = p.img || p.cvimg; if (!src) { T('Não há imagem para enviar.'); return; }
    const F = FB.Fs; F.getDocs(F.query(fcol('grupos'), F.where('membros.' + uid, '==', true))).then(qs => {
      const gs = qs.docs.map(d => Object.assign({ id: d.id }, d.data())).filter(g => !g.apagado);
      if (!gs.length) { T('Para pedires a um colega, entra num grupo de estudo ou cria um, em Comunidade, Mensagens.'); return; }
      const sh = X11.sheet('Pedir confirmação', '<p class="x8sub">Escolhe o grupo. Os colegas veem a imagem e os critérios e dizem-te se concordam.</p><div class="xddp">' + gs.map(g => '<button type="button" data-pg="' + E(g.id) + '" style="--xd:#9178E6">' + E(g.nome) + '</button>').join('') + '</div>');
      sh.sh.querySelectorAll('[data-pg]').forEach(b => b.onclick = () => { b.disabled = true; small(src).then(img => { if (!img) throw new Error('img');
        const D = DISC.find(x => x.id === (it._d || S.disc)) || { n: '' };
        const text = ('Pedido de revisão · ' + D.n + ': ' + String(it.enunciado || '').slice(0, 160) + ' · Critérios: ' + (it.criterios || []).slice(0, 4).join('; ')).slice(0, 487) + ' · Concordas?';
        return addRitmo('canais/' + b.dataset.pg + '/msgs', { uid, text, ts: Date.now(), img }, 'ultimaMsg'); }).then(() => { sh.close(); T('Enviado para o grupo. As respostas aparecem em Comunidade, Mensagens.'); }).catch(e => { b.disabled = false; T(e && e.code === 'x-filtro' ? e.message : 'Não foi possível enviar. Tenta outra vez.'); }); });
    }).catch(() => T('Não foi possível ver os teus grupos. Verifica a internet.'));
  }

  /* ---------- erros do Python explicados em português ---------- */
  const PTE = [
    [/IndentationError|unexpected indent|expected an indented block/, 'Erro de indentação: as linhas dentro de um if, for, while ou def têm de ter 4 espaços a mais do que a linha de cima, todas iguais.'],
    [/SyntaxError/, 'Erro de sintaxe: falta ou sobra alguma coisa na escrita (dois pontos no fim do if/for/def, parênteses ou aspas por fechar).'],
    [/NameError: name '([^']+)'/, 'Usaste «$1» antes de o criar, ou escreveste o nome de forma diferente (maiúsculas contam).'],
    [/TypeError: can only concatenate str|unsupported operand|must be str, not/, 'Estás a juntar tipos diferentes (por exemplo texto + número). Converte com str() ou int().'],
    [/TypeError: .*takes (\d+) positional argument/, 'A função recebeu um número de argumentos diferente do que espera.'],
    [/TypeError/, 'Tipo errado: a operação não funciona com este tipo de valor.'],
    [/ValueError/, 'O valor não serve para esta operação (por exemplo int("abc")).'],
    [/ZeroDivisionError/, 'Divisão por zero: confirma o valor do divisor antes de dividir.'],
    [/IndexError/, 'Posição fora da lista: lembra-te que as posições começam em 0 e a última é len(lista) - 1.'],
    [/KeyError: (.+)/, 'A chave $1 não existe no dicionário. Usa .get() ou confirma com «in».'],
    [/AttributeError: '(\w+)' object has no attribute '(\w+)'/, 'O tipo «$1» não tem «$2»: confirma o nome do método ou o tipo da variável.'],
    [/RecursionError/, 'Recursão infinita: a função chama-se a si própria sem chegar ao caso de paragem.'],
    [/demorou mais de 8 segundos/, 'O programa não acabou: confirma se o ciclo tem uma condição que fica falsa.'],
    [/input\(\) não está disponível/, 'Aqui não há input(): usa os parâmetros da função ou valores no código.']
  ];
  function ptErr(err) { const e = String(err || ''); for (const [re, t] of PTE) { const m = e.match(re); if (m) { const ln = (e.match(/line (\d+)/) || [])[1]; return '<p class="xdpte"><b>O que quer dizer:</b> ' + E(t.replace(/\$(\d)/g, (_, d) => m[+d] || '')) + (ln ? ' (linha ' + ln + ')' : '') + '</p>'; } } return ''; }

  /* ---------- ouvir (Inglês): voz do próprio aparelho, sem internet ---------- */
  function speak(txt) { pxFalar(String(txt || '').slice(0, 3000), 'en-GB', null, () => T('Este aparelho não consegue ler o texto em voz alta.')); }

  /* ---------- cartões de memória (a partir das ideias-chave das lições) ---------- */
  const CARD_BAD = new Set('corretamente sempre tambem atraves exemplo exemplos importante portugues ingles vocabulario quando porque entre outro outra outros outras sobre depois antes muito pouco forma formas maneira podem pode deve devem tambem ainda'.split(' '));
  function cardsOf(j) { if (j._cards && (j._cardsF || !FERR[j.disc])) return j._cards; j._cardsF = !!FERR[j.disc]; const out = [], en = j.disc === 'ingles', F = FERR[j.disc], gl = F ? new Set(F.glossario.map(g => norm(g.termo))) : null;
    const okM = new Set(trail(j).filter(nd => nd.grp[0] === 'a').flatMap(nd => nd.items.map(i => i._m)));
    j.mods.filter(m => okM.has(m.id)).forEach(m => ((m.licao || {}).pontos || []).forEach((p, k) => {
      const ws = String(p).split(/\s+/), toks = ws.map(w => w.replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu, '')), cnt = {};
      toks.forEach(c => { const n = norm(c); cnt[n] = (cnt[n] || 0) + 1; });
      let best = -1, bs = 0;
      toks.forEach((c, i) => { const n = norm(c); if (c.length < 5 || /[^\p{L}\p{N}-]/u.test(c) || STOP.has(n) || CARD_BAD.has(n) || /mente$/.test(n) || cnt[n] > 1) return;
        if (en && /[\u00c0-\u00ff]/.test(c)) return; // no Inglês, só palavras inglesas
        const sc = c.length + (gl && gl.has(n) ? 20 : 0) + (/^\p{Lu}/u.test(c) && i > 0 ? 3 : 0); if (sc > bs) { bs = sc; best = i; } });
      if (best < 0) return; const word = toks[best], front = ws.map((w, i) => i === best ? w.replace(word, '_____') : w).join(' ');
      if (front.indexOf('_____') < 0) return; out.push({ id: m.id + '-p' + k, m, front, word, full: p }); }));
    return (j._cards = out); }
  const FCK = d => 'x22-fc-' + d, DAYMS = 864e5, FGAP = [1, 3, 7, 16, 35];
  function flashDue(d, j) { const st0 = L.get(FCK(d), {}), now = Date.now(); return cardsOf(j).filter(c => !st0[c.id] || st0[c.id].due <= now).length; }
  function startFlash(j) { const st0 = L.get(FCK(j.disc), {}), now = Date.now(); let pool = cardsOf(j).filter(c => !st0[c.id] || st0[c.id].due <= now);
    const seenM = new Set(stat(j.disc) ? Object.keys(stat(j.disc)).map(id => (j.byId[id] || {})._m) : []); const pri = pool.filter(c => seenM.has(c.m.id)); pool = (pri.length >= 5 ? pri : pool).slice(0, 15);
    if (!pool.length) { T('Não há cartões para hoje. Volta amanhã.'); return; }
    S.sess = { j, list: pool.map(c => Object.assign({ tipo: 'flash' }, c)), i: 0, title: 'Cartões de memória', res: {}, att: {}, drafts: {}, combo: 0, best: 0, first: {}, flash: true, volta: ['home', 'pratica', 'aprender'].includes(view) ? view : '' }; render(); if (view !== 'disc') { host(); go('disc'); } scrollTo(0, 0); }
  function flashRate(c, ok) { const st0 = L.get(FCK(S.sess.j.disc), {}), cur = st0[c.id] || { b: 0 }; const b = ok ? Math.min(FGAP.length - 1, (cur.b | 0) + 1) : 0; st0[c.id] = { b, due: Date.now() + (ok ? FGAP[b] : 0.3) * DAYMS }; L.set(FCK(S.sess.j.disc), st0); }

  /* ---------- revisão de hoje: o que erraste em todas as disciplinas, misturado ---------- */
  function dueAll() { const used = new Set(); (typeof allItems === 'function' ? allItems() : []).forEach(i => { if (i && i.k && i.k.indexOf('d:') === 0) used.add(i.k.split(':')[1]); });
    return Promise.all([...used].filter(d => DISC.some(x => x.id === d)).map(d => load(d).then(j => due(j, stat(d)).map(it => Object.assign(it, { _d: d }))).catch(() => []))).then(a => a.flat()); }
  function startToday() { dueAll().then(list => { if (!list.length) { T('Nada para rever hoje.'); return; } const j = CACHE[list[0]._d]; S.disc = list[0]._d; host(); S.forceR = true; go('disc'); start(j, shuffle(list).slice(0, 10), 'Revisão de hoje', false, { requeue: true, from: 'home' }); }); }

  /* ---------- ligação à app ---------- */
  // Lista de disciplinas: Matemática + as do manual; as restantes "em breve"
  if (typeof SUBJ !== 'undefined') {
    const keep = SUBJ.filter(x => x.on);
    const soon = SUBJ.filter(x => !x.on && !['py', 'fil', 'pt', 'des', 'ing', 'psi', 'hca'].includes(x.id));
    SUBJ.length = 0; keep.forEach(x => SUBJ.push(x));
    DISC.forEach((d, k) => SUBJ.push({ id: 'd_' + d.id, n: d.n, ic: d.ic, g: ['g2', 'g4', 'g1', 'g2', 'g3', 'g3', 'g1', 'g3', 'g5'][k], on: true, disc: d.id, mods: [{ id: d.id, n: d.d }] }));
    soon.forEach(x => SUBJ.push(x));
  }
  const _sc = typeof subjCard === 'function' ? subjCard : null;
  if (_sc) subjCard = function (s) { if (!s.disc) return _sc(s); const D = DISC.find(x => x.id === s.disc); const st0 = stat(s.disc); const n = Object.values(st0).filter(a => a.lastOk).length, j = CACHE[s.disc];
    let line = E(D.d), pc = null;
    if (j) { const main = trail(j).filter(nd => nd.grp[0] === 'a'), dn = main.filter(nd => nodeState(nd, st0).done).length, nx = nextNode(j, st0); pc = main.length ? Math.round(dn / main.length * 100) : 0; if (Object.keys(st0).length && nx) line = 'Continuar: <b>' + E(nx.lab) + '</b>'; }
    else setTimeout(() => load(s.disc).then(() => { const el = document.querySelector('.xdsubj[data-disc="' + s.disc + '"]'); if (el && el.isConnected) { const t = document.createElement('div'); t.innerHTML = subjCard(s); el.replaceWith(t.firstChild); } }).catch(() => { }), 400 + Math.random() * 800);
    return discMosaico({ cls: 'xdsubj', attr: 'data-disc="' + E(s.disc) + '"', cor: D.cor, peca: (PXD[s.disc] || ['estudar'])[0], nome: j && j.titulo_app || s.n, linha: line, pct: pc, nota: Object.keys(st0).length ? n + (n === 1 ? ' exercício certo' : ' exercícios certos') : 'Começar' }); };
  document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-disc],[data-subj^="d_"]'); if (!b) return; e.stopPropagation(); e.preventDefault(); open(b.dataset.disc || b.dataset.subj.slice(2)); }, true);
  const _rf = refresh; refresh = function () { if (view !== 'disc') hush(); if (view === 'disc') { try { renderChrome(); } catch (e) { } if (!(S.sess && document.querySelector('#v-disc .xdcard,#v-disc .xdsum')) && !document.querySelector('#v-disc .xdhero,#v-disc .xdmapa') || S.forceR) { S.forceR = false; render(); } try { if (typeof appBar === 'function') appBar(); } catch (e) { } return; } return _rf.apply(this, arguments); };
  // botão "voltar" do telemóvel dentro das disciplinas
  // botão «voltar» do telemóvel dentro das disciplinas (chamado pelo histórico da app, em index.html)
  function back() { if (view !== 'disc') return false; hush(); if (S.sess) { const q = document.querySelector('#v-disc [data-xs="quit"]'); if (q && !S.sess.done) q.click(); else sair(S.sess); } else if (S.mod) { S.noScroll = false; render(); } else if (typeof FOCO !== 'undefined' && FOCO.id() === S.disc) go('home'); else go('study'); return true; }
  /* ---------- duelos nas disciplinas: 5 perguntas iguais para os dois (escolhidas pela semente do duelo) ---------- */
  function duelItems(j, seed) { const pool = allOf(j).filter(x => (x.tipo === 'mc' || x.tipo === 'vf') && !x._excerto).sort((a, b) => a.id < b.id ? -1 : 1); const r = seeded('duelo' + seed), a = pool.slice(); for (let i = a.length - 1; i > 0; i--) { const k = Math.floor(r() * (i + 1)); [a[i], a[k]] = [a[k], a[i]]; } return a.slice(0, 5); }
  function duel(d) {
    // quem sai a meio (ou fecha a app) não pode recomeçar o mesmo duelo: fica o resultado que já tinha
    const prev = L.get('x24-dl-' + d.id, null); if (prev && prev.first) { duelSend({ list: Object.keys(prev.first).map(id => ({ id })), first: prev.first, duel: d.id, duelField: prev.field || (d.a === uid ? 'ra' : 'rb') }); T('Já tinhas começado este duelo: enviámos o resultado das respostas que deste.'); return; }
    load(d.disc).then(j => { S.disc = d.disc; host(); S.forceR = true; go('disc'); start(j, duelItems(j, d.seed), 'Duelo com ' + (d.a === uid ? d.nB : d.nA), true, { duel: d.id, duelField: d.a === uid ? 'ra' : 'rb' }); }).catch(() => T('Não foi possível abrir o duelo. Verifica a internet.')); }
  function duelSend(s) { const ex = s.list, v = Math.min(5, ex.filter(x => s.first[x.id]).length); try { localStorage.setItem('x19-dp', JSON.stringify({ id: s.duel, field: s.duelField, v })); } catch (e) { }
    const F = FB.Fs; F.updateDoc(fdoc('duelos/' + s.duel), { [s.duelField]: v }).then(() => { try { localStorage.removeItem('x19-dp'); } catch (e) { } T('Resultado do duelo enviado: ' + v + '/5.'); }).catch(() => T('O resultado fica guardado e é enviado quando houver ligação.')); }
  /* ---------- Nex nas disciplinas: o tutor do aparelho, com a lição e o exercício como contexto ----------
     Corre no próprio aparelho (IA8, WebLLM). Nada sai do telemóvel. Só ajuda depois de o aluno responder
     (ou sobre a lição), para não resolver os exercícios por ele. */
  const NEXH = {};
  // 1.33: o Nex (js/nex.js) responde com a matéria da app em qualquer aparelho
  const nexOk = () => typeof TNEX !== 'undefined';
  const ansTxt = (it, a) => it.tipo === 'mc' && typeof a === 'number' ? (it.z ? a + 1 : 'ABCD'[a]) + ') ' + (it.opcoes || [])[a] : it.tipo === 'vf' && typeof a === 'boolean' ? (a ? 'Verdadeiro' : 'Falso') : String(a == null ? '' : a).slice(0, 1500);
  function nexCtx(o) {
    const D = o.D, m = o.m, it = o.it, r = o.r, L1 = (m && m.licao) || {}; let c = 'Disciplina: ' + D.n + '.\n';
    if (m) c += 'Tema do manual: ' + short(m.titulo) + (m.pags ? ' (págs. ' + m.pags.join('–') + ')' : '') + '.\n' + (L1.resumo ? 'Resumo da lição: ' + L1.resumo + '\n' : '') + ((L1.pontos || []).length ? 'Ideias-chave: ' + L1.pontos.join(' | ') + '\n' : '') + (L1.exemplo ? 'Exemplo do manual: ' + String(L1.exemplo).slice(0, 600) + '\n' : '');
    if (o.conceito) c += 'Tópico a estudar: ' + o.conceito.nome + '. ' + ((o.conceito.ficha || {}).texto || '') + ((o.conceito.ficha || {}).exemplo ? ' Exemplo: ' + o.conceito.ficha.exemplo : '') + '\n';
    if (o.ficha) c += 'Ficha de consulta «' + o.ficha.titulo + '»: ' + (o.ficha.linhas || []).map(l => l.a + ' = ' + l.b).join(' | ').slice(0, 1500) + '\n';
    if (it) {
      if (it._excerto) c += 'Texto: ' + String(it._excerto).slice(0, 900) + '\n';
      c += 'Exercício: ' + String(it.enunciado || '').slice(0, 900) + '\n';
      if (it.zonas) c += 'Zonas da figura: ' + it.zonas.map((z, k) => (k + 1) + ') ' + (r ? it.opcoes[k] : z.o)).join('  ') + '\n';
      else if (it.tipo === 'mc') c += 'Opções: ' + (it.opcoes || []).map((x, k) => 'ABCD'[k] + ') ' + x).join('  ') + '\n';
      if (r) {
        if (it.tipo === 'mc') c += 'Resposta certa: ' + ansTxt(it, it.certa) + '\n';
        if (it.tipo === 'vf') c += 'Resposta certa: ' + (it.certa ? 'Verdadeiro' : 'Falso') + '\n';
        if (it.tipo === 'escrita') c += 'Resposta-modelo: ' + String(it.modelo || '').slice(0, 900) + '\nIdeias que a resposta tem de ter: ' + (it.criterios || []).map(x => x.ideia).join(' | ') + '\n' + (r.g ? 'Ideias que faltaram ao aluno: ' + r.g.cr.filter(x => !x.hit).map(x => x.c.ideia).join(' | ') + '\n' : '');
        if (it.tipo === 'codigo') c += 'Solução de referência:\n' + String(it.solucao || '').slice(0, 900) + '\n' + (r.tests ? 'Testes: ' + r.tests.map(t => (t.ok ? 'passou ' : 'falhou ') + (t.msg || t.codigo) + (t.err && !t.ok ? ' (' + t.err + ')' : '')).join(' | ') + '\n' : '');
        if (it.explicacao) c += 'Explicação do manual: ' + it.explicacao + '\n';
        if (it.tipo === 'mc' && Array.isArray(it.porque) && typeof r.ans === 'number' && it.porque[r.ans]) c += 'Porque a escolha do aluno está ' + (r.ok ? 'certa' : 'errada') + ': ' + it.porque[r.ans] + '\n';
        if (!['desenho', 'tarefa3d'].includes(it.tipo)) c += 'Resposta do aluno: ' + ansTxt(it, r.ans) + ' (' + (r.ok ? 'certa' : 'errada') + ')\n';
      } else c += 'O aluno AINDA NÃO respondeu: não dês a resposta nem a letra certa; dá só uma pista.\n';
    }
    return c;
  }
  const NEXQ = { why: 'Porque é que a minha resposta não está certa? Explica o que me faltou.', ok: 'Explica-me porque é que esta é a resposta certa.', simple: 'Explica-me isto de outra forma, mais simples e passo a passo.', more: 'Dá-me outro exercício parecido para treinar (sem a solução).', ex: 'Mostra-me um exemplo resolvido.', err: 'Qual é o erro mais comum aqui?', sum: 'Resume esta lição em 4 pontos para eu estudar.' };
  function nexOpen(o, preset) {
    const key = o.key || 'x', st = NEXH[key] || (NEXH[key] = { msgs: [], busy: false, est: {} }); st.o = o;
    const chips = (o.it ? (o.r ? (o.r.ok ? ['ok', 'err', 'more'] : ['why', 'simple', 'ex', 'more']) : ['simple']) : ['simple', 'ex', 'err', 'more']);
    const draw = () => {
      const ult = st.msgs.length - 1;
      const msgs = st.msgs.map((mm, i) => '<div class="xdnm ' + (mm.r === 'u' ? 'u' : 'a') + '">' + (mm.r === 'u' ? E(mm.t) : mm.t ? TNEX.corpo(mm, i) : '<span class="xdspin"></span> O Nex está a procurar na matéria…') + '</div>').join('');
      const sug = !st.busy && ult >= 0 && st.msgs[ult].r === 'a' ? (st.msgs[ult].s || []) : [];
      const h = '<p class="xdhint" style="margin:0">' + E(o.D.n) + (o.m ? ' · ' + E(short(o.m.titulo)) : '') + (o.it ? ' · sobre este exercício' : '') + '</p><div class="xdnmsgs" id="xd-nmsgs" aria-live="polite">' + (msgs || '<p class="muted">Pergunta o que não percebeste. O Nex responde com a aula, a regra do tópico e as fichas desta matéria.</p>') + '</div>' +
        '<div class="xdnchips">' + sug.map(x => '<button type="button" class="xdchip" data-nsug="' + E(x) + '">' + E(x) + '</button>').join('') + chips.filter(c => !st.msgs.some(mm => mm.t === NEXQ[c])).map(c => '<button type="button" class="xdchip" data-nq="' + c + '"' + (st.busy ? ' disabled' : '') + '>' + E(NEXQ[c]) + '</button>').join('') + '</div>' +
        '<form class="xdnform" id="xd-nform"><input id="xd-nin" maxlength="400" placeholder="Escreve a tua pergunta…" autocomplete="off" aria-label="Pergunta ao Nex"' + (st.busy ? ' disabled' : '') + '><button type="submit" class="x8p l sm"' + (st.busy ? ' disabled' : '') + '>Perguntar</button></form><p class="x8fine" style="margin:6px 0 0">O Nex responde com a matéria da app: confirma no manual' + (o.it && o.it.pag ? ' (pág. ' + E(o.it.pag) + ')' : '') + '.</p>';
      const sh = typeof X11 !== 'undefined' ? X11.sheet('Pergunta ao Nex', h, { onClose: () => { st.open = false; } }) : null; if (!sh) return; st.open = true;
      const box = sh.sh.querySelector('#xd-nmsgs'); if (box) box.scrollTop = box.scrollHeight;
      sh.sh.querySelectorAll('[data-nq]').forEach(b => b.onclick = () => ask(NEXQ[b.dataset.nq], b.dataset.nq));
      sh.sh.querySelectorAll('[data-nsug]').forEach(b => b.onclick = () => ask(b.dataset.nsug));
      const f = sh.sh.querySelector('#xd-nform'); f.onsubmit = e => { e.preventDefault(); const v = sh.sh.querySelector('#xd-nin').value.trim(); if (v) ask(v); };
    };
    async function ask(q, pre) {
      if (st.busy) return; if (typeof nexCrise === 'function' && nexCrise(q)) { st.msgs.push({ r: 'a', t: CRISE_TXT }); draw(); return; }
      st.busy = true; st.msgs.push({ r: 'u', t: q }); const last = { r: 'a', t: '' }; st.msgs.push(last); draw();
      const caixa = () => document.querySelector('#xd-nmsgs .xdnm.a:last-child'); let r;
      try { r = await TNEX.responder({ q, preset: pre, o: Object.assign({}, o, { ctxTxt: nexCtx(o) }), est: st.est, onText: t => { const b = caixa(); if (b) { b.textContent = t; const bx = document.getElementById('xd-nmsgs'); if (bx) bx.scrollTop = bx.scrollHeight; } }, onEstado: t => { const b = caixa(); if (b) b.textContent = t; } }); }
      catch (e) { r = { text: 'Não consegui responder a isso. Escreve a pergunta de outra forma.' }; }
      last.t = r.text; if (r.sugestoes && r.sugestoes.length) last.s = r.sugestoes; if (r.fx) last.fx = r.fx; if (r.fonte) last.f = r.fonte;
      st.busy = false; if (st.open) draw();
    }
    draw(); if (preset && !st.msgs.length) ask(NEXQ[preset] || preset, NEXQ[preset] ? preset : null);
  }
  const NEXI = pxIco('ajuda', 18);

  /* ---------- Ferramentas: fichas de consulta e glossário de cada disciplina (como as Fórmulas de Matemática) ---------- */
  const FERR = {};
  function loadFerr(id) { if (FERR[id]) return Promise.resolve(FERR[id]); return fetch('disc/ferr_' + id + '.json').then(r => { if (!r.ok) throw new Error('http ' + r.status); return r.json(); }).then(f => { f.glossario = (f.glossario || []).slice().sort((a, b) => String(a.termo).localeCompare(String(b.termo), 'pt')); f.fichas = f.fichas || []; return (FERR[id] = f); }); }
  const nrm = s => String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
  function fichaHTML(f, open) { return '<details class="xdfi"' + (open ? ' open' : '') + '><summary><b>' + E(f.titulo) + '</b>' + '</summary>' + (f.intro ? '<p class="xdhint">' + E(f.intro) + '</p>' : '') +
    '<div class="xdtbl"><table>' + (f.cabecalho ? '<thead><tr><th>' + E(f.cabecalho[0]) + '</th><th>' + E(f.cabecalho[1] || '') + '</th></tr></thead>' : '') + '<tbody>' + (f.linhas || []).map(l => '<tr><td>' + (/[=()\[\]:]|^\s/.test(l.a) && S.disc === 'python' ? '<code>' + E(l.a) + '</code>' : E(l.a)) + '</td><td>' + E(l.b) + '</td></tr>').join('') + '</tbody></table></div>' +
    (nexOk() ? '<button type="button" class="xdlink" data-fnex="' + E(f.id) + '">' + NEXI + ' Perguntar ao Nex sobre esta ficha</button>' : '') + '</details>'; }
  function toolsBody(F, D, j, modId, q) {
    const qq = nrm(q); const fich = F.fichas.filter(f => !qq || nrm(f.titulo + ' ' + (f.linhas || []).map(l => l.a + ' ' + l.b).join(' ')).includes(qq));
    const mine = modId ? fich.filter(f => f.mod === modId) : [], rest = fich.filter(f => !mine.includes(f));
    const glo = F.glossario.filter(g => !qq || nrm(g.termo + ' ' + g.def).includes(qq)), gloM = modId && !qq ? glo.filter(g => g.mod === modId) : [];
    let h = '';
    if (mine.length) h += '<h3 class="xdh3">Para esta lição</h3>' + mine.map(f => fichaHTML(f, mine.length === 1)).join('');
    if (gloM.length) h += '<h3 class="xdh3">Termos desta lição</h3><dl class="xdglo">' + gloM.map(g => '<dt>' + E(g.termo) + '</dt><dd>' + E(g.def) + '</dd>').join('') + '</dl>';
    if (rest.length) h += '<h3 class="xdh3">' + (mine.length ? 'Outras fichas' : 'Fichas') + '</h3>' + rest.map(f => fichaHTML(f, false)).join('');
    h += '<h3 class="xdh3">Glossário · ' + glo.length + ' termos</h3>' + (glo.length ? '<dl class="xdglo">' + glo.slice(0, qq ? 80 : 400).map(g => '<dt>' + E(g.termo) + '</dt><dd>' + E(g.def) + '</dd>').join('') + '</dl>' : '<p class="muted">Nenhum termo com «' + E(q) + '».</p>');
    return h;
  }
  function openTools(D, j, modId) {
    loadFerr(D.id).then(F => {
      const sh = X11.sheet('Fichas · ' + E(D.n), '<input class="xdsrch" id="xd-fq" type="search" placeholder="Procurar um termo ou uma regra" aria-label="Procurar nas fichas"><div id="xd-fb">' + toolsBody(F, D, j, modId, '') + '</div>' + (nexOk() ? '<button type="button" class="x8p gh w" id="xd-fnexg">' + NEXI + ' Perguntar ao Nex sobre ' + E(D.n) + '</button>' : ''), { wide: true });
      const fb = sh.sh.querySelector('#xd-fb'), fq = sh.sh.querySelector('#xd-fq');
      const wire = () => fb.querySelectorAll('[data-fnex]').forEach(b => b.onclick = () => { const f = F.fichas.find(x => x.id === b.dataset.fnex); nexOpen({ key: 'f:' + D.id + ':' + f.id, D, m: j.mods.find(x => x.id === f.mod), ficha: f }); });
      wire(); let tm = 0; fq.oninput = () => { clearTimeout(tm); tm = setTimeout(() => { fb.innerHTML = toolsBody(F, D, j, modId, fq.value.trim()); wire(); }, 120); };
      const fg = sh.sh.querySelector('#xd-fnexg'); if (fg) fg.onclick = () => nexOpen({ key: 'g:' + D.id + ':' + (modId || ''), D, m: modId ? j.mods.find(x => x.id === modId) : null });
    }).catch(() => T('As ferramentas desta matéria ainda não foram descarregadas. Liga-te à internet e tenta outra vez.'));
  }

  // Resumo para o Início: progresso e os conceitos à volta do próximo passo de uma disciplina.
  function resumo(id) { const D = DISC.find(d => d.id === id); if (!D) return Promise.resolve(null);
    return load(id).then(j => { const st0 = stat(id), ns = trail(j), main = ns.filter(nd => nd.grp[0] === 'a'), done = main.filter(nd => nodeState(nd, st0).done).length;
      const nx = nextNode(j, st0), pool = nx ? ns.filter(x => x.grp === nx.grp) : ns, i = nx ? pool.indexOf(nx) : -1;
      const mini = nd => nd ? { id: nd.id, lab: nd.lab || '', n: nd.items.length, done: nodeState(nd, st0).done, stars: nodeState(nd, st0).stars } : null;
      const fade = main.filter(nd => { const m = memoria(nd, st0); return m && m.fade; }).length;
      return { id, nome: j.titulo_app || D.n, cor: D.cor, done, total: main.length, pct: main.length ? Math.round(done / main.length * 100) : 0, fade,
        next: nx ? Object.assign(mini(nx), { tema: (nx.m && nx.m.titulo) || '', feitos: nx.items.filter(it => st0[it.id] && st0[it.id].n > 0).length }) : null,
        prev: i > 0 ? mini(pool[i - 1]) : null, after: i >= 0 ? mini(pool[i + 1]) : null }; }).catch(() => null); }
  /* 6.0: a matéria em foco, já pronta a desenhar: temas do ano, conceitos de cada tema, o que vem a seguir e o que há para rever */
  function modelo(id) { const D = DISC.find(d => d.id === id); if (!D) return Promise.resolve(null);
    return load(id).then(j => { const st0 = stat(id), ns = trail(j), ano = curAno(j, st0), g = 'a' + ano, main = ns.filter(x => x.grp[0] === 'a'), pool = ns.filter(x => x.grp === g), temas = [];
      pool.forEach(nd => { const k = nd.tema; let tm = temas.find(x => x.k === k); if (!tm) temas.push(tm = { k, t: short(k.titulo), sub: k.sub || '', nos: [] }); const s0 = nodeState(nd, st0), m = memoria(nd, st0, s0);
        tm.nos.push({ id: nd.id, lab: nd.lab || '', n: nd.items.length, feito: s0.done, coroas: s0.stars, meio: nd.items.some(i => st0[i.id]), apaga: !!(m && m.fade), ic: (nd.c && CIC[nd.c.icone]) || CIC.ideia }); });
      const nx = pool.find(nd => !nodeState(nd, st0).done), feitos = main.filter(nd => nodeState(nd, st0).done).length;
      return { id, nome: j.titulo_app || D.n, cor: D.cor, ano, anos: (j.mapa.anos || []).map(a => a.ano), rotulo: j.mapa.rotulo || 'Tema', temas: temas.map(x => ({ t: x.t, sub: x.sub, nos: x.nos })), seg: nx ? { id: nx.id, lab: nx.lab, n: nx.items.length, meio: nx.items.some(i => st0[i.id]) } : null, feitos, total: main.length,
        rever: due(j, st0).length, apagar: main.filter(nd => { const m = memoria(nd, st0); return m && m.fade; }).length, cartoes: Math.min(15, flashDue(id, j)) }; }); }
  /* 7.0: a matéria toda, por ano e por tema, para o separador «Aprender» (js/aulas.js). Um tópico pode ter dois passos: exercícios e projeto («~p») */
  function indice(id) { return load(id).then(j => { const st0 = stat(id), gs = groups(j).map(g => ({ k: g.k, n: g.n, nota: g.k === 'e' ? (j.mapa.extra.nota || '') : '', rotulo: g.k === 'e' ? (j.mapa.extra.rotulo || 'Área') : g.k === 'x' ? 'Exame' : (j.mapa.rotulo || 'Tema'), temas: [] }));
      trail(j).forEach(nd => { const g = gs.find(x => x.k === nd.grp); let t = g.temas.find(x => x.k === nd.tema.id); if (!t) g.temas.push(t = { k: nd.tema.id, t: short(nd.tema.titulo), sub: nd.tema.sub || '', nos: [] }); const cid = nd.id.replace(/~p$/, ''), s0 = nodeState(nd, st0), m = memoria(nd, st0, s0); let c = t.nos.find(x => x.id === cid);
        if (!c) t.nos.push(c = { id: cid, lab: nd.kind === 'p' ? nd.lab.replace(/^Projeto: /, '') : nd.lab, ic: CIC[nd.c.icone] || CIC.ideia, ficha: nd.c.ficha || {}, n: 0, feito: true, coroas: 3, meio: false, apaga: false, dias: null, passos: [] });
        c.passos.push({ id: nd.id, kind: nd.kind, n: nd.items.length, min: nd.kind === 'p' ? nd.items.reduce((a, i) => a + (+i.tempo || 20), 0) : Math.max(2, Math.round(nd.items.length * .6)), feito: s0.done, coroas: s0.done ? s0.stars : 0 }); c.n += nd.items.length; if (!s0.done) { c.feito = false; c.coroas = 0; } else if (c.feito) c.coroas = Math.min(c.coroas, s0.stars); if (nd.items.some(i => st0[i.id])) c.meio = true; if (m) { if (m.fade) c.apaga = true; c.dias = c.dias == null ? m.dias : Math.min(c.dias, m.dias); } });
      return { id, nome: j.titulo_app || nomeDe(id), fonte: j.fonte || '', grupos: gs.filter(g => g.temas.length), atual: S.grp && S.disc === id && gs.some(g => g.k === S.grp) ? S.grp : 'a' + curAno(j, st0) }; }); }
  const nomeDe = id => (DISC.find(d => d.id === id) || {}).n || id;
  // os exercícios de um tópico (com as perguntas de cada texto já separadas)
  const itensDe = (id, cid) => load(id).then(j => trail(j).filter(nd => nd.id === cid || nd.id === cid + '~p').flatMap(nd => nd.items));
  // começa a prática de um tópico sem mudar de ecrã antes: no fim volta-se ao sítio de onde se veio
  const praticar = (id, n) => load(id).then(j => { const nd = trail(j).find(x => x.id === n) || trail(j).find(x => x.id === n + '~p'); if (!nd) return; host(); S.disc = id; S.sess = null; startConcept(j, nd); }).catch(semRede);
  // uma ação de treino sem passar primeiro pela página da disciplina: rev, mem, cards, teste, ouvir, tools; ou a ficha de um conceito
  const semRede = () => T(navigator.onLine === false ? 'Sem ligação: esta matéria ainda não foi descarregada neste aparelho. Abre-a uma vez com internet.' : 'Não foi possível abrir. Tenta outra vez.');
  function fazer(id, a) { return load(id).then(j => { host(); S.disc = id; S.sess = null; S.grp = 'a' + curAno(j, stat(id)); const c = document.createElement('div'); c.innerHTML = '<button type="button" data-xd="' + a + '"></button>'; bind(c, j); c.firstChild.click(); }).catch(semRede); }
  function ficha(id, n) { return load(id).then(j => { host(); S.disc = id; S.sess = null; conceptSheet(j, n); }).catch(semRede); }
  function mudarAno(id, ano) { L.set(ANOK(id), String(ano)); S.grp = null; }
  function irPara(id, n) { open(id); if (!n) return; load(id).then(j => setTimeout(() => { try { if (S.disc === id && !S.sess) conceptSheet(j, n); } catch (e) { } }, 450)).catch(() => { }); }
  // as frases do caderno, como cartões de memória
  const treinarCartoes = (d, L0) => load(d).then(j => { if (L0.length) { host(); S.disc = d; start(j, shuffle(L0).slice(0, 15), 'As minhas frases'); } }).catch(() => T('Precisas de internet da primeira vez.'));
  window.XD = { pyGuardar, treinarCartoes, registar: record, emSessao: () => S.sess ? { fim: !!S.sess.done, i: S.sess.i, n: S.sess.list.length, combo: S.sess.combo } : null, modelo, fazer, ficha, mudarAno, open, DISC, load, grade, stat, startToday, ptErr, duel, nexOpen, openTools, pyRun, back, resumo, irPara, cur: () => S.disc, memoria: id => load(id).then(j => { open(id); setTimeout(() => memStart(j), 80); }),
    ferr: loadFerr, conceitoDe, materia, indice, itensDe, praticar, itens: j => allOf(j), certTxt, ansTxt, treinar: (id, n) => load(id).then(j => { const nd = trail(j).find(x => x.id === n); if (nd) { open(id); setTimeout(() => startConcept(j, nd), 60); } }).catch(() => T(navigator.onLine === false ? 'Sem ligação: esta matéria ainda não foi descarregada neste aparelho. Abre-a uma vez com internet.' : 'Não foi possível abrir este tópico. Tenta outra vez.')) };
  // Início: «Revisão de hoje» com o que erraste em todas as disciplinas novas
  function dueCount() { const now = Date.now(), per = {}; let n = 0; (typeof allItems === 'function' ? allItems() : []).forEach(i => { if (i && i.k && i.k.indexOf('d:') === 0) per[i.k.split(':')[1]] = 1; });
    let ds = 0; Object.keys(per).filter(d => DISC.some(x => x.id === d)).forEach(d => { const st0 = stat(d); const c = Object.values(st0).filter(a => isDue(a, now)).length; if (c) { n += c; ds++; } }); return { n, ds }; }
  window.XD.revHoje = dueCount;
  try { if (view === 'home' || view === 'study') refresh(); } catch (e) { }

})();

/* 1.26: «Reportar erro neste exercício» envia para as sugestões que o administrador lê */
document.addEventListener('click', e => {
  const b = e.target.closest && e.target.closest('[data-xdrep]'); if (!b) return; e.preventDefault();
  // 1.39: também com o email por confirmar (as regras passaram a aceitar); sem sessão, diz porquê.
  if (typeof FB === 'undefined' || !FB || !FB.Fs || typeof fbUser === 'undefined' || !fbUser) { if (typeof toast === 'function') toast('Sem ligação ao servidor. Verifica a internet e tenta outra vez.'); return; }
  if (typeof isAnon === 'function' && isAnon()) { precisaConta('Assim dizemos-te quando o erro ficar corrigido.'); return; }
  const id = b.dataset.xdrep, disc = (typeof XD !== 'undefined' && XD.cur && XD.cur()) || '';
  const M = [['certa', 'A resposta dada como certa está errada'], ['enunciado', 'O enunciado não se percebe'], ['correcao', 'A correção da minha resposta foi injusta'], ['outro', 'Outro erro']];
  const sh = X11.sheet('Reportar erro', '<p class="x8sub">O administrador vai rever este exercício.</p><div class="x25acts">' + M.map(([k, t]) => '<button type="button" class="x8p gh w" data-rm="' + k + '">' + t + '</button>').join('') + '</div>');
  sh.sh.querySelectorAll('[data-rm]').forEach(x => x.onclick = () => {
    const t = M.find(m => m[0] === x.dataset.rm)[1]; const ta = document.getElementById('xd-ta');
    const text = ('Exercício ' + (disc ? disc + ':' : '') + id + ' · ' + t + (ta && ta.value ? ' · resposta: ' + ta.value : '')).slice(0, 1000);
    sh.close(); addRitmo('sugestoes', { by: uid, text, tipo: 'erro', ver: typeof APP_VERSION !== 'undefined' ? APP_VERSION : '', ts: Date.now() }, 'ultimoPost')
      .then(() => { b.textContent = 'Recebemos o teu aviso. Vamos ver este exercício.'; b.disabled = true; toast('Recebemos o teu aviso. Vamos rever este exercício.'); }).catch((e) => toast(typeof explicarFalha === 'function' ? explicarFalha(e, 'Não foi possível enviar o reporte.') : 'Não foi possível enviar o reporte. Tenta outra vez.'));
  });
});
