/* PRONEX · gerar.js — escreve todas as páginas do site (português e inglês) em fonte/.
   Uso: node fonte/_nao-publicar/gerar.js   (depois: node fonte/_nao-publicar/construir.js fonte <saída>)
   O texto está em site/paginas.js; preços e prazos em site/dados.js; menu, rodapé e cabeça em site/base.js. */
'use strict';
const fs = require('fs'), path = require('path'), B = require('./site/base.js'), { P } = require('./site/paginas.js');
const SAI = path.join(__dirname, '..'); let n = 0; const mapa = [];
// 9.16: a data em que cada página mudou, para o mapa do site. Compara-se o texto da página com o da última vez (site/datas.json); mudar só a versão ou o menu não conta
const FD = path.join(__dirname, 'site/datas.json'), DATAS = fs.existsSync(FD) ? JSON.parse(fs.readFileSync(FD, 'utf8')) : {}, HOJE = new Date().toISOString().slice(0, 10);
const mudou = (k, o) => { const h = require('crypto').createHash('sha1').update([o.main, o.descricao].join('|').replace(/\?v=[\w.]+/g, '')).digest('hex').slice(0, 12); if (!DATAS[k] || DATAS[k][0] !== h) DATAS[k] = [h, HOJE]; return DATAS[k][1]; };
for (const [pt, en, f] of P) for (const l of ['pt', 'en']) {
  const ficheiro = l === 'en' ? en : pt, irma = l === 'en' ? pt : en, prova = f(B.contexto(l, l === 'en' ? '../' : ''));
  const C = B.contexto(l, prova.abs ? '/' : l === 'en' ? '../' : ''); C.abs = prova.abs; C.outra = (prova.abs ? '/' : l === 'en' ? '../' : '') + (l === 'en' ? '' : 'en/') + (irma === 'index.html' ? '' : irma); if (!C.outra) C.outra = './';
  const o = f(C), data = mudou(l + '/' + ficheiro, o); let h = B.pagina(C, Object.assign({}, o, { ficheiro, irma }));
  if (prova.abs) h = h.replace(/(href=")(?!https?:|\/|#|mailto:|tel:|\.\/)([a-z0-9-]+\.html)/g, (m, a, b) => a + '/' + (l === 'en' ? 'en/' : '') + b);
  fs.mkdirSync(path.join(SAI, l === 'en' ? 'en' : ''), { recursive: true }); fs.writeFileSync(path.join(SAI, l === 'en' ? 'en' : '', ficheiro), h); n++;
  if (!prova.fora) mapa.push([l, pt, en, data]);
}
fs.writeFileSync(FD, JSON.stringify(DATAS, null, 0).replace(/\],/g, '],\n') + '\n');
const u = (l, f) => B.SITE + (l === 'en' ? 'en/' : '') + (f === 'index.html' ? '' : f);
fs.writeFileSync(path.join(SAI, 'sitemap.xml'), '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n' + mapa.map(([l, pt, en, data]) => `<url><loc>${u(l, l === 'en' ? en : pt)}</loc><lastmod>${data}</lastmod><xhtml:link rel="alternate" hreflang="pt-PT" href="${u('pt', pt)}"/><xhtml:link rel="alternate" hreflang="en" href="${u('en', en)}"/></url>`).join('\n') + '\n</urlset>\n');
// a pesquisa da app também encontra as páginas do site
const NOMES = { 'index.html': ['Início', 'Home'], 'contacto.html': ['Contacto', 'Contact'], 'orcamento.html': ['Orçamento e preços', 'Prices and quote'], 'marcar.html': ['Marcar conversa', 'Book a call'], 'estado.html': ['Estado do projeto', 'Project status'], 'study.html': ['Estudar na PRONEX', 'Studying with PRONEX'], 'freelancer.html': ['Trabalhos na PRONEX', 'Jobs on PRONEX'] };
const paraProcurar = l => P.filter(([pt, , f]) => !f(B.contexto('pt', '')).fora).map(([pt, en, f]) => { const o = f(B.contexto(l, l === 'en' ? '../' : '')), h = (o.main.match(/<h1[^>]*>(.*?)<\/h1>/s) || [])[1] || 'PRONEX', x = l === 'en' ? en : pt; return [(NOMES[pt] || [])[l === 'en' ? 1 : 0] || h.replace(/<[^>]+>/g, ''), o.descricao, (l === 'en' ? 'en/' : '') + (pt === 'index.html' ? '' : x)]; });
fs.writeFileSync(path.join(SAI, '..', 'comum', 'procura-site.json'), JSON.stringify({ pt: paraProcurar('pt'), en: paraProcurar('en') }));
// o resumo do site para os assistentes de pesquisa: preços e endereços saem dos mesmos dados das páginas
const D = require('./site/dados.js'), sv = (l) => D.SERVICOS.map(x => '- [' + x.nome[l] + '](' + u(l, x.url[l]) + '): ' + (x.preco ? (l === 'en' ? '€' + x.preco : x.preco + ' €') : l === 'en' ? 'price by quote' : 'preço por orçamento') + '. ' + x.frase[l]).join('\n');
fs.writeFileSync(path.join(SAI, 'llms.txt'), `# PRONEX

> Marca de modelação 3D e criação de sites, criada por João Paiva (Kaizer). Preço combinado antes de começar. Isento de IVA (art. 53.º do CIVA).

## Serviços e preços

${sv('pt')}

## Páginas principais

- [Preços e orçamento](${u('pt', 'orcamento.html')}): escolhes o que precisas e vês o preço
- [Portfólio](${u('pt', 'portfolio.html')}): LifeCatch, Panificadora Lousanense e o jogo 3D Metro Drift
- [Sobre](${u('pt', 'sobre.html')})
- [Contacto](${u('pt', 'contacto.html')})
- [Guias](${u('pt', 'guias.html')})

## A app PRONEX (grátis, a partir dos 13 anos)

- [Estudar](${B.SITE}pronex/): aulas, exercícios com números sempre novos e um tutor que corre no aparelho
- [Trabalhos e Comunidade](${B.SITE}pronex_link/): pedidos, propostas, publicações e portefólio, sem pagamentos na app

## English

> 3D modelling and website creation, by João Paiva (Kaizer), in Portugal. Price agreed before we start. VAT exempt.

${sv('en')}

- [Prices and quote](${u('en', 'quote.html')})
- [Portfolio](${u('en', 'portfolio.html')})
- [Contact](${u('en', 'contact.html')})
`);
console.log(n + ' páginas escritas');
