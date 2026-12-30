# Pronex_Study · como o código está organizado

> **Desde a 9.0** o menu, o estilo, as figuras, os sons, os vídeos e a pesquisa vêm de `../comum/`, e o mapa da app está em `../ESTRUTURA.md`.
> O desenho de cristal, as facetas e a mascote em 3D já não existem: o que abaixo falar deles é história.


A app é uma página só (`index.html`) que carrega folhas de estilo e ficheiros JavaScript normais, sem passo de compilação.
Os ficheiros `js/` são *scripts* clássicos: correm pela ordem em que estão no `index.html` e partilham as mesmas variáveis globais.
Por isso a ordem conta, e um ficheiro pode usar o que os anteriores definiram.

## Pastas

| Caminho | O que tem |
|---|---|
| `index.html` | Esqueleto da página: cabeçalho, ecrãs vazios (`#v-home`, `#v-study`, …) e a lista de *scripts* |
| `css/` | Estilos (ver abaixo) |
| `js/` | Código da app (ver abaixo) |
| `disc/` | Conteúdo das disciplinas: `<id>.json` (mapa de conceitos e exercícios), `ferr_<id>.json` (fichas e glossário), `aulas_<id>.json` (a explicação de cada tópico) e `aulas_indice.json` (o que a pesquisa lê). Os das aulas são gerados: não se editam à mão. Para acrescentar uma disciplina: os ficheiros, uma entrada em `DISC` (`js/disciplinas.js`), na lista `DISC` do `sw.js` e em `AREA`/`DNOME` do `js/nex.js` |
| `_aulas/` | 7.0: os textos das aulas, um ficheiro por disciplina, e `gerar.mjs`, que os passa para `disc/`. Como se escreve uma aula: `_aulas/LEIA-ME.md`. Não é publicado |
| `sw.js` | *Service worker*: guarda a app para funcionar sem internet; a lista `FILES` tem de incluir todos os ficheiros de `css/` e `js/` |
| `config.js` | Ligação ao Firebase (chaves públicas da app web) |
| `ia-worker.js`, `py-worker.js` | Trabalhadores do modelo opcional do Nex (WebLLM) e do Python (Pyodide) |
| `js/lib/` | Bibliotecas de outros guardadas na própria app (1.38: QRCode.js, com a licença ao lado). Não passam pelo ESLint nem pela verificação de segurança |
| `icons/`, `fontes/`, `legal/`, `screens/` | Ícones, tipos de letra, textos legais e capturas |

## Estilos (`css/`)

| Ficheiro | Para que serve |
|---|---|
| `primeiro.css` | 9.11: as regras que o primeiro ecrã usa, tiradas das folhas todas por `fonte/_nao-publicar/primeiro-css.mjs`. Nunca se edita à mão; volta a fazer-se sempre que se mexe num `.css` |
| `base.css` | Tipos de letra e a primeira camada de estilos |
| `nova.css` | Sistema visual atual (1.31+): cores, botões, superfícies, Início, disciplina, exercício, ranking, Nex, painel |
| `disciplinas.css` | Trilho, sessão de exercícios e correção das disciplinas (até à 7.0 estes estilos eram postos na página por `js/disciplinas.js`) |
| `aulas.css` | 7.0: Aprender, a página da aula, o cartão do tópico, as pistas e o arranque do Nex |
| `app.css` | Estilos históricos de todos os ecrãs. Está ligado no início do `<body>` de propósito: tem de vir depois dos estilos que `js/cristal.js` injeta no `<head>` |

Regra prática: cada área nova tem a sua folha de estilos. Na 7.0 saíram 105 classes que nenhum ecrã usava.
Os ícones vêm todos de `../comum/icones.js` (`pxIco`, ou `IC.<nome>` em `03-nucleo.js`): não se escrevem desenhos em SVG no código.

## Código (`js/`), pela ordem de carregamento

