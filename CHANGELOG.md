# Site PRONEX · histórico de alterações

Cada versão publicada tem uma etiqueta no GitHub (`site-v1.0`, `site-v2.0`…), para se poder voltar atrás.
As secções da app (Study, em `pronex_study/`, e Freelancer, em `pronex_link/`) têm o seu próprio histórico.

## site-v9.16.1 · POR-PUBLICAR · Mensagens inteiras, Modo foco que acaba mesmo e plano até ao teste em todas as matérias (Study 9.16.1, Freelancer 9.16.1)
Segue a lista das 200 coisas (pontos 227, 232 e 315; 214 em parte). Não precisa de regras novas do servidor.
- **Conversas, no telemóvel:** uma mensagem seguida da mesma pessoa aparecia cortada e fora do sítio. A classe `seg` era a mesma das filas de separadores; passa a `segue`. A conversa abre mesmo na última mensagem (faltavam 22 píxeis, no telemóvel e no computador). Em Mensagens, os títulos já não saltam um nível.
- **Modo foco:** com a folha fechada, o tempo nunca acabava nem avisava. Agora acaba, conta a sessão e diz quantos exercícios se fizeram. Escolhe-se antes o que se vai praticar e abre-se logo. «Parar» só aparece depois de começar.
- **«Ver o plano»** até ao teste existe nas dez matérias (só havia em Matemática): três tópicos por dia, no máximo, e um teste no último.
- **Calcular o preço,** no telemóvel: as seis opções veem-se todas, com o preço à direita, sem o botão tapar nenhuma.
- O lembrete para adiantar uma aula dizia «Amanhã, na escola», mesmo em férias e ao fim de semana.
- **Ensaio:** `foco.mjs`, que falhava em todos estes pontos antes das correções.
- **Dados:** nada muda de nome nem sai. `x11-focus` continua igual.

## site-v9.16 · 02-01-2027 · Vídeos sem falhas, exercícios que ensinam mais e textos revistos (Study 9.16.0, Freelancer 9.16.0)
Segue a lista das 200 coisas (pontos 201, 202, 204 a 206, 209 a 212, 215 a 217, 220 a 223, 225, 230, 234 a 239, 261 a 269, 271, 272, 275, 283 a 285, 289 a 301, 305, 307 a 312, 314, 316, 317, 320 a 335, 337, 338, 346, 364 a 366, 368 a 370, 372, 375, 382, 383, 385, 386, 389, 390 e 392 a 395). Não precisa de regras novas do servidor.
- **Vídeos.** As quatro apresentações, em português e em inglês, deitadas e ao alto, as versões curtas e os vídeos das matérias foram gravados outra vez. O que falhava: objetos que apareciam e desapareciam de uma imagem para a outra (o livro na mão do Nex, os cartões, o cursor, os contornos), peças 3D a meio transparentes enquanto a mala e o livro se abriam, o comando de jogos a rodar aos saltos, ecrãs de versões antigas da app com os contornos fora do sítio, a passagem às faixas entre cenas e cores um pouco diferentes conforme o aparelho. `SALTOS=1` no `filma-apresenta.mjs` procura agora esses defeitos em cada imagem, e `ecras.mjs` fotografa a app e mede onde está cada coisa (`alvos.json`).
- **Exercícios.** Mais 338, para cada tópico ter perguntas fáceis, médias e difíceis, e 840 explicações escritas de novo. Mais de cinquenta perguntas que só se percebiam com o livro à frente dizem agora tudo o que é preciso para responder. Um treino começa pelo mais fácil. A explicação vê-se sempre, também quando se acerta. A cada sete exercícios há uma pausa: quem para continua no mesmo sítio noutro dia. Há um treino misturado. O que se errou volta também ao fim de 35 dias. Antes de ler uma aula pode escrever-se o que já se sabe, e no exemplo resolvido o último passo é de quem estuda.
- **Python:** o editor de código é outra vez um editor. Mostrava três linhas, com uma letra que não era de largura fixa; agora tem entre 8 e 22 linhas, cresce com o que se escreve, mantém o avanço ao mudar de linha (e avança depois de «:») e, no telemóvel, traz uma fila com os sinais que custam a encontrar no teclado. A solução lê-se sem linhas partidas.
- **Perguntas compridas** (298, com mais de 200 letras) leem-se como texto, e não como um título de dezasseis linhas. No computador, o que está em cada número de uma figura aparecia por cima da pergunta e deixava a zona certa fora do ecrã: está agora por baixo. Ensaio: `tipos.mjs`, que abre cada tipo de pergunta de cada matéria, antes e depois de responder.
- **Praticar** tem endereço próprio para cada separador (`#praticar/jogar`, `/missoes`, `/semana`, `/teste`). «Um minuto» e «Liga os pares» jogam-se também sem tempo.
- **Pesquisa:** aceita uma letra errada, procura dentro do texto das aulas (`disc/aulas_palavras.json`), mostra primeiro a matéria em uso e encontra as definições pelo nome que as pessoas lhes dão.
- **Uma só fila** de botões antes da lista, em Praticar, Dúvidas, Pessoas e Pedidos abertos, com «Filtrar» no fim. «Perguntar» tem uma fila igual dos dois lados: ao Nex, às pessoas e sessões de estudo (endereço novo: `/pronex_link/#estudo-sessoes`). O painel de Praticar é mais baixo. As conversas abertas estão juntas, com um só título. «Ajuda com matéria» só se escolhe para matérias; um pedido antigo de outra área deixa de mostrar essa etiqueta, e o que está guardado não muda. Ensaio: `filas.mjs`.
- Corrigido: os botões pequenos com ícone e texto («Ajudou», «Ligar», «Publicar uma vaga») ficavam num círculo, com o texto de fora.
- **Trabalhos e Comunidade:** a área e a ordem escolhidas ficam guardadas; o próprio pedido só aparece em «Os meus»; cada proposta mostra uma peça do portefólio; um pedido parado diz o que se pode fazer; nos grupos responde-se a uma mensagem certa; uma conversa pode ficar sem avisos; prazos, reuniões e sessões de estudo vão para o calendário.
- **Textos:** «Praticar» em vez de «Treinar», como no menu, e «aparelho» em vez de «dispositivo», nas duas apps e no site. `palavras.mjs` procura, em cada versão, as palavras que a `ESCRITA.md` diz para não usar.
- **Site:** página nova «O que há de novo» (`novidades.html`, textos em `site/novidades.js`); cada página tem o seu nome quando se partilha, uma descrição própria nos guias, o caminho até ela para os motores de pesquisa e a data em que mudou no mapa do site. A peça 3D que roda descarrega uma imagem ao abrir e as outras só quando está à vista. O rodapé ocupa metade do que ocupava, as condições estão em duas colunas no computador e, em «Calcular o preço», os cartões têm os nomes na mesma linha. No tema escuro, «Ver», «Falar connosco» e «Abrir a app» eram escuros sobre fundo escuro e não se viam; `testes.js` passa a recusar um botão que não se distinga do fundo.
- **Mais arrumado:** numa aula, no telemóvel, «O que vais ler nesta aula» leva a cada parte; no fim de 83 aulas, «Também aparece em…» leva à mesma ideia noutra matéria (`_aulas/ligacoes.txt`); o Histórico cabe no ecrã sem deslizar para o lado; as duas metades de «Perguntar» têm a mesma cor; a Liga Bronze tem a cor da medalha; cada figura quer dizer uma só coisa.
- **Ensaios:** `menu.mjs` abre cada endereço do menu vindo de fora e ao recarregar; `validar-conteudo.mjs` recusa perguntas que remetem para um livro, explicações curtas de mais e tópicos sem perguntas fáceis, difíceis ou de escrever. `PONTOS.md` foi revisto.
- **Teclado e contraste:** «Saltar para o conteúdo» em Estudar e em Trabalhos; contornos no alto contraste do Windows; letra maior no menu de baixo (12 a 13 px); a ordem dos títulos nos guias.
- O Nex larga o que tem na mão aos poucos quando muda de gesto (`larga`, em `kz/motor.js`).
- **Dados:** nada muda de nome nem sai. Entram `x916-certeza`, `x916-meio`, `x916-ult`, `x916-antes`, `pl-mudas` e `pl-filtros`, guardados só no aparelho.

## site-v9.15 · 01-01-2027 · o Nex acerta mais e uma só página de privacidade (Study 9.15.0, Freelancer 9.15.0)
Pontos 218, 219, 241 a 259, 302, 303 e 361 da segunda lista. Não precisa de regras novas do servidor.
- **Uma só página de privacidade** (`pronex_study/legal/privacidade.html`, versão 2.0) para a conta, Estudar, Trabalhos, Comunidade, mensagens e avisos, com as partes por assunto. Os termos (2.0), as regras da comunidade (2.0) e as licenças (1.5) têm o mesmo desenho (`legal.css`, `legal.js`). A política que havia dentro de Trabalhos saiu: o botão abre esta. Quem aceitou a versão 1.4 não volta a ser perguntado (`LEGAL.ok`).
- **Apagar a conta** em Estudar apaga também o perfil de Trabalhos e o que lá é só da pessoa. Com trabalhos a decorrer, a app pede primeiro para os acabar ou cancelar. A limpeza diária acaba o que ficar a meio.
- **O Nex** tem respostas escritas (`js/nex-mais.js`, que se descarrega na primeira pergunta): 52 dúvidas da língua, 40 pares de palavras inglesas, 34 primeiros passos e 27 avarias de Blender, Python e Desenho, 74 autores, contas com passos (frações, descontos, IVA, percentagens, equações do 1.º e do 2.º grau, desvio padrão, moda) e palavras soltas com o dicionário da app. Não traduz nem corrige frases: diz porquê e mostra a regra. O que falha procura-se também nos casos reais.
- **Contactos de apoio:** entrou a linha 1411, em Estudar e em Trabalhos.
- **Fim de um treino:** «Acertaste 5 de 13», com o que falhou. Abaixo de 60 % não há estrelas. O gesto do Nex numa resposta errada explica em vez de festejar.
- Os dados de quem usa ficam como estavam: nenhuma chave, campo ou coleção mudou de nome. Entra a coleção `contasapagadas` (só o dia em que uma conta foi apagada).
- Ensaios: `nex.mjs` passou de 215 para 281 perguntas; `treino.mjs` confirma que o resultado bate certo com as respostas.

