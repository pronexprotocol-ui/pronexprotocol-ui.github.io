/* ==========================================================================
   PRONEX · menu.js
   Escreve o MENU em todas as páginas do site, a partir de um só sítio (este ficheiro).

   O menu é o mesmo em toda a app PRONEX: Início, Estudar, Trabalhos, Comunidade e Perfil.
   O site é o «Início»; os outros quatro separadores são ecrãs do Study (pronex_study/) e do
   Freelancer (pronex_link/), onde o mesmo menu é desenhado por js/marca.js. Se mudares um nome
   ou um ícone aqui, muda também em js/marca.js (e ao contrário).

   Em cada página ficam três peças, entre os comentários «menu:» e «/menu:» (não editar à mão):
     · nav.nav-menu  → barra lateral do computador (dentro do cabeçalho), com as páginas do site por baixo do Início;
     · nav.pxn       → no telemóvel, a linha com as páginas do site, por baixo do cabeçalho;
     · nav.tabbar    → no telemóvel, a barra de baixo com os cinco separadores.

   Como usar (na pasta site-pronex):   node _nao-publicar/menu.js
   ========================================================================== */
'use strict';
const fs = require('fs');
const path = require('path');
const SRC = path.resolve(process.argv[2] || path.join(__dirname, '..'));

const ICO = {
  inicio: '<path d="M4 11l8-7 8 7v9h-5v-6H9v6H4z"/>',
  estudar: '<path d="M12 3l9 4-9 4-9-4zM7 9v5c0 2 2.5 3 5 3s5-1 5-3V9"/>',
  trabalhos: '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M9 7V5a2 2 0 012-2h2a2 2 0 012 2v2M3 13h18"/>',
  comunidade: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.6-3.600 3.200-5.500 6.500-5.500s5.900 1.900 6.500 5.500M16 5a3.500 3.500 0 010 7M18 14.800c1.900.700 3.200 2.400 3.600 5.200"/>',
  perfil: '<circle cx="12" cy="8" r="4"/><path d="M4 21c.8-4.200 4-6.500 8-6.500s7.200 2.300 8 6.500"/>'
};
// separadores que levam às outras partes da app (o endereço é sempre a partir da raiz do site)
const APP = [['estudar', 'pronex_study/'], ['trabalhos', 'pronex_link/#trabalhos'], ['comunidade', 'pronex_link/#inicio'], ['perfil', 'pronex_study/#perfil']];
const LINGUAS = {
  pt: { menu: 'Menu da PRONEX', paginas: 'Páginas do site', nomes: { inicio: 'Início', estudar: 'Estudar', trabalhos: 'Trabalhos', comunidade: 'Comunidade', perfil: 'Perfil' },
    site: [['servicos.html', 'Serviços'], ['portfolio.html', 'Portfólio'], ['orcamento.html', 'Orçamento'], ['guias.html', 'Guias'], ['sobre.html', 'Sobre'], ['contacto.html', 'Contacto']] },
  en: { menu: 'PRONEX menu', paginas: 'Site pages', nomes: { inicio: 'Home', estudar: 'Study', trabalhos: 'Jobs', comunidade: 'Community', perfil: 'Profile' },
    site: [['services.html', 'Services'], ['portfolio.html', 'Portfolio'], ['quote.html', 'Get a price'], ['about.html', 'About'], ['contact.html', 'Contact']] }
};
const svg = (id) => `<svg class="ni" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICO[id]}</svg>`;
const aqui = (v) => (v ? ` aria-current="${v}"` : '');

function pecas(rel, absoluto) {
  const en = rel.startsWith('en/'), L = LINGUAS[en ? 'en' : 'pt'], nome = path.basename(rel);
  // a página 404 pode abrir em qualquer endereço: aí (e na de «obrigado») os endereços começam na raiz
  const raiz = absoluto ? '/' : en ? '../' : '', site = absoluto ? (en ? '/en/' : '/') : '';
  const eInicio = nome === 'index.html', dela = L.site.find(([h]) => h === nome);
  const app = APP.map(([id, h]) => [id, raiz + h, L.nomes[id]]);
  const lateral = `<nav class="nav-menu" aria-label="${L.menu}">
        <ul class="nav-links">
          <li><a href="${site}index.html"${aqui(eInicio ? 'page' : 'true')}>${svg('inicio')}<span>${L.nomes.inicio}</span></a>
            <ul class="nav-sub">
${L.site.map(([h, t]) => `              <li><a href="${site}${h}"${aqui(h === nome && 'page')}>${t}</a></li>`).join('\n')}
            </ul></li>
${app.map(([id, h, t]) => `          <li><a href="${h}" data-pxt="${id}">${svg(id)}<span>${t}</span></a></li>`).join('\n')}
        </ul>
      </nav>`;
  const linha = `<nav class="pxn" aria-label="${L.paginas}"><a href="${site}index.html"${aqui(eInicio && 'page')}>${L.nomes.inicio}</a>${L.site.map(([h, t]) => `<a href="${site}${h}"${aqui(dela && h === nome && 'page')}>${t}</a>`).join('')}</nav>`;
  const barra = `<nav class="tabbar" aria-label="${L.menu}"><a href="${site}index.html"${aqui(eInicio ? 'page' : 'true')}>${svg('inicio')}<span>${L.nomes.inicio}</span></a>${app.map(([id, h, t]) => `<a href="${h}" data-pxt="${id}">${svg(id)}<span>${t}</span></a>`).join('')}</nav>`;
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
