# As animações do Nex

82 animações: 65 de corpo inteiro e 17 só de cara. O movimento está todo em `comum/nex3d.js`; a app, os vídeos, os clipes e o ficheiro do Blender saem do mesmo sítio.

## Como se usam

- **Na app:** `pxNex('normal', 148, true, 'procura')` mostra o Nex a fazer uma animação. Com o Nex já no ecrã, `nex.fazer('procura')`; `nex.fazer('ola', true)` espera que a anterior acabe.
- **Nos vídeos da marca:** o nome vai na lista `g` de cada cena, em `filme/filme.js`.
- **No Premiere:** `node filme/clipes.mjs <pasta> 1080 todos` faz um clipe por animação, em ProRes 4444 com fundo transparente. Os nomes acabados em `_ciclo` repetem-se sem corte.
- **No Blender:** `node filme/acoes.mjs m/g_alto.json acoes.json 30` e `python acoes_blend.py acoes.json Nex_guardiao.blend` fazem o ficheiro com os ossos e uma ação por animação.

As que se repetem ficam a andar até outra começar. As outras acabam na pose de descanso.

## Cumprimentar

| Nome no código | O que é | Duração | Repete |
|---|---|---|---|
| `ola` | Olá | 2,4 s |  |
| `adeus` | Adeus | 2,8 s |  |
| `venia` | Vénia | 3 s |  |
| `apresenta` | Apresentar | 2,8 s |  |
| `convida` | Chamar | 2,4 s |  |
| `continencia` | Continência | 2,2 s |  |
| `abraco` | Abraço | 2,8 s |  |
| `polegar` | Fixe! | 2,2 s |  |

## Alegria

| Nome no código | O que é | Duração | Repete |
|---|---|---|---|
| `salta` | Salto de alegria | 1,2 s |  |
| `festeja` | Festejar | 2,6 s |  |
| `consegui` | Consegui! | 2 s |  |
| `palmas` | Palmas | 2,4 s | sim |
| `danca` | Dançar | 3,2 s | sim |
| `danca2` | Passo de dança | 3,2 s | sim |
| `gira` | Rodopio | 1,9 s |  |
| `riso` | Rir à gargalhada | 2,8 s |  |
| `orgulho` | Orgulho | 2,8 s |  |
| `emocionado` | Emocionado | 2,8 s |  |
| `coroa` | Ajeitar a coroa | 2,4 s |  |

## Emoções

| Nome no código | O que é | Duração | Repete |
|---|---|---|---|
| `triste` | Tristeza | 2,6 s |  |
| `chora` | Chorar | 3 s | sim |
| `desilude` | Que desilusão | 2,6 s |  |
| `encolhe` | Encolher os ombros | 2,2 s |  |
| `zanga` | Zangado | 2,8 s | sim |
| `furia` | Fúria | 2,4 s |  |
| `susto` | Susto | 1,8 s |  |
| `surpresa` | Surpresa | 2,4 s |  |
| `medo` | Medo | 2,4 s | sim |
| `vergonha` | Vergonha | 2,6 s |  |
| `cansado` | Cansado | 3 s | sim |
| `impaciente` | Impaciente | 2,8 s | sim |
| `alivio` | Alívio | 2,6 s |  |

## Ensinar

| Nome no código | O que é | Duração | Repete |
|---|---|---|---|
| `pensa` | Pensar | 3,2 s |  |
| `ideia` | Tive uma ideia! | 2,4 s |  |
| `explica` | Explicar | 4 s | sim |
| `aponta` | Apontar para o lado | 2,6 s |  |
| `tu` | Apontar para ti | 2,2 s |  |
| `conta` | Contar até três | 3,4 s |  |
| `le` | Ler um livro | 4 s | sim |
| `escreve` | Escrever | 3,6 s | sim |
| `procura` | Procurar | 3 s |  |
| `escuta` | Escutar | 2,8 s |  |
| `silencio` | Silêncio | 2,4 s |  |
| `para` | Para! | 2 s |  |
| `sim` | Sim | 1,4 s |  |
| `nao` | Não | 1,5 s |  |
| `talvez` | Mais ou menos | 2,2 s |  |
| `duvida` | Dúvida | 2,8 s |  |

## Movimento

| Nome no código | O que é | Duração | Repete |
|---|---|---|---|
| `anda` | Andar | 2 s | sim |
| `corre` | Correr | 1,8 s | sim |
| `marcha` | Marchar | 2,4 s | sim |
| `voa` | Voar | 3 s | sim |
| `descola` | Levantar voo | 1,9 s |  |
| `aterra` | Aterrar | 2,2 s |  |
| `espreita` | Espreitar | 1,8 s |  |
| `agacha` | Agachar | 2,2 s |  |

## Poder

| Nome no código | O que é | Duração | Repete |
|---|---|---|---|
| `sobe` | Subir de nível | 3,2 s |  |
| `defende` | Defender com o escudo | 2,6 s |  |
| `carrega` | Carregar energia | 3 s | sim |
| `capa` | Lançar o manto | 2,2 s |  |
| `medita` | Meditar no ar | 4 s | sim |

## Descanso

| Nome no código | O que é | Duração | Repete |
|---|---|---|---|
| `espera` | À espera | 5 s | sim |
| `dorme` | Dormir | 4 s | sim |
| `boceja` | Bocejar | 2,8 s |  |
| `espreguica` | Espreguiçar | 2,8 s |  |

## Cara

| Nome no código | O que é | Duração | Repete |
|---|---|---|---|
| `cara_alegre` | Alegre | 2,4 s | sim |
| `cara_riso` | A rir | 2,4 s | sim |
| `cara_pisca` | Piscar o olho | 1,6 s |  |
| `cara_surpresa` | Espantado | 1,8 s |  |
| `cara_triste` | Triste | 2,4 s |  |
| `cara_chora` | A chorar | 2,4 s | sim |
| `cara_zanga` | Zangado | 2,2 s |  |
| `cara_furia` | De dentes cerrados | 2 s |  |
| `cara_duvida` | Desconfiado | 2,4 s |  |
| `cara_medo` | Assustado | 2 s | sim |
| `cara_malandro` | Malandro | 2,4 s |  |
| `cara_corado` | Corado | 2,4 s |  |
| `cara_lingua` | De língua de fora | 1,8 s |  |
| `cara_sono` | Com sono | 3 s |  |
| `cara_concentrado` | Concentrado | 2,4 s |  |
| `cara_tonto` | Tonto | 2,4 s | sim |
| `cara_fala` | A falar | 3 s | sim |

## Fazer uma nova

Em `comum/nex3d.js`, `gesto(nome, etiqueta, categoria, segundos, repete, f)`. A função `f(r, u, h)` muda o corpo no segundo `u`: `h.mao(0 ou 1, força, 'sítio')` leva a mão a um sítio, `h.so` mexe nas sobrancelhas, `h.boca` escolhe a boca, `h.fx` mostra um símbolo ao lado da cabeça. Os pés ficam no chão sozinhos. Para rever: `node filme/folha2.mjs folha.png 240 8 nome:0.5+nome:1.2`.