## site-v9.14 · 31-12-2026 · conversas, bloqueios e sessões de estudo mais protegidos (Study 9.14.0, Freelancer 9.14.0)
Pontos 348 a 354, 356, 358, 359, 360 e 362 da segunda lista. Traz regras novas do servidor, que se publicam depois da app: até lá, a 9.14 porta-se como a 9.13 no que depende delas (`Nuvem.regras14()`).
- **Bloquear conta logo.** Já se pode bloquear alguém com um trabalho a decorrer: as mensagens param, o trabalho não acaba sozinho e a moderação recebe um aviso para ajudar. A lista é uma só, para Estudar e para Trabalhos; as duas que havia juntam-se, sem desbloquear ninguém.
- **Sessões de estudo.** O sítio certo e os nomes de quem vai só os vê quem se inscreveu e quem a marcou. Os outros veem quantos lugares sobram. As sessões já marcadas passam para o formato novo na limpeza diária.
- **Ligações.** Das outras pessoas vê-se quantas ligações têm, e não com quem. «Ligações em comum» deixou de contar nas sugestões.
- **Conversas.** Quem apaga a conta leva só as suas mensagens. Quando uma conversa é denunciada, as últimas 20 mensagens ficam guardadas para a moderação.
- **Moderação.** As denúncias de Estudar aparecem no mesmo painel das de Trabalhos, juntas por publicação, e os moderadores também as tratam (antes só o administrador as recebia). O que se esconde fica guardado e volta com o texto que tinha.
- **Um só filtro de insultos** (`pxInsulto`, em `comum/pronex.js`), com mais expressões e sem travar palavras normais. Ensaio novo: `filtro.mjs`.
- **Por dentro:** a política de segurança das páginas ficou mais apertada, a análise de código do GitHub usa uma versão fixa, saiu das regras a folga para a app 1.7 e repor uma cópia de segurança não traz de volta contas entretanto apagadas.
- Corrigido: um aviso enviado à segunda tentativa seguia outra vez no envio seguinte, e esse era recusado.
- Corrigido: apagar os dados dos Trabalhos podia ficar a meio, por exemplo quando outra pessoa tinha reagido a uma publicação. Agora vai aos poucos e acaba sempre; o `link-e2e.mjs` passou a ensaiá-lo.
- As duas páginas de privacidade dizem o que mudou. **Dados:** nada muda de nome nem sai; as sessões ganham `link_sessoesonde` e `link_lugares`.

## site-v9.13.1 · 31-12-2026 · dois defeitos corrigidos (Study 9.13.1, Freelancer 9.13.1)
- **Praticar não abria pelo endereço.** Desde a 9.11, os casos reais e os jogos chegam a seguir ao primeiro ecrã. Quem entrava logo em `/pronex/#praticar` (vindo de Trabalhos, da Comunidade ou do site, ou ao recarregar) ficava com a barra a carregar para sempre. `FOCO.praticar` espera agora por `pxDepois.pronto`, e o `depois.mjs` abre também Praticar, Matérias, Ranking e o progresso pelo endereço.
- **Uma ligação para uma publicação antiga** (`#mural/…`) esperava por todas as outras leituras e desistia aos 20 segundos. Agora lê-se primeiro o que a ligação pede e só se desiste quando a leitura acaba.
- Os dados de quem já usa a app não mudaram.

## site-v9.13 · 30-12-2026 · uma só caixa de mensagens e um só sítio para publicar (Study 9.13.0, Freelancer 9.13.0)
Pontos 96 e 97 da lista das 200 coisas, com o desenho que o Kaizer aprovou a 30-12-2026. **Os dados não mudaram de sítio:** cada mensagem, grupo e publicação continua na coleção onde estava (`canais`, `grupos`, `salas`, `posts`, `link_*`); a app é que os mostra juntos. Nenhuma regra do servidor muda, nenhuma chave nova, e quem tiver a versão anterior continua a ler e a escrever nas mesmas conversas.
- **Mensagens.** Uma só lista com pessoas, trabalhos, grupos e as conversas abertas a toda a gente (Conversa geral, Matemática, Testes e Sugestões), com filtros. «Nova» leva a falar com uma pessoa, criar um grupo de estudo ou entrar num com o código. Em cada grupo de estudo há «Estudar juntos», com o mesmo relógio para todos, e o convite.
- **Publicações.** O Mural deixou de ser um sítio à parte: o que lá está aparece em Publicações, com as respostas, a melhor resposta e as reações. Um só botão, «Publicar», pergunta o quê: uma publicação, uma pergunta, um pedido de trabalho ou uma sessão de estudo. Uma pergunta aparece em Publicações e em Dúvidas, com a matéria.
- **Comunidade com três ecrãs:** Publicações, Pessoas e Mensagens. Cabem os três no telemóvel, sem seta.
- **Quem só tem conta em Estudar** lê e escreve nas conversas e nos grupos sem preencher mais nada. O perfil de Trabalhos só se pede quando é preciso, uma vez, e depois faz-se o que a pessoa tinha pedido.
- **Endereços antigos:** `/pronex/#conversa` e `/pronex/#turma` abrem a Conversa geral. **Ensaio novo:** `comunidade.mjs`.
- Corrigido: uma reação diferente de «Gosto» escrevia no cartão o código da cor em vez do ícone, e a folha «Reagir» não mostrava os ícones.
- Corrigido: com o telemóvel deitado, sobrava pouco espaço para ler as mensagens.
- Uma pergunta feita em Dúvidas não tem «Gosto»: as regras do servidor só aceitam reações em publicações. As perguntas do antigo Mural mantêm as que já tinham.

## site-v9.12 · 30-12-2026 · todas as aulas com esquema e «Aprofundar» (Study 9.12.0, Freelancer 9.12.0)
Pontos 56 e 57 da lista das 200 coisas, que ficam completos. Os dados de quem já usa a app não mudaram: nenhuma chave nova, os ids são os mesmos e um tópico já concluído continua concluído.
- **Um esquema em cada aula.** As 773 aulas das dez matérias têm um (eram 236): mais 105 em Português, 125 em Inglês, 64 em Filosofia, 39 em Desenho A, 66 em Modelação 3D, 65 em Python e 73 em Teologia e EMR. São texto a sério, só dizem o que a aula diz, e «Tapar os nomes» continua a servir para treinar de memória.
- **«Aprofundar» em cada aula.** Mais 537: um segundo exemplo e o que foge à regra. Abre-se só quando a pessoa quer. O que o programa escreve, em Python, foi confirmado a correr o código.
- **As peças dos esquemas veem-se melhor no modo claro.** Eram quase da cor do painel em Filosofia, Psicologia, Python e Desenho A. Agora são brancas e o painel tem mais cor da matéria. O modo escuro não mudou.
- Nos esquemas, uma referência bíblica já não se parte em duas linhas («Jo 3.3»), nem um verbo com pronome de até nove letras («conquista-se»), e o código aparece com o mesmo peso dos outros nomes.
- Os textos das aulas pesam mais: cada matéria descarrega-se só quando se abre, por isso o primeiro ecrã não mudou.

## site-v9.11 · 30-12-2026 · abre mais depressa, e três matérias com esquema em todas as aulas (Study 9.11.0, Freelancer 9.11.0)
Pontos 149, 150 e 151 da lista das 200 coisas, e mais uma parte do 56 e do 57. Os dados de quem já usa a app não mudaram: nenhuma chave nova, os ids são os mesmos, os tipos de Matemática têm a mesma ordem e um tópico já concluído continua concluído.
- **O primeiro ecrã descarrega menos.** Estudar pedia 480 KB para abrir (comprimidos); pede 298, e Trabalhos passou de 318 para 253. Num telemóvel fraco com 4G lento (simulado, mediana de três aberturas), a primeira visita a Estudar responde aos 2,8 s em vez de 3,8, e a Trabalhos aos 2,4 em vez de 2,9; quem já lá esteve continua a abrir em cerca de meio segundo. O resto vem a seguir (`comum/depois.js`). Um toque dado antes disso fica guardado e faz-se quando chega; se um ficheiro falhar, pede-se outra vez, e se continuar a falhar a app diz porquê.
- **A guarda da app** (`js/guarda.js`) já não recarrega a página nem a tapa com «A PRONEX não conseguiu abrir» quando falha um ficheiro que se pede outra vez sozinho; e se a app acabar por abrir por baixo do aviso, ele sai. Só acontecia em telemóveis lentos; o ensaio agora provoca esse caso.
- **Os exercícios de Matemática** só se descarregam depois do primeiro ecrã. A lista dos tipos ficou à parte (`00-matematica-tipos.js`); comparei 2820 exercícios com os da versão anterior e são iguais.
- **Os estilos do primeiro ecrã** estão numa folha pequena (`css/primeiro.css`, 13 KB em vez de 76), que se faz com `primeiro-css.mjs`. O ensaio `depois.mjs` confirma, ponto a ponto da imagem, que nada muda quando as folhas inteiras chegam.
- **Esquemas e «Aprofundar».** História da Cultura e das Artes e Matemática têm os dois em todas as aulas; Psicologia já tinha o segundo e passa a ter um esquema em todas. São 236 esquemas (eram 133) e 236 aulas com «Aprofundar» (eram 178).
- Nos esquemas, um número já não se separa do «€» ou do «%», o remate tem espaço por cima e as árvores acabam sem um risco solto. Corrigido em Matemática: a taxa efetiva nunca passa da marginal (dizia-se que era sempre mais baixa, o que falha quando não há parcela a abater).
- Corrigido: a aula de cinema dizia que o comboio dos Lumière passou na primeira sessão, em dezembro de 1895; foi mostrado umas semanas depois.
- O tamanho total do código subiu 35 KB sem compressão em cada app, porque a folha pequena repete regras que também estão nas folhas inteiras. Por isso o limite do `link-demo.mjs` passou de 995 para 1035 KB; o que conta para abrir desceu, e o limite do `orcamento.mjs` mede isso (320 KB).
- Para quem mexe no código: `medir.mjs` mede a abertura num telemóvel fraco simulado, com HTTP/2 e gzip, e compara versões.

## site-v9.10 · 29-12-2026 · um esquema nas aulas, imagens do Blender e 30 casos por matéria (Study 9.10.0, Freelancer 9.10.0)
Pontos 55, 74 e 196 da lista das 200 coisas, e parte do 56 e do 57. Os dados de quem já usa a app não mudaram: nenhuma chave nova, os ids são os mesmos e um tópico já concluído continua concluído.
- **Um esquema por aula, nos primeiros tópicos de cada matéria.** 133 esquemas, de doze formas, desenhados com texto a sério (`pronex_study/js/esquema.js`, textos em `_aulas/esquemas/`). «Tapar os nomes» esconde as palavras, para a pessoa as dizer de memória. **Ensaio novo:** `esquemas.mjs`.
- **Modelação 3D.** 37 perguntas com 27 imagens feitas no Blender: o que se fez entre as duas, quantas faces ficaram, qual é o resultado certo. As contagens são as do programa.
- **Aprofundar.** As mesmas aulas têm uma segunda camada, com mais um exemplo e o que foge à regra: 119 tópicos, além dos 59 de Psicologia, que já a tinham (`_aulas/aprofundar/`).
- **30 casos reais por matéria** (eram 14 ou 15): mais 158 situações para resolver com a matéria.
- **Explicações que não explicavam.** Cerca de 90 remetiam para a chave de um livro («chave, p. 288», «Solução II.1»). Agora dizem porquê. O `validar-conteudo.mjs` passa a apanhar estes casos.
- **Folhas para os professores** (ponto 196). `_aulas/folhas.py` faz uma folha de cálculo por matéria, com 5134 perguntas e 300 casos ao todo, e volta a ler só o que o professor mudou.

