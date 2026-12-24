# PRONEX · uma só app

A PRONEX é uma app com **um só menu**: Início, Estudar, Trabalhos, Comunidade e Perfil. Por trás há três pastas de código, que
nasceram separadas. Quem usa a app não as vê; quem mexe no código tem de saber onde está cada ecrã.

| Separador | Ecrãs | Onde está o código | Endereço |
|---|---|---|---|
| **Início** | a marca, «O teu dia», serviços e as páginas do estúdio | `fonte/` (o site; o GitHub constrói-o para a raiz) | `/` |
| **Estudar** | Hoje · Aprender · Praticar · Matérias · Nex | `pronex_study/` | `/pronex_study/` + `#aprender` `#praticar` `#disciplinas` `#nex`; uma aula: `#aula/<matéria>/<tópico>` |
| | Dúvidas | `pronex_link/` | `/pronex_link/#estudo` |
| **Trabalhos** | Resumo · Pedidos | `pronex_link/` | `/pronex_link/#trabalhos` `#pedidos` |
| **Comunidade** | Publicações · Pessoas · Conversas | `pronex_link/` | `/pronex_link/#inicio` `#freelancers` `#conversas` |
| | Turma | `pronex_study/` | `/pronex_study/#turma` |
| **Perfil** | Progresso · Ranking | `pronex_study/` | `/pronex_study/#perfil` `#ranking` |
| | Portefólio | `pronex_link/` | `/pronex_link/#perfil` |

## O que é comum
- **A pasta `comum/`:** `pronex.js` (peças, cabeçalho do perfil, pontes, pesquisa cruzada e passagens), `icones.js` (gerado por `_fabrico/icones.mjs`), `pronex.css` (o estilo, último a carregar no Study e no Freelancer) e `pecas/` (imagens 3D: `nome.webp` até 160 px, `nome-g.webp` acima disso). Para refazer uma peça: `_fabrico/pecas.py` (Blender) e `_fabrico/exportar.py`.
- **O perfil:** um só cabeçalho (`pxCabecalho`) em Progresso (Study) e Portefólio (Freelancer), com os mesmos quatro números.
- **O sino:** cada parte junta os seus avisos e os da outra (`notifs` do Study, `link_avisos` do Freelancer).
- **As passagens:** `#perguntar` e `#procurar` levam o texto por `sessionStorage` (`pronex-pergunta`, `pronex-procura`), que se apaga ao ler; `#disciplina/<id>` e `#area/<id>` abrem logo no sítio certo.
- **O menu:** `js/marca.js` (`pxMenu`) e `css/marca.css`, iguais byte a byte em `pronex_study/` e `pronex_link/`. No site é escrito
  em todas as páginas por `fonte/_nao-publicar/menu.js` (`node fonte/_nao-publicar/menu.js`). Um nome muda nos dois; os ícones são de `comum/icones.js`.
- **O resumo do dia:** cada secção guarda no aparelho só números (`pronex-resumo`: exercícios de hoje, trabalhos, mensagens por ler).
  O Início mostra-os no painel do dia e nos números do menu. É derivado de outros dados e sai quando a pessoa termina a sessão.
- **A conta:** a mesma (Firebase, projeto `pronex-study`). Quem já tem perfil no Study só confirma o ano e curso e as regras dos trabalhos.
- **O tema:** `pronex-tema-comum`. **O arranque da marca:** `pxSplash`, uma vez por sessão.
- **Abrir depressa:** uns segundos depois de abrir uma secção, o service worker da outra é instalado, para os separadores abrirem logo.

## A versão 6: uma matéria de cada vez
- **Matéria em foco** (`pronex_study/js/foco.js`, `FOCO`): a pessoa escolhe uma matéria e só essa aparece em Hoje e em Praticar. As outras estão em Matérias, com o progresso intacto. A escolha fica em `x30-foco`; o vídeo de boas-vindas já visto, em `x30-video`; o som desligado, em `pronex-som`.
- **O cartão** (`pxCartao`, `.pxk`): imagem 16:9 em cima, nome, uma linha de texto. É o mesmo nas três partes. No site é escrito por `fonte/_nao-publicar/cartoes.js`, e o estilo é copiado de `comum/pronex.css` (entre `cartao:inicio` e `cartao:fim`) pelo `construir.js`.
- **Capas** (`comum/capas/`), cada formato com o seu enquadramento, para nada aparecer cortado: `nome.webp` e `nome-p.webp` (cartões), `nome-h.webp` (texto à esquerda: topo das páginas e Hoje no computador), `nome-v.webp` (Hoje no telemóvel), `nome-q.webp` (topo das páginas do site no telemóvel) e `perfil-l.webp` (faixa do perfil). Fazem-se com `comum/_fabrico/filme/capas.mjs` e `capas_webp.py`.
- **Vídeos** (`comum/videos/`): `boas-vindas` e `materia-<id>`, deitados e ao alto (`-v`), cada um com a sua imagem de capa. Abrem com `data-pxvideo="nome"` ou `pxVideo({...})`. O service worker nunca os guarda.
- **O Nex** (`comum/nex/guardiao/` imagens, `comum/nex3d.js` movimento, `comum/nex-fio.js` o desenho fora da página, `comum/modelos/guardiao.json` modelo): `pxNex(pose, px, vivo, gesto)`. As 82 animações estão em `comum/_fabrico/ANIMACOES.md`.
- **A abertura** (`comum/abertura.js`) e as imagens de arranque do iPhone (`comum/abertura/`).
- **Como se fabrica:** `comum/_fabrico/filme/LEIA-ME.md`.

## A versão 7: aprender antes de praticar
- **Aprender** (`pronex_study/js/aulas.js`, textos em `pronex_study/_aulas/`): cada tópico com exercícios tem a sua explicação. Tocar num tópico abre um cartão com três caminhos: Aprender, Praticar e Rever.
- **Pistas** (`pronex_study/js/ajuda.js`): três por exercício, da mais leve à mais forte, e «Matéria», que abre a aula na parte certa.
- **Pesquisa:** encontra aulas de todas as matérias.
- **Ícones:** todos os desenhos escritos no código do Study saíram; vêm de `comum/icones.js`.

## O que ainda são duas coisas (próximas etapas)
- Dois perfis na base de dados (`perfis` e `link_pessoas`), dois tipos de publicações e de grupos, e duas caixas de conversas.
  Juntá-los mexe em dados das pessoas: faz-se por etapas, a acrescentar, com cópia e com as regras do Firestore autorizadas pelo Kaizer.
- Mudar do Study para o Freelancer é mudar de página (com transição). Uma só página é a última etapa.

## Ensaios que guardam isto
- `.github/pronex/app/menu.mjs`: o menu é o mesmo nas três partes, e chega-se a todos os ecrãs por ele no telemóvel, no tablet e no computador.
- O mesmo `menu.mjs` confirma as passagens entre partes; `e2e.mjs` e `link-e2e.mjs`, o sino único.
- `.github/pronex/app/defeitos.mjs`: em todos os ecrãs e em seis larguras, nenhuma palavra partida, nada fora dos cartões, nenhuma imagem em falta.
- `.github/pronex/app/preservacao.mjs`: nenhum registo se perde ao atualizar.
- `.github/pronex/app/aulas.mjs`: todos os tópicos têm aula, cabem num telemóvel pequeno e nenhuma pista diz a resposta.
