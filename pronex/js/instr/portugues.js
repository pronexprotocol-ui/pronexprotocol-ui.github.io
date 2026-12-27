/* Pronex_Study · instr/portugues.js — Português: conjugar um verbo (instr/verbos.js), descobrir a função sintática por perguntas e o tipo de oração pela palavra que a liga. */
window.INSTR_F.portugues = (el, E) => {
  'use strict';
  const PES = ['eu', 'tu', 'ele, ela', 'nós', 'vós', 'eles, elas'], TEMPOS = [['Indicativo', [['pres', 'Presente'], ['impf', 'Pretérito imperfeito'], ['perf', 'Pretérito perfeito'], ['mqp', 'Pretérito mais-que-perfeito'], ['fut', 'Futuro'], ['cond', 'Condicional']]], ['Conjuntivo', [['cpres', 'Presente', 'que '], ['cimpf', 'Pretérito imperfeito', 'se '], ['cfut', 'Futuro', 'quando ']]], ['Imperativo e infinitivo', [['imp', 'Imperativo'], ['ipes', 'Infinitivo pessoal', 'para ']]]];
  let verbo = 'fazer';
  const conjugar = c => {
    c.innerHTML = '<label class="ins-l">Verbo no infinitivo<input type="search" autocapitalize="off" autocomplete="off" spellcheck="false" value="' + E(verbo) + '" placeholder="Por exemplo: trazer"></label><div class="ins-s"></div><div class="ins-r" aria-live="polite"></div>'; const i = c.querySelector('input'), s = c.querySelector('.ins-s'), r = c.querySelector('.ins-r'), semA = t => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    const ver = () => { const t = i.value.trim().toLowerCase(), V = VERBOS.conjuga(t); if (V) verbo = t; const q = semA(t), L = q.length > 1 ? VERBOS.lista.filter(v => semA(v).startsWith(q) && v !== V?.inf).slice(0, 6) : []; s.innerHTML = L.map(v => '<button type="button">' + v + '</button>').join(''); s.querySelectorAll('button').forEach(b => { b.onclick = () => { i.value = b.textContent; ver(); }; });
      if (!V) { r.innerHTML = t.length < 2 ? '' : L.length ? '' : '<p class="ins-n">Não conheço «' + E(t) + '». Escreve o infinitivo, como «partir» ou «dizer».</p>'; return; }
      r.innerHTML = '<div class="ins-v sim"><b>' + V.inf + '</b><span>' + (VERBOS.irregular(V.inf) ? 'Verbo irregular ou que muda de vogal.' : 'Verbo regular.') + (V.nota ? ' ' + V.nota : '') + ' Gerúndio: <b>' + V.ger + '</b>. Particípio: <b>' + V.part.join('</b> (com ter e haver) ou <b>') + '</b>' + (V.part.length > 1 ? ' (com ser e estar)' : '') + '.</span></div>'
        + TEMPOS.map((g, k) => '<details class="ins-d"' + (k ? '' : ' open') + '><summary>' + g[0] + pxIco('baixo', 18) + '</summary><div class="ins-q">' + g[1].map(([id, n, a]) => '<table><caption>' + n + '</caption><tbody>' + V[id].map((f, p) => (id === 'imp' && !p) ? '' : '<tr><th>' + (id === 'imp' ? ['', 'tu', 'você', 'nós', 'vós', 'vocês'][p] : (a || '') + PES[p]) + '</th><td>' + (f || 'não se usa') + '</td></tr>').join('') + '</tbody></table>').join('') + '</div></details>').join(''); };
    i.oninput = ver; ver();
  };
  /* função sintática: cada passo é uma pergunta que se responde a experimentar na frase */
  const N = {
    0: ['O verbo concorda com este grupo? Põe-no no plural: o verbo também muda?', 'sujeito', 1, 'O **João** canta. → **Os amigos** cantam.'],
    1: ['Serve para chamar alguém e está separado por vírgulas?', 'vocativo', 2, '**Maria**, chega aqui.'],
    2: ['O grupo está dentro de outro, a acompanhar um nome ou um adjetivo?', 10, 3, 'a casa **da minha avó**; orgulhoso **do filho**'],
    3: ['O verbo é ser, estar, ficar, parecer, permanecer, continuar ou tornar-se, e o grupo diz como está ou o que é o sujeito?', 'predsuj', 4, 'A sala ficou **vazia**.'],
    4: ['Podes trocar o grupo por «o», «a», «os», «as», ou por «isso»?', 'cd', 5, 'Li **o livro**. → Li-**o**.'],
    5: ['Podes trocar o grupo por «lhe» ou «lhes»?', 'ci', 6, 'Telefonei **à Ana**. → Telefonei-**lhe**.'],
    6: ['A frase está na passiva e o grupo diz quem fez a ação, com «por», «pelo» ou «pela»?', 'cap', 7, 'O golo foi marcado **pelo Rui**.'],
    7: ['O grupo diz como fica o complemento direto, com verbos como achar, considerar, eleger ou nomear?', 'predcd', 8, 'Elegeram a Rita **delegada**.'],
    8: ['O verbo precisa do grupo? Sem ele, a frase fica incompleta ou muda de sentido?', 'cobl', 9, 'Gosto **de música**. Moro **em Lisboa**.'],
    9: ['O grupo comenta a frase inteira, como «felizmente» ou «na minha opinião»?', 'mf', 'mgv', '**Felizmente**, chegaram todos.'],
    10: ['Acompanha um adjetivo?', 'cadj', 11, 'contente **com a nota**'],
    11: ['O nome precisa do grupo para se perceber? Pensa em nomes como «medo», «construção», «pai» ou «necessidade».', 'cnome', 12, 'o medo **do escuro**; a construção **da ponte**'],
    12: ['Está entre vírgulas e só acrescenta uma explicação?', 'map', 'mres', 'O Tejo, **que nasce em Espanha**, passa por Lisboa.'] };
  const R = {
    sujeito: ['Sujeito', 'Aquilo de que se fala. O verbo concorda com ele em pessoa e número. Pode ser simples, composto ou nulo (não aparece escrito).', '**A Rita e o Tó** chegaram.'],
    vocativo: ['Vocativo', 'Chama ou invoca alguém. Fica sempre separado por vírgulas e não é o sujeito.', 'Empresta-me a caneta, **Pedro**.'],
    predsuj: ['Predicativo do sujeito', 'Vem com um verbo copulativo e diz como é ou está o sujeito.', 'Os alunos estão **cansados**.'],
    cd: ['Complemento direto', 'Completa o verbo sem preposição. Troca-se por «o, a, os, as»; se for uma oração, por «isso».', 'Comprei **dois bilhetes**. → Comprei-**os**.'],
    ci: ['Complemento indireto', 'Diz a quem se destina a ação. Vem com «a» e troca-se por «lhe» ou «lhes».', 'Dei uma prenda **ao meu irmão**. → Dei-**lhe** uma prenda.'],
    cap: ['Complemento agente da passiva', 'Diz quem fez a ação numa frase passiva. Passa a frase para a ativa: ele torna-se o sujeito.', 'O quadro foi pintado **por Amadeo**. → **Amadeo** pintou o quadro.'],
    predcd: ['Predicativo do complemento direto', 'Diz uma qualidade ou um cargo que o verbo atribui ao complemento direto.', 'Acho este filme **ótimo**.'],
    cobl: ['Complemento oblíquo', 'O verbo pede-o, quase sempre com preposição, mas não se troca por «lhe».', 'Preciso **de ajuda**. Fomos **a Coimbra**.'],
    mf: ['Modificador da frase', 'Comenta tudo o que se diz. Costuma vir no início, separado por vírgula, e a frase continua completa sem ele.', '**Na verdade**, ninguém sabia.'],
    mgv: ['Modificador do grupo verbal', 'Acrescenta quando, onde, como ou porquê. Pode sair e a frase continua completa.', 'Estudei **ontem à noite**.'],
    cadj: ['Complemento do adjetivo', 'Completa o sentido de um adjetivo.', 'Está interessado **em cinema**.'],
    cnome: ['Complemento do nome', 'Completa um nome que pede mais informação, muitas vezes formado a partir de um verbo.', 'A leitura **do poema** demorou.'],
    map: ['Modificador apositivo do nome', 'Fica entre vírgulas. Acrescenta uma explicação e pode sair sem se perder de quem se fala.', 'O meu primo, **um ótimo nadador**, ganhou.'],
    mres: ['Modificador restritivo do nome', 'Diz qual é, entre vários. Não leva vírgulas.', 'O casaco **azul** é meu.'] };
  const neg = t => E(t).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>');
  const funcao = c => { const feito = []; let n = 0;
    const ver = () => { const fim = typeof n === 'string';
      c.innerHTML = '<p class="ins-n">Escolhe um grupo de palavras da tua frase e responde por ordem.</p>' + (fim ? '<div class="ins-v sim"><b>' + R[n][0] + '</b><span>' + neg(R[n][1]) + '</span></div><p class="ins-ex">' + neg(R[n][2]) + '</p><button type="button" class="btn pri" data-r>Testar outro grupo</button>' : '<div class="ins-p"><b>' + E(N[n][0]) + '</b><p class="ins-ex">' + neg(N[n][3]) + '</p><div><button type="button" class="btn pri" data-s>Sim</button><button type="button" class="btn" data-n>Não</button></div></div>') + (feito.length ? '<button type="button" class="ins-vt" data-v>' + pxIco('voltar', 16) + 'Voltar à pergunta anterior</button>' : '');
      const q = s => c.querySelector(s), vai = x => { feito.push(n); n = x; pxSom('toque'); ver(); }; if (q('[data-s]')) { q('[data-s]').onclick = () => vai(N[n][1]); q('[data-n]').onclick = () => vai(N[n][2]); } if (q('[data-r]')) q('[data-r]').onclick = () => { n = 0; feito.length = 0; ver(); }; if (q('[data-v]')) q('[data-v]').onclick = () => { n = feito.pop(); ver(); }; }; ver(); };
  const LIG = {
    'e, nem': [['Coordenada copulativa', 'Soma duas ideias.', 'Cheguei **e** sentei-me.']],
    'mas, porém, contudo': [['Coordenada adversativa', 'Opõe a segunda ideia à primeira.', 'Estudei, **mas** estava nervoso.']],
    'ou, ora… ora': [['Coordenada disjuntiva', 'Dá uma alternativa.', '**Ou** ficas **ou** vens connosco.']],
    'logo, portanto': [['Coordenada conclusiva', 'Tira uma conclusão do que se disse antes.', 'Penso, **logo** existo.']],
    'pois': [['Coordenada explicativa', 'Justifica o que se disse. A oração não pode vir para o início da frase.', 'Leva casaco, **pois** está frio.']],
    'porque, visto que, já que': [['Subordinada adverbial causal', 'Diz a causa. A oração pode passar para o início da frase.', 'Faltei **porque** estava doente.']],
    'quando, enquanto, assim que': [['Subordinada adverbial temporal', 'Diz quando acontece.', '**Quando** saí, já chovia.']],
    'se': [['Subordinada adverbial condicional', 'Diz a condição. Podes trocar por «caso».', '**Se** quiseres, vamos.'], ['Subordinada substantiva completiva', 'Completa o verbo. Podes trocar a oração por «isso».', 'Não sei **se** ele vem. → Não sei **isso**.']],
    'caso, a não ser que': [['Subordinada adverbial condicional', 'Diz a condição.', 'Leva o guarda-chuva, **caso** chova.']],
    'embora, ainda que, mesmo que': [['Subordinada adverbial concessiva', 'Diz um obstáculo que não impede a ação.', '**Embora** estivesse cansado, treinei.']],
    'para que, a fim de que': [['Subordinada adverbial final', 'Diz a finalidade.', 'Falei devagar **para que** percebessem.']],
    'tão… que, de tal modo que': [['Subordinada adverbial consecutiva', 'Diz a consequência de uma intensidade.', 'Estava **tão** cansado **que** adormeci.']],
    'como': [['Subordinada adverbial comparativa', 'Compara duas coisas.', 'Corre **como** corria o pai.'], ['Subordinada adverbial causal', 'Está no início e podes trocar por «visto que».', '**Como** chovia, ficámos em casa.']],
    'do que, tal como': [['Subordinada adverbial comparativa', 'Compara duas coisas.', 'Ela lê mais **do que** eu lia.']],
    'que': [['Subordinada substantiva completiva', 'Completa um verbo. Podes trocar a oração por «isso».', 'Acho **que** tens razão. → Acho **isso**.'], ['Subordinada adjetiva relativa restritiva', 'Vem depois de um nome, sem vírgulas, e diz qual é. Podes trocar «que» por «o qual».', 'O livro **que** li é bom.'], ['Subordinada adjetiva relativa explicativa', 'Vem depois de um nome, entre vírgulas, e acrescenta uma explicação.', 'O Tejo, **que** nasce em Espanha, é longo.']],
    'quem, onde': [['Subordinada substantiva relativa', 'Não tem antes o nome a que se refere.', '**Quem** espera sempre alcança.'], ['Subordinada adjetiva relativa', 'Tem antes o nome a que se refere.', 'A cidade **onde** nasci é pequena.']],
    'cujo, o qual': [['Subordinada adjetiva relativa', 'Refere-se ao nome que está antes.', 'O autor **cujo** livro li morreu cedo.']] };
  const oracao = c => { const K = Object.keys(LIG); c.innerHTML = '<p class="ins-n">Que palavra liga a oração à outra?</p><div class="ins-f">' + K.map((k, i) => '<button type="button" data-k="' + i + '" aria-pressed="false">' + k + '</button>').join('') + '</div><div class="ins-r" aria-live="polite"></div>'; const r = c.querySelector('.ins-r');
    c.querySelectorAll('[data-k]').forEach(b => { b.onclick = () => { pxSom('toque'); c.querySelectorAll('[data-k]').forEach(x => x.setAttribute('aria-pressed', x === b)); const L = LIG[K[+b.dataset.k]]; r.innerHTML = (L.length > 1 ? '<p class="ins-n">Pode ser mais do que uma. Vê qual destes testes resulta na tua frase:</p>' : '') + L.map(x => '<div class="ins-v sim"><b>' + x[0] + '</b><span>' + x[1] + '</span></div><p class="ins-ex">' + neg(x[2]) + '</p>').join(''); r.scrollIntoView({ block: 'nearest' }); }; }); };
  INSTR.separa(el, [['Conjugar', conjugar], ['Que função é?', funcao], ['Que oração é?', oracao]]);
};
