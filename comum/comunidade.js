/* PRONEX · comunidade.js (9.0) — o que a própria PRONEX publica, para haver sempre alguma coisa a que responder.
   Muda sozinho: um desafio por semana, uma pergunta por dia, uma dica por dia e um vídeo por dia. Não fica guardado em lado nenhum
   e aparece sempre com o nome PRONEX: nunca se faz passar por uma pessoa.
   Para juntar: acrescentar uma linha. A ordem não importa. */
(function (g) {
  'use strict';
  // [título, o que se faz, peça]
  var DESAFIOS = [
    ['Um cartaz com duas cores', 'Escolhe só duas e faz um cartaz para um concerto que não existe.', 'design'], ['Trinta segundos de vídeo', 'Conta uma ida ao café sem ninguém falar.', 'video'], ['Um objeto da tua secretária em 3D', 'Modela-o e mostra o resultado de dois lados.', 'modelacao3d'], ['A mesma foto, três luzes', 'Fotografa o mesmo sítio de manhã, à tarde e à noite.', 'foto'],
    ['O logótipo da tua turma ideal', 'Um símbolo que se perceba em tamanho pequeno.', 'design'], ['Um programa com menos de 20 linhas', 'Que resolva uma coisa chata do teu dia.', 'python'], ['O som de um lugar', 'Grava um minuto num sítio e faz-nos adivinhar onde é.', 'som'], ['Um conto com cem palavras', 'Nem mais uma. A última frase tem de mudar tudo.', 'texto'],
    ['Desenha com a mão que não usas', 'Dez minutos, sem borracha.', 'desenho'], ['A capa de um disco inventado', 'Inventa a banda, o nome e a capa.', 'design'], ['Um resumo numa folha', 'Uma matéria inteira numa página que outra pessoa perceba.', 'ficha'], ['O pior site do mundo', 'Faz de propósito um site horrível e explica o que está mal.', 'pagina_unica'],
    ['Um travelling caseiro', 'Um plano em movimento com o que tiveres em casa.', 'video'], ['Uma sala em perspetiva', 'Desenha o teu quarto com um ponto de fuga.', 'desenho'], ['Explica a um miúdo de oito anos', 'Escolhe um conceito difícil e explica-o em três frases.', 'ideia'], ['Antes e depois', 'Pega num trabalho antigo e refá-lo com o que sabes hoje.', 'renovar']
  ];
  var PERGUNTAS = [
    'Que matéria te custou mais este ano, e o que te ajudou?', 'Qual foi o último trabalho que te deu gosto fazer?', 'Estudas melhor com música ou em silêncio?', 'Que programa não consegues largar?', 'O que gostavas de saber fazer daqui a um ano?', 'Que conselho davas a quem entra agora no teu curso?', 'Qual foi o melhor erro que já cometeste num trabalho?', 'Que curso ou profissão te anda na cabeça?',
    'Mostra a tua secretária como está agora.', 'Que professor te fez gostar de uma matéria?', 'Preferes trabalhar sozinho ou em equipa?', 'Qual é a tua melhor maneira de decorar datas e nomes?', 'Que filme, livro ou jogo te ensinou alguma coisa a sério?', 'O que fazes quando não te sai nenhuma ideia?', 'Quanto tempo aguentas a estudar sem olhar para o telemóvel?', 'Que trabalho de outra pessoa gostavas de ter feito?',
    'Qual é a ferramenta gratuita que recomendas a toda a gente?', 'O que é que a escola devia ensinar e não ensina?', 'Qual foi o teu primeiro projeto?', 'O que te deixa mais nervoso antes de um teste?', 'Que sítio perto de ti merecia um bom vídeo?', 'Estudas com antecedência ou na véspera? Sê sincero.', 'Que palavra explicas mal, mas usas sempre?', 'Do que tens mais orgulho este mês?', 'Que tema gostavas de ver nas aulas da PRONEX?', 'Qual é o melhor sítio para estudar perto de ti?', 'O que mudavas no teu último trabalho?', 'Que pergunta nunca tiveste coragem de fazer numa aula?'
  ];
  var DICAS = [
    ['Fecha o caderno e escreve o que te lembras', 'Tentar lembrar fixa mais do que voltar a ler.', 'cartoes'], ['Espaça o estudo', 'Quatro dias de meia hora valem mais do que uma tarde inteira.', 'calendario'], ['Grava sempre dois minutos a mais', 'O corte agradece: ficas com margem antes e depois de cada plano.', 'video'], ['Mostra o trabalho a meio', 'É mais fácil mudar um esboço do que um trabalho acabado.', 'degraus'],
    ['Um tipo de letra chega', 'Muda o tamanho e o peso antes de juntares outro.', 'texto'], ['Lê a pergunta duas vezes', 'Metade dos erros de um teste estão no enunciado, não na matéria.', 'lupa'], ['Guarda versões com número', 'Trabalho 1, 2, 3. Nunca «final final agora é que é».', 'renovar'], ['Dorme antes do teste', 'É a dormir que o cérebro arruma o que estudaste.', 'nuvem'],
    ['Escreve o preço antes de começar', 'Combina o que está incluído, o prazo e quantas alterações.', 'etiqueta'], ['Luz de lado', 'Dá volume a quase tudo. De frente, tudo fica plano.', 'foto'], ['Explica em voz alta', 'Se te engasgas, é aí que ainda não percebeste.', 'som'], ['Começa pelo mais difícil', 'A cabeça está mais fresca nos primeiros vinte minutos.', 'alvo'],
    ['Dá nome às camadas', 'Daqui a um mês és tu quem vai procurar.', 'design'], ['Faz as contas ao contrário', 'Em Matemática, substitui o resultado no enunciado e vê se bate certo.', 'calculadora']
  ];
  var VIDEOS = [['mat', 'Matemática'], ['psicologia', 'Psicologia'], ['modelacao3d', 'Modelação 3D'], ['hca', 'História da Cultura e das Artes'], ['python', 'Python'], ['filosofia', 'Filosofia'], ['desenho', 'Desenho A'], ['portugues', 'Português'], ['ingles', 'Inglês'], ['teologia', 'EMR']];
  // o dia e a semana na hora de Portugal, para toda a gente ver o mesmo
  var dia = function () { var p = new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Lisbon' }).format(new Date()).split('-'); return Math.floor(Date.UTC(+p[0], p[1] - 1, +p[2]) / 864e5); };
  var de = function (l, n, passo) { return l[(n * passo) % l.length]; };
  g.pxComunidade = {
    DESAFIOS: DESAFIOS, PERGUNTAS: PERGUNTAS, DICAS: DICAS,
    hoje: function () { var d = dia(), s = Math.floor((d + 3) / 7), x = de(DESAFIOS, s, 5), t = de(DICAS, d, 3), v = de(VIDEOS, d, 3); return { desafio: { titulo: x[0], texto: x[1], peca: x[2], fim: 7 - ((d + 3) % 7) }, pergunta: de(PERGUNTAS, d, 5), dica: { titulo: t[0], texto: t[1], peca: t[2] }, video: { id: v[0], nome: v[1] } }; }
  };
})(window);
