# Os vídeos da PRONEX (9.16)

## As quatro apresentações: Serviços, Estudar, Trabalhos e Comunidade
Cada uma existe em português e em inglês (`-en`). As cenas são as mesmas: `ingles.js` troca os textos que aparecem no ecrã, o guião falado está em `guiao-<nome>-en.json` e a voz inglesa faz-se com `fala_en.py`.
Cada uma tem um guião falado (`guiao-<nome>.json`, uma frase por cena, às vezes duas) e as suas cenas (`apresenta-<nome>.js`). O que é comum às três está em `apresenta.js`:
- `cenaV(frase, cor, desenha, passagem, pausa, opções)` faz a cena com a duração da frase. `dizer(título, t)` escreve o único título. `ele(gestos, t, boca)` põe o Nex, grande, no seu lugar; `APONTA()` é o gesto de apontar para o conteúdo (para o lado, deitado; para cima, ao alto). `D()` diz onde ficam as coisas em cada formato.
- `liga` prende uma etiqueta a um ponto, pelo meio exato; `fila` centra uma linha de fichas com espaços iguais; `toque` e `anda` desenham o cursor e o caminho dele; `ecra`, `monitor` e `tablete` mostram ecrãs verdadeiros; `desliza` faz andar a página inteira de um cliente; `peca` e `quadro` mostram objetos e sequências 3D.
- As pessoas de exemplo (a Rita e o Tomás) saem de `gente.mjs`, que troca as cores, o cabelo e a roupa ao motor do Nex e escreve `gente.js`. Em `eu(…, { quem: 'rita' })`.
- Regras do Kaizer (26-12-2026): um título por cena, sem texto secundário; a voz não repete o título; nada pequeno, descentrado ou com espaço vazio.
1. **Voz:** `python3 voz-guia.py estudar <pasta dos .wav>` grava as frases e escreve `voz-estudar.json`: a duração, o segundo de cada palavra e a boca dele, 60 vezes por segundo. É o modelo Kokoro treinado em português de Portugal (Apache-2.0), com o timbre `am_puck`. A entoação acerta-se em `entoa.py` (Praat): as perguntas sobem no fim, as que começam por «porque», «quem» ou «quanto» começam altas, as exclamações descem com força, a vírgula suspende e o ponto fecha. `*palavra*` no guião dá-lhe mais peso. Não é a voz do Kaizer; se ele quiser gravar, trocam-se os `.wav` e refaz-se o `.json`.
2. **Tempo:** cada cena dura o que dura a frase, e cada coisa entra quando ele diz a palavra (`P(frase, 'palavra', n)`). Mudar o guião obriga a rever essas palavras nas cenas. `como-se-diz.json` corrige sons (LifeCatch, Study, Freelancer).
3. **3D:** as peças que se mexem (relógio, livro, mala, padaria) são feitas no Blender por `figuras/pecas.py` e chegam a 60 imagens por segundo com `figuras/interpola.py`. A malha do relógio é o modelo verdadeiro, exportado por `pecas_relogio.py`. Onde o movimento é rápido desenham-se fotogramas verdadeiros (`N=189`, juntos com `MAIS=<pasta>`), porque o fluxo ótico deixa fantasmas; `FOLGA=120` dá margem para nada sair do quadro. Confirmar sempre alguns fotogramas do meio antes de gravar.
4. **Ecrãs:** são fotografias da app a funcionar, com pessoas e trabalhos de exemplo (`seq/ecras`). `SEQ=<pasta> node ecras.mjs` tira-as todas de uma vez e escreve `alvos.json`, com o sítio de cada botão e de cada cartão, medido num ecrã de 390 px. Nas cenas, `A_('e-aula-mat', 'conceito')` dá essas medidas e `aroA(…, 'e-aula-mat', 'conceito', …)` põe o contorno: nunca se escrevem números à mão. Sempre que a app muda um destes ecrãs, corre-se outra vez.
5. **Procurar falhas:** `SALTOS=1 node filma-apresenta.mjs estudar h` desenha o vídeo em pequeno, sem gravar, e diz a cena, o segundo e o sítio de tudo o que aparece, desaparece ou muda de cor de uma imagem para a outra, e o que fica parado. Para não haver saltos: `escolhido(t, de, até)` e `tom(cor, cor, k)` para o que se acende, `enquanto(t, de, até, …)` para o cursor e os contornos. As sequências 3D andam a 60 ou a 30 por segundo certos.
6. **Gravar:** `node filma-apresenta.mjs estudar h` (e `v`). Grava cena a cena a 1920 × 1080 e faz a versão mais leve do site, a capa e as legendas (`.vtt`). `LEGENDAS=1` refaz só as legendas, com a hora de cada palavra, sem gravar nada. `SO=3,c12+4` tira só fotografias (`c12+4` é a cena 12, 4 s depois de começar); `CENAS=4` refaz uma cena. `CURTO=1` grava a versão curta, que se vê da primeira vez: são cenas inteiras do vídeo completo, escolhidas pelo número em `curtos.json`. `ESCALA=1` desenha a 1280 × 720, o tamanho do site, e é bastante mais rápido. No fim, `node curtos.mjs` faz as versões leves (`-leve`).
- O dos serviços vai para o site com o nome `marca` e sem a cena do desconto (`SEMOFERTA=1`). Essa cena só se publica quando houver uma data de fim verdadeira.
- O número «40 % e 61 %» do vídeo de Estudar é do estudo de Roediger e Karpicke (2006, *Psychological Science*, 17(3), 249–255), com a fonte escrita no ecrã. Nenhum outro número entra sem fonte.

