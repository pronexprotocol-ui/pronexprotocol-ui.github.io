# PRONEX · uma só app

A PRONEX é uma app com **um só menu**: Início, Estudar, Trabalhos, Comunidade e Perfil. Por trás há três pastas de código, que
nasceram separadas. Quem usa a app não as vê; quem mexe no código tem de saber onde está cada ecrã.

| Separador | Ecrãs | Onde está o código | Endereço |
|---|---|---|---|
| **Início** | a marca, serviços, trabalhos entregues, guias e contacto | `fonte/_nao-publicar/site/` (gera as páginas de `fonte/` e da raiz) | `/` e `/en/` |
| **Estudar** | O meu estudo · Aprender · Praticar · Matérias · Tutor Nex · Dúvidas | `pronex_study/` | `/pronex/` + `#aprender` `#praticar` `#disciplinas` `#nex`; uma aula: `#aula/<matéria>/<tópico>` |
| | Dúvidas | `pronex_link/` | `/pronex_link/#estudo` |
| **Trabalhos** | Os meus trabalhos · Pedidos abertos | `pronex_link/` | `/pronex_link/#trabalhos` `#pedidos` |
| **Comunidade** | Publicações · Pessoas · Mensagens | `pronex_link/` | `/pronex_link/#inicio` `#freelancers` `#conversas` |
| | uma conversa, um grupo de estudo, uma publicação do antigo Mural | `pronex_link/` | `#sala/ca~geral` `#sala/ge~<grupo>` `#mural/<id>` (`/pronex/#conversa` leva à Conversa geral) |
| **Perfil** | O meu progresso · Ranking da semana | `pronex_study/` | `/pronex/#perfil` `#ranking` |
| | O meu portefólio | `pronex_link/` | `/pronex_link/#perfil` |

O mapa dos ecrãs está só em `comum/menu.js` (`MENU`). Para juntar um ecrã, acrescenta-se lá; os endereços que já existem não mudam.

## A pasta `comum/`
| Ficheiro | O que é |
|---|---|
| `menu.js` | O menu das três partes (quem chega ao site de fora vê só a linha do estúdio, desde a 9.17): barra de cima, separadores de baixo no telemóvel e gaveta. O site escreve-o ao gerar as páginas; as apps desenham-no ao abrir. |
| `procurar.js` + `procura-site.json` | A pesquisa: páginas, matérias, aulas, pedidos e pessoas, a partir de qualquer ecrã. O índice do site é escrito por `gerar.js`. |
| `abertura.js` | A abertura da marca, com a barra de progresso. Uma vez por visita. |
| `estilo.css` | Cores, letra, painéis, botões e menu, para tudo. |
| `pronex.css` | O que é só das duas apps. É a última folha a carregar. |
| `pronex.js` | Peças comuns das apps: `pxPainel`, `pxObj` (3D), `pxMat` (matérias em 2D), `pxFotos` (fotografias prontas), `pxCorDe`, cabeçalho do perfil, passagens entre partes. |
| `kz.js` + `kz/` | O Kaizer em 2D: um boneco articulado, desenhado a tinta por código, com 21 gestos (entrar, acenar, mostrar, apontar, certo, errado, pensar, falar, vitória, coroa, desenhar, ler, procurar, andar, sentar, parado e os de apresentador: revelar, apresentar, confiante, chamar, uau). O código que se edita está em `_fabrico/kz/`; `kz.js` é a versão compactada. `pxNex(gesto, px, vivo, quadro)` desenha-o nas apps. Em `kz/` ficam só as imagens paradas, tiradas do mesmo código por `_fabrico/kz.mjs`. |
| `leitor.js` | O leitor de vídeo das três partes (`pxVideo`, `pxFilme`): sons, legendas próprias numa placa sólida (as palavras acendem-se com a voz), «Passar à frente». No site carrega-se só quando faz falta. |
| `guia.js` | O Nex recebe a pessoa (`pxGuia`): o vídeo da primeira vez, a volta guiada, o que ele diz quando se toca nele (`FALAS`) e as figuras 3D que se arrastam e saltam. O que já se viu fica em `x93-guia`. |
| `fila.js` | As filas de cartões (setas, arrastar com o rato, cartões inteiros) e a segunda linha do menu no telemóvel (só nomes inteiros). |
| `comunidade.js` | As publicações que a PRONEX faz sozinha, sempre com o nome PRONEX. |
| `sugestoes.js` | Ideias concretas para os Avisos («Faz um logótipo para…»). |
| `icones.js` | Os ícones (gerado por `_fabrico/icones.mjs`). |
| `objetos/`, `cena/` | 3D de cor sólida, com luz e sombra. `cena/` é o comando que se monta e entra numa página, no Início, ao descer. |
| `materias/`, `avatares/` | Desenhos 2D a tinta, com três tons e luz de contorno. `avatares/foto-*.webp` são fotografias de domínio público (autores em `pronex_study/legal/licencas.html`). |
| `marca/` | Ícones da app, imagens de arranque do iPhone e capturas para as lojas. |
| `sons/` | Efeitos de banco de sons (CC0). Origem em `sons/ORIGEM.md`. |
| `videos/` | As três apresentações com voz e legendas (`marca`, `estudar`, `trabalhos`), `boas-vindas` e `materia-<id>`, deitados e ao alto (`-v`). O service worker nunca os guarda. |
| `_fabrico/` | Como tudo isto se faz. Começa pelo `LEIA-ME.md`. |

