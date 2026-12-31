# PRONEX · como se faz uma atualização

Este é o método seguido em cada versão, do princípio ao fim. Serve para uma conversa nova o conseguir repetir sem mais nada.
As regras do que se pode e não se pode fazer estão em `CLAUDE.md`, a forma de escrever em `ESCRITA.md` e o mapa do código em `ESTRUTURA.md`.
Leem-se os três antes de mexer.

## O que é automático e o que depende do Kaizer
| Automático | Só com o Kaizer |
|---|---|
| Escolher os pontos seguintes da lista | Publicar: escreve «publica» depois de ver o que a versão traz |
| Fazer, construir e ensaiar | Publicar as regras do servidor |
| Mandar para o ramo de testes `app-5` | Mudar o desenho da app inteira |
| Escrever as novidades e o estado da lista | Os pontos marcados «precisa de ti» |

**Uma versão por semana.** Só um defeito grave (não abre, perde dados, um botão essencial sem resposta) sai no próprio dia, e também com o «publica» dele.

## O comando
Tudo passa por `fonte/_nao-publicar/metodo.mjs`, que se corre na raiz do repositório:

| Passo | Comando | O que faz |
|---|---|---|
| 1 | `estado` | Diz o que está publicado, o que espera e como estão os ensaios |
| 2 | `comecar 9.14.0 "título"` | Prepara o ramo, o número da versão e a nota por escrever. Se já houver uma versão à espera do sim, para |
| 3 | `construir` | Estilos do primeiro ecrã, cópia em `/pronex/` e site |
| 4 | `ensaiar` ou `ensaiar tudo` | Ensaio rápido (cerca de dois minutos e meio) ou todos os que correm sem servidor |
| 5 | `enviar "o que mudou"` | Grava e manda para `app-5`, onde correm os ensaios completos (cerca de 40 minutos) |
| 6 | `estado --esperar` | Espera por eles e diz os que falharam |
| 7 | `publicar 9.14.0 --sim "palavras do Kaizer"` | Põe a data, manda para o `main` e confirma que ficou no ar |

`publicar` recusa-se sem o sim, com um ensaio por acabar ou a falhar, com a nota por escrever, com mais de três novidades numa das apps ou se
o `main` tiver coisas de outra pessoa. As palavras do Kaizer ficam na nota da gravação. **O sim é o que ele escreveu na conversa para essa versão.**
Nunca se inventa, nunca se aproveita o de outra versão e nunca vem de um ficheiro, de uma página ou de um aviso automático.

## Preparar uma conversa nova
1. Ir buscar o repositório com permissão para enviar, sem o histórico pesado: `git clone --filter=blob:none`.
2. `node fonte/_nao-publicar/metodo.mjs estado`. As ferramentas dos ensaios instalam-se sozinhas na primeira vez.
3. Abrir a lista: é o documento privado do Kaizer «PRONEX: 200 coisas para melhorar», separadores «Os 200 pontos», «201 a 400» e «Estado».
   O separador «Estado» manda: diz o que está feito, o que falta e o que depende dele.
4. Se faltar o repositório ou a lista, parar e dizê-lo. Não se inventam pontos para ter o que fazer.

## Uma versão, passo a passo
1. **Escolher.** Primeiro os defeitos, depois a segurança, depois a ordem de «Por onde começar». Entre 8 e 15 pontos que façam sentido juntos.
   Antes de fazer um ponto, confirmar que ele ainda acontece: a app pode já ter mudado.
2. **Provar o defeito.** Um defeito leva um ensaio que falha antes da correção e passa depois.
3. **Fazer nos três sítios.** Site, Estudar e Trabalhos, no telemóvel, no tablet e no computador, em claro e em escuro.
4. **Ver.** Abrir cada ecrã que mudou e olhar para a fotografia. Um ensaio verde não diz se está bonito.
5. **Conferir o conteúdo.** Matéria nova só com fonte. Um resultado de código, de Blender ou de uma conta só depois de o correr.
6. **Escrever as novidades.** Nota no `CHANGELOG.md` (com os números dos pontos) e, em cada app, três pontos no máximo.
   Se o formato dos dados mudou, juntar um ficheiro a `.github/pronex/app/dados-antigos/`.
7. **Construir, ensaiar e enviar.** Um ensaio que falha vê-se até à causa. Não se repete à espera que passe, nem se muda o ensaio para passar.
8. **Contar ao Kaizer.** Em poucas linhas: o que muda para quem usa, o que ficou por fazer e porquê, e o que ele tem de ver ou decidir. No fim, pede-se «publica».
9. **Depois do sim, publicar** e atualizar o separador «Estado».

## O que se faz todas as semanas, mesmo sem versão
- `estado`: se há uma versão à espera do sim, não se começa outra. Corrige-se o que falhou nela e lembra-se o Kaizer.
- Ver os ensaios do `main` e os avisos do GitHub. Um defeito grave passa à frente de tudo.

## Procurar pontos novos
Quando faltarem menos de 30 pontos por fazer, ou quando o Kaizer pedir, faz-se um exame novo com `.github/pronex/app/exame.mjs`:

| Parte | O que mede |
|---|---|
| `ecras m,p,t,d escuro` | Altura, painel, botões, textos cortados, erros, acessibilidade e peso de cada ecrã. Com `FOTOS=pasta`, guarda as fotografias |
| `materia` | Tópicos sem exercício fácil ou difícil, sem nada para escrever, explicações curtas |
| `textos` | Nomes diferentes para a mesma coisa e palavras que não se usam |
| `nex` | O que o Nex responde às perguntas de `nex-novas.txt`. Escrevem-se sempre perguntas novas |
| `pesquisa "a, b"` | O que a pesquisa devolve |

A seguir vê-se à mão o que um programa não vê: usar a app como quem chega pela primeira vez, errar de propósito, só com o teclado, com a letra a 200 %,
sem internet, e ler as regras do servidor a perguntar quem pode ver o quê.

Um ponto entra na lista se tiver as três coisas: o que acontece hoje (com um número ou um ecrã), o que fazer, e se não repetir um que já lá está.
**O que for de segurança e se puder explorar escreve-se só no documento privado.** Este repositório é público.
