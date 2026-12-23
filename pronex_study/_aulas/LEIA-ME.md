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