| Ficheiro | Área |
|---|---|
| `../comum/depois.js` | 9.11: pede, depois do primeiro ecrã, os ficheiros escritos na etiqueta dele (`data-js`, no `index.html`) e as folhas com `data-depois`. `pxDepois.pronto` cumpre-se quando está tudo cá; um toque dado antes fica guardado |
| `00-matematica-tipos.js` | Matemática: contas de números e a lista dos tipos de exercício (`TYPES`), que o primeiro ecrã usa |
| `01-matematica-geradores.js` | Matemática: quem faz os exercícios com números novos (`GMAT`, pela mesma ordem de `TYPES`). Descarrega-se depois |
| `02-matematica-formulas.js` | Matemática: cartões de fórmula e ajudas passo a passo (`HELP`, `helpCard`) |
| `03-nucleo.js` | Estado da app, histórico, ligação ao Firebase, conquistas, histórico de versões (`CHANGELOG`), conversa guardada do Nex e mensagens de crise |
| `04-ecras.js` | Navegação e ecrãs base: Início, treino de Matemática, Turma, Perfil. **`APP_VERSION` está aqui** |
| `05-contas-mural-painel.js` | Contas, mural, denúncias, suspensões e base do painel do administrador |
| `06-entrada-definicoes.js` | Entrada na app, Definições, PIN do painel, avisos e o modelo opcional do Nex (`IA8`) |
| `07-cartoes-ferramentas.js` | Cartões de memória, emblemas, folhas (`X11.sheet`), ferramentas de estudo |
| `08-comunidade.js` | Reações, grupos, duelos, salas de estudo, baús, loja e moedas (`X12`) |
| `09-erro-fichas-tema.js` | Caderno de erros, fichas, tema claro/escuro, cartão «App» |
| `10-pontos-ligas.js` | XP a partir do histórico, níveis, ligas, rankings, «Os teus pontos», carteira na conta (`X16`) |
| `11-arranque.js` | Arranque: o último ficheiro do núcleo |
| `disciplinas.js` | Todas as disciplinas além da Matemática: trilho de conceitos, sessão de exercícios, correção, explicações, fichas e glossário (`XD`) |
| `aulas.js` | 7.0: Aprender (`AULAS`): o índice dos tópicos de uma matéria, a página da aula, o cartão do tópico (Aprender, Praticar, Rever), o que já foi lido (`x70-aulas`) e a pesquisa em todas as matérias |
| `instrumentos.js` | 9.5: a barra de ajuda igual em todas as matérias e as ferramentas (`INSTR`). Cada uma está em `instr/` e só se descarrega quando se abre; para juntar uma, uma linha em `T` e um ficheiro |
| `ajuda.js` | 7.0: a ajuda durante um exercício (`AJUDA`): três pistas, uma de cada vez, e «Matéria», que abre a aula na parte que serve para a pergunta |
| `jogos.js` | 9.3: os três jogos de Praticar, Jogar (`JOGOS.lista`, `JOGOS.abrir`). Usam as perguntas e as definições da matéria em foco. |
| `foco.js` | 6.0: a matéria em foco (`FOCO`): Hoje, Praticar, Matérias, escolha da matéria, vídeo de boas-vindas e o Nex que acompanha o exercício. É o último script |
| `nex.js` | O Nex: índice da matéria, pesquisa, respostas, exercícios na conversa, ecrã do Nex (`TNEX`) |
| `cristal.js` | Elementos de cristal do visual: facetas, medalhas, fundos (`CR`) |
| `nova.js` | Início reorganizado (próximo passo, aviso da memória, mini-trilho, números do dia), ações `data-foco`/`data-ir`/`data-recarregar` e conquistas guardadas para o fim da sessão |
| `painel.js` | Painel de controlo por separadores, contas duplicadas e nome em uso (`PN`) |

Muitas funções base (por exemplo `renderHome`, `renderComm`, `renderProfile`) são alargadas por ficheiros posteriores:
guardam a versão anterior, chamam-na e acrescentam a sua parte. Para saber tudo o que um ecrã mostra, procura o nome da função em todos os ficheiros.

## O Nex

1. `nex.js` lê a matéria já carregada (`disc/*.json`, aulas, fichas, glossário, fórmulas de Matemática) e monta um índice no dispositivo.
2. Responde com o texto da matéria: definição, diferença, exemplo resolvido, versão simples, erro mais comum, resumo, conta, plano do dia, exercício com correção, ou a explicação de um exercício («porque errei», «de outra forma», «outro parecido»). Por baixo da resposta, uma ligação abre a aula.
   Sem dizer a matéria, responde pela que está em foco.
3. O modelo opcional (`IA8`, em `06-entrada-definicoes.js`) só é usado se estiver instalado, para reescrever por outras palavras ou tentar o que não está na matéria. Se falhar, fica a resposta da matéria.

Mensagens de crise (ver `CRISE_RE` em `03-nucleo.js`) nunca chegam ao Nex: mostram contactos de ajuda fixos.

## Aulas e pistas (7.0)

