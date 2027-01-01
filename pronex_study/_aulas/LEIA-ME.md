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

## Também aparece em… (9.16)

`ligacoes.txt` liga duas aulas de matérias diferentes que falam do mesmo: `matéria/tópico <> matéria/tópico :: frase`. A frase lê-se nas duas, no fim da aula, e por isso tem de fazer sentido em ambas. Antes de ligar, lê as duas aulas e confirma que tratam mesmo disso.

## O esquema de uma aula (9.10)

Cada aula pode ter um esquema, em `esquemas/<disciplina>.txt`. O `gerar.mjs` junta-o à aula e a app desenha-o (`js/esquema.js`, `css/esquema.css`). É texto a sério: lê-se, ouve-se, amplia-se e os nomes tapam-se para treinar de memória.

```
@c-id-do-topico forma Título do esquema      «mono» antes do título põe os nomes em letra de código
nome | nota                                  até 88 letras cada; a nota é a pista que fica quando o nome está tapado
= remate                                     uma frase por baixo (opcional)
```

| Forma | Para quê | Linhas |
|---|---|---|
| `fluxo` | passos por ordem | `nome \| nota`; um terceiro campo dá a forma do fluxograma: `oval`, `dado`, `losango`, `rect` |
| `ciclo` | passos que recomeçam | igual ao fluxo |
| `soma` | partes que dão um resultado | a última linha começa por `= ` |
| `arvore` | uma coisa e os seus tipos | a raiz; `- ` para cada ramo; `-- ` para o que está dentro dele |
| `lados` | comparar duas coisas | `esquerda \| direita`; a primeira linha são os títulos |
| `cruz` | dois critérios cruzados | títulos das colunas, títulos das linhas e quatro linhas `nome \| nota` |
| `linha` | datas | `data \| nome \| nota` |
| `escala` | de uma ponta à outra | as duas pontas e depois os graus |
| `camadas`, `estratos` | uma pirâmide; camadas do mesmo tamanho | de cima para baixo |
| `dentro` | uma coisa dentro da outra | de fora para dentro |
| `frase` | uma frase, conta ou linha de código por peças | `peça \| o que é` |

Só entra o que a aula já diz. Escolhe-se a forma pela relação entre as ideias, e não pelo aspeto.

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

## Exercícios novos (9.7)

Os exercícios juntos na 9.7 estão em `exercicios/`, em texto simples. `compila.py` junta-os ao `disc/<disciplina>.json` da versão 9.6.1
(`BASE=<versão>` escolhe outra), baralha as opções sempre da mesma maneira e dá a cada um um id que não muda.
Depois de a 9.7 estar publicada, uma correção pequena faz-se no `.json` **e** no `.txt`; não se volta a correr o `compila.py` por cima.

## Perguntas difíceis da 9.8

Estão nos ficheiros `98-<disciplina>.txt`. Compilam-se a partir da 9.7 publicada: `V=98 BASE=68a121d python3 compila.py python 98-python.txt`. Os ids levam `98` (`y98-001`, `b98-…`, `h98-…`, `d98-…`, `f98-…`).
Um exercício de código escreve-se com `K nível enunciado`, `i|` (ponto de partida), `s|` (solução), `o|` (saída), `t| teste || mensagem` e `d` (dica). `confere98.py` corre cada solução com os testes e mostra a saída dos programas das perguntas; `confere98_3d.py` confirma no Blender as contagens de Modelação 3D.
As emendas a textos que já estavam publicados ficam em `98-corrige.json`.

## Exercícios e explicações da 9.16

Estão nos ficheiros `916-<disciplina>.txt` (Inglês em dois: `916-ingles-a.txt` e `916-ingles-b.txt`) e compilam-se a partir da 9.15 publicada: `V=916 BASE=e8d30b7 python3 compila.py hca 916-hca.txt`.
`E nível enunciado` é uma resposta escrita: `m` é a resposta completa, `c ideia | palavras que a mostram` cada ideia que tem de lá estar, e `=` o que se aprende com ela. `%img ficheiro | o que se vê | legenda` junta uma figura.
Uma explicação nova para uma pergunta que já existia escreve-se em `916-explica-<disciplina>.txt`: `id | texto`, e `{}` no texto é a explicação que lá estava. As emendas a enunciados e opções ficam em `916-corrige.json`.
Depois de a 9.16 estar publicada, uma correção pequena faz-se no `.json` **e** no `.txt`, como nas anteriores.

## Tocar na zona certa (9.9)

Os exercícios estão em `99-psicologia.txt` e `99-desenho.txt`; os tópicos novos em `99-psicologia-mapa.json`. Compilam-se a partir da 9.8 publicada: `V=99 BASE=0b9c567 python3 compila.py psicologia 99-psicologia.txt`.

