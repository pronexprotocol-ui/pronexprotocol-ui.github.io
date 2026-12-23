# Aulas do Study

Cada ficheiro `<disciplina>.txt` tem a explicação de todos os tópicos dessa disciplina que têm exercícios.
`node pronex_study/_aulas/gerar.mjs` passa-os para `disc/aulas_<disciplina>.json`, que é o que a app lê.
Os testes correm `gerar.mjs --ver` e falham se um tópico com exercícios não tiver aula, ou se o ficheiro da app não corresponder ao texto.

## Como se escreve uma aula

```
@c-id-do-topico            uma linha só com o id do tópico (Matemática: @m-<cartão de fórmula>)
? pergunta de arranque     uma pergunta curta que faça pensar antes de ler
# título de uma parte      parágrafos por baixo
| Coluna | Coluna          tabela: a primeira linha é o cabeçalho
- ponto de uma lista
= título de um exemplo     exemplo resolvido
1. passo                   na app, os passos aparecem um a um
! o erro mais comum        obrigatório
~ a mesma ideia, mais simples   obrigatório: é o que o Nex usa em «mais simples»
```

Código e comandos ficam entre linhas com três acentos graves. As partes e os exemplos aparecem pela ordem em que são escritos.

## Regras

- Português de Portugal; na disciplina de Inglês, os exemplos são em inglês britânico.
- Só se escreve o que está nas fontes da disciplina (campo `fonte` de `disc/<disciplina>.json`). Nada de factos ou citações inventados.
- Os termos têm de ser os mesmos dos exercícios.
- Em Python, o que está escrito como saída tem de ser o que o programa mostra mesmo.
- As aulas precisam de ser revistas por um professor de cada área. Quem encontrar um erro corrige no `.txt` e volta a gerar.

## Casos (8.0)

Um caso é uma situação real em que a pessoa tem de usar a matéria. Cada ficheiro `casos/<disciplina>.txt` tem os de uma disciplina;
`node pronex_study/_aulas/casos.mjs` passa-os para `disc/desafios_<disciplina>.json`.

```
@fil-01 c-fil-kant-ic 2      id (nunca muda), tópico da aula, dificuldade de 1 a 3; em Matemática, também o tema
# A promessa ao avô          título curto, que dê vontade de abrir
Prometeste ao teu avô…       a situação, em duas a cinco frases; linhas com dois espaços à frente aparecem como código
? Qual destas respostas…     uma só pergunta
+ resposta certa :: porquê   a explicação de cada resposta: o que está certo ou onde está o engano
- resposta errada :: porquê  três, cada uma com um engano que as pessoas fazem mesmo
= fecho                      uma ideia para levar, ou uma coisa para experimentar
```

- Tudo o que é preciso para responder está no caso. Nada de «segundo o texto» ou «como vimos».
- A pessoa decide alguma coisa; não repete uma definição.
- A resposta certa não é a mais comprida. O sítio onde fica é escolhido pelo programa.
- Situações da vida de quem tem 15 a 20 anos, sem estereótipos. Factos e datas confirmados.

## Aulas gravadas (8.0)

`videos.json` liga uma gravação a um tópico, pelo id da aula:

```
{ "c-fil-validade": { "yt": "ID do YouTube (não listado serve)", "t": "O que é um argumento válido", "min": 6,
                      "cap": [[0, "A pergunta"], [48, "O exemplo da sardinha"], [190, "O erro mais comum"]] } }
```

O vídeo aparece no topo da aula, com os capítulos por baixo; o texto continua lá, para quem prefere ler ou não tem rede.
Só entram aulas gravadas pelo Kaizer ou por quem ele convidar.