## O site
- Textos em `fonte/_nao-publicar/site/textos/` (um ficheiro por língua), serviços e preços em `dados.js`, páginas em `paginas.js`, moldura em `base.js`.
- `node fonte/_nao-publicar/gerar.js` escreve as páginas em `fonte/`; `construir.js` faz a versão publicada na raiz. A página inglesa sai do mesmo molde da portuguesa, por isso são sempre iguais.
- Não se edita à mão nenhum HTML de `fonte/` nem da raiz.

## Estudar
- **Endereço:** edita-se em `pronex_study/` e `node fonte/_nao-publicar/espelho.mjs` copia para `pronex/`.
- **Matéria em foco** (`js/foco.js`, `FOCO`): a pessoa escolhe uma matéria e só essa aparece em «O meu estudo» e em Praticar. As outras estão em Matérias, com o progresso intacto. A escolha fica em `x30-foco`.
- **Jogar** (`js/jogos.js`, `JOGOS`): corrida com o Nex, ligar os pares e um minuto de verdadeiro ou falso, com a matéria escolhida. Os recordes ficam em `x93-jogos`.
- **Aulas** (`js/aulas.js`, textos em `_aulas/`): cada tópico com exercícios tem a sua explicação. As aulas gravadas pelo Kaizer entram por `_aulas/videos.json`.
- **Pistas** (`js/ajuda.js`): três por exercício, da mais leve à mais forte, e «Matéria», que abre a aula na parte certa.
- **Ferramentas** (`js/instrumentos.js` e `js/instr/`): a barra igual em todas as matérias (Pista, Matéria, Fichas, a ferramenta da matéria e Rascunho). Cada ferramenta só se descarrega quando se abre.
- **Nex** (`js/nex.js`; `js/nex-app.js` sabe da app e `js/nex-mais.js` tem as respostas escritas: dúvidas da língua, avarias, primeiros passos, contas com passos e autores): responde no aparelho. Só procura na Wikipédia se a pessoa autorizar (`x90-wiki`).

## O que é comum às três partes
- **A conta:** a mesma (Firebase, projeto `pronex-study`). Quem já tem perfil em Estudar só confirma o ano, o curso e as regras dos trabalhos.
- **O perfil:** um só cabeçalho (`pxCabecalho`) em Progresso e em Portefólio.
- **O sino:** cada parte junta os seus avisos, os da outra e as sugestões.
- **As passagens:** `#perguntar` e `#procurar` levam o texto por `sessionStorage`, que se apaga ao ler; `#disciplina/<id>` e `#area/<id>` abrem logo no sítio certo.
- **O tema:** `pronex-tema-comum`. **A abertura:** uma vez por visita.
- **Abrir depressa:** uns segundos depois de abrir uma parte, o service worker da outra é instalado.

## O que ainda são duas coisas (próximas etapas)
- Na base de dados: dois perfis (`perfis` e `link_pessoas`), dois tipos de publicações (`posts` e `link_posts`), de grupos e de conversas. Desde a 9.13 a app mostra-os juntos, em Comunidade: cada registo ficou onde estava (`pronex_link/js/02d-estudar.js` e a secção «est» de `12-nuvem.js`).
  Juntá-los mexe em dados das pessoas: faz-se por etapas, a acrescentar, com cópia e com as regras do Firestore autorizadas pelo Kaizer.
- Mudar de Estudar para Trabalhos é mudar de página (com transição). Uma só página é a última etapa.

## Ensaios que guardam isto (`.github/pronex/app/`)
- `comunidade.mjs`: uma só caixa de mensagens e um só sítio para publicar; o que vinha do Mural e da Conversa continua lá e os endereços antigos abrem.
- `montra.mjs`: quem chega de fora vê o trabalho feito no primeiro ecrã e um menu de uma linha; quem usa a app mantém o menu inteiro.
- `filas.mjs`: em Praticar, Dúvidas, Pessoas e Pedidos há uma só fila de botões antes da lista, em quatro tamanhos de ecrã.
- `menu.mjs`: o menu é o mesmo nas três partes, chega-se a todos os ecrãs por ele e as passagens funcionam, no telemóvel, no tablet e no computador.
- `treino.mjs`: no telemóvel, em escuro e em claro, faz um treino, um teste, os cartões, os casos e as contas até ao resultado, abre todos os ecrãs das duas apps e uma aula, e confirma que se lê tudo, que nenhum botão está gigante, por cima de outro ou da cor do fundo.
- `defeitos.mjs`: em todos os ecrãs e em seis larguras, nenhuma palavra partida, nada fora do sítio, nenhuma imagem em falta.
- `preservacao.mjs`: nenhum registo se perde ao atualizar.
- `aulas.mjs`: todos os tópicos têm aula, cabem num telemóvel pequeno e nenhuma pista diz a resposta.
- `morada.mjs`: o endereço antigo leva ao novo sem perder dados.
- `link-demo.mjs`: Trabalhos e Comunidade de ponta a ponta com dados de exemplo; `e2e.mjs` e `link-e2e.mjs`, com o Firebase simulado (só no GitHub).
- `.github/site/testes.js`: todas as páginas do site, nas duas línguas, em claro e escuro, em três tamanhos.
