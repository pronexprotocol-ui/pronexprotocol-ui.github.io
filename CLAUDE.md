# PRONEX · regras para quem mexe neste repositório

## Regra fixa (25-11-2026, pedida pelo Kaizer)
Nenhuma atualização do site, do Study (`pronex_study/`) ou do Freelancer (`pronex_link/`) pode perder registos dos
utilizadores: pedidos, propostas, trabalhos, entregas, conversas, portefólio e progresso de estudo.

Na prática:
- Não mudar nem apagar as chaves onde os dados ficam guardados (`localStorage`, IndexedDB e coleções do Firestore).
- Uma versão nova pode acrescentar campos; não pode remover nem renomear campos existentes.
- Antes de converter dados para um formato novo, guardar uma cópia do formato antigo e só a apagar depois de confirmar a conversão.
- A troca de versão (service worker) limpa só a cache dos ficheiros da app, nunca os dados.
- Não publicar sem um teste que abra a versão nova por cima de dados da versão anterior e confirme que nada falta.
- Apagar dados de um utilizador só a pedido dele, com confirmação.

Como se cumpre:
- `.github/pronex/dados-congelados.json` lista as chaves e coleções onde os registos ficam. Só se acrescenta; nunca se tira.
- `.github/pronex/app/preservacao.mjs` abre a versão atual por cima de dados de versões anteriores (`app/dados-antigos/`) e falha se faltar algum registo. Corre nos testes; sem passar não se publica. Ao lançar uma versão que mude o formato dos dados, junta-se um ficheiro novo a `dados-antigos/` com dados da versão anterior.
- `js/guarda.js` (igual no Study e no Freelancer, primeiro script a correr) guarda no aparelho uma cópia dos dados antes de cada versão nova.

## Outras regras
- A PRONEX é uma só app com um só menu (Início, Estudar, Trabalhos, Comunidade, Perfil). O mapa está em `ESTRUTURA.md`. Site, Study e Freelancer são tratados em conjunto: cada alteração é feita e testada nos três.
- O menu muda-se em dois sítios: `js/marca.js` (Study e Freelancer) e `fonte/_nao-publicar/menu.js` (site, que o escreve em todas as páginas). O ensaio `menu.mjs` falha se ficarem diferentes.
- `css/marca.css` e `js/marca.js` têm de ser iguais byte a byte no Study e no Freelancer.
- As regras do Firestore só são publicadas pelo Kaizer ou com a autorização dele.
- Sem IA na nuvem dentro da app; sem segredos no código.
- `comum/` é usada pelas três partes (ícones, peças 3D, perfil, pontes, pesquisa e estilo). `comum/_fabrico/gerar_blend.py` junta todas as peças num ficheiro do Blender. Mudar lá muda em todo o lado; ao mudar, sobe-se a versão do Study e do Freelancer (os ficheiros ficam guardados por versão).
- O site, o Study e o Freelancer têm o mesmo número de versão desde a 5.0.
- Design (pedido do Kaizer de 23-12-2026, 17:21; substitui o de 22-12): minimalista, com ar, sem nada que pareça artificial. Vale o sistema «caderno» (`comum/pronex.css`): Source Serif 4 nos títulos, Source Sans 3 no resto, Exo 2 só no nome PRONEX; um só azul para as ações; cada matéria tem um sinal e uma cor lisa (`PXCOR`, `pxSinal`). Sem degradés, brilhos, sombras de enfeite, vidro, peças 3D ou capas. Ícones só da biblioteca Phosphor (`comum/_fabrico/icones.mjs`). Um elemento gráfico só entra se disser alguma coisa. O logótipo nunca se redesenha.
- Mascote (23-12-2026): não há guardião, veado nem grifo. A figura da app vai ser o Kaizer em 2D, a partir de fotografias dele. Até haver retratos aprovados por ele, não se desenha nenhuma figura. O sítio está pronto: `RETRATO` em `comum/pronex.js` e `comum/retrato/<pose>.webp`. O Nex continua a ser o nome de quem responde em Perguntar.
- Padrão único: listas em linhas `pxk` (`pxCartao` ou `fonte/_nao-publicar/cartoes.js`), matérias em cadernos (`.cad`), vídeo só dentro de uma aula ou pelo leitor `pxVideo`. Não se criam cartões nem leitores à parte.
- Perguntas (23-12-2026): tratam por tu, dizem tudo o que é preciso para responder e nunca falam de um manual ou de um exercício que a pessoa não vê. Preferir uma situação concreta a pedir uma definição. Os casos escrevem-se em `pronex_study/_aulas/casos/` (ver `LEIA-ME.md`).
- Lembretes: só para quem os liga, um por dia no máximo, nunca a quem já estudou nesse dia, e sempre com uma ideia concreta (`comum/sugestoes.js`). Nada de culpa nem de pressão.
- Em Estudar mostra-se uma matéria de cada vez (`FOCO`); as outras ficam em Matérias.
- Aulas (pedido do Kaizer de 23-12-2026): cada tópico com exercícios tem a sua explicação em `pronex_study/_aulas/`. Um tópico novo só se publica com a aula escrita (`aulas.mjs` falha se faltar). Nenhuma pista pode dizer a resposta.
- Vídeos, capas, música e sons fazem-se com `comum/_fabrico/filme/` (ver `LEIA-ME.md`). Nada vem de bancos de imagens ou de som. As aulas gravadas pelo Kaizer entram por `pronex_study/_aulas/videos.json`.