```
%zona cer-lobos | fr pa te oc | o que se vê, sem dizer a resposta | legenda     a figura e as zonas em que se pode tocar
%depois des-cubos-ok | o que se vê | legenda                                    o desenho corrigido (só aparece na explicação)
? 1 Pergunta que acaba a pedir o toque
+ oc | porquê                                                                   a zona certa
- fr | porque é que não é esta
```

As zonas de cada figura (nome, onde ficam, contorno e número) estão em `zonas.json`, que os programas de `comum/_fabrico/` escrevem. O texto «onde fica» lê-se antes de responder: não pode ter o nome da zona. O `validar-conteudo.mjs` confirma isso e a distância entre os números.

## Aprofundar (9.10)

A segunda camada de uma aula: mais um exemplo e o que foge à regra. Escreve-se em `aprofundar/<disciplina>.txt`, com pelo menos duas partes por tópico, e o `gerar.mjs` junta-a à aula (campo `m`).

```
@c-fil-questoes
+ Título curto :: Texto de 22 a 75 palavras. `Código` entre acentos graves.
```

Em Psicologia, esta camada vem da ficha do tópico (`mais`, em `disc/psicologia.json`). Faltam os tópicos que ainda não têm.

## Antes e depois no Blender (9.10)

Os exercícios estão em `910-modelacao3d.txt`, no mesmo formato, com as figuras `bl-*` (`comum/_fabrico/figuras/antesdepois.py`). Compilam-se a partir da 9.9 publicada: `V=910 BASE=8c58fc2 python3 compila.py modelacao3d 910-modelacao3d.txt`.
Nas figuras de quatro imagens, as zonas chamam-se `p1` a `p4` (em cima à esquerda, em cima à direita, em baixo à esquerda, em baixo à direita).

## Prova simulada (9.8)

`exercicios/prova_hca.py` escreve `disc/prova_hca.json`. A estrutura é a do exame 724 de 2026 (IAVE); as perguntas são originais, os textos antigos são de domínio público e foram traduzidos para a PRONEX. Uma prova nova de outra matéria faz-se com um ficheiro igual, uma linha em `PROVAS` (`js/instrumentos.js`) e o ficheiro em `CONTEUDO` (`sw.js`).

```
python3 compila.py hca hca1.txt hca2.txt hca3.txt
```

```
@ módulo id-do-topico      onde ficam os exercícios que se seguem
%img ficheiro | o que se vê | autor, título e data     a imagem do exercício seguinte (de comum/obras/)
T 2 Título do texto        um texto com perguntas; o nível vai de 1 a 3
> linha do texto
%dados título | barras | % os números do texto: barras, linha ou nada (só a tabela), e a unidade
: País; Segura             a primeira linha são as colunas
? 2 pergunta               escolha múltipla, com o nível
+ a resposta certa | porquê
- uma errada | porque é que está errada
= a explicação
V 1 / F 2 frase            verdadeiro ou falso
E 3 pergunta               resposta escrita; m é o modelo, c cada ideia a encontrar, com as palavras que a mostram
```

Os textos de filósofos e de escritores são de autores em domínio público; os de Filosofia foram traduzidos de propósito para a PRONEX.

## Folhas para os professores (9.10)

`folhas.py` faz uma folha de cálculo por matéria, com todas as perguntas e casos, para um professor rever e corrigir sem abrir código.

```
python3 pronex_study/_aulas/folhas.py faz PASTA                    # «PRONEX Psicologia.xlsx», «PRONEX Filosofia.xlsx»…
python3 pronex_study/_aulas/folhas.py le "PRONEX Psicologia.xlsx"            # mostra o que mudou, sem tocar em nada
python3 pronex_study/_aulas/folhas.py le "PRONEX Psicologia.xlsx" --aplica   # passa as mudanças para disc/psicologia.json
```

- O nome do ficheiro tem de começar por «PRONEX» e pelo nome da matéria. A folha tem de sair da versão atual: uma folha antiga desfazia o que se corrigiu depois.
- Lê-se sempre primeiro sem `--aplica`. As notas e as dúvidas aparecem na lista, para uma pessoa decidir; os casos corrigem-se em `casos/<disciplina>.txt`.
- Depois de aplicar: `validar-conteudo.mjs`, `espelho.mjs` e os ensaios. Em Modelação 3D, a correção também entra em `exercicios/910-corrige.json`, senão perde-se ao compilar outra vez.
- Precisa do `openpyxl` (`pip install openpyxl`). Os exercícios de Matemática são gerados pela app, por isso a folha dela só tem os casos.
