/* Pronex_Study · ajuda.js (7.0)
   A ajuda durante um exercício.
     pistas    três por exercício, da mais leve à mais concreta, sempre sem dizer a resposta:
               1. uma imagem para pensar; 2. a parte da aula que serve; 3. uma opção que se pode riscar, a palavra a reler ou a primeira ideia.
               A terceira conta como ajuda: o exercício deixa de contar como «à primeira».
     matéria   a aula do tópico, aberta já na parte que explica o exercício, sem sair da sessão.
   Tudo sai dos textos da app (aulas, fichas e exercícios). Não há IA na nuvem. */
const AJUDA = (() => {
  'use strict';
  const E = s => esc(s), MAX = 3;
  const limpa = s => String(s || '').replace(/^(Certo|Errado):\s*/i, '');
  const curta = (s, n) => { s = String(s || ''); return s.length > n ? s.slice(0, n).replace(/[\s,;:]+\S*$/, '') + '…' : s; };
  const ABS = /\b(sempre|nunca|jamais|só|apenas|somente|todos|todas|nenhum|nenhuma|qualquer|exclusivamente|necessariamente|obrigatoriamente|always|never|only|all|every|none|must)\b/i;

  // o que a pista 2 mostra: a parte da aula mais próxima da pergunta (sem usar a resposta certa para a procurar)
  function trecho(a, texto, ficha) {
    const i = a ? AULAS.parte(a, texto) : -1, b = i >= 0 ? a.b[i] : null;
    if (!b) return ficha ? { h: '', c: '<p>' + E(ficha) + '</p>', i: -1 } : null;
    const uteis = b.c.slice(0, 2).map(c => c[0] === 'passos' ? ['lista', c[1].slice(0, 3)] : c[0] === 'p' ? ['p', curta(c[1], 340)] : c);
    return { h: b.h, c: uteis.map(c => AULAS.conteudo(c, true)).join(''), i };
  }

  // uma pista não pode dizer a resposta: vê se o texto tem lá escrita a opção certa e nenhuma das erradas
  const plano = t => ' ' + String(t || '').replace(/<[^>]+>/g, ' ').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9_]+/g, ' ').trim() + ' ';
  const revela = (it, texto, sozinha) => { if (it.tipo !== 'mc') return false; const T = plano(texto), tem = o => { const k = plano(o); return k.trim().length > 2 && (T.includes(k) || (sozinha && k.trim().length > 4 && k.includes(T))); }; return tem(it.opcoes[it.certa]) && (sozinha || !it.opcoes.some((o, i) => i !== it.certa && tem(o))); };
  // nem numa linha de tabela ou numa frase que junte a opção certa a uma palavra da própria pergunta
  const denuncia = (it, html) => { if (it.tipo !== 'mc') return false; const K = o => plano(o), certa = K(it.opcoes[it.certa]), P = plano(it.enunciado).trim().split(' ').filter(p => p.length > 5); return certa.trim().length > 2 && String(html).split(/<\/(?:tr|li|p|div)>|[.;](?:\s|<)/).some(x => { const T = K(x); return T.includes(certa) && !it.opcoes.some((o, i) => i !== it.certa && T.includes(K(o))) && P.some(p => !certa.includes(p) && T.includes(' ' + p)); }); };

  /* ---------- pistas das disciplinas ---------- */
  function pistas(it, cx, nivelMax) {
    const d = it._d, c = cx && cx.c, a = c ? AULAS.de(d, c.id) : null, f = (c && c.ficha) || {}, L = [];
    const nomeia = c && !revela(it, c.nome, true), img = a && !revela(it, a.s, true) ? '<p>' + AULAS.linha(a.s) + '</p>' : '';
    L.push(nomeia ? '<p>Isto é sobre <b>' + E(c.nome) + '</b>.' + (img ? ' Imagina assim:</p>' + img : ' Que regra aprendeste sobre este tópico?</p>') : img ? '<p>Pensa nesta imagem:</p>' + img : '<p>Sublinha na pergunta a palavra que diz o que tens de fazer. Depois compara as opções duas a duas.</p>');
    const t = trecho(a, String(it.enunciado || '') + ' ' + (it.opcoes || []).join(' '), f.texto), onde = t && t.h && !revela(it, t.h, true) ? t.h : '';
    L.push(!t ? '<p>Abre a matéria: a regra está na primeira parte.</p>' : revela(it, t.c) || denuncia(it, t.c) ? '<p>Abre «Matéria» e lê ' + (onde ? 'a parte <b>' + AULAS.linha(onde) + '</b>' : 'a definição') + '. Procura o que distingue as opções umas das outras.</p>' : '<p><b>' + (onde ? AULAS.linha(onde) : 'A regra') + '</b></p>' + t.c);
    let risca = -1, u = '';
    if (it.tipo === 'mc') {
      const erradas = (it.opcoes || []).map((o, i) => i).filter(i => i !== it.certa), k = erradas.find(i => it.porque && it.porque[i] && !revela(it, it.porque[i], true)); risca = k == null ? erradas[0] : k;
      u = '<p>Podes riscar a <b>' + (it.z ? 'zona ' + (risca + 1) : 'ABCD'[risca]) + '</b>.' + (k != null ? ' ' + E(limpa(it.porque[k])) : '') + '</p><p>Compara as que sobram com a regra.</p>';
    } else if (it.tipo === 'vf') {
      const m = ABS.exec(String(it.enunciado || '')); u = m ? '<p>Relê a palavra «<b>' + E(m[0]) + '</b>». Basta um caso em que não se cumpra para a frase ser falsa.</p>' : '<p>Separa a frase em duas partes e confirma cada uma com a regra. Para ser verdadeira, as duas têm de estar certas.</p>';
    } else if (it.tipo === 'escrita') {
      const n = (it.criterios || []).length; u = n ? '<p>A resposta tem de tocar em ' + pl(n, 'ideia', 'ideias') + '. Começa por esta: <b>' + E(it.criterios[0].ideia) + '</b>.</p>' : '<p>Usa os termos da regra numa frase tua.</p>';
    } else if (it.tipo === 'codigo') {
      const l = String(it.solucao || '').split('\n').find(x => x.trim() && !/^\s*(#|import|from)/.test(x)); u = it.dica ? '<p>' + E(it.dica) + '</p>' : l ? '<p>Podes começar assim:</p><pre class="au-cod"><code>' + E(l) + '</code></pre>' : '<p>Escreve primeiro, por palavras, o que o programa faz linha a linha.</p>';
    } else u = '<p>Lê os critérios de avaliação um a um e faz o primeiro antes de passares ao segundo.</p>';
    L.push(u); return { textos: L.slice(0, nivelMax || MAX), risca };
  }
  /* ---------- pistas de Matemática ---------- */
  function pistasMat(t, ex1) {
    const h = HELP[TYPES[t].h] || {}, a = AULAS.de('mat', AULAS.idMat(t));
    return { risca: -1, textos: [
      (a ? '<p>Imagina assim: ' + AULAS.linha(a.s) + '</p>' : '') + '<p>O método chama-se <b>' + E(h.n || TYPES[t].n) + '</b>.</p>',
      '<p><b>Os passos</b></p><ol>' + (h.steps || []).map(s => '<li>' + s + '</li>').join('') + '</ol>',
      (h.trap ? '<p><b>Cuidado:</b> ' + h.trap + '</p>' : '') + (ex1 && ex1.s && ex1.s.length > 1 ? '<p><b>O primeiro passo aqui:</b> ' + ex1.s[0] + '</p>' : '')] };
  }

  /* ---------- o desenho, igual para todas ---------- */
  const botao = n => '<button type="button" class="aj-b" data-pista' + (n >= MAX ? ' disabled' : '') + '>' + pxPeca('pista', 34) + '<span>' + (n ? (n >= MAX ? 'Sem mais pistas' : 'Outra pista') : 'Pista') + '</span>' + (n ? '<em><span aria-hidden="true">' + n + '/' + MAX + '</span><span class="pxsr">' + n + ' de ' + MAX + '</span></em>' : '') + '</button>';
  const painel = (P, n) => n ? '<section class="aj-p" aria-live="polite" aria-label="Pistas">' + pxNex('cara', 44) + '<div>' + P.textos.slice(0, n).map((t, i) => i === n - 1 ? '<div class="aj-t nova">' + t + '</div>' : '<details class="aj-t"><summary>Pista ' + (i + 1) + '</summary><div>' + t + '</div></details>').join('') + '</div></section>' : '';

  /* ---------- a matéria de um exercício, numa folha por cima da sessão ---------- */
  function materia(o) { // { d, id (tópico), it, respondido, nexo: função que abre o Nex, fichas: função que abre as fichas }
    return Promise.all([AULAS.indice(o.d), AULAS.carregar(o.d)]).then(([I]) => {
      const X = AULAS.topico(I, o.id), a = AULAS.de(o.d, o.id); if (!X || !a) throw new Error('sem aula');
      const i = AULAS.parte(a, o.texto), s = X11.sheet(X.n.lab, '<div class="au au-f" style="--xd:' + FOCO.cor(o.d) + '">' + AULAS.corpo(o.d, X.n, a, true) + '<div class="au-seg">' + (o.fichas ? '<button type="button" class="btn" id="aj-fic">Fichas e glossário</button>' : '') + (o.nexo ? '<button type="button" class="btn" id="aj-nex">Pergunta ao Nex</button>' : '') + '</div></div>', { wide: true });
      const alvo = s.sh.querySelector('[data-b="' + i + '"]'); if (alvo) { alvo.classList.add('serve'); if (i > 0) setTimeout(() => { if (alvo.isConnected) alvo.scrollIntoView({ block: 'center' }); }, 60); }
      const f = s.sh.querySelector('#aj-fic'), n = s.sh.querySelector('#aj-nex'); if (f) f.onclick = () => { s.close(); o.fichas(); }; if (n) n.onclick = () => { s.close(); o.nexo(); };
      return true;
    });
  }
  return { MAX, pistas, pistasMat, botao, painel, materia };
})();
