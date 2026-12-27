# O que se analisou e melhorou na 9.4 (27-12-2026)

Pedido do Kaizer de 27-12-2026, 11:12: «Tem butoes que não estão a funcionar, as animações estão muito travadas, tens que melhorar a animação que acontece mediante o nosso scrollar, o fundo das legendas está um pouco estranho, quero algo mais bem feito, analisa o código inteiro e quero muitas melhorias em tudo!»

Como se procurou: um programa tocou em todos os botões de todos os ecrãs, um a um, com toque verdadeiro (telemóvel e computador, claro e escuro), e outro mediu quantas imagens por segundo cada ecrã consegue num telemóvel quatro vezes mais lento do que o computador. Os dois ficam nos testes.

## Botões que não respondiam
1. **O toque perdia-se quando chegavam dados da rede.** Um ecrã volta a desenhar-se sempre que chega uma mensagem, um voto ou um ponto. Com o dedo em cima do botão, o botão era trocado por outro igual a meio do toque e nada acontecia. Agora o desenho espera que o dedo levante (`pxSossego`, em `comum/pronex.js`). Vale em todos os ecrãs de Estudar, Trabalhos e Comunidade.
2. Ranking: «Falta alguém para competir contigo?» chamava uma função que não existia. Abre o código QR.
3. Primeira vez em Estudar, ecrã de instalar: o texto e «Continuar aqui» estavam quase da cor do fundo. Leem-se.
4. Primeira vez em Estudar: depois de instalar, um só botão, «Continuar».
5. Regras de Estudar: «Aceitar e continuar» ficava apagado sem explicar porquê. Agora responde sempre, diz o que falta e marca a caixa em falta.
6. Regras de Estudar: Termos, Privacidade e Regras saíram de dentro da frase e têm uma linha própria, com altura para o dedo.
7. Nex, comentários, mensagens, perguntas e tarefas: enviar sem ter escrito nada não fazia nada. Agora a caixa fica pronta a escrever e abana uma vez.
8. Entrada em Trabalhos: o aviso leva ao campo que falta e desaparece quando se corrige.
9. Site: se a rede falhasse quando se tocava em procurar ou num vídeo, esse botão ficava avariado até recarregar. Agora avisa e o toque seguinte funciona.
10. Site: o que a pesquisa, o vídeo e a volta guiada precisam desce antes de ser pedido. Abrem no momento.

## Animações travadas
11. **O Nex ocupava o telemóvel todo.** Desenhava-se na mesma linha de trabalho que a página, 60 vezes por segundo. Passou para uma linha só dele (`Worker`): a página fica livre.
12. O desenho do Nex ficou cerca de oito vezes mais leve: 57 recortes por imagem em vez de 167, e o corpo e a cabeça guardam-se entre movimentos. O desenho é igual: 0,00 % de diferença.
13. Medido num telemóvel lento, com o ecrã parado: Início de 11 para 60 imagens por segundo, Aprender de 9 para 60, Comunidade de 10 para 60.
14. Parado, o Nex respira e olha com pausas verdadeiras, e o ciclo passou de repetido a contínuo.
15. A barra de cima recolhia mudando de altura, e a página refazia contas a meio do deslizar. Agora são duas placas e a de baixo recolhe para trás da de cima.
16. A corrida contra o Nex anda por posição, sem refazer o ecrã em cada passo.
17. As barras de espera deixaram o degradê a correr: pulsam.
18. Um desenho novo já não interrompe o deslizar: espera que a página pare.
19. O Nex deixa de se desenhar assim que sai do ecrã, também no telemóvel. Antes continuava, tapado pelo menu.
20. Saiu um vigia que olhava para todas as mudanças de Estudar e Trabalhos para uma animação que nunca chegava a aparecer.

## O que mexe ao deslizar
21. **A cena do Início foi refeita.** Tem 87 imagens em vez de 44 (22 no telemóvel): o comando monta-se e entra na página sem saltos.
22. O movimento persegue o dedo com suavidade. Um gesto rápido já não salta de uma imagem para outra.
23. As imagens preparam-se fora da linha principal, por ordem de utilidade, e só as que estão perto.
24. Medido no mesmo telemóvel lento e sem placa gráfica, a cena passou de 15 a 33 imagens por segundo para 42 a 53. O resto da página anda a 60.
25. As três frases da cena seguem o dedo: uma sai por cima antes de a seguinte entrar por baixo. Antes sobrepunham-se.
26. No telemóvel, a peça da cena ficou um quinto maior e mais nítida.
27. O comando que roda, em Modelação 3D, passou de 36 para 108 imagens. Roda ao ritmo do tempo e guarda o balanço do dedo.
28. Em todas as páginas do site, os títulos, os cartões, o vídeo, os trabalhos e as perguntas sobem e crescem com o deslizar. É a placa gráfica que o faz, sem código.
29. As peças 3D dos cartões crescem e endireitam-se um pouco depois do cartão.
30. No rodapé, o nome PRONEX sobe por trás da linha.
31. Em Estudar e Trabalhos, os cartões entram com o mesmo movimento, mais discreto.
32. Nada fica invisível à espera: só muda o sítio e o tamanho. Com «Reduzir movimento» fica tudo parado.
33. Em ligações 2G e 3G ou com poupança de dados, a cena desce só quando se começa a deslizar.

## Legendas e vídeo
34. **O fundo das legendas é novo:** uma placa azul-noite sólida, de cantos redondos, à medida do texto, em vez das faixas cinzentas do navegador.
35. As palavras acendem-se ao ritmo da voz.
36. As frases partem-se onde se respira, em duas linhas equilibradas, e nunca saem da imagem.
37. Ligar ou desligar as legendas fica guardado neste aparelho.
38. No telemóvel, os botões do vídeo cabem numa linha: parar, som, legendas e «Passar à frente».
39. Quando o vídeo começa sem som, o botão diz «Som» e destaca-se.

## Código e testes
40. Ensaio novo `toques.mjs`: põe o dedo num botão, faz chegar dados, levanta o dedo e confirma que contou. Procura também chamadas a funções que não existem. Na 9.3 falhava em cinco pontos.
41. Ensaio novo `movimento.mjs`: imagens todas presentes, peças direitas no fim, cena desenhada, Nex fora da linha principal, legendas dentro da imagem, primeira entrada legível.
42. O gerador de ícones já não apaga o nome PRONEX desenhado com a letra do logótipo.

## Por decidir (depende do Kaizer)
- A data de fim da oferta de 30 %.
- Se quer gravar ele a voz dos vídeos.
