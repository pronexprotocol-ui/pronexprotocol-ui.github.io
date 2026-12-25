# Os vídeos da PRONEX (9.2)

`palco.js` desenha cada fotograma num canvas; `filma.mjs` grava-os com a música e os sons. Não há nada de bancos de imagens; a música e os sons vêm sempre de bancos de sons.

## Fazer um vídeo
1. Abrir um servidor na raiz do repositório: `python3 -m http.server 8000`.
2. Pôr as músicas numa pasta: faixas CC0 de https://freepd.com, com o nome original (`Beat One.mp3`, `Big Eyes.mp3`…). A lista está em `MUSICA`, no `filma.mjs`.
3. `MUSICAS=<pasta das músicas> node filma.mjs materia-mat` grava um; sem nomes, grava todos.
4. Para ver só alguns instantes, sem gravar: `SO=1.5,6,12 node filma.mjs materia-mat` (ficam em `prova/`).

Cada vídeo sai deitado (1280 × 720) e ao alto (720 × 1280, `-v`), com uma imagem parada (`.webp`). O de boas-vindas tem também a versão leve.

## Mudar o texto
- Matérias: a lista `M` no `palco.js` (nome, cor, a pergunta de abertura, o que há lá dentro, um exercício, opções, a certa e os números). Os números têm de ser os verdadeiros: aulas e exercícios contam-se em `pronex_study/disc/`.
- Marca: `daMarca`. Boas-vindas: `boasVindas`.
- `|` separa as linhas; o texto nunca parte sozinho e diminui para caber.

## A cena 3D do vídeo da marca
`CENA=<pasta>` com os 173 fotogramas feitos por `figuras/interpola.py`. Sem ela, o vídeo da marca não se faz.

## Regras (Kaizer, 24 e 25-12-2026)
60 fotogramas por segundo e nada parado. Uma ideia de cada vez, cor sólida, sem texturas nem traços de progresso, PRONEX sempre em cima, «Modelação 3D» numa só linha, frases que dizem uma coisa concreta, o Kaizer em 2D a apresentar, música de banco de sons, cerca de 20 segundos. A PRONEX não se identifica por uma terra.

## Ele, nos vídeos
`eu([[segundo, gesto], …], t, x, altura)` desenha o personagem de `comum/kz.js` no instante certo, sempre igual. Os gestos são os da app. Nunca se usam os desenhos da pasta «Reações».

`SAI=<pasta> node filma.mjs personagem` grava um vídeo com todos os gestos e onde aparecem. É só para mostrar: não se põe em `comum/videos/`.