## site-v9.9 · 29-12-2026 · perguntas em que se toca na zona certa da figura (Study 9.9.0, Freelancer 9.9.0)
Pontos 53 e 54 da lista das 200 coisas. Os dados de quem já usa a app não mudaram: nenhuma chave nova, os ids são os mesmos e um tópico já concluído continua concluído.
- **Tocar na zona certa.** A pessoa toca na zona ou no número dela, pode mudar e só depois responde. Os nomes das zonas só aparecem no fim. Funciona com o dedo, o rato, o teclado (1 a 9 e Enter) e o leitor de ecrã; sem internet, responde-se pela descrição de cada zona (`pronex_study/js/figura.js`). **Ensaio novo:** `zonas.mjs`.
- **Psicologia.** 31 perguntas com o cérebro (quatro vistas), o neurónio e a sinapse, e três tópicos novos com aula. O cérebro é feito a partir do modelo BodyParts3D (CC BY 4.0).
- **Desenho A.** 37 perguntas com 51 desenhos para comparar, corrigir e completar. Onde há um erro, a explicação mostra o desenho corrigido.

## site-v9.8 · 29-12-2026 · prova simulada de História da Cultura e das Artes e perguntas difíceis em cinco matérias (Study 9.8.0, Freelancer 9.8.0)
Pontos 31 e 69 da lista das 200 coisas. Os dados de quem já usa a app não mudaram; entrou uma chave nova (`x98-prova`, as provas de cada pessoa neste aparelho).
- **Prova simulada** com a estrutura do exame 724 de 2026: 4 grupos, 15 itens, 200 pontos, com ou sem relógio. Guarda-se a meio. Os itens fechados corrigem-se sozinhos; nas respostas escritas, a pessoa confirma as ideias que lá estão (`pronex_study/js/instr/prova.js`). **Ensaio novo:** `prova.mjs`.
- **174 perguntas novas do nível 3:** Python 50, Modelação 3D 46, História da Cultura e das Artes 30, Desenho A 26 e Filosofia 22. Todas as matérias passam a ter pelo menos 25 %.
- O botão «voltar» do telemóvel passa a fechar também os jogos e uma imagem aberta em grande.

## site-v9.7 · 29-12-2026 · obras de arte, textos de filósofos e estudos com gráficos nos exercícios (Study 9.7.0, Freelancer 9.7.0)
Pontos 49 a 52, 67 e 68 da lista das 200 coisas, e parte do 69. Os dados de quem já usa a app não mudaram: os ids dos exercícios e dos tópicos são os mesmos.
- **História da Cultura e das Artes.** Dez temas, um por cultura, 308 exercícios (eram 80) e 22 aulas novas. 89 exercícios mostram uma obra ou um esquema (`comum/obras/`, com a origem em `ORIGEM.md`).
- **Filosofia.** 51 excertos para interpretar.
- **Psicologia.** 36 estudos publicados, 30 com gráfico ou tabela.
- **Português e EMR.** 25 % das perguntas são do nível 3.
- **Desenho da imagem e dos números:** `pronex_study/js/figura.js`. **Ensaio novo:** `figuras.mjs`.

## site-v9.6.1 · 28-12-2026 · ligados ao servidor o tamanho do trabalho e a descrição da imagem (Study 9.6.1, Freelancer 9.6.1)
Sai com as regras novas da base de dados, publicadas no mesmo dia com autorização do Kaizer. No site, os serviços deixam de falar de um limite de projetos por mês. Sem etiqueta própria: é o commit `01a18cf`.

## site-v9.6 · 28-12-2026 · a lista das 200 coisas (Study 9.6.0, Freelancer 9.6.0)
O estado de cada ponto está no documento «PRONEX: 200 coisas para melhorar». Sem etiqueta própria: é o commit `1785941`.
- **Primeiro ecrã.** Estudar e Trabalhos mostram logo o que lá estava da última vez.
- **Trabalhos com dois lados:** «Preciso de alguém» e «Quero fazer».
- **A forma de ler** (tamanho da letra, contraste, letra mais fácil, poupança de dados) vale em toda a app.
- **Primeira vez** com vídeos de menos de 30 segundos e uma volta de três passos.
- **Inglês** com uma prova simulada.

## site-v9.5.1 · 27-12-2026 · o vídeo da primeira vez deixa de ficar bloqueado (Study 9.5.1, Freelancer 9.5.1)
Visto no site verdadeiro logo a seguir à 9.5, e já existia na 9.3: a quem atualizava sem ter visto o vídeo de Estudar, a folha «O que há de novo» abria por baixo dele e deixava os botões do vídeo sem resposta, incluindo «Passar à frente». Agora as novidades esperam que não haja nada aberto, e um vídeo, a volta guiada e a pergunta das animações nunca ficam bloqueados por uma folha. O ensaio está em `toques.mjs`.

## site-v9.5 · 27-12-2026 · a mesma ajuda em todas as matérias, vídeos em inglês e a cena do Início com o Nex (Study 9.5.0, Freelancer 9.5.0)
Pedido do Kaizer de 27-12, 13:37, com uma gravação de 17 minutos. Os dados de quem já usa a app não mudaram; entrou uma chave nova (`pronex-movimento`, se a pessoa quer as animações neste aparelho). A lista completa está em `fonte/_nao-publicar/MELHORIAS-9.5.md`.
- **Ferramentas.** A barra de um exercício é igual nas dez matérias (Pista, Matéria, Fichas, a ferramenta da matéria e Rascunho) e cada matéria tem a sua ferramenta (`pronex_study/js/instrumentos.js` e `js/instr/`).
- **Início.** O Nex, grande, ao canto, dá a peça 3D que entra na página enquanto se desliza.
- **Desenhos.** As figuras das matérias são 3D, sem linhas pretas; o Nex senta-se e brinca com as letras no caminho dos tópicos.
- **Vídeos.** Voz mais fluida, um vídeo da Comunidade e as quatro apresentações também em inglês.
- **Animações em todos os aparelhos** (`comum/movimento.js`): a PRONEX pergunta quando o telemóvel as tem desligadas.
- **Ensaio novo:** `instrumentos.mjs`.

## site-v9.4 · 27-12-2026 · botões que respondem sempre, movimento fluido, cena nova e legendas novas (Study 9.4.0, Freelancer 9.4.0)
Pedido do Kaizer de 27-12, 11:12. Os dados de quem já usa a app não mudaram; entrou uma chave nova (`pronex-legendas`, se as legendas estão ligadas neste aparelho). A lista completa está em `fonte/_nao-publicar/MELHORIAS-9.4.md`.
- **Botões.** Um toque deixou de se perder quando chegavam dados da rede a meio. O convite do Ranking, o ecrã de instalar, as regras e o envio sem texto respondem. No site, um botão recupera de uma falha de rede.
- **Fluidez.** O Nex desenha-se fora da linha principal e com um oitavo do trabalho: num telemóvel lento, os ecrãs passaram de cerca de 10 para 60 imagens por segundo.
- **Deslizar.** A cena do Início tem 87 imagens e segue o dedo sem saltos; o comando que roda tem 108; em todas as páginas as peças entram com o próprio deslizar.
- **Legendas.** Uma placa sólida à medida do texto, com as palavras a acender ao ritmo da voz.
- **Ensaios novos:** `toques.mjs` e `movimento.mjs`.

## site-v9.3 · 27-12-2026 · vídeos refeitos, três promocionais, jogos e o Nex que acompanha (Study 9.3.0, Freelancer 9.3.0)
Pedido do Kaizer com quatro gravações (26-12, 21:48). Os dados de quem já usa a app não mudaram; entraram duas chaves novas (`x93-guia` e `x93-jogos`). A lista completa do que se analisou e mudou está em `fonte/_nao-publicar/MELHORIAS-9.3.md`.
- **As três apresentações, terceira volta.** Estudar: título novo, um cérebro em 3D com pormenor que mostra porque é que ler não chega (o que se lê sai, o que se treina fica) e cenas de Matemática. Trabalhos: a mala arrumada por dentro, as propostas com fotografia, «Alunos desde os 13». Serviços: a loja fecha de seguida, com o letreiro sempre a rodar, e o vídeo deixou de ficar mudo a meio.
- **Três vídeos promocionais**, um para Estudar, um para Trabalhos e um para os serviços: percebem-se em cinco segundos. São para publicar fora do site.
- **O logótipo tem espaço à volta** em todas as cenas de todos os vídeos, e há um ensaio que o mede. O nome PRONEX escreve-se sempre com a letra do logótipo, também na app.
- **A voz** respeita a pontuação: as perguntas sobem, as exclamações têm força, as vírgulas suspendem.
- **As pessoas:** mãos novas, ligadas ao braço e por baixo da manga, cabelo numa só massa, olhos com íris e pálpebras. O Nex, a Rita e o Tomás.
- **A primeira vez:** ao abrir a app, ao entrar em Estudar e ao entrar em Trabalhos vê-se o vídeo dessa parte, com «Passar à frente», e depois o Nex dá uma volta guiada. Volta-se a abrir no menu.
- **Jogar:** corrida com o Nex, ligar os pares e um minuto de verdadeiro ou falso, com a matéria escolhida.
- **Brincar:** tocar no Nex, em qualquer ecrã, fá-lo reagir e dizer uma coisa útil sobre esse ecrã; as figuras 3D dos painéis arrastam-se, saltam e pousam.
- **Fotografias prontas** para o perfil e para os pedidos (gato, guaxinim, café, foguetão, espaço, flor, barco e montanha), de domínio público.
- **Corrigido:** as respostas aos casos reais tinham deixado de contar desde a 8.1; no computador, o Nex aparecia muito pequeno em Aprender.
- **Segurança:** Trabalhos deixou de aceitar imagens de endereços de fora, e o verificador passou a ver as 67 páginas (antes, só Estudar).
- **Código:** o leitor de vídeo é um só para o site e para as duas apps, e saíram os estilos que nada usava.

