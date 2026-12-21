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
- O design é do Kaizer (decisão de 6-12-2026): ele faz as ilustrações, os ícones, o Nex e as animações no Illustrator, no After Effects e no Figma, e o código só as monta. Não se inventam peças visuais novas em código (SVG ou CSS). (Substitui a decisão de 25-11-2026, que as mandava fazer no Higgsfield.)
