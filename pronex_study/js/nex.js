/* Pronex_Study · nex.js (1.33)
   O Nex: o tutor da app.

   Como responde
   1. Lê a matéria que já está na app (conceitos, lições, fichas, glossário, fórmulas de Matemática e
      exercícios com explicação) e monta um índice de pesquisa no próprio aparelho.
   2. Percebe o que foi pedido (definição, diferença, exemplo, resumo, exercício, conta, explicação de um
      exercício) e responde com o texto da matéria. Funciona em qualquer aparelho e sem internet.
   3. Se o modelo opcional estiver instalado (WebLLM, ver IA8 em js/06), usa-o só como reforço: para
      reescrever por outras palavras ou tentar o que não está na matéria, sempre com a matéria encontrada
      como contexto. Se o modelo falhar, fica a resposta da matéria.

   Usado por: ecrã do Nex (tutorHTML / askTutor), folha «Pergunta ao Nex» dos exercícios (js/disciplinas.js),
   explicação e análise de Matemática (js/04-ecras.js). */
(() => {
  'use strict';
  const TNEX = window.TNEX = {};   // «NEX» já é o desenho do mascote (js/05); o tutor fica em TNEX

  /* ================= 1. Texto ================= */
  const B0 = '\u0002', B1 = '\u0003';                       // marcas de negrito dentro do texto das respostas
  const b = s => B0 + s + B1;
  const E = s => (typeof esc === 'function' ? esc(s) : String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])));
  const semAc = s => String(s == null ? '' : s).normalize('NFD').replace(/[̀-ͯ]/g, '');
  const nrm = s => semAc(s).toLowerCase();
  const STOP = new Set(('a o as os um uma uns umas de do da dos das em no na nos nas por para com sem sob sobre entre e ou mas que se como quando onde qual quais quem porque pois ja nao sim me te lhe vos lhes eu tu ele ela eles elas isto isso aquilo este esta estes estas esse essa esses essas aquele aquela ao aos pelo pela pelos pelas num numa meu minha teu tua seu sua ser estar ter haver sao foi era ha tem sou estao muito mais menos tambem so ate cada ' +
    'the of and to in is are an what how do does you it for on with this that be was were').split(' '));
  // palavras do pedido (não da matéria): saem da pesquisa
  const PERG = new Set(('explica explicar explicas explique explicame diz dizer diga dizme quero queria saber sabes podes pode poderias favor sff pf significa significado define definir definicao exemplo exemplos diferenca diferencas distinguir distingue distinguem resume resumo resumir resumidamente fala falar ajuda ajudar ajudame preciso duvida perceber percebo percebi entender entendo funciona funcionam serve servem usa usar uso usam utiliza utilizar calculo calcular calcula calculam faz fazer faco identifico identificar identifica devo tenho posso existe existem tipo tipos coisa nex ola obrigado obrigada licao licoes materia tema capitulo unidade modulo aula manual pagina disciplina ' +
    'escreveu autor autora saber traduzir mostra mostrar mostrame resolvido resolvidos melhor nada tudo percebo percebi percebes entendo entendi compreendo consigo consegui sei ajuda ajudas ajudame ajudar gosto gostava coisa coisas assunto tema materia tivesse fosse anos sinto ' +
    'what how when why mean means explain difference between example use').split(' ').flatMap(w => [w, rad(w)]));   // 7.0: também na forma curta, que é a que se compara
  function rad(w) {                                          // radical leve: plural e género
    if (w.length < 4 || /^\d/.test(w)) return w;
    let x = w;
    if (/(oes|aes)$/.test(x)) x = x.slice(0, -3) + 'ao';
    else if (x.length > 4 && /[aeo]is$/.test(x)) x = x.slice(0, -2) + 'l';
    else if (/ns$/.test(x)) x = x.slice(0, -2) + 'm';
    else if (/[^s]s$/.test(x)) x = x.slice(0, -1);
    if (x.length > 6 && /acao$/.test(x)) return x.slice(0, -3);                    // 9.6: citação e citar, iluminação e iluminar: a mesma palavra
    if (x.length > 4 && /[^aeiou]ar$/.test(x)) return x.slice(0, -1);
    if (x.length > 6 && /idade$/.test(x)) x = x.slice(0, -3);                       // validade → valid (como válido)
    else if (x.length > 4 && /[rz]e$/.test(x)) x = x.slice(0, -1);
    else if (x.length > 4 && /[^aeiou][ao]$/.test(x)) x = x.slice(0, -1);          // género: válido/válida, direto/direta
    return x;
  }
  const pal = s => nrm(s).match(/[a-z0-9]+/g) || [];
  const toks = s => pal(s).filter(w => w.length > 1 && !STOP.has(w)).map(rad);
  const curto = (s, n) => { s = String(s || '').replace(/\s+/g, ' ').trim(); return s.length > n ? s.slice(0, n - 1).replace(/[\s,;:]+\S*$/, '') + '…' : s; };
  const frase1 = s => { s = String(s || '').trim(); const m = /^(.{25,}?[.!?])(\s|$)/.exec(s); return m ? m[1] : s; };
  const titMod = t => String(t || '').replace(/^(Unidade|Módulo|Modulo|Unit|Tema|Capítulo)\s+[\dIVX.]+\s*[—–:-]\s*/i, '');
  const semTags = h => { const d = document.createElement('div'); d.innerHTML = String(h == null ? '' : h); return d.textContent.replace(/\s+/g, ' ').trim(); };
  function formTxt(html) {                                   // cartão de fórmula (HTML) → texto de uma linha por passo
    const d = document.createElement('div'); d.innerHTML = html;
    d.querySelectorAll('.fr').forEach(f => { const p = [...f.children].map(c => c.textContent.trim()), par = x => /[\s+−-]/.test(x) ? '(' + x + ')' : x; f.textContent = par(p[0] || '') + ' ÷ ' + par(p[1] || ''); });
    d.querySelectorAll('sup').forEach(e => { e.textContent = '^' + e.textContent; });
    d.querySelectorAll('td,th').forEach(e => e.appendChild(document.createTextNode(' | ')));
    d.querySelectorAll('.ln,.lbl,.branch>div,li,p,tr').forEach(e => e.appendChild(document.createTextNode('\n')));
    return d.textContent.replace(/[ \t]+/g, ' ').replace(/ \| (?=\n|$)/g, '').replace(/\s*\n\s*/g, '\n').trim();
  }
  // texto da resposta → HTML seguro (negrito, listas com «• » e passos «1. »)
  TNEX.fmt = t => {
    let h = '', lst = null; const fech = () => { if (lst) { h += '</' + lst + '>'; lst = null; } };
    String(t == null ? '' : t).split('\n').forEach(ln => {
      const e = E(ln).replace(/\u0002([^\u0003]*)\u0003/g, '<b>$1</b>').replace(/[\u0002\u0003]/g, ''); let m;
      if (ln[0] === '\u0004') { if (lst !== 'pre') { fech(); h += '<pre class="nxc">'; lst = 'pre'; } h += e.slice(1) + '\n'; }   // uma linha de código
      else if ((m = /^• (.*)$/.exec(e))) { if (lst !== 'ul') { fech(); h += '<ul>'; lst = 'ul'; } h += '<li>' + m[1] + '</li>'; }
      else if ((m = /^\d+\. (.*)$/.exec(e))) { if (lst !== 'ol') { fech(); h += '<ol>'; lst = 'ol'; } h += '<li>' + m[1] + '</li>'; }
      else { fech(); if (e.trim()) h += '<p>' + e + '</p>'; }
    });
    fech(); return h;
  };
  const simples = t => String(t == null ? '' : t).replace(/[\u0002\u0003]/g, '');

  /* ================= 2. Índice da matéria ================= */
  const KB = { docs: [], inv: new Map(), tot: 0, feito: {}, j: {}, p: {} };
  const PESO = { conceito: 1.3, parte: 1.02, formula: 1.3, termo: 1.2, linha: 1.1, ficha: 1, licao: 1, ex: .7 };
  function junta(d, corpo, semTit) {
    const tt = semTit ? [] : toks(d.titulo), bt = toks(corpo || ''), tf = new Map();
    for (const w of bt) tf.set(w, (tf.get(w) || 0) + 1);
    for (const w of tt) tf.set(w, (tf.get(w) || 0) + 2.5);
    d.len = (bt.length + tt.length * 2.5) || 1; d.tt = new Set(tt); d.tn = ' ' + tt.join(' ') + ' ';
    const i = KB.docs.push(d) - 1; KB.tot += d.len;
    tf.forEach((f, w) => { let a = KB.inv.get(w); if (!a) KB.inv.set(w, a = []); a.push(i, f); });
    return d;
  }
  // 7.0: a aula de um tópico (js/aulas.js) fica ligada ao conceito, e cada parte da aula também se encontra na pesquisa
  const txtBloco = b0 => b0.c.map(([t, v]) => t === 'passos' ? v.map((x, i) => (i + 1) + '. ' + x).join('\n') : t === 'lista' ? v.map(x => '• ' + x).join('\n') : t === 'tab' ? v.slice(1).map(l => '• ' + l[0] + ': ' + l.slice(1).join('; ')).join('\n') : v).join('\n').replace(/`/g, '');
  function ligaAula(d, a) { if (!a) return d; d.simples = a.s.replace(/`/g, ''); d.erro = a.e.map(x => x.replace(/`/g, '')); d.resolvido = a.b.filter(x => x.x); d.min = a.min; return d; }
  const partesDaAula = (a, base, nome) => { for (const x of a.b) if (!x.x && x.h) junta(Object.assign({ tipo: 'parte', titulo: x.h.replace(/`/g, ''), texto: txtBloco(x), onde: nome }, base), nome + ' ' + txtBloco(x)); };
  const exemploDe = d => d.resolvido && d.resolvido.length ? b('Exemplo resolvido · ' + d.resolvido[0].h.replace(/`/g, '')) + '\n' + txtBloco(d.resolvido[0]) : d.exemplo ? b('Exemplo de ' + d.titulo) + '\n' + d.exemplo : '';
  function kbMat() {
    if (KB.feito.mat || typeof HELP === 'undefined') return; KB.feito.mat = 1;
    Object.keys(HELP).forEach(k => {
      const h = HELP[k]; if (!h || !h.n) return;
      const d = { tipo: 'formula', did: 'mat', disc: 'Matemática', titulo: h.n, onde: h.t || '', key: k, tt0: typeof TYPES !== 'undefined' ? TYPES.findIndex(x => x.h === k) : -1,
        form: formTxt(h.f || ''), vars: (h.vars || []).map(v => [semTags(v[0]), semTags(v[1])]), passos: (h.steps || []).map(semTags), trap: semTags(h.trap || ''), calc: h.calc || '' };
      d.texto = d.form.replace(/\n/g, ' ; ');
      const a = AULAS.de('mat', 'm-' + k); ligaAula(d, a);
      junta(d, [h.t, d.form, d.vars.map(v => v.join(' ')).join(' '), d.passos.join(' '), d.trap].join(' ')); if (a) partesDaAula(a, { did: 'mat', disc: 'Matemática', cid: 'm-' + k }, h.n);
    });
  }
  // fichas de comparação («Kant · Mill»): junta cada valor ao nome da sua coluna
  function colunas(cab, txt) { const c = cab && cab[1] ? String(cab[1]).split(' · ') : [], v = String(txt || '').split(' · '); return c.length > 1 && c.length === v.length ? c.map((n, i) => n + ': ' + v[i]).join('; ') : String(txt || ''); }
  const ehQuiz = it => !it._excerto && !FIG.tem(it) && it.enunciado && ((it.tipo === 'mc' && Array.isArray(it.opcoes) && typeof it.certa === 'number') || (it.tipo === 'vf' && typeof it.certa === 'boolean'));
  // 6.2: o índice faz-se aos bocadinhos (6 ms de cada vez), para o ecrã continuar a mexer-se enquanto as matérias são preparadas
  let ultFolga = 0; const folga = () => performance.now() - ultFolga < 6 ? null : new Promise(r => setTimeout(r, 0)).then(() => { ultFolga = performance.now(); });
  function kbDisc(D) {
    if (KB.feito[D.id]) return Promise.resolve();
    if (KB.p[D.id]) return KB.p[D.id];
    return (KB.p[D.id] = Promise.all([XD.load(D.id), XD.ferr(D.id).catch(() => null), AULAS.carregar(D.id).catch(() => ({}))]).then(async ([j, F, au]) => {
      if (KB.feito[D.id]) return; KB.j[D.id] = j; let e;
      const base = { did: D.id, disc: j.titulo_app || D.n }, cDe = {};
      const temas = [].concat(...((j.mapa && j.mapa.anos) || []).map(a => a.temas || []), ((j.mapa && j.mapa.extra) || {}).temas || []), vistos = new Set();
      for (const t of temas) for (const c of t.conceitos || []) {
        if (vistos.has(c.id)) continue; vistos.add(c.id);
        if ((e = folga())) await e; const f = c.ficha || {};
        const d = junta(Object.assign({ tipo: 'conceito', titulo: c.nome, texto: f.texto || '', exemplo: f.exemplo || '', pag: f.pag, onde: t.titulo, cid: c.id, itens: c.itens || [] }, base), [t.titulo, f.texto, f.exemplo].join(' ')); const a = au[c.id]; if (a) { ligaAula(d, a); partesDaAula(a, Object.assign({ cid: c.id }, base), c.nome); }
        (c.itens || []).forEach(id => { cDe[id] = d; });
      }
      for (const m of j.mods) {
        const l = m.licao; if (!l || !(l.resumo || (l.pontos || []).length)) continue; if ((e = folga())) await e;
        junta(Object.assign({ tipo: 'licao', titulo: titMod(m.titulo), texto: l.resumo || '', pontos: l.pontos || [], exemplo: typeof l.exemplo === 'string' ? l.exemplo : '', pag: m.pags && m.pags[0], mid: m.id }, base), [l.resumo, (l.pontos || []).join(' ')].join(' '));
      }
      if (F) {
        for (const f of F.fichas || []) {
          if ((e = folga())) await e;
          const ls = (f.linhas || []).filter(l => l.a && l.b).map(l => ({ a: l.a, b: colunas(f.cabecalho, l.b) }));
          junta(Object.assign({ tipo: 'ficha', titulo: f.titulo, texto: f.intro || '', linhas: ls, pag: f.pag, mid: f.mod }, base), [f.intro, ls.map(l => l.a + ' ' + l.b).join(' ')].join(' '));
          ls.forEach(l => { if (l.b.length >= 25) junta(Object.assign({ tipo: 'linha', titulo: l.a, texto: l.b, onde: 'ficha «' + f.titulo + '»', pag: f.pag, mid: f.mod }, base), l.b); });
        }
        for (const g of F.glossario || []) {
          if ((e = folga())) await e;
          const d = junta(Object.assign({ tipo: 'termo', titulo: g.termo, texto: g.def, onde: 'glossário', pag: g.pag, mid: g.mod }, base), g.def);
          d.ks = nrm(g.termo).split(/\s*(?:\/|;|\(|\)|,| ou )\s*/).map(x => x.replace(/[^a-z0-9 ]+/g, ' ').trim()).filter(x => x.length >= 4);
        }
      }
      for (const it of XD.itens(j)) {
        if (!['mc', 'vf', 'escrita'].includes(it.tipo) || !it.enunciado || !it.explicacao) continue; if ((e = folga())) await e;
        junta(Object.assign({ tipo: 'ex', titulo: curto(it.enunciado, 150), texto: it.explicacao, it, cd: cDe[it._pai || it.id] || null, mid: it._m, pag: it.pag }, base), [it.enunciado, it.explicacao, it.tipo === 'mc' ? (it.opcoes || [])[it.certa] : ''].join(' '), true);
      }
      KB.cDe = Object.assign(KB.cDe || {}, Object.fromEntries(Object.entries(cDe).map(([k, v]) => [D.id + ':' + k, v]))); KB.feito[D.id] = 1;
    }).catch(() => { delete KB.p[D.id]; }));
  }
  const pausa = ms => new Promise(r => setTimeout(r, ms || 0));
  // prepara o índice: primeiro a disciplina pedida; «tudo» espera pelas outras, senão ficam a carregar em fundo
  TNEX.preparar = async function (prio, tudo) {
    try { await AULAS.carregar('mat'); } catch (e) { /* sem rede: ficam as fórmulas */ } kbMat();
    const Ds = (window.XD && XD.DISC) || [], p = prio && Ds.find(d => d.id === prio);
    if (p) await kbDisc(p);
    const resto = (async () => { if (!tudo) await pausa(450); for (const D of Ds) { if (!KB.feito[D.id]) { await kbDisc(D); await pausa(); } } })();
    if (tudo || !p) await resto; else resto.catch(() => { });
  };
  /* 9.6: antes, abrir o Nex descarregava as dez matérias. Agora o índice das aulas (o da pesquisa) diz em quais delas a pergunta toca,
     e só essas se abrem, com a que a pessoa está a estudar. Se nada aparecer, abrem-se as outras e procura-se outra vez. */
  let IND = null; const indiceDe = () => IND || (IND = fetch('disc/aulas_indice.json').then(r => r.ok ? r.json() : null).then(j => { if (!j) { IND = null; return null; } const o = {}; for (const d in j) { const tit = new Set(), corpo = new Set(); for (const l of j[d]) { toks(l[1]).forEach(w => tit.add(w)); toks(l[3] || '').forEach(w => corpo.add(w)); } o[d] = { tit, corpo }; } return o; }).catch(() => { IND = null; return null; }));
  TNEX.materiasDe = async function (q, foco) {
    const I = await indiceDe(), T = [...new Set(toks(semDisc(nrm(q))).filter(w => !PERG.has(w)))], dito = discNoTexto(nrm(q)); if (!I) return null;
    const P = Object.keys(I).map(d => [d, T.reduce((n, w) => n + (I[d].tit.has(w) ? 3 : I[d].corpo.has(w) ? 1 : 0), 0)]).filter(x => x[1]).sort((a, b) => b[1] - a[1]), alto = P.length ? P[0][1] : 0;
    return [...new Set([dito, foco].concat(P.filter(x => x[1] >= Math.max(2, alto * .6)).slice(0, 3).map(x => x[0])).filter(Boolean))];
  };
  TNEX.carregar = async function (L) { const Ds = (window.XD && XD.DISC) || []; if (L.includes('mat')) { try { await AULAS.carregar('mat'); } catch (e) { /* sem rede: ficam as fórmulas */ } } kbMat(); await Promise.all(L.map(id => { const D = Ds.find(d => d.id === id); return D ? kbDisc(D) : null; })); };
  const ALIAS = [[/\bfiguras? de (estilo|linguagem|retorica)\b/, 'recursos expressivos'], [/\bif clauses?\b/, 'conditional'], [/\bverbos? modais\b/, 'modal verbs'], [/\bdiscurso indireto\b/, 'reported speech'], [/\breported speech\b/, 'reported speech reporting'],   // «speech» sozinho levava a «Connected speech»
    // 1.38: palavras curtas que se confundem (sem acentos, «há» e «à» ficam «ha» e «a» e perdiam-se na pesquisa)
    [/\b(ha ou a|a ou ha|ha e a|a e ha)\b/, 'palavras que se confundem ha'], [/\b(senao ou se nao|se nao ou senao)\b/, 'palavras que se confundem senao'], [/\b(acerca ou ha cerca|ha cerca ou acerca)\b/, 'palavras que se confundem acerca'],
    [/\b(uv maps?|mapas? uv|uv mapping)\b/, 'uv'],
    // 9.6: como as pessoas dizem e como a matéria diz
    [/\bneuroplasticidade\b/, 'plasticidade cerebral'], [/\b(list|dict) comprehensions?\b/, 'compreensoes'], [/\bretopologia\b/, 'topologia malha'], [/\bkeyframes?\b/, 'fotogramas chave'], [/\b(iluminar|ilumino)\b/, 'iluminacao'], [/\b(leio|lendo)\b/, 'ler'], [/\b(escrevo)\b/, 'escrever'], [/\b(trato|tratamento de)\b/, 'tratar'], [/\binstal\w* (um |o )?pacotes?\b/, 'pacotes ambientes virtuais'], [/\brig\b/, 'armadura'], [/\bsubdivision surface\b/, 'subdivisao'], [/\bvoz passiva\b/, 'passive'], [/\b(cabeca humana|uma cabeca)\b/, 'proporcoes da cabeca'], [/\bfalacias?\b/, 'falacias informais argumento']];
  // o vocabulário de Inglês está em inglês: a pergunta em português leva a palavra que lá está
  const VOC = [[/\bambiente\b/, 'environment'], [/\b(trabalho|empregos?|profissoes)\b/, 'work'], [/\btecnologia\b/, 'technology'], [/\b(meios de comunicacao|media|noticias)\b/, 'media'], [/\b(compras|consumo)\b/, 'shopping'], [/\b(direitos humanos)\b/, 'human rights'], [/\b(passatempos|tempos livres)\b/, 'hobbies'], [/\b(juventude|jovens)\b/, 'youth'], [/\b(palavras|vocabulario)\b/, 'vocabulary'], [/\bcultura\b/, 'culture'], [/\b(carta|email|e-mail|e mail) formal\b/, 'formal e-mail'], [/\b(texto|artigo) de opiniao\b/, 'opinion text'], [/\bcondicionais?\b/, 'conditional'], [/\bpassiva\b/, 'passive'], [/\bresumo\b/, 'summary'], [/\bconectores\b/, 'linkers']];
  function procurar(texto, op) {
    op = op || {}; texto = ALIAS.reduce((t, [re, por]) => t.replace(re, por), nrm(texto));
    const qt = [...new Set(toks(texto).filter(w => !PERG.has(w)))], N = KB.docs.length;
    if (!qt.length || !N) return { qt, r: [] };
    const avg = KB.tot / N, acc = new Map(); let idfTot = 0, desc = 0;
    for (const w of qt) {
      const a = KB.inv.get(w), df = a ? a.length / 2 : 0, idf = Math.log(1 + (N - df + .5) / (df + .5));
      idfTot += a ? idf : idf * .5; if (!a) { desc++; continue; }
      for (let k = 0; k < a.length; k += 2) {
        const d = KB.docs[a[k]], f = a[k + 1]; let o = acc.get(a[k]);
        if (!o) acc.set(a[k], o = { d, s: 0, i: 0, tc: 0 });
        o.s += idf * (f * 2.4) / (f + 1.4 * (.4 + .6 * d.len / avg)); o.i += idf; if (d.tt.has(w)) o.tc++;
      }
    }
    const frase = ' ' + qt.join(' ') + ' ', out = [];
    acc.forEach(o => {
      const d = o.d; if ((op.fora && op.fora(d)) || (op.tipos && !op.tipos.includes(d.tipo))) return;
      o.cob = o.i / idfTot; o.tit = d.tt.size > 0 && o.tc === d.tt.size;      // o título inteiro está na pergunta
      let s = o.s * Math.pow(o.cob, 1.4) * (PESO[d.tipo] || 1);
      if (o.tc === qt.length) { s *= 1.5; if (d.tt.size === o.tc) s *= 1.45; }
      else if (o.tc && o.tc === d.tt.size) s *= 1.25;
      if (o.tc) s *= (.85 + .3 * o.tc / Math.max(d.tt.size, o.tc)) * (1 + .2 * o.tc);
      if (qt.length > 1 && d.tn.includes(frase)) s *= 1.15;
      if (op.did && d.did === op.did) s *= op.forte ? 1.6 : 1.2;
      if (op.mid && d.mid === op.mid) s *= 1.15;
      if (op.pref && op.pref.includes(d.tipo)) s *= 1.3;
      o.s = s; out.push(o);
    });
    out.sort((x, y) => y.s - x.s);
    return { qt, desc, r: out.slice(0, op.n || 8) };
  }
  TNEX.procurar = procurar; TNEX.KB = KB;

  /* ================= 3. Montar respostas ================= */
  const onde = d => d.disc + (d.onde ? ' · ' + d.onde : '');
  function texDoc(d, cheio) {
    const L = [];
    if (d.tipo === 'conceito') { L.push(b(d.titulo) + ' · ' + onde(d)); if (d.texto) L.push(d.texto); if (d.exemplo) L.push(b('Exemplo') + ': ' + d.exemplo); if (cheio && d.simples) L.push(b('Imagina assim') + ': ' + d.simples); }
    else if (d.tipo === 'parte') { L.push(b(d.titulo) + ' · da aula «' + d.onde + '»'); L.push(d.texto); }
    else if (d.tipo === 'termo' || d.tipo === 'linha') { L.push(b(d.titulo) + ' · ' + onde(d)); L.push(d.texto); }
    else if (d.tipo === 'ficha') {
      L.push(b(d.titulo) + ' · ' + d.disc + ' · ficha de consulta'); if (d.texto) L.push(d.texto);
      const n = cheio ? 16 : 8; d.linhas.slice(0, n).forEach(l => L.push('• ' + l.a + ': ' + l.b));
      if (d.linhas.length > n) L.push('Há mais ' + (d.linhas.length - n) + ' linhas nesta ficha, em «Fichas e glossário».');
    }
    else if (d.tipo === 'licao') {
      L.push(b(d.titulo) + ' · ' + d.disc + ' · lição'); if (d.texto) L.push(cheio ? d.texto : curto(d.texto, 560));
      if (d.pontos.length) { L.push(b('Ideias-chave')); d.pontos.slice(0, cheio ? 8 : 4).forEach(p => L.push('• ' + p)); }
    }
    else if (d.tipo === 'formula') {
      L.push(b(d.titulo) + ' · Matemática' + (d.onde ? ' · ' + d.onde : ''));
      L.push(b('Fórmula') + ': ' + d.texto);
      if (d.vars.length) { L.push(b('Onde')); d.vars.forEach(v => L.push('• ' + v[0] + ': ' + v[1])); }
      if (d.passos.length) { L.push(b('Passos')); d.passos.forEach((p, i) => L.push((i + 1) + '. ' + p)); }
      if (d.calc) L.push(b('Na calculadora') + ': ' + d.calc);
      if (d.trap) L.push(b('Armadilha') + ': ' + d.trap);
    }
    else if (d.tipo === 'ex') {
      const it = d.it; L.push('Na matéria de ' + d.disc + ' há uma pergunta sobre isto:'); L.push('«' + curto(it.enunciado, 280) + '»');
      if (it.tipo !== 'escrita') L.push(b('Resposta') + ': ' + XD.certTxt(it));
      L.push(b('Explicação') + ': ' + it.explicacao);
      if (d.cd && d.cd.texto) L.push(b('A regra · ' + d.cd.titulo) + ': ' + d.cd.texto);
    }
    return L.join('\n');
  }
  const lerAula = d => d.simples || d.tipo === 'parte' ? [{ t: 'Ler a aula' + (d.min ? ' · ' + d.min + ' min' : ''), a: 'aula', did: d.did, cid: d.cid || 'm-' + d.key }] : [];
  const acoesDe = d => d.tipo === 'parte' ? lerAula(d) : d.tipo === 'conceito' ? lerAula(d).concat([{ t: 'Praticar este tópico', a: 'conc', did: d.did, cid: d.cid }])
    : d.tipo === 'formula' && d.tt0 >= 0 ? lerAula(d).concat([{ t: 'Treinar este tipo de exercício', a: 'mat', v: d.tt0 }])
      : d.tipo === 'ex' && d.cd ? [{ t: 'Treinar «' + curto(d.cd.titulo, 30) + '»', a: 'conc', did: d.did, cid: d.cd.cid }]
        : d.did !== 'mat' ? [{ t: 'Abrir fichas e glossário de ' + d.disc, a: 'ferr', did: d.did, mid: d.mid || null }] : [];
  const fonteDe = d => 'Da matéria da app: ' + d.disc + '.';
  function vizinhos(R, d0, n) { const v = [], vis = new Set([nrm(d0 ? d0.titulo : '')]); for (const o of R) { const k = nrm(o.d.titulo); if (o.d.tipo === 'ex' || o.d.tipo === 'parte' || vis.has(k) || o.d.titulo.length > 60 || /[\n=\[\]{}<>]|^[^A-Za-zÀ-ÿ0-9]|\(.*\(/.test(o.d.titulo) || (d0 && (o.d.did !== d0.did || o.cob < .5))) continue; vis.add(k); v.push(o.d.titulo); if (v.length >= (n || 4)) break; } return v; }
  // termos do glossário que aparecem num texto (para explicar as palavras difíceis)
  function termosEm(texto, did, fora) {
    const t = ' ' + nrm(texto).replace(/[^a-z0-9]+/g, ' ') + ' ', out = [];
    for (const d of KB.docs) { if (d.tipo !== 'termo' || d.did !== did || d === fora || !d.ks) continue; if (fora && nrm(d.titulo) === nrm(fora.titulo)) continue; if (d.ks.some(k => t.includes(' ' + k + ' '))) { out.push(d); if (out.length >= 3) break; } }
    return out;
  }
  function maisSimples(d) {
    const L = [b(d.titulo) + ', por outras palavras']; if (d.simples) L.push(d.simples);
    const base = d.tipo === 'ex' ? d.it.explicacao : d.texto;
    if (base) L.push(b('O essencial') + ': ' + frase1(base));
    if (d.tipo === 'formula') { L.push(b('Faz assim')); d.passos.forEach((p, i) => L.push((i + 1) + '. ' + p)); if (d.trap) L.push(b('Atenção') + ': ' + d.trap); }
    if (d.tipo === 'licao' && d.pontos.length) d.pontos.slice(0, 3).forEach(p => L.push('• ' + p));
    if (d.exemplo) L.push(b('Exemplo') + ': ' + d.exemplo); else if (d.tipo !== 'formula' && d.resolvido && d.resolvido.length) L.push(exemploDe(d));
    const ts = d.did === 'mat' ? [] : termosEm((base || '') + ' ' + (d.exemplo || ''), d.did, d);
    if (ts.length) { L.push(b('Palavras que aparecem aqui')); ts.forEach(x => L.push('• ' + x.titulo + ': ' + x.texto)); }
    L.push('Se alguma palavra continuar estranha, escreve só essa palavra.');
    return L.join('\n');
  }

  /* ---------- exercícios dentro da conversa ---------- */
  function poolDe(did, d, foraId) {
    const j = KB.j[did]; if (!j) return [];
    let P = XD.itens(j).filter(ehQuiz);
    if (d && d.tipo === 'conceito' && d.itens.length) { const S = new Set(d.itens), c = P.filter(it => S.has(it._pai || it.id)); if (c.length) P = c; }
    else if (d && d.mid) { const c = P.filter(it => it._m === d.mid); if (c.length) P = c; }
    return foraId ? P.filter(it => it.id !== foraId) : P;
  }
  function tira(P, est) { const vis = est.vistos || (est.vistos = []); let c = P.filter(it => !vis.includes(it.id)); if (!c.length) { vis.length = 0; c = P; } const it = c[Math.floor(Math.random() * c.length)]; vis.push(it.id); return it; }
  function fazQuiz(did, d, est, foraId) {
    const P = poolDe(did, d, foraId); if (!P.length) return null;
    const it = tira(P, est), cd = (KB.cDe || {})[did + ':' + (it._pai || it.id)] || (d && d.tipo === 'conceito' ? d : null), disc = (KB.docs.find(x => x.did === did) || {}).disc || did;
    est.pend = { it, did, cd }; est.pool = { did, d: d || null }; est.did = did;
    const L = [b(it.tipo === 'vf' ? 'Verdadeiro ou falso?' : 'Exercício') + ' · ' + disc + (cd ? ' · ' + cd.titulo : ''), it.enunciado];
    if (it.tipo === 'mc') { it.opcoes.forEach((o, k) => L.push('ABCD'[k] + ') ' + o)); L.push('Responde com a letra. Se não souberes, escreve «não sei».'); }
    else L.push('Responde «verdadeiro» ou «falso». Se não souberes, escreve «não sei».');
    return { text: L.join('\n'), sugestoes: it.tipo === 'mc' ? it.opcoes.map((_, k) => 'ABCD'[k]).concat(['Não sei']) : ['Verdadeiro', 'Falso', 'Não sei'], fonte: 'Exercício da matéria da app'+ '.', conf: 1 };
  }
  function corrige(n, est) {
    const { it, cd } = est.pend; let ans = null, desiste = /(nao sei|nao faco ideia|desisto|mostra|qual e a resposta|diz me a resposta|ver a resposta|a resposta)$/.test(n.replace(/-/g, ' '));
    if (!desiste) {
      if (it.tipo === 'mc') {
        const m = /^(?:e |a resposta e |acho que e |opcao |letra |alinea |a )*\(?([a-d])\)?[.)]?$/.exec(n);
        if (m) ans = 'abcd'.indexOf(m[1]);
        else { const k = it.opcoes.findIndex(o => { const x = nrm(o).replace(/[.!?]+$/, ''); return x.length >= 3 && (x === n || (n.length >= 6 && x.includes(n))); }); if (k >= 0) ans = k; }
        if (ans != null && ans >= it.opcoes.length) ans = null;
      } else {
        if (/^(v|verdadeir[oa]|verdade|true|sim|certo|e verdadeir[oa])$/.test(n)) ans = true; else if (/^(f|fals[oa]|false|nao|errado|e fals[oa])$/.test(n)) ans = false;
      }
      if (ans == null) return null;
    }
    est.pend = null;
    const ok = !desiste && ans === it.certa, L = [], cert = it.tipo === 'mc' ? 'ABCD'[it.certa] + ') ' + it.opcoes[it.certa] : (it.certa ? 'Verdadeiro' : 'Falso');
    if (desiste) L.push(b('A resposta certa') + ': ' + cert);
    else if (ok) L.push(b('Certo!') + ' ' + cert);
    else { L.push(b('Não é essa.') + ' A certa é ' + cert); if (it.tipo === 'mc' && Array.isArray(it.porque) && it.porque[ans]) L.push(b('Porque a tua opção falha') + ': ' + it.porque[ans]); }
    if (it.explicacao) L.push(b('Explicação') + ': ' + it.explicacao);
    if (cd && cd.texto && !ok) L.push(b('A regra · ' + cd.titulo) + ': ' + cd.texto);
    return { text: L.join('\n'), sugestoes: ['Outro exercício'].concat(cd ? [cd.titulo] : []), fonte: 'Da matéria da app'+ '.', conf: 1, acoes: cd ? [{ t: 'Praticar este tópico', a: 'conc', did: est.pool.did, cid: cd.cid }] : [] };
  }

  /* ---------- contas ---------- */
  // 9.6: média, soma e mediana de uma lista de números, com os passos
  function lista(n) {
    const m = /\b(media|soma|mediana)\b (?:aritmetica )?(?:de |dos numeros |destes numeros |dos valores |entre )+(.+)$/.exec(n); if (!m || !/\d/.test(m[2])) return null;
    const t0 = m[2].replace(/\be\b/g, ';').replace(/\bvalores\b/g, '').trim(); if (!/^[\d\s,.;-]+$/.test(t0)) return null;
    const N = t0.split(/;|,\s+|\s+/).map(x => x.replace(/,$/, '').trim()).filter(Boolean).map(x => +x.replace(',', '.')); if (N.length < 2 || N.some(x => !isFinite(x))) return null;
    const f = v => (Math.round(v * 1e4) / 1e4).toLocaleString('pt-PT', { maximumFractionDigits: 4 }), S = N.reduce((a, b0) => a + b0, 0), O = [...N].sort((a, b0) => a - b0), k = O.length >> 1;
    if (m[1] === 'soma') return { text: b('Soma') + ': ' + f(S) + '\n' + N.map(f).join(' + ') + ' = ' + f(S), conf: 1, fonte: 'Conta feita pelo Nex.' };
    if (m[1] === 'mediana') { const v = O.length % 2 ? O[k] : (O[k - 1] + O[k]) / 2; return { text: b('Mediana') + ': ' + f(v) + '\n1. Põe os números por ordem: ' + O.map(f).join('; ') + '.\n2. ' + (O.length % 2 ? 'O do meio é ' + f(v) + '.' : 'São ' + O.length + ' números: os do meio são ' + f(O[k - 1]) + ' e ' + f(O[k]) + '. A média deles é ' + f(v) + '.'), conf: 1, fonte: 'Conta feita pelo Nex.' }; }
    return { text: b('Média') + ': ' + f(S / N.length) + '\n1. Soma os números: ' + N.map(f).join(' + ') + ' = ' + f(S) + '.\n2. Divide por quantos são: ' + f(S) + ' ÷ ' + N.length + ' = ' + f(S / N.length) + '.', conf: 1, fonte: 'Conta feita pelo Nex.', sugestoes: ['O que é a mediana?'] };
  }
  function conta(n) {
    const l0 = lista(n); if (l0) return l0;
    let s = n.replace(/^(quanto (e|da|vale|sao|fica)|calcula|faz a conta|qual e o resultado de|resultado de|quanto e que da)\s*/, '').replace(/[=?]+\s*$/, '').trim();
    s = s.replace(/,/g, '.').replace(/(\d)\s*[x×]\s*(\d)/g, '$1*$2').replace(/[×]/g, '*').replace(/[÷:]/g, '/').replace(/[−–]/g, '-').replace(/\s+/g, ' ');
    s = s.replace(/(\d+(?:\.\d+)?)\s*%\s*de\s*(\d+(?:\.\d+)?)/g, '($1/100*$2)').replace(/raiz quadrada de\s*(\d+(?:\.\d+)?)/g, 'r($1)').replace(/(\d+(?:\.\d+)?)\s*ao quadrado/g, '($1^2)').replace(/(\d+(?:\.\d+)?)\s*ao cubo/g, '($1^3)');
    // 1.38: contas escritas por extenso («3 ao quadrado mais 4», «10 a dividir por 4»)
    s = s.replace(/\s+(elevado a|levantado a)\s+/g, ' ^ ').replace(/\s+(a dividir por|dividido por|sobre)\s+/g, ' / ').replace(/\s+(vezes|a multiplicar por|multiplicado por)\s+/g, ' * ').replace(/\s+mais\s+/g, ' + ').replace(/\s+menos\s+/g, ' - ');
    if (!/^[\d\s().+\-*/^%r]+$/.test(s) || !/\d/.test(s) || !/[+\-*/^%r]/.test(s.replace(/^-/, ''))) return null;
    let i = 0; const ws = () => { while (s[i] === ' ') i++; };
    const prim = () => { ws(); if (s[i] === '(') { i++; const v = expr(); ws(); if (s[i] !== ')') throw 0; i++; return v; } if (s[i] === 'r') { i++; const v = prim(); if (v < 0) throw 0; return Math.sqrt(v); } const m = /^\d+(?:\.\d+)?/.exec(s.slice(i)); if (!m) throw 0; i += m[0].length; let v = +m[0]; ws(); if (s[i] === '%') { i++; v /= 100; } return v; };
    const una = () => { ws(); if (s[i] === '-') { i++; return -una(); } if (s[i] === '+') { i++; return una(); } return prim(); };
    const pot = () => { const a = una(); ws(); if (s[i] === '^') { i++; return Math.pow(a, pot()); } return a; };
    const term = () => { let v = pot(); for (;;) { ws(); if (s[i] === '*') { i++; v *= pot(); } else if (s[i] === '/') { i++; const d = pot(); if (d === 0) throw 1; v /= d; } else return v; } };
    function expr() { let v = term(); for (;;) { ws(); if (s[i] === '+') { i++; v += term(); } else if (s[i] === '-') { i++; v -= term(); } else return v; } }
    try { const v = expr(); ws(); if (i < s.length || !isFinite(v)) return null; const r = Math.round(v * 1e6) / 1e6; return { text: b('Resultado') + ': ' + r.toLocaleString('pt-PT', { maximumFractionDigits: 6 }) + '\nConta feita: ' + s.replace(/\*/g, ' × ').replace(/\//g, ' ÷ ').replace(/r\(/g, '√(').replace(/\s+/g, ' ').trim(), conf: 1, fonte: 'Conta feita pelo Nex.' }; }
    catch (e) { return e === 1 ? { text: 'Não se pode dividir por zero.', conf: 1 } : null; }
  }

  /* ---------- o que foi pedido ---------- */
  const DNOME = [['mat', /\b(matematica|macs)\b/], ['filosofia', /\bfilosofia\b/], ['portugues', /\bportugues\b/], ['ingles', /\b(ingles|english)\b/], ['desenho', /\bdesenho( a)?\b/], ['teologia', /\b(teologia|emrc?|religiao)\b/], ['modelacao3d', /\b(modelacao( 3d)?|blender)\b/], ['python', /\bpython\b/], ['psicologia', /\bpsicologia\b/], ['hca', /\b(hca|historia (da cultura|e cultura) (e )?das artes|historia da arte)\b/]];
  const discNoTexto = n => { const x = DNOME.find(([, re]) => re.test(n)); return x ? x[0] : null; };
  const semDisc = n => DNOME.reduce((s, [, re]) => s.replace(re, ' '), n);
  const nomeDisc = did => did === 'mat' ? 'Matemática' : ((((window.XD && XD.DISC) || []).find(d => d.id === did) || {}).n || did);
  const RX = {
    ola: /^(ola|oi+|ei|hey|hello|hi|bom dia|boa tarde|boa noite|boas|tudo bem)\b/,
    obrig: /^(muito )?(obrigad[oa]|obg|valeu|thanks|thank you|fixe|top|perfeito|ok|okay|ja percebi|percebi|entendi|boa)\b/,
    // 1.38: com fronteira de palavra («quem escreveu» já não é «quem és»)
    sobre: /(\bquem es\b|\bo que es\b|\bcomo te chamas\b|\bes uma ia\b|\bes um robo\b|\bo que (e que )?(sabes|consegues|podes) fazer\b|\bpara que serves\b|\bcomo funcionas\b|\bem que (me )?podes ajudar\b|^ajuda$|^ajuda me$)/,
    quizN: /\b(exercicios?|perguntas?|questao|questoes|quiz|desafio|teste)\b/g,
    quiz: /\b(da|das|faz|faca|cria|quero|queria|manda|propoe|arranja|outro|outra|novo|nova|mais|tens)\b(?: me| nos)?(?: [a-z0-9]+){0,2} (exercicios?|perguntas?|questao|questoes|quiz|desafio|teste)\b|^(testa|pergunta|questiona) me\b|\b(quero|vamos|posso) (treinar|praticar)\b|^(exercicios?|quiz)\b/,
    outro: /^(outro|outra|outro exercicio|outra pergunta|mais um|mais uma|proximo|proxima|seguinte|continua|mais)$/,
    dif: /\b(diferenc\w*|distingu\w+|compar\w+)\b/, exemplo: /\b(exemplos?|exemplifica)\b/, resumo: /\b(resum\w*|sintese|sintetiza|pontos principais|ideias chave|o essencial)\b/,
    simples: /(como se (eu |tu )?(tivesse|fosse)\w*|para (uma )?crianca|para totos|que uma crianca (perceba|entenda)|(de |duma |de uma |numa )?(forma|maneira) (mais |muito |bem )?(simples|facil|clara|curta)|mais simples|mais facil|(de |por )?outra (forma|maneira)|(por )?outras palavras|nao percebi|nao entendi|nao compreendi|nao percebo|explica (me )?(isso |isto )?melhor|explica (me )?(isso|isto|outra vez|de novo)|simplifica|passo a passo|como assim)/,
    // 9.6: «tenho teste de Psicologia na quinta» pede um plano, e «estou nervoso com os exames» pede calma, não uma definição
    teste: /\b(tenho|vou ter|temos|ha|vem ai|e|o meu|a minha|preparar|preparar me|estudar para)\b(?: [a-z0-9]+){0,3} (mini ?testes?|testes?|exames?|provas?|frequencia|oral)\b/, estudar: /\b(estud\w*|prepar\w*|rev(er|ejo)|plano|ajuda\w*|que faco|como faco|hoje|amanha|segunda|terca|quarta|quinta|sexta|sabado|domingo|semanas?|dias?|janeiro|fevereiro|marco|abril|maio|junho|julho|setembro|outubro|novembro|dezembro)\b/,
    apoio: /\b(estou|ando|sinto me|sinto|fico|tenho|me sinto|ja nao|vou|to|tou)\b.*\b(stress\w*|estress\w*|ansios\w*|ansiedade|nervos\w*|sobrecarregad\w*|desmotivad\w*|panico|desesperad\w*|cansad\w*|exaust\w*|medo (do|da|de|dos)|sem vontade|chumbar|reprovar|triste|frustrad\w*|perdid[oa])\b|\b(nao tenho|sem|falta de) (a )?(vontade|motivacao|cabeca)\b.*\b(estud\w*|isto|nada)?|\bnao (me apetece|consigo) (estudar|concentrar|dormir)\b|\bnao me consigo concentrar\b/,
    erro: /\b(erros?|enganos?|armadilhas?|confus(ao|oes))\b.*\b(comum|comuns|frequentes?|tipicos?|evitar)\b|\b(comum|frequente|tipico)s? (erros?|enganos?)\b|\bcom que (e que )?(se|me) (confund|engan)/,
    plano: /\b(o )?que\b.*\b(estud\w*|trein\w*|rev(er|ejo)|faco)\b.*\b(hoje|agora|a seguir|primeiro)\b|\bplano (de estudo|para hoje|do dia)\b|\bpor onde (comeco|devo comecar)\b/,
    def: /^(o que (e|sao|significa|quer dizer)|que (e|sao)|define|definicao|significado|what is|what are|what does)\b/, como: /^(como|de que forma|quais (sao )?os passos|qual (e )?o metodo)\b/
  };
  function partesDif(n, eDif) {
    const art = '(?:a |o |as |os |um |uma |the )?';
    let m = new RegExp('diferenc\\w* (?:que ha |que existe )?entre ' + art + '(.+?) e ' + art + '(.+)$').exec(n) || new RegExp('(?:distingu\\w+|compar\\w+) ' + art + '(.+?) (?:e|de|com) ' + art + '(.+)$').exec(n) || /^(.+?) (?:vs|versus) (.+)$/.exec(n);
    if (!m && (eDif || /^(quando (uso|se usa|usar|devo usar)|devo usar|uso)\b/.test(n))) m = new RegExp('^(?:.*?\\b(?:uso|usa|usar|entre|diferenc\\w*)\\b )?' + art + '(.+?) (?:ou|e) ' + art + '(.+)$').exec(n);
    return m ? [m[1], m[2]] : null;
  }

  function determ(q, p, est) {
    const o = p.o || null, n0 = ALIAS.reduce((t, [re, por]) => t.replace(re, por), nrm(q).replace(/[«»"“”]/g, '').replace(/[?!.…\s]+$/g, '').replace(/\s+/g, ' ').trim()), n00 = n0.replace(/-/g, ' '), dDito = o && o.D ? o.D.id : discNoTexto(n00), n = dDito === 'ingles' ? VOC.reduce((t, [re, por]) => t.replace(re, por), n0) : n0, n2 = n.replace(/-/g, ' ');
    const dCtx = o && o.D ? o.D.id : null, dTxt = dDito, did = dCtx || dTxt || null, pref = did || est.did || p.foco || null;
    if (p.preset && o) { const r = doPreset(p.preset, o, est); if (r) return r; }
    if (est.pend) { const r = corrige(n2, est); if (r) return r; if (n2.split(' ').length <= 2 && n2.length <= 14) return { text: est.pend.it.tipo === 'mc' ? 'Responde com a letra da opção (A, B, C ou D) ou escreve «não sei».' : 'Responde «verdadeiro» ou «falso», ou escreve «não sei».', conf: 1, sugestoes: est.pend.it.tipo === 'mc' ? est.pend.it.opcoes.map((_, k) => 'ABCD'[k]).concat(['Não sei']) : ['Verdadeiro', 'Falso', 'Não sei'] }; est.pend = null; }
    if (o && !p.preset) { const k = /(porque|onde|em que).*(errad|errei|nao esta cert|falh)/.test(n2) ? 'why' : /porque.*(certa|correta)/.test(n2) ? 'ok' : RX.simples.test(n2) ? 'simple' : RX.quiz.test(n2) ? 'more' : RX.resumo.test(n2) && toks(semDisc(n2).replace(RX.resumo, ' ')).filter(w => !PERG.has(w)).length < 1 ? 'sum' : RX.exemplo.test(n2) && toks(n2).filter(w => !PERG.has(w)).length < 1 ? 'ex' : null; if (k) { const r = doPreset(k, o, est); if (r) return r; } }
    if (n.length < 34 && RX.ola.test(n2) && toks(n2).filter(w => !PERG.has(w)).length < 3) return { text: 'Olá' + (typeof ME !== 'undefined' && ME.nick ? ', ' + ME.nick : '') + '! Diz-me a matéria que queres ver (por exemplo «o que é a mediana?») ou pede «um exercício de ' + nomeDisc(pref || 'filosofia') + '».', conf: 1, sugestoes: ['O que sabes fazer?', 'Dá-me um exercício de ' + nomeDisc(pref || 'filosofia')] };
    if (RX.sobre.test(n2)) return { text: 'Sou o Nex, o tutor do PRONEX Study. Respondo com a matéria que está na app: aulas, fichas, glossário e fórmulas de Matemática.\n' + b('Podes pedir-me') + '\n• uma definição: «o que é o complemento oblíquo?»\n• uma diferença: «diferença entre média e mediana»\n• um exemplo ou um resumo: «exemplo de modus ponens», «resume a lição sobre Kant»\n• um exercício: «dá-me um exercício de Python» (eu corrijo a tua resposta)\n• uma conta: «15% de 240»\nSe a resposta não estiver na matéria, digo-te isso em vez de inventar.', conf: 1, sugestoes: ['Dá-me um exercício de ' + nomeDisc(pref || 'filosofia'), 'Diferença entre média e mediana'] };
    if (n.length < 40 && RX.obrig.test(n2) && toks(n2).filter(w => !PERG.has(w)).length < 2) return { text: 'Boa. Quando quiseres, continua: outra pergunta ou «outro exercício».', conf: 1, sugestoes: est.pool ? ['Outro exercício'] : [] };
    const c0 = conta(n); if (c0) return c0;
    if (RX.outro.test(n2) && est.pool) { const r = est.pool.did === 'mat' ? null : fazQuiz(est.pool.did, est.pool.d, est); if (r) return r; }

    const eQuiz = RX.quiz.test(n2);
    const topico = semDisc(n2).replace(RX.quizN, ' ').replace(/\b(testa|pergunta|questiona) me\b/, ' ');
    if (eQuiz) {
      const tk = toks(topico).filter(w => !PERG.has(w) && !/^(da|das|faz|faca|cria|quero|queria|manda|propoe|arranja|outro|outra|novo|nova|ten|vamo|posso|treinar|praticar|parecido|parecida|igual|dificil|facil)$/.test(w));
      let d = null, dq = did || pref;
      if (tk.length) { const R = procurar(tk.join(' '), { did: dq, forte: !!did, tipos: ['conceito', 'licao', 'formula', 'termo', 'linha'] }).r; if (R.length && R[0].cob >= .5) { d = R[0].d; dq = d.did; } }
      else if (!did && est.ult) { d = est.ult; dq = d.did; }
      if (dq === 'mat' || (d && d.did === 'mat')) { const f = d && d.tipo === 'formula' ? d : null; return { text: 'Os exercícios de Matemática têm números novos de cada vez e fazem-se no ecrã de treino' + (f ? ': abre «' + f.titulo + '».' : '. Abre Matemática, em Estudar, e escolhe o tipo.'), conf: 1, acoes: f && f.tt0 >= 0 ? [{ t: 'Treinar «' + curto(f.titulo, 32) + '»', a: 'mat', v: f.tt0 }] : [{ t: 'Abrir Matemática', a: 'ir', v: 'study' }] }; }
      if (!dq) dq = 'filosofia';
      const r = fazQuiz(dq, d && d.tipo !== 'termo' && d.tipo !== 'linha' ? d : (d && d.mid ? { mid: d.mid } : null), est);
      if (r) { const k = +(/\b(\d{1,2}) (?:exercicios|perguntas|questoes)\b/.exec(n2) || [])[1]; if (k > 1) { r.text = 'Vamos a isso, uma de cada vez. Quando responderes, pede «outro exercício».\n' + r.text; r.acoes = [{ t: 'Fazer um treino de ' + nomeDisc(dq), a: 'fazer', did: dq, v: 'teste' }]; } return r; }
      return { text: 'Ainda não consegui abrir os exercícios de ' + nomeDisc(dq) + ' (precisam de ter sido carregados uma vez com internet). Abre a matéria em Estudar e tenta outra vez.', conf: 1 };
    }

    // o erro mais comum de um tópico: o que foi pedido, o da resposta anterior ou o que se está a estudar
    if (RX.erro.test(n2)) {
      const tk = toks(semDisc(n2).replace(/\b(erros?|enganos?|armadilhas?|confus(ao|oes)|comum|comuns|frequentes?|tipicos?|evitar|neste|nesta|topico|materia|aqui)\b/g, ' ')).filter(w => !PERG.has(w));
      const x = tk.length ? procurar(tk.join(' '), { did: pref, forte: !!did, tipos: ['conceito', 'formula'] }).r.find(y => y.d.erro && y.cob >= .5) : null, d = x ? x.d : tk.length ? null : est.ult && est.ult.erro ? est.ult : null;
      if (d) { est.ult = d; est.did = d.did; est.pool = { did: d.did, d }; return { text: b('O erro mais comum em ' + d.titulo) + '\n' + d.erro.join('\n') + (d.simples ? '\n' + b('Para não caíres nele') + ': ' + d.simples : ''), conf: 1, fonte: fonteDe(d), acoes: o ? [] : acoesDe(d), sugestoes: d.did !== 'mat' ? ['Dá-me um exercício sobre isto'] : [] }; }
    }

    // seguimento da resposta anterior, sem matéria nova na pergunta
    const tkLivre = toks(semDisc(n2).replace(RX.simples, ' ').replace(RX.resumo, ' ')).filter(w => !PERG.has(w) && !/^(forma|maneira|modo|melhor|vez|novo|curto|rapido)$/.test(w));
    if (est.ult && tkLivre.length < 1) {
      if (RX.simples.test(n2) || /^(porque|e porque|como)$/.test(n2)) return { text: maisSimples(est.ult), conf: 1, fonte: fonteDe(est.ult), modelo: true, ctx: simples(texDoc(est.ult, true)), pedido: 'Explica isto de forma mais simples, passo a passo.' };
      if (RX.exemplo.test(n2) && exemploDe(est.ult)) return { text: exemploDe(est.ult), conf: 1, fonte: fonteDe(est.ult), acoes: o ? [] : lerAula(est.ult) };
      if (RX.exemplo.test(n2)) { let d = est.ult; if (!d.exemplo) { const c = procurar(d.titulo, { did: d.did, forte: true, tipos: ['conceito', 'licao'] }).r.find(x => x.d.exemplo && x.cob >= .6); if (c) d = c.d; } return d.exemplo ? { text: b('Exemplo de ' + d.titulo) + '\n' + d.exemplo, conf: 1, fonte: fonteDe(d) } : { text: 'A matéria da app não tem um exemplo escrito para «' + d.titulo + '». Pede «um exercício» para veres um caso concreto.', conf: 1, sugestoes: ['Outro exercício'] }; }
      if (RX.resumo.test(n2)) return { text: texDoc(est.ult, false), conf: 1, fonte: fonteDe(est.ult) };
    }

    // diferença entre duas coisas
    const eDif = RX.dif.test(n2), pd = partesDif(semDisc(n2), eDif);
    if (pd) {
      const T = ['conceito', 'termo', 'linha', 'formula', 'licao'], A = procurar(pd[0], { did: pref, forte: !!did, tipos: T }).r[0], Bq = procurar(pd[1], { did: pref, forte: !!did, tipos: T }).r[0];
      if (A && Bq && A.cob >= .6 && Bq.cob >= .6) {
        const junto = procurar(pd[0] + ' ' + pd[1], { did: pref, forte: !!did, tipos: T.concat(['ficha']) }).r.slice(0, 4).find(x => x.tc >= 2 && x.d.tt.size <= 3) || null;   // 1.35: uma ficha que já compara os dois (ex.: «Românico e Gótico»)
        if (A.d === Bq.d || (junto && junto.cob > .95 && junto.tc >= 2 && junto.d.tipo !== 'licao')) { const d = A.d === Bq.d ? A.d : junto.d; est.ult = d; est.did = d.did; return { text: texDoc(d), conf: 1, fonte: fonteDe(d), acoes: acoesDe(d) }; }
        const L = [b(A.d.titulo) + ' · ' + onde(A.d), A.d.texto]; if (A.d.exemplo) L.push('Exemplo: ' + A.d.exemplo);
        L.push(b(Bq.d.titulo) + ' · ' + onde(Bq.d), Bq.d.texto); if (Bq.d.exemplo) L.push('Exemplo: ' + Bq.d.exemplo);
        if (frase1(A.d.texto) !== A.d.texto.trim() || frase1(Bq.d.texto) !== Bq.d.texto.trim()) L.push(b('Para não confundir'), '• ' + A.d.titulo + ': ' + frase1(A.d.texto), '• ' + Bq.d.titulo + ': ' + frase1(Bq.d.texto));
        est.ult = A.d; est.did = A.d.did;
        return { text: L.join('\n'), conf: 1, fonte: 'Da matéria da app: ' + A.d.disc + (Bq.d.disc !== A.d.disc ? ' e ' + Bq.d.disc : '') + '.', sugestoes: ['Dá-me um exercício sobre ' + A.d.titulo.toLowerCase()] };
      }
    }

    // pesquisa na matéria
    const prefT = RX.resumo.test(n2) ? ['licao', 'ficha'] : RX.def.test(n2) ? ['conceito', 'termo', 'linha', 'formula'] : RX.como.test(n2) ? ['formula', 'conceito', 'ficha'] : null;
    const fora = o && o.it && !o.r ? d => d.tipo === 'ex' && d.it.id === o.it.id : null;
    const n3 = RX.simples.test(n2) ? n2.replace(RX.simples, ' ').replace(/\b\d+ anos\b/, ' ') : n2, S = procurar(semDisc(n3), { did: pref, forte: !!did, mid: o && o.m ? o.m.id : null, pref: prefT, fora, n: 10 }), R = S.r;
    if (!S.qt.length) return { text: 'Diz-me a matéria ou a palavra que queres ver. Por exemplo: «o que é a mediana?», «oração subordinada», «present perfect».', conf: 0, sugestoes: ['O que sabes fazer?'] };
    let top = R[0];
    // um exercício só é a resposta principal se não houver matéria (conceito, ficha, lição…) quase tão boa
    if (top && top.d.tipo === 'ex') { const alt = R.find(x => x.d.tipo !== 'ex' && ((x.tc >= 1 && x.cob >= .5) || (x.cob >= .8 && x.s >= top.s * .55))); if (alt) top = alt; }
    // 9.6: uma palavra só, perdida no meio de um texto, não chega: «funções» não é uma ficha de distorções cognitivas
    const perdida = top && S.qt.length === 1 && !top.tc && !/^(termo|linha|parte)$/.test(top.d.tipo) && ((KB.inv.get(S.qt[0]) || []).length / 2) > 10;
    if (did && top && top.d.did !== did) { const x = R.find(y => y.d.did === did && y.d.tipo !== 'ex' && (y.tc || y.cob >= .6)); top = x || null; }   // «em inglês» não se responde com Python
    let solta = top && top.d.tipo === 'parte' && (top.cob < .5 || !top.tc); if (solta) { const x = R.filter(y => y.d.tipo !== 'parte' && y.d.tipo !== 'ex' && y.tc && y.cob >= .4).sort((y, z) => z.cob - y.cob)[0]; if (x) { top = x; solta = false; } }   // uma parte de uma aula tem de falar de quase tudo o que se perguntou
    const aceite = top && !perdida && !solta && ((top.tit && (top.d.tt.size >= 2 || top.cob >= .3)) || (top.cob >= .45 && (top.cob >= .7 || top.tc || S.qt.length >= 3)));
    if (!aceite) {
      const pt = S.desc ? null : R.find(x => x.d.tipo !== 'ex' && x.tc >= 1 && x.cob >= .3), perto = pt ? pt.d : null, viz = vizinhos(R.filter(x => x.cob >= .3 && x.tc >= 1), perto, 4);
      const L = [perto ? 'Não encontrei exatamente isso na matéria da app' + (did ? ' de ' + nomeDisc(did) : '') + '. O mais próximo que há:' : 'Não encontrei isso na matéria da app' + (did ? ' de ' + nomeDisc(did) : '') + '.'];
      if (perto) { L.push(texDoc(perto)); est.ult = perto; est.did = perto.did; }
      else L.push('Experimenta escrever só o nome da matéria (por exemplo «mediana» ou «complemento direto»), ou confirma com o teu professor.');
      return { text: L.join('\n'), conf: 0, sugestoes: viz, fonte: perto ? fonteDe(perto) : '', acoes: perto && !p.o ? acoesDe(perto) : [], modelo: true, ctx: R.slice(0, 2).map(x => simples(texDoc(x.d))).join('\n\n'), naoSei: true };
    }
    let d = top.d;
    const eRes = RX.resumo.test(n2), eComo = RX.como.test(n2);
    if (eRes) { const l = R.find(x => x.d.tipo === 'licao' && x.tc >= 1 && x.cob >= .6) || R.find(x => x.d.tipo === 'ficha' && x.tc >= 1 && x.cob >= .6); if (l) d = l.d; }
    if (RX.exemplo.test(n2)) { const c = R.find(x => (x.d.exemplo || x.d.resolvido) && x.s >= top.s * .55); if (c) { d = c.d; est.ult = d; est.did = d.did; return { text: exemploDe(d) + (d.texto && d.tipo !== 'formula' ? '\n' + b('A regra') + ': ' + frase1(d.texto) : ''), conf: top.cob, fonte: fonteDe(d), sugestoes: vizinhos(R, d, 3), acoes: p.o ? [] : acoesDe(d) }; } }
    // uma definição curta (glossário, linha de ficha) leva também a matéria mais próxima: a ficha com o mesmo nome,
    // a regra e o exemplo do conceito ou, em perguntas «como…», a ficha ou a lição
    let mais = null;
    if (d.tipo === 'termo' || d.tipo === 'linha') {
      const mesmo = x => x.d.did === d.did && x.d !== d && x.s >= top.s * .35;
      const fx = R.find(x => mesmo(x) && x.d.tipo === 'ficha' && x.tit && x.d.tt.size === S.qt.length);
      if (fx) { mais = d; d = fx.d; }                           // a ficha é a resposta; a definição curta vai à frente
      else { const c = R.find(x => mesmo(x) && x.d.tipo === 'conceito' && x.cob >= .8) || (eComo || eRes ? R.find(x => mesmo(x) && (x.d.tipo === 'ficha' || x.d.tipo === 'licao') && x.tc >= 1 && x.cob >= .8) : null); if (c) mais = c.d; }
    }
    if (RX.simples.test(n2) && !eRes) { const c = R.filter(x => x.d.tipo === 'conceito' && x.d.simples && x.d.did === d.did && x.tc >= Math.min(1, top.tc) && x.cob >= top.cob * .9).map(x => x.d).sort((a, b0) => KB.docs.indexOf(a) - KB.docs.indexOf(b0))[0] || (d.simples ? d : null);   /* quem não percebe começa pelo princípio: o primeiro tópico do percurso */ if (c) { est.ult = c; est.did = c.did; est.pool = { did: c.did, d: c }; return { text: maisSimples(c), conf: top.cob, fonte: fonteDe(c), acoes: p.o ? [] : acoesDe(c), sugestoes: ['Dá-me um exercício sobre isto'] }; } }
    let texto;
    if (mais && d.tipo === 'ficha' && (mais.tipo === 'termo' || mais.tipo === 'linha')) { texto = b(mais.titulo) + ': ' + mais.texto + '\n' + texDoc(d, eRes); mais = null; }
    else texto = texDoc(d, eRes) + (mais ? '\n' + (mais.tipo === 'conceito' ? b('Na matéria · ' + mais.titulo) + ': ' + mais.texto + (mais.exemplo ? '\n' + b('Exemplo') + ': ' + mais.exemplo : '') : texDoc(mais)) : '');
    est.ult = mais && mais.tipo === 'conceito' ? mais : d; est.did = d.did;
    const r = { text: texto, conf: top.cob, fonte: fonteDe(d), sugestoes: vizinhos(R, d, 3).filter(x => !mais || nrm(x) !== nrm(mais.titulo)), acoes: p.o ? [] : acoesDe(est.ult) };
    if (d.tipo === 'formula') r.fx = d.key;
    if (est.ult.simples && !o) r.sugestoes = ['Explica de forma mais simples', 'Qual é o erro mais comum?'].concat(r.sugestoes.slice(0, 1));
    if (d.tipo !== 'ex' && d.tipo !== 'formula' && !o) r.sugestoes = r.sugestoes.concat(d.did !== 'mat' ? ['Dá-me um exercício sobre isto'] : []);
    if (r.sugestoes.includes('Dá-me um exercício sobre isto')) est.pool = { did: d.did, d: est.ult };
    return r;
  }

  /* ---------- dentro de um exercício: porque errei, de outra forma, outro parecido, exemplo, resumo ---------- */
  function doPreset(k, o, est) {
    const it = o.it && o.it.tipo !== 'card' ? o.it : null, card = o.it && o.it.tipo === 'card' ? o.it : null, r = o.r || null, m = o.m || null, Lc = (m && m.licao) || {}, did = o.D.id, j = KB.j[did];
    let c = o.conceito || null; if (!c && it && j && XD.conceitoDe) { const x = XD.conceitoDe(j, it); c = x && x.c; }
    const au = c ? AULAS.de(did, c.id) : null, dA = au ? ligaAula({ titulo: c.nome, tipo: 'conceito' }, au) : null;
    const cf = (c && c.ficha) || {}, L = [], fonte = 'Da matéria da app: ' + (o.D.n) + '.';
    const regra = (tit) => { if (cf.texto) { L.push(b((tit || 'A regra') + ' · ' + c.nome) + ': ' + cf.texto); if (cf.exemplo) L.push(b('Exemplo') + ': ' + cf.exemplo); } else if (Lc.resumo) L.push(b('Da lição') + ': ' + curto(Lc.resumo, 420)); };
    const ctx = () => (typeof o.ctxTxt === 'string' ? o.ctxTxt : '');
    if (k === 'more') {
      if (did === 'mat') return null;
      const cd = c ? KB.docs.find(d => d.tipo === 'conceito' && d.did === did && d.cid === c.id) : null;
      return fazQuiz(did, cd || (m ? { mid: m.id } : null), est, it ? (it._pai || it.id) : null) || { text: 'Não há mais exercícios deste tópico para te dar aqui. Continua a sessão: os próximos são do mesmo tema.', conf: 1 };
    }
    if (k === 'err') return dA ? { text: b('O erro mais comum em ' + c.nome) + '\n' + dA.erro.join('\n') + '\n' + b('Para não caíres nele') + ': ' + dA.simples, conf: 1, fonte } : null;
    if (k === 'ex' && dA && dA.resolvido.length) return { text: exemploDe(dA), conf: 1, fonte };
    if (k === 'ex') {
      const e1 = cf.exemplo || Lc.exemplo;
      return e1 ? { text: b('Exemplo' + (c && cf.exemplo ? ' de ' + c.nome : ' da lição')) + '\n' + e1 + (cf.texto ? '\n' + b('A regra') + ': ' + frase1(cf.texto) : ''), conf: 1, fonte } : { text: 'Esta lição não tem um exemplo escrito na app. Abre a aula do tópico, em Aprender.', conf: 1 };
    }
    if (k === 'sum') {
      if (o.ficha) { const f = o.ficha; L.push(b(f.titulo) + ' · ficha'); if (f.intro) L.push(f.intro); (f.linhas || []).slice(0, 10).forEach(l => L.push('• ' + l.a + ': ' + l.b)); return { text: L.join('\n'), conf: 1, fonte }; }
      if (!Lc.resumo && !(Lc.pontos || []).length) return null;
      L.push(b('Resumo' + (m ? ' · ' + titMod(m.titulo) : ''))); if (Lc.resumo) L.push(frase1(Lc.resumo)); (Lc.pontos || []).slice(0, 4).forEach(x => L.push('• ' + x));
      return { text: L.join('\n'), conf: 1, fonte };
    }
    if (k === 'simple') {
      if (!it) {
        const tit = card ? card.t : c ? c.nome : m ? titMod(m.titulo) : o.D.n; L.push(b(tit) + ', por outras palavras'); if (dA) L.push(dA.simples);
        if (cf.texto) L.push(b('O essencial') + ': ' + frase1(cf.texto)); else if (Lc.resumo) L.push(b('O essencial') + ': ' + frase1(Lc.resumo));
        if (cf.exemplo || Lc.exemplo) L.push(b('Exemplo') + ': ' + (cf.exemplo || Lc.exemplo));
        (Lc.pontos || []).slice(0, 3).forEach(x => L.push('• ' + x));
        const ts = termosEm((card ? card.txt : '') + ' ' + (cf.texto || Lc.resumo || ''), did, null); if (ts.length) { L.push(b('Palavras que aparecem aqui')); ts.forEach(x => L.push('• ' + x.titulo + ': ' + x.texto)); }
        L.push('Se alguma palavra continuar estranha, escreve só essa palavra.');
        return L.length > 2 ? { text: L.join('\n'), conf: 1, fonte, modelo: true, ctx: ctx(), pedido: 'Explica isto de outra forma, mais simples e passo a passo.' } : null;
      }
      L.push(b(r ? 'Passo a passo' : 'Por passos, sem te dar a resposta'));
      L.push('1. A pergunta pede: ' + curto(it.enunciado, 220));
      L.push('2. A regra a usar: ' + (cf.texto ? frase1(cf.texto) : Lc.resumo ? frase1(Lc.resumo) : 'está na lição deste tema; abre «Matéria» para a leres.'));
      if (dA) L.push(b('Imagina assim') + ': ' + dA.simples);
      if (r) {
        const exp = it.explicacao || (Array.isArray(it.porque) && it.porque[it.certa]) || '';
        if (exp) L.push('3. Neste caso: ' + exp);
        if (it.tipo === 'mc' || it.tipo === 'vf') L.push((exp ? '4' : '3') + '. Por isso a resposta é: ' + XD.ansTxt(it, it.certa));
        if (it.tipo === 'mc' && !r.ok && typeof r.ans === 'number' && Array.isArray(it.porque) && it.porque[r.ans]) L.push(b('A tua opção falha porque') + ': ' + it.porque[r.ans]);
        if (it.tipo === 'escrita' && r.g) { const f = r.g.cr.filter(x => !x.hit).map(x => x.c.ideia); if (f.length) { L.push(b('O que faltou na tua resposta')); f.forEach(x => L.push('• ' + x)); } }
      } else L.push(it.tipo === 'mc' ? '3. Agora compara cada opção com a regra e risca as que a contrariam. A que sobra é a certa.' : it.tipo === 'vf' ? '3. Agora vê se a afirmação diz o mesmo que a regra. Uma só palavra a mais («sempre», «nunca», «só») pode torná-la falsa.' : '3. Escreve a resposta com as tuas palavras, usando os termos da regra.');
      if (cf.exemplo) L.push(b('Exemplo do manual') + ': ' + cf.exemplo);
      return { text: L.join('\n'), conf: 1, fonte, modelo: true, ctx: ctx(), pedido: 'Explica isto de outra forma, mais simples e passo a passo.' + (r ? '' : ' O aluno ainda não respondeu: não digas qual é a resposta certa.') };
    }
    if ((k === 'why' || k === 'ok') && it && r) {
      if (it.tipo === 'mc' || it.tipo === 'vf') {
        if (!r.ok && r.ans != null) L.push(b('A tua resposta') + ': ' + XD.ansTxt(it, r.ans));
        L.push(b('A resposta certa') + ': ' + XD.ansTxt(it, it.certa));
        if (it.tipo === 'mc' && !r.ok && typeof r.ans === 'number' && Array.isArray(it.porque) && it.porque[r.ans]) L.push(b('Porque a tua não serve') + ': ' + it.porque[r.ans]);
        const exp = it.explicacao || (Array.isArray(it.porque) && it.porque[it.certa]) || ''; if (exp) L.push(b('Porque é esta a certa') + ': ' + exp);
      } else if (it.tipo === 'escrita') {
        const cr = (r.g && r.g.cr) || [], tem = cr.filter(x => x.hit).map(x => x.c.ideia), falta = cr.filter(x => !x.hit).map(x => x.c.ideia);
        if (tem.length) { L.push(b('O que a tua resposta já tem')); tem.forEach(x => L.push('• ' + x)); }
        if (falta.length) { L.push(b('O que faltou')); falta.forEach(x => L.push('• ' + x)); }
        if (it.modelo) L.push(b('Resposta-modelo') + ': ' + it.modelo);
        if (it.explicacao) L.push(b('Explicação') + ': ' + it.explicacao);
      } else if (it.tipo === 'codigo') {
        const fl = (r.tests || []).filter(t => !t.ok); if (fl.length) { L.push(b('Testes que falharam')); fl.forEach(t => L.push('• ' + (t.msg || t.codigo) + (t.err ? ' (' + t.err + ')' : ''))); }
        if (it.explicacao) L.push(b('Explicação') + ': ' + it.explicacao);
        if (it.solucao) L.push(b('Solução de referência') + ':\n' + it.solucao);
      } else if (it.explicacao) L.push(b('Explicação') + ': ' + it.explicacao);
      regra();
      if (!L.length) return null;
      return { text: L.join('\n'), conf: 1, fonte, sugestoes: did !== 'mat' ? ['Dá-me outro exercício parecido'] : [] };
    }
    return null;
  }

  /* ================= 4. Modelo opcional no aparelho ================= */
  const M = TNEX.modelo = {
    est: '?',                                                 // '?', 'semgpu', 'nao', 'instalado', 'pronto'
    async ver() {
      try {
        if (typeof IA8 === 'undefined' || typeof IS_APP === 'undefined' || !IS_APP) return (M.est = 'semgpu');
        if (IA8.ready()) return (M.est = 'pronto');
        if (!(await IA8.gpuInfo())) return (M.est = 'semgpu');
        let marca = null; try { marca = localStorage.getItem('x8-ia-pronto'); } catch (e) { }
        if (!marca) return (M.est = 'nao');                   // nunca foi instalado: não vale a pena ir buscar o motor
        return (M.est = (await IA8.cached()) ? 'instalado' : 'nao');
      } catch (e) { return (M.est = 'nao'); }
    },
    quota() { try { return +(localStorage.getItem('ps-ai-' + today()) || 0) < 40; } catch (e) { return true; } },
    limpa: t => String(t || '').replace(/<think>[\s\S]*?(<\/think>|$)/g, '').replace(/\*\*|__|^#+\s*/gm, '').replace(/[\u0002\u0003]/g, '').trim(),
    async gerar(msgs, onText) {
      const t = await IA8.gerar(msgs, { onText: x => { if (onText) onText(M.limpa(x)); }, max_tokens: 420, temperature: .3, espera: 45000 });
      M.est = 'pronto'; return M.limpa(t);
    }
  };
  const SYS = 'És o Nex, tutor de alunos do ensino secundário em Portugal (muitos são menores). Responde em português de Portugal, de forma direta e curta (no máximo 8 linhas), em texto simples, sem markdown. Usa a MATÉRIA dada como fonte; se a resposta não estiver lá e não tiveres a certeza, diz que não tens a certeza e manda confirmar no manual. Só ajudas com estudo; recusa com simpatia tudo o resto. Nunca peças dados pessoais. /no_think';

  /* ================= 5. Responder ================= */
  // p: { q, preset?, o? (contexto do exercício: D, m, it, r, conceito, ficha, ctxTxt), area?, est (estado da conversa), onText?, onEstado? }
  // devolve { text, sugestoes?, acoes?, fx?, fonte?, conf, modelo? }
  // 9.15: as respostas escritas (js/nex-mais.js) só se descarregam na primeira pergunta; sem elas, o Nex responde como dantes
  let maisP = null;
  const mais = () => maisP || (maisP = new Promise((ok, mal) => { const s = document.createElement('script'), v = (document.querySelector('script[src*="nex.js"]') || { src: '' }).src.match(/\?.*$/); s.src = 'js/nex-mais.js' + (v ? v[0] : ''); s.onload = () => ok(NEXMAIS); s.onerror = () => { s.remove(); mal(new Error('nex-mais')); }; document.head.appendChild(s); }).catch(() => { maisP = null; return null; }));
  TNEX.responder = async function (p) {
    const est = p.est || (p.est = {}), q = String(p.q || '').trim().slice(0, 600);
    if (typeof nexCrise === 'function' && nexCrise(q)) return { text: CRISE_TXT, conf: 1, inteira: true };
    // 9.0: o que é sobre a app (ou uma conta) tem resposta imediata, sem carregar a matéria (js/nex-app.js)
    if (!p.o && !est.pend && NEXAPP.daApp(q)) { const a = NEXAPP.responder(q); if (a) return a; }
    let r = null; const n0 = nrm(q).replace(/[?!.…]+$/, '').replace(/-/g, ' ').replace(/\s+/g, ' ').trim(), solto = !(p.o && p.o.it) && (!est.pend || n0.split(' ').length > 3);
    if (solto) {   // 9.6: contas, apoio e o plano para um teste não esperam pelas matérias
      const X = p.preset ? null : await mais(), foco = est.did || p.foco || null;
      if (X) { try { r = X.responder(q, foco) || await X.traduz(q) || await resumoDisc(n0) || await X.casoParecido(q, foco); } catch (e) { r = null; } if (r) { est.pend = null; est.ult = null; if (r.did) est.did = r.did; r.solta = true; return r; } }
      try { r = conta(nrm(q).replace(/[?!…\s]+$/, '').replace(/\.$/, '')); if (!r && RX.apoio.test(n0) && !RX.def.test(n0)) r = await apoio(n0); if (!r && /\b(quanto tempo|quantos dias|quando)\b.*\b(teste|exame)\b/.test(n0)) { const k = testDays(); r = k === null ? { text: 'Ainda não marcaste a data. Escreve-me, por exemplo, «tenho teste de Filosofia na quinta».', conf: 1, acoes: [{ t: 'Marcar o teste', a: 'ir', v: 'pratica' }] } : { text: k === 0 ? 'É hoje. Lê o resumo dos tópicos em que erraste e descansa antes de entrar.' : k === 1 ? 'Falta um dia: é amanhã.' : 'Faltam ' + k + ' dias.', conf: 1, sugestoes: ['O que devo estudar hoje?'] }; } if (!r) r = await comecar(n0); if (!r && RX.teste.test(n0) && RX.estudar.test(n0) && !RX.quiz.test(n0) && !RX.def.test(n0)) r = await planoTeste(n0); } catch (e) { r = null; try { console.warn('Nex', e); } catch (x) { } }
      if (r) { est.pend = null; return r; }
    }
    let tudo = !!(p.o && p.o.D); try { if (p.o && p.o.D) await TNEX.preparar(p.o.D.id, false); else { const L = est.pend || (RX.outro.test(n0) && est.pool) ? [est.pool ? est.pool.did : p.foco] : await TNEX.materiasDe(q, p.foco || est.did); if (L) await TNEX.carregar(L.concat(est.did || [])); else { tudo = true; await TNEX.preparar(null, true); } } } catch (e) { }
    if (!est.pend && !(p.o && p.o.it) && RX.plano.test(nrm(q).replace(/[?!.]+$/, ''))) { try { r = await plano(); } catch (e) { r = null; } }
    const copia = Object.assign({}, est); try { r = r || determ(q, p, est); if (r && r.naoSei && !tudo) { Object.keys(est).forEach(k => { delete est[k]; }); Object.assign(est, copia); await TNEX.preparar(null, true); r = determ(q, p, est) || r; } } catch (e) { try { console.warn('Nex', e); } catch (x) { } }
    if (!r || !r.text) r = { text: 'Não consegui tratar essa pergunta. Escreve-a de outra forma, com o nome da matéria.', conf: 0, sugestoes: ['O que sabes fazer?'] };
    // 9.0: o que não está na matéria procura-se na app e, depois, na Wikipédia
    if (r.naoSei && !p.o) { const app = NEXAPP.responder(q); if (app) return app; const a = await NEXAPP.geral(q); if (a) { if (/Wikip/.test(a.text + (a.fonte || ''))) a.acoes = (a.acoes || []).concat([{ t: 'Perguntar em Dúvidas', a: 'com', q }]); return a; } r.text = 'Não encontrei isso. Escreve só o nome do tema, ou pergunta a outras pessoas.'; r.sugestoes = []; }
    // 5.0: o que o Nex não sabe pode perguntar-se às pessoas: abre as Dúvidas com a pergunta já escrita
    if (r.naoSei && !p.o) r.acoes = (r.acoes || []).concat([{ t: 'Perguntar em Dúvidas', a: 'com', q }]);
    if (r.modelo) {
      const e0 = await M.ver();
      if ((e0 === 'pronto' || e0 === 'instalado') && M.quota()) {
        try {
          if (p.onEstado) p.onEstado(e0 === 'pronto' ? 'O Nex está a escrever…' : 'A carregar o modelo do Nex…');
          const t = await M.gerar([{ role: 'system', content: SYS }, { role: 'user', content: 'MATÉRIA:\n' + curto(r.ctx || simples(r.text), 1500) + '\n\nPEDIDO DO ALUNO: ' + (r.pedido || q) }], p.onText);
          if (t && t.length > 20) { try { aiQuotaOk(); } catch (e) { } r.base = r.text; r.text = t; r.fx = null; r.fonte = 'Escrito pelo modelo no teu aparelho, a partir da matéria da app. Pode errar: confirma com o teu professor.'; if (r.naoSei) r.sugestoes = []; }
        } catch (e) { /* fica a resposta da matéria */ }
      }
    }
    delete r.ctx; delete r.pedido;
    try { if (typeof ME !== 'undefined' && !ME.ai) { ME.ai = 1; syncProfile(); } } catch (e) { }
    return r;
  };

  /* 7.0: «o que devo estudar hoje?» responde com o progresso da matéria em foco: o que voltou para rever e o tópico a seguir */
  async function plano() {
    const id = FOCO.id(), M0 = await FOCO.modelo(id); if (!M0) return null; const L = [b('O teu plano de hoje em ' + M0.nome)], A = [], n = M0.seg, td = testDays(); let i = 1;
    if (td !== null) L.push(td === 0 ? 'O teste é hoje.' : td === 1 ? 'O teste é amanhã.' : 'Faltam ' + td + ' dias para o teste.');
    if (M0.rever) { L.push(i++ + '. Rever ' + (id === 'mat' ? pl(M0.rever, 'tipo de exercício', 'tipos de exercício') : pl(M0.rever, 'exercício', 'exercícios')) + ' em que falhaste. É o que mais ajuda a não esquecer.'); A.push({ t: 'Rever os erros', a: 'fazer', did: id, v: 'rev' }); }
    if (M0.apagar) { L.push(i++ + '. Relembrar ' + pl(M0.apagar, 'tópico', 'tópicos') + ' que já dominaste e estão a desvanecer.'); A.push({ t: 'Relembrar', a: 'fazer', did: id, v: 'mem' }); }
    if (n) { const cid = id === 'mat' ? AULAS.idMat(n.id) : String(n.id).replace(/~p$/, ''); await AULAS.carregar(id).catch(() => null); const lida = AULAS.lida(id, cid), a = AULAS.de(id, cid);
      if (!lida && a) { L.push(i++ + '. Ler a aula «' + n.lab + '» (' + a.min + ' min).'); A.push({ t: 'Ler a aula', a: 'aula', did: id, cid }); } L.push(i++ + '. Praticar «' + n.lab + '»: ' + pl(n.n, 'exercício', 'exercícios') + '.'); if (lida || !a) A.push({ t: 'Praticar', a: 'cartao', did: id, cid }); }
    else { L.push(i++ + '. Fazer um teste para confirmar: já praticaste todos os tópicos deste ano.'); A.push({ t: 'Fazer um teste', a: 'fazer', did: id, v: id === 'mat' ? 'sim' : 'teste' }); }
    return { text: L.join('\n'), conf: 1, acoes: A.slice(0, 3), sugestoes: n ? ['Explica-me ' + n.lab] : [] };
  }

  /* 9.6: um teste marcado: lê a matéria e o dia na frase, reparte o que falta pelos dias e oferece guardar a data */
  const SEM = ['domingo', 'segunda', 'terca', 'quarta', 'quinta', 'sexta', 'sabado'], MES = ['janeiro', 'fevereiro', 'marco', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
  function quando(n) { // em quantos dias, ou null
    const h = new Date(); h.setHours(12, 0, 0, 0); const dif = d => Math.round((d - h) / 864e5); let m;
    if (/\bdepois de amanha\b/.test(n)) return 2; if (/\bamanha\b/.test(n)) return 1; if (/\bhoje\b/.test(n) && /\b(e|tenho|ha)\b.*\bhoje\b/.test(n) && !/(estud|rev|faco)\w* hoje/.test(n)) return 0;
    if ((m = /\b(?:daqui a|dentro de|faltam) (\d{1,2}|um|dois|tres|quatro|cinco|seis|sete) (dias?|semanas?)\b/.exec(n))) { const k = { um: 1, dois: 2, tres: 3, quatro: 4, cinco: 5, seis: 6, sete: 7 }[m[1]] || +m[1]; return k * (/^semana/.test(m[2]) ? 7 : 1); }
    if ((m = /\b(?:dia |a |no )?(\d{1,2}) de ([a-z]+)\b/.exec(n)) && MES.includes(m[2])) { const d = new Date(h.getFullYear(), MES.indexOf(m[2]), +m[1], 12); if (dif(d) < 0) d.setFullYear(d.getFullYear() + 1); return dif(d); }
    if ((m = /\bdia (\d{1,2})\b/.exec(n))) { const d = new Date(h); d.setDate(+m[1]); if (dif(d) < 0) d.setMonth(d.getMonth() + 1); return dif(d); }
    const i = SEM.findIndex(s => new RegExp('\\b' + s + '\\b').test(n)); if (i >= 0) { const k = (i - h.getDay() + 7) % 7; return k || 7; }
    return /\b(proxima semana|semana que vem|para a semana)\b/.test(n) ? 7 : null;
  }
  async function planoTeste(n) {
    const id = discNoTexto(n) || FOCO.id(), M0 = await FOCO.modelo(id); if (!M0) return null; const k = quando(n), dia = d => { const x = new Date(); x.setDate(x.getDate() + d); return x; }, L = [], A = [];
    const falta = [].concat(...M0.temas.map(t => t.nos)).filter(x => !x.feito), nn = falta.length ? falta : [].concat(...M0.temas.map(t => t.nos)).filter(x => x.coroas < 3), dias = k === null ? 4 : Math.max(1, Math.min(7, k)), porDia = Math.max(1, Math.min(3, Math.ceil(Math.min(nn.length, dias * 3) / Math.max(1, dias - 1 || 1))));
    L.push(b(k === null ? 'Plano para o teste de ' + M0.nome : 'Plano até ao teste de ' + M0.nome) + (k === null ? '' : k === 0 ? ': é hoje' : k === 1 ? ': é amanhã' : ': faltam ' + k + ' dias, é ' + dia(k).toLocaleDateString('pt-PT', { weekday: 'long', day: 'numeric', month: 'long' })) + '.');
    let i = 0; for (let d = 0; d < dias; d++) { const ult = d === dias - 1, q0 = d === 0 ? 'Hoje' : d === 1 ? 'Amanhã' : k === null ? 'Dia ' + (d + 1) : dia(d).toLocaleDateString('pt-PT', { weekday: 'long' }).replace(/^./, c => c.toUpperCase()), T = ult && dias > 1 ? [] : nn.slice(i, i + porDia); i += T.length;
      L.push('• ' + q0 + ': ' + (d === 0 && M0.rever ? 'rever ' + pl(M0.rever, 'erro', 'erros') + (T.length ? '; ' : '') : '') + (T.length ? T.map(x => '«' + x.lab + '»').join(', ') + '.' : ult ? 'fazer um teste e rever só o que falhares.' : 'rever os erros dos outros dias.')); }
    if (nn.length > i) L.push('Ficam de fora ' + pl(nn.length - i, 'tópico', 'tópicos') + '. Pergunta ao professor o que sai, e começa por aí.'); if (k === null) L.push('Diz-me o dia do teste e acerto o plano.');
    const p0 = nn[0]; if (p0) A.push({ t: 'Começar hoje', a: 'cartao', did: id, cid: id === 'mat' ? AULAS.idMat(p0.id) : String(p0.id).replace(/~p$/, '') }); else A.push({ t: 'Fazer um teste', a: 'fazer', did: id, v: id === 'mat' ? 'sim' : 'teste' });
    if (k !== null) { const x = dia(k); A.push({ t: 'Guardar a data do teste', a: 'dteste', v: x.getFullYear() + '-' + String(x.getMonth() + 1).padStart(2, '0') + '-' + String(x.getDate()).padStart(2, '0') }); }
    return { text: L.join('\n'), conf: 1, acoes: A, sugestoes: p0 ? ['Explica-me ' + p0.lab] : [] };
  }
  // 9.15: «faz-me um resumo de Psicologia»: os temas da matéria, com uma frase e o primeiro tópico de cada um
  async function resumoDisc(n) {
    const id = discNoTexto(n); if (!id || !/\b(resum\w*|temas|o que (se )?(estuda|aprende|da)|materia toda|programa)\b/.test(n) || toks(semDisc(n)).filter(w => !PERG.has(w) && !/^(resum\w*|tema|estuda|aprende|materia|tod[ao]|programa|disciplina|faz|quai|principai|ter|tem)$/.test(w)).length) return null;
    const M0 = await FOCO.modelo(id); if (!M0) return null; const I = await fetch('disc/aulas_indice.json').then(r => r.json()).catch(() => null), ix = (I && I[id]) || [], L = [b(M0.nome + ': ' + pl(M0.temas.length, 'tema', 'temas')), 'Não cabe tudo num resumo. Estes são os temas, com a pergunta por onde cada um começa.'], A = [];
    M0.temas.forEach(t => { const s = t.nos[0], cid = s ? (id === 'mat' ? AULAS.idMat(s.id) : String(s.id).replace(/~p$/, '')) : null, a = ix.find(x => x[0] === cid); L.push('• ' + b(t.t || t.nome || t.lab) + ' (' + pl(t.nos.length, 'tópico', 'tópicos') + ')' + (a && a[2] ? ': ' + a[2] : '')); if (cid && A.length < 6) A.push({ t: t.t || t.nome || t.lab, a: 'aula', did: id, cid }); });
    return { text: L.join('\n'), conf: 1, acoes: A, fonte: 'Da matéria da app: ' + M0.nome + '.', did: id, sugestoes: M0.seg ? ['Explica-me ' + M0.seg.lab] : [] };
  }
  // «quero estudar Python»: diz onde a pessoa ficou e leva-a lá
  async function comecar(n) {
    const id = discNoTexto(n); if (!id || !/\b(estudar|aprender|comecar|treinar|praticar|ver|abrir|rever)\b/.test(n) || toks(semDisc(n)).filter(w => !PERG.has(w) && !/^(estuda|aprender|comeca|treina|pratica|ver|abrir|rever|vamo|agora|hoje|gosta|preciso)$/.test(w)).length) return null;
    const M0 = await FOCO.modelo(id); if (!M0) return null; const T = [].concat(...M0.temas.map(t => t.nos)), f = T.filter(x => x.feito).length, s = M0.seg || T[0];
    return { text: (f ? 'Em ' + M0.nome + ' já fizeste ' + f + ' de ' + T.length + ' tópicos. A seguir vem' : M0.nome + ' tem ' + T.length + ' tópicos. O primeiro é') + ' «' + s.lab + '».', conf: 1, acoes: [{ t: f ? 'Continuar' : 'Começar', a: 'cartao', did: id, cid: id === 'mat' ? AULAS.idMat(s.id) : String(s.id).replace(/~p$/, '') }], sugestoes: ['Explica-me ' + s.lab, 'Dá-me um exercício de ' + M0.nome] };
  }
  async function apoio(n) {
    const id = discNoTexto(n) || FOCO.id(), M0 = await FOCO.modelo(id).catch(() => null), s = M0 && M0.seg;
    return { text: 'Percebo. Antes de uma prova é normal sentires isso, e não quer dizer que vais correr mal.\n' + b('Agora, só isto') + '\n1. Para um minuto: inspira devagar, expira ainda mais devagar.\n2. ' + (s ? 'Faz um tópico pequeno: «' + s.lab + '». São uns dez minutos.' : 'Faz dez minutos de uma matéria que já conheces.') + '\n3. Descansa cinco minutos longe do ecrã e decide se continuas.\nSe isto dura há dias, se te tira o sono ou se não consegues estudar, fala com alguém: a psicóloga da escola, um professor ou os teus pais.', conf: 1, acoes: s ? [{ t: 'Fazer esse tópico', a: 'cartao', did: id, cid: id === 'mat' ? AULAS.idMat(s.id) : String(s.id).replace(/~p$/, '') }] : [], sugestoes: ['O que devo estudar hoje?'] };
  }

  /* ---------- Matemática: explicação de um exercício e análise do histórico ---------- */
  TNEX.explicaMat = function (t, Ex, g) {
    const T0 = (typeof TYPES !== 'undefined' && TYPES[t]) || {}, h = (typeof HELP !== 'undefined' && HELP[T0.h]) || null, ok = g === Ex.a, L = [], op = k => '(' + 'ABCD'[k] + ') ' + semTags(Ex.o[k]);
    L.push(ok ? 'Acertaste: ' + op(Ex.a) + '. O raciocínio é este.' : 'Escolheste ' + op(g) + '. A certa é ' + op(Ex.a) + '.');
    if (h) { L.push(b('Fórmula · ' + h.n) + ': ' + formTxt(h.f || '').replace(/\n/g, ' ; ')); L.push(b('O método')); (h.steps || []).forEach((s, i) => L.push((i + 1) + '. ' + semTags(s))); }
    L.push(b('Neste exercício')); (Ex.s || []).forEach(s => L.push('• ' + semTags(s)));
    const trap = (h && h.trap) || Ex.trap; if (trap) L.push(b(ok ? 'A armadilha a evitar' : 'O erro mais comum neste tipo') + ': ' + semTags(trap));
    if (h && h.calc) L.push(b('Na calculadora') + ': ' + h.calc);
    if (!ok) L.push('Refaz a conta ao lado destes passos e vê em qual deles o teu número deixa de coincidir.');
    return L.join('\n');
  };
  TNEX.analisaMat = function () {
    const agg = typeAgg(), arr = Object.values(agg).filter(a => TYPES[a.t] && a.d > 0);
    if (!arr.length) return 'Ainda não há respostas de Matemática para analisar. Faz uma ronda e volta aqui.';
    const lin = a => TYPES[a.t].n + ' (' + TYPES[a.t].t + '): ' + a.o + ' em ' + a.d + ' (' + Math.round(a.o / a.d * 100) + '%)';
    const bons = arr.filter(a => a.d >= 3 && a.o / a.d >= .8).sort((x, y) => y.o / y.d - x.o / x.d || y.d - x.d).slice(0, 4);
    const fracos = arr.filter(a => a.o / a.d < .8).sort((x, y) => x.o / x.d - y.o / y.d || y.d - x.d).slice(0, 4);
    const falta = (typeof active === 'function' ? active() : []).filter(t => !agg[t] && TYPES[t]).map(t => TYPES[t].n), L = [];
    if (bons.length) { L.push(b('O que já dominas')); bons.forEach(a => L.push('• ' + lin(a))); }
    if (fracos.length) { L.push(b('Onde erras mais')); fracos.forEach(a => { const h = HELP[TYPES[a.t].h]; L.push('• ' + lin(a) + (h && h.trap ? '. Armadilha: ' + semTags(h.trap) : '')); }); }
    L.push(b('O que treinar a seguir'));
    const ord = fracos.map(a => TYPES[a.t].n).concat(falta.slice(0, 3)); (ord.length ? ord : ['Faz uma simulação para confirmar que está tudo sólido.']).slice(0, 5).forEach((x, i) => L.push((i + 1) + '. ' + x));
    if (falta.length > 3) L.push('Ainda não fizeste: ' + falta.slice(3, 10).join(', ') + '.');
    return L.join('\n');
  };

  /* ================= 6. Interface ================= */
  // corpo de uma mensagem do Nex: texto, cartão de fórmula, ações e origem
  TNEX.corpo = function (m, idx) {
    if (!m.t) return '<span class="typing" aria-label="O Nex está a escrever"><i></i><i></i><i></i></span>';
    // 9.0: a resposta começa curta; o resto abre com um toque
    const Lm = String(m.t).split('\n'), curta = m.i || (Lm.length <= 4 && m.t.length <= 420); let k = 0, soma = 0; if (!curta) while (k < Lm.length && (k < 2 || (soma + Lm[k].length < 260 && k < 4))) soma += Lm[k++].length;
    let h = '<div class="nxt">' + TNEX.fmt(curta || k >= Lm.length ? m.t : Lm.slice(0, k).join('\n')) + '</div>' + (curta || k >= Lm.length ? '' : '<details class="xdmais"><summary>Ver tudo' + pxIco('baixo', 18) + '</summary><div class="nxt">' + TNEX.fmt(Lm.slice(k).join('\n')) + '</div></details>');
    if (m.fx && typeof helpCard === 'function' && typeof HELP !== 'undefined' && HELP[m.fx]) h = '<div class="nxt nxfx">' + helpCard(m.fx) + '</div>';
    if (m.a && m.a.length) h += '<div class="nxacts">' + m.a.map((a, k) => '<button type="button" class="x8p gh sm" data-nxa="' + idx + ':' + k + '">' + E(a.t) + '</button>').join('') + '</div>';
    if (m.f) h += '<p class="nxsrc">' + E(m.f) + '</p>';
    return h;
  };
  TNEX.agir = function (a) {
    try {
      document.querySelectorAll('.x11sh,.x11sh-bg').forEach(e => e.remove());
      if (NEXAPP.agir(a)) return;
      if (a.a === 'conc') AULAS.folha(a.did, a.cid);
      else if (a.a === 'aula') AULAS.abrir(a.did, a.cid, 'nex');
      else if (a.a === 'cartao') AULAS.folha(a.did, a.cid);
      else if (a.a === 'fazer') { if (a.did === 'mat') startSess(a.v); else XD.fazer(a.did, a.v); }
      else if (a.a === 'mat') startSess('tipo', a.v);
      else if (a.a === 'dteste') { ME.teste = a.v; saveMeLocal(); syncProfile(); toast('Data guardada. O plano aparece em Praticar, Próximo teste.'); }
      else if (a.a === 'ir') go(a.v);
      else if (a.a === 'ferr') XD.load(a.did).then(j => XD.openTools(XD.DISC.find(d => d.id === a.did), j, a.mid || null)).catch(() => { });
      else if (a.a === 'com') pxPerguntar('', a.q, '');
      else if (a.a === 'inst') IA8.install().then(() => M.ver()).then(() => { if (typeof view !== 'undefined' && view === 'comm' && commTab === 'ai') renderComm(); });
    } catch (e) { }
  };

  /* ---------- ecrã do Nex ---------- */
  const EST = {};                                             // estado da conversa do ecrã do Nex
  let vistoM = null;
  // o tópico de que se fala: a última aula aberta ou, se não houver, o que vem a seguir na matéria em foco
  const TOP = {};
  function topicoAtual(id) {
    if (TOP[id] === undefined) { TOP[id] = null; FOCO.modelo(id).then(m => { TOP[id] = (m && m.seg && m.seg.lab) || ''; if (view === 'comm' && commTab === 'ai' && !TUTOR.length && !tutorBusy) renderComm(); }).catch(() => { delete TOP[id]; }); }
    const u = AULAS.ultima(); return u && u.d === id ? u.nome : TOP[id] || '';
  }
  // o perfil deste aparelho chega um instante depois da página: mal chegue, o Nex aparece
  let esperas = 0; const relogio = setInterval(() => { const aqui = view === 'comm' && commTab === 'ai', pode = hasProfile || !needLogin(); if (aqui && pode) renderComm(); if (pode || ++esperas > 60) clearInterval(relogio); }, 200);
  let falou = null;   // a resposta que acabou de chegar: a cara fala enquanto ela aparece
  window.tutorHTML = function () {
    if (needLogin() && !hasProfile) return emptyHTML(   // 9.0: quem já tem perfil neste aparelho não espera pela conta, porque o Nex trabalha aqui
      IC.spark, authErr ? 'Sem ligação ao servidor' : 'A preparar o Nex…', authErr ? 'Verifica a internet e abre a app outra vez.' : 'Só um momento.');
    M.ver().then(e0 => { if (e0 !== vistoM) { vistoM = e0; if (view === 'comm' && commTab === 'ai' && !tutorBusy) renderComm(); } });
    const foco = FOCO.id(), T0 = topicoAtual(foco), me = M.est, comM = me === 'pronto' || me === 'instalado'; TNEX.carregar([foco]).catch(() => { }); indiceDe();
    const ult = TUTOR.length - 1, sugs = TUTOR.length && TUTOR[ult].r === 'a' && !tutorBusy ? (TUTOR[ult].s || []) : [];
    const msgs = TUTOR.map((m, i) => '<div class="msg' + (m.r === 'u' ? ' me' : '') + '">' + (m.r === 'u' ? avatar(ME.nick || '?', ME.cor, 'sm', ME.foto) : pxNex(!m.t ? 'pensar' : m === falou ? 'falar>parado' : 'parado', 60, i === TUTOR.length - 1, 'cara')) + '<div><div class="txt">' + (m.r === 'u' ? E(m.t) : TNEX.corpo(m, i)) + '</div></div></div>').join('');
    const td = testDays();
    // o que se pode pedir, já com a matéria e o tópico em que a pessoa vai
    const G = (T0 ? [['Explica: ' + T0, 'Explica-me ' + T0], ['Um exemplo resolvido', 'Dá-me um exemplo de ' + T0], ['O erro mais comum', 'Qual é o erro mais comum em ' + T0 + '?']] : [['O que sabes fazer?', 'O que sabes fazer?']]).concat([['O que estudo hoje?', 'O que devo estudar hoje?'], ['Faz-me uma pergunta', foco === 'mat' ? 'Dá-me um exercício de Matemática' : 'Dá-me um exercício' + (T0 ? ' sobre ' + T0 : ' de ' + nomeDisc(foco))]]);
    const frase = td !== null && td <= 7 ? (td === 0 ? 'O teste é hoje.' : td === 1 ? 'O teste é amanhã.' : 'Faltam ' + td + ' dias para o teste.') : 'Pergunta ao Nex, o tutor';
    const caixa = '<form class="composer" id="tu-f"><input type="text" id="tu-in" maxlength="600" placeholder="Escreve a tua dúvida" autocomplete="off" aria-label="Pergunta ao Nex"><button class="pxenv" type="submit" aria-label="Enviar"' + (tutorBusy ? ' disabled' : '') + '>' + pxIco('enviar', 22, true) + '</button></form>';
    if (!TUTOR.length) return pxPainel({ cor: '#6DBBFF', nome: frase, frase: 'Definições, diferenças, exemplos e exercícios corrigidos, com a matéria da app.', classe: 'nxpn', meio: caixa, acoes: G.map(g => '<button type="button" class="pxb1 p v" data-sug="' + E(g[1]) + '">' + E(g[0]) + '</button>').join(''), fig: '<div class="pxp9-f nex">' + pxNex('ola', 620, true) + '</div>' }) + pxQuemPerguntar('nex') + '<p class="hint nxnota">O Nex trabalha no teu aparelho e responde com a matéria da app. Pode não ter tudo: confirma com o teu professor.</p>';
    const rapidos = TUTOR.length ? (sugs.length ? sugs : TUTOR[ult].n ? [] : ['Mais simples', 'Dá-me um exemplo']) : [];
    return '<div class="chat x25chat nxchat">' + pxQuemPerguntar('nex') + '<div class="nx-t"><h1>Nex</h1><button type="button" class="btn sm" id="tu-clear">Nova conversa</button></div><div class="msgs" id="tmsgs" aria-live="polite">' + msgs + '</div>' +
      '<div class="x11tq" role="group" aria-label="Sugestões">' + rapidos.slice(0, 4).map(s => '<button type="button" data-sug="' + E(s) + '"' + (tutorBusy ? ' disabled' : '') + '>' + E(s) + '</button>').join('') + '</div>' + caixa + '</div>';
  };
  window.askTutor = async function (q) {
    q = String(q || '').trim();
    if (!tutorBusy && typeof nexCrise === 'function' && nexCrise(q)) { TUTOR.push({ r: 'a', t: CRISE_TXT, err: true, crise: true }); renderComm(); return; }
    if (tutorBusy || !q) return;
    tutorBusy = true; TUTOR.push({ r: 'u', t: q.slice(0, 600) }); const last = { r: 'a', t: '' }; TUTOR.push(last); renderComm();
    const caixa = () => document.querySelector('#tmsgs .msg:last-child .txt');
    let r;
    try { r = await TNEX.responder({ q, est: EST, foco: FOCO.id(), onText: t => { const c = caixa(); if (c) { c.textContent = t; const bx = document.getElementById('tmsgs'); if (bx) bx.scrollTop = bx.scrollHeight; } }, onEstado: t => { const c = caixa(); if (c) c.textContent = t; } }); }
    catch (e) { r = { text: 'Não consegui responder a isso. Escreve a pergunta de outra forma.' }; }
    last.t = r.text; if (r.sugestoes && r.sugestoes.length) last.s = r.sugestoes; if (r.acoes && r.acoes.length) last.a = r.acoes; if (r.fx) last.fx = r.fx; if (r.fonte) last.f = r.fonte; if (r.inteira) last.i = 1; if (r.solta) last.n = 1;
    tutorBusy = false; saveTutor(); falou = last; renderComm(); falou = null;
  };
  // os botões de ação das respostas (ecrã do Nex)
  document.addEventListener('click', e => {
    const b = e.target.closest && e.target.closest('#v-comm [data-nxa],#v-comm #nex-inst'); if (!b || b.disabled) return;
    if (b.id === 'nex-inst') { b.disabled = true; TNEX.agir({ a: 'inst' }); return; }
    const [i, k] = b.dataset.nxa.split(':').map(Number), m = TUTOR[i]; if (m && m.a && m.a[k]) TNEX.agir(m.a[k]);
  });
})();