## site-v9.2 · 25-12-2026 · mais pormenor, mais conteúdo e o Kaizer em 2D (Study 9.2.0, Freelancer 9.2.0)
Pedido do Kaizer com uma gravação de 5 minutos e a pasta «Reações» com desenhos dele. Os dados de quem já usa a app não mudaram.
- **O Kaizer em 2D** (`comum/kz.js`): um personagem próprio, desenhado e animado por código. Os desenhos da pasta «Reações» serviram só de referência; nenhum é usado (pedido dele às 14:02). Tem corpo inteiro, dedos, cabelo, brinco e colar com peso, 16 gestos, pisca, olha para o dedo e passa de um gesto para o outro sem saltos. Substitui o Nex em todo o lado; o tutor continua a chamar-se Nex.
- **O personagem, segunda volta** (pedido das 18:22): cara redesenhada (queixo, nariz, sobrancelhas e olhos a três quartos), boné mais justo, calças pretas, mãos com palma, nós dos dedos, três ossos por dedo e unhas, luvas sem dedos. As camadas estão pela ordem certa: t-shirt, colar, casaco, capuz. Os pés apontam para a frente e rolam pela ponta e pelo calcanhar; os saltos têm impulso, voo e queda à velocidade da gravidade; a andar, os braços balançam ao contrário das pernas. Cinco gestos novos de apresentador (`revelar`, `apresentar`, `confiante`, `chamar`, `uau`), 21 ao todo.
- **Vídeo dos serviços** novo: ele mostra o que um site faz pela pessoa (o pedido que chega com a porta fechada, a página que se monta, o telemóvel que muda de cara, o produto em 3D que se roda, o site velho que fica novo). Sem preços, sem prazos em dias e sem endereço.
- **Três apresentações com voz** (pedido das 21:21): Serviços (sites e modelação 3D), Estudar e Trabalhos, deitadas e ao alto, com 3D novo feito de propósito (relógio que se desmonta, livro que se abre com as dez matérias, mala de ferramentas, padaria que abre a porta), ecrãs verdadeiros da app, textos que entram com a palavra dita, sons e legendas. A dos serviços está na página inicial; a de Estudar, no Início da app e em `study.html`; a de Trabalhos, no ecrã dos trabalhos e em `freelancer.html`.
- **As apresentações, segunda volta** (quatro gravações de 26-12, 12:26): um só título por cena e nada mais escrito; a voz desdobra o título em vez de o repetir; pausas e informação mais devagar; o Nex grande, da cintura para cima, a apontar para o que explica. Cenas novas: a rua à noite com a padaria que fecha, a procura no telemóvel que não dá nada, os sites verdadeiros da LifeCatch e da Panificadora a deslizar, o relógio que passa do papel para a malha e para o 3D, um exemplo para cada uso do 3D, a Rita e o Tomás em vez dos retratos redondos, o cartaz do concerto do esboço à versão final, cada pergunta do pedido com a sua resposta, a pilha de matéria que se reparte pelos dias. As matérias variam (Português, Modelação 3D, Filosofia, Inglês, Psicologia, HCA). As peças 3D deixaram de ter a palavra PRONEX: relógio, livro com linhas em toda a folha e figuras com base, mala com as ferramentas sem se taparem, megafone com punho de pistola, pasta de trabalhos aberta, moedas de 0 €.
- **A cara dele, quarta volta:** olhos grandes e direitos, sorriso largo e baixo, pescoço e peito numa só forma, gola que sai do capuz, fio com elos à volta do pescoço e o livro à frente do casaco. Nove gestos novos para explicar e apontar.
- **Nex, o tutor:** a resposta abre no princípio (antes ficava no fim e era preciso subir), as tuas mensagens encostam à direita, a caixa de escrever deixou de ter dois contornos, o nome do tema já não parte a meio e «quem inventou o telefone?» deixou de dar o nosso contacto.
- **Pistas:** a segunda pista podia mostrar uma tabela com a resposta (por exemplo, «Jónica: volutas»). Deixou de o fazer, e as tabelas já não saem do ecrã.
- **O que se promete sobre as perguntas:** já não se diz «números sempre novos» para todas as matérias; diz-se «perguntas sempre variadas» (e, na Matemática, os números também mudam). O vídeo em inglês tinha um ecrã com texto em português; já não tem.
- **Títulos em maiúsculas:** as linhas estavam tão juntas que a cauda do Q parecia um acento na linha de baixo («GRÊGAS»). Têm agora o espaço certo.
- **Legendas no leitor:** botão «Legendas», que se liga sozinho quando o vídeo está sem som.
- **A cara dele, terceira volta** (pedido das 21:21): olhos direitos em vez de puxados, sobrancelhas mais cheias, queixo mais marcado e sorriso largo em vez de redondo. Imagens paradas, avatar e vídeos refeitos.
- **Cartões de memória no tema claro:** as letras coloridas das fórmulas não se liam no verso escuro. Já se leem.
- **Capas dos vídeos:** cada vídeo tem uma capa desenhada de propósito, deitada e ao alto, e vê-se na app (matéria e Comunidade) e no site.
- **Onde ele aparece:** cai no ecrã e acena no Início, e a peça 3D sai de entre as mãos dele; anda até ao tópico seguinte no percurso; levanta-se por trás do cartão de cada resposta; festeja ou recebe a coroa no resultado e ao subir de nível; lê em Aprender, desenha um cubo em Trabalhos, procura com a lupa quando não há nada, fala no Nex e está sentado no fim de cada página do site.
- **Logótipo da abertura:** não aparecia, porque duas animações tinham o mesmo nome (já vinha da 9.0). Já aparece.
- **3D:** os 65 objetos refeitos de raiz com costuras, parafusos, serrilhas, molas, pano e papel, e 7 novos (café, loja, beleza, saúde, ferramentas, mala, megafone). A cena do início passou a ser um comando que se monta e entra numa página à venda.
- **2D:** as dez matérias e nove avatares desenhados de novo, a tinta, com três tons e luz de contorno (`toon.py`, `mat2d.py`, `av2d.py`).
- **Conteúdo reposto e arrumado:** voltou tudo o que a 9.0 tinha resumido (serviços, extras, garantias, processo, perguntas, fichas dos trabalhos, tipos de negócio, textos dos botões, resumo e autor dos pedidos, apresentação das pessoas, primeiros passos, vagas, ligas), em separadores, dobras e filas para não encher o ecrã.
- **Títulos e frases:** cada ecrã diz o que se faz lá («Treinar Psicologia», «Os meus trabalhos», «Seis serviços, com o preço à vista»).
- **Menu:** um só bloco, em vez de duas barras. No telemóvel a segunda linha mostra só nomes inteiros e uma seta para os outros.
- **Serviços no computador:** arrastam-se com o rato, têm botões para os lados e andam sempre cartões inteiros.
- **Percurso do tema:** uma estrada contínua em vez de pontos soltos.
- **Vídeos:** 60 imagens por segundo, passagens novas, frases concretas e o Kaizer a apresentar.
- **Falhas de telemóvel corrigidas:** a barra de cima encolhia e crescia sem parar no fim das páginas (mudava a altura da página e fazia-a saltar); a página de entrada recarregava ao fim de 5 segundos e apagava o que a pessoa estava a escrever (só na 9.1, que não chegou a sair); filas de botões cortadas na margem; figuras e preços cortados nos cartões pequenos.
- **Letra que não se lia (já vinha da 9.0):** no tema escuro, a definição e o exemplo de cada aula, o que se escrevia ao Nex, a explicação de uma resposta certa e a lista das respostas de Matemática estavam da cor do fundo.
- **Fim do treino:** no telemóvel os botões do resultado ficavam gigantes, por cima da nota e das respostas. Agora são uma coluna no fim; as respostas veem-se uma a uma e a matéria de cada uma abre só se a pessoa quiser.
- **Cartões de memória:** o botão em Praticar não abria nada. Já abre e, no fim, volta a Praticar.
- **Perguntas saltadas:** quem saltava uma pergunta de Matemática chegava à última com o botão apagado e nunca via o resultado. Agora o botão diz quantas faltam e leva até lá.
- **Caixas de escolha** com a seta outra vez, para não parecerem caixas de texto.
- **Subir de nível** já não interrompe um teste de Matemática a meio.
- **Ensaio novo:** `treino.mjs` faz os treinos como uma pessoa, no telemóvel, em escuro e em claro, e falha se houver letra ilegível, botões gigantes, sobrepostos ou da cor do fundo.
- **Já não se diz** «Lousã, Portugal» para identificar a PRONEX.
- **Saíram** `comum/capas`, `comum/pecas`, `comum/nex` e `comum/nex2d`, que já nada usava.

## site-v9.1 · 25-12-2026 · a app deixa de abrir em branco depois de uma atualização (Study 9.1.0, Freelancer 9.1.0)
Visto na gravação do Kaizer: a versão antiga continuava a aparecer e, a seguir, uma página vazia durante uns 20 segundos.
- **A causa:** cada app procurava os ficheiros em todas as cópias guardadas no aparelho, incluindo as de versões anteriores e as da outra app. Depois de uma atualização juntavam-se ficheiros de duas versões e o ecrã ficava em branco. O ensaio novo repetiu-o: da 8.4 para a 9.0.1, Estudar ficava 30 segundos vazia.
- **O arranjo:** `comum/sw-apps.js`, igual para as duas apps. A página vem sempre da internet (só sem rede se usa a cópia) e cada ficheiro é pedido com o número da versão; nunca se juntam versões.
- **Se falhar na mesma:** `js/guarda.js` dá por isso ao fim de 5 segundos sempre vazia (nunca depois de a app já ter mostrado alguma coisa), apaga só as cópias dos ficheiros (nunca os dados) e abre outra vez.
- **Ensaio novo:** `atualizar.mjs` abre a 8.4 e a 9.0.1 publicadas, põe-lhes a versão nova por cima e confirma que cada parte abre logo, sem misturas, com os dados todos e sem internet.
- **Mudar de versão:** `node fonte/_nao-publicar/versao.mjs X.Y.Z` muda o número em todos os sítios.

## site-v9.0.1 · 24-12-2026 · acertos vistos já no ar (Study 9.0.1, Freelancer 9.0.1)
- **Computador:** com a barra de deslizar do Windows à vista, os painéis de cor ficavam 15 px mais largos do que a janela e a página deslizava para o lado. Agora descontam essa barra.
- **Início:** em telemóveis pequenos, tablets e janelas baixas, a mascote tapava parte do texto e do botão. Agora ocupa só o espaço que sobra e aparece inteira.
- **Vídeo da marca:** o rótulo dizia 40 segundos; são 20.
- **Ensaio:** `defeitos.mjs` passa a falhar se a mascote tocar no texto ou se o botão ficar fora do ecrã, e passa a correr com a barra de deslizar à vista.

