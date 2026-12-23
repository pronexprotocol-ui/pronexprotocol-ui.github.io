/* ==========================================================================
   PRONEX · menu.js
   Escreve o MENU em todas as páginas do site, a partir de um só sítio (este ficheiro).

   O menu é o mesmo em toda a app PRONEX: Início, Estudar, Trabalhos, Comunidade e Perfil.
   Os cinco separadores são ecrãs do Study (pronex_study/) e do Freelancer (pronex_link/), onde o mesmo menu é
   desenhado por js/marca.js. As páginas do site (o estúdio: serviços, portefólio…) têm a sua própria lista. Se mudares um nome
   aqui, muda também em js/marca.js (e ao contrário). Os ícones são de comum/icones.js.

   Em cada página ficam três peças, entre os comentários «menu:» e «/menu:» (não editar à mão):
     · nav.nav-menu  → barra lateral do computador (dentro do cabeçalho), com as páginas do site numa lista à parte;
     · nav.pxn       → no telemóvel, a linha com as páginas do site, por baixo do cabeçalho;
     · nav.tabbar    → no telemóvel, a barra de baixo com os cinco separadores.

   Como usar (na pasta site-pronex):   node _nao-publicar/menu.js
   ========================================================================== */
'use strict';
const fs = require('fs');
const path = require('path');
const SRC = path.resolve(process.argv[2] || path.join(__dirname, '..'));

// Os ícones vêm de comum/icones.js, o mesmo ficheiro que o Study e o Freelancer usam: mudar lá muda em toda a app.
const { pxIco } = require(path.join(__dirname, '..', '..', 'comum', 'icones.js'));
// separadores que levam às outras partes da app (o endereço é sempre a partir da raiz do site)
const APP = [['inicio', 'pronex_study/'], ['estudar', 'pronex_study/#aprender'], ['trabalhos', 'pronex_link/#trabalhos'], ['comunidade', 'pronex_link/#inicio'], ['perfil', 'pronex_study/#perfil']];
const LINGUAS = {
  pt: { menu: 'Menu da PRONEX', paginas: 'O estúdio', nomes: { inicio: 'Início', estudar: 'Estudar', trabalhos: 'Trabalhos', comunidade: 'Comunidade', perfil: 'Perfil' },
    site: [['servicos.html', 'Serviços'], ['portfolio.html', 'Portfólio'], ['orcamento.html', 'Orçamento'], ['guias.html', 'Guias'], ['sobre.html', 'Sobre'], ['contacto.html', 'Contacto']] },
  en: { menu: 'PRONEX menu', paginas: 'The studio', nomes: { inicio: 'Home', estudar: 'Study', trabalhos: 'Jobs', comunidade: 'Community', perfil: 'Profile' },
    site: [['services.html', 'Services'], ['portfolio.html', 'Portfolio'], ['quote.html', 'Get a price'], ['about.html', 'About'], ['contact.html', 'Contact']] }
};
const svg = (id) => pxIco(id, 0).replace('<svg ', '<svg class="ni" ');
const aqui = (v) => (v ? ` aria-current="${v}"` : '');

function pecas(rel, absoluto) {
  const en = rel.startsWith('en/'), L = LINGUAS[en ? 'en' : 'pt'], nome = path.basename(rel);
  // a página 404 pode abrir em qualquer endereço: aí (e na de «obrigado») os endereços começam na raiz
  const raiz = absoluto ? '/' : en ? '../' : '', site = absoluto ? (en ? '/en/' : '/') : '';
  const app = APP.map(([id, h]) => [id, raiz + h, L.nomes[id]]), paginas = [['index.html', 'PRONEX'], ...L.site];
  const lateral = `<nav class="nav-menu" aria-label="${L.menu}">
        <ul class="nav-links">
${app.map(([id, h, t]) => `          <li><a href="${h}" data-pxt="${id}">${svg(id)}<span>${t}</span></a></li>`).join('\n')}
        </ul>
        <div class="nav-site"><span id="nav-site">${L.paginas}</span>
        <ul class="nav-links" aria-labelledby="nav-site">
${paginas.map(([h, t]) => `          <li><a href="${site}${h}"${aqui(h === nome && 'page')}>${t}</a></li>`).join('\n')}
        </ul></div>
      </nav>`;
  const linha = `<nav class="pxn" aria-label="${L.paginas}">${paginas.map(([h, t]) => `<a href="${site}${h}"${aqui(h === nome && 'page')}>${t}</a>`).join('')}</nav>`;
  const barra = `<nav class="tabbar" aria-label="${L.menu}">${app.map(([id, h, t]) => `<a href="${h}" data-pxt="${id}">${svg(id)}<span>${t}</span></a>`).join('')}</nav>`;
  return { lateral: `<!-- menu: (escrito por _nao-publicar/menu.js) -->\n      ${lateral}\n      <!-- /menu: -->`, fundo: `<!-- menu: (escrito por _nao-publicar/menu.js) -->\n  ${linha}\n  ${barra}\n  <!-- /menu: -->` };
}

let n = 0;
for (const dir of ['', 'en']) for (const f of fs.readdirSync(path.join(SRC, dir)).filter((x) => x.endsWith('.html')).sort()) {
  const rel = (dir ? dir + '/' : '') + f, file = path.join(SRC, rel); let h = fs.readFileSync(file, 'utf8');
  if (!/<nav class="nav-menu"/.test(h)) continue;             // apps.html e outras páginas que só reencaminham
  const p = pecas(rel, /href="\/(?:en\/)?index\.html"/.test(h)), blocos = /<!-- menu: \(escrito por _nao-publicar\/menu\.js\) -->[\s\S]*?<!-- \/menu: -->/g;
  if ((h.match(blocos) || []).length === 2) { let i = 0; h = h.replace(blocos, () => (i++ ? p.fundo : p.lateral)); }
  else {                                                       // primeira vez: troca o menu antigo da página
    h = h.replace(/<nav class="nav-menu"[\s\S]*?<\/nav>/, () => p.lateral).replace(/<nav class="tabbar"[\s\S]*?<\/nav>/, () => p.fundo);
  }
  fs.writeFileSync(file, h); n++;
}
console.log(n + ' páginas com o menu da PRONEX');
