# PRONEX · regras para quem mexe neste repositório

## Regra fixa (25-11-2026, pedida pelo Kaizer)
Nenhuma atualização do site, do Study (`pronex_study/`) ou do Freelancer (`pronex_link/`) pode perder registos dos
utilizadores: pedidos, propostas, trabalhos, entregas, conversas, portefólio e progresso de estudo.

Na prática:
- Não mudar nem apagar as chaves onde os dados ficam guardados (`localStorage`, IndexedDB e coleções do Firestore).
- Uma versão nova pode acrescentar campos; não pode remover nem renomear campos existentes.
- Antes de converter dados para um formato novo, guardar uma cópia do formato antigo e só a apagar depois de confirmar a conversão.
- A troca de versão (service worker) limpa só a cache dos ficheiros da app, nunca os dados.
- Não publicar sem um teste que abra a versão nova por cima de dados da versão anterior e confirme que nada falta.
- Apagar dados de um utilizador só a pedido dele, com confirmação.

Como se cumpre:
- `.github/pronex/dados-congelados.json` lista as chaves e coleções onde os registos ficam. Só se acrescenta; nunca se tira.
- `.github/pronex/app/preservacao.mjs` abre a versão atual por cima de dados de versões anteriores (`app/dados-antigos/`) e falha se faltar algum registo. Corre nos testes; sem passar não se publica. Ao lançar uma versão que mude o formato dos dados, junta-se um ficheiro novo a `dados-antigos/` com dados da versão anterior.
- `js/guarda.js` (igual no Study e no Freelancer, primeiro script a correr) guarda no aparelho uma cópia dos dados antes de cada versão nova.

## Como a app está feita
- A PRONEX é uma só app com um só menu (Início, Estudar, Trabalhos, Comunidade, Perfil). O mapa está em `ESTRUTURA.md`. Site, Estudar e Trabalhos são tratados em conjunto: cada alteração é feita e testada nos três, no telemóvel, no tablet e no computador, em claro e em escuro.
- **O menu está num só sítio:** `comum/menu.js`. O site escreve-o ao construir e as apps desenham-no ao abrir. A pesquisa é `comum/procurar.js`, a abertura é `comum/abertura.js`, o estilo é `comum/estilo.css` (tudo) e `comum/pronex.css` (as duas apps).
- **O site** gera-se: textos e páginas em `fonte/_nao-publicar/site/`, `node fonte/_nao-publicar/gerar.js` escreve `fonte/*.html`, e o `construir.js` faz a versão publicada na raiz. Nunca se editam à mão os HTML de `fonte/` nem os da raiz.
- Endereço (24-12-2026, pedido do Kaizer: o link sem «study»): a app abre em `/pronex/`. Edita-se em `pronex_study/` e corre-se `node fonte/_nao-publicar/espelho.mjs`, que copia tudo para `pronex/`; nunca se edita `pronex/` à mão. `/pronex_study/` não se apaga: leva ao endereço novo e serve quem instalou lá a app. O ensaio é `morada.mjs`.
- `css/marca.css`, `js/marca.js` e `js/guarda.js` têm de ser iguais byte a byte em `pronex_study/` e `pronex_link/`.
- O site, Estudar e Trabalhos têm o mesmo número de versão, que se muda só com `node fonte/_nao-publicar/versao.mjs X.Y.Z` (`--ver` confirma). Ao refazer figuras, sobe-se `imagens` nos dois `sw.js`.
- **Guardar no aparelho** (`comum/sw-apps.js`): a página vem da internet, e cada ficheiro de código leva `?v=VERSÃO` e só se usa a cópia com esse endereço exato. Nunca se procura em todas as caches (`caches.match`): era isso que abria a app em branco depois de atualizar. O ensaio é `atualizar.mjs`; um ficheiro novo entra em `FILES` (indispensável) ou em `RESTO`.
- As regras do Firestore só são publicadas pelo Kaizer ou com a autorização dele.
- Sem IA na nuvem dentro da app; sem segredos no código. A Wikipédia só é consultada pelo Nex depois de a pessoa autorizar (`x90-wiki`).
- A barra de cima (`.pxh`) tem altura fixa na página. O bloco são duas placas; a descer, a de baixo recolhe para trás da de cima só com `transform`. Se a altura mudasse, a página tremia.
- **Um toque conta sempre (27-12-2026).** Um ecrã que se redesenha com dados da rede troca o botão a meio do toque e o toque perde-se. Toda a função que desenha um ecrã passa por `pxSossego` (`comum/pronex.js`, 9b): espera que o dedo levante e que a página pare. O que a pessoa pede desenha-se logo. Ensaio: `toques.mjs`.
- **Abre-se uma coisa de cada vez (27-12-2026, 9.5.1).** Da primeira vez, a ordem é o vídeo, a escolha da matéria, a volta guiada e, no fim, as novidades. O que abre sozinho espera que não haja nada aberto, e o que está por cima (`.pxt`, `.pxgu`, `.pxmov`) nunca fica `inert`.
- **Nenhum botão fica calado.** Um botão que não pode fazer nada explica porquê; não se deixa apagado (`disabled`) sem texto ao lado. Enviar sem texto leva à caixa. Um ficheiro que falhe a carregar avisa e tenta outra vez no toque seguinte.
- `js/guarda.js` só recarrega uma app que nunca chegou a mostrar nada. A página de entrada conta como aberta.
- Arranque: todos os `<script src>` das apps levam `defer`, e as folhas de estilo do corpo têm `preload` no `<head>`.