## site-v9.0 · 24-12-2026 · a PRONEX refeita de alto a baixo (Study 9.0.0, Freelancer 9.0.0)
Pedido do Kaizer em sete gravações do ecrã: «analisa, estuda, entende bastante, e executa tudo». Os dados de quem já usa a app não mudaram.
- **Desenho novo:** painéis de cor sólida, letra grande, uma figura por ecrã e pouco texto. Saíram o cristal, as texturas, os degradês, o fundo só preto, os ícones em quadradinhos, as setas «→» e as listas de ✕. As figuras são 3D de cor sólida, com luz e sombra, ou 2D a traço.
- **Um só menu**, em cima no computador e em baixo no telemóvel, escrito num só ficheiro para as três partes. Saíram «Boa tarde», «A aceitar projetos» e «Calcular orçamento». O separador do navegador diz só PRONEX e o ícone já não tem borda preta.
- **Pesquisa** que encontra páginas, matérias, aulas, pedidos e pessoas a partir de qualquer ecrã.
- **Início:** cena animada que se monta ao descer a página, vídeo da marca com música de banco de sons, serviços e preços mais baixos, sem prazos nos cartões. Saíram o botão de WhatsApp e «Pausar animações». A página inglesa sai do mesmo molde da portuguesa.
- **Preços:** cartão digital 150 → 120 €, página única 350 → 290 €, site profissional 450 → 390 €, marca e site 650 → 560 €, renovar um site 400 → 340 €. Modelação 3D por orçamento.
- **Estudar:** um desenho por matéria; dez vídeos novos, um por matéria; avatares novos; Praticar com missões, calendário e semana em separadores; quando a pessoa erra lê «Erraste.», porquê e a resposta; estrelas em vez de coroas; voz mais natural em «Ouvir»; referências de universidade nas aulas de Psicologia.
- **Nex:** responde sobre a app, as matérias, contas e datas, em frases curtas. Pede autorização antes de procurar na Wikipédia. Já não mostra o tamanho do ficheiro.
- **Trabalhos e Comunidade:** pessoas por categoria com as áreas dentro, publicações da própria PRONEX, conversa geral em vez de «turma», avisos com ideias concretas de trabalhos e exercícios.
- **Reparado pelo caminho:** uma dúvida nova que podia demorar minuto e meio a aparecer, título cortado no telemóvel com letra grande, menu que tapava as mensagens no computador, lembretes de sessão que não apareciam, aviso de nota em falta no pedido, ecrã de chegada que às vezes não abria.
- **Política de privacidade 1.5:** explica o pedido de autorização do Nex.
- **Mais leve:** saíram o desenho 3D em tempo real e os modelos antigos.

## site-v8.4 · 24-12-2026 · a app abre em /pronex/ (Study 8.4.0, Freelancer 8.4.0)
Pedido do Kaizer: «não quero que o nome do link tenha study, seja somente pronex».
- **Endereço novo:** https://pronexprotocol-ui.github.io/pronex/. O menu, o site, o código QR, a partilha e os atalhos da app instalada usam-no.
- **Endereço antigo:** `/pronex_study/` continua a funcionar e leva ao novo, no mesmo ecrã. A app instalada antes nesse endereço continua a abrir lá. Os dados são os mesmos, porque o navegador guarda-os por site e não por pasta.
- **Como está feito:** a app edita-se em `pronex_study/` e `fonte/_nao-publicar/espelho.mjs` copia-a para `pronex/`. O service worker dá uma cache a cada endereço.
- **Ensaio novo:** `morada.mjs` confirma que as pastas são iguais, que o endereço antigo leva ao novo sem perder dados, que os dois abrem sem internet e que nenhuma ligação ficou no antigo.
- **Saudação:** «Bom dia», «Boa tarde» e «Boa noite» mudam à mesma hora no site, no Study e nos Trabalhos.

## site-v8.3 · 24-12-2026 · cem pontos revistos (Study 8.3.0, Freelancer 8.3.0)
Pedido do Kaizer: «quero 100 coisas para melhorar e concertar». A lista completa, com o estado de cada ponto, está no documento «100 melhorias da PRONEX». O desenho não mudou.
- **Velocidade:** o Study e o Freelancer descarregavam os ficheiros um a um; agora vêm todos ao mesmo tempo (`defer` e `preload`). Na medição do estúdio, o Study passou de 7,7 s para 2,0 s e o Freelancer de 5,6 s para 1,4 s. A letra do nome PRONEX pesa 2 KB em vez de 40. O vídeo de boas-vindas tem uma versão de 4 MB para ligações fracas, e com a poupança de dados ligada não arranca sozinho nem se descarregam matérias por abrir.
- **Conteúdo:** nenhum texto remete para um livro, uma página ou um exercício que o aluno não vê; as respostas certas já não se adivinham pelo tamanho. `validar-conteudo.mjs` trava os dois casos.
- **Estudar:** a página de Matemática volta a ocupar a coluna toda no computador; as folhas abrem ao centro; depois de responder, as opções e a explicação ficam à vista; o aviso da correção não passa para o ecrã seguinte; o objetivo pessoal aparece em Hoje; quem já estudou noutro aparelho não vê outra vez o vídeo nem a escolha da matéria.
- **Trabalhos e Comunidade:** o autor do pedido lê-se no telemóvel; «Nível em Trabalhos» em vez de dois «níveis»; a dúvida fica ao centro; «Reagir» tem nome no computador.
- **Site:** no telemóvel, os cartões têm capas feitas para eles (formato `s`, só com a peça principal) e o topo de Orçamento já se lê; a capa do vídeo não tem texto português na página inglesa; o aviso de língua não empurra a página.
- **Pontos:** um exercício já acertado noutro aparelho deixa de dar XP outra vez.
- **Cartões:** em Praticar e em Matérias nenhum fica sozinho na última linha.
- **Privacidade:** a política diz o que se guarda com o lembrete.
- **Menu do telemóvel:** a linha dos ecrãs esbate-se do lado onde há mais.
- **Lembretes:** o GitHub salta corridas; agora também saem a seguir aos avisos, até quatro horas depois da hora pedida e nunca depois das 22. A app di-lo.
- **Ensaios:** `defeitos.mjs` passou a ver também capas cortadas, letra abaixo de 12 px, títulos principais em falta e quatro ecrãs sem endereço; `site-vigia.yml` vigia os ficheiros das apps.

## site-v8.2 · 24-12-2026 · imagens refeitas e defeitos corrigidos (Study 8.2.0, Freelancer 8.2.0)
Pedido do Kaizer: arrumar, corrigir os erros e as falhas nas imagens e nos elementos gráficos. O desenho não mudou.
- **Capas:** as 21 foram feitas de novo. Saíram as letras meio escondidas atrás dos montes; nenhum cristal atravessa uma peça; nada fica cortado nem tapado. Cada lugar tem agora uma capa com o seu formato (cartão, topo de página, telemóvel ao alto, faixa do perfil), em vez de um recorte da mesma imagem.
- **Peças 3D:** refeitas a Psicologia (cérebro com pregas), a coluna da Filosofia, a Matemática, o raio do XP, o foguetão, o robô e a caixa vazia. Peça nova: a calculadora, que aparecia com um alvo.
- **Anúncios das matérias:** filmados outra vez com as peças novas; na versão ao alto, as peças já cabem na imagem, e na cena final ninguém tapa ninguém.
- **Site em janelas de computador estreitas (960 a 1300 px):** o desenho contava a largura da janela e esquecia o menu ao lado. Havia cartões cortados em Serviços, opções sobrepostas em Orçamento e títulos por cima das imagens. Agora conta o espaço que sobra.
- **Trabalhos e Comunidade:** o título já não tapa a mala; os botões das publicações cabem no cartão; as etiquetas dos pedidos não ficam uma por linha; o «+» solto passou a «Reagir».
- **Estudar:** em Aprender, o tema aberto usa a linha toda; em Perfil, os cinco números ficam alinhados e o botão das conquistas já não toca nos atalhos.
- **Sem internet:** a turma e o ranking diziam «A ligar…» para sempre; ao fim de 12 segundos avisam e deixam tentar outra vez. O Nex responde na mesma, porque trabalha no aparelho.
- **Menu do computador:** em ecrãs baixos aperta, para o cartão com o teu nome não ficar cortado.
- **Texto errado:** a página do Freelancer falava de um modo de demonstração que já não existe.
- **Ensaio novo:** `defeitos.mjs` abre todos os ecrãs em seis larguras e trava a publicação se encontrar palavras partidas, texto fora dos cartões ou imagens em falta.
- **Arrumado:** saíram as imagens e o modelo da mascote antiga.

## site-v8.1 · 23-12-2026 · volta o desenho anterior (Study 8.1.0, Freelancer 8.1.0)
Pedido do Kaizer: «volta ao antigo». O desenho da 8.0 (letras Source, linhas, cores lisas, sem peças 3D nem mascote) saiu.
- **Desenho:** site, Study e Freelancer voltam a ser os da 7.0.1: cores, letras, peças 3D, capas, vídeos, guardião, menu e Início.
- **Fica da 8.0:** os 1111 enunciados reescritos, os 142 casos (agora em Praticar → Casos), os objetivos e lembretes (Perfil → Definições) e o lugar das aulas gravadas no topo de cada aula.
- **Dois acertos no desenho antigo:** o título da capa de Trabalhos já não sai por cima em janelas de computador estreitas, e a fotografia de perfil enche o círculo no Mural.
- **Registos:** nada se perdeu. `x80-desafios` e `x80-objetivos` continuam a ser usados.
- O desenho da 8.0 está guardado na etiqueta `site-v8.0.3`.

## site-v8.0.3 · 23-12-2026 · a fotografia de perfil enche o círculo (Study 8.0.3, Freelancer 8.0.3)
- **Corrigido:** no Mural, uma fotografia de perfil ao alto ficava com duas faixas escuras dos lados.

## site-v8.0.2 · 23-12-2026 · acertos de alinhamento (Study 8.0.2, Freelancer 8.0.2)
- **Corrigido:** em Aprender, o certo dos tópicos já praticados aparecia encostado à direita do círculo. A classe `.pt` já era usada noutro sítio da app; a marca passa a `.tpt`, e a percentagem ao descarregar o Nex volta a ficar como era.
- **Praticar:** Misturado e Modo exame têm ícone próprio, igual aos outros; as missões e as ferramentas ficam na mesma coluna da lista de cima.
- **Perfil:** saiu o cartão das proteções, que já estão ditas ao lado da liga; os quatro que ficam enchem a linha.
- **Computador:** ao chegar ao fundo da página, o menu já não sobe.
- **Janelas de computador estreitas:** as áreas de Trabalhos passam a uma coluna quando não cabem duas (havia palavras partidas a meio), os botões das publicações já não saem do cartão e o cartão da pessoa cabe no menu.
- **Fotografias de perfil:** sempre em círculo, do mesmo modo em toda a app.
- **Frases:** «Não percas a sequência» passa a «Já vais em N dias seguidos»; sem pedidos, «Ainda não há pedidos abertos».
- **Ensaio:** `menu.mjs` ganha um quinto tamanho (1008 × 768) e confirma, em todos os ecrãs, que os ícones estão ao centro, que nenhuma palavra se parte e que nada sai dos cartões.

## site-v8.0.1 · 23-12-2026 · sete casos mais claros (Study 8.0.1, Freelancer 8.0.1)
- **Corrigido:** «A mesma eleição, outra regra» só se percebia depois de responder ao caso anterior, e podia sair como pergunta do dia. Reli os 142 casos à procura do mesmo: sete passaram a dizer tudo o que é preciso (eleição, escalões do IRS, Sé Velha, três amigos e o mar, o colega do sorriso, o horóscopo e a data em Python). As respostas não mudaram.

