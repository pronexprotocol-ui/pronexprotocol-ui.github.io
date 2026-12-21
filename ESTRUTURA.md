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
- **O menu:** `js/marca.js` (`pxMenu`) e `css/marca.css`, iguais byte a byte em `pronex_study/` e `pronex_link/`. No site é escrito
  em todas as páginas por `fonte/_nao-publicar/menu.js` (`node fonte/_nao-publicar/menu.js`). Um nome ou um ícone muda nos dois.
- **O resumo do dia:** cada secção guarda no aparelho só números (`pronex-resumo`: exercícios de hoje, trabalhos, mensagens por ler).
  O site mostra-os em «O teu dia» e nos números do menu. É derivado de outros dados e sai quando a pessoa termina a sessão.
- **A conta:** a mesma (Firebase, projeto `pronex-study`). Quem já tem perfil no Study só confirma o ano e curso e as regras dos trabalhos.
- **O tema:** `pronex-tema-comum`. **O arranque da marca:** `pxSplash`, uma vez por sessão.
- **Abrir depressa:** uns segundos depois de abrir uma secção, o service worker da outra é instalado, para os separadores abrirem logo.

## O que ainda são duas coisas (próximas etapas)
- Dois perfis na base de dados (`perfis` e `link_pessoas`), dois tipos de publicações e de grupos, e duas caixas de conversas.
  Juntá-los mexe em dados das pessoas: faz-se por etapas, a acrescentar, com cópia e com as regras do Firestore autorizadas pelo Kaizer.
- Mudar do Study para o Freelancer é mudar de página (com transição). Uma só página é a última etapa.

## Ensaios que guardam isto
- `.github/pronex/app/menu.mjs`: o menu é o mesmo nas três partes, e chega-se a todos os ecrãs por ele no telemóvel, no tablet e no computador.
- `.github/pronex/app/preservacao.mjs`: nenhum registo se perde ao atualizar.
