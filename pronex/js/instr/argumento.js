/* Pronex_Study · instr/argumento.js — Filosofia: testar um argumento e apanhar uma falácia. A validade não está escrita: calcula-se com a tabela de verdade. */
window.INSTR_F.filosofia = (el, E) => {
  'use strict';
  const se = (a, b) => !a || b, F = [
    ['Se P, então Q. P. Logo, Q.', 'Modus ponens', [['Se {P}, então {Q}.', v => se(v.P, v.Q)], ['{P}.', v => v.P]], ['{Q}.', v => v.Q]],
    ['Se P, então Q. Não Q. Logo, não P.', 'Modus tollens', [['Se {P}, então {Q}.', v => se(v.P, v.Q)], ['Não é verdade que {Q}.', v => !v.Q]], ['não é verdade que {P}.', v => !v.P]],
    ['Se P, então Q. Q. Logo, P.', 'Falácia da afirmação do consequente', [['Se {P}, então {Q}.', v => se(v.P, v.Q)], ['{Q}.', v => v.Q]], ['{P}.', v => v.P]],
    ['Se P, então Q. Não P. Logo, não Q.', 'Falácia da negação do antecedente', [['Se {P}, então {Q}.', v => se(v.P, v.Q)], ['Não é verdade que {P}.', v => !v.P]], ['não é verdade que {Q}.', v => !v.Q]],
    ['P ou Q. Não P. Logo, Q.', 'Silogismo disjuntivo', [['{P} ou {Q}.', v => v.P || v.Q], ['Não é verdade que {P}.', v => !v.P]], ['{Q}.', v => v.Q]],
    ['P ou Q. P. Logo, não Q.', 'Afirmar uma das partes', [['{P} ou {Q}.', v => v.P || v.Q], ['{P}.', v => v.P]], ['não é verdade que {Q}.', v => !v.Q]],
    ['Se P, então Q. Se Q, então R. Logo, se P, então R.', 'Silogismo hipotético', [['Se {P}, então {Q}.', v => se(v.P, v.Q)], ['Se {Q}, então {R}.', v => se(v.Q, v.R)]], ['se {P}, então {R}.', v => se(v.P, v.R)]],
    ['Se P, então Q. Logo, se não Q, então não P.', 'Contraposição', [['Se {P}, então {Q}.', v => se(v.P, v.Q)]], ['se não é verdade que {Q}, então não é verdade que {P}.', v => se(!v.Q, !v.P)]]];
  const FALA = [
    ['Petição de princípio', 'A conclusão já está escondida numa das premissas.', '«Este livro diz a verdade, porque ele próprio o afirma.»', 'A premissa só convence quem já aceita a conclusão?'],
    ['Falso dilema', 'Apresentam-se só duas saídas quando há mais.', '«Ou estás comigo, ou estás contra mim.»', 'Há uma terceira hipótese que ficou de fora?'],
    ['Apelo à ignorância', 'Dá-se por verdadeiro o que ninguém provou ser falso, ou o contrário.', '«Ninguém provou que não há fantasmas, logo há.»', 'Falta de prova está a ser usada como prova?'],
    ['Ataque à pessoa (ad hominem)', 'Critica-se quem fala em vez do que diz.', '«Não ligues ao que ele diz sobre saúde: nem acabou a escola.»', 'O que se diz da pessoa mostra que a ideia é falsa?'],
    ['Derrapagem (bola de neve)', 'Uma sequência de passos pouco prováveis leva a um fim terrível.', '«Se faltares hoje, faltas sempre, chumbas e nunca terás emprego.»', 'Cada passo leva mesmo ao seguinte?'],
    ['Boneco de palha', 'Deforma-se a ideia do outro para ser mais fácil de atacar.', '«Queres menos trabalhos de casa? Então queres que ninguém aprenda.»', 'Era mesmo isto que a outra pessoa defendia?'],
    ['Generalização precipitada', 'Tira-se uma regra de poucos casos.', '«Conheci dois ingleses antipáticos. Os ingleses são antipáticos.»', 'Quantos casos foram vistos?'],
    ['Amostra não representativa', 'Os casos são muitos, mas não são como o todo.', '«Num ginásio, 90 % faz desporto. Logo, 90 % do país faz desporto.»', 'Quem foi ouvido é parecido com o resto?'],
    ['Falsa relação causal', 'Uma coisa veio depois da outra, logo foi causada por ela.', '«Usei esta caneta e tive 18. A caneta dá sorte.»', 'O que mais podia explicar o resultado?'],
    ['Falsa analogia', 'Comparam-se duas coisas que são diferentes no ponto que interessa.', '«O Estado é como uma família, por isso deve mandar nos cidadãos como um pai.»', 'São parecidas naquilo de que depende a conclusão?'],
    ['Apelo ao povo (ad populum)', 'É verdade porque quase toda a gente acredita.', '«Milhões de pessoas leem o horóscopo. Tem de funcionar.»', 'O número de pessoas prova alguma coisa sobre isto?'],
    ['Apelo ilegítimo à autoridade', 'Cita-se alguém que não é especialista no assunto, ou esconde-se que os especialistas discordam.', '«Um ator conhecido diz que esta dieta cura tudo.»', 'Essa pessoa estudou este assunto? Os outros especialistas concordam?']];
  const limpa = s => { s = String(s || '').trim().replace(/[.!?]+$/, ''); return s ? s[0].toLowerCase() + s.slice(1) : ''; }, grande = s => s ? s[0].toUpperCase() + s.slice(1) : s;
  let P = 'chove', Q = 'a rua fica molhada', R = 'é preciso conduzir devagar', f = 0;
  const testar = c => {
    c.innerHTML = '<div class="ins-g"><label class="ins-l">Frase P<input value="' + E(P) + '" maxlength="70"></label><label class="ins-l">Frase Q<input value="' + E(Q) + '" maxlength="70"></label><label class="ins-l" data-r>Frase R<input value="' + E(R) + '" maxlength="70"></label></div><label class="ins-l">Forma do argumento<select>' + F.map((x, i) => '<option value="' + i + '">' + x[0] + '</option>').join('') + '</select></label><div class="ins-r" aria-live="polite"></div>';
    const I = [...c.querySelectorAll('input')], r = c.querySelector('.ins-r');
    const ver = () => {
      [P, Q, R] = I.map(x => x.value); const X = F[f], usaR = /R/.test(X[0]), n = { P: limpa(P) || 'P', Q: limpa(Q) || 'Q', R: limpa(R) || 'R' }, poe = t => grande(t.replace(/\{([PQR])\}/g, (_, k) => E(n[k]))); c.querySelector('[data-r]').hidden = !usaR;
      const L = []; for (const p of [true, false]) for (const q of [true, false]) for (const w of usaR ? [true, false] : [false]) { const v = { P: p, Q: q, R: w }, pr = X[2].map(y => y[1](v)), k = X[3][1](v); L.push({ v, pr, k, mau: pr.every(Boolean) && !k }); }
      const mau = L.find(l => l.mau), V = b => '<td class="' + (b ? 'v' : 'f') + '">' + (b ? 'V' : 'F') + '</td>', nomes = usaR ? ['P', 'Q', 'R'] : ['P', 'Q'];
      r.innerHTML = '<div class="ins-a"><p>' + X[2].map(y => poe(y[0])).join('</p><p>') + '</p><p><b>Logo, ' + X[3][0].replace(/\{([PQR])\}/g, (_, k) => E(n[k])) + '</b></p></div><div class="ins-v ' + (mau ? 'nao' : 'sim') + '"><b>' + (mau ? 'Inválido' : 'Válido') + '</b><span>' + X[1] + '. ' + (mau ? 'As premissas podem ser verdadeiras e a conclusão falsa: basta que ' + nomes.map(k => '«' + E(n[k]) + '» seja ' + (mau.v[k] ? 'verdade' : 'falso')).join(' e que ') + '.' : 'Não há nenhum caso em que as premissas sejam verdadeiras e a conclusão falsa.') + '</span></div>'
        + '<details class="ins-d"><summary>Ver a tabela de verdade' + pxIco('baixo', 18) + '</summary><div class="ins-t"><table><thead><tr>' + nomes.map(k => '<th>' + k + '</th>').join('') + X[2].map((_, i) => '<th>Premissa' + (X[2].length > 1 ? ' ' + (i + 1) : '') + '</th>').join('') + '<th>Conclusão</th></tr></thead><tbody>' + L.map(l => '<tr' + (l.mau ? ' class="mau"' : '') + '>' + nomes.map(k => V(l.v[k])).join('') + l.pr.map(V).join('') + V(l.k) + '</tr>').join('') + '</tbody></table></div>' + (mau ? '<p>A linha marcada é o contraexemplo: premissas verdadeiras e conclusão falsa.</p>' : '') + '</details><p class="ins-n">Válido não quer dizer verdadeiro. Um argumento é sólido quando é válido <b>e</b> as premissas são mesmo verdadeiras.</p>';
    };
    I.forEach(x => { x.oninput = ver; }); const sl = c.querySelector('select'); sl.value = f; sl.onchange = () => { f = +sl.value; pxSom('toque'); ver(); }; ver();
  };
  const falacias = c => { c.innerHTML = '<p class="ins-n">Lê a pergunta de cada uma. Se a resposta te fizer desconfiar, é essa.</p>' + FALA.map(x => '<details class="ins-d"><summary>' + x[0] + pxIco('baixo', 18) + '</summary><p>' + x[1] + '</p><p class="ins-ex">' + x[2] + '</p><p><b>Pergunta para a apanhar:</b> ' + x[3] + '</p></details>').join(''); };
  INSTR.separa(el, [['Testar', testar], ['Falácias', falacias]]);
};
