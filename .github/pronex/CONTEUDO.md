# Esquema do conteúdo das disciplinas · Pronex_Study

Cada disciplina gera UM ficheiro JSON válido (UTF-8, PT-PT; Inglês: enunciados em inglês, explicações em PT-PT).
Tudo tem de vir do manual. Não inventar factos, datas, autores, citações ou regras que o manual não tenha.
Cada item indica a página do manual onde está a matéria (`pag`).

```json
{
  "disc": "filosofia",                 // id: filosofia | portugues | ingles | desenho | teologia | modelacao3d | python | psicologia | hca
  "nome": "Filosofia",
  "fonte": "Manual de Filosofia (2026)",
  "modulos": [
    {
      "id": "m1",                         // m1, m2, ... pela ordem do manual
      "titulo": "Unidade 1 — ...",        // título como no manual
      "pags": [5, 12],
      "licao": {                          // explicação curta para estudar antes de praticar (palavras próprias, fiel ao manual)
        "resumo": "3 a 6 frases.",
        "pontos": ["ideia-chave 1", "ideia-chave 2", "..."],  // 3 a 7
        "exemplo": "um exemplo resolvido ou aplicado, tirado do manual quando existir"
      },
      "itens": [ /* ver tipos abaixo; 8 a 14 por módulo, misturando tipos */ ]
    }
  ]
}
```

## Tipos de item (campo `tipo`)

Campos comuns: `id` (único na disciplina, ex. "m3-07"), `tipo`, `nivel` (1 fácil · 2 médio · 3 exame), `pag`, `enunciado`, `explicacao` (porquê, 1 a 3 frases, mostrada depois de responder).

1. `"mc"` escolha múltipla
   `"opcoes": ["...", "...", "...", "..."]` (4, plausíveis, só uma certa), `"certa": 0` (índice).

2. `"vf"` verdadeiro/falso
   `"certa": true|false`.

3. `"escrita"` resposta curta ou desenvolvida, corrigida por critérios
   `"modelo"`: resposta-modelo completa (o que um aluno de 18-20 valores escreveria);
   `"criterios"`: lista de 2 a 5 `{ "ideia": "o que a resposta tem de dizer", "chaves": ["palavras", "ou expressões", "e sinónimos que mostram essa ideia"], "peso": 1 }`;
   `"minimo"`: quantos pontos de peso chegam para estar certo (a ideia central do enunciado tem de estar coberta);
   `"linhas"`: tamanho esperado (1 = frase, 3 = parágrafo, 8 = texto).
   As `chaves` são em minúsculas, sem acentos obrigatórios, e incluem sinónimos e formas comuns (ex.: "conhecimento", "saber", "conhecer").

4. `"texto"` interpretação de texto: um excerto (do manual) seguido de sub-perguntas
   `"excerto": "..."` (até ~1200 caracteres, citado do manual) e `"perguntas": [ itens mc/vf/escrita ]`.

5. `"codigo"` (Python)
   `"inicio"`: código inicial (pode ser vazio), `"testes"`: lista de `{ "codigo": "assert soma(2,3)==5", "msg": "soma(2,3) deve dar 5" }`
   ou `"saida"`: texto exato que o programa deve imprimir; `"dica"`; `"solucao"`.
   Só a biblioteca padrão; sem input() (se o exercício pedir input, usar uma função com parâmetros).

6. `"desenho"` (Desenho A) desenhar no ecrã ou em papel e fotografar
   `"materiais"`, `"tempo"` (minutos), `"criterios"`: lista de frases de autoavaliação ("A linha do horizonte está à altura dos olhos"),
   `"verificacao"`: 2 a 3 itens mc sobre a técnica usada (para confirmar que percebeu).

7. `"tarefa3d"` (Modelação 3D) fazer no Blender e enviar captura de ecrã
   `"passos"`: lista de passos, `"resultado"`: o que a captura tem de mostrar,
   `"criterios"`: lista de verificações visíveis na captura, `"verificacao"`: 2 a 3 itens mc ("Que atalho usaste para...?").

## Regras de qualidade

- Seguir a ordem e a profundidade do manual; cobrir TODOS os módulos/unidades (se o manual for muito longo, 8 itens por módulo chega).
- Perguntas ao estilo de exame/teste quando o manual tiver exercícios ou exames: reaproveitar e adaptar esses (indicar a página).
- Distratores das escolhas múltiplas plausíveis (erros comuns), nunca absurdos.
- Sem pistas involuntárias (o validador verifica, desde 1.36.0): a opção certa não pode ser a mais comprida (25% ou mais acima das outras) em mais de 20% das escolhas múltiplas de uma disciplina, e o verdadeiro/falso tem entre 30% e 70% de verdadeiras. Escreve as opções com comprimentos parecidos.
- Em cada escolha múltipla, `porque` com uma explicação por opção (obrigatório desde 1.37.0; o validador recusa a falta): a da certa começa por «Certo:», as outras dizem o erro concreto daquela opção (é isso que o aluno lê quando falha).
- Escrita PT-PT (de Portugal): "facto", "equipa", "ecrã", "utilizador", etc.
- Nada de conteúdo ofensivo; em Teologia, linguagem neutra e respeitosa, fiel ao manual.

## Mapa v2 (desde 1.25.0): ano → tema → conceito

