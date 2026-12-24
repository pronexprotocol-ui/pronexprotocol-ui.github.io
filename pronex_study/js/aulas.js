/* Pronex_Study · aulas.js (7.0)
   O separador «Aprender»: a explicação de cada tópico que tem exercícios.
     índice   os temas da matéria em foco e, em cada um, os tópicos: por ler, lida ou praticada;
     aula     uma página por tópico: pergunta, definição, partes, exemplo por passos, erro comum e uma pergunta rápida;
     folha    o cartão de um tópico, com os três passos: Aprender, Praticar e Rever (abre-se ao tocar num cristal);
     parte    a parte da aula que explica um exercício (usada por js/ajuda.js e pelo Nex).
   Os textos vêm de disc/aulas_<matéria>.json, feitos a partir de _aulas/*.txt (ver _aulas/LEIA-ME.md).
   O que já foi lido fica em «x70-aulas»: { matéria: { tópico: data } }. Só se acrescenta; nunca se apaga. */
const AULAS = (() => {
  'use strict';
  const CHAVE = 'x70-aulas';
  const BD = {}, PED = {};                     // aulas já carregadas e pedidos a decorrer
  const INDICE = {};                           // último índice de cada matéria, para desenhar sem esperar
  const S = { d: null, aula: null, grupo: null, filtro: '', volta: '', ultima: null };
  const E = s => esc(s);
  const cor = d => FOCO.cor(d);

  /* ================= 1. Textos e registo de leitura ================= */
  function carregar(d) {
    if (BD[d]) return Promise.resolve(BD[d]);
    return PED[d] || (PED[d] = fetch('disc/aulas_' + d + '.json')
      .then(r => { if (!r.ok) throw new Error('http ' + r.status); return r.json(); })
      .then(j => (BD[d] = j.aulas))
      .catch(e => { delete PED[d]; throw e; }));
  }
  const de = (d, id) => (BD[d] || {})[id] || null;
  const registo = () => { try { return JSON.parse(localStorage.getItem(CHAVE)) || {}; } catch (e) { return {}; } };
  const lida = (d, id) => !!(registo()[d] || {})[id];
  function marcar(d, id) {
    const r = registo(), m = r[d] || (r[d] = {});
    if (m[id]) return false;
    m[id] = Date.now();
    try { localStorage.setItem(CHAVE, JSON.stringify(r)); } catch (e) { /* sem espaço: a leitura não fica marcada */ }
    return true;
  }

  /* ================= 2. O índice de uma matéria, na mesma forma para todas ================= */
  const idMat = t => 'm-' + TYPES[t].h;
  function indiceMat() {
    const ag = typeAgg(), temas = TEMAS.map(tm => ({ k: tm, t: tm, sub: '', nos: [] }));
    TYPES.forEach((ty, t) => {
      const tema = temas.find(x => x.k === ty.t); if (!tema || !HELP[ty.h]) return;
      const c = crownsOf(ag[t]); let no = tema.nos.find(x => x.id === idMat(t));
      if (!no) tema.nos.push(no = { id: idMat(t), lab: HELP[ty.h].n, ic: hexIcon(t), ficha: {}, formula: ty.h, n: 0, feito: true, coroas: 3, meio: false, apaga: false, dias: null, passos: [] });
      no.passos.push({ id: t, kind: 'c', nome: ty.n, n: CNT(t), min: Math.max(3, Math.round(CNT(t) * .9)), feito: c >= 1, coroas: c });
      no.n += CNT(t); no.coroas = Math.min(no.coroas, c); if (c < 1) no.feito = false; if (ag[t]) no.meio = true;
    });
    const rever = new Set(reviewDue().map(idMat)); temas.forEach(t => t.nos.forEach(n => { n.apaga = rever.has(n.id); }));
    return { id: 'mat', nome: 'Matemática', fonte: 'MACS e Matemática do ensino profissional', grupos: [{ k: 'm', n: '', nota: '', rotulo: 'Tema', temas: temas.filter(t => t.nos.length) }], atual: 'm' };
  }
  const indice = d => (d === 'mat' ? Promise.resolve(indiceMat()) : XD.indice(d)).then(I => (INDICE[d] = I));
  const todos = I => I.grupos.flatMap(g => g.temas.flatMap(t => t.nos.map(n => ({ g, t, n }))));
  // 7.0: a pesquisa da app procura em todas as matérias; a que está escolhida aparece primeiro
  const plano = t => String(t || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  let nomes = null;
  function procurar(texto) {
    const v = plano(texto).trim(); nomes = nomes || fetch('disc/aulas_indice.json').then(r => { if (!r.ok) throw new Error(r.status); return r.json(); }).catch(() => { nomes = null; return {}; });
    return nomes.then(N => {
      const L = [], pal = v.split(/\s+/), ve = (d, id, nome, q, chaves) => {
        const a = plano(nome), i = a.indexOf(v), tudo = a + ' ' + plano(q) + ' ' + (chaves || ''); if (!pal.every(w => tudo.includes(w))) return;
        L.push({ d, id, nome, q, p: (d === FOCO.id() ? 0 : 10) + (i === 0 ? 0 : i > 0 ? 1 : pal.every(w => a.includes(w)) ? 2 : 3) });
      };
      Object.entries(N).forEach(([d, T]) => T.forEach(t => ve(d, ...t))); indiceMat().grupos[0].temas.forEach(t => t.nos.forEach(n => ve('mat', n.id, n.lab, n.passos.map(p => p.nome).join(' '))));
      return L.sort((a, b) => a.p - b.p);
    });
  }
  const topico = (I, id) => todos(I).find(x => x.n.id === id) || null;
  const minutos = (d, id) => (de(d, id) || {}).min || 3;
  // o tópico seguinte pela ordem da matéria: o primeiro que não está lido nem praticado
  const aSeguir = (I, g) => { const L = todos({ grupos: [g] }); return L.find(x => !x.n.feito && !lida(I.id, x.n.id)) || L.find(x => !x.n.feito) || null; };
  // no fim da prática volta-se ao ecrã de onde se veio (startSess e XD.praticar guardam-no)
  const praticar = (d, passo) => { if (d === 'mat') startSess('tipo', passo.id); else XD.praticar(d, passo.id); };
  const passoCerto = n => n.passos.find(p => !p.feito) || n.passos[0];

  /* ================= 3. Dos textos para o ecrã ================= */
  const linha = s => E(s).replace(/`([^`]+)`/g, '<code>$1</code>');
  const tabela = L => '<div class="tbl" tabindex="0" role="region" aria-label="Tabela"><table><thead><tr>' + L[0].map(c => '<th scope="col">' + linha(c) + '</th>').join('') + '</tr></thead><tbody>'
    + L.slice(1).map(l => '<tr>' + l.map((c, i) => i ? '<td>' + linha(c) + '</td>' : '<th scope="row">' + linha(c) + '</th>').join('') + '</tr>').join('') + '</tbody></table></div>';
  function conteudo(c, aberto) {
    const [t, v] = c;
    if (t === 'p') return '<p>' + linha(v) + '</p>';
    if (t === 'cod') return '<pre class="au-cod"><code>' + E(v) + '</code></pre>';
    if (t === 'tab') return tabela(v);
    if (t === 'lista') return '<ul>' + v.map(x => '<li>' + linha(x) + '</li>').join('') + '</ul>';
    if (t !== 'passos') return '';
    const parte = v.length > 2 && !aberto;      // passo a passo: aparece um de cada vez
    return '<ol class="au-passos">' + v.map((x, i) => '<li' + (parte && i ? ' hidden' : '') + '><span>' + linha(x) + '</span></li>').join('') + '</ol>'
      + (parte ? '<div class="au-mais1"><button type="button" class="btn" data-passo>Ver o passo seguinte</button><button type="button" class="au-liga" data-passos>Ver todos</button></div>' : '');
  }
  const bloco = (b, i, aberto) => '<section class="au-b' + (b.x ? ' ex' : '') + '" data-b="' + i + '"' + (b.h ? ' id="au-b' + i + '"' : '') + '>'
    + (b.x ? '<header>' + pxPeca('degraus', 44) + '<div><small>Exemplo resolvido</small><h2>' + linha(b.h) + '</h2></div></header>' : b.h ? '<h2>' + linha(b.h) + '</h2>' : '')
    + b.c.map(c => conteudo(c, aberto)).join('') + '</section>';
  const aviso = (peca, titulo, texto, classe) => '<section class="au-av ' + classe + '">' + pxPeca(peca, 56) + '<div><h2>' + titulo + '</h2>' + texto + '</div></section>';
  const definicao = (d, n) => n.formula ? '<div class="au-form">' + helpCard(n.formula) + '</div>'
    : n.ficha && n.ficha.texto ? '<section class="au-def" data-b="-1"><h2>Em poucas palavras</h2><p>' + E(n.ficha.texto) + '</p>' + (n.ficha.exemplo ? '<div class="au-ex1"><b>Exemplo</b>' + (d === 'python' ? '<pre class="au-cod"><code>' + E(n.ficha.exemplo) + '</code></pre>' : '<p>' + E(n.ficha.exemplo) + '</p>') + '</div>' : '') + '</section>' : '';
  // o corpo da aula é igual na página e na folha que se abre a meio de um exercício
  const corpo = (d, n, a, aberto) => definicao(d, n) + (a.s ? aviso('ideia', 'Imagina assim', '<p>' + linha(a.s) + '</p>', 'luz') : '')
    + a.b.map((b, i) => bloco(b, i, aberto)).join('') + aviso('cuidado', 'O erro mais comum', a.e.map(x => '<p>' + linha(x) + '</p>').join(''), 'mal')
    + ((n.ficha || {}).mais || []).map(x => '<details class="au-ap"><summary>' + E(x.t) + '</summary><p>' + E(x.p) + '</p></details>').join('')
    + (((n.ficha || {}).refs || []).length ? '<details class="au-ap"><summary>Referências</summary><ul>' + n.ficha.refs.map(r => '<li>' + E(r) + '</li>').join('') + '</ul></details>' : '');
  function ligarPassos(el) {
    el.querySelectorAll('[data-passo],[data-passos]').forEach(b => b.onclick = () => {
      const c = b.parentNode, L = [...c.previousElementSibling.children], esc1 = L.filter(x => x.hidden);
      (b.hasAttribute('data-passos') ? esc1 : esc1.slice(0, 1)).forEach(x => { x.hidden = false; x.classList.add('novo'); }); pxSom('toque');
      if (!L.some(x => x.hidden)) c.remove();
    });
  }

  /* ================= 4. Perguntas rápidas (não contam para o XP nem para o progresso) ================= */
  const simples = it => (it.tipo === 'mc' || it.tipo === 'vf') && !it._excerto && it.enunciado && String(it.enunciado).length < 420;
  function perguntas(d, n) {
    if (d === 'mat') { const t = n.passos[0].id, x = exV(t, 777, 0); return Promise.resolve([{ html: true, ctx: x.c, q: x.q, o: x.o, a: x.a, ex: x.s.map(s => '<li>' + s + '</li>').join('') }]); }
    return XD.itensDe(d, n.id).then(L => L.filter(simples).sort((a, b) => (a.nivel || 1) - (b.nivel || 1)).slice(0, 2).map(it => it.tipo === 'vf'
      ? { q: it.enunciado, o: ['Verdadeiro', 'Falso'], a: it.certa ? 0 : 1, ex: it.explicacao || '' }
      : { q: it.enunciado, o: it.opcoes, a: it.certa, pq: it.porque, ex: it.explicacao || '' }));
  }
  function perguntaHTML(p, k) {
    const t = x => p.html ? x : E(x), corte = String(p.q).indexOf('\n');
    return '<div class="au-pg" data-p="' + k + '">' + (p.ctx ? '<div class="ctx">' + p.ctx + '</div>' : '') + '<p class="q">' + (corte > 0 && !p.html ? E(p.q.slice(0, corte)) + '</p><pre class="au-cod"><code>' + E(p.q.slice(corte + 1)) + '</code></pre>' : t(p.q) + '</p>')
      + '<div class="au-op">' + p.o.map((o, i) => '<button type="button" data-o="' + i + '">' + t(o) + '</button>').join('') + '</div><div class="au-re" role="status"></div></div>';
  }
  function ligarPerguntas(el, P) {
    el.querySelectorAll('.au-pg').forEach(c => c.querySelectorAll('[data-o]').forEach(b => b.onclick = () => {
      const p = P[+c.dataset.p], i = +b.dataset.o, ok = i === p.a, L = [...c.querySelectorAll('[data-o]')], limpa = s => E(String(s).replace(/^(Certo|Errado):\s*/i, ''));
      L.forEach((x, k) => { x.disabled = true; if (k === p.a) x.classList.add('ok'); else if (k === i) x.classList.add('mal'); });
      c.querySelector('.au-re').innerHTML = '<b>' + (ok ? 'Certo.' : 'Ainda não.') + '</b> ' + (p.html ? '<ol>' + p.ex + '</ol>' : (!ok && p.pq && p.pq[i] ? limpa(p.pq[i]) + ' ' : '') + limpa(p.ex || (p.pq || [])[p.a] || ''));
      pxSom(ok ? 'certo' : 'errado'); if (ok) pxEstilhacosDe(b, 14, ['#38E4B2', '#FFFFFF', '#7FDDFF']);
    }));
  }

  /* ================= 5. A parte da aula que explica um exercício ================= */
  const VAZIAS = new Set('para como mais entre sobre quando porque qual quais este esta isto esse essa pelo pela pelos pelas numa pode deve cada outro outra seus suas muito menos todos todas sempre nunca apenas ainda assim onde quem the and that with from which what your have this they'.split(' '));
  const palavras = t => [...new Set(String(t || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').match(/[a-z0-9]{4,}/g) || [])].filter(w => !VAZIAS.has(w)).map(w => w.slice(0, 7));
  const textoDe = b => b.h + ' ' + b.c.map(c => Array.isArray(c[1]) ? c[1].flat().join(' ') : c[1]).join(' ');
  function parte(a, texto) {                    // devolve o número do bloco mais próximo do texto, ou -1 (a definição)
    const q = palavras(texto), B = a.b.map(b => new Set(palavras(textoDe(b)))); let m = -1, mv = 0;
    const peso = w => { const n = B.filter(s => s.has(w)).length; return n ? 1 / n : 0; };
    B.forEach((s, i) => { const v = q.reduce((x, w) => x + (s.has(w) ? peso(w) : 0), 0); if (v > mv + .01) { mv = v; m = i; } });
    return mv >= .9 ? m : -1;
  }

  /* ================= 6. Ouvir a aula, com a voz do aparelho ================= */
  let aLer = false;
  const calar = () => { aLer = false; try { speechSynthesis.cancel(); } catch (e) { /* sem voz */ } document.querySelectorAll('.au .lendo').forEach(x => x.classList.remove('lendo')); };
  const falado = (el, o) => { const c = el.cloneNode(true); c.querySelectorAll('pre,button,.au-re,small,table').forEach(x => x.remove()); c.querySelectorAll('li,p,h2').forEach(x => x.append('. ')); return c.textContent.replace(/\s+/g, ' ').replace(/([.!?:])\s*\./g, '$1').trim(); };
  function ouvir(bt, el) {
    if (aLer) { calar(); bt.querySelector('span').textContent = 'Ouvir'; return; }
    const V = speechSynthesis.getVoices(), voz = V.find(v => /^pt[-_]PT/i.test(v.lang)) || V.find(v => /^pt/i.test(v.lang)), P = [...el.querySelectorAll('.au-q,.au-def,.au-b,.au-av')]; let i = 0;
    aLer = true; bt.querySelector('span').textContent = 'Parar';
    const proximo = () => {
      document.querySelectorAll('.au .lendo').forEach(x => x.classList.remove('lendo'));
      if (!aLer || i >= P.length) { aLer = false; if (bt.isConnected) bt.querySelector('span').textContent = 'Ouvir'; return; }
      const p = P[i++], u = new SpeechSynthesisUtterance(falado(p)); u.lang = 'pt-PT'; u.rate = .97; if (voz) u.voice = voz;
      p.classList.add('lendo'); if (!pxCalmo()) p.scrollIntoView({ block: 'center', behavior: 'smooth' }); u.onend = proximo; u.onerror = () => { if (aLer) { calar(); toast('Este dispositivo não consegue ler em voz alta.'); } }; speechSynthesis.speak(u);
    };
    proximo();
  }

  /* ================= 7. Palavras da aula que estão no glossário ================= */
  function termos(d, n, a) {
    if (d === 'mat') return Promise.resolve([]);
    return XD.ferr(d).then(F => {
      const plano = t => ' ' + String(t).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, ' ').trim() + ' ';
      const T = plano(a.b.map(textoDe).join(' ') + ' ' + a.e.join(' ') + ' ' + ((n.ficha || {}).texto || '')), eu = plano(n.lab);
      return (F.glossario || []).filter(g => { const k = plano(String(g.termo).split(/[/(;,]/)[0]); return k.trim().length >= 5 && k !== eu && T.includes(k); }).slice(0, 8);
    }).catch(() => []);
  }

  /* ================= 8. A página de uma aula ================= */
  function pagina(el, d, I, X, a) {
    const n = X.n; S.ultima = { d, id: n.id, nome: n.lab }; const L = todos({ grupos: [X.g] }), i = L.findIndex(x => x.n.id === n.id), seg = L[i + 1], ant = L[i - 1], p = passoCerto(n);
    const estado = [['aula', 'Aprender', lida(d, n.id) || n.feito, true], ['alvo', 'Praticar', n.feito, false], ['ampulheta', 'Rever', n.feito && !n.apaga, false]];
    el.innerHTML = '<article class="au" style="--xd:' + cor(d) + '"><div class="au-barra" aria-hidden="true"><i></i></div>'
      + '<header class="au-topo"><div class="au-nav"><button type="button" class="fc-vidro" id="au-volta">' + pxIco('voltar', 16) + ({ home: 'Hoje', disc: 'Trilho', module: 'Trilho', nex: 'Nex' }[S.volta] || 'Aulas') + '</button>' + ('speechSynthesis' in window && d !== 'ingles' ? '<button type="button" class="fc-vidro" id="au-ouvir">' + pxIco('som', 16) + '<span>Ouvir</span></button>' : '') + '</div>'
      + '<div class="au-tit"><div><p>' + E(X.t.t) + '</p><h1>' + E(n.lab) + '</h1><p class="au-min">' + a.min + ' min de leitura · ' + pl(n.n, 'exercício', 'exercícios') + '</p></div>' + pxPeca((PXD[d] || ['estudar'])[0], 124) + '</div>'
      + '<ol class="au-tres">' + estado.map(x => '<li class="' + (x[2] ? 'ja' : '') + (x[3] ? ' aqui' : '') + '">' + (x[2] ? pxIco('certo', 15) : '') + x[1] + '</li>').join('') + '</ol></header>'
      + '<div class="au-col"><div class="au-txt">'
      + '<div id="au-video"></div><section class="au-q">' + pxPeca('pergunta', 72) + '<div><h2>' + E(a.q) + '</h2><p>Pensa numa resposta antes de continuares.</p></div></section>'
      + corpo(d, n, a, false) + '<div id="au-termos"></div><div id="au-pergs"></div><div class="au-fim" aria-hidden="true"></div>'
      + '<section class="au-seg"><div class="au-fez">' + pxPeca('marcador', 64) + '<div><h2>Agora põe à prova</h2><p>' + (n.feito ? 'Já praticaste este tópico. Podes repetir com outra ordem.' : 'Quem pratica logo a seguir lembra-se mais tempo.') + '</p></div></div>'
      + n.passos.map((x, k) => '<button type="button" class="btn ' + (x === p ? 'pri' : '') + '" data-pr="' + k + '">' + (x.kind === 'p' ? 'Fazer o projeto' : n.passos.length > 1 && x.nome ? E(x.nome) : 'Praticar este tópico') + ' · ' + (x.kind === 'p' ? pl(x.n, 'tarefa', 'tarefas') : pl(x.n, 'exercício', 'exercícios')) + '</button>').join('')
      + '<button type="button" class="btn" id="au-nex">' + pxNex('cara', 30) + 'Tenho uma dúvida</button></section>'
      + (seg || ant ? '<nav class="au-vz" aria-label="Outras aulas">' + (ant ? '<button type="button" data-topico="' + E(ant.n.id) + '"><small>Antes desta</small><b>' + E(ant.n.lab) + '</b></button>' : '<span></span>') + (seg ? '<button type="button" class="d" data-topico="' + E(seg.n.id) + '"><small>A seguir</small><b>' + E(seg.n.lab) + '</b></button>' : '') + '</nav>' : '')
      + '<p class="au-font">Baseado em: ' + E(n.ficha && n.ficha.pag ? I.fonte + ', pág. ' + n.ficha.pag : I.fonte) + '. Encontraste um erro? <button type="button" class="au-liga" data-xdrep="aula ' + E(n.id) + '" data-disc-rep="' + d + '">Avisa-nos</button></p></div>'
      + '<aside class="au-lado"><nav aria-label="Partes desta aula"><b>Nesta aula</b>' + a.b.filter(b => b.h).map(b => '<button type="button" data-p="' + a.b.indexOf(b) + '">' + linha(b.h) + '</button>').join('') + '</nav></aside></div></article>';
    const q = s => el.querySelector(s), art = q('.au');
    q('#au-volta').onclick = voltar; const ov = q('#au-ouvir'); if (ov) ov.onclick = () => ouvir(ov, art);
    ligarPassos(art);
    el.querySelectorAll('[data-pr]').forEach(b => b.onclick = () => { marcar(d, n.id); calar(); pxEstilhacosDe(b, 16); praticar(d, n.passos[+b.dataset.pr]); });
    el.querySelectorAll('[data-topico]').forEach(b => b.onclick = () => abrir(d, b.dataset.topico));
    el.querySelectorAll('.au-lado [data-p]').forEach(b => b.onclick = () => { const s = q('#au-b' + b.dataset.p); if (s) s.scrollIntoView({ block: 'start', behavior: pxCalmo() ? 'auto' : 'smooth' }); });
    q('#au-nex').onclick = () => perguntarAoNex(d, n);
    
    termos(d, n, a).then(T => { const c = q('#au-termos'); if (!c || !T.length) return; c.innerHTML = '<section class="au-gl"><h2>Palavras desta aula</h2>' + T.map(g => '<details><summary>' + E(g.termo) + '</summary><p>' + E(g.def) + '</p></details>').join('') + '</section>'; });
    perguntas(d, n).then(P => { const c = q('#au-pergs'); if (!c || !P.length) return; c.innerHTML = '<section class="au-ps"><h2>Confirma se percebeste</h2>' + P.map(perguntaHTML).join('') + '</section>'; ligarPerguntas(c, P); }).catch(() => { });
    video(d, n.id).then(v => { const c = q('#au-video'); if (c && v) mostrarVideo(c, v, n.lab); });
    seguirLeitura(art, () => { if (marcar(d, n.id)) { const li = q('.au-tres li'); if (li) { li.classList.add('ja'); li.innerHTML = pxIco('certo', 15) + 'Aprender'; } } });
  }
  /* A aula gravada. _aulas/videos.json diz que tópicos têm vídeo: { "matéria": { "tópico": { fonte: "youtube" | "ficheiro", id | src, capa, min, partes: [[segundos, nome]] } } }.
     Do YouTube só se carrega alguma coisa depois de se tocar no botão (youtube-nocookie.com). */
  let VID = null; const video = (d, id) => (VID = VID || fetch('_aulas/videos.json').then(r => r.ok ? r.json() : {}).catch(() => { VID = null; return {}; })).then(V => (V[d] || {})[id] || null);
  function mostrarVideo(c, v, nome) {
    const tempo = s => Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
    c.innerHTML = '<section class="vaula"><div class="vaula-q"><button type="button" aria-label="Ver a aula em vídeo: ' + E(nome) + '">' + (v.capa ? '<img src="' + E(v.capa) + '" alt="">' : '') + '<i>' + pxIco('tocar', 28, true) + '</i></button></div>' + (v.partes ? '<div class="vaula-c">' + v.partes.map(p => '<button type="button" data-s="' + (+p[0]) + '"><span>' + tempo(+p[0]) + '</span><span>' + E(p[1]) + '</span></button>').join('') + '</div>' : '') + '</section>';
    const q = c.querySelector('.vaula-q'); const tocar = s => {
      if (v.fonte === 'youtube') { if (!/^[\w-]{6,20}$/.test(v.id)) return; q.innerHTML = '<iframe title="' + E(nome) + '" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen referrerpolicy="strict-origin-when-cross-origin" src="https://www.youtube-nocookie.com/embed/' + v.id + '?autoplay=1&rel=0&cc_lang_pref=pt&start=' + (s | 0) + '"></iframe>'; }
      else { let e = q.querySelector('video'); if (!e) { q.innerHTML = '<video controls playsinline preload="metadata"' + (v.capa ? ' poster="' + E(v.capa) + '"' : '') + ' src="' + E(v.src) + '">' + (v.legendas ? '<track kind="captions" srclang="pt" label="Português" default src="' + E(v.legendas) + '">' : '') + '</video>'; e = q.querySelector('video'); } e.currentTime = s | 0; e.play().catch(() => { }); }
    };
    c.querySelector('.vaula-q>button').onclick = () => tocar(0); c.querySelectorAll('[data-s]').forEach(b => b.onclick = () => { tocar(+b.dataset.s); q.scrollIntoView({ block: 'nearest' }); });
  }
  // a barra de leitura no topo e o momento em que se chega ao fim
  let fimLeitura = null;
  function seguirLeitura(art, noFim) {
    if (fimLeitura) fimLeitura(); const b = art.querySelector('.au-barra i'), fim = art.querySelector('.au-fim'); let q = 0;
    const ver = () => { q = 0; if (!art.isConnected) { fimLeitura(); return; } const r = fim.getBoundingClientRect().top + scrollY - art.offsetTop, k = Math.max(0, Math.min(1, scrollY / Math.max(1, r - innerHeight * .8))); b.style.transform = 'scaleX(' + k.toFixed(4) + ')'; };
    const rola = () => { if (!q) q = requestAnimationFrame(ver); }; addEventListener('scroll', rola, { passive: true });
    const io = new IntersectionObserver(es => { if (es.some(x => x.isIntersecting)) { io.disconnect(); noFim(); } }); setTimeout(() => { if (fim.isConnected) io.observe(fim); }, 2500);
    fimLeitura = () => { removeEventListener('scroll', rola); io.disconnect(); fimLeitura = null; };
  }
  function perguntarAoNex(d, n) {
    if (d === 'mat') { go('nex'); askTutor('Explica ' + n.lab); return; }
    XD.load(d).then(j => { const it = j.byId[itensDoTopico(j, n.id)[0]] || null; XD.nexOpen({ key: 'c:' + d + ':' + n.id, D: XD.DISC.find(x => x.id === d), m: it ? j.mods.find(m => m.id === it._m) : null, conceito: { id: n.id, nome: n.lab, ficha: n.ficha } }); });
  }
  const itensDoTopico = (j, cid) => { const t = [].concat(...(j.mapa.anos || []).map(a => a.temas), (j.mapa.extra || {}).temas || [], [{ conceitos: j.mapa.exames || [] }]); for (const x of t) { const c = (x.conceitos || []).find(y => y.id === cid); if (c) return c.itens || []; } return []; };

  /* ================= 9. O índice ================= */
  // um tema que se abre e fecha; é o mesmo no índice das aulas e no trilho de cada matéria
  const tema = (o, dentro) => '<details class="tm" data-tm="' + E(o.k) + '"' + (o.aberto ? ' open' : '') + '><summary><span class="tm-n">' + o.n + '</span><span><b>' + E(o.t) + '</b>' + (o.sub ? '<small>' + E(o.sub) + '</small>' : '') + '</span><em class="' + (o.feitos === o.total ? 'ja' : '') + '">' + o.feitos + ' de ' + o.total + '</em></summary>' + dentro + '</details>';
  // o convite para ler as aulas, no topo do trilho de cada matéria
  const convite = d => '<button type="button" class="fc-guard" data-aulas="' + d + '">' + pxPeca('aula', 52) + '<span><b>Ler as aulas</b><small>A explicação de cada tópico, com exemplos</small></span>' + pxIco('seguinte', 18) + '</button>';
  document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-aulas]'); if (b) abrirIndice(b.dataset.aulas); });
  const cristal = (d, n) => { const m = n.feito ? 'done' : lida(d, n.id) || n.meio ? 'prog' : document.documentElement.classList.contains('x13light') ? 'claro' : 'new'; return '<i class="apr-c' + (m === 'done' || m === 'prog' ? ' on' : '') + (n.apaga ? ' apaga' : '') + '" style="--g:' + (window.CR ? CR.hexFacets(n.id, cor(d), m).replace(/"/g, "'") : cor(d)) + '" aria-hidden="true">' + n.ic + '</i>'; };
  const estadoTxt = (d, n) => n.apaga ? 'Está na altura de rever' : n.feito ? 'Praticado · ' + n.coroas + ' de 3 coroas' : lida(d, n.id) ? 'Lida · falta praticar' : n.meio ? 'Prática a meio' : minutos(d, n.id) + ' min · ' + pl(n.n, 'exercício', 'exercícios');
  const linhaTopico = (d, x) => '<li data-busca="' + E((x.n.lab + ' ' + x.t.t + ' ' + ((de(d, x.n.id) || {}).q || '')).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '')) + '"><button type="button" data-topico="' + E(x.n.id) + '">' + cristal(d, x.n) + '<span><b>' + E(x.n.lab) + '</b><small>' + estadoTxt(d, x.n) + '</small></span>' + pxIco('seguinte', 18) + '</button></li>';
  function paginaIndice(el, d, I) {
    const g = I.grupos.find(x => x.k === (S.grupo || I.atual)) || I.grupos[0], L = todos({ grupos: [g] }), feitas = L.filter(x => lida(d, x.n.id) || x.n.feito).length, seg = aSeguir(I, g), aberto = seg ? seg.t.k : g.temas[0] && g.temas[0].k;
    el.innerHTML = '<div class="apr" style="--xd:' + cor(d) + '"><div class="pagehead"><h1>Aprender ' + E(FOCO.curto(d)) + '</h1><p class="muted">Primeiro percebes a matéria, depois praticas. Cada tópico tem a sua explicação.</p></div>'
      + (seg ? '<button type="button" class="apr-seg" data-topico="' + E(seg.n.id) + '">' + pxPeca('aula', 116) + '<span><small>' + (feitas ? 'A seguir' : 'Começa aqui') + ' · ' + minutos(d, seg.n.id) + ' min</small><b>' + E(seg.n.lab) + '</b><em>' + E((de(d, seg.n.id) || {}).q || seg.t.t) + '</em><span class="apr-go">Ler a aula ' + pxIco('seta', 18) + '</span></span></button>'
        : '<div class="apr-seg feito">' + pxPeca('marcador', 116) + '<span><b>Já leste ou praticaste tudo aqui</b><em>Volta aos tópicos que estão na altura de rever, ou escolhe outra matéria.</em></span></div>')
      + '<div class="apr-bar"><label class="apr-pq">' + pxIco('procurar', 18) + '<input type="search" id="apr-q" placeholder="Procurar um tópico" aria-label="Procurar um tópico" value="' + E(S.filtro) + '"></label><button type="button" class="btn" id="apr-mud" aria-label="Mudar matéria">' + pxIco('baixo', 16) + 'Mudar</button></div>'
      + (I.grupos.length > 1 ? '<div class="xdyears" role="tablist" aria-label="Ano">' + I.grupos.map(x => '<button type="button" role="tab" aria-selected="' + (x === g) + '" class="' + (x === g ? 'on' : '') + '" data-g="' + x.k + '">' + E(x.n) + '</button>').join('') + '</div>' : '')
      + (g.nota ? '<p class="xdnote">' + E(g.nota) + '</p>' : '')
      + '<p class="apr-prog"><span role="img" aria-label="' + feitas + ' de ' + L.length + ' aulas"><i style="--p:' + (L.length ? feitas / L.length : 0).toFixed(3) + '"></i></span>' + feitas + ' de ' + L.length + ' aulas</p>'
      + '<div class="apr-temas">' + g.temas.map((t, i) => { const f = t.nos.filter(n => lida(d, n.id) || n.feito).length; return tema({ n: i + 1, t: t.t, sub: t.sub, feitos: f, total: t.nos.length, aberto: t.k === aberto, k: t.k }, '<ul>' + t.nos.map(n => linhaTopico(d, { t, n })).join('') + '</ul>'); }).join('') + '</div>'
      + '<div class="apr-con"><h2>Para consultar</h2><div class="fp-t">' + (d === 'mat' ? [['form', 'matematica', 'Fórmulas'], ['calc', 'calculadora', 'Calculadora']] : [['tools', 'texto', 'Fichas e glossário']]).concat([['nex', 'lupa', 'Pergunta ao Nex']]).map(x => '<button type="button" data-con="' + x[0] + '">' + pxPeca(x[1], 44) + '<span>' + x[2] + '</span></button>').join('') + '</div></div>'
      + '<p class="apr-nada" hidden>Nenhum tópico com esse nome neste ano. Experimenta outra palavra ou pergunta ao Nex.</p></div>';
    const q = s => el.querySelector(s);
    el.querySelectorAll('[data-topico]').forEach(b => b.onclick = () => { pxSom('abrir'); abrir(d, b.dataset.topico); });
    el.querySelectorAll('[data-g]').forEach(b => b.onclick = () => { S.grupo = b.dataset.g; desenhar(); });
    el.querySelectorAll('[data-con]').forEach(b => b.onclick = () => { const k = b.dataset.con; if (k === 'nex') pxMenu.abrir('nex'); else if (k === 'form') { modTab = 'form'; go('module'); } else if (k === 'calc') X11.tool('calc'); else XD.fazer(d, 'tools'); });
    q('#apr-mud').onclick = () => FOCO.escolher({ fica: 'aprender' });
    const filtra = () => { const v = q('#apr-q').value.trim().toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, ''); S.filtro = q('#apr-q').value; let ha = 0; el.querySelectorAll('.apr-temas details').forEach(t => { let k = 0; t.querySelectorAll('li').forEach(l => { const on = !v || l.dataset.busca.includes(v); l.hidden = !on; if (on) k++; }); t.hidden = !k; if (v) t.open = k > 0; ha += k; }); q('.apr-nada').hidden = ha > 0; };
    q('#apr-q').oninput = filtra; if (S.filtro) filtra();
  }

  /* ================= 10. Navegação ================= */
  const espera = (el, d, t) => { el.innerHTML = '<div class="pagehead"><h1>' + E(t) + '</h1><p class="muted" role="status">A abrir…</p></div>'; };
  const semRede = el => { el.innerHTML = '<div class="card"><h2>Não foi possível abrir a aula</h2><p class="muted">Liga-te à internet uma vez. Depois as aulas ficam guardadas neste aparelho.</p><button type="button" class="btn pri" id="au-rep">Tentar outra vez</button></div>'; el.querySelector('#au-rep').onclick = desenhar; };
  let vez = 0;
  function desenhar() {
    const el = document.getElementById('v-aprender'); if (!el) return; const eu = ++vez, A = S.aula, d = A ? A.d : S.d || (S.d = FOCO.id()); calar(); if (fimLeitura) fimLeitura();
    if (A && !BD[d]) espera(el, d, 'Aula'); else if (!A && !INDICE[d]) espera(el, d, 'Aprender ' + FOCO.curto(d));
    Promise.all([indice(d), carregar(d)]).then(([I]) => {
      if (eu !== vez || view !== 'aprender') return;
      if (!A) { paginaIndice(el, d, I); return; }
      const X = topico(I, A.id), a = de(d, A.id); if (!X || !a) { S.aula = null; desenhar(); return; } pagina(el, d, I, X, a);
    }).catch(() => { if (eu === vez) semRede(el); });
  }
  function abrir(d, id, volta) { S.d = d; S.aula = { d, id }; if (volta != null) S.volta = volta; else if (view !== 'aprender') S.volta = ''; if (view === 'aprender') { refresh(); scrollTo(0, 0); } else go('aprender'); }
  function abrirIndice(d) { S.d = d || FOCO.id(); S.aula = null; S.grupo = null; S.filtro = ''; S.volta = ''; go('aprender'); }
  // devolve verdadeiro se havia uma aula aberta (usado pelo botão «voltar» do telemóvel)
  function voltar() { if (!S.aula) return false; const v = S.volta; S.aula = null; S.volta = ''; if (v && v !== 'aprender') go(v); else { refresh(); scrollTo(0, 0); } return true; }
  // o endereço do que está aberto; quem o escreve é renderChrome (js/04)
  const morada = () => S.aula ? '#aula/' + S.aula.d + '/' + S.aula.id : '#aprender';
  // vir do menu mostra sempre o índice da matéria em foco
  const doMenu = () => { S.aula = null; S.d = FOCO.id(); S.volta = ''; };

  /* ================= 11. O cartão de um tópico: Aprender, Praticar, Rever ================= */
  function folha(d, id, passoId) {
    return Promise.all([indice(d), carregar(d).catch(() => null)]).then(([I]) => {
      const X = topico(I, String(id).replace(/~p$/, '')); if (!X) return; const n = X.n, a = de(d, n.id), jaLeu = lida(d, n.id), passo = n.passos.find(p => p.id === (passoId == null ? id : passoId)) || passoCerto(n), rec = n.apaga ? 2 : !jaLeu && !n.feito && !n.meio && a ? 0 : 1;
      const linhaP = (k, peca, tit, txt, attr, off) => '<li class="' + (k === rec ? 'rec' : '') + '"><button type="button" ' + attr + (off ? ' disabled' : '') + '>' + pxPeca(peca, 52) + '<span><b>' + tit + '</b><small>' + txt + '</small></span>' + (off ? '' : pxIco(k === rec ? 'seta' : 'seguinte', 18)) + '</button></li>';
      const s = X11.sheet(n.lab, '<div class="at" style="--xd:' + cor(d) + '"><p class="at-t">' + E(X.t.t) + (n.feito ? crownRow(n.coroas) : '') + '</p>' + (n.ficha.texto ? '<p class="at-d">' + E(n.ficha.texto) + '</p>' : a ? '<p class="at-d">' + E(a.q) + '</p>' : '')
        + '<ol class="at-p">' + (a ? linhaP(0, 'aula', 'Aprender', (jaLeu ? 'Já leste. ' : '') + 'Explicação com exemplo, ' + a.min + ' min', 'id="at-ler"') : '')
        + linhaP(1, passo.kind === 'p' ? 'desenho' : 'alvo', n.feito ? 'Praticar outra vez' : 'Praticar', (passo.nome && n.passos.length > 1 ? E(passo.nome) + ', ' : '') + (passo.kind === 'p' ? pl(passo.n, 'tarefa', 'tarefas') : pl(passo.n, 'exercício', 'exercícios')) + ', ' + passo.min + ' min', 'id="xd-cgo"')
        + linhaP(2, 'ampulheta', 'Rever', n.apaga ? 'Está a desvanecer: é hoje' : n.feito ? (n.dias ? 'Volta daqui a ' + pl(n.dias, 'dia', 'dias') + ' para não esqueceres' : 'Ainda está fresco') : 'Abre depois de praticares', 'id="at-rev"', !n.apaga) + '</ol>'
        + (n.passos.length > 1 ? '<div class="at-o">' + n.passos.map((p, k) => '<button type="button" class="btn" data-pp="' + k + '">' + (p.kind === 'p' ? 'Projeto · ' + pl(p.n, 'tarefa', 'tarefas') : p.nome ? E(p.nome) : 'Exercícios · ' + p.n) + (p.feito ? ' ' + pxIco('certo', 14) : '') + '</button>').join('') + '</div>' : '')
        + '<button type="button" class="au-liga" id="at-nex">Pergunta ao Nex sobre isto</button></div>');
      const q = x => s.sh.querySelector(x), vai = p => { s.close(); praticar(d, p); };
      if (q('#at-ler')) q('#at-ler').onclick = () => { s.close(); abrir(d, n.id, view === 'home' ? 'home' : view === 'disc' || view === 'module' ? view : null); };
      q('#xd-cgo').onclick = () => vai(passo); q('#at-rev').onclick = () => vai(passo); s.sh.querySelectorAll('[data-pp]').forEach(b => b.onclick = () => vai(n.passos[+b.dataset.pp])); q('#at-nex').onclick = () => { s.close(); perguntarAoNex(d, n); };
    }).catch(() => toast(navigator.onLine === false ? 'Sem ligação: esta matéria ainda não foi descarregada neste aparelho.' : 'Não foi possível abrir. Tenta outra vez.'));
  }

  return { carregar, de, lida, indice, procurar, topico, todos, parte, textoDe, corpo, ligarPassos, desenhar, abrir, abrirIndice, voltar, morada, doMenu, folha, minutos, linha, conteudo, tema, convite, idMat, perguntarAoNex, aberta: () => S.aula, ultima: () => S.ultima };
})();
