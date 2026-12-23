/* PRONEX · comum/sugestoes.js (8.0)
   As ideias do dia: «Porque não treinares um pouco para o exame?», «Porque não fazeres um logótipo?».
   Um só ficheiro para dois sítios:
     · o Início da app escolhe daqui a sugestão que aparece à pessoa (pronex_study/js/sugestoes.js);
     · a tarefa dos lembretes escolhe daqui o texto do aviso no telemóvel (.github/pronex/lembretes.mjs).
   Cada ideia: id (nunca muda: é por ele que se sabe o que a pessoa já viu), quer (os objetivos a que serve), t (pergunta), p (uma frase com o que custa
   ou o que se ganha), b (o botão), faz (ação dentro da app) ou vai (endereço a partir da raiz do site). {m} é o nome da matéria que a pessoa anda a estudar. */
(function (raiz) {
  'use strict';
  // o que a pessoa pode querer da app; a ordem é a que aparece no ecrã
  var OBJETIVOS = [
    { id: 'exames', ic: 'prova', n: 'Preparar os exames nacionais', d: 'Treino por tema até ao dia da prova' },
    { id: 'notas', ic: 'subida', n: 'Subir as notas da escola', d: 'A matéria deste ano, explicada e praticada' },
    { id: 'curso', ic: 'livro', n: 'Preparar-me para a universidade', d: 'Exercícios mais exigentes e casos reais' },
    { id: 'trabalhos', ic: 'trabalhos', n: 'Fazer trabalhos e ganhar experiência', d: 'Pedidos de design, vídeo, 3D e programação' },
    { id: 'portefolio', ic: 'imagem', n: 'Construir um portefólio', d: 'Projetos teus para mostrar a uma escola ou a uma empresa' },
    { id: 'gosto', ic: 'curioso', n: 'Aprender por gosto', d: 'Um bocadinho de cada vez, sem pressa' }
  ];
  var IDEIAS = [
    { id: 'exame-treino', quer: ['exames'], t: 'Porque não treinares um pouco para o exame de {m}?', p: 'Dez perguntas levam cerca de oito minutos.', b: 'Fazer dez perguntas', faz: 'teste' },
    { id: 'exame-erros', quer: ['exames', 'notas'], t: 'Porque não voltares ao que erraste em {m}?', p: 'O que se corrige hoje já não falha no dia da prova.', b: 'Rever os erros', faz: 'rever', so: 'rever' },
    { id: 'exame-desafio', quer: ['exames', 'curso'], t: 'Consegues resolver este caso de {m}?', p: 'Uma situação real, quatro respostas e a explicação de cada uma.', b: 'Ver o caso', faz: 'desafios' },
    { id: 'notas-aula', quer: ['notas', 'exames'], t: 'Porque não adiantares a próxima aula de {m}?', p: 'São uns minutos de leitura. Amanhã, na escola, já não é novidade.', b: 'Abrir a aula', faz: 'aula' },
    { id: 'notas-cartoes', quer: ['notas', 'exames'], t: 'Tens cinco minutos para os cartões de {m}?', p: 'É a maneira mais rápida de não esqueceres o que já estudaste.', b: 'Abrir os cartões', faz: 'cartoes' },
    { id: 'curso-caso', quer: ['curso'], t: 'Porque não resolveres um caso como os da universidade?', p: 'Os casos de {m} pedem que decidas, e não só que te lembres.', b: 'Escolher um caso', faz: 'desafios' },
    { id: 'curso-aula', quer: ['curso', 'gosto'], t: 'Porque não leres hoje uma aula mais exigente de {m}?', p: 'Escolhe um tópico que ainda não abriste.', b: 'Ver os tópicos', faz: 'aprender' },
    { id: 'curso-duvida', quer: ['curso', 'notas'], t: 'Porque não explicares uma matéria a alguém?', p: 'Há dúvidas à espera de resposta. Explicar é a melhor forma de confirmar que percebeste.', b: 'Ver as dúvidas', vai: 'pronex_link/#estudo' },
    { id: 'logotipo', quer: ['trabalhos', 'portefolio'], t: 'Porque não fazeres um logótipo?', p: 'Escolhe um pedido aberto ou inventa uma marca. Uma ideia e duas versões chegam.', b: 'Ver pedidos de design', vai: 'pronex_link/#pedidos' },
    { id: 'video', quer: ['trabalhos', 'portefolio'], t: 'Porque não montares um vídeo de trinta segundos?', p: 'Três planos, um som e um corte bem feito já são um trabalho para mostrar.', b: 'Ver pedidos de vídeo', vai: 'pronex_link/#pedidos' },
    { id: 'cartaz', quer: ['trabalhos', 'portefolio'], t: 'Porque não desenhares um cartaz para a tua escola?', p: 'Há sempre um evento a precisar de um. Depois junta-o ao teu portefólio.', b: 'Abrir o portefólio', vai: 'pronex_link/#perfil' },
    { id: 'modelo3d', quer: ['portefolio', 'gosto'], t: 'Porque não modelares um objeto da tua secretária?', p: 'Um copo, um candeeiro, uma caixa. As tarefas do Blender mostram por onde começar.', b: 'Ver Modelação 3D', vai: 'pronex_study/#disciplina/modelacao3d' },
    { id: 'programa', quer: ['portefolio', 'gosto'], t: 'Porque não escreveres um programa pequeno?', p: 'Dez linhas de Python chegam para fazer um que te poupe trabalho.', b: 'Ver Python', vai: 'pronex_study/#disciplina/python' },
    { id: 'pedido', quer: ['trabalhos'], t: 'Porque não te propores a um pedido?', p: 'Há pessoas à espera de ajuda. Uma proposta curta e honesta chega para começar.', b: 'Ver pedidos abertos', vai: 'pronex_link/#pedidos' },
    { id: 'perfil', quer: ['trabalhos', 'portefolio'], t: 'Porque não pores um trabalho teu no portefólio?', p: 'Quem pede um trabalho quer ver primeiro o que já fizeste.', b: 'Abrir o portefólio', vai: 'pronex_link/#perfil' },
    { id: 'foto', quer: ['portefolio', 'gosto'], t: 'Porque não saíres para fazer cinco fotografias?', p: 'Escolhe só uma coisa (portas, sombras, mãos) e procura-a em todo o lado.', b: 'Guardar no portefólio', vai: 'pronex_link/#perfil' },
    { id: 'gosto-caso', quer: ['gosto', 'notas'], t: 'Tens curiosidade para um caso de {m}?', p: 'Um minuto para ler, um palpite e uma boa explicação.', b: 'Ver o caso', faz: 'desafios' },
    { id: 'gosto-outra', quer: ['gosto'], t: 'Porque não espreitares uma matéria que nunca estudaste?', p: 'A que tens agora fica guardada, com tudo o que já fizeste.', b: 'Ver as matérias', faz: 'materias' },
    { id: 'hca', quer: ['gosto', 'curso', 'portefolio'], t: 'Porque não descobrires a história por trás de uma obra?', p: 'História da Cultura e das Artes explica o que se vê e porque foi feito assim.', b: 'Ver a matéria', vai: 'pronex_study/#disciplina/hca' },
    { id: 'ajudar-app', quer: ['trabalhos', 'gosto', 'portefolio', 'notas'], t: 'Porque não ajudares a melhorar a PRONEX?', p: 'Encontraste uma pergunta confusa ou uma ideia melhor? Diz-nos e mudamos.', b: 'Escrever uma ideia', faz: 'ideia' }
  ];
  function texto(s, m) { return String(s).replace(/\{m\}/g, m || 'Matemática'); }
  /* a ordem das ideias para uma pessoa: primeiro as que servem os objetivos dela, depois as que há mais tempo não vê.
     o = { quer: [ids], vistas: { id: data }, tem: { rever: n }, dia: número do dia } */
  function ordenar(o) {
    var quer = o.quer && o.quer.length ? o.quer : ['notas', 'gosto'], v = o.vistas || {}, tem = o.tem || {}, dia = o.dia || Math.floor(Date.now() / 864e5);
    return IDEIAS.filter(function (i) { return (!i.so || tem[i.so]) && i.quer.some(function (q) { return quer.indexOf(q) >= 0; }); }).map(function (i, k) {
      var serve = i.quer.indexOf(quer[dia % quer.length]) >= 0 ? 6 : 0, ha = v[i.id] ? Math.min(14, (Date.now() - v[i.id]) / 864e5) : 14, roda = ((k * 7 + dia * 5) % 11) / 11;
      return { i: i, p: serve + ha * .5 + roda + (i.so ? 3 : 0) };
    }).sort(function (a, b) { return b.p - a.p; }).map(function (x) { return x.i; });
  }
  var API = { OBJETIVOS: OBJETIVOS, IDEIAS: IDEIAS, ordenar: ordenar, texto: texto };
  if (typeof module !== 'undefined' && module.exports) module.exports = API; else raiz.pxIdeias = API;
})(typeof window !== 'undefined' ? window : globalThis);