## Os três promocionais (9.3)
`promo.js` tem os três: `promo-estudar`, `promo-trabalhos` e `promo-marca`. Cerca de vinte segundos cada um, para anúncios e redes sociais. Aos cinco segundos já se percebeu para que serve: a primeira cena é o problema de quem vê («Tens teste amanhã?»), a segunda é a PRONEX a resolvê-lo. Um título enorme por cena, palavras que caem quando são ditas (`pancadas`), quase sem pausa entre cenas (`PQ`). Gravam-se da mesma maneira: `node filma-apresenta.mjs promo-estudar v`. Não vão para o site: são ficheiros para publicar fora.

## Antes de entregar um vídeo
- `node confere-marca.mjs <nome> h` (e `v`) mede, a cada quarto de segundo, se alguma coisa entra na zona livre à volta do logótipo. «Sempre, sempre, sempre»: nada lhe toca nem o aperta.
- `filma-apresenta.mjs` recusa juntar um vídeo em que o som não dure tanto como a imagem. Em 26-12-2026 o dos serviços ficou mudo a partir da cena do jogo, porque a música era mais curta do que ele; agora a música repete-se. Também recusa um vídeo que fique mudo mais de 0,7 s. Quando a música é mais curta do que o vídeo, `VOLTA` diz em que segundo ela salta para trás, para um sítio onde está igual.
- O nome PRONEX escreve-se sempre com as letras do logótipo (`NOME_P`, no `palco.js`): `texto()` troca-o sozinho quando um título começa por «PRONEX».
- Ver uma folha de fotogramas do vídeo inteiro, deitado e ao alto, e as cenas mudadas em tamanho grande.

## Os outros vídeos

`palco.js` desenha cada fotograma num canvas; `filma.mjs` grava-os com a música e os sons. Não há nada de bancos de imagens; a música e os sons vêm sempre de bancos de sons.

## Fazer um vídeo
1. Abrir um servidor na raiz do repositório: `python3 -m http.server 8000`.
2. Pôr as músicas numa pasta: faixas CC0 de https://freepd.com, com o nome original (`Beat One.mp3`, `Big Eyes.mp3`…). A lista está em `MUSICA`, no `filma.mjs`.
3. `MUSICAS=<pasta das músicas> node filma.mjs materia-mat` grava um; sem nomes, grava todos.
4. Para ver só alguns instantes, sem gravar: `SO=1.5,6,12 node filma.mjs materia-mat` (ficam em `prova/`).

Cada vídeo sai deitado (1280 × 720) e ao alto (720 × 1280, `-v`), com uma imagem parada (`.webp`). O de boas-vindas tem também a versão leve.

## Mudar o texto
- Matérias: a lista `M` no `palco.js` (nome, cor, a pergunta de abertura, o que há lá dentro, um exercício, opções, a certa e os números). Os números têm de ser os verdadeiros: aulas e exercícios contam-se em `pronex_study/disc/`.
- Serviços em inglês (`marca-en`): `servicos`, no `palco.js`. Boas-vindas: `boasVindas`.
- Capas: a lista `CAPAS` (cor, até quatro palavras, gesto). `CAPAS=1 node filma.mjs` refaz só as capas.
- `|` separa as linhas; o texto nunca parte sozinho e diminui para caber.

## O vídeo dos serviços em inglês
- `CENA=<pasta>` com os 173 fotogramas da peça a montar-se e `GIRA=<pasta>` com os 180 da peça a rodar, feitos por `figuras/interpola.py`. Sem eles, este vídeo não se faz.
- O texto falado está em `guiao-marca.json`. `voz.py` grava-o e escreve `voz-marca.json`: a duração de cada cena, o segundo de cada palavra (as cenas usam `P(cena, palavra)`) e a boca dele a 60 por segundo. Mudar o guião obriga a rever esses números no `servicos`.
- Os tempos vêm de uma gravação antiga em português; este vídeo leva só música e sons.

## Regras (Kaizer, 24 e 25-12-2026)
60 fotogramas por segundo e nada parado. Uma ideia de cada vez, cor sólida, sem texturas nem traços de progresso, PRONEX sempre em cima, «Modelação 3D» numa só linha, frases que dizem uma coisa concreta, o Kaizer em 2D a apresentar, música de banco de sons, cerca de 20 segundos (as três apresentações são mais longas, porque explicam). A PRONEX não se identifica por uma terra.

## Ele, nos vídeos
`eu([[segundo, gesto], …], t, x, altura)` desenha o personagem de `comum/kz.js` no instante certo, sempre igual. Os gestos são os da app. Nunca se usam os desenhos da pasta «Reações».

`SAI=<pasta> node filma.mjs personagem` grava um vídeo com todos os gestos e onde aparecem. É só para mostrar: não se põe em `comum/videos/`.
