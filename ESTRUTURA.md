# PRONEX · uma só app

A PRONEX é uma app com **um só menu**: Início, Estudar, Trabalhos, Comunidade e Perfil. Por trás há três pastas de código, que
nasceram separadas. Quem usa a app não as vê; quem mexe no código tem de saber onde está cada ecrã.

| Separador | Ecrãs | Onde está o código | Endereço |
|---|---|---|---|
| **Início** | o passo seguinte, a pergunta do dia, uma sugestão e «Para hoje» | `pronex_study/` | `/pronex_study/`; um caso: `#caso/<matéria>/<id>`; uma ideia: `#ideia/<id>` |
| **Estudar** | Aprender · Praticar · Matérias · Perguntar | `pronex_study/` | `#aprender` `#praticar` `#disciplinas` `#nex`; uma aula: `#aula/<matéria>/<tópico>` |
| **Trabalhos** | Resumo · Pedidos | `pronex_link/` | `/pronex_link/#trabalhos` `#pedidos` |
| **Comunidade** | Mural · Dúvidas · Pessoas · Conversas | `pronex_link/` | `/pronex_link/#inicio` `#estudo` `#freelancers` `#conversas` |
| | Turma | `pronex_study/` | `/pronex_study/#turma` |
| **Perfil** | Progresso · Ranking | `pronex_study/` | `/pronex_study/#perfil` `#ranking` |
| | Portefólio | `pronex_link/` | `/pronex_link/#perfil` |

O site (`fonte/`, que o GitHub constrói para a raiz) é a montra: apresenta a app e o estúdio, e tem o seu próprio menu («O estúdio»). A app instalada abre em `/pronex_study/`.

## O que é comum
- **A pasta `comum/`:** `pronex.css` (o sistema visual, último a carregar no Study e no Freelancer), `pronex.js` (sinais, cabeçalho do perfil, pontes, pesquisa cruzada, sons), `sugestoes.js` (objetivos e ideias), `icones.js` (gerado por `_fabrico/icones.mjs`) e `letras/`.
- **O perfil:** um só cabeçalho (`pxCabecalho`) em Progresso (Study) e Portefólio (Freelancer), com os mesmos quatro números.
- **O sino:** cada parte junta os seus avisos e os da outra (`notifs` do Study, `link_avisos` do Freelancer).
- **As passagens:** `#perguntar` e `#procurar` levam o texto por `sessionStorage` (`pronex-pergunta`, `pronex-procura`), que se apaga ao ler; `#disciplina/<id>` e `#area/<id>` abrem logo no sítio certo.
- **O menu:** `js/marca.js` (`pxMenu`) e `css/marca.css`, iguais byte a byte em `pronex_study/` e `pronex_link/`. No site é escrito
  em todas as páginas por `fonte/_nao-publicar/menu.js` (`node fonte/_nao-publicar/menu.js`). Um nome muda nos dois; os ícones são de `comum/icones.js`.
- **O resumo do dia:** cada secção guarda no aparelho só números (`pronex-resumo`: exercícios de hoje, trabalhos, mensagens por ler).
  O Início mostra-os no painel do dia e nos números do menu. É derivado de outros dados e sai quando a pessoa termina a sessão.
- **A conta:** a mesma (Firebase, projeto `pronex-study`). Quem já tem perfil no Study só confirma o ano e curso e as regras dos trabalhos.
- **O tema:** `pronex-tema-comum`. Sem escolha feita, segue o do aparelho.
- **Abrir depressa:** uns segundos depois de abrir uma secção, o service worker da outra é instalado, para os separadores abrirem logo.

## A versão 8: menos coisas, melhor feitas
- **Desenho «caderno»** (`comum/pronex.css`): duas letras, um azul para as ações, linhas em vez de cartões, uma cor lisa por matéria. Os sinais das matérias (φ, Σ, ã, th…) são letras desenhadas a partir da própria fonte (`comum/_fabrico/sinais.py`).
- **Início** (`pronex_study/js/foco.js`): um só passo seguinte, a pergunta do dia, uma sugestão e o que falta hoje.
- **Casos** (`pronex_study/js/desafios.js`; textos em `_aulas/casos/`): situações reais com quatro respostas e o porquê de cada uma. Partilham-se sem a resposta. Ficam em `x80-desafios`.
- **Objetivos e sugestões** (`comum/sugestoes.js` e `pronex_study/js/sugestoes.js`): a pessoa diz o que quer e a app propõe uma coisa por dia. Ficam em `x80-objetivos`.
- **Lembretes** (`.github/pronex/lembretes.mjs`, às 8, 13, 17 e 20 h de Lisboa): só para quem os liga. O pedido vai no mapa `toks` de `data/users/{uid}/push`, na entrada `lembrete`, para não mudar as regras do Firestore.
- **Aulas gravadas:** `pronex_study/_aulas/videos.json` liga um vídeo a um tópico; aparece no topo da aula, com capítulos.
- **Uma matéria de cada vez** (desde a 6.0): a escolha fica em `x30-foco`. As outras estão em Matérias, com tudo o que já se fez.
- **Arquivo:** `comum/pecas/`, `capas/`, `nex/`, `modelos/`, `videos/`, `abertura.js`, `cristal3d.js`, `nex3d.js` e `nex-fio.js` já não são pedidos por ninguém. Ficam uma versão, para quem ainda não atualizou, e saem na seguinte (continuam na história do Git).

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
- `.github/pronex/app/preservacao.mjs`: nenhum registo se perde ao atualizar.
- `.github/pronex/app/aulas.mjs`: todos os tópicos têm aula, cabem num telemóvel pequeno e nenhuma pista diz a resposta.