Cada `disc/<id>.json` tem um campo `mapa` que organiza os exercícios como a Matemática. Os `modulos` continuam a guardar os
exercícios (os ids não mudam, porque o progresso dos alunos está ligado a eles); o `mapa` só diz a ordem e o agrupamento.

```json
"mapa": {
  "versao": 2,
  "anos": [ { "ano": 10, "titulo": "10.º ano", "temas": [
    { "id": "t10-1", "titulo": "Lógica", "sub": "Argumentos e validade",
      "conceitos": [ { "id": "c-...", "nome": "Argumento válido", "icone": "logica",
                       "ficha": { "texto": "≤70 palavras", "exemplo": "≤40 palavras", "pag": 41 },
                       "itens": ["m5-03", "m5-01", "..."] } ] } ] } ],
  "exames": [ { "id": "x-...", "nome": "Treino do exame 714", "itens": ["..."] } ],
  "extra": { "titulo": "Extra · fora do programa", "nota": "...", "temas": [ ... ] }
}
```

- Cada conceito tem 4 a 8 exercícios, do nível 1 ao 3; cada exercício está num só conceito.
- Ícones: ler, escrever, logica, etica, livro, ouvir, falar, gramatica, vocab, desenho, cor, perspetiva, cubo, codigo, dados, fe, historia, arte, ciencia, exame, ideia.
- Exercícios `desenho` e `tarefa3d` aparecem num passo próprio «Projeto: <conceito>».
- `extra` guarda o que está fora do programa do secundário (análise em cada disciplina feita a 17 nov 2026).
- Exercícios novos que não vêm do manual têm `"pag": null` e `"fonte": "programa"`.
- `titulo_app` (opcional, no topo) muda o nome mostrado na app (ex.: Teologia → «EMR (evangélica)»).

## Disciplinas sem manual (desde 1.35.0)

Psicologia (`psicologia`, Psicologia B do 12.º ano) e História da Cultura e das Artes (`hca`, módulos das «Culturas») foram escritas
a partir dos programas oficiais, porque não há manual carregado. Todos os itens têm `"pag": null` e `"fonte": "programa"`, e o topo do
ficheiro tem um campo `nota` a dizê-lo. Só levam matéria consensual dos programas (autores, obras, datas e experiências clássicas).
Quando houver manual, os itens devem ser revistos contra ele e ganhar a página.

## Aulas (desde 7.0.0)

Cada tópico com exercícios tem uma aula em `pronex_study/_aulas/<disciplina>.txt`. O formato e as regras de escrita estão em `pronex_study/_aulas/LEIA-ME.md`.
Depois de mudar um texto corre-se `node pronex_study/_aulas/gerar.mjs`, que escreve `disc/aulas_<disciplina>.json` e o índice da pesquisa.
O ensaio `app/aulas.mjs` falha se um tópico não tiver aula ou se os ficheiros gerados não corresponderem aos textos.
As aulas foram escritas a partir das fichas e fontes de cada disciplina e ainda não foram revistas por professores.

## Perguntas e casos (desde 8.0.0)

Pedido do Kaizer de 23-12-2026: as perguntas ficavam confusas. O que se encontrou nos 4294 exercícios e o que mudou (alguns juntavam mais do que uma causa):

| Causa | Quantos | O que se fez |
|---|---|---|
| Tratavam por «você» («Explique», «Escreva») | 714 | passaram a «tu» |
| Falavam de um manual que o aluno não tem | 209 enunciados e mais de 260 explicações | reescritos com a informação toda; a validação recusa novos |
| Só faziam sentido depois de outro exercício («Que atalho usaste?») | 110 | cada um passou a contar a sua situação |
| Perguntas pela negativa («Qual NÃO é…») | 18 | «Três destas são… Qual é a intrusa?» |
| Começavam pela numeração do exame ou do manual | 121 | a numeração saiu |

Os identificadores e as respostas certas não mudaram, por isso o progresso de cada pessoa ficou igual. No total mudaram 1111 enunciados. Só duas perguntas de Modelação 3D (`m12-09-v2` e `m25-11-v1`) mudaram também de opções.

Os 142 casos foram escritos de raiz. Antes de os escrever viram-se fichas e exames de universidades, para perceber **como** perguntam (dão uma situação, dados e um exemplo; pedem uma decisão; cada resposta errada é um engano conhecido). Não se copiou nenhum exercício. O que se consultou:

- Fundamentos da Programação, Instituto Superior Técnico: fichas de aulas práticas (dicionários, listas). fenix.tecnico.ulisboa.pt e neeti.tecnico.ulisboa.pt
- Introdução à Programação, Faculdade de Ciências da Universidade do Porto: folhas práticas. dcc.fc.up.pt
- Métodos dos divisores (Hondt e Sainte-Laguë), Susana Fernandes, Universidade do Algarve. sapientia.ualg.pt
- Introduction to Psychology (9.00SC), MIT OpenCourseWare: exames com soluções. ocw.mit.edu
- Manual de Introdução aos Estudos Linguísticos, Paulo Nunes da Silva, Universidade Aberta. repositorioaberto.uab.pt
- História da Arte Comparada, Faculdade de Letras da Universidade de Lisboa: programa e guião das aulas. fenix.letras.ulisboa.pt
- Modelação de Ambientes Virtuais (ISEL) e Modelação e Animação 3D I (Universidade Lusófona): programas.

Falta a revisão por professores de cada área. Enquanto não a houver, a app não diz que o conteúdo está validado.
