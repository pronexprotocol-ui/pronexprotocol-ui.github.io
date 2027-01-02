/* PRONEX · site/novidades.js — o que mudou na app, versão a versão, para a página «O que há de novo».
   Cada versão grande: [número, data, título em português e em inglês, pontos]. Diz-se o que a pessoa passa a poder fazer, nunca como foi feito. A mais recente vem primeiro.
   O metodo.mjs não deixa enviar uma versão nova (X.Y.0) que não esteja aqui. */
'use strict';
const t = (pt, en) => ({ pt, en });
module.exports = [
  ['9.17', '2027-01', t('O site da PRONEX tem outra cara', 'A new look for the PRONEX site'), [
    t('O Início mostra logo os sites que já fiz, com o problema de cada um e o que mudou.', 'The home page now leads with sites I have made, the problem behind each one and what changed.'),
    t('Os preços estão numa lista que se lê de uma vez.', 'Prices are in a list you can take in at a glance.'),
    t('Se já usas a app neste aparelho, o menu continua igual.', 'If you already use the app on this device, your menu stays the same.')]],
  ['9.16', '2027-01', t('Vídeos refeitos e exercícios que explicam melhor', 'Remade videos and exercises that explain more'), [
    t('Mais 338 exercícios e 840 explicações escritas de novo. Cada treino começa pelo mais fácil e diz-te sempre porquê, também quando acertas.', '338 new exercises and 840 rewritten explanations. Each practice session starts with the easiest ones and always tells you why, even when you get it right.'),
    t('Podes parar um treino a meio e continuar noutro dia, no mesmo sítio.', 'You can stop a session halfway and pick it up another day, right where you left off.'),
    t('Em Python vês o programa inteiro enquanto escreves e, no telemóvel, tens uma fila com os sinais que custam a encontrar no teclado.', 'In Python you can see your whole program as you type and, on your phone, a row of keys with the symbols that are hard to find on the keyboard.'),
    t('No fim de 83 aulas vês onde a mesma ideia volta a aparecer, noutra matéria.', 'At the end of 83 lessons you can see where the same idea comes up again in another subject.'),
    t('A pesquisa aceita uma letra errada e procura também dentro das aulas.', 'Search forgives a typo and also looks inside the lessons.'),
    t('Em Trabalhos, a área e a ordem que escolhes ficam guardadas, e cada proposta mostra uma peça do portefólio de quem a fez.', 'In Jobs, your chosen area and sorting are remembered, and each proposal shows a portfolio piece by its author.')]],
  ['9.15', '2027-01', t('O Nex responde a mais perguntas', 'Nex answers more questions'), [
    t('O tutor da app explica mais matéria e mostra a regra, sem te dar a frase feita.', 'The in-app tutor covers more ground and shows you the rule instead of handing you the sentence.'),
    t('Há uma só página de privacidade para toda a PRONEX.', 'There is a single privacy page for the whole of PRONEX.')]],
  ['9.14', '2026-12', t('Conversas e sessões de estudo mais protegidas', 'Safer conversations and study sessions'), [
    t('Podes bloquear uma pessoa em toda a PRONEX, mesmo com um trabalho a decorrer.', 'You can block someone across the whole of PRONEX, even with a job in progress.'),
    t('O sítio de uma sessão de estudo só o vê quem se inscreveu.', 'Only people who signed up can see where a study session takes place.')]],
  ['9.13', '2026-12', t('Uma só caixa de mensagens', 'One single inbox'), [
    t('Pessoas, trabalhos, grupos e conversas abertas ficam no mesmo sítio.', 'People, jobs, groups and open chats all live in one place.'),
    t('Crias um grupo de estudo, convidas os colegas com um código e o mesmo relógio conta para todos.', 'Create a study group, invite classmates with a code and share the same timer.')]],
  ['9.12', '2026-12', t('Todas as aulas com esquema', 'A diagram in every lesson'), [
    t('Cada aula tem um desenho que mostra como as ideias se ligam. Podes tapar os nomes e treinar de memória.', 'Each lesson has a diagram showing how ideas connect. Hide the labels to test your memory.'),
    t('Quem quer saber mais abre «Aprofundar»: outro exemplo e o que foge à regra.', 'If you want more, open “Go deeper”: another example and the exceptions to the rule.')]],
  ['9.10', '2026-12', t('Casos reais em cada matéria', 'Real cases in every subject'), [
    t('Trinta situações por matéria em que tens de decidir, em vez de repetir uma definição.', 'Thirty situations per subject where you have to make a decision instead of repeating a definition.')]],
  ['9.9', '2026-12', t('Responder a tocar na figura', 'Answer by tapping the picture'), [
    t('Tocas na zona certa do cérebro, do neurónio ou de um desenho.', 'Tap the right area of the brain, the neuron or a drawing.')]],
  ['9.8', '2026-12', t('Prova simulada', 'Mock exam'), [
    t('Uma prova de História da Cultura e das Artes com a estrutura do exame. As respostas só se veem depois de a entregares.', 'A History of Culture and the Arts paper with the structure of the national exam. Answers appear only after you hand it in.')]],
  ['9.7', '2026-12', t('Obras de arte, textos e estudos nos exercícios', 'Artworks, texts and studies in exercises'), [
    t('Quadros inteiros, textos de filósofos e estudos verdadeiros com gráficos.', 'Whole paintings, texts by philosophers and real studies with charts.')]],
  ['9.6', '2026-12', t('Trabalhos com dois lados', 'Jobs with two sides'), [
    t('«Preciso de alguém» e «Quero fazer»: em cada um vês só o que te interessa.', '“I need someone” and “I want to do it”: each side shows only what matters to you.'),
    t('Sem internet, continuas a ver o que já lá estava, com a hora da última vez.', 'Without internet you still see what was there, with the time it was last updated.')]]
];
