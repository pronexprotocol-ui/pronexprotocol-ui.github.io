/* Pronex_Study · disciplinas novas (1.22)
   Filosofia, Português, Inglês, Desenho A, Teologia, Modelação 3D e Python.
   O conteúdo vem dos manuais e está em disc/<id>.json (formato em .github/pronex/CONTEUDO.md).
   Cada resposta entra no histórico do dia (HIST) como as de Matemática: dá XP, conta para a sequência,
   para as missões, para o ranking e sincroniza entre dispositivos. A chave do exercício é d:<disc>:<id>.

   Tipos de exercício:
   mc / vf    escolha múltipla e verdadeiro/falso
   escrita    resposta por escrito, corrigida por critérios (ideias-chave com sinónimos): está certa quando
              chega ao objetivo da pergunta, seja qual for a forma de escrever
   texto      excerto + perguntas de interpretação
   codigo     Python a correr no próprio dispositivo (Pyodide), verificado com testes
   desenho    desenhar no ecrã ou fotografar o desenho em papel + autoavaliação + perguntas de verificação
   tarefa3d   fazer no Blender, enviar captura de ecrã + autoavaliação + perguntas de verificação
   As imagens (desenhos e capturas) ficam só no dispositivo. */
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
  const L = { get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } } };
  const E = s => (typeof esc === 'function' ? esc(s) : String(s == null ? '' : s));
  const T = m => { try { toast(m); } catch (e) { } };
  const CACHE = {};
  let S = { disc: null, mod: null, sess: null }; // estado da vista

  /* ---------- ícones ---------- */
  if (typeof IC !== 'undefined') {
    IC.cube = IC.cube || '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M12 2l9 5v10l-9 5-9-5V7z"/><path d="M12 22V12M21 7l-9 5-9-5"/></svg>';
    IC.owl = IC.owl || IC.book; IC.pen = IC.pen || IC.book; IC.globe = IC.globe || IC.book; IC.code = IC.code || IC.book;
  }
  try { iconesComuns(); } catch (e) { }   // 5.0: os ícones acima passam a ser os da biblioteca comum
  const ico = k => (typeof IC !== 'undefined' && IC[k]) || '';

  /* ---------- conteúdo ---------- */
  // 1.53: «ver» num tema do separador extra aponta para conceitos do separador do ano; aqui passam a ser o mesmo objeto nos dois sítios
  function verRefs(j) { const ex = j.mapa && j.mapa.extra; if (!ex) return; const by = {};
    (j.mapa.anos || []).forEach(a => (a.temas || []).forEach(t => (t.conceitos || []).forEach(c => { by[c.id] = c; })));
    (ex.temas || []).forEach(t => { if (t.ver) t.conceitos = t.ver.map(id => by[id]).filter(Boolean).concat(t.conceitos || []); }); }
  function load(id) {
    if (CACHE[id]) return Promise.resolve(CACHE[id]);
    setTimeout(() => { try { loadFerr(id).catch(() => { }); } catch (e) { } }, 0); return fetch('disc/' + id + '.json').then(r => { if (!r.ok) throw new Error('http ' + r.status); return r.json(); })
      .then(j => { mix(j); verRefs(j); j.mods = j.modulos || []; j.byId = {}; j.mods.forEach(m => (m.itens || []).forEach(it => { it._m = m.id; it._d = j.disc; j.byId[it.id] = it; (it.perguntas || []).forEach((q, k) => { q.id = q.id || (it.id + '-' + (k + 1)); q._m = m.id; q._pai = it.id; q._d = j.disc; }); })); CACHE[id] = j; return j; });
  }
  // A posição da opção certa é baralhada de forma fixa por exercício (a mesma em todos os dispositivos),
  // para a resposta certa não cair sempre na mesma letra.
  function seeded(str) { let h = 2166136261; for (const ch of String(str)) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619); } return () => { h ^= h << 13; h ^= h >>> 17; h ^= h << 5; return ((h >>> 0) % 100000) / 100000; }; }
  // não baralhar quando o texto se refere às opções pela letra (ex.: «a opção B»)
  const LETR = t => /\b(op[cç][aã]o|option|al[ií]nea|letra|answer|resposta)\s*\(?[A-D]\b/i.test(t) || /(^|[\s«"])\(?[A-D]\)[\s.,;:]/.test(t);
  function mixOne(q, key) { if (!q || q.tipo === 'vf' || !Array.isArray(q.opcoes) || q.opcoes.length < 2 || typeof q.certa !== 'number' || q._mx || LETR(String(q.explicacao || '') + ' ' + String(q.enunciado || ''))) return; const r = seeded(key), idx = q.opcoes.map((_, i) => i); for (let i = idx.length - 1; i > 0; i--) { const k = Math.floor(r() * (i + 1)); [idx[i], idx[k]] = [idx[k], idx[i]]; } q.opcoes = idx.map(i => q.opcoes[i]); if (Array.isArray(q.porque) && q.porque.length === idx.length) q.porque = idx.map(i => q.porque[i]); q.certa = idx.indexOf(q.certa); q._mx = 1; }
  function mix(j) { (j.modulos || []).forEach(m => (m.itens || []).forEach(it => { mixOne(it, j.disc + it.id); (it.perguntas || []).forEach((q, k) => mixOne(q, j.disc + it.id + 'p' + k)); (it.verificacao || []).forEach((q, k) => mixOne(q, j.disc + it.id + 'v' + k)); })); }
  // Os itens "texto" desdobram-se: o excerto aparece com cada pergunta.
  function flat(it) { return it.tipo === 'texto' ? (it.perguntas || []).map(q => Object.assign({ nivel: it.nivel, pag: it.pag }, q, { _excerto: it.excerto, _titulo: it.enunciado })) : [it]; }
  const allOf = j => j.mods.flatMap(m => (m.itens || []).flatMap(flat));
  const modItems = (j, m) => (m.itens || []).flatMap(flat);

  /* ---------- progresso a partir do histórico (igual em todos os dispositivos) ---------- */
  function stat(disc) {
    const o = {}; const pre = 'd:' + disc + ':';
    (typeof allItems === 'function' ? allItems() : []).forEach(i => { if (!i || !i.k || i.k.indexOf(pre) !== 0) return; const id = i.k.slice(pre.length); const a = o[id] || (o[id] = { n: 0, ok: 0, last: 0, lastOk: false }); a.n++; if (i.ok) a.ok++; if ((i.ts || 0) >= a.last) { a.last = i.ts || 0; a.lastOk = !!i.ok; } });
    return o;
  }
  function modProg(j, m, st) { const its = modItems(j, m); if (!its.length) return { done: 0, tot: 0, pc: 0 }; const done = its.filter(i => st[i.id] && st[i.id].lastOk).length; return { done, tot: its.length, pc: Math.round(done / its.length * 100) }; }
  // Revisão espaçada: o que erraste volta ao fim de 1, 3 e 7 dias
  function isDue(a, now) { const D = 864e5; if (!a) return false; if (!a.lastOk) return now - a.last > 0.5 * D; const gap = a.ok >= 3 ? 7 : a.ok === 2 ? 3 : 1; return a.ok < 4 && now - a.last > gap * D && a.n > a.ok; }
  // na revisão entram as perguntas (as tarefas práticas inteiras ficam no trilho)
  function due(j, st) { const now = Date.now(); return allOf(j).filter(i => !['desenho', 'tarefa3d'].includes(i.tipo) && isDue(st[i.id], now)); }

  /* ---------- registo da resposta (XP, sequência, ranking) ---------- */
  function record(disc, it, ok, ans) {
    try {
      const kk = 'd:' + disc + ':' + it.id; st.seen = st.seen || {}; st.seen[kk] = 1; save();
      // só é «repetido» (0 XP) se já acertaste antes; acertar depois de errar ainda dá XP
      const rt = (typeof allItems === 'function' ? allItems() : []).some(i => i && i.k === kk && i.ok) ? 1 : 0;
      const date = today(); let day = HIST.find(d => d.date === date); if (!day) { day = { date, goal: ME.goal || 15, items: [] }; HIST.unshift(day); } if (!day.goal) day.goal = ME.goal || 15;
      const D = DISC.find(x => x.id === disc) || { n: disc };
      const x = { ts: Date.now(), t: -1, tn: D.n, tema: D.n, q: String(it.enunciado || '').slice(0, 280), esc: String(ansTxt(it, ans)).slice(0, 280), cert: String(certTxt(it)).slice(0, 280), ok: !!ok, mode: 'disc', k: kk };
      if (rt) x.rt = 1; day.items.push(x); persistDay(date); syncProfile();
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

  /* ---------- Python (Pyodide num worker; nada sai do dispositivo) ---------- */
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
  function open(id, mod) { host(); S.disc = id; S.mod = mod || null; S.sess = null; S.forceR = true; go('disc'); }
  function render() {
    const el = host(); const D = DISC.find(x => x.id === S.disc); if (!D) { go('study'); return; }
    if (S.sess) { renderSess(el); return; }
    el.innerHTML = '<div class="xdload"><span class="xdspin"></span>A abrir ' + E(D.n) + '…</div>';
    // um endereço de matéria abre-se logo ao arrancar: espera-se que os scripts todos da página (o último é foco.js) já tenham corrido
    const pronta = document.readyState === 'loading' ? new Promise(r => addEventListener('DOMContentLoaded', r, { once: true })) : null;
    Promise.all([load(D.id), pronta]).then(([j]) => { if (view !== 'disc' || S.disc !== D.id || S.sess) return; S.mod ? renderMod(el, D, j) : renderDisc(el, D, j); })
      .catch(() => { el.innerHTML = '<div class="xdwrap"><button type="button" class="xdback" data-xd="back">← Disciplinas</button><div class="card"><h2>' + E(D.n) + '</h2><p class="muted">Ainda não foi possível abrir os conteúdos desta disciplina. Liga-te à internet e tenta outra vez (depois fica disponível sem rede).</p></div></div>'; bind(el); });
  }
  function ring(pc, c) { const r = 26, C = 2 * Math.PI * r; return '<svg class="xdring" viewBox="0 0 64 64" width="64" height="64" aria-hidden="true"><circle cx="32" cy="32" r="' + r + '" fill="none" stroke="var(--x8-line,rgba(255,255,255,.12))" stroke-width="7"/><circle cx="32" cy="32" r="' + r + '" fill="none" stroke="' + c + '" stroke-width="7" stroke-linecap="round" stroke-dasharray="' + C + '" stroke-dashoffset="' + (C * (1 - pc / 100)) + '" transform="rotate(-90 32 32)"/><text x="32" y="37" text-anchor="middle" font-size="15" font-weight="800" fill="currentColor">' + pc + '%</text></svg>'; }
  /* ---------- trilho por níveis: cada módulo divide-se em lições curtas (uma ideia de cada vez) e acaba num desafio ---------- */
  function trail(j) {
    if (j._trail) return j._trail; if (j.mapa) return (j._trail = mapNodes(j)); const nodes = [];
    j.mods.forEach((m, mi) => {
      // uma lição por ideia-chave do manual: um cartão com a ideia e 2 ou 3 exercícios logo a seguir
      const its = modItems(j, m), L1 = m.licao || {}, pts = (L1.pontos || []).slice();
      const nL = Math.max(1, Math.min(pts.length || 1, Math.floor(its.length / 2))), per = its.length / nL;
      for (let k = 0; k < nL; k++) {
        const a = Math.floor(pts.length * k / nL), b = Math.floor(pts.length * (k + 1) / nL), cards = [];
        pts.slice(a, Math.max(b, a + 1)).forEach((x, i) => x && cards.push({ t: 'Ideia ' + (a + i + 1) + ' de ' + pts.length, txt: x }));
        if (k === nL - 1 && L1.exemplo) cards.push({ t: 'Exemplo', txt: L1.exemplo, code: j.disc === 'python', ex: 1 });
        nodes.push({ id: m.id + '-L' + (k + 1), disc: j.disc, m, mi, k, n: nL, kind: 'lic', items: its.slice(Math.round(k * per), Math.round((k + 1) * per)), cards, lab: 'Lição ' + (k + 1) });
      }
      const boss = its.filter(x => (x.nivel || 1) >= 2); const r0 = seeded('des' + j.disc + m.id); nodes.push({ id: m.id + '-D', disc: j.disc, m, mi, kind: 'des', items: (boss.length >= 4 ? boss : its).map(x => [r0(), x]).sort((x, y) => x[0] - y[0]).map(x => x[1]).slice(0, 8), cards: [], lab: 'Desafio' });
    });
    return (j._trail = nodes);
  }
  // Cada lição/desafio guarda as estrelas da última vez que foi jogada (as mesmas do resumo). Sem registo (outro
  // dispositivo, versões antigas), uma lição conta como feita quando acertaste 60% dos seus exercícios; o Desafio só
  // conta quando é jogado.
  const NDK = d => 'x24-nodes-' + d;
  function nodeState(nd, st0) { const its = nd.items, rec = (L.get(NDK(nd.disc), {}) || {})[nd.id];
    if (rec) return { done: true, stars: rec.s || 1 };
    if (!its.length) return { done: true, stars: 3 }; if (nd.kind === 'des') return { done: false, stars: 0 };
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
    if (!j.mapa) return ns.find(nd => !nodeState(nd, st0).done) || null;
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
  function groups(j) { const g = (j.mapa.anos || []).map(a => ({ k: 'a' + a.ano, n: a.titulo || a.ano + '.º ano' })); if ((j.mapa.exames || []).length) g.push({ k: 'x', n: 'Exame' }); if (j.mapa.extra) g.push({ k: 'e', n: j.mapa.extra.aba || 'Extra' }); return g; }
  function curAno(j, st0) { const saved = L.get(ANOK(j.disc), null), anos = (j.mapa.anos || []).map(a => a.ano); if (saved && (anos.includes(+saved) )) return +saved;
    try { const e0 = typeof estudoGet === 'function' && estudoGet(); if (e0 && anos.includes(+e0.ano)) return +e0.ano; } catch (e) { }
    const ns = trail(j), first = anos.find(a => ns.some(nd => nd.grp === 'a' + a && !nodeState(nd, st0).done)); return first || anos[0]; }
  const CIC = (() => { const P = d => '<svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + d + '</svg>';
    return { ler: P('<path d="M3 5h6a3 3 0 0 1 3 3v12a2 2 0 0 0-2-2H3zM21 5h-6a3 3 0 0 0-3 3v12a2 2 0 0 1 2-2h7z"/>'), escrever: P('<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M14 6l4 4"/>'), logica: P('<path d="M5 6h6M5 12h14M5 18h9"/><circle cx="17" cy="6" r="2"/>'),
      etica: P('<path d="M12 3v18M5 7h14M5 7l-3 6a3 3 0 0 0 6 0zM19 7l-3 6a3 3 0 0 0 6 0z"/>'), livro: P('<path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z"/><path d="M8 7h7M8 11h7"/>'), ouvir: P('<path d="M3 14v-2a9 9 0 0 1 18 0v2"/><rect x="2" y="14" width="5" height="7" rx="2"/><rect x="17" y="14" width="5" height="7" rx="2"/>'),
      falar: P('<path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z"/>'), gramatica: P('<path d="M4 19L9 5l5 14M6 14h6M15 13h5M15 17h5"/>'), vocab: P('<path d="M4 4h12l4 4v12H4z"/><path d="M8 10h8M8 14h8M8 18h5"/>'),
      desenho: P('<path d="M12 3l3 9-3 9-3-9z"/><path d="M9 12h6"/>'), cor: P('<circle cx="12" cy="12" r="9"/><circle cx="8.5" cy="10" r="1.3"/><circle cx="12" cy="7.5" r="1.3"/><circle cx="15.5" cy="10" r="1.3"/><path d="M12 21a3 3 0 0 1 0-6h3"/>'), perspetiva: P('<path d="M2 20L12 6l10 14M7 20l5-7 5 7M2 20h20"/>'),
      cubo: P('<path d="M12 2l9 5v10l-9 5-9-5V7z"/><path d="M12 22V12M21 7l-9 5-9-5"/>'), codigo: P('<path d="M8 6l-6 6 6 6M16 6l6 6-6 6M14 4l-4 16"/>'), dados: P('<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>'),
      fe: P('<path d="M12 3v18M6 9h12"/>'), historia: P('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 3"/>'), arte: P('<path d="M3 21l6-6M14 4l6 6-9 9H5v-6z"/>'), ciencia: P('<path d="M9 3h6M10 3v6L4 20h16L14 9V3"/><path d="M7 14h10"/>'),
      exame: P('<path d="M9 3h6v4H9zM5 5h4M15 5h4v16H5V5"/><path d="M9 13l2 2 4-4"/>'), ideia: P('<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-4 10.5c.8.8 1 1.5 1 2.5h6c0-1 .2-1.7 1-2.5A6 6 0 0 0 12 3z"/>') }; })();
  function renderMapa(el, D, j) {
    const st0 = stat(D.id), ns = trail(j), gs = groups(j); let g = S.grp && gs.some(x => x.k === S.grp) ? S.grp : 'a' + curAno(j, st0); S.grp = g;
    const main = ns.filter(nd => nd.grp[0] === 'a'), mainDone = main.filter(nd => nodeState(nd, st0).done).length, pc = main.length ? Math.round(mainDone / main.length * 100) : 0;
    const pool = ns.filter(nd => nd.grp === g), nx = pool.find(nd => !nodeState(nd, st0).done), dv = due(j, st0), title = j.titulo_app || D.n;
    const emFoco = FOCO.id() === D.id;
    let h = '<div class="xdwrap xdmapa">' + pxTopo({ id: D.id, cor: D.cor, nome: title, feitos: mainDone, total: main.length, voltar: 'data-xd="back"', volta: emFoco ? 'Hoje' : 'Matérias', foco: !emFoco });
    h += '<div class="xdyears" role="tablist" aria-label="Ano">' + gs.map(x => '<button type="button" role="tab" aria-selected="' + (x.k === g) + '" class="' + (x.k === g ? 'on' : '') + '" data-xd="grp" data-g="' + x.k + '">' + E(x.n) + '</button>').join('') + '</div>';
    if (g === 'e') h += '<p class="xdnote">' + E(j.mapa.extra.nota || 'Matéria que não faz parte do programa do secundário. Fica para quem quiser ir mais longe.') + '</p>';
    h += '<div class="xdacts">' + (nx ? '<button type="button" class="x8p l" data-xd="cpt" data-n="' + E(nx.id) + '">' + (pool.some(nd => nodeState(nd, st0).done) ? 'Continuar' : 'Começar') + ': ' + E(nx.lab) + '</button>' : '<button type="button" class="x8p l" data-xd="teste">Dominaste tudo! Faz um teste de 10 perguntas</button>') + '</div>';
    const nFade = main.filter(nd => { const m = memoria(nd, st0); return m && m.fade; }).length;
    h += '<div class="xdquick">' + (nFade ? '<button type="button" data-xd="mem" class="xdmem"><b>' + nFade + '</b><span>a desvanecer</span></button>' : '') + (dv.length ? '<button type="button" data-xd="rev"><b>' + dv.length + '</b><span>para rever</span></button>' : '') + '<button type="button" data-xd="cards"><b>' + Math.min(15, flashDue(D.id, j)) + '</b><span>cartões hoje</span></button>' + (D.id === 'ingles' ? '<button type="button" data-xd="ouvir"><b>' + IC2.ear + '</b><span>ouvir</span></button>' : '') + '<button type="button" data-xd="teste"><b>10</b><span>perguntas no teste</span></button><button type="button" data-xd="tools"><b>' + IC2.tool + '</b><span>fichas</span></button></div>';
    h += '<div class="trail xdtrail" style="--xd:' + D.cor + '">'; let z = 0, lastT = null, tn = 0;
    pool.forEach(nd => {
      if (nd.tema !== lastT) { lastT = nd.tema; tn++; const tp = pool.filter(x => x.tema === nd.tema), td = tp.filter(x => nodeState(x, st0).done).length;
        h += '<div class="chap xdchap"><span>' + (g === 'x' ? 'Exame' : ((g === 'e' && j.mapa.extra.rotulo) || j.mapa.rotulo || 'Tema') + ' ' + tn) + ' · ' + td + '/' + tp.length + '</span><b>' + E(nd.tema.titulo) + '</b>' + (nd.tema.sub ? '<small>' + E(nd.tema.sub) + '</small>' : '') + '</div>'; }
      const s0 = nodeState(nd, st0), isNext = nx && nd.id === nx.id, part = !s0.done && nd.items.some(i => st0[i.id]), mem = memoria(nd, st0, s0);
      const cls = s0.done ? 's' + s0.stars : isNext ? 'prog' : part ? 'prog' : 'new', x = Math.round(ZIG[z++ % ZIG.length] * (innerWidth > 900 ? 1.7 : Math.min(1, Math.max(0.5, (innerWidth - 160) / 260))));
      h += '<div class="nrow"><button type="button" class="node ' + cls + (isNext ? ' rec' : '') + (mem && mem.fade ? ' fade' : '') + '" data-xd="cpt" data-n="' + E(nd.id) + '" aria-label="' + E(nd.lab + ', ' + (s0.done ? s0.stars + ' de 3 coroas' + (mem && mem.fade ? ', a desvanecer: revê para não esquecer' : '') : isNext ? 'a seguir' : 'por fazer') + ', ' + nd.items.length + ' exercícios') + '" style="transform:translateX(' + x + 'px)' + (mem ? ';--mem:' + memFrac(mem).toFixed(2) : '') + '">' + (isNext ? '<span class="ring2"></span>' : '') + '<span class="hex">' + (CIC[nd.c.icone] || CIC.ideia) + '</span>' + (mem && mem.fade ? '<span class="xdfade" aria-hidden="true">' + IC2.clock + '</span>' : '') + crownRow(s0.done ? s0.stars : 0) + '<span class="lab">' + E(nd.lab) + '</span></button></div>';
    });
    h += '</div>' + pxPonte({ peca: 'comunidade', titulo: 'Ficaste com uma dúvida?', texto: 'Pergunta sobre ' + D.n + ' a alunos e professores', href: '../pronex_link/#perguntar', disc: D.id }) + '<p class="hint">' + kindsHint(D.id) + '</p></div>';
    el.innerHTML = h; bind(el, j);
    setTimeout(() => { const r = el.querySelector('.node.rec'); /* 1.27: só desce se o conceito atual estiver abaixo do ecrã; o título e o «voltar» ficam à vista */ if (r && !S.noScroll) { const y = r.getBoundingClientRect().top; if (y > innerHeight - 120) r.scrollIntoView({ block: 'center' }); } S.noScroll = false; }, 30);
  }
  // Ao tocar num conceito: a ficha curta e o botão para treinar (como as Fórmulas da Matemática)
  function conceptSheet(j, id) { const nd = trail(j).find(x => x.id === id); if (!nd || typeof X11 === 'undefined') { if (nd) startConcept(j, nd); return; }
    const D = DISC.find(x => x.id === j.disc), st0 = stat(j.disc), s0 = nodeState(nd, st0), f = nd.c.ficha || {}, n = nd.items.length, min = nd.kind === 'p' ? nd.items.reduce((a, i) => a + (+i.tempo || 20), 0) : Math.max(2, Math.round(n * 0.6));
    const sh = X11.sheet(E(nd.lab), '<div class="xdcs" style="--xd:' + D.cor + '"><div class="xdcsh"><span class="hex">' + (CIC[nd.c.icone] || CIC.ideia) + '</span><div><div class="eyebrow">' + E(nd.tema.titulo) + '</div>' + crownRow(s0.done ? s0.stars : 0) + '</div></div>' +
      (f.texto ? '<p class="xdcst">' + E(f.texto) + '</p>' : '') + (f.exemplo ? '<div class="xdex"><b>Exemplo</b>' + (j.disc === 'python' ? '<pre>' + E(f.exemplo) + '</pre>' : '<p>' + E(f.exemplo) + '</p>') + '</div>' : '') + (f.pag ? '<p class="xdhint">Manual, pág. ' + E(f.pag) + '</p>' : '') +
      ((f.mais || []).length ? '<details class="xdmaisd"><summary>Aprofundar a matéria</summary>' + maisHTML(f) + '</details>' : '') +
      '<button type="button" class="x8p l w" id="xd-cgo">' + (s0.done ? 'Treinar outra vez' : 'Começar') + ' · ' + (nd.kind === 'p' ? n + (n > 1 ? ' tarefas' : ' tarefa') : n + ' exercícios') + ' · ' + min + ' min</button>' + (nexOk() ? '<button type="button" class="x8p gh w" id="xd-cnex">' + NEXI + ' Pede ao Nex para explicar</button>' : '') + '</div>');
    sh.sh.querySelector('#xd-cgo').onclick = () => { sh.close(); startConcept(j, nd); };
    const nb = sh.sh.querySelector('#xd-cnex'); if (nb) nb.onclick = () => { sh.close(); nexOpen({ key: 'c:' + j.disc + ':' + nd.id, D, m: j.mods.find(m => m.id === nd.items[0]._m), conceito: nd.c }, 'simple'); };
  }
  // 1.27: «Treinar outra vez» traz outra ordem (dentro de cada nível) e as opções baralhadas de outra forma
  function startConcept(j, nd) {
    const TK = 'x27-tries', tr = L.get(TK, {}) || {}, k = j.disc + ':' + nd.id, n = tr[k] | 0; tr[k] = n + 1; L.set(TK, tr);
    let list = nd.items.slice();
    if (n > 0) {
      const r = seeded(k + '#' + n);
      list = list.map((it, i) => ({ it, i, lv: it.nivel || 1, o: r() })).sort((a, b) => a.lv - b.lv || a.o - b.o).map(x => x.it)
        .map(it => { if (!Array.isArray(it.opcoes) || it.tipo === 'vf') return it; const c = Object.assign({}, it, { _mx: 0 }); mixOne(c, k + it.id + '#' + n); return c; });
    }
    start(j, list, nd.lab, false, { node: nd.id, requeue: true });
  }
  function renderDisc(el, D, j) {
    if (j.mapa) { renderMapa(el, D, j); return; }
    const st0 = stat(D.id), nodes = trail(j), all = allOf(j), done = all.filter(i => st0[i.id] && st0[i.id].lastOk).length, pc = all.length ? Math.round(done / all.length * 100) : 0;
    const nx = nextNode(j, st0), dv = due(j, st0), nDone = nodes.filter(nd => nodeState(nd, st0).done).length;
    let h = '<div class="xdwrap"><button type="button" class="xdback" data-xd="back">← Disciplinas</button>';
    h += '<div class="xdhero" style="--xd:' + D.cor + '">' + pxPeca((PXD[S.disc] || ['estudar'])[0], 92) + '<div><div class="eyebrow">' + E(j.fonte || 'Manual') + '</div><h1>' + E(D.n) + '</h1><p>' + nDone + ' de ' + nodes.length + ' lições · ' + pc + '% da matéria</p></div>' + ring(pc, D.cor) + '</div>';
    h += '<div class="xdacts">' + (nx ? '<button type="button" class="x8p l" data-xd="node" data-n="' + E(nx.id) + '">' + (nDone ? 'Continuar' : 'Começar') + ': ' + E(short(nx.m.titulo)) + ' · ' + nx.lab + '</button>' : '<button type="button" class="x8p l" data-xd="teste">Fizeste todos os níveis! Teste de 10 perguntas</button>') + '</div>';
    h += '<div class="xdquick">' + (dv.length ? '<button type="button" data-xd="rev"><b>' + dv.length + '</b><span>para rever</span></button>' : '') + '<button type="button" data-xd="cards"><b>' + Math.min(15, flashDue(D.id, j)) + '</b><span>cartões hoje</span></button>' + (D.id === 'ingles' ? '<button type="button" data-xd="ouvir"><b>' + IC2.ear + '</b><span>ouvir</span></button>' : '') + '<button type="button" data-xd="teste"><b>10</b><span>perguntas no teste</span></button><button type="button" data-xd="tools"><b>' + IC2.tool + '</b><span>ferramentas</span></button></div>';
    h += '<div class="trail xdtrail" style="--xd:' + D.cor + '">'; let z = 0, lastM = null; const seen = new Set();
    nodes.forEach(nd => {
      if (nd.m !== lastM) { lastM = nd.m; h += '<div class="chap xdchap"><button type="button" data-xd="mod" data-m="' + E(nd.m.id) + '">Unidade ' + (nd.mi + 1) + ' · ' + E(short(nd.m.titulo)) + ' ›</button></div>'; }
      const ns = nodeState(nd, st0), isNext = nx && nd.id === nx.id, locked = !ns.done && !isNext && seen.has('open');
      if (isNext) seen.add('open');
      const cls = ns.done ? 's' + ns.stars : isNext ? 'prog' : 'new lock', x = Math.round(ZIG[z++ % ZIG.length] * (innerWidth > 900 ? 1.7 : Math.min(1, Math.max(0.5, (innerWidth - 160) / 260))));
      h += '<div class="nrow"><button type="button" class="node ' + cls + (isNext ? ' rec' : '') + (nd.kind === 'des' ? ' xdboss' : '') + '" data-xd="node" data-n="' + E(nd.id) + '" aria-label="' + E(short(nd.m.titulo) + ', ' + nd.lab + ', ' + (locked ? 'bloqueada' : ns.done ? 'concluída, ' + ns.stars + ' de 3 estrelas' : isNext ? 'a seguir' : 'por fazer')) + '" ' + (locked ? 'data-lock="1" aria-disabled="true"' : '') + ' style="transform:translateX(' + x + 'px)">' + (isNext ? '<span class="ring2"></span>' : '') + '<span class="hex">' + (locked ? IC2.lock : nd.kind === 'des' ? (IC.crown || '★') : IC2.book) + '</span>' + (ns.done ? crownRow(ns.stars) : '') + '<span class="lab">' + nd.lab + (isNext ? ' · aqui' : '') + '</span></button></div>';
    });
    h += '</div><p class="hint">' + kindsHint(D.id) + '</p></div>';
    el.innerHTML = h; bind(el, j);
    setTimeout(() => { const r = el.querySelector('.node.rec'); /* 1.27: só desce se o conceito atual estiver abaixo do ecrã; o título e o «voltar» ficam à vista */ if (r && !S.noScroll) { const y = r.getBoundingClientRect().top; if (y > innerHeight - 120) r.scrollIntoView({ block: 'center' }); } S.noScroll = false; }, 30);
  }
  const IC2 = { clock: '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>', tool: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14.7 6.3a4 4 0 0 0-5.4 5.4L3 18l3 3 6.3-6.3a4 4 0 0 0 5.4-5.4l-2.5 2.5-2.4-.6-.6-2.4z"/></svg>', lock: '<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="2"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>',
    book: '<svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z"/><path d="M8 7h7M8 11h7"/></svg>',
    ear: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M11 5L6 9H3v6h3l5 4z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13"/></svg>' };
  function startNode(j, id) { const nd = trail(j).find(x => x.id === id); if (!nd) return;
    const mk = (c, k) => ({ tipo: 'card', _m: nd.m.id, id: 'card:' + nd.id + ':' + k, t: c.t, txt: c.txt, code: c.code });
    const ideas = nd.cards.filter(c => !c.ex).map(mk), exm = nd.cards.filter(c => c.ex).map((c, k) => mk(c, 'e' + k));
    // uma ideia de cada vez: cada cartão é seguido pelos exercícios dessa parte; o exemplo vem antes do último bloco
    const ex = nd.kind === 'des' ? shuffle(nd.items) : nd.items.slice(), out = [];
    if (ideas.length) { const blocks = ideas.map((c, k) => ex.slice(Math.round(k * ex.length / ideas.length), Math.round((k + 1) * ex.length / ideas.length)));
      ideas.forEach((c, k) => { if (k === ideas.length - 1) out.push(...exm.length ? [c, ...exm] : [c]); else out.push(c); out.push(...blocks[k]); }); }
    else out.push(...exm, ...ex);
    start(j, out, short(nd.m.titulo) + ' · ' + nd.lab, false, { node: nd.id, requeue: true }); }
  const short = t => String(t || '').replace(/^(Unidade|Módulo|Capítulo|Unit|Chapter)\s*\d+\s*[—–:-]\s*/i, '');
  function kindsHint(id) {
    return ({ python: 'Os exercícios de código correm aqui, no teu dispositivo (da primeira vez descarrega o Python, cerca de 10 MB). Escreves, carregas em Executar e vês se passou nos testes.',
      modelacao3d: 'As tarefas práticas fazem-se no Blender: segues os passos, envias a captura de ecrã e respondes a perguntas para confirmar. A captura fica só no teu dispositivo.',
      desenho: 'Os exercícios de desenho fazem-se no ecrã ou em papel (fotografas o desenho). Depois avalias com os critérios e respondes a perguntas sobre a técnica.',
      filosofia: 'Nas respostas escritas não precisas de usar as palavras do manual: a resposta está certa quando chega às ideias que a pergunta pede.',
      teologia: 'Nas respostas escritas não precisas de usar as palavras do manual: a resposta está certa quando chega às ideias que a pergunta pede.' })[id] || 'Nas respostas escritas a correção procura as ideias que a pergunta pede, escritas à tua maneira.';
  }
  function renderMod(el, D, j) {
    const m = j.mods.find(x => x.id === S.mod) || j.mods[0], st0 = stat(D.id), p = modProg(j, m, st0), L1 = m.licao || {};
    let h = '<div class="xdwrap"><button type="button" class="xdback" data-xd="disc">← ' + E(D.n) + '</button>';
    h += '<div class="xdhero sm" style="--xd:' + D.cor + '"><div><div class="eyebrow">' + E(D.n) + (m.pags ? ' · manual, págs. ' + E(m.pags.join('–')) : '') + '</div><h1>' + E(short(m.titulo)) + '</h1></div>' + ring(p.pc, D.cor) + '</div>';
    h += '<div class="card xdles"><div class="eyebrow">Lição</div>' + (L1.resumo ? '<p>' + E(L1.resumo) + '</p>' : '') + (L1.pontos && L1.pontos.length ? '<ul>' + L1.pontos.map(x => '<li>' + E(x) + '</li>').join('') + '</ul>' : '') + (L1.exemplo ? '<div class="xdex"><b>Exemplo</b>' + (D.id === 'python' ? '<pre>' + E(L1.exemplo) + '</pre>' : '<p>' + E(L1.exemplo) + '</p>') + '</div>' : '') + '</div>';
    h += '<div class="xdacts"><button type="button" class="x8p gh sm" data-xd="tools" data-m="' + E(m.id) + '">' + IC2.tool + ' Ferramentas</button>' + (nexOk() ? '<button type="button" class="x8p gh sm" data-xd="nex" data-m="' + E(m.id) + '">' + NEXI + ' Explica-me esta lição</button>' : '') + '</div>';
    h += '<div class="xdacts"><button type="button" class="x8p l" data-xd="pmod" data-m="' + E(m.id) + '">Praticar este módulo (' + p.tot + ')</button>' + (p.done < p.tot && p.done ? '<button type="button" class="x8p gh" data-xd="pfal" data-m="' + E(m.id) + '">Só os que faltam (' + (p.tot - p.done) + ')</button>' : '') + '</div>';
    const its = modItems(j, m);
    h += '<h2 class="x8h2">Exercícios</h2><div class="xdlist">' + its.map((it, k) => { const a = st0[it.id]; return '<button type="button" class="xdit' + (a ? (a.lastOk ? ' ok' : ' bad') : '') + '" data-xd="one" data-i="' + E(it.id) + '"><span class="xdtag">' + tagOf(it) + '</span><span class="xdq">' + E(String(it.enunciado || '').slice(0, 220)) + '</span><span class="xdst">' + (a ? (a.lastOk ? '✓' : '✗') : '') + '</span></button>'; }).join('') + '</div></div>';
    el.innerHTML = h; bind(el, j);
  }
  const TAG = { mc: 'Escolha', vf: 'V / F', escrita: 'Escrita', codigo: 'Código', desenho: 'Desenho', tarefa3d: 'Blender' };
  const tagOf = it => it._excerto ? 'Texto' : (TAG[it.tipo] || 'Exercício');

  function bind(el, j) {
    el.querySelectorAll('[data-xd]').forEach(b => b.onclick = () => {
      const a = b.dataset.xd, D = S.disc;
      if (a === 'back') { back(); return; }
      if (a === 'disc') { S.mod = null; render(); scrollTo(0, 0); return; }
      if (a === 'mod' || a === 'cont') { S.mod = b.dataset.m; render(); scrollTo(0, 0); return; }
      if (a === 'node' && b.dataset.lock) { T('Termina primeiro a lição assinalada com «aqui».'); return; }
      if (!j) return; const st0 = stat(D);
      if (a === 'pmod') { const m = j.mods.find(x => x.id === b.dataset.m); start(j, modItems(j, m), short(m.titulo)); }
      if (a === 'pfal') { const m = j.mods.find(x => x.id === b.dataset.m); start(j, modItems(j, m).filter(i => !(st0[i.id] && st0[i.id].lastOk)), short(m.titulo)); }
      if (a === 'one') { const it = allOf(j).find(x => x.id === b.dataset.i); if (it) start(j, [it], short((j.mods.find(x => x.id === it._m) || {}).titulo)); }
      if (a === 'tools') { openTools(DISC.find(x => x.id === D), j, b.dataset.m || null); return; }
      if (a === 'nex') { const m = j.mods.find(x => x.id === b.dataset.m); nexOpen({ key: 'l:' + D + ':' + m.id, D: DISC.find(x => x.id === D), m }); return; }
      if (a === 'node') { startNode(j, b.dataset.n); return; }
      if (a === 'cpt') { conceptSheet(j, b.dataset.n); return; }
      if (a === 'grp') { S.grp = b.dataset.g; if (b.dataset.g[0] === 'a') L.set(ANOK(D), b.dataset.g.slice(1)); render(); return; }
      if (a === 'cards') { startFlash(j); return; }
      if (a === 'ouvir') { const pool = shuffle(allOf(j).filter(x => x._excerto && x.tipo === 'mc' && x._excerto.length <= 900 && !/paragraph|line \d|lines? \d|gap|parágrafo/i.test(x.enunciado + ' ' + (x.opcoes || []).join(' ')))).slice(0, 6); if (!pool.length) { T('Não há textos para ouvir.'); return; } start(j, pool, 'Ouvir e responder', false, { listen: true }); return; }
      if (a === 'rev') start(j, shuffle(due(j, st0)).slice(0, 12), 'Revisão');
      if (a === 'mem') { memStart(j); return; }
      if (a === 'teste' && j.mapa) { const its = trail(j).filter(nd => nd.grp === (S.grp || nd.grp)).flatMap(nd => nd.items), pool = its.filter(i => (i.nivel || 1) >= 2 && ['mc', 'vf', 'escrita', 'codigo'].includes(i.tipo)); start(j, shuffle(pool.length >= 10 ? pool : its.filter(i => ['mc', 'vf', 'escrita', 'codigo'].includes(i.tipo))).slice(0, 10), 'Teste', true); return; }
      if (a === 'teste') { const pool = allOf(j).filter(i => (i.nivel || 1) >= 2 && ['mc', 'vf', 'escrita', 'codigo'].includes(i.tipo)); start(j, shuffle(pool.length >= 10 ? pool : allOf(j)).slice(0, 10), 'Teste', true); }
    });
  }
  // 1.36: revisão da memória — até 5 conceitos a desvanecer, 2 exercícios de cada, misturados (prática intercalada)
  function memStart(j) { const st0 = stat(j.disc);
    const ns = trail(j).filter(nd => nd.grp[0] === 'a').map(nd => [nd, memoria(nd, st0)]).filter(([, m]) => m && m.fade).sort((a, b) => b[1].t - a[1].t).slice(0, 5);
    if (!ns.length) { T('Nada a desvanecer: a memória está fresca.'); return; }
    const list = shuffle(ns.flatMap(([nd]) => shuffle(nd.items.filter(i => ['mc', 'vf', 'escrita', 'codigo'].includes(i.tipo))).slice(0, 2)));
    start(j, list, 'Memória · ' + ns.length + (ns.length === 1 ? ' conceito' : ' conceitos'), false, { mem: ns.map(([nd]) => nd.id) }); }
  function shuffle(a) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const k = Math.floor(Math.random() * (i + 1)); [a[i], a[k]] = [a[k], a[i]]; } return a; }

  const KK = it => it._key || it.id;
  /* ---------- matéria de cada exercício (1.33) ----------
     Cada exercício pertence a um conceito do mapa: a ficha desse conceito (regra + exemplo), as ideias-chave da lição
     e as fichas de consulta ficam a um toque de distância durante o exercício e entram na explicação quando se erra. */
  function conceitoDe(j, it) {
    if (!j || !j.mapa || !it) return null;
    if (!j._cOf) { const m = j._cOf = {}, nm = j._cNome = {}; const add = (c, t) => { (c.itens || []).forEach(id => { if (!m[id]) m[id] = { c, t }; }); if (c.nome && c.ficha && c.ficha.texto) nm[chave(c.nome)] = c; };
      (j.mapa.anos || []).forEach(a => (a.temas || []).forEach(t => (t.conceitos || []).forEach(c => add(c, t))));
      if (j.mapa.extra) (j.mapa.extra.temas || []).forEach(t => (t.conceitos || []).forEach(c => add(c, t)));
      (j.mapa.exames || []).forEach(x => add(x, { titulo: 'Treino de exame' })); }
    return j._cOf[it._pai] || j._cOf[it.id] || null;
  }
  const chave = t => String(t || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9 ]+/g, ' ').replace(/\s+/g, ' ').trim();
  // definição de uma opção de resposta, se for o nome de um conceito ou um termo do glossário
  function defDe(j, txt) { const t = chave(txt); if (!j || t.length < 3 || t.length > 70) return null;
    if (j.mapa) { conceitoDe(j, { id: '' }); const c = j._cNome && j._cNome[t]; if (c) return { t: c.nome, d: c.ficha.texto }; }
    const F = FERR[j.disc]; if (F) { const g = (F.glossario || []).find(x => String(x.termo).split(/\s*\/\s*/).some(a => chave(a) === t)); if (g) return { t: g.termo, d: g.def }; }
    return null; }
  // as ideias-chave da lição mais próximas do exercício (quando não há ficha de conceito)
  function pontosDe(m, it, n) { const P = ((m && m.licao) || {}).pontos || []; if (!P.length) return [];
    const q = new Set(chave(String(it.enunciado || '') + ' ' + certTxt(it)).split(' ').filter(w => w.length > 3));
    return P.map((p, i) => ({ p, i, s: chave(p).split(' ').filter(w => q.has(w)).length })).sort((a, b) => b.s - a.s || a.i - b.i).slice(0, n || 2).filter((x, i) => x.s > 0 || i === 0).map(x => x.p); }
  const ctxDe = it => { const d = it._d || S.disc, D0 = DISC.find(x => x.id === d) || DISC[0], J0 = CACHE[D0.id] || (S.sess && S.sess.j), M0 = J0 && J0.mods.find(x => x.id === (it.m ? it.m.id : it._m)); return { D0, J0, M0, cx: conceitoDe(J0, it) }; };
  // 1.51: secções de aprofundamento de um conceito (teorias, estudos de referência, críticas)
  const maisHTML = f => (f.mais || []).map(x => '<div class="xdmais"><b>' + E(x.t) + '</b><p>' + E(x.p) + '</p></div>').join('') +
    ((f.refs || []).length ? '<div class="xdmais xdrefs"><b>Referências</b><ul>' + f.refs.map(r => '<li>' + E(r) + '</li>').join('') + '</ul></div>' : ''); // 1.54: obras de referência do conceito
  function materia(it) {
    if (typeof X11 === 'undefined') return; const { D0, J0, M0, cx } = ctxDe(it), f = (cx && cx.c.ficha) || {}, L1 = (M0 && M0.licao) || {}, F = FERR[D0.id];
    const fich = F && M0 ? (F.fichas || []).filter(x => x.mod === M0.id) : [], glo = F && M0 ? (F.glossario || []).filter(g => g.mod === M0.id).slice(0, 14) : [];
    let h = '<div class="xdmat" style="--xd:' + D0.cor + '">';
    if (cx && f.texto) h += '<div class="xdrule"><span>' + E(cx.t.titulo || '') + '</span><b>' + E(cx.c.nome) + '</b><p>' + E(f.texto) + '</p>' + (f.exemplo ? '<div class="xdrex"><b>Exemplo</b>' + (D0.id === 'python' ? '<pre>' + E(f.exemplo) + '</pre>' : '<p>' + E(f.exemplo) + '</p>') + '</div>' : '') + maisHTML(f) + '</div>';
    if ((L1.pontos || []).length) h += '<h3 class="xdh3">Ideias-chave' + (M0 ? ' · ' + E(short(M0.titulo)) : '') + '</h3><ul class="xdpts">' + L1.pontos.slice(0, 8).map(x => '<li>' + E(x) + '</li>').join('') + '</ul>' + (L1.exemplo && !(cx && f.exemplo) ? '<div class="xdrex"><b>Exemplo</b><p>' + E(String(L1.exemplo).slice(0, 700)) + '</p></div>' : '');
    if (fich.length) h += '<h3 class="xdh3">Fichas desta lição</h3>' + fich.map((x, i) => fichaHTML(x, i === 0 && !(cx && f.texto))).join('');
    if (glo.length) h += '<h3 class="xdh3">Termos desta lição</h3><dl class="xdglo">' + glo.map(g => '<dt>' + E(g.termo) + '</dt><dd>' + E(g.def) + '</dd>').join('') + '</dl>';
    if (h.indexOf('xdrule') < 0 && h.indexOf('xdpts') < 0 && !fich.length) h += '<p class="muted">Este exercício ainda não tem ficha própria. Abre as fichas e o glossário da disciplina.</p>';
    h += '<div class="xdacts"><button type="button" class="x8p gh" id="xd-mt-all">Todas as fichas e o glossário</button>' + (S.sess && !S.sess.duel ? '<button type="button" class="x8p gh" id="xd-mt-nex">' + NEXI + ' Pergunta ao Nex</button>' : '') + '</div></div>';
    const sh = X11.sheet('Matéria deste exercício', h, { wide: true });
    sh.sh.querySelector('#xd-mt-all').onclick = () => { sh.close(); openTools(D0, J0, M0 ? M0.id : null); };
    const nb = sh.sh.querySelector('#xd-mt-nex'); if (nb) nb.onclick = () => { sh.close(); const r0 = S.sess && S.sess.res[KK(it)]; nexOpen({ key: 's:' + KK(it) + ':' + (r0 ? 1 : 0), D: D0, m: M0, it: it.tipo === 'card' || it.tipo === 'flash' ? null : it, r: r0, conceito: cx && cx.c }, 'simple'); };
    sh.sh.querySelectorAll('[data-fnex]').forEach(b => b.onclick = () => { const fx = fich.find(x => x.id === b.dataset.fnex); sh.close(); nexOpen({ key: 'f:' + D0.id + ':' + fx.id, D: D0, m: M0, ficha: fx }); });
  }
  /* ---------- sessão de prática ---------- */
  function start(j, list, title, exam, opt) {
    if (!list.length) { T('Não há exercícios aqui por agora.'); return; }
    hush(); S.sess = Object.assign({ j, list: list.slice(), i: 0, title, exam: !!exam, res: {}, att: {}, drafts: {}, shown: {}, combo: 0, best: 0, first: {}, xp0: xpNow(), volta: view === 'home' || view === 'pratica' ? view : '' }, opt || {}); render(); if (view !== 'disc') { host(); go('disc'); } scrollTo(0, 0);
  }
  // sai da sessão para o sítio de onde ela começou
  function sair(s) { S.sess = null; if (s && s.volta) go(s.volta); else render(); }
  const xpNow = () => { try { return X16.total(); } catch (e) { return 0; } };
  const hush = () => { try { speechSynthesis.cancel(); } catch (e) { } };
  // rascunhos (escrita e código) guardados no dispositivo até acertares
  const DRK = 'x24-drafts', drGet = (it) => (L.get(DRK, {}) || {})[(it._d || S.disc) + ':' + it.id], drSet = (it, v) => { const o = L.get(DRK, {}) || {}, k = (it._d || S.disc) + ':' + it.id; if (v == null || v === '') delete o[k]; else o[k] = String(v).slice(0, 8000); const ks = Object.keys(o); if (ks.length > 60) delete o[ks[0]]; L.set(DRK, o); };
  function renderSess(el) {
    const s = S.sess, it = s.list[s.i], D = DISC.find(x => x.id === (it._d || S.disc)) || DISC[0], r = s.res[KK(it)];
    let h = '<div class="xdwrap xdplay" style="--xd:' + D.cor + '"><div class="xdtop"><button type="button" class="xdback" data-xs="quit" aria-label="Sair">✕</button><div class="xdbar" role="progressbar" aria-label="Progresso" aria-valuemin="1" aria-valuemax="' + s.list.length + '" aria-valuenow="' + (s.i + 1) + '">' + s.list.map((x, k) => '<i class="' + (x.tipo === 'card' ? (k < s.i ? 'ok cd' : 'cd') : x.tipo === 'flash' ? (k < s.i ? 'ok' : '') : s.res[KK(x)] ? (s.exam ? 'pick' : s.res[KK(x)].ok ? 'ok' : 'bad') : '') + (k === s.i ? ' cur' : '') + '"></i>').join('') + '</div>' + (s.combo >= 2 && !s.exam ? '<span class="xdcombo">' + s.combo + ' seguidas</span>' : '') + '<span class="xdcnt">' + (s.i + 1) + '/' + s.list.length + '</span>' + '</div>';
    const ajudas = s.exam || s.duel ? '' : '<div class="xdtoolrow" role="group" aria-label="Ajudas para este exercício"><button type="button" class="xdtb" data-xs="mat"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><path d="M12 6c-2-1.500-5-2-8-1v14c3-1 6-.500 8 1 2-1.500 5-2 8-1V5c-3-1-6-.500-8 1zM12 6v14"/></svg>Matéria</button><button type="button" class="xdtb" data-xs="tools">' + IC2.tool + 'Fichas e glossário</button></div>';
    if (s.done) { if (s.duel && !s.sent) { s.sent = 1; duelSend(s); } el.innerHTML = summary(); bindSess(el, it); return; }
    h += ajudas;
    if (it.tipo === 'card') { h += '<div class="xdteach"><div class="eyebrow">' + E(it.t) + '</div>' + (it.code ? '<pre class="xdpre">' + E(it.txt) + '</pre>' : '<p>' + E(it.txt) + '</p>') + '</div><div class="xdnav">' + (nexOk() ? '<button type="button" class="x8p gh" id="xd-nex">' + NEXI + ' Não percebi</button>' : '') + '<button type="button" class="x8p l" id="xd-next">Percebi</button></div></div>'; el.innerHTML = h; bindSess(el, it); return; }
    if (it.tipo === 'flash') { const rv = s.drafts[KK(it)]; h += '<div class="xdteach xdflash"><div class="eyebrow">' + E(short(it.m.titulo)) + '</div><p>' + E(rv ? it.full : it.front) + '</p>' + (rv ? '<p class="xdhint">A palavra era: <b>' + E(it.word) + '</b></p>' : '<p class="xdhint">Lembras-te da palavra que falta? Pensa nela e depois vê.</p>') + '</div><div class="xdnav">' + (rv ? '<button type="button" class="x8p gh" id="xd-fno">Não sabia</button><button type="button" class="x8p l" id="xd-fyes">Sabia</button>' : '<button type="button" class="x8p l" id="xd-frev">Ver a resposta</button>') + '</div></div>'; el.innerHTML = h; bindSess(el, it); return; }
    if (it._rq && !r) h += '<p class="xdrq">Outra vez: este falhou há pouco.</p>';
    h += '<div class="xdcard" style="--xd:' + D.cor + '"><div class="xdmeta"><span class="xdtag">' + tagOf(it) + '</span>' + (it.nivel >= 3 ? '<span class="xdtag ex">Exame</span>' : '') + (it.pag ? '<span class="xdpg">manual, pág. ' + E(it.pag) + '</span>' : '') + '</div>';
    if (it._excerto) h += (it._d === 'ingles' || S.disc === 'ingles' ? '<button type="button" class="x8p gh sm xdspk" id="xd-spk">' + IC2.ear + (s.listen && !r ? ' Ouvir o texto' : ' Ouvir') + '</button>' : '') + (s.listen && !r ? '<p class="xdhint">Ouve o texto (podes repetir) e responde sem o ler. O texto aparece depois de responderes.</p>' : '<details class="xdexc" open><summary>' + E(it._titulo || 'Lê o texto') + '</summary><div>' + E(it._excerto).replace(/\n/g, '<br>') + '</div></details>');
    const en = String(it.enunciado || ''), cut = en.indexOf('\n');
    h += '<h2 class="xdq">' + E(cut > 0 ? en.slice(0, cut) : en) + '</h2>' + (cut > 0 ? (S.disc === 'python' || /[=#{}()\[\]]|^\s{2,}/m.test(en.slice(cut)) ? '<pre class="xdpre">' + E(en.slice(cut + 1)) + '</pre>' : '<p class="xdsubq">' + E(en.slice(cut + 1)).replace(/\n/g, '<br>') + '</p>') : '') + body(it, r) + '</div>';
    if (r && !s.exam) h += feedback(it, r);
    else if (r && s.exam) h += '<p class="xdhint" role="status">Resposta guardada. Vês as correções no fim.</p>';
    h += '<div class="xdnav' + (r ? ' xdfix' : '') + '">' + navBtns(it, r) + '</div></div>';
    el.innerHTML = h; bindSess(el, it);
    if (s.listen && it._excerto && !r && s.spoke !== KK(it)) { s.spoke = KK(it); setTimeout(() => speak(it._excerto), 300); }
  }
  function body(it, r) {
    const s = S.sess, lock = !!r;
    if (it.tipo === 'mc') return '<div class="xdopts">' + (it.opcoes || []).map((o, k) => '<button type="button" class="xdopt' + (lock && !s.exam ? (k === it.certa ? ' ok' : (r.ans === k ? ' bad' : '')) : (lock && r.ans === k ? ' pick' : '')) + '" data-o="' + k + '" ' + (lock ? 'disabled' : '') + '><span>' + 'ABCD'[k] + '</span>' + E(o) + '</button>').join('') + '</div>';
    if (it.tipo === 'vf') return '<div class="xdopts vf">' + [[true, 'Verdadeiro'], [false, 'Falso']].map(([v, n]) => '<button type="button" class="xdopt' + (lock && !s.exam ? (v === it.certa ? ' ok' : (r.ans === v ? ' bad' : '')) : (lock && r.ans === v ? ' pick' : '')) + '" data-v="' + v + '" ' + (lock ? 'disabled' : '') + '>' + n + '</button>').join('') + '</div>';
    if (it.tipo === 'escrita') { const att = s.att[KK(it)] || 0; const curta = shortAns(it), enD = (it._d || S.disc) === 'ingles'; return '<textarea class="xdta" id="xd-ta" aria-label="A tua resposta" rows="' + (curta ? 2 : Math.max(3, Math.min(10, (it.linhas || 3) + 1))) + '" placeholder="' + (curta ? 'Escreve a palavra ou expressão pedida…' : enD ? 'Escreve a tua resposta…' : 'Escreve a tua resposta por palavras tuas…') + '" ' + (lock ? 'disabled' : '') + '>' + E(s.drafts[KK(it)] != null ? s.drafts[KK(it)] : (lock ? '' : drGet(it) || '')) + '</textarea>' + (lock ? '' : (() => { const mw = minWordsOf(it), cur = wcount(s.drafts[KK(it)] != null ? s.drafts[KK(it)] : drGet(it) || ''); return '<p class="xdhint">' + (att ? 'Tentativa 2 de 2: acrescenta o que falta.' : mw >= 8 ? 'Escreve pelo menos ' + mw + ' palavras, por palavras tuas.' : (it.linhas || 3) >= 3 ? 'Desenvolve: explica com 2 ou 3 frases.' : curta ? 'Escreve só a palavra ou expressão pedida.' : enD && (+it.linhas || 1) <= 1 ? 'Uma frase chega.' : 'Uma ou duas frases chegam.') + (mw >= 8 ? ' <span class="xdwc' + (cur >= mw ? ' ok' : '') + '" id="xd-wc" data-min="' + mw + '">' + cur + ' / ' + mw + ' palavras</span>' : '') + '</p>'; })() + (!s.exam && !s.duel && (it._d || S.disc) !== 'ingles' && (it.nivel || 1) <= 2 && (it.criterios || []).length ? (s.help && s.help[KK(it)] ? '<div class="xdhelp"><b>A tua resposta deve tocar nestas ideias:</b><ul>' + it.criterios.map(c => '<li>' + E(c.ideia) + '</li>').join('') + '</ul></div>' : '<button type="button" class="xdlink" id="xd-help">Preciso de ajuda: que ideias devo incluir? (deixa de contar como «à primeira»)</button>') : '')); }
    if (it.tipo === 'codigo') return '<div class="xdcode"><div class="xded"><textarea id="xd-code" aria-label="Editor de código Python (Esc e depois Tab para sair)" spellcheck="false" autocapitalize="off" autocomplete="off" autocorrect="off" ' + (lock ? 'readonly' : '') + '>' + E(s.drafts[KK(it)] != null ? s.drafts[KK(it)] : (!lock && drGet(it)) || (it.inicio || '')) + '</textarea></div><div class="xdrun"><button type="button" class="x8p gh sm" id="xd-run">▶ Executar</button>' + (it.dica && !s.exam ? '<button type="button" class="x8p gh sm" id="xd-dica">Dica</button>' : '') + '</div><pre class="xdout" id="xd-out">' + E(s.out && s.out[KK(it)] || 'A saída do programa aparece aqui.') + '</pre></div>';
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
      if (it.tipo === 'escrita') return '<button type="button" class="x8p l" id="xd-check">Verificar resposta</button>' + (livre || s.att[KK(it)] ? '<button type="button" class="x8p gh" id="xd-give">' + (s.att[KK(it)] ? 'Ver a resposta-modelo' : 'Não sei · ver a resposta-modelo') + '</button>' : '');
      if (it.tipo === 'codigo') return '<button type="button" class="x8p l" id="xd-check">Verificar com os testes</button>' + (livre || (s.att[KK(it)] || 0) >= 2 ? '<button type="button" class="x8p gh" id="xd-give">' + ((s.att[KK(it)] || 0) >= 2 ? 'Ver a solução' : 'Não sei · ver a solução') + '</button>' : '');
      if (it.tipo === 'desenho' || it.tipo === 'tarefa3d') return '<button type="button" class="x8p l" id="xd-check">Concluir exercício</button>';
      return livre ? '<button type="button" class="x8p gh" id="xd-skip">Não sei · ver a resposta</button>' : '';
    }
    return '<button type="button" class="x8p l" id="xd-next">' + (last ? 'Ver resultado' : 'Seguinte') + '</button>';
  }
  function feedback(it, r) {
    const { D0, J0, M0, cx } = ctxDe(it), f = (cx && cx.c.ficha) || {}, mcvf = it.tipo === 'mc' || it.tipo === 'vf', limpa = t => String(t).replace(/^(Errado|Certo):\s*/i, '');
    let h = '<div class="xdfb ' + (r.ok ? 'ok' : 'bad') + '" role="status" tabindex="-1"><b>' + (r.ok ? (r.rt ? 'Certo · já tinhas acertado, sem XP' : 'Certo! +' + (r.xp || 10) + ' XP') : (r.gaveup ? 'Vê como se faz' : 'Não acertaste. Vê porquê')) + '</b>';
    // 1. a tua resposta e a certa, lado a lado
    if (mcvf && !r.ok) h += '<div class="xdcmp">' + (r.ans != null ? '<div class="bad"><span>A tua resposta</span><b>' + E(ansTxt(it, r.ans)) + '</b></div>' : '') + '<div class="ok"><span>Resposta certa</span><b>' + E(ansTxt(it, it.certa)) + '</b></div></div>';
    if (it.tipo === 'escrita' && r.g) h += '<ul class="xdcr">' + r.g.cr.map(x => '<li class="' + (x.hit ? 'ok' : '') + '">' + (x.hit ? '✓ ' : '○ ') + E(x.c.ideia) + '</li>').join('') + '</ul>' + (!r.ok && !r.gaveup && (r.g.short || r.g.copy) ? '<p class="xdwhy"><b>Porque ainda não:</b> ' + (r.g.copy ? 'a resposta repete o enunciado ou a ajuda. Só conta quando explicas por palavras tuas.' : (r.g.got >= r.g.min ? 'tens as ideias certas, mas a resposta ficou curta. ' : 'a resposta ficou curta. ') + 'Esta pergunta pede pelo menos ' + minWordsOf(it) + ' palavras.') + '</p>' : '') + (!r.ok && r.g.cr.some(x => !x.hit) ? '<p class="xdwhy"><b>O que faltou:</b> ' + r.g.cr.filter(x => !x.hit).map(x => E(x.c.ideia)).join('; ') + '.</p>' : '') + '<div class="xdmodel"><b>Resposta-modelo</b><p>' + E(it.modelo || '') + '</p></div>';
    if (it.tipo === 'codigo') h += (r.tests ? '<ul class="xdcr">' + r.tests.map(t => '<li class="' + (t.ok ? 'ok' : '') + '">' + (t.ok ? '✓ ' : '✗ ') + E(t.msg || t.codigo) + (t.err && !t.ok ? '<small>' + E(t.err) + '</small>' + ptErr(t.err) : '') + '</li>').join('') + '</ul>' : '') + (r.gaveup || r.ok ? '<div class="xdmodel"><b>' + (r.ok ? 'Uma solução possível' : 'Solução') + '</b><pre>' + E(it.solucao || '') + '</pre></div>' : '');
    if ((it.tipo === 'desenho' || it.tipo === 'tarefa3d') && FB && fbUser && !isAnon()) h += '<button type="button" class="x8p gh sm xdpeer" id="xd-peer">Pedir a um colega do grupo para confirmar</button><p class="xdhint">A imagem vai só para o teu grupo de estudo e é apagada ao fim de 30 dias.</p>';
    // 2. porquê: a tua escolha, a certa e a explicação do exercício
    const pq = it.tipo === 'mc' && Array.isArray(it.porque) ? it.porque : null;
    if (pq && !r.ok && typeof r.ans === 'number' && pq[r.ans]) h += '<p class="xdwhy"><b>Porque a tua escolha falha:</b> ' + E(limpa(pq[r.ans])) + '</p>';
    if (pq && pq[it.certa]) h += '<p class="xdwhy ok"><b>Porque é esta a certa:</b> ' + E(limpa(pq[it.certa])) + '</p>';
    if (it.explicacao && !(pq && pq[it.certa])) h += '<p class="xdwhy ok"><b>' + (r.ok ? 'Porquê:' : 'Explicação:') + '</b> ' + E(it.explicacao) + '</p>';
    // 3. não confundir: o que é a opção escolhida e o que é a certa (quando são conceitos ou termos do glossário)
    if (it.tipo === 'mc' && !r.ok && typeof r.ans === 'number' && !(pq && pq[r.ans])) { const a = defDe(J0, it.opcoes[r.ans]), c = defDe(J0, it.opcoes[it.certa]);
      if (a && (!cx || chave(a.t) !== chave(cx.c.nome))) h += '<div class="xdconf"><span>Não confundas</span><p><b>' + E(a.t) + ':</b> ' + E(a.d) + '</p>' + (c && (!cx || chave(c.t) !== chave(cx.c.nome)) ? '<p><b>' + E(c.t) + ':</b> ' + E(c.d) + '</p>' : '') + '</div>'; }
    // 4. a regra do conceito e um exemplo (aberta quando se erra; recolhida quando se acerta)
    if (cx && f.texto) { const corpo = '<p>' + E(f.texto) + '</p>' + (f.exemplo ? '<div class="xdrex"><b>Exemplo</b>' + (D0.id === 'python' ? '<pre>' + E(f.exemplo) + '</pre>' : '<p>' + E(f.exemplo) + '</p>') + '</div>' : '');
      h += r.ok ? '<details class="xdrule"><summary>Rever a regra · ' + E(cx.c.nome) + '</summary>' + corpo + '</details>' : '<div class="xdrule"><span>A regra</span><b>' + E(cx.c.nome) + '</b>' + corpo + '</div>'; }
    else if (!r.ok) { const pts = pontosDe(M0, it, 2); if (pts.length) h += '<div class="xdrule"><span>Da lição' + (M0 ? ' · ' + E(short(M0.titulo)) : '') + '</span><ul class="xdpts">' + pts.map(x => '<li>' + E(x) + '</li>').join('') + '</ul></div>'; }
    // 5. o que fazer a seguir
    h += '<div class="xdfba">' + (S.sess.duel ? '' : '<button type="button" class="x8p gh sm" data-xs="mat">Ver a matéria</button>') + (!S.sess.duel && nexOk() ? '<button type="button" class="x8p gh sm xdnexb" id="xd-nex">' + NEXI + (r.ok ? ' Pergunta ao Nex' : ' Explica-me de outra forma') + '</button>' : '') + (!S.sess.duel && !r.ok ? '<button type="button" class="x8p gh sm" data-pxperg="' + E(D0.id) + '" data-pxt="' + E(String(it.enunciado || '').slice(0, 140)) + '">Perguntar a um colega</button>' : '') + '</div>';
    h += '<button type="button" class="xdrep" data-xdrep="' + E(it.id) + '">Reportar erro neste exercício</button>';
    return h + '</div>';
  }
  function finish(it, ok, ans, extra) {
    const s = S.sess, x0 = xpNow(); const rt = record(it._d || S.disc, it, ok, ans); s.res[KK(it)] = Object.assign({ ok, ans, rt, xp: Math.max(0, xpNow() - x0) }, extra || {});
    if (!(it.id in s.first)) s.first[it.id] = !!ok;
    if (ok) drSet(it, null);
    if (s.duel) L.set('x24-dl-' + s.duel, { first: s.first, field: s.duelField });
    s.combo = ok ? s.combo + 1 : 0; s.best = Math.max(s.best, s.combo);
    if (ok && !s.exam && s.combo >= 3 && s.combo % 3 === 0) { try { if (typeof floatXP === 'function') (() => { const el = document.querySelector('.xdcombo') || document.querySelector('.xdtop'); const r = el ? el.getBoundingClientRect() : { left: innerWidth / 2, width: 0, top: 120 }; floatXP(r.left + r.width / 2, r.top, s.combo + ' seguidas!'); })(); } catch (e) { } }
    // à moda do Duolingo: o que falhou volta no fim da lição (com as opções noutra ordem), até acertares
    if (!ok && s.requeue && !s.exam && !it._rq && ['mc', 'vf'].includes(it.tipo)) {
      const c = Object.assign({}, it, { _rq: 1, _key: it.id + '#2' });
      if (it.tipo === 'mc' && (it.opcoes || []).length > 1) { const ord = shuffle(it.opcoes.map((_, k) => k)); if (ord.every((v, k) => v === k)) ord.push(ord.shift()); c.opcoes = ord.map(k => it.opcoes[k]); if (Array.isArray(it.porque)) c.porque = ord.map(k => it.porque[k]); c.certa = ord.indexOf(it.certa); }
      s.list.push(c); }
    render();
    setTimeout(() => { const f = document.querySelector('.xdfb,.xdplay [role=status],#xd-next'); if (f) { /* 1.34: explicações compridas começam no topo do ecrã (ao centro, o título ficava escondido) */ if (f.classList.contains('xdfb') && f.offsetHeight > innerHeight * .45) { const tb = document.querySelector('.appbar,.topbar,header'); scrollTo({ top: Math.max(0, f.getBoundingClientRect().top + scrollY - ((tb && tb.getBoundingClientRect().bottom) || 0) - 12), behavior: 'smooth' }); } else f.scrollIntoView({ behavior: 'smooth', block: 'center' }); try { f.focus({ preventScroll: true }); } catch (e) { } } }, 60);
  }
  function bindSess(el, it) {
    const s = S.sess, q = sel => el.querySelector(sel);
    el.querySelectorAll('[data-xs="quit"]').forEach(b => b.onclick = () => {
      const quit = () => { hush(); if (s.duel && !s.sent) { s.sent = 1; duelSend(s); } sair(s); };
      const busy = !s.done && (Object.keys(s.res).length || Object.values(s.drafts).some(v => v && (typeof v === 'string' ? v.trim() : v.img || v.drawn)));
      if (!busy || typeof X11 === 'undefined') { quit(); return; }
      const sh = X11.sheet('Sair da ' + (s.duel ? 'partida' : s.exam ? 'prova' : 'lição') + '?', '<p>' + (s.duel ? 'Se saíres agora, o duelo acaba com as respostas que já deste.' : 'O que já respondeste fica guardado. ' + (s.node ? 'A lição só fica feita quando chegares ao fim.' : '')) + '</p><div class="xdacts"><button type="button" class="x8p gh" id="xd-q-no">Continuar</button><button type="button" class="x8p l" id="xd-q-yes">Sair</button></div>');
      sh.sh.querySelector('#xd-q-no').onclick = sh.close; sh.sh.querySelector('#xd-q-yes').onclick = () => { sh.close(); quit(); }; });
    const pe = q('#xd-peer'); if (pe) pe.onclick = () => peer(it, s.drafts[KK(it)] || {});
    const D0 = DISC.find(x => x.id === (it._d || S.disc)) || DISC[0], J0 = CACHE[D0.id] || s.j, M0 = J0 && J0.mods.find(x => x.id === (it.m ? it.m.id : it._m));
    el.querySelectorAll('[data-xs="tools"]').forEach(b => b.onclick = () => openTools(D0, J0, M0 ? M0.id : null));
    el.querySelectorAll('[data-xs="mat"]').forEach(b => b.onclick = () => materia(it));
    const sk = q('#xd-skip'); if (sk) sk.onclick = () => finish(it, false, null, { gaveup: true });
    const nb = q('#xd-nex'); if (nb) nb.onclick = () => { const r0 = s.res[KK(it)]; const cx0 = conceitoDe(J0, it); nexOpen({ key: 's:' + KK(it) + ':' + (r0 ? 1 : 0), D: D0, m: M0, it, r: r0, conceito: cx0 && cx0.c }, it.tipo === 'card' || (r0 && !r0.ok) ? 'simple' : null); };
    const hp = q('#xd-help'); if (hp) hp.onclick = () => { s.help = s.help || {}; s.help[KK(it)] = 1; if (!(it.id in s.first)) s.first[it.id] = false; s.shown[KK(it)] = (it.criterios || []).map(c => c.ideia).join('. '); const ta0 = q('#xd-ta'); if (ta0) s.drafts[KK(it)] = ta0.value; render(); };
    const sp = q('#xd-spk'); if (sp) sp.onclick = () => speak(it._excerto);
    const nx = q('#xd-next'); if (nx) nx.onclick = () => { hush(); if (s.i < s.list.length - 1) { s.i++; render(); scrollTo(0, 0); } else { s.done = true; render(); scrollTo(0, 0); } };
    const again = q('#xd-again'); if (again) again.onclick = () => start(s.j, shuffle(s.list.filter(x => !(s.res[KK(x)] && s.res[KK(x)].ok))), s.title);
    const back = q('#xd-end'); if (back) back.onclick = () => { S.noScroll = false; if (s.from === 'home') { S.sess = null; go('home'); } else sair(s); };
    const cont = q('#xd-cont'); if (cont) cont.onclick = () => { if (s.j.mapa) { const nd = trail(s.j).find(x => x.id === cont.dataset.n); if (nd) startConcept(s.j, nd); } else startNode(s.j, cont.dataset.n); };
    const fr = q('#xd-frev'); if (fr) fr.onclick = () => { s.drafts[KK(it)] = 1; render(); };
    const adv = () => { if (s.i < s.list.length - 1) { s.i++; render(); } else { T('Cartões revistos. Voltam quando for altura de os rever.'); sair(s); } };
    const fy = q('#xd-fyes'); if (fy) fy.onclick = () => { flashRate(it, true); s.combo++; s.best = Math.max(s.best, s.combo); adv(); };
    const fn = q('#xd-fno'); if (fn) fn.onclick = () => { flashRate(it, false); s.combo = 0; adv(); };
    if (s.done) return;
    el.querySelectorAll('[data-o]').forEach(b => b.onclick = () => { const k = +b.dataset.o; finish(it, k === it.certa, k); });
    el.querySelectorAll('[data-v]').forEach(b => b.onclick = () => { const v = b.dataset.v === 'true'; finish(it, v === it.certa, v); });
    if (it.tipo === 'escrita') {
      const ta = q('#xd-ta'); if (ta) { ta.oninput = () => { s.drafts[KK(it)] = ta.value; if (!s.exam) drSet(it, ta.value); const wc = q('#xd-wc'); if (wc) { const n = wcount(ta.value), m = +wc.dataset.min; wc.textContent = n + ' / ' + m + ' palavras'; wc.classList.toggle('ok', n >= m); } }; if (!s.res[KK(it)]) setTimeout(() => { try { ta.focus({ preventScroll: true }); } catch (e) { } }, 50); }
      const ck = q('#xd-check'); if (ck) ck.onclick = () => {
        const ans = (ta && ta.value || '').trim(); if (ans.length < 3) { T('Escreve a tua resposta primeiro.'); return; }
        const g = grade(it, ans, s.shown[KK(it)]); const att = (s.att[KK(it)] || 0) + 1; s.att[KK(it)] = att;
        if (!g.ok && !(it.id in s.first)) s.first[it.id] = false;
        if (g.ok || att >= 2 || s.exam) finish(it, g.ok, ans, { g });
        else { s.drafts[KK(it)] = ans; render(); const miss = g.cr.filter(x => !x.hit).map(x => x.c.ideia); const box = document.createElement('div'); box.className = 'xdfb bad'; box.setAttribute('role', 'status'); const lv3 = (it.nivel || 1) >= 3 || (it._d || S.disc) === 'ingles'; if (!lv3 && miss[0]) s.shown[KK(it)] = (s.shown[KK(it)] || '') + ' ' + miss[0]; box.innerHTML = '<b>' + (g.copy ? 'Responde por palavras tuas: copiar o enunciado ou a ajuda não conta.' : g.short ? 'Desenvolve mais: faltam ' + Math.max(1, minWordsOf(it) - wcount(ans)) + ' palavras.' : 'Quase! Falta ' + (miss.length === 1 ? 'uma ideia' : miss.length + ' ideias')) + '</b>' + (g.copy || g.short ? '' : lv3 ? '<p>Relê a pergunta: o que é que ela pede exatamente? Usa os conceitos da lição.</p>' : '<p>Pensa nisto: ' + E(miss[0]) + '.</p>'); const c = document.querySelector('.xdcard'); if (c) c.appendChild(box); }
      };
      const gv = q('#xd-give'); if (gv) gv.onclick = () => finish(it, false, (ta && ta.value) || '', { g: grade(it, (ta && ta.value) || '', s.shown[KK(it)]), gaveup: true });
    }
    if (it.tipo === 'codigo') {
      const ed = q('#xd-code'), out = q('#xd-out');
      if (ed) { ed.oninput = () => { s.drafts[KK(it)] = ed.value; if (!s.exam) drSet(it, ed.value); }; ed.onkeydown = e => { if (e.key === 'Escape') { ed._esc = 1; return; } if (e.key === 'Tab' && ed._esc) { ed._esc = 0; return; } ed._esc = 0; if (e.key === 'Tab') { e.preventDefault(); const a = ed.selectionStart; ed.value = ed.value.slice(0, a) + '    ' + ed.value.slice(ed.selectionEnd); ed.selectionStart = ed.selectionEnd = a + 4; s.drafts[KK(it)] = ed.value; } }; }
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
  function summary() {
    const s = S.sess, ex = s.list.filter(x => x.tipo !== 'card' && !x._rq), n = ex.length;
    const ok1 = ex.filter(x => s.first[x.id]).length, okAll = ex.filter(x => (s.res[KK(x)] && s.res[KK(x)].ok) || s.list.some(y => y._rq && y.id === x.id && s.res[KK(y)] && s.res[KK(y)].ok)).length;
    const xp = Math.max(0, xpNow() - (s.xp0 || 0));
    const stars = n ? (ok1 === n ? 3 : ok1 / n >= 0.75 ? 2 : 1) : 3, nota = n ? Math.round(ok1 / n * 200) / 10 : 0;
    if (s.node && !s.saved) { s.saved = 1; const nd = trail(s.j).find(x => x.id === s.node); if (nd && (nd.kind === 'des' ? ok1 / Math.max(1, n) >= 0.5 : okAll / Math.max(1, n) >= 0.6)) saveNode(s.j.disc, s.node, stars); }
    try { if (stars === 3 && !s.exam && typeof burst === 'function') burst(innerWidth / 2, innerHeight / 3, 40); } catch (e) { }
    let nxt = null; if (s.node && s.j) { const st0 = stat(s.j.disc); nxt = nextNode(s.j, st0, s.node); }
    const nd0 = s.node && trail(s.j).find(x => x.id === s.node), passed = !nd0 || nodeState(nd0, stat(s.j.disc)).done;
    let memMsg = '';
    if (s.mem && s.j) { if (!s.memDone) { s.memDone = []; const st1 = stat(s.j.disc); s.mem.forEach(id => { const nd = trail(s.j).find(x => x.id === id); if (!nd) return; const its = ex.filter(x => nd.items.some(i => i.id === x.id)); if (its.length && its.every(x => s.first[x.id])) { saveNode(s.j.disc, id, nodeState(nd, st1).stars); s.memDone.push(nd.lab); } }); }
      memMsg = '<p class="muted xdmemmsg">' + (s.memDone.length ? 'Brilho recuperado: ' + E(s.memDone.join(', ')) + '. A próxima revisão destes conceitos fica mais afastada.' : 'Nenhum conceito ficou com tudo certo à primeira: voltam a aparecer para rever.') + '</p>'; }
    if (s.duel) return '<div class="xdwrap"><div class="card xdsum"><div class="eyebrow">' + E(s.title) + '</div><h1>' + Math.min(5, ok1) + ' de 5</h1><p class="muted">O resultado foi enviado. Vês quem ganhou na Comunidade, em Duelos, quando o teu colega jogar.</p>' + review(s, ex) + '<div class="xdacts"><button type="button" class="x8p l" id="xd-end">Fechar</button></div></div></div>';
    return '<div class="xdwrap"><div class="card xdsum">' + pxNex(!passed || (n && ok1 / n < 0.5) ? 'triste' : 'festejar', 190, true, !passed || (n && ok1 / n < 0.5) ? 'triste pensa' : n && ok1 === n ? 'sobe coroa' : 'festeja consegui orgulho') + '<div class="eyebrow">' + E(s.title) + '</div>' +
      (s.exam ? '<h1>' + ok1 + ' de ' + n + ' certas</h1><p class="xdnota">' + nota.toLocaleString('pt-PT') + ' valores</p>' : '<div class="xdstars">' + [1, 2, 3].map(k => '<span class="' + (k <= stars ? 'on' : '') + '">' + ((typeof IC !== 'undefined' && IC.crown) || '★') + '</span>').join('') + '</div><h1>' + (!passed ? 'Quase!' : stars === 3 ? 'Perfeito!' : stars === 2 ? 'Muito bem!' : (s.j && s.j.mapa ? 'Conceito dominado!' : 'Lição feita!')) + '</h1>' + (!passed ? '<p class="muted">' + (s.j && s.j.mapa ? 'Para dominar este conceito precisas de acertar pelo menos 60%. Treina outra vez: os exercícios voltam noutra ordem.' : 'Para passar à lição seguinte precisas de acertar pelo menos 60%. Repete esta lição: os exercícios voltam noutra ordem.') + '</p>' : '')) +
      '<div class="xdsg"><div><b>+' + xp + '</b><span>XP</span></div><div><b>' + (n ? Math.round(ok1 / n * 100) : 0) + '%</b><span>à primeira</span></div><div><b>' + s.best + '</b><span>seguidas</span></div></div>' +
      memMsg + (okAll < n ? '<p class="muted">Os que falhaste voltam na Revisão de hoje, daqui a umas horas.</p>' : (ex.some(x => s.res[KK(x)] && s.res[KK(x)].rt) ? '<p class="muted">Os exercícios em que já tinhas acertado não dão XP outra vez.</p>' : '')) +
      (n ? review(s, ex) : '') +
      '<div class="xdacts">' + (s.node && !passed ? '<button type="button" class="x8p l" id="xd-cont" data-n="' + E(s.node) + '">' + (s.j && s.j.mapa ? 'Treinar outra vez' : 'Repetir a lição') + '</button>' : nxt && s.node ? '<button type="button" class="x8p l" id="xd-cont" data-n="' + E(nxt.id) + '">Continuar: ' + E(nxt.lab) + (nxt.m.id !== (nd0 || {}).m?.id ? ' · ' + E(short(nxt.m.titulo)) : '') + '</button>' : '') + (!s.node && okAll < n ? '<button type="button" class="x8p l" id="xd-again">Refazer os errados (' + (n - okAll) + ')</button>' : '') + '<button type="button" class="x8p gh" id="xd-end">' + (s.volta === 'pratica' ? 'Voltar a Praticar' : s.volta === 'home' || s.from === 'home' ? 'Voltar a Hoje' : 'Voltar ao trilho') + '</button></div></div></div>';
  }
  // correção de cada pergunta no fim da prova (no teste e no duelo não se vê nada antes)
  function review(s, ex) { const bad = ex.filter(x => !(s.res[KK(x)] || {}).ok).length;
    return '<details class="xdrev"' + (bad && bad <= 4 ? ' open' : '') + '><summary>Rever as respostas' + (bad ? ' · ' + bad + (bad === 1 ? ' errada' : ' erradas') : ' · todas certas') + '</summary><ol>' + ex.map(x => { const r = s.res[KK(x)] || {}, pq = x.tipo === 'mc' && Array.isArray(x.porque) ? x.porque : null, cx = conceitoDe(CACHE[x._d || S.disc] || s.j, x);
      return '<li class="' + (r.ok ? 'ok' : 'bad') + '"><b>' + (r.ok ? '✓ ' : '✗ ') + E(String(x.enunciado || '').slice(0, 220)) + '</b>' +
        (r.ans != null && r.ans !== '' && !r.ok && !['desenho', 'tarefa3d'].includes(x.tipo) ? '<span class="rv-a">A tua resposta: ' + E(String(ansTxt(x, r.ans)).slice(0, 300)) + '</span>' : '') +
        (x.tipo === 'escrita' && r.g ? '<span>' + r.g.cr.map(c => (c.hit ? '✓ ' : '○ ') + E(c.c.ideia)).join(' · ') + '</span>' : '') +
        '<span class="rv-c">' + (r.ok ? 'Resposta: ' : 'Resposta certa: ') + E(String(x.tipo === 'mc' || x.tipo === 'vf' ? ansTxt(x, x.certa) : certTxt(x)).slice(0, 400)) + '</span>' +
        (!r.ok && pq && typeof r.ans === 'number' && pq[r.ans] ? '<small>' + E(String(pq[r.ans]).replace(/^(Errado|Certo):\s*/i, '')) + '</small>' : '') +
        (x.explicacao ? '<small>' + E(x.explicacao) + '</small>' : pq && pq[x.certa] ? '<small>' + E(String(pq[x.certa]).replace(/^(Errado|Certo):\s*/i, '')) + '</small>' : '') +
        (!r.ok && cx && cx.c.ficha && cx.c.ficha.texto ? '<small class="rv-r"><b>' + E(cx.c.nome) + ':</b> ' + E(cx.c.ficha.texto) + '</small>' : '') + '</li>'; }).join('') + '</ol></details>'; }
  /* ---------- revisão por um colega (desenhos e capturas do Blender) ---------- */
  function small(url) { return new Promise(res => { const im = new Image(); im.onload = () => { const k = Math.min(1, 640 / Math.max(im.width, im.height)); const c = document.createElement('canvas'); c.width = Math.round(im.width * k); c.height = Math.round(im.height * k); const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(im, 0, 0, c.width, c.height); let q = .7, u = c.toDataURL('image/jpeg', q); while (u.length > 150000 && q > .3) { q -= .1; u = c.toDataURL('image/jpeg', q); } res(u); }; im.onerror = () => res(null); im.src = url; }); }
  function peer(it, p) {
    const src = p.img || p.cvimg; if (!src) { T('Não há imagem para enviar.'); return; }
    const F = FB.Fs; F.getDocs(F.query(fcol('grupos'), F.where('membros.' + uid, '==', true))).then(qs => {
      const gs = qs.docs.map(d => Object.assign({ id: d.id }, d.data())).filter(g => !g.apagado);
      if (!gs.length) { T('Entra ou cria um grupo de estudo na Comunidade para pedires a um colega.'); return; }
      const sh = X11.sheet('Pedir confirmação', '<p class="x8sub">Escolhe o grupo. Os colegas veem a imagem e os critérios e dizem-te se concordam.</p><div class="xddp">' + gs.map(g => '<button type="button" data-pg="' + E(g.id) + '" style="--xd:#9178E6">' + E(g.nome) + '</button>').join('') + '</div>');
      sh.sh.querySelectorAll('[data-pg]').forEach(b => b.onclick = () => { b.disabled = true; small(src).then(img => { if (!img) throw new Error('img');
        const D = DISC.find(x => x.id === (it._d || S.disc)) || { n: '' };
        const text = ('Pedido de revisão · ' + D.n + ': ' + String(it.enunciado || '').slice(0, 160) + ' · Critérios: ' + (it.criterios || []).slice(0, 4).join('; ')).slice(0, 487) + ' · Concordas?';
        return addRitmo('canais/' + b.dataset.pg + '/msgs', { uid, text, ts: Date.now(), img }, 'ultimaMsg'); }).then(() => { sh.close(); T('Enviado para o grupo. Vê as respostas na Comunidade.'); }).catch(e => { b.disabled = false; T(e && e.code === 'x-filtro' ? e.message : 'Não foi possível enviar. Tenta outra vez.'); }); });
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

  /* ---------- ouvir (Inglês): voz do próprio dispositivo, sem internet ---------- */
  function speak(txt) { try { const u = new SpeechSynthesisUtterance(String(txt || '').slice(0, 3000)); u.lang = 'en-GB'; u.rate = 0.95; const v = speechSynthesis.getVoices().find(x => /^en(-|_)GB/i.test(x.lang)) || speechSynthesis.getVoices().find(x => /^en/i.test(x.lang)); if (v) u.voice = v; speechSynthesis.cancel(); speechSynthesis.speak(u); } catch (e) { T('Este dispositivo não consegue ler o texto em voz alta.'); } }

  /* ---------- cartões de memória (a partir das ideias-chave das lições) ---------- */
  const CARD_BAD = new Set('corretamente sempre tambem atraves exemplo exemplos importante portugues ingles vocabulario quando porque entre outro outra outros outras sobre depois antes muito pouco forma formas maneira podem pode deve devem tambem ainda'.split(' '));
  function cardsOf(j) { if (j._cards && (j._cardsF || !FERR[j.disc])) return j._cards; j._cardsF = !!FERR[j.disc]; const out = [], en = j.disc === 'ingles', F = FERR[j.disc], gl = F ? new Set(F.glossario.map(g => norm(g.termo))) : null;
    const okM = j.mapa ? new Set(trail(j).filter(nd => nd.grp[0] === 'a').flatMap(nd => nd.items.map(i => i._m))) : null;
    j.mods.filter(m => !okM || okM.has(m.id)).forEach(m => ((m.licao || {}).pontos || []).forEach((p, k) => {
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
    if (!pool.length) { T('Não há cartões para hoje. Volta amanhã!'); return; }
    S.sess = { j, list: pool.map(c => Object.assign({ tipo: 'flash' }, c)), i: 0, title: 'Cartões de memória', res: {}, att: {}, drafts: {}, combo: 0, best: 0, first: {}, flash: true }; render(); scrollTo(0, 0); }
  function flashRate(c, ok) { const st0 = L.get(FCK(S.sess.j.disc), {}), cur = st0[c.id] || { b: 0 }; const b = ok ? Math.min(FGAP.length - 1, (cur.b | 0) + 1) : 0; st0[c.id] = { b, due: Date.now() + (ok ? FGAP[b] : 0.3) * DAYMS }; L.set(FCK(S.sess.j.disc), st0); }

  /* ---------- revisão de hoje: o que erraste em todas as disciplinas, misturado ---------- */
  function dueAll() { const used = new Set(); (typeof allItems === 'function' ? allItems() : []).forEach(i => { if (i && i.k && i.k.indexOf('d:') === 0) used.add(i.k.split(':')[1]); });
    return Promise.all([...used].filter(d => DISC.some(x => x.id === d)).map(d => load(d).then(j => due(j, stat(d)).map(it => Object.assign(it, { _d: d }))).catch(() => []))).then(a => a.flat()); }
  function startToday() { dueAll().then(list => { if (!list.length) { T('Nada para rever hoje. Boa!'); return; } const j = CACHE[list[0]._d]; S.disc = list[0]._d; S.mod = null; host(); S.forceR = true; go('disc'); start(j, shuffle(list).slice(0, 10), 'Revisão de hoje', false, { requeue: true, from: 'home' }); }); }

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
    if (j && j.mapa) { const main = trail(j).filter(nd => nd.grp[0] === 'a'), dn = main.filter(nd => nodeState(nd, st0).done).length, nx = nextNode(j, st0); pc = main.length ? Math.round(dn / main.length * 100) : 0; if (Object.keys(st0).length && nx) line = 'Continuar: <b>' + E(nx.lab) + '</b>'; }
    else if (!j) setTimeout(() => load(s.disc).then(() => { const el = document.querySelector('.xdsubj[data-disc="' + s.disc + '"]'); if (el && el.isConnected) { const t = document.createElement('div'); t.innerHTML = subjCard(s); el.replaceWith(t.firstChild); } }).catch(() => { }), 400 + Math.random() * 800);
    return discMosaico({ cls: 'xdsubj', attr: 'data-disc="' + E(s.disc) + '"', cor: D.cor, peca: (PXD[s.disc] || ['estudar'])[0], nome: j && j.titulo_app || s.n, linha: line, pct: pc, nota: Object.keys(st0).length ? n + (n === 1 ? ' exercício certo' : ' exercícios certos') : 'Começar' }); };
  document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-disc],[data-subj^="d_"]'); if (!b) return; e.stopPropagation(); e.preventDefault(); open(b.dataset.disc || b.dataset.subj.slice(2)); }, true);
  const _rf = refresh; refresh = function () { if (view !== 'disc') hush(); if (view === 'disc') { try { renderChrome(); } catch (e) { } if (!(S.sess && document.querySelector('#v-disc .xdcard,#v-disc .xdsum')) && !document.querySelector('#v-disc .xdhero,#v-disc .xdmapa') || S.forceR) { S.forceR = false; render(); } try { if (typeof appBar === 'function') appBar(); } catch (e) { } return; } return _rf.apply(this, arguments); };
  // botão "voltar" do telemóvel dentro das disciplinas
  // botão «voltar» do telemóvel dentro das disciplinas (chamado pelo histórico da app, em index.html)
  function back() { if (view !== 'disc') return false; hush(); if (S.sess) { const q = document.querySelector('#v-disc [data-xs="quit"]'); if (q && !S.sess.done) q.click(); else sair(S.sess); } else if (S.mod) { S.mod = null; S.noScroll = false; render(); } else if (typeof FOCO !== 'undefined' && FOCO.id() === S.disc) go('home'); else go('study'); return true; }
  /* ---------- duelos nas disciplinas: 5 perguntas iguais para os dois (escolhidas pela semente do duelo) ---------- */
  function duelItems(j, seed) { const pool = allOf(j).filter(x => (x.tipo === 'mc' || x.tipo === 'vf') && !x._excerto).sort((a, b) => a.id < b.id ? -1 : 1); const r = seeded('duelo' + seed), a = pool.slice(); for (let i = a.length - 1; i > 0; i--) { const k = Math.floor(r() * (i + 1)); [a[i], a[k]] = [a[k], a[i]]; } return a.slice(0, 5); }
  function duel(d) {
    // quem sai a meio (ou fecha a app) não pode recomeçar o mesmo duelo: fica o resultado que já tinha
    const prev = L.get('x24-dl-' + d.id, null); if (prev && prev.first) { duelSend({ list: Object.keys(prev.first).map(id => ({ id })), first: prev.first, duel: d.id, duelField: prev.field || (d.a === uid ? 'ra' : 'rb') }); T('Já tinhas começado este duelo: enviámos o resultado das respostas que deste.'); return; }
    load(d.disc).then(j => { S.disc = d.disc; S.mod = null; host(); S.forceR = true; go('disc'); start(j, duelItems(j, d.seed), 'Duelo com ' + (d.a === uid ? d.nB : d.nA), true, { duel: d.id, duelField: d.a === uid ? 'ra' : 'rb' }); }).catch(() => T('Não foi possível abrir o duelo. Verifica a internet.')); }
  function duelSend(s) { const ex = s.list.filter(x => x.tipo !== 'card'), v = Math.min(5, ex.filter(x => s.first[x.id]).length); try { localStorage.setItem('x19-dp', JSON.stringify({ id: s.duel, field: s.duelField, v })); } catch (e) { }
    const F = FB.Fs; F.updateDoc(fdoc('duelos/' + s.duel), { [s.duelField]: v }).then(() => { try { localStorage.removeItem('x19-dp'); } catch (e) { } T('Resultado do duelo enviado: ' + v + '/5.'); }).catch(() => T('O resultado fica guardado e é enviado quando houver ligação.')); }
  /* ---------- Nex nas disciplinas: o tutor do dispositivo, com a lição e o exercício como contexto ----------
     Corre no próprio dispositivo (IA8, WebLLM). Nada sai do telemóvel. Só ajuda depois de o aluno responder
     (ou sobre a lição), para não resolver os exercícios por ele. */
  const NEXH = {};
  // 1.33: o Nex (js/nex.js) responde com a matéria da app em qualquer dispositivo
  const nexOk = () => typeof TNEX !== 'undefined';
  const ansTxt = (it, a) => it.tipo === 'mc' && typeof a === 'number' ? 'ABCD'[a] + ') ' + (it.opcoes || [])[a] : it.tipo === 'vf' && typeof a === 'boolean' ? (a ? 'Verdadeiro' : 'Falso') : String(a == null ? '' : a).slice(0, 1500);
  function nexCtx(o) {
    const D = o.D, m = o.m, it = o.it, r = o.r, L1 = (m && m.licao) || {}; let c = 'Disciplina: ' + D.n + '.\n';
    if (m) c += 'Tema do manual: ' + short(m.titulo) + (m.pags ? ' (págs. ' + m.pags.join('–') + ')' : '') + '.\n' + (L1.resumo ? 'Resumo da lição: ' + L1.resumo + '\n' : '') + ((L1.pontos || []).length ? 'Ideias-chave: ' + L1.pontos.join(' | ') + '\n' : '') + (L1.exemplo ? 'Exemplo do manual: ' + String(L1.exemplo).slice(0, 600) + '\n' : '');
    if (o.conceito) c += 'Conceito a estudar: ' + o.conceito.nome + '. ' + ((o.conceito.ficha || {}).texto || '') + ((o.conceito.ficha || {}).exemplo ? ' Exemplo: ' + o.conceito.ficha.exemplo : '') + '\n';
    if (o.ficha) c += 'Ficha de consulta «' + o.ficha.titulo + '»: ' + (o.ficha.linhas || []).map(l => l.a + ' = ' + l.b).join(' | ').slice(0, 1500) + '\n';
    if (it && it.tipo === 'card') c += 'Cartão que o aluno está a ler: ' + it.t + ': ' + String(it.txt).slice(0, 900) + '\n';
    else if (it) {
      if (it._excerto) c += 'Texto: ' + String(it._excerto).slice(0, 900) + '\n';
      c += 'Exercício: ' + String(it.enunciado || '').slice(0, 900) + '\n';
      if (it.tipo === 'mc') c += 'Opções: ' + (it.opcoes || []).map((x, k) => 'ABCD'[k] + ') ' + x).join('  ') + '\n';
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
  const NEXQ = { why: 'Porque é que a minha resposta não está certa? Explica o que me faltou.', ok: 'Explica-me porque é que esta é a resposta certa.', simple: 'Explica-me isto de outra forma, mais simples e passo a passo.', more: 'Dá-me outro exercício parecido para treinar (sem a solução).', ex: 'Dá-me um exemplo concreto, tirado da matéria.', sum: 'Resume esta lição em 4 pontos para eu estudar.' };
  function nexOpen(o, preset) {
    const key = o.key || 'x', st = NEXH[key] || (NEXH[key] = { msgs: [], busy: false, est: {} }); st.o = o;
    const chips = (o.it && o.it.tipo !== 'card' ? (o.r ? (o.r.ok ? ['ok', 'more'] : ['why', 'simple', 'more']) : ['simple']) : ['simple', 'ex', 'sum', 'more']);
    const draw = () => {
      const ult = st.msgs.length - 1;
      const msgs = st.msgs.map((mm, i) => '<div class="xdnm ' + (mm.r === 'u' ? 'u' : 'a') + '">' + (mm.r === 'u' ? E(mm.t) : mm.t ? TNEX.corpo(mm, i) : '<span class="xdspin"></span> O Nex está a procurar na matéria…') + '</div>').join('');
      const sug = !st.busy && ult >= 0 && st.msgs[ult].r === 'a' ? (st.msgs[ult].s || []) : [];
      const h = '<p class="xdhint" style="margin:0">' + E(o.D.n) + (o.m ? ' · ' + E(short(o.m.titulo)) : '') + (o.it && o.it.tipo !== 'card' ? ' · sobre este exercício' : '') + '</p><div class="xdnmsgs" id="xd-nmsgs" aria-live="polite">' + (msgs || '<p class="muted">Pergunta o que não percebeste. O Nex responde com a lição, a regra do conceito e as fichas desta disciplina.</p>') + '</div>' +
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
  const NEXI = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .8-1 1.5M12 16.5v.01"/></svg>';

  /* ---------- Ferramentas: fichas de consulta e glossário de cada disciplina (como as Fórmulas de Matemática) ---------- */
  const FERR = {};
  function loadFerr(id) { if (FERR[id]) return Promise.resolve(FERR[id]); return fetch('disc/ferr_' + id + '.json').then(r => { if (!r.ok) throw new Error('http ' + r.status); return r.json(); }).then(f => { f.glossario = (f.glossario || []).slice().sort((a, b) => String(a.termo).localeCompare(String(b.termo), 'pt')); f.fichas = f.fichas || []; return (FERR[id] = f); }); }
  const nrm = s => String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
  function fichaHTML(f, open) { return '<details class="xdfi"' + (open ? ' open' : '') + '><summary><b>' + E(f.titulo) + '</b>' + (f.pag ? '<small>pág. ' + E(f.pag) + '</small>' : '') + '</summary>' + (f.intro ? '<p class="xdhint">' + E(f.intro) + '</p>' : '') +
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
    h += '<h3 class="xdh3">Glossário · ' + glo.length + ' termos</h3>' + (glo.length ? '<dl class="xdglo">' + glo.slice(0, qq ? 80 : 400).map(g => '<dt>' + E(g.termo) + (g.pag ? ' <small>pág. ' + E(g.pag) + '</small>' : '') + '</dt><dd>' + E(g.def) + '</dd>').join('') + '</dl>' : '<p class="muted">Nenhum termo com «' + E(q) + '».</p>');
    return h;
  }
  function openTools(D, j, modId) {
    loadFerr(D.id).then(F => {
      const sh = X11.sheet('Ferramentas · ' + E(D.n), '<input class="xdsrch" id="xd-fq" type="search" placeholder="Procurar um termo, uma regra, um atalho…" aria-label="Procurar nas ferramentas"><div id="xd-fb">' + toolsBody(F, D, j, modId, '') + '</div>' + (nexOk() ? '<button type="button" class="x8p gh w" id="xd-fnexg">' + NEXI + ' Perguntar ao Nex sobre ' + E(D.n) + '</button>' : ''), { wide: true });
      const fb = sh.sh.querySelector('#xd-fb'), fq = sh.sh.querySelector('#xd-fq');
      const wire = () => fb.querySelectorAll('[data-fnex]').forEach(b => b.onclick = () => { const f = F.fichas.find(x => x.id === b.dataset.fnex); nexOpen({ key: 'f:' + D.id + ':' + f.id, D, m: j.mods.find(x => x.id === f.mod), ficha: f }); });
      wire(); let tm = 0; fq.oninput = () => { clearTimeout(tm); tm = setTimeout(() => { fb.innerHTML = toolsBody(F, D, j, modId, fq.value.trim()); wire(); }, 120); };
      const fg = sh.sh.querySelector('#xd-fnexg'); if (fg) fg.onclick = () => nexOpen({ key: 'g:' + D.id + ':' + (modId || ''), D, m: modId ? j.mods.find(x => x.id === modId) : null });
    }).catch(() => T('As ferramentas desta disciplina ainda não estão disponíveis offline. Liga-te à internet e tenta outra vez.'));
  }

  // Resumo para o Início: progresso e os conceitos à volta do próximo passo de uma disciplina.
  function resumo(id) { const D = DISC.find(d => d.id === id); if (!D) return Promise.resolve(null);
    return load(id).then(j => { const st0 = stat(id), ns = trail(j), main = j.mapa ? ns.filter(nd => nd.grp[0] === 'a') : ns, done = main.filter(nd => nodeState(nd, st0).done).length;
      const nx = nextNode(j, st0), pool = nx && j.mapa ? ns.filter(x => x.grp === nx.grp) : ns, i = nx ? pool.indexOf(nx) : -1;
      const mini = nd => nd ? { id: nd.id, lab: nd.lab || '', n: nd.items.length, done: nodeState(nd, st0).done, stars: nodeState(nd, st0).stars } : null;
      const fade = j.mapa ? main.filter(nd => { const m = memoria(nd, st0); return m && m.fade; }).length : 0;
      return { id, nome: j.titulo_app || D.n, cor: D.cor, done, total: main.length, pct: main.length ? Math.round(done / main.length * 100) : 0, mapa: !!j.mapa, fade,
        next: nx ? Object.assign(mini(nx), { tema: (nx.m && nx.m.titulo) || '', feitos: nx.items.filter(it => st0[it.id] && st0[it.id].n > 0).length }) : null,
        prev: i > 0 ? mini(pool[i - 1]) : null, after: i >= 0 ? mini(pool[i + 1]) : null }; }).catch(() => null); }
  /* 6.0: a matéria em foco, já pronta a desenhar: temas do ano, conceitos de cada tema, o que vem a seguir e o que há para rever */
  function modelo(id) { const D = DISC.find(d => d.id === id); if (!D) return Promise.resolve(null);
    return load(id).then(j => { const st0 = stat(id), ns = trail(j), ano = j.mapa ? curAno(j, st0) : null, g = 'a' + ano, main = j.mapa ? ns.filter(x => x.grp[0] === 'a') : ns, pool = j.mapa ? ns.filter(x => x.grp === g) : ns, temas = [];
      pool.forEach(nd => { const k = j.mapa ? nd.tema : nd.m; let tm = temas.find(x => x.k === k); if (!tm) temas.push(tm = { k, t: short(k.titulo), sub: k.sub || '', nos: [] }); const s0 = nodeState(nd, st0), m = memoria(nd, st0, s0);
        tm.nos.push({ id: nd.id, lab: nd.lab || '', n: nd.items.length, feito: s0.done, coroas: s0.stars, meio: nd.items.some(i => st0[i.id]), apaga: !!(m && m.fade), ic: (nd.c && CIC[nd.c.icone]) || CIC.ideia }); });
      const nx = pool.find(nd => !nodeState(nd, st0).done), feitos = main.filter(nd => nodeState(nd, st0).done).length;
      return { id, nome: j.titulo_app || D.n, cor: D.cor, ano, anos: j.mapa ? (j.mapa.anos || []).map(a => a.ano) : [], rotulo: (j.mapa && j.mapa.rotulo) || 'Tema', temas: temas.map(x => ({ t: x.t, sub: x.sub, nos: x.nos })), seg: nx ? { id: nx.id, lab: nx.lab, n: nx.items.length, meio: nx.items.some(i => st0[i.id]) } : null, feitos, total: main.length,
        rever: due(j, st0).length, apagar: main.filter(nd => { const m = memoria(nd, st0); return m && m.fade; }).length, cartoes: Math.min(15, flashDue(id, j)) }; }); }
  // uma ação de treino sem passar primeiro pela página da disciplina: rev, mem, cards, teste, ouvir, tools; ou a ficha de um conceito
  const semRede = () => T(navigator.onLine === false ? 'Sem ligação: esta disciplina ainda não foi descarregada neste dispositivo. Abre-a uma vez com internet.' : 'Não foi possível abrir. Tenta outra vez.');
  function fazer(id, a) { return load(id).then(j => { host(); S.disc = id; S.mod = null; S.sess = null; S.grp = 'a' + curAno(j, stat(id)); const c = document.createElement('div'); c.innerHTML = '<button type="button" data-xd="' + a + '"></button>'; bind(c, j); c.firstChild.click(); }).catch(semRede); }
  function ficha(id, n) { return load(id).then(j => { host(); S.disc = id; S.mod = null; S.sess = null; if (j.mapa) conceptSheet(j, n); else startNode(j, n); }).catch(semRede); }
  function mudarAno(id, ano) { L.set(ANOK(id), String(ano)); S.grp = null; }
  function irPara(id, n) { open(id); if (!n) return; load(id).then(j => setTimeout(() => { try { if (S.disc === id && !S.sess) (j.mapa ? conceptSheet(j, n) : null); } catch (e) { } }, 450)).catch(() => { }); }
  window.XD = { emSessao: () => S.sess ? { fim: !!S.sess.done, i: S.sess.i, n: S.sess.list.length, combo: S.sess.combo } : null, modelo, fazer, ficha, mudarAno, open, DISC, load, grade, stat, startToday, ptErr, duel, nexOpen, openTools, pyRun, back, resumo, irPara, cur: () => S.disc, memoria: id => load(id).then(j => { open(id); setTimeout(() => memStart(j), 80); }),
    ferr: loadFerr, conceitoDe, materia, itens: j => allOf(j), certTxt, ansTxt, treinar: (id, n) => load(id).then(j => { const nd = trail(j).find(x => x.id === n); if (nd) { open(id); setTimeout(() => startConcept(j, nd), 60); } }).catch(() => T(navigator.onLine === false ? 'Sem ligação: esta disciplina ainda não foi descarregada neste dispositivo. Abre-a uma vez com internet.' : 'Não foi possível abrir este conceito. Tenta outra vez.')) };
  // Início: «Revisão de hoje» com o que erraste em todas as disciplinas novas
  let todayN = null;
  function dueCount() { const now = Date.now(), per = {}; let n = 0; (typeof allItems === 'function' ? allItems() : []).forEach(i => { if (i && i.k && i.k.indexOf('d:') === 0) per[i.k.split(':')[1]] = 1; });
    let ds = 0; Object.keys(per).filter(d => DISC.some(x => x.id === d)).forEach(d => { const st0 = stat(d); const c = Object.values(st0).filter(a => isDue(a, now)).length; if (c) { n += c; ds++; } }); return { n, ds }; }
  let todayDs = 0;
  function revHoje() { const c = dueCount(); todayN = c.n; todayDs = c.ds; return c; }
  window.XD.revHoje = revHoje;
  try { if (view === 'home' || view === 'study') refresh(); } catch (e) { }

  /* ---------- estilos ---------- */
  const css = `
#v-disc{padding-bottom:110px}
.xdwrap{display:flex;flex-direction:column;gap:14px;max-width:820px;margin:0 auto}
.xdback{align-self:flex-start;border:0;background:var(--x8-s1);color:var(--x8-ink,#fff);font:700 14px var(--x8-head);padding:8px 14px;border-radius:999px;cursor:pointer}
.xdhero{display:flex;align-items:center;gap:16px;padding:20px;border-radius:24px;background:linear-gradient(140deg,color-mix(in srgb,var(--xd) 28%,transparent),var(--x8-s1));border:1px solid color-mix(in srgb,var(--xd) 40%,transparent)}
.xdhero>div{flex:1;min-width:0}.xdhero .eyebrow{display:block}.xdhero h1{font:800 clamp(24px,6vw,34px) var(--x8-head);margin:2px 0 4px;text-wrap:balance}.xdhero p{margin:0;color:var(--x8-ink2)}
.xdhero.sm h1{font-size:clamp(20px,5vw,26px)}
.xdic{width:56px;height:56px;border-radius:18px;display:grid;place-items:center;background:var(--xd);color:#0A0F2B;flex:none}.xdic svg{width:30px;height:30px}
.xdring{flex:none;color:var(--x8-ink,#fff)}
.xdacts{display:flex;flex-wrap:wrap;gap:10px}.xdacts .x8p{flex:1 1 220px;margin:0}
.xdmods,.xdlist{display:flex;flex-direction:column;gap:8px}
.xdmod{display:flex;align-items:center;gap:12px;padding:12px 14px;border-radius:18px;border:1px solid var(--x8-line,rgba(255,255,255,.12));background:var(--x8-s1);color:inherit;text-align:left;cursor:pointer}
.xdmod.ok .xdn{background:#2DD4A0;color:#06281E}
.xdn{width:34px;height:34px;border-radius:12px;display:grid;place-items:center;background:var(--x8-s2,rgba(255,255,255,.08));font:800 15px var(--x8-head);flex:none}
.xdmt{flex:1;min-width:0;display:flex;flex-direction:column;gap:3px;position:relative;padding-bottom:7px}.xdmt b{font-size:15px;line-height:1.3}.xdmt span{font-size:13px;color:var(--x8-ink2)}
.xdmt i{position:absolute;left:0;bottom:0;height:3px;border-radius:3px;max-width:100%}
.xdgo{font-size:22px;color:var(--x8-ink2)}
.xdles p{line-height:1.6;max-width:68ch}.xdles ul{margin:8px 0;padding-left:20px;line-height:1.6}
.xdex{margin-top:10px;padding:12px 14px;border-radius:14px;background:var(--x8-s2,rgba(255,255,255,.06))}.xdex b{display:block;margin-bottom:4px}
.xdex pre,.xdmodel pre{white-space:pre-wrap;overflow-x:auto;font:13px/1.5 'JetBrains Mono',ui-monospace,monospace;margin:0}
.xdit{display:flex;align-items:center;gap:10px;padding:10px 12px;border-radius:14px;border:1px solid var(--x8-line,rgba(255,255,255,.12));background:transparent;color:inherit;text-align:left;cursor:pointer}
.xdit.ok{border-color:rgba(45,212,160,.5)}.xdit.bad{border-color:rgba(255,122,92,.5)}
.xdq{flex:1;min-width:0;font-size:14px;line-height:1.4}.xdst{font-weight:800}.xdit.ok .xdst{color:#2DD4A0}.xdit.bad .xdst{color:#FF7A5C}
.xdtag{display:inline-block;font:700 11px var(--x8-head);letter-spacing:.04em;text-transform:uppercase;padding:4px 8px;border-radius:999px;background:var(--x8-s2,rgba(255,255,255,.08));color:var(--x8-ink2);flex:none}
.xdtag.ex{background:rgba(255,201,60,.18);color:#FFC93C}
.xdload{display:flex;align-items:center;gap:10px;justify-content:center;padding:60px 0;color:var(--x8-ink2)}
.xdspin{width:18px;height:18px;border-radius:50%;border:3px solid var(--x8-line,rgba(255,255,255,.2));border-top-color:var(--x8-lil,#9178E6);animation:xdsp 1s linear infinite}@keyframes xdsp{to{transform:rotate(360deg)}}
.xdtop{display:flex;align-items:center;gap:10px;padding:4px 0}
.xdbar{flex:1;display:flex;gap:4px}.xdbar i{flex:1;height:8px;border-radius:8px;background:var(--x8-s2,rgba(255,255,255,.1))}.xdbar i.ok{background:#2DD4A0}.xdbar i.bad{background:#FF7A5C}.xdbar i.cur{outline:2px solid var(--x8-ink,#fff);outline-offset:1px}
.xdbar.big i{height:12px}
.xdcnt{font:700 13px var(--x8-head);color:var(--x8-ink2)}
.xdcard{padding:18px;border-radius:22px;background:var(--x8-s1);border:1px solid var(--x8-line,rgba(255,255,255,.1));display:flex;flex-direction:column;gap:12px}
.xdmeta{display:flex;align-items:center;gap:8px;flex-wrap:wrap}.xdpg{font-size:12px;color:var(--x8-ink3,var(--x8-ink2))}
h2.xdq{font:700 clamp(17px,4.4vw,20px)/1.4 var(--x8-head);margin:0;text-wrap:pretty}
.xdexc{border-radius:14px;background:var(--x8-s2,rgba(255,255,255,.05));padding:10px 14px}.xdexc summary{cursor:pointer;font-weight:700}.xdexc div{margin-top:8px;line-height:1.65;max-height:42vh;overflow:auto;font-size:15px}
.xdopts{display:flex;flex-direction:column;gap:8px}.xdopts.vf{flex-direction:row}.xdopts.vf .xdopt{flex:1;justify-content:center}
.xdopt{display:flex;align-items:flex-start;gap:10px;text-align:left;padding:13px 14px;border-radius:16px;border:2px solid var(--x8-line,rgba(255,255,255,.14));background:transparent;color:inherit;font:600 15px/1.45 inherit;cursor:pointer}
.xdopt span{flex:none;width:24px;height:24px;border-radius:8px;display:grid;place-items:center;background:var(--x8-s2,rgba(255,255,255,.08));font-weight:800;font-size:13px}
.xdopt.ok{border-color:#2DD4A0;background:rgba(45,212,160,.12)}.xdopt.bad{border-color:#FF7A5C;background:rgba(255,122,92,.12)}.xdopt.pick{border-color:var(--x8-lil,#9178E6);background:rgba(145,120,230,.14)}
.xdopt.sm{padding:9px 12px;font-size:14px}
.xdta{width:100%;box-sizing:border-box;border-radius:16px;border:2px solid var(--x8-line,rgba(255,255,255,.14));background:var(--x8-bg,transparent);color:inherit;font:16px/1.55 inherit;padding:12px 14px;resize:vertical}
.xdhint{margin:0;font-size:13px;color:var(--x8-ink2)}
.xdopt.ok{animation:x8pop .5s cubic-bezier(.34,1.56,.64,1)}.xdopt.bad{animation:x8shake .42s cubic-bezier(.2,0,0,1)}.xdopt.bad~.xdopt.ok,.xdopts .xdopt.ok:not(:focus){animation-delay:.15s}
.xdfb{animation:slideUp .32s cubic-bezier(.2,0,0,1)}
body.x11rm .xdopt,body.x11rm .xdfb{animation:none!important}
@media (prefers-reduced-motion:reduce){.xdopt.ok,.xdopt.bad,.xdfb{animation:none}}
.xdrep{display:block;margin:10px 0 0;padding:6px 0;min-height:32px;border:0;background:none;color:var(--x8-ink2);font:600 12.5px inherit;text-decoration:underline;cursor:pointer}
.xdwc{display:inline-block;margin-left:6px;padding:2px 8px;border-radius:999px;background:var(--x8-s2,rgba(127,127,127,.14));font-weight:700;font-variant-numeric:tabular-nums}.xdwc.ok{background:rgba(0,195,134,.18);color:#00A372}
.xdcode{display:flex;flex-direction:column;gap:8px}
.xded textarea{width:100%;box-sizing:border-box;min-height:200px;border-radius:14px;border:2px solid var(--x8-line,rgba(255,255,255,.14));background:#0B1020;color:#E6EDF7;font:14px/1.55 'JetBrains Mono',ui-monospace,monospace;padding:12px;tab-size:4;white-space:pre;overflow:auto;resize:vertical}
.xdrun{display:flex;gap:8px}.xdrun .x8p{margin:0}
.xdout{margin:0;min-height:48px;max-height:30vh;overflow:auto;border-radius:12px;padding:10px 12px;background:#05080F;color:#B7F5D8;font:13px/1.5 'JetBrains Mono',ui-monospace,monospace;white-space:pre-wrap}
.xdnav{display:flex;flex-wrap:wrap;gap:10px}.xdnav .x8p{flex:1 1 200px;margin:0}
.xdfb{padding:14px 16px;border-radius:18px;border:2px solid;display:flex;flex-direction:column;gap:8px;line-height:1.5}
.xdfb.ok{border-color:#2DD4A0;background:rgba(45,212,160,.08)}.xdfb.bad{border-color:#FF7A5C;background:rgba(255,122,92,.08)}
.xdfb>b{font:800 17px var(--x8-head)}.xdfb p{margin:0}
.xdcr{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:4px}.xdcr li{color:var(--x8-ink2)}.xdcr li.ok{color:inherit}.xdcr small{display:block;opacity:.75;font-family:ui-monospace,monospace;white-space:pre-wrap}
.xdmodel{padding:10px 12px;border-radius:12px;background:var(--x8-s2,rgba(255,255,255,.06))}.xdmodel b{display:block;margin-bottom:4px}
.xdsteps{margin:0;padding-left:22px;line-height:1.6;display:flex;flex-direction:column;gap:4px}
.xdres{margin:0;line-height:1.5}
.xdstep{display:flex;flex-direction:column;gap:8px;padding:12px;border-radius:16px;background:var(--x8-s2,rgba(255,255,255,.05))}
.xdchk{display:flex;gap:10px;align-items:flex-start;line-height:1.45;cursor:pointer}.xdchk input{width:20px;height:20px;flex:none;margin-top:1px}
.xdvq p{margin:4px 0 6px;font-weight:600}.xdvq{display:flex;flex-direction:column;gap:6px}
.xdcanvas{display:flex;flex-direction:column;gap:6px}.xdcanvas canvas{position:static!important;inset:auto!important;display:block;width:100%!important;height:auto!important;max-width:100%;aspect-ratio:900/640;border-radius:12px;background:#fff;touch-action:none;border:1px solid var(--x8-line,rgba(255,255,255,.2))}
.xdtools{display:flex;flex-wrap:wrap;gap:6px}.xdtools button{border:1px solid var(--x8-line,rgba(255,255,255,.2));background:transparent;color:inherit;border-radius:999px;padding:6px 12px;font:600 13px inherit;cursor:pointer}
.xdup{align-self:flex-start;margin:0;cursor:pointer}
.xdimg{max-width:100%;border-radius:12px;border:1px solid var(--x8-line,rgba(255,255,255,.2))}
.xdsum{display:flex;flex-direction:column;gap:10px;align-items:stretch;text-align:center}.xdsum h1{font:800 30px var(--x8-head);margin:0}
.xdnota{font:800 22px var(--x8-head);margin:0;color:#FFC93C}
html.x13light .xded textarea{background:#0B1020}
.xdpre{margin:0;padding:10px 12px;border-radius:12px;background:#0B1020;color:#E6EDF7;font:13px/1.5 'JetBrains Mono',ui-monospace,monospace;white-space:pre;overflow-x:auto}
.xdsubq{margin:0;line-height:1.55}
.subj.xdsubj{background:linear-gradient(150deg,var(--xd),color-mix(in srgb,var(--xd) 55%,#0A0F2B))!important;color:#0A0F2B!important}
.subj.xdsubj .dim,.subj.xdsubj .meta span{color:rgba(10,15,43,.78)!important}
.subj.xdsubj .ic{background:#0A0F2B!important;color:var(--xd)!important}
html.x13light .xdtag.ex{color:#8A6100}
.xdquick{display:flex;gap:8px;flex-wrap:wrap}.xdquick button{flex:1 1 70px;display:flex;flex-direction:column;align-items:center;gap:2px;padding:10px 6px;border-radius:16px;border:1px solid var(--x8-line,rgba(255,255,255,.14));background:var(--x8-s1);color:inherit;cursor:pointer}
.xdquick b{font:800 18px var(--x8-head);display:flex;align-items:center;justify-content:center;min-height:22px}.xdquick span{font-size:12px;color:var(--x8-ink2)}
.xdtrail .node.s1 .hex,.xdtrail .node.s2 .hex,.xdtrail .node.s3 .hex{background:linear-gradient(160deg,var(--xd),color-mix(in srgb,var(--xd) 45%,#1a2a99))}
.xdtrail .node.s3 .hex{box-shadow:0 0 0 3px #FFC93C inset}
.xdtrail .node.prog .hex{background:var(--xd);color:#0A0F2B}.xdtrail .node.rec .ring2{background:var(--xd)}
.xdtrail .node.lock{opacity:.55}.xdtrail .node.lock .hex{background:var(--x8-s2,rgba(255,255,255,.08))}
.xdtrail .node.xdboss .hex{transform:scale(1.08)}
.xdchap button{border:0;background:none;color:var(--xd);font:700 .74rem var(--f-mono,ui-monospace);letter-spacing:.08em;text-transform:uppercase;cursor:pointer;white-space:normal;text-align:center;max-width:280px}
.xdteach{padding:22px 20px;border-radius:24px;background:linear-gradient(150deg,color-mix(in srgb,var(--xd) 26%,var(--x8-s1)),var(--x8-s1));border:1px solid color-mix(in srgb,var(--xd) 45%,transparent);min-height:38vh;display:flex;flex-direction:column;justify-content:center;gap:12px}
.xdteach p{font:600 clamp(18px,4.8vw,22px)/1.5 var(--x8-head);margin:0;text-wrap:pretty}.xdteach .eyebrow{color:var(--xd)}
.xdflash p.xdhint{font:400 15px/1.5 inherit}
.xdcombo{font:800 13px var(--x8-head);color:#FFC93C;white-space:nowrap}
.xdbar i.cd{background:color-mix(in srgb,var(--xd) 45%,transparent)}.xdbar i.cd.ok{background:var(--xd)}
.xdrq{margin:0;font:700 13px var(--x8-head);color:#FFC93C}
.xdhelp{padding:10px 12px;border-radius:12px;background:var(--x8-s2,rgba(255,255,255,.06));font-size:14px}.xdhelp ul{margin:6px 0 0;padding-left:18px;line-height:1.5}
.xdlink{align-self:flex-start;border:0;background:none;color:var(--xd);font:700 14px inherit;padding:0;cursor:pointer;text-decoration:underline}
.xdwhy{margin:0;font-size:15px}.xdwhy b{color:#FF7A5C}.xdwhy.ok b{color:#2DD4A0}
.xdpte{margin:4px 0 0;font:500 14px/1.45 inherit;color:inherit;font-family:inherit}.xderr .xdpte{padding:10px 12px;border-radius:12px;background:rgba(255,201,60,.1)}
.xdspk{align-self:flex-start;margin:0;display:inline-flex;align-items:center;gap:6px}
.xdstars{display:flex;justify-content:center;gap:8px;font-size:44px;line-height:1}.xdstars span{color:var(--x8-s2,rgba(255,255,255,.15))}.xdstars span.on{color:#FFC93C;text-shadow:0 0 18px rgba(255,201,60,.5)}
.xdsg{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}.xdsg div{padding:10px;border-radius:14px;background:var(--x8-s2,rgba(255,255,255,.06));display:flex;flex-direction:column}.xdsg b{font:800 22px var(--x8-head)}.xdsg span{font-size:12px;color:var(--x8-ink2)}
.xdtoday{display:flex;align-items:center;gap:12px;width:100%;margin:12px 0 0;padding:14px;border-radius:20px;border:1px solid rgba(255,201,60,.45);background:linear-gradient(140deg,rgba(255,201,60,.16),transparent);color:inherit;text-align:left;cursor:pointer}
.xdtoday span:nth-child(2){flex:1;display:flex;flex-direction:column;gap:2px}.xdtoday b{font:800 16px var(--x8-head)}.xdtoday small{color:var(--x8-ink2);font-size:13px}.xdtoday i{font-style:normal;font-size:22px;color:var(--x8-ink2)}
.xdti{width:40px;height:40px;border-radius:12px;display:grid;place-items:center;background:#FFC93C;color:#0A0F2B;flex:none}
html.x13light .xdcombo,html.x13light .xdrq{color:#8A6100}
.xdpeer{align-self:flex-start;margin:4px 0 0}
.xddp{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}.xddp button{padding:14px 10px;border-radius:16px;border:2px solid var(--xd);background:color-mix(in srgb,var(--xd) 14%,transparent);color:inherit;font:700 15px var(--x8-head);cursor:pointer}

.xdtl{border:0;background:var(--x8-s1);color:var(--x8-ink,#fff);width:38px;height:38px;border-radius:12px;display:grid;place-items:center;cursor:pointer;flex:0 0 auto}
.xdnexb{margin-top:10px;display:inline-flex;align-items:center;gap:6px}
.xdacts .x8p svg,.xdnav .x8p svg,.xdlink svg{vertical-align:-3px}
.xdnmsgs{display:flex;flex-direction:column;gap:8px;max-height:46vh;overflow-y:auto;padding:4px 0;margin:8px 0}
.xdnm{padding:10px 12px;border-radius:14px;line-height:1.5;font-size:15px;max-width:92%;overflow-wrap:anywhere}
.xdnm.u{align-self:flex-end;background:color-mix(in srgb,var(--x8-acc,#4F8CFF) 22%,transparent)}
.xdnm.a{align-self:flex-start;background:var(--x8-s1);white-space:pre-wrap}
.xdnchips{display:flex;flex-wrap:wrap;gap:6px;margin:6px 0}
.xdchip{border:1px solid var(--x8-line,rgba(255,255,255,.14));background:transparent;color:inherit;border-radius:999px;padding:7px 12px;font:600 13px var(--x8-body,inherit);cursor:pointer;text-align:left}
.xdchip:disabled{opacity:.5}
.xdnform{display:flex;gap:8px;margin-top:6px}.xdnform input{flex:1;min-width:0;padding:11px 12px;border-radius:12px;border:1px solid var(--x8-line,rgba(255,255,255,.14));background:var(--x8-s1);color:inherit;font-size:16px}
.xdsrch{width:100%;box-sizing:border-box;padding:12px 14px;border-radius:14px;border:1px solid var(--x8-line,rgba(255,255,255,.14));background:var(--x8-s1);color:inherit;font-size:16px;margin-bottom:6px}
.xdh3{font:800 14px var(--x8-head);text-transform:uppercase;letter-spacing:.06em;opacity:.75;margin:16px 0 6px}
.xdfi{border:1px solid var(--x8-line,rgba(255,255,255,.12));border-radius:14px;margin:6px 0;background:var(--x8-s1)}
.xdfi>summary{cursor:pointer;padding:12px 14px;display:flex;justify-content:space-between;gap:10px;align-items:baseline;list-style:none}
.xdfi>summary small{opacity:.6;white-space:nowrap}.xdfi>summary::-webkit-details-marker{display:none}
.xdfi[open]>summary{border-bottom:1px solid var(--x8-line,rgba(255,255,255,.12))}
.xdfi>p,.xdfi>.xdlink{margin:8px 14px}
.xdtbl{overflow-x:auto;padding:0 6px 6px}.xdtbl table{border-collapse:collapse;width:100%;font-size:14px}
.xdtbl th,.xdtbl td{text-align:left;vertical-align:top;padding:8px;border-bottom:1px solid var(--x8-line,rgba(255,255,255,.08))}
.xdtbl td:first-child{font-weight:700;min-width:110px}.xdtbl code{font:600 13px ui-monospace,Menlo,Consolas,monospace;white-space:pre-wrap}
@media (max-width:600px){.xdtbl table,.xdtbl tbody,.xdtbl tr,.xdtbl td{display:block;width:auto}.xdtbl thead{display:none}.xdtbl tr{padding:8px 4px;border-bottom:1px solid var(--x8-line,rgba(255,255,255,.08))}.xdtbl td{border:0;padding:2px 4px}.xdtbl td:first-child{min-width:0}}
.xdglo{margin:0}.xdglo dt{font-weight:800;margin-top:10px}.xdglo dt small{font-weight:500;opacity:.6}.xdglo dd{margin:2px 0 0;opacity:.88;line-height:1.45}
/* 1.24.1: contraste no tema claro, áreas de toque, prova sem correção visível */
html.x13light .xdchap button{color:color-mix(in srgb,var(--xd) 45%,#111)}
html.x13light .xdteach .eyebrow{color:color-mix(in srgb,var(--xd) 40%,#111)}
html.x13light .xdwhy b{color:#B42318}html.x13light .xdwhy.ok b{color:#067647}
html.x13light .xdpg{color:#4b5563}
html.x13light .xdhero .eyebrow{color:#374151}
.xdbar i.pick{background:var(--x8-ink2,#9aa3b2)}
.xdtools button,.xdchk,.xdlink,.xdchip,.xdback{min-height:40px}
.xdtools button[aria-pressed="true"]{outline:2px solid var(--xd);outline-offset:1px}
.xdit .xdq{display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
.xdrev{margin-top:12px;text-align:left}.xdrev summary{cursor:pointer;font-weight:800;padding:8px 0}
.xdrev ol{margin:0;padding-left:20px;display:flex;flex-direction:column;gap:10px}.xdrev li span,.xdrev li small{display:block;margin-top:3px}.xdrev li small{opacity:.75}
.xdrev li.ok b{color:#2DD4A0}.xdrev li.bad b{color:#FF7A5C}html.x13light .xdrev li.ok b{color:#067647}html.x13light .xdrev li.bad b{color:#B42318}
.xdfb:focus{outline:none}
/* 1.25: trilho por conceitos (como a Matemática) */
.xdyears{display:flex;gap:6px;flex-wrap:wrap;margin:14px 0 4px;padding-bottom:2px}
.xdyears button{flex:0 0 auto;border:1px solid var(--x8-line);background:var(--x8-s1);color:inherit;border-radius:999px;padding:9px 16px;font:700 14px var(--x8-body,inherit);min-height:40px;cursor:pointer}
.xdyears button.on{background:var(--xd,var(--x8-lil));color:#0B0D1A;border-color:transparent}
.xdnote{font-size:14px;opacity:.8;margin:8px 2px}
.xdchap{display:flex;flex-direction:column;align-items:center;gap:2px;text-align:center}
.xdchap>span{font:800 12px var(--f-mono,monospace);letter-spacing:.12em;text-transform:uppercase;color:var(--xd)}
.xdchap b{font:800 18px/1.25 var(--f-display);text-wrap:balance;max-width:30ch}.xdchap small{font-size:13px;opacity:.7}.xdchap small.xdtp{font:700 11px var(--f-mono,monospace);opacity:.55}
html.x13light .xdchap>span{color:color-mix(in srgb,var(--xd) 45%,#111)}
.xdcs .xdcsh{display:flex;gap:12px;align-items:center;margin-bottom:10px}
.xdcs .xdcsh .hex{width:56px;height:56px;display:grid;place-items:center;background:color-mix(in srgb,var(--xd) 22%,transparent);color:var(--xd);clip-path:polygon(25% 5%,75% 5%,100% 50%,75% 95%,25% 95%,0 50%)}
.xdcst{font-size:16px;line-height:1.55;margin:0 0 10px}
.xdcs .x8p.w{width:100%;margin-top:8px}
.xdstars span svg{width:44px;height:44px}.xdstars span{color:var(--x8-line);display:inline-flex}.xdstars span.on{color:#FFC043}
/* 1.25: cartão de disciplina neutro, com faixa da cor, «continuar» e anel */
.subjects .subj.xdsubj{background:var(--x8-s1)!important;color:inherit!important;border:1px solid var(--x8-line)!important;flex-direction:row!important;align-items:center;gap:14px!important;min-height:0!important;padding:16px 14px 16px 20px!important;grid-column:1/-1}
.subjects .subj.xdsubj::before{content:"";position:absolute;left:0;top:12px;bottom:12px;width:5px;border-radius:0 4px 4px 0;background:var(--xd)}
.subjects .subj.xdsubj .ic{background:color-mix(in srgb,var(--xd) 20%,transparent)!important;color:var(--xd)!important;flex:0 0 auto}
.subjects .subj.xdsubj .ic svg{color:var(--xd)!important}
.xdsb{display:flex;flex-direction:column;gap:3px;min-width:0;flex:1}
.xdsb b{font:800 17px var(--f-display)}.xdsl{font-size:14px;opacity:.82;line-height:1.35}.xdsl b{font:inherit;font-weight:700}
.xdsm{font:600 12px var(--f-mono,monospace);opacity:.6}
.xdsr{flex:0 0 auto}.xdsr .xdring{width:48px;height:48px}
html.x13light .subjects .subj.xdsubj .ic{color:color-mix(in srgb,var(--xd) 50%,#111)!important}html.x13light .subjects .subj.xdsubj .ic svg{color:color-mix(in srgb,var(--xd) 50%,#111)!important}
.subjects .subj.xdsubj{box-shadow:none!important;border-bottom-width:1px!important}
`;
  const stl = document.createElement('style'); stl.textContent = css; document.head.appendChild(stl);
})();

/* 1.26: «Reportar erro neste exercício» envia para as sugestões que o administrador lê */
document.addEventListener('click', e => {
  const b = e.target.closest && e.target.closest('[data-xdrep]'); if (!b) return; e.preventDefault();
  // 1.39: também com o email por confirmar (as regras passaram a aceitar); sem sessão, diz porquê.
  if (typeof FB === 'undefined' || !FB || !FB.Fs || typeof fbUser === 'undefined' || !fbUser) { if (typeof toast === 'function') toast('Sem ligação ao servidor. Verifica a internet e tenta outra vez.'); return; }
  if (typeof isAnon === 'function' && isAnon()) { if (typeof toast === 'function') toast('Para reportares precisas de uma conta. Cria-a em Perfil → Definições.'); return; }
  const id = b.dataset.xdrep, disc = (typeof XD !== 'undefined' && XD.cur && XD.cur()) || '';
  const M = [['certa', 'A resposta dada como certa está errada'], ['enunciado', 'O enunciado não se percebe'], ['correcao', 'A correção da minha resposta foi injusta'], ['outro', 'Outro erro']];
  const sh = X11.sheet('Reportar erro', '<p class="x8sub">O administrador vai rever este exercício.</p><div class="x25acts">' + M.map(([k, t]) => '<button type="button" class="x8p gh w" data-rm="' + k + '">' + t + '</button>').join('') + '</div>');
  sh.sh.querySelectorAll('[data-rm]').forEach(x => x.onclick = () => {
    const t = M.find(m => m[0] === x.dataset.rm)[1]; const ta = document.getElementById('xd-ta');
    const text = ('Exercício ' + (disc ? disc + ':' : '') + id + ' · ' + t + (ta && ta.value ? ' · resposta: ' + ta.value : '')).slice(0, 1000);
    sh.close(); addRitmo('sugestoes', { by: uid, text, tipo: 'erro', ver: typeof APP_VERSION !== 'undefined' ? APP_VERSION : '', ts: Date.now() }, 'ultimoPost')
      .then(() => { b.textContent = 'Erro reportado. Obrigado!'; b.disabled = true; toast('Obrigado! O administrador vai rever este exercício.'); }).catch((e) => toast(typeof explicarFalha === 'function' ? explicarFalha(e, 'Não foi possível enviar o reporte.') : 'Não foi possível enviar o reporte. Tenta outra vez.'));
  });
});