## site-v8.0 · 23-12-2026 · menos coisas, melhor feitas (Study 8.0.0, Freelancer 8.0.0)
Pedido do Kaizer de 23-12: a app estava confusa e parecia artificial; as perguntas também se percebiam mal.
- **Desenho novo:** letras próprias para ler, um só azul para as ações, linhas em vez de cartões, uma cor e um sinal por matéria. Saíram os degradés, os brilhos, as peças 3D, as capas, os filmes e a mascote. O tema segue o do aparelho.
- **Menu:** Início é o que fazer agora; Estudar tem Aprender, Praticar, Matérias e Perguntar; as Dúvidas passaram para Comunidade; Publicações chama-se Mural.
- **Início:** um passo seguinte, a pergunta do dia, uma sugestão e o que falta hoje.
- **Casos:** 142 situações reais nas dez matérias, com o porquê de cada resposta. Partilham-se sem a resposta, por endereço próprio.
- **Perguntas revistas:** 1111 enunciados reescritos: por tu, com tudo o que é preciso, sem falar de um manual. As respostas certas e o progresso não mudaram. Detalhe em `.github/pronex/CONTEUDO.md`.
- **Objetivos, sugestões e lembretes:** a pessoa diz o que quer conseguir; a app sugere uma coisa por dia e, se ela quiser, envia-a ao telemóvel à hora escolhida.
- **Aulas gravadas:** o lugar do vídeo está pronto no topo de cada aula, com capítulos.
- **Site:** mostra a app com ecrãs verdadeiros; a app instalada abre logo no Início.
- **Corrigido:** as cores compradas para o avatar não batiam certo com o nome.
- **Mais leve:** a app deixou de pedir as imagens 3D, a mascote e dois tipos de letra.
- **Registos:** só se acrescentaram duas chaves no aparelho, `x80-objetivos` e `x80-desafios`, e a entrada `lembrete` no documento dos avisos. As regras do Firestore não mudaram.

## site-v7.0.1 · 23-12-2026 · tocar num tópico abre a aula (Study 7.0.1, Freelancer 7.0.1)
- **Corrigido:** em Aprender, tocar num tópico, em «Ler a aula» ou em «A seguir» deixava o ecrã em branco. O atributo do botão (`data-ir`) já era usado pela navegação geral da app. Passa a `data-topico`.
- **Rede de segurança:** se alguma parte da app pedir um ecrã que não existe, abre-se Hoje e o erro segue para o relatório, em vez de ficar tudo vazio.
- **Avisos:** têm o estilo dos cartões da app e, no fim de uma sessão, aparecem em cima para não taparem os botões.
- **Fim da sessão:** quem veio de uma aula já não vê dois botões para o mesmo sítio.
- **Ensaio:** `aulas.mjs` passa a fazer o caminho a tocar (tópico, aula seguinte, anterior, praticar), em Filosofia e em Matemática. Antes abria as aulas pelo código e por isso não apanhou a falha.

## site-v7.0 · 23-12-2026 · aprender antes de praticar (Study 7.0.0, Freelancer 7.0.0)
Pedido do Kaizer de 23-12: nem toda a gente sabe a matéria de cor, por isso cada tópico com exercícios passa a ter a explicação ao lado.
- **Aulas:** 747, uma por tópico, em dez disciplinas (cerca de 102 mil palavras). Cada uma tem uma pergunta de arranque, a ideia em poucas palavras, uma imagem para a fixar, secções, um exemplo resolvido passo a passo, o erro mais comum, as palavras do glossário e duas perguntas rápidas. Os textos estão em `pronex_study/_aulas/`.
- **Aprender:** separador novo em Estudar, com todos os tópicos da matéria por ano e tema, o que já foi lido e a aula seguinte. Endereços próprios: `#aprender` e `#aula/<matéria>/<tópico>`.
- **Cartão do tópico:** tocar num tópico já não leva logo aos exercícios; mostra Aprender, Praticar e Rever.
- **Pistas:** três por exercício, uma de cada vez. A terceira risca uma opção errada ou dá um passo, e conta como não ter acertado à primeira. Nenhuma diz a resposta (confirmado nos 4010 exercícios).
- **Matéria no exercício:** abre a aula na parte que serve para a pergunta.
- **Nex:** responde com as aulas (versão simples, exemplo resolvido, erro mais comum), faz um plano para o dia e abre a aula certa. O ecrã inicial tem cinco caminhos. Corrigido: perguntas curtas em que não reconhecia a palavra principal.
- **Matérias mais claras:** cada tema abre e fecha; o ícone de cada tópico diz de que trata; Praticar ficou só com o que serve para praticar, e o mês, o objetivo, os pontos e a loja passaram para Perfil, Progresso.
- **Pesquisa:** encontra aulas de todas as matérias (antes, só exercícios e fórmulas de Matemática).
- **Peças 3D novas:** aula, pista, degraus, cuidado, ideia, pergunta, marcador, ampulheta e mapa.
- **Código:** os estilos das disciplinas saíram do JavaScript para `css/disciplinas.css`; o trilho antigo, o arranque antigo, 105 classes e 24 KB de estilos sem uso saíram; todos os ícones do Study vêm da biblioteca comum.
- **Corrigido:** faltava Estatística nos filtros das fórmulas; as letras das opções liam-se mal no tema claro; dois botões da correção apareciam colados.
- **Convites:** o link para convidar colegas levava a uma página de apresentação da versão 1.44, com a mascote antiga. Passa a levar à página do Study no site; o endereço antigo continua a funcionar.
- **Ensaio novo:** `.github/pronex/app/aulas.mjs` abre todas as aulas em 360 px e verifica as pistas, a pesquisa e o Nex.
- **Registos:** só se acrescentou uma chave no aparelho, `x70-aulas` (as aulas lidas). Nada mudou de nome. As regras do Firestore não mudaram.

## site-v6.2 · 22-12-2026 · tudo mais liso e o Nex a falar (Study 6.2.0, Freelancer 6.2.0)
Feito a partir da gravação do Kaizer de 22-12.
- **O Nex em 3D corre à parte da página** (`comum/nex-fio.js`): deslizar, tocar e mudar de ecrã já não esperam por ele. Com o Nex à vista, o fio principal passou de 99 % para 26 % de ocupação num telemóvel lento simulado, e o ecrã de 36 para 60 imagens por segundo. Onde o aparelho não deixa, corre na página como antes.
- **Ritmo:** mexe-se ao ritmo do ecrã, também parado (antes, 30 imagens por segundo). Se o aparelho não aguentar, desenha com menos pontos e depois passa a metade das imagens, sempre certas.
- **Desenho mais leve:** as cores de cada face escolhem-se uma vez por vértice e não em cada ponto do ecrã; a imagem é a mesma.
- **Ecrã do Nex:** o índice das matérias faz-se aos bocadinhos. As tarefas que prendiam o ecrã ao abri-lo desceram de 1233 para 100 ms, no mesmo telemóvel simulado.
- **Cartões:** a entrada ao deslizar já não obriga a página a calcular posições a meio do trabalho.
- **Sem vidro fosco:** as barras do menu, os topos fixos e os fundos das janelas passam a cores quase sólidas. O desfoque obrigava a placa gráfica a refazer o que está por trás em cada imagem.
- **Escolha da matéria:** a luz do fundo muda de cor aos poucos em vez de saltar.
- **Vídeo de boas-vindas refeito:** 60 imagens por segundo; arrasto de câmara nas viagens; o Nex ocupa a altura do ecrã, aponta para o que se fala e diz o texto, com a boca a acompanhar; as peças que ficavam atrás do telemóvel estão inteiras e à vista; «Agora é contigo.» entra letra a letra com o Nex ao meio; no fim, o logótipo com volume e PRONEX em grande, em Exo 2.
- **Voz:** gerada por computador (Piper, voz portuguesa «tugão», dados em domínio público), provisória até haver a gravação do Kaizer. `comum/_fabrico/filme/labios.py` transforma qualquer gravação na boca do Nex.
- **Anúncios das matérias:** 60 imagens por segundo, entradas mais suaves e o Nex maior no fim.
- **Registos:** nenhuma chave, campo ou coleção mudou. As regras do Firestore não mudaram.

## site-v6.1 · 22-12-2026 · o Nex é o guardião, com 82 animações (Study 6.1.0, Freelancer 6.1.0)
- **A mascote:** o Nex passa a ser o guardião de cristal, com coroa, armadura e capa (`comum/_fabrico/guardiao.py`). O grifo sai.
- **Animações:** 65 de corpo inteiro e 17 de cara, em `comum/nex3d.js`. A lista está em `comum/_fabrico/ANIMACOES.md`. Passa-se de uma para outra sem saltos e, quando ninguém lhe toca, o Nex distrai-se sozinho.
- **Na app:** em Hoje, o gesto combina com o que ele diz; num exercício, muda conforme as respostas seguidas; no fim, conforme o resultado. No Freelancer aparece quando uma pesquisa não encontra nada, sem conversas, sem publicações, sem grupos e nos avisos em dia.
- **Vídeos:** o de boas-vindas e os vinte das matérias filmados de novo com ele.
- **Ficheiros novos em vez de trocados:** as imagens estão em `comum/nex/guardiao/` e o modelo em `comum/modelos/guardiao.json`, para nenhum aparelho misturar a mascote antiga com a nova. Os antigos ficam nesta versão para quem ainda tem a 6.0 aberta e podem sair na próxima.
- **Início:** em janelas entre 960 e 1180 px, «Comunidade» já não sai do cartão.
- **Tema claro:** a ligação «Preciso de ajuda» dos exercícios de escrita lê-se bem em todas as matérias.
- **Registos:** nenhuma chave, campo ou coleção mudou. As regras do Firestore não mudaram.

## site-v6.0 · 22-12-2026 · uma matéria de cada vez, o grifo, capas e vídeos (Study 6.0.0, Freelancer 6.0.0)
- **Estrutura do Estudar:** na primeira vez a pessoa vê o vídeo de boas-vindas e escolhe uma matéria. Só essa aparece em Hoje e em Praticar; as outras ficam guardadas em Matérias, com o progresso. Muda-se a qualquer momento. Ecrãs novos: Hoje (capa, exercício seguinte e caminho do tema), Praticar (todos os treinos em cartões) e Matérias.
- **O Nex:** passa a ser um grifo de cristal, modelado em Blender (`comum/_fabrico/grifo.py`), com braços, asas, olhos, bico e orelhas articulados. Na app mexe-se em 3D (`comum/cristal3d.js`, `comum/nex3d.js`): acena, aponta, pensa, festeja, abre as asas e acompanha a barra do exercício. Em aparelhos sem WebGL, ou com «Reduzir movimento», mostra-se parado.
- **Capas:** uma por matéria, por parte da app e por página do site (`comum/capas/`).
- **Vídeos:** boas-vindas (1 minuto) e um anúncio por matéria (14 segundos), deitados e ao alto (`comum/videos/`), com leitor próprio. Música e sons compostos de raiz em `comum/_fabrico/filme/musica.py`.
- **Um só cartão** (`pxCartao`) no Study, no Freelancer e no site: imagem 16:9 em cima, nome e uma linha de texto.
- **Abertura animada:** o logótipo parte-se em cristais e volta a juntar-se; ecrãs de arranque para iPhone e iPad; ícone novo com o logótipo verdadeiro.
- **Sons:** cada tipo de botão tem o seu, feito no aparelho. Desligam-se em Perfil › Definições.
- **Site:** topo com o vídeo, quatro caminhos, dez matérias com anúncio, «O que o teu negócio costuma precisar» num só cartão de cada vez, capas no topo das páginas. «O teu dia» mostra só a matéria em foco.
- **Registos:** só se acrescentaram chaves (`x30-foco`, `x30-video`, `pronex-som`). As regras do Firestore não mudaram.

