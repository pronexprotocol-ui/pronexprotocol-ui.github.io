/* PRONEX · a moldura das páginas do site: cabeça, menu, rodapé e as peças que se repetem. */
'use strict';
const fs = require('fs'), path = require('path');
const RAIZ = path.join(__dirname, '..', '..', '..');
const { pxIco } = require(path.join(RAIZ, 'comum', 'icones.js')), barra = require(path.join(RAIZ, 'comum', 'menu.js'));
const SITE = 'https://pronexprotocol-ui.github.io/';
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const nex = fs.readFileSync(path.join(RAIZ, 'comum', 'nex2d', 'nex.svg'), 'utf8');

/* C = { l: 'pt'|'en', r: caminho até à raiz, _(par) } */
const contexto = (l, r) => ({ l, r, _: x => (x && typeof x === 'object' && 'pt' in x ? x[l] : x) });
const peca = (C, nome, px, extra) => `<img class="px3d" src="${C.r}comum/objetos/${nome}.webp" width="${px || 320}" height="${px || 320}" alt=""${extra || ' loading="lazy" decoding="async"'}>`;
const euros = (C, n) => (C.l === 'en' ? '€' + n : n + ' €');
const dias = (C, [a, b]) => { const s = b > 14, x = s ? Math.max(1, Math.floor(a / 7)) : a, y = s ? Math.ceil(b / 7) : b; return C.l === 'en' ? `${x} to ${y} ${s ? 'weeks' : 'days'}` : `${x} a ${y} ${s ? 'semanas' : 'dias'}`; };

// a primeira vista de cada página: cor sólida, um título, uma frase, um botão e uma só peça
function painel(C, o) {
  return `<section class="pxpn topo${o.classe ? ' ' + o.classe : ''}" data-cor="${o.cor}"><div class="lin"><div class="pxpn-t">${o.antes || ''}<h1${o.tam ? ` class="${o.tam}"` : ''}>${o.titulo}</h1>${o.frase ? `<p>${o.frase}</p>` : ''}${o.botao ? `<a class="pxb1 g" href="${o.botao[1]}">${o.botao[0]}</a>` : ''}</div>${o.figura || (o.peca ? `<div class="pxpn-f">${peca(C, o.peca + '-g', 640, ' fetchpriority="high"')}</div>` : '')}</div></section>`;
}
const convite = (C, o) => `<section class="convite" data-cor="${o.cor || 'sol'}"><div class="lin"><h2 class="pxgr">${o.titulo}</h2>${o.frase ? `<p>${o.frase}</p>` : ''}<a class="pxb1 g${o.escuro ? ' t' : ''}" href="${o.href}">${o.botao}</a></div></section>`;
const cabeca = (o) => `<header class="sec-c">${o.icone ? `<span class="sec-i">${o.icone}</span>` : ''}<h2>${o.titulo}</h2>${o.frase ? `<p>${o.frase}</p>` : ''}</header>`;

function rodape(C) {
  const L = (h, n) => `<li><a href="${h}">${n}</a></li>`, _ = C._, e = C.l === 'en', p = e ? '' : '';
  const col = (nome, l) => `<div><h2>${nome}</h2><ul>${l.join('')}</ul></div>`, m = barra.MENU, ir = (s) => C.r + barra.PASTA[s[2]] + s[4];
  return `<footer class="rod" data-cor="azul">
  <div class="lin rod-t">
    <details class="rod-l"><summary>${barra.FLAG[C.l]}<span>${e ? 'English' : 'Português'}</span>${pxIco('baixo', 18)}</summary><a href="${C.outra}" hreflang="${e ? 'pt' : 'en'}" lang="${e ? 'pt' : 'en'}">${barra.FLAG[e ? 'pt' : 'en']}<span>${e ? 'Português' : 'English'}</span></a></details>
    <nav class="rod-c" aria-label="${e ? 'Site map' : 'Mapa do site'}">
      ${col('PRONEX', m[0].subs.map(s => L(p + (e ? s[5] : s[4]), e ? s[1] : s[0])))}
      ${col(e ? 'App' : 'App', [m[1], m[2], m[3], m[4]].map(t => L(ir(t.subs[0]), e ? t.en : t.nome)))}
      ${col(e ? 'Help' : 'Ajuda', e ? [L('terms.html', 'Terms'), L('privacy.html', 'Privacy'), L('security.html', 'Security'), L('guides.html', 'Guides'), L('status.html', 'Project status')] : [L('condicoes.html', 'Condições'), L('privacidade.html', 'Privacidade'), L('seguranca.html', 'Segurança'), L('guias.html', 'Guias'), L('estado.html', 'Estado do projeto')])}
    </nav>
  </div>
  <div class="rod-m" aria-hidden="true"><b>PRONEX</b><div class="rod-n">${nexUso('espreita')}</div></div>
  <p class="rod-f">© 2026 PRONEX, João Paiva. ${e ? 'Lousã, Portugal' : 'Lousã, Portugal'}</p>
</footer>`;
}
// o Nex em 2D está uma vez na página (dentro de um <svg> escondido) e usa-se em qualquer sítio
const nexUso = (classe) => `<svg class="px2d nx ${classe}" viewBox="0 -60 900 820" aria-hidden="true"><use href="#nex2d"/></svg>`;
const nexDef = () => nex.replace(/^<svg[^>]*>/, '<svg width="0" height="0" class="nx-def" aria-hidden="true"><symbol id="nex2d" viewBox="0 -60 900 820">').replace(/<\/svg>\s*$/, '</symbol></svg>');

