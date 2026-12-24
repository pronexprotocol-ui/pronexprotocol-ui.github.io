# Os vídeos da PRONEX (9.0)

`palco.js` desenha cada fotograma num canvas; `filma.mjs` grava-os com a música e os sons. Não há nada de bancos de imagens; a música e os sons vêm sempre de bancos de sons.

## Fazer um vídeo
1. Abrir um servidor na raiz do repositório: `python3 -m http.server 8000`.
2. Pôr as músicas numa pasta: faixas CC0 de https://freepd.com, com o nome original (`Beat One.mp3`, `Big Eyes.mp3`…). A lista está em `MUSICA`, no `filma.mjs`.
3. `MUSICAS=<pasta das músicas> node filma.mjs materia-mat` grava um; sem nomes, grava todos.
4. Para ver só alguns instantes, sem gravar: `SO=1.5,6,12 node filma.mjs materia-mat` (ficam em `prova/`).

Cada vídeo sai deitado (1280 × 720) e ao alto (720 × 1280, `-v`), com uma imagem parada (`.webp`). O de boas-vindas tem também a versão leve.

## Mudar o texto
- Matérias: a lista `M` no `palco.js` (nome, cor, três palavras, pergunta, opções, a certa e os números). Os números têm de ser os verdadeiros: aulas e exercícios contam-se em `pronex_study/disc/`.
- Marca: `daMarca`. Boas-vindas: `boasVindas`.
- `|` separa as linhas; o texto nunca parte sozinho e diminui para caber.

## Regras (Kaizer, 24-12-2026)
Uma figura de cada vez, cor sólida, sem texturas, sem personagem, sem traços de progresso, PRONEX sempre em cima, «Modelação 3D» numa só linha, música de banco de sons, cerca de 20 segundos.
