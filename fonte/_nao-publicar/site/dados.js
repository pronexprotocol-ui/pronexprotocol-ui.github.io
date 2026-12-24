/* PRONEX · o que vendemos. Um só sítio para preços, prazos e o que está incluído: as páginas dos serviços, o orçamento e as condições leem daqui.
   Preços de 24-12-2026 (pedido do Kaizer: baixar um pouco e tirar o «desde»). */
'use strict';
const t = (pt, en) => ({ pt, en });
const SERVICOS = [
  { id: 'cartao', peca: 'cartao_digital', cor: 'ceu', preco: 120, paginas: 1, dias: [3, 5], url: t('cartao-digital.html', 'digital-card.html'),
    nome: t('Cartão digital', 'Digital card'), valor: t('Cartão Digital', 'Digital Card'),
    frase: t('Tudo o que fazes, num só ecrã.', 'Everything you do, on one screen.'),
    inclui: [t('Um ecrã com a tua foto, o que fazes e o horário', 'One screen with your photo, what you do and your hours'), t('Botões para ligar, WhatsApp, mapa e redes', 'Buttons to call, WhatsApp, map and social media'), t('Pronto para a bio do Instagram', 'Ready for your Instagram bio'), t('No teu endereço da internet', 'On your own web address')] },
  { id: 'landing', peca: 'pagina_unica', cor: 'roxo', preco: 290, paginas: 1, dias: [7, 14], url: t('pagina-unica.html', 'one-page.html'),
    nome: t('Página única', 'One page'), valor: t('Página Única', 'One Page'),
    frase: t('Um serviço, uma página, uma decisão.', 'One service, one page, one decision.'),
    inclui: [t('Uma página com até 6 partes', 'One page with up to 6 sections'), t('Formulário que chega ao teu email', 'A form that reaches your inbox'), t('Desenhada para o telemóvel primeiro', 'Designed for phones first'), t('Preparada para aparecer no Google', 'Ready to show up on Google')] },
  { id: 'site', peca: 'site_pro', cor: 'azul', preco: 390, paginas: 5, dias: [14, 28], url: t('site-profissional.html', 'professional-site.html'),
    nome: t('Site profissional', 'Professional site'), valor: t('Site Profissional', 'Professional Site'),
    frase: t('O teu negócio, bem apresentado.', 'Your business, well presented.'),
    inclui: [t('Até 5 páginas', 'Up to 5 pages'), t('Pedidos de clientes passo a passo', 'Step-by-step customer requests'), t('Rápido a abrir em qualquer aparelho', 'Fast on any device'), t('Preparado para aparecer no Google', 'Ready to show up on Google')] },
  { id: 'pack', peca: 'marca_site', cor: 'rosa', preco: 560, paginas: 5, dias: [28, 42], url: t('marca-e-site.html', 'brand-and-site.html'),
    nome: t('Marca e site', 'Brand and site'), valor: t('Marca + Site', 'Brand + Site'),
    frase: t('Logótipo, cores e site, a falar a mesma língua.', 'Logo, colours and site, speaking the same language.'),
    inclui: [t('3 propostas de logótipo', '3 logo proposals'), t('Cores, letra e guia da marca', 'Colours, typeface and brand guide'), t('Exemplos para redes e cartões', 'Examples for social media and cards'), t('Site profissional até 5 páginas', 'Professional site, up to 5 pages')] },
  { id: 'redesign', peca: 'renovar', cor: 'menta', preco: 340, paginas: 3, dias: [14, 21], url: t('renovar-site.html', 'site-refresh.html'),
    nome: t('Renovar um site', 'Site refresh'), valor: t('Renovar um Site', 'Site Refresh'),
    frase: t('O que já tens, com cara nova.', 'What you already have, with a new face.'),
    inclui: [t('Até 3 páginas', 'Up to 3 pages'), t('Desenho novo e adaptado ao telemóvel', 'New design that works on phones'), t('Aproveitamos os teus textos e fotos', 'We keep your texts and photos'), t('Mais rápido a abrir', 'Faster to open')] },
  { id: 'tresd', peca: 'modelacao3d', cor: 'laranja', preco: null, paginas: 0, dias: null, url: t('modelacao-3d.html', '3d-modelling.html'),
    nome: t('Modelação 3D', '3D modelling'), valor: t('Modelação 3D', '3D modelling'),
    frase: t('Da ideia ao objeto que se vê de todos os lados.', 'From an idea to an object you can see from every side.'),
    inclui: [t('Objetos, produtos e personagens', 'Objects, products and characters'), t('Luz, cor e materiais', 'Light, colour and materials'), t('Imagens paradas ou animação', 'Still images or animation'), t('Ficheiros prontos para sites e jogos', 'Files ready for websites and games')] }
];
const PAGINA = 50, TEXTOS = 25, URGENTE = 1.2;
const EXTRAS = [
  { id: 'animacoes', peca: 'video', preco: 60, dias: [0, 0], nome: t('Animações à medida', 'Custom animation') },
  { id: 'ingles', peca: 'comunidade', preco: 90, dias: [2, 3], nome: t('Versão em inglês', 'Second language') },
  { id: 'noticias', peca: 'texto', preco: 120, dias: [2, 3], nome: t('Secção de notícias', 'News section') },
  { id: 'galeria', peca: 'foto', preco: 30, dias: [0, 0], nome: t('Galeria por temas', 'Gallery by theme') },
  { id: 'marcacoes', peca: 'calendario', preco: 30, dias: [0, 0], nome: t('Marcações online', 'Online booking') }
];
const PLANOS = [
  { id: 'nenhum', mes: 0, nome: t('Sem plano', 'No plan'), texto: t('Pagas à hora quando precisares: 25 €.', 'Pay by the hour when you need it: €25.') },
  { id: 'essencial', mes: 25, nome: t('Essencial', 'Essential'), texto: t('Até 1 hora de alterações por mês e cópia de segurança.', 'Up to 1 hour of changes a month and a backup.') },
  { id: 'crescer', mes: 45, nome: t('Crescer', 'Grow'), texto: t('Até 3 horas por mês e uma novidade publicada.', 'Up to 3 hours a month and one news item published.') }
];
const PROJETOS = [
  { id: 'lifecatch', cor: 'sol', url: t('projeto-lifecatch.html', 'project-lifecatch.html'), nome: 'LifeCatch', tipo: t('Site de fotografia', 'Photography site'), img: 'lifecatch',
    problema: t('Uma fotógrafa com bom trabalho e um site que falava com a pessoa errada.', 'A photographer with good work and a site that spoke to the wrong person.'),
    feito: [t('13 páginas feitas de raiz', '13 pages built from scratch'), t('Textos escritos para quem contrata', 'Texts written for the people who hire'), t('Fotos de antes e depois que se comparam a arrastar', 'Before and after photos you compare by dragging')], numero: ['13', t('páginas de raiz', 'pages from scratch')] },
  { id: 'panificadora', cor: 'laranja', url: t('projeto-panificadora.html', 'project-bakery.html'), nome: 'Panificadora Lousanense', tipo: t('Site de uma padaria', 'A bakery site'), img: 'panificadora',
    problema: t('Uma padaria tradicional com fotografias tão pesadas que o site demorava a abrir.', 'A traditional bakery whose photos were so heavy that the site was slow to open.'),
    feito: [t('Cores tiradas do próprio pão', 'Colours taken from the bread itself'), t('Especialidades, galeria e mapa', 'Specialities, gallery and map'), t('Fotografias leves, sem perder qualidade', 'Light photos, with no loss of quality')], numero: ['−97%', t('no peso das fotos', 'photo weight')] },
  { id: 'metrodrift', cor: 'menta', url: t('projeto-metro-drift.html', 'project-metro-drift.html'), nome: 'Metro Drift', tipo: t('Jogo 3D no navegador', '3D browser game'), img: 'metrodrift',
    problema: t('Quisemos saber até onde vai o 3D dentro de um site. A resposta é um jogo de condução.', 'We wanted to know how far 3D can go inside a website. The answer is a driving game.'),
    feito: [t('Carros, pessoas e prédios modelados por nós', 'Cars, people and buildings modelled by us'), t('Uma cidade inteira que se percorre', 'A whole city to drive through'), t('Corre em portáteis simples', 'Runs on basic laptops')], numero: ['0', t('instalações', 'installs')] }
];
module.exports = { t, SERVICOS, PAGINA, TEXTOS, URGENTE, EXTRAS, PLANOS, PROJETOS };