- Cada tópico com exercícios tem uma aula: pergunta de arranque, a ideia em poucas palavras, uma imagem para a fixar, secções, exemplo resolvido passo a passo, erro mais comum, palavras do glossário e duas perguntas rápidas. As perguntas rápidas não contam para o XP nem para o progresso.
- O identificador da aula é o do tópico (`c-…`, `x-…` ou, em Matemática, `m-<chave de HELP>`): é por ele que a aula, os exercícios e o registo se encontram. Não se muda.
- Endereços: `#aprender` (o índice) e `#aula/<disciplina>/<tópico>`.
- As pistas saem da aula e da ficha do tópico: 1) de que se trata; 2) a regra; 3) um passo ou, na escolha múltipla, uma opção errada riscada. Nenhuma diz a resposta. Usar a terceira conta como não ter acertado à primeira.
- `.github/pronex/app/aulas.mjs` abre todas as aulas a 360 px e confirma as pistas de todos os exercícios.

## Memória (1.36)

Em `disciplinas.js`, `memoria(nd, st0)` diz quanto um conceito dominado já desvaneceu: compara o tempo desde a última prática
com o intervalo da revisão seguinte (3, 7, 16, 35 e 75 dias, mais 30% com 3 coroas). O número de revisões espaçadas fica em `r`,
no registo de cada conceito (`x24-nodes-<disciplina>`). No trilho, o cristal perde cor aos poucos (`--mem`, de 0 a 1) e ganha um
relógio quando chega a 1; o botão «a desvanecer» faz uma revisão misturada (até 5 conceitos, 2 exercícios de cada).

## Segurança da página

O `index.html` tem uma política de segurança (CSP): só correm os scripts da própria app, das CDN listadas e o pequeno script do tema,
autorizado pelo seu sha256. Por isso:
- não se escreve `onclick=` nem outros `on…=` no HTML gerado; usa-se `addEventListener` ou os atributos `data-foco`, `data-ir` e `data-recarregar`;
- se mudares o script do tema no `<head>`, o teste `verificar-seguranca.mjs` diz qual é o sha256 novo a pôr na CSP;
- todo o texto que vem de outros alunos (nomes, mensagens, nomes de grupos) passa por `esc()` antes de ir para o HTML.
- 1.38: os endereços de CDN têm a versão fixa (o teste recusa os que não têm) e o que der para guardar na app vai para `js/lib/`;
- 1.38: no início de `03-nucleo.js`, a app esconde-se quando é aberta dentro de uma página de outro site (iframe) e mostra só uma ligação para a abrir à parte. O GitHub Pages não deixa enviar `X-Frame-Options`.

## Falhas, ritmo e redesenhos (1.39)

- Todas as falhas de envio passam por `explicarFalha(e, base)` (js/06): diz a causa real (sem internet, email por confirmar, conta suspensa, servidor sem resposta). Uma recusa que não se explica vai para os relatórios de erros (`X12.relatar`).
- O servidor só aceita um envio de cada tipo a cada 10 s (mensagens: 3 s). `addRitmoEscrita` espera o que falta e envia sozinha, em vez de deixar o servidor recusar.
- As mudanças nos dados da conta (`data/users/{uid}`) redesenham o ecrã uma vez por cada 250 ms (`refreshDados`, js/03). Durante um exercício ou a escrever, só a barra de cima.
- Um ouvinte (`onSnapshot`) que escreve no mesmo documento que ouve tem de ignorar o eco da própria escrita (`snap.metadata.hasPendingWrites`) e marcar o envio como feito logo ao sair. Sem isso, entra em ciclo até o servidor responder (era o que acontecia com a loja em `js/10`).

## Uma só app PRONEX (1.55)

O mapa da app inteira está em `../ESTRUTURA.md`. O que toca a esta pasta:

- Esta pasta tem os ecrãs **Hoje, Aprender, Praticar, Matérias e Nex** (separador Estudar), **Turma** (Comunidade) e **Progresso** (Perfil). O manifesto é o do site (`../site.webmanifest`).
- O menu não está aqui: `renderChrome` diz a `pxMenu` (`js/marca.js`) qual é o ecrã aberto (`menuV()`) e `pxMenu.abrir` chama `go(v)`. Cada ecrã do menu tem endereço (`MORADAS`, js/04): serve para vir de outra parte da app, recarregar e partilhar.
- `resumoDoDia()` (js/11) guarda os números que o Início mostra em «O teu dia». `logout` apaga-os.
- `css/marca.css` e `js/marca.js` são **iguais** nas duas pastas. O `<html>` tem `data-secao="study"`. O escudo é o de cristal com a coroa azul-clara (`icons/pronex-80.webp`), o logótipo correto da marca.
- Os nomes antigos (`Pronex_Study`) ficam só no histórico de versões e nos campos de exportação de dados (`app:'Pronex_Study'`), que não mudam para não estragar cópias antigas.
- A apresentação pública é a do site (`../study.html`). `sobre/` só leva para lá (7.0): tinha ecrãs e uma mascote antigos.

