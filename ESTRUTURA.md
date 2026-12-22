# PRONEX · uma só app

A PRONEX é uma app com **um só menu**: Início, Estudar, Trabalhos, Comunidade e Perfil. Por trás há três pastas de código, que
nasceram separadas. Quem usa a app não as vê; quem mexe no código tem de saber onde está cada ecrã.

| Separador | Ecrãs | Onde está o código | Endereço |
|---|---|---|---|
| **Início** | a marca, «O teu dia», serviços e as páginas do estúdio | `fonte/` (o site; o GitHub constrói-o para a raiz) | `/` |
| **Estudar** | Hoje · Disciplinas · Nex · Ranking | `pronex_study/` | `/pronex_study/` + `#disciplinas` `#nex` `#ranking` |
| | Dúvidas | `pronex_link/` | `/pronex_link/#estudo` |
| **Trabalhos** | Resumo · Pedidos | `pronex_link/` | `/pronex_link/#trabalhos` `#pedidos` |
| **Comunidade** | Publicações · Pessoas · Conversas | `pronex_link/` | `/pronex_link/#inicio` `#freelancers` `#conversas` |
| | Turma | `pronex_study/` | `/pronex_study/#turma` |
| **Perfil** | Progresso | `pronex_study/` | `/pronex_study/#perfil` |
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

## O que ainda são duas coisas (próximas etapas)
- Dois perfis na base de dados (`perfis` e `link_pessoas`), dois tipos de publicações e de grupos, e duas caixas de conversas.
  Juntá-los mexe em dados das pessoas: faz-se por etapas, a acrescentar, com cópia e com as regras do Firestore autorizadas pelo Kaizer.
- Mudar do Study para o Freelancer é mudar de página (com transição). Uma só página é a última etapa.

## Ensaios que guardam isto
- `.github/pronex/app/menu.mjs`: o menu é o mesmo nas três partes, e chega-se a todos os ecrãs por ele no telemóvel, no tablet e no computador.
- O mesmo `menu.mjs` confirma as passagens entre partes; `e2e.mjs` e `link-e2e.mjs`, o sino único.
- `.github/pronex/app/preservacao.mjs`: nenhum registo se perde ao atualizar.