## Desenho (palavras do Kaizer nas gravações de 24 e 25-12-2026; substitui todas as regras de desenho anteriores)
- Painéis de cor sólida, letra grande, uma figura por ecrã.
- **Máximo de conteúdo, mas arrumado:** nunca resumir nem apagar conteúdo que já existe. Quando é muito, reparte-se por separadores, dobras e filas, para a pessoa ver uma coisa de cada vez. Antes de tirar um texto, confirmar que ele está noutro sítio.
- **Proibido:** cristal, texturas, degradês, brilhos, fundo só preto, ícones metidos em quadradinhos, setas «→» no fim dos botões, listas de ✕, travessões de progresso nos vídeos, pontos soltos a fazer de caminho, figuras cortadas na margem de um painel.
- Figuras 3D (`comum/objetos/`): cor sólida com luz e sombra e **muito pormenor** (costuras, parafusos, serrilhas, pano, papel), nunca só formas geométricas. As das matérias (`comum/materias/`) também são 3D desde a 9.5, **sem linhas pretas à volta** (`figuras/mat3d.py`). Só os avatares (`comum/avatares/`) são a tinta, a condizer com ele. Cada figura mostra o assunto de que fala. Fazem-se com `comum/_fabrico/` (ver `LEIA-ME.md`). Nenhuma imagem é cortada.
- Cada matéria e cada área têm a sua cor, sempre a mesma (`pxCorDe`, `corArea`).
- O logótipo (escudo com coroa) nunca se redesenha. O nome do separador do navegador é sempre «PRONEX».
- A figura da PRONEX é o Kaizer em 2D: um personagem próprio, desenhado e animado por código. Edita-se em `comum/_fabrico/kz/` e junta-se com `node comum/_fabrico/kz/junta.mjs`, que escreve `comum/kz.js` (compactado; nunca se edita). **Os desenhos dele (pasta «Reações») são só referência de estilo e de como ele é: nunca se usam como imagem, nem se copiam essas reações** (pedido de 25-12-2026, 14:02). Um gesto novo é uma linha em `G` (`gestos.js`); as imagens paradas saem de `node comum/_fabrico/kz.mjs` (`SO=gesto` faz só essa). Aparece inteiro, ou da cintura para cima quando assenta numa borda; só uma figura grande por ecrã.
- **Como ele é e como se mexe (25-12-2026, 18:22):** calças pretas, boné justo à cabeça, colar por baixo do casaco e por cima da t-shirt (atenção à ordem das camadas), olhos direitos (nunca puxados), sorriso largo e quase plano (nunca redondo, em «U»), pés a apontar para a frente e nunca um para cada lado. O movimento tem de fazer sentido na física: dobra antes de saltar, sobe a travar e cai a acelerar (`VOO`), pousa na ponta do pé, os joelhos absorvem, o pé de apoio não escorrega. Ver sempre a sequência em fotogramas antes de entregar. Chama-se Nex, como o tutor (o Kaizer trata-o assim desde 26-12-2026). A gola da t-shirt sai do capuz sem falhas, o fio dá a volta ao pescoço e, quando lê, o livro fica à frente do casaco.
- A PRONEX não se identifica por uma terra (nada de «Lousã, Portugal»).
- O menu é um só bloco. No telemóvel mostra só nomes inteiros.
- **Movimento (27-12-2026):** anima-se só `transform`, `translate`, `scale`, `rotate` e `opacity`; nunca altura, largura, margens, sombras ou degradês. O que entra ao deslizar é estilo (`comum/estilo.css`, parte 12, `animation-timeline`), nunca código a ouvir o `scroll`, e nada fica transparente à espera. O Nex desenha-se num `Worker` (`comum/_fabrico/kz/motor.js`); não voltar a pô-lo na linha principal. Mede-se com o processador a um quarto da velocidade: 55 imagens por segundo ou mais, parado e a deslizar. Ensaio: `movimento.mjs`.
- **A cena do Início** tem 87 imagens (`figuras/cena.py`) e a peça que roda 108 (`figuras/gira.py`). O movimento persegue o dedo com suavidade; uma frase sai antes de a seguinte entrar. O Nex está grande, da cintura para cima, ao canto, e a peça sai da mão dele (gesto `entregar`, guiado pelo deslizar; as posições da palma estão em `PALMA`, no `fonte/script.js`). As frases têm a letra e o tamanho do título (`--h1`).
- **As animações têm de se ver em todos os aparelhos (27-12-2026).** Quando o telemóvel as tem desligadas, a PRONEX pergunta uma vez se as quer ligar aqui (`comum/movimento.js`, chave `pronex-movimento`); muda-se no menu. Esse ficheiro é o primeiro a correr depois da guarda e também faz uma imagem que falhou tentar outra vez.
- **Nunca apagar uma imagem ou um vídeo que uma versão já publicada pede:** quem tem a app aberta ou guardada ainda a vai buscar. As capas dos vídeos têm de se ver sempre.
- **Legendas dos vídeos (27-12-2026, 13:19):** têm uma barra só para elas, por baixo da imagem (o vídeo sobe um pouco); nunca se misturam com ele, tal como nada toca no logótipo. Letra grande, as palavras acendem ao ritmo da voz e a linha guia amarela está por baixo da que se ouve (`comum/leitor.js`). Nunca as do navegador.
- Som e música: sempre de bancos de sons (CC0), nunca feitos por código. A origem fica em `comum/sons/ORIGEM.md` e em `pronex_study/legal/licencas.html`.
- Vídeos: `comum/_fabrico/anuncios/` (ver `LEIA-ME.md`), a 60 imagens por segundo, sempre pelo leitor `pxVideo`. Cada vídeo tem uma capa desenhada (`CAPAS`), que se mostra com `pxFilme`.
- **As três apresentações (25-12-2026, 21:21):** uma para os Serviços (sites e modelação 3D), uma para Estudar e uma para Trabalhos. Explicam como funciona e o que melhora na vida da pessoa, com 3D detalhado, textos, ecrãs verdadeiros da app, sons e voz, sempre com legendas. Fazem-se com `filma-apresenta.mjs`. Qualidade de coisa que ele mostraria a um chefe: ver as cenas todas, deitadas e ao alto, antes de entregar.
- **Como se faz uma apresentação (gravações de 26-12-2026, 12:26):** um só título por cena e nenhum texto secundário no ecrã; a voz desdobra o título e nunca repete as palavras dele. O título não muda a meio da cena, há uma pausa entre cenas e a informação vem devagar. O Nex aparece grande, da cintura para cima, a explicar e a apontar para o que se fala. Nada do que se mostra é pequeno, fica descentrado ou deixa um grande espaço vazio. As peças 3D não levam a palavra PRONEX. As etiquetas ligam-se pelo meio exato, com o mesmo espaço entre todas. Cada coisa que se explica leva um exemplo (uma pergunta e a resposta, um uso e o caso). As matérias variam: nunca só Matemática. O estudo que se cita fica com o gráfico claro e a fonte pequena. Não se promete «perguntas nunca repetidas»: diz-se «sempre variadas». As pessoas de exemplo desenham-se com o motor do Nex (`anuncios/gente.mjs`), nunca em retratos redondos.
- **Regras das gravações de 26-12-2026, 21:48:** nada toca nem aperta o logótipo, em nenhuma cena de nenhum vídeo (`confere-marca.mjs`); a palavra PRONEX escreve-se sempre com a letra do logótipo (`pxNome` na app, `NOME_P` nos vídeos), nunca noutra; o conteúdo de um telemóvel nunca passa por baixo da barra de cima da app; as propostas e as pessoas de exemplo têm fotografia; as mãos ligam-se ao braço, a manga passa por cima do pulso e o cabelo é uma massa só; a voz tem emoção e respeita a pontuação portuguesa (`entoa.py`). O cérebro e as outras peças 3D têm de parecer verdadeiras, com muito pormenor.
- **Vídeos promocionais (26-12-2026):** três, um para Estudar, um para Trabalhos e um para os serviços (`promo.js`). Prendem no primeiro segundo e percebem-se em cinco: não explicam, mostram.
- **A primeira vez:** a pessoa vê o vídeo ao abrir a app, ao entrar em Estudar e ao entrar em Trabalhos, com «Passar à frente»; depois o Nex dá a volta guiada (`comum/guia.js`). Uma vez por aparelho.
- **O Nex nunca fica solto numa página:** está sentado na borda de uma peça, de pé numa base ou cortado por uma margem. No caminho dos tópicos senta-se no cartão do tópico atual e atira ao ar as letras da PRONEX (gestos `sentar` e `letras`).
- **Os vídeos existem em português e em inglês** (`-en`), com o mesmo desenho; a voz e as legendas são da língua da página. O da Comunidade vê-se da primeira vez que lá se entra.
- O sinal de erro é um X. O ícone do separador e da app é o logótipo verdadeiro (`comum/_fabrico/icone_app.py`).
- **Brincar:** os jogos estão em `pronex_study/js/jogos.js`; tocar no Nex fá-lo reagir e dizer para que serve o ecrã; as figuras 3D dos painéis arrastam-se e saltam (`comum/guia.js`). Um ecrã novo leva as suas frases em `FALAS`.
- **Apresentar os serviços (25-12-2026):** ele mostra o produto a funcionar e o que isso muda na vida da pessoa. Nunca preços, prazos em dias, o endereço do site ou «vê o preço». Pode dizer-se que os preços são baixos para o mercado e que fica pronto em pouco tempo. Uma oferta «por tempo limitado» só se publica com data de fim verdadeira. Os trabalhos mostram-se com os sites verdadeiros dos clientes a deslizar, sem rodapés com contactos; a pasta «Clientes» do computador dele só se lê.
- Não se muda o desenho da app inteira sem lhe mostrar antes um ecrã e ter o sim dele, a não ser que ele o peça.