## site-v5.0 · 22-12-2026 · tudo ligado, com um visual novo (Study 5.0.0, Freelancer 5.0.0)
A partir desta versão, o site, o Study e o Freelancer têm o mesmo número.
- **Peças 3D próprias:** 49 imagens de cristal, feitas em Blender na linguagem do logótipo (`comum/pecas/`, fontes em `comum/_fabrico/`): uma por disciplina, por área de trabalho, por liga, por conquista e por formato de site, mais a cena de abertura. Substituem os quadrados com letras, as medalhas e os hexágonos cinzentos.
- **Uma pasta comum (`comum/`):** ícones (biblioteca Phosphor, licença MIT), peças, cabeçalho do perfil, pontes entre partes, pesquisa cruzada e estilo, usados pelo Study, pelo Freelancer e pelo site.
- **Um só perfil:** o mesmo cabeçalho em Progresso e em Portefólio, com dias seguidos, XP, trabalhos feitos e avaliação média.
- **Um só sino:** no Study aparecem os avisos dos Trabalhos e da Comunidade (`link_avisos`); no Freelancer, os do Study (`notifs`). Lidos num lado, ficam lidos no outro.
- **Uma só pesquisa:** cada parte encontra ecrãs e disciplinas e continua a pesquisa na outra, com o texto já escrito.
- **Passagens:** «Perguntar a um colega» num exercício falhado, numa disciplina ou quando o Nex não sabe abre as Dúvidas preenchidas; uma dúvida ou um pedido de uma matéria abre a disciplina. Endereços novos: `#disciplina/<id>`, `#procurar`, `#perguntar`, `#area/<id>`.
- **Início:** topo novo; quem usa a app vê primeiro o seu dia (estudo, trabalhos, conversas, números do perfil e as dez disciplinas). Saem o terminal animado, a faixa de links e a secção «O problema».
- **Site:** uma peça no topo de cada página, títulos numa só cor, sem etiquetas por cima dos títulos nem letra de máquina.
- Matemática passa a ter o mesmo topo das outras disciplinas. Reações das publicações com ícones em vez de emojis.
- Página inicial vista em 21 larguras, de 320 a 1920 px, sem texto cortado nem página mais larga do que o ecrã.
- Nenhuma chave, campo ou coleção mudou de nome. As regras do Firestore não mudaram.
- Ensaios: `menu.mjs` confirma as passagens entre partes e que todas as peças existem; `e2e.mjs` e `link-e2e.mjs` confirmam o sino único.

## site-v4.0.1 · 21-12-2026 · acertos no telemóvel (Study 1.55.1, Freelancer 0.26.1)
- **Barra de baixo:** os nomes dos cinco separadores cabem sempre inteiros (a 375 px «Comunidade» ficava cortada).
- **Topo das páginas do site:** no telemóvel e no tablet o cartão do topo começava 33 px por baixo do cabeçalho; agora vê-se inteiro. No Orçamento sai o espaço vazio por cima do título. Sai também a linha clara por baixo do cabeçalho.
- **Ensaios:** o menu passa a ser testado a 320, 375, 820 e 1366 px e confirma que os nomes cabem e que o topo não fica tapado. A verificação do PIN do painel compara com o hash esperado (a antiga falhava por acaso, 1 em 510).

## site-v4.0 · 21-12-2026 · uma só app, um só menu (Study 1.55.0, Freelancer 0.26.0)
- **Um menu em todo o lado:** Início, Estudar, Trabalhos, Comunidade e Perfil, iguais no site, no Study e no Freelancer. Substitui os três menus antigos (16 separadores), a faixa Início · Study · Freelancer e o grupo «Apps PRONEX». Cada separador tem os seus ecrãs numa linha (telemóvel) ou na barra lateral (computador).
- **«O teu dia»** no Início: exercícios que faltam, trabalhos à espera e mensagens por ler, só para quem usa a app naquele aparelho (resumo local `pronex-resumo`, que sai ao terminar a sessão).
- **O antigo Início do Freelancer** foi repartido por Trabalhos › Resumo e Comunidade › Publicações.
- **Um só registo:** quem já estuda na PRONEX não repete nome, foto nem idade para usar os Trabalhos.
- **Endereços novos no Study** (`#disciplinas`, `#nex`, `#ranking`, `#turma`, `#perfil`); os do Freelancer não mudaram.
- **Mais rápido:** as leituras de entrada do Freelancer saem ao mesmo tempo (eram sete seguidas); os ficheiros da outra parte da app ficam guardados uns segundos depois de abrir; transição entre páginas com o menu parado.
- Saiu o botão flutuante do Nex (tapava cartões): o Nex está em Estudar.
- Menu do site escrito a partir de um só ficheiro (`fonte/_nao-publicar/menu.js`). Cache `pronex-site-v12`.
- Lista de dados congelados: mais 13 chaves do Study, 2 do Freelancer e 7 coleções. Nenhum campo, chave ou coleção mudou de nome.
- Ensaio novo: `menu.mjs`.

## 25-11-2026 · anular, apagados e histórico (Freelancer 0.25.0)
- **Pedido por acabar:** se houver um rascunho de pedido, o Início mostra um aviso com «Continuar» e «Descartar».
- **Apagados recentemente:** o que se retira do portefólio ou da experiência fica 30 dias guardado no aparelho (`pl-apagados`, até 40 itens) e pode ser reposto, na conta. A seguir a retirar, o aviso traz o botão «Anular».
- **Histórico do pedido:** bloco que se abre no pedido, com as datas de publicação, alteração, início, entregas, conclusão e avaliação (calculado a partir dos campos que já existiam; nenhum campo novo).
- `pl-apagados` entrou na lista de dados congelados.

## 25-11-2026 · fila do aparelho (Freelancer 0.24.0)
- Cada escrita do Freelancer fica também guardada no aparelho (`pronex-link-fila-<uid>`) até o servidor confirmar. Se a app fechar antes (sem internet, por exemplo), a escrita segue quando a app voltar a abrir.
- Criações vão com a hora atualizada; alterações só seguem se o documento no servidor estiver como estava; o que o servidor recusar fica na fila marcado, sem se apagar.
- Ensaio novo em `link-e2e.mjs`: publicar um pedido sem internet, fechar a app, reabrir com internet e confirmar que chega ao servidor.

## 25-11-2026 · guarda dos dados (Study 1.49.0, Freelancer 0.23.0)
- **Regra fixa:** nenhuma atualização pode perder registos dos utilizadores (ver `CLAUDE.md`).
- **`js/guarda.js`** (igual nas duas secções): antes de cada versão nova, e uma vez por dia de uso, guarda no aparelho uma cópia de tudo o que a app lá tem (ficam as 6 mais recentes). Janela «Os meus registos e cópias» para ver o que a conta tem e descarregar ou repor uma cópia.
- **Ensaio de preservação** (`.github/pronex/app/preservacao.mjs`): abre a versão atual por cima de dados gravados pelo Study 1.48.0 e pelo Freelancer 0.22.0 e confirma que nenhum registo desaparece. Passou a fazer parte dos testes.
- **Lista de dados congelados** (`.github/pronex/dados-congelados.json`): chaves do aparelho e coleções do Firestore que não podem mudar de nome nem desaparecer.
- Regras do Firestore publicadas a 25-11-2026 (18:55), a pedido do Kaizer.

## site-v3.6 · 25-11-2026 · a mesma estrutura no computador nos três
- **Grelha comum:** site, Study e Freelancer usam a mesma coluna lateral de 250 px, 36 px de intervalo e 1320 px de largura máxima, centrada. A barra lateral do site deixou de estar encostada à esquerda do ecrã.
- **Grupo «Apps PRONEX»** na barra lateral do Study e do Freelancer (`js/marca.js`), igual ao do site; no computador a faixa do topo dessas secções sai. No telemóvel fica como estava.
- **Study 1.48.0:** a versão nova entra sozinha (já não depende do botão «Atualizar»), salvo a meio de um exercício ou de um texto.
- **Freelancer 0.22.0:** «Os teus primeiros passos» numa linha que abre.
- Cache do site: `pronex-site-v11`.

## site-v3.5 · 25-11-2026 · o mesmo fundo nos três; Início do Study sem piscar
- **Site:** o fundo da página passa a ser o do Study e do Freelancer (os mesmos dois brilhos, no escuro e no claro) e a barra lateral assenta nesse fundo, sem cor própria nem risco. Cache `pronex-site-v10`.
- **Study 1.47.0:** o Início deixou de piscar (o cartão de instalar repetia a animação a cada redesenho; a página era construída um fotograma depois; os perfis dos colegas redesenhavam o Início a cada mudança, agora no máximo de 20 em 20 s). Ordem fixa: cumprimento e título, revisão de hoje, «O que estudas?» numa linha que abre, e o convite para instalar no fim. A escolha em «O que estudas?» já não se perde a meio.

## site-v3.4 · 25-11-2026 · o site com a estrutura da app PRONEX
- **Como o Study:** no computador, barra lateral fixa com o escudo, as páginas (com ícones), o grupo «Apps PRONEX» (Study e Freelancer) e, em baixo, o estado, a língua, o tema e o orçamento. No telemóvel e no tablet, barra de baixo com Início, Serviços, Study, Freelancer e «Mais» (abre o menu com o resto e os contactos).
- **Topo de cada página num cartão** com o degradé azul-violeta e a linha ciano → violeta, como o cartão de entrada do Study.
- **Tema escuro por omissão**, como as duas apps (o claro fica só quando se escolhe). A faixa Início · Study · Freelancer sai do site (continua nas apps, para voltar ao início).
- Grelhas que passavam a largura com a barra lateral (comparação de formatos, orçamento, contactos, passos) acertadas entre 960 e 1400 px. Cache `pronex-site-v9`.

## site-v3.3 · 24-11-2026 · a app PRONEX abre na marca; política de segurança
- **App PRONEX:** a faixa de abas Início · Study · Freelancer passa a estar também no site (26 páginas), por cima do cabeçalho; o logótipo do cabeçalho deixa de se repetir. Uma app instalada (incluindo ícones antigos do Study ou do Freelancer) abre sempre no início da marca.
- **Segurança:** nova política de segurança (`seguranca.html` e `en/security.html`) só com o que o código faz de facto, ligada no rodapé de todas as páginas, no sitemap e na política de privacidade do Study; `/.well-known/security.txt` com o contacto para reportar falhas. Cache `pronex-site-v8`.
- **Study 1.45.0:** abre dentro da app PRONEX; a aba «Site» chama-se «Início».
- **Freelancer 0.20.0:** só com conta (saiu «Experimentar sem conta»; o modo de demonstração fica só para testes em localhost); política de segurança de conteúdo (CSP) e `referrer` restrito.

