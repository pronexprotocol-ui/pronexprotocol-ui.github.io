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
- Endereço (24-12-2026, pedido do Kaizer: o link sem «study»): a app abre em `/pronex/`. Edita-se em `pronex_study/` e corre-se `node fonte/_nao-publicar/espelho.mjs`, que copia tudo para `pronex/`; nunca se edita `pronex/` à mão. Ligações novas usam `/pronex/`. `/pronex_study/` não se apaga: leva ao endereço novo e serve quem instalou lá a app. O ensaio é `morada.mjs`.
- O menu muda-se em dois sítios: `js/marca.js` (Study e Freelancer) e `fonte/_nao-publicar/menu.js` (site, que o escreve em todas as páginas). O ensaio `menu.mjs` falha se ficarem diferentes.
- `css/marca.css` e `js/marca.js` têm de ser iguais byte a byte no Study e no Freelancer.
- As regras do Firestore só são publicadas pelo Kaizer ou com a autorização dele.
- Sem IA na nuvem dentro da app; sem segredos no código.
- `comum/` é usada pelas três partes (ícones, peças 3D, perfil, pontes, pesquisa e estilo). `comum/_fabrico/gerar_blend.py` junta todas as peças num ficheiro do Blender. Mudar lá muda em todo o lado; ao mudar, sobe-se a versão do Study e do Freelancer (os ficheiros ficam guardados por versão).
- O site, o Study e o Freelancer têm o mesmo número de versão desde a 5.0.
- Design (23-12-2026, 22:19, palavras do Kaizer: «volta ao antigo»): vale o desenho da 7.0.1. A tentativa minimalista da 8.0 não lhe agradou e está guardada na etiqueta `site-v8.0.3`. Não se muda o desenho da app inteira sem lhe mostrar antes um ecrã e ter o sim dele.
- Design (pedido do Kaizer de 22-12-2026, substitui a regra de 6-12): o Claude pode criar elementos gráficos, desde que sejam peças 3D no estilo de cristal do logótipo (`comum/_fabrico/pecas.py`, em Blender) ou ícones da biblioteca Phosphor (`comum/_fabrico/icones.mjs`). Cada peça tem de querer dizer alguma coisa no sítio onde está. Não se inventam ilustrações em SVG ou CSS. O logótipo nunca se redesenha.
- A mascote (22-12-2026, escolhida pelo Kaizer): o Nex é o guardião de cristal, com coroa, armadura e capa, feito em `comum/_fabrico/guardiao.py`. Representa a marca (poder e ambição), não a cidade. O veado e o grifo não voltam. Tem 82 animações (`comum/_fabrico/ANIMACOES.md`); as novas acrescentam-se em `comum/nex3d.js`, nunca à parte.
- Ao mudar o aspeto do Nex, as imagens e o modelo mudam de pasta ou de nome (`comum/nex/guardiao/`, `comum/modelos/guardiao.json`), porque os aparelhos guardam os antigos.
- A 23-12-2026, às 17:21, o Kaizer disse que quer trocar o guardião por ele próprio em 2D. Isso faz-se quando houver um retrato aprovado por ele; até lá o guardião fica.
- Imagens (8.2): cada lugar usa a capa feita para o seu formato (`FORMATOS` em `comum/_fabrico/filme/materias.js`), com as peças inteiras, separadas e assentes no chão. Não se corta uma capa para caber noutro formato: junta-se um formato. Ao refazer peças ou capas, sobe-se o número da cache `pronex-pecas-N` nos dois `sw.js`.
- Site (8.2): o desenho das páginas olha para o espaço que sobra ao lado do menu (`@container pagina`), não para a janela. As regras do menu e do rodapé continuam em `@media`.
- Antes de publicar corre-se também `defeitos.mjs`.
- Arranque (8.3): todos os `<script src>` das apps levam `defer`, e as folhas de estilo do corpo têm `preload` no `<head>`; sem isso, a política de segurança da página faz com que os ficheiros venham um a um.
- Textos (8.3): nada pode remeter para um livro, uma página, uma secção ou um exercício numerado, e a opção certa não pode ser muito mais comprida do que as outras (`validar-conteudo.mjs`).
- Imagens (8.3): o formato `s` (só a peça principal) é o dos cartões estreitos do telemóvel.
- Padrão único (6.0): informação em cartões `pxk` (`pxCartao` ou `fonte/_nao-publicar/cartoes.js`), sempre com capa; vídeo só pelo leitor `pxVideo`. Não se criam cartões nem leitores à parte.
- Perguntas (23-12-2026): tratam por tu, dizem tudo o que é preciso para responder e nunca falam de um manual ou de um exercício que a pessoa não vê. Preferir uma situação concreta a pedir uma definição. Os casos escrevem-se em `pronex_study/_aulas/casos/` (ver `LEIA-ME.md`).
- Lembretes: só para quem os liga, um por dia no máximo, nunca a quem já estudou nesse dia, e sempre com uma ideia concreta (`comum/sugestoes.js`). Nada de culpa nem de pressão.
- Em Estudar mostra-se uma matéria de cada vez (`FOCO`); as outras ficam em Matérias.
- Aulas (pedido do Kaizer de 23-12-2026): cada tópico com exercícios tem a sua explicação em `pronex_study/_aulas/`. Um tópico novo só se publica com a aula escrita (`aulas.mjs` falha se faltar). Nenhuma pista pode dizer a resposta.
- Vídeos, capas, música e sons fazem-se com `comum/_fabrico/filme/` (ver `LEIA-ME.md`). Nada vem de bancos de imagens ou de som. As aulas gravadas pelo Kaizer entram por `pronex_study/_aulas/videos.json`.