// a abertura é a mesma das apps (comum/abertura.js) e aparece uma vez por visita; sem JavaScript nunca se mostra (classe «abre»)
const ABERTURA = r => `<div class="pxs" id="pxs" aria-hidden="true"><img class="pxs-f" src="${r}comum/logo-p.webp" width="87" height="128" alt=""><b class="pxs-n">${'PRONEX'.split('').map((l, i) => `<i style="--i:${i}">${l}</i>`).join('')}</b><span class="pxs-b"><i></i></span></div>`;
const TEMA = "(function(){var d=document.documentElement,t;try{t=localStorage.getItem('pronex-tema-comum')||localStorage.getItem('pronex-tema')}catch(e){}if(t==='claro'||t==='light'||(t==='auto'&&matchMedia('(prefers-color-scheme: light)').matches))d.setAttribute('data-theme','light');try{if(sessionStorage.getItem('pronex-splash')!=='1')d.classList.add('abre')}catch(e){}})()";
function pagina(C, o) {
  const e = C.l === 'en', _ = C._, M = { raiz: C.r, lingua: C.l, tab: 'inicio', sub: o.sub || '', aqui: 'site', avisos: null, outra: C.outra }, url = SITE + (e ? 'en/' : '') + (o.ficheiro === 'index.html' ? '' : o.ficheiro), irma = SITE + (e ? '' : 'en/') + (o.irma === 'index.html' ? '' : o.irma);
  const v = '?v=0';
  return `<!doctype html>
<html lang="${e ? 'en' : 'pt-PT'}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="referrer" content="strict-origin-when-cross-origin">
<title>PRONEX</title>
<meta name="description" content="${esc(o.descricao)}">
${o.fora ? '<meta name="robots" content="noindex">' : `<link rel="canonical" href="${url}">
<link rel="alternate" hreflang="${e ? 'en' : 'pt-PT'}" href="${url}"><link rel="alternate" hreflang="${e ? 'pt-PT' : 'en'}" href="${irma}"><link rel="alternate" hreflang="x-default" href="${e ? irma : url}">
<meta property="og:type" content="website"><meta property="og:site_name" content="PRONEX"><meta property="og:title" content="${esc(o.og || 'PRONEX')}"><meta property="og:description" content="${esc(o.descricao)}"><meta property="og:url" content="${url}"><meta property="og:image" content="${SITE}imagens/og-9${e ? '-en' : ''}.jpg"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:locale" content="${e ? 'en_GB' : 'pt_PT'}"><meta name="twitter:card" content="summary_large_image">`}
<meta name="theme-color" content="#0A0F2C">
<link rel="icon" href="${C.abs ? '/' : C.r}favicon.ico" sizes="48x48"><link rel="icon" type="image/png" sizes="192x192" href="${C.r}comum/marca/icone-192.png"><link rel="apple-touch-icon" href="${C.r}comum/marca/icone-180.png"><link rel="manifest" href="${C.r}site.webmanifest">
<link rel="preload" as="font" type="font/woff2" href="${C.r}fontes/bricolage-latin-800.woff2" crossorigin>
<script>${TEMA}</script>
<link rel="stylesheet" href="${C.r}style.css${v}">
<script defer src="${C.r}script.js${v}"></script>${(o.scripts || []).map(s => `\n<script defer src="${C.r}${s}"></script>`).join('')}
${o.dados ? `<script type="application/ld+json">${JSON.stringify(o.dados)}</script>` : ''}</head>
<body${o.corpo ? ` class="${o.corpo}"` : ''}>
${ABERTURA(C.r)}
<a class="salta" href="#conteudo">${e ? 'Skip to content' : 'Saltar para o conteúdo'}</a>
${nexDef()}
<header class="pxh">${barra.topo(M)}</header>
<main id="conteudo">
${o.main}
</main>
${rodape(C)}
<nav class="tabbar" id="tabbar" aria-label="${e ? 'PRONEX menu' : 'Menu da PRONEX'}">${barra.baixo(M)}</nav>
<dialog class="pxgav" id="pxgav" aria-label="${e ? 'PRONEX menu' : 'Menu da PRONEX'}">${barra.gaveta(M)}</dialog>
</body>
</html>
`;
}
module.exports = { RAIZ, SITE, esc, contexto, peca, euros, dias, painel, convite, cabeca, pagina, nexUso, pxIco, barra };