## Folhas (janelas por cima do ecrã)

Desde 1.37, `nova.js` trata todas as folhas que ficam diretamente no `<body>` (`.x11sh`, `.x8sheet`, `.nsheet`) como janelas modais:
põe `aria-modal`, torna inerte o resto da app (exceto o fundo escuro e o `#toast`), põe o foco dentro da folha e, ao fechar,
devolve-o ao botão que a abriu. Uma folha nova só precisa de ter uma destas classes e `role="dialog"`.

## Ícone da app

Os ícones em uso estão em `icons/v3/` e é para lá que apontam o `../site.webmanifest`, o `index.html`, o `sw.js` e os avisos.
Os ficheiros com o mesmo nome em `icons/` têm a mesma imagem e ficam só para as versões já instaladas.
Para trocar o ícone outra vez, cria-se `icons/v4/` e mudam-se esses endereços: é o endereço novo que faz o Android atualizar o ícone da app instalada.
O ícone usa o logótipo real da PRONEX, só redimensionado, sobre uma placa e um fundo de cristal.

## Publicar uma versão

1. Mudar `APP_VERSION` em `js/04-ecras.js` e acrescentar a entrada no `CHANGELOG` em `js/03-nucleo.js`.
2. Mudar `VERSION` em `sw.js` (e a lista `FILES`, se houver ficheiros novos).
3. Enviar para o ramo `app-5`, esperar pelos testes («Pronex_Study · testes») e juntar ao `main`.

Os testes também correm o ESLint ao código (`.github/pronex/app/study-lint.mjs`: variáveis por definir, chaves repetidas, código que nunca corre) e o orçamento de desempenho (`.github/pronex/orcamento.mjs`: o que a app descarrega para abrir, comprimido, não pode passar de 400 KB). Um ficheiro novo em `js/` tem de entrar no `index.html` e no `sw.js`; uma variável global nova usada antes de ser definida vai para a lista `EXTRA` do `study-lint.mjs`.

Os testes e as tarefas do servidor estão em `.github/pronex/` (ver `LEIA-ME.md`, `CONTEUDO.md` e `PONTOS.md` nessa pasta).

- 1.40.1 (histórico): houve uma app PRONEX com separadores, em que esta app abria numa moldura (`fonte/app/`, site-v2.2). Na 1.41 foi substituída pela app PRONEX sem molduras (secção acima). O código que, dentro de uma moldura (`window.top!==window.self`), troca o Google por redirecionamento por abrir a app no ecrã inteiro (`05-contas-mural-painel.js`, `loginGoogle`) ficou: fora de molduras não muda nada.

## O mesmo visual no site e nas secções (1.43.1)
- Site, Study e Freelancer usam a mesma paleta (fundo #090B1A, cartões #12152B, violeta #6F4FF2, ciano #7FE0FF; claro: #F4F5FA, #FFFFFF, #5B3DF5), títulos em Bricolage Grotesque e texto em Inter. No site, isto está no bloco «site-v3.0» de `fonte/style.css`.
- `css/marca.css` e `js/marca.js` têm de ser iguais byte a byte no Study e no Freelancer (`cmp`).

## Tema comum e regras da auditoria (1.44.0)
- **Tema comum:** `js/marca.js` lê `pronex-tema-comum` ("escuro", "claro" ou "auto") ao abrir e aplica-o antes do resto. Quem muda o tema chama `window.pxTema(valor)`. O site faz o mesmo no seu `script.js` e no script do `<head>`.
- **Botões:** todos os `<button>` levam `type` ("button", ou "submit" quando enviam um formulário).
- **Letra:** nada abaixo de 12 px, salvo as etiquetas da barra de baixo e os contadores (11 px).
- **Toque:** alvos com pelo menos 40 px no telemóvel.


- 1.44.1 (auditoria de 24-11-2026, 2.ª ronda): o service worker só recarrega a página quando substitui uma versão anterior (na 1.ª visita recarregava sem precisar, ~6 s); o cristal.js observa `document.body` de forma explícita; escudo do topo em `icons/pronex-80.webp`; nomes acessíveis certos nos botões XP/moedas, na visita guiada (`#x8onb`) e no menu de baixo; código morto retirado (st_ord, MOTIV, STAR, MODES, popping, timer, chunks, todayAt, CLAUDE_URL, AI_MODEL, tutT, EVN, devIcon); espaços especiais da expressão NUM escritos como \\u00a0 e \\u202f.

## 1.45 · app PRONEX
- `js/marca.js` (igual ao do Freelancer): uma app instalada que abre direto nesta secção é enviada para o início do site (`../`).