## site-v3.2 · 24-11-2026 · auditoria, 2.ª ronda
Nova passagem com axe, Lighthouse, html-validate, ESLint e uma verificação dos alvos de toque (26 páginas do site em 4 larguras e 2 temas; ecrãs do Study e do Freelancer), já sobre a v3.1.
- **Site:** contactos do rodapé, «ligação direta» das perguntas, faixa de serviços e link «Manutenção» (Serviços) com pelo menos 24 px de altura também com rato; logótipo em WebP de 76 px (4 KB em vez de 9 KB, em 38 sítios); numeração das secções do CSS corrigida (havia duas «22»). Cache `pronex-site-v7`.
- **Study 1.44.1:** sem recarregamento inútil na primeira visita (FCP no telemóvel de 7,7 s para 2,6 s no Lighthouse); nomes acessíveis certos (XP, moedas, visita guiada, menu de baixo); escudo 4 vezes mais leve; 13 variáveis e funções mortas retiradas.
- **Freelancer 0.19.1:** links de texto com 24 px; nomes próprios para o menu de baixo e as áreas principais; escudo 4 vezes mais leve.

## site-v3.1 · 24-11-2026 · auditoria: tema comum e correções no site e nas duas secções
- **Tema comum:** a escolha claro/escuro fica em `pronex-tema-comum` e vale no site, no Study e no Freelancer.
- **Site:** título da página inicial com o que a PRONEX faz (PT e EN); descrições das páginas Study e Freelancer dentro do tamanho que o Google mostra; o resumo dessas páginas deixou de ser um `aside` dentro do conteúdo principal; a lista de valores (Sobre) recebe foco quando desliza no telemóvel; `clip` e `word-break: break-word` (obsoletos) trocados por `clip-path` e `overflow-wrap`.
- **Study 1.44.0:** zona principal (`main`) e título de nível 1 em todos os ecrãs; `type` em todos os botões; contraste do nome da liga no tema claro; alvos de toque e tamanhos de letra mínimos; 6 declarações de CSS repetidas ou obsoletas.
- **Freelancer 0.19.0:** uma proposta recusada por falha passageira volta a ser enviada inteira; `type` em todos os botões; o título do pedido deixou de ser um cabeçalho dentro de um botão; alvos de toque e tamanhos de letra mínimos.
- Cache do site: `pronex-site-v6`.

## site-v3.0 · 24-11-2026 · o site com o mesmo visual do Study e do Freelancer
- **Mesmas cores:** o site passa a usar a paleta das duas secções (fundo #090B1A, cartões #12152B, violeta #6F4FF2, ciano #7FE0FF; no tema claro #F4F5FA, #FFFFFF, violeta #5B3DF5). Rodapé, terminal, cabeçalho e cor da barra do navegador acompanham.
- **Mesmas letras:** títulos em Bricolage Grotesque (700/800), como nas secções; o texto continua em Inter. As letras são servidas pelo próprio site (`fontes/bricolage-latin-*.woff2`).
- **Mesmos botões e cantos:** botão principal violeta com base mais escura que afunda ao carregar; cantos de 12/18/24 px nos cartões.
- **Faixa de abas e ecrã de abertura das secções** (`css/marca.css`, igual no Study 1.43.1 e no Freelancer 0.18.1) usam as mesmas cores.
- Cache do site: `pronex-site-v5`.

## site-v2.5 · 24-11-2026 · organização simples: o site primeiro, o Study e o Freelancer lá dentro
- **A app instalada abre o site** (`start_url` "/"). A entrada `/app/` e a página `apps.html` deixam de existir como ecrãs: só reencaminham para o site.
- **Página inicial:** a secção «Study e Freelancer» fica só com os dois cartões (sai a faixa «Tudo numa só app»). O menu continua com «Study» e «Freelancer».
- **Dentro das secções:** as abas do topo passam a ser Site · Study · Freelancer; sai a lista que abria no nome da marca e a ligação repetida no fim do Início do Study.

## site-v2.4 · 24-11-2026 · a marca primeiro, com abas em todos os ecrãs
- **A app abre sempre no início da marca** (`app/index.html`): o escudo, PRONEX e um cartão para cada secção. Já não salta sozinha para a última secção; essa fica só marcada com «Continuar».
- **Abas da PRONEX em todos os ecrãs:** Início · Study · Freelancer, numa faixa no topo da entrada, do Study e do Freelancer (`css/marca.css` e `js/marca.js` das duas secções). Sai a meio de um exercício e numa conversa aberta no telemóvel, para dar espaço.
- Atalhos para o site (Serviços, Portfólio, Contacto) na entrada da app.

## site-v2.3 · 24-11-2026 · uma só app PRONEX, com Study e Freelancer
- **Uma só app, «PRONEX».** O manifesto do site (`site.webmanifest`) passa a ser o da app: abre em `/app/` e o âmbito é o site inteiro, por isso o Study, o Freelancer e o site abrem na mesma janela. Quem já tinha a Pronex_Study ou a Pronex_Link instalada recebe a atualização para «PRONEX».
- **Entrada da app** (`app/index.html`): a marca PRONEX e a escolha entre Study e Freelancer. Da segunda vez em diante abre logo a última secção usada. Substitui a app com separadores e molduras da v2.2 (escolha do Kaizer): cada secção abre em ecrã inteiro e mostra só a marca PRONEX, e o topo serve para trocar de secção. Saem `app/app.css`, `app/app.js` e `app/app.webmanifest`.
- **Menu:** «Study» e «Freelancer» no lugar de «Apps», cada um com a sua página (`study.html`, `freelancer.html`, `en/study.html`, `en/freelancer.html`). No computador o menu fica Serviços, Portfólio, Study, Freelancer, Sobre e Contacto; «Guias» passa para o menu do telemóvel e para o rodapé.
- Página inicial e `apps.html` («A app PRONEX») com os nomes das secções e os mesmos ícones do topo da app.
- **Logótipo:** o escudo de cristal com a coroa azul-clara passa a ser o do cabeçalho, do rodapé, da página Sobre, dos dados estruturados e dos ícones do site (favicon e ecrã principal).
- O service worker do site guarda a entrada da app e o escudo, para a app abrir sem internet.

## site-v2.2 · 24-11-2026 · a app PRONEX
- **App PRONEX** (`app/`, fonte em `fonte/app/`): as duas apps numa só, com um separador no topo para **Estudos** (Pronex_Study) e outro para **Freelancer** (Pronex_Link). Cada separador mostra a app verdadeira numa moldura do mesmo site: a conta é a mesma e trocar de separador não perde o que estava aberto.
- Instalável (`app/app.webmanifest`, nome «PRONEX»), com atalhos para cada separador; lembra o último separador usado; os links de uma app para a outra trocam de separador.
- Site: faixa «Tudo numa só app» na página inicial e na página Apps (PT e EN); atalho no manifesto do site.
- Pronex_Study 1.40.1 e Pronex_Link 0.15.1: dentro da app PRONEX, entrar com o Google por redirecionamento abre a app no ecrã inteiro (a página do Google não abre em molduras).

## site-v2.1.1 · 24-11-2026 · correções na entrada das apps
- Entre 960 e 1099 px de largura, o botão «Calcular orçamento» do cabeçalho partia em duas linhas depois de o menu ganhar «Apps»; os links do menu ficam mais juntos nessa largura e o botão fica numa linha.
- O cartão e o atalho da Pronex_Study mostram o ícone atual da app (`pronex_study/icons/v2/`).

## site-v2.1 · 24-11-2026 · apps da marca no site
- Página nova **Apps** (`apps.html` e `en/apps.html`) com a entrada nas duas apps: **Estudos** (Pronex_Study) e **Freelancer** (Pronex_Link), com a mesma conta.
- Secção «Apps PRONEX» na página inicial (PT e EN), «Apps» no menu e no rodapé de todas as páginas.
- Atalhos para as duas apps no manifesto do site (ao carregar sem largar no ícone do site instalado); sitemap e `llms.txt` atualizados.

## site-v2.0 · 23-11-2026 · as 100 melhorias

**Segurança**
- Regra CSP em cada página (só corre o código do próprio site) e política de referência.
- Formulários: pausa de 30 segundos entre envios, recusa de envios em menos de 3 segundos, campo-armadilha, número do pedido (PX-AAMMDD-XXXX).
- Ligações externas com `noopener noreferrer`; `security.txt`; Dependabot e CodeQL; testes que falham se faltar a CSP ou se uma imagem tiver metadados.
- Política de privacidade atualizada (GitHub Pages, email automático, o que fica guardado no navegador, transferências para fora da UE).

**Sistema**
- A versão comentada passou a viver no repositório (`fonte/`); o GitHub constrói, testa e publica sozinho.
- `.nojekyll`; saíram `_headers` e `_redirects` (só serviam no Netlify).
- Imagens em AVIF; fontes cortadas aos caracteres usados (−13 KB); carimbo `?v=` automático.
- Títulos pensados para pesquisa, tipo de página nos dados estruturados, imagem de partilha própria para cada página, `llms.txt`.
- Vigia de 6 em 6 horas; Lighthouse: desempenho 95, acessibilidade 100, boas práticas 100, SEO 100.

**Design**
- O polimento de 20-11 passou para as regras originais do CSS (sem camada por cima).
- Telemóvel com o LifeCatch ao lado do terminal no topo; logótipo do Sobre sem auréola nem flutuação.
- Títulos sem ponto final; etiquetas como comentários de código (`// Nome`), sem maiúsculas espaçadas.
- Escala de espaços em múltiplos de 4 px, três tamanhos de cantos, números com largura fixa.
- Tema claro mais azulado e cinzento pequeno mais escuro; WhatsApp só com o ícone; faixa de serviços com ligações.
- Tablet com preços em 2 colunas; impressão do orçamento só com a estimativa e os contactos.

**Mecânicas**
- Orçamento: copiar link, comparação ao trocar de formato, total do 1.º ano da manutenção, aviso calmo ao sair.
- Questionário guarda as respostas durante a visita e explica a sugestão.
- Perguntas frequentes com endereço próprio e botão de copiar; pesquisa nos guias; filtro do portfólio no endereço.
- Página de obrigado (formulários sem JavaScript) e email automático para o cliente.
- Marcação: botão para juntar a conversa ao calendário (.ics).
- Língua escolhida lembrada; atalho T para o tema; próxima vaga configurável; página do estado do projeto.
- Service worker do site: as páginas visitadas abrem sem rede.

## site-v1.1 · 20-11-2026 · polimento visual
- Cor de destaque sólida, sem brilhos nem animações em ciclo; endereço real (pronexprotocol-ui.github.io) nos dados para o Google.

## site-v1.0 · 21-10-2026 · primeira publicação no GitHub Pages