## Textos e conteúdo
- **Títulos e frases:** o título diz o que é o ecrã ou o que se faz lá, com o nome do assunto («Treinar Psicologia», não «Praticar»); por baixo, uma frase diz para que serve. O título de um ecrã é o nome que está no menu. Nada de frases bonitas que não dizem nada.
- PT-PT, tratar por tu, frases curtas. Não se diz «turma»: a comunidade é geral.
- Perguntas: dizem tudo o que é preciso para responder e nunca falam de um manual, uma página ou um exercício que a pessoa não vê. Preferir uma situação concreta a pedir uma definição. A opção certa não pode ser muito mais comprida do que as outras (`validar-conteudo.mjs`). Os casos escrevem-se em `pronex_study/_aulas/casos/`.
- Quando a pessoa erra: «Erraste.», porquê, a resposta. As contas e a matéria abrem só se quiser.
- Aulas: cada tópico com exercícios tem a sua explicação em `pronex_study/_aulas/`; sem aula não se publica (`aulas.mjs`). Nenhuma pista pode dizer a resposta. As aulas gravadas pelo Kaizer entram por `pronex_study/_aulas/videos.json`.
- **A mesma ajuda em todas as matérias (27-12-2026).** A barra de um exercício é sempre Pista, Matéria, Fichas (em Matemática, Fórmula), a ferramenta da matéria e Rascunho, por esta ordem, e «Para consultar», em Aprender, tem as mesmas. A lista está em `pronex_study/js/instrumentos.js` (`T`) e cada ferramenta num ficheiro de `js/instr/`, que só se descarrega quando se abre. Uma matéria nova leva a sua.
- Lembretes: só para quem os liga, um por dia no máximo, nunca a quem já estudou nesse dia, e sempre com uma ideia concreta (`comum/sugestoes.js`). Nada de culpa nem de pressão.
- Em Estudar mostra-se uma matéria de cada vez (`FOCO`); as outras ficam em Matérias.
- As publicações que a PRONEX faz sozinha (`comum/comunidade.js`) aparecem sempre com o nome PRONEX, nunca como se fossem de uma pessoa.

## Antes de publicar
`preservacao.mjs`, `toques.mjs`, `movimento.mjs`, `instrumentos.mjs`, `nex.mjs`, `menu.mjs`, `defeitos.mjs`, `treino.mjs`, `aulas.mjs`, `morada.mjs`, `atualizar.mjs`, `link-demo.mjs`, `study-lint.mjs`, `link-lint.mjs`, `.github/pronex/orcamento.mjs`, `validar-conteudo.mjs`, `verificar-seguranca.mjs` e `.github/site/testes.js`, mais os que precisam do Firebase simulado (correm no GitHub: `e2e.mjs`, `link-e2e.mjs`, `entrada-iphone.mjs`).
