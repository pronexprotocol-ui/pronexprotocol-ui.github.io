/* PRONEX · a moldura das páginas do site: cabeça, menu, rodapé e as peças que se repetem. */
'use strict';
const fs = require('fs'), path = require('path');
const RAIZ = path.join(__dirname, '..', '..', '..');
const { pxIco } = require(path.join(RAIZ, 'comum', 'icones.js')), barra = require(path.join(RAIZ, 'comum', 'menu.js'));
const SITE = 'https://pronexprotocol-ui.github.io/';
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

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

// o Kaizer em 2D: a imagem parada está na página e comum/kz.js dá-lhe movimento. gesto: um dos de comum/kz.js. o.quadro: «corpo» (inteiro) ou «sentado»; sem quadro, da cintura para cima. o.entrada: o que faz ao chegar
const figura = (C, gesto, classe, o) => { o = o || {}; const q = o.quadro, c = q === 'corpo', n = C.r + 'comum/kz/' + gesto + (c ? '-c' : '') + (o.foto || ''), m = c ? [820, 1312] : q === 'sentado' ? [600, 890] : [1200, 920];
  return `<span class="kz${q ? ' q-' + q : ''}${classe ? ' ' + classe : ''}" data-kz="${gesto}"${q ? ` data-quadro="${q}"` : ''}${o.entrada ? ` data-entrada="${o.entrada}"` : ''} data-vivo aria-hidden="true"><img src="${n}.webp"${c ? ` srcset="${n}.webp 360w, ${n}-g.webp 820w" sizes="(max-width:899px) 56vw, 520px"` : ''} width="${m[0]}" height="${m[1]}" alt=""${o.ja ? ' fetchpriority="high"' : ' loading="lazy" decoding="async"'}></span>`; };
// separadores: tudo o que há está na página, mas à vista fica um assunto de cada vez. Sem JavaScript aparecem todos seguidos.
const separadores = (id, L, classe) => `<div class="sepx${classe ? ' ' + classe : ''}" data-sepx="${id}"><div class="sepx-b" role="tablist">${L.map((x, i) => `<button type="button" role="tab" id="t-${id}-${x[0]}" aria-controls="${id}-${x[0]}" aria-selected="${!i}"${i ? ' tabindex="-1"' : ''}>${x[1]}</button>`).join('')}</div>${L.map((x, i) => `<div role="tabpanel" id="${id}-${x[0]}" aria-labelledby="t-${id}-${x[0]}"${i ? '' : ' class="on"'}>${x[2]}</div>`).join('')}</div>`;
const NOME = '<svg class="rod-w" viewBox="69 -674 3975 688" aria-hidden="true"><path d="M187 -181V-305H334Q399 -305 431 -332Q463 -359 463 -423Q463 -479 434 -508Q404 -537 340 -537H187V-660H345Q409 -660 460 -645Q512 -630 549 -600Q586 -571 606 -526Q625 -480 625 -419Q625 -341 590 -288Q554 -235 484 -208Q415 -181 311 -181ZM69 0V-660H230V0ZM693 0V-660H974Q1029 -660 1074 -652Q1119 -643 1154 -626Q1188 -610 1212 -586Q1236 -563 1248 -532Q1260 -502 1260 -465Q1260 -430 1249 -402Q1238 -374 1216 -353Q1193 -332 1159 -319Q1125 -306 1080 -300V-285Q1137 -279 1168 -260Q1200 -240 1217 -208Q1234 -176 1247 -131L1285 0H1106L1077 -121Q1068 -161 1052 -183Q1037 -205 1013 -214Q989 -222 953 -222H854V0ZM854 -341H963Q1024 -341 1058 -365Q1092 -389 1092 -440Q1092 -490 1061 -514Q1030 -538 967 -538H854ZM1642 14Q1570 14 1512 -8Q1454 -30 1412 -73Q1371 -116 1349 -180Q1327 -243 1327 -327Q1327 -445 1368 -522Q1410 -598 1483 -636Q1556 -674 1648 -674Q1719 -674 1777 -652Q1835 -630 1876 -587Q1918 -544 1940 -480Q1963 -415 1963 -331Q1963 -244 1940 -180Q1916 -115 1874 -72Q1831 -29 1772 -8Q1713 14 1642 14ZM1647 -112Q1696 -112 1730 -136Q1763 -161 1780 -208Q1798 -254 1798 -321Q1798 -392 1780 -442Q1762 -491 1728 -516Q1693 -542 1643 -542Q1595 -542 1562 -518Q1528 -493 1510 -446Q1492 -398 1492 -329Q1492 -277 1502 -236Q1513 -196 1532 -168Q1551 -141 1580 -126Q1610 -112 1647 -112ZM2046 0V-660H2255L2538 -217H2550L2540 -660H2697V0H2508L2205 -468H2194L2203 0ZM2806 0V-660H2968V0ZM2923 0V-130H3330V0ZM2923 -274V-391H3279V-274ZM2923 -531V-660H3327V-531ZM3353 0 3583 -331 3360 -660H3548L3694 -416H3700L3848 -660H4037L3811 -335L4044 0H3856L3700 -252H3694L3541 0Z"/></svg>';

function rodape(C) {
  const L = (h, n) => `<li><a href="${h}">${n}</a></li>`, e = C.l === 'en';
  const col = (nome, l) => `<div><h2>${nome}</h2><ul>${l.join('')}</ul></div>`, m = barra.MENU, ir = (s) => C.r + barra.PASTA[s[2]] + s[4];
  return `<footer class="rod" data-cor="azul">
  <div class="lin rod-t">
    <nav class="rod-c" aria-label="${e ? 'Site map' : 'Mapa do site'}">
      ${col('PRONEX', m[0].subs.map(s => L(e ? s[5] : s[4], e ? s[1] : s[0])))}
      ${col(e ? 'The app' : 'A app', [m[1], m[2], m[3], m[4]].map(t => L(ir(t.subs[0]), e ? t.en : t.nome)).concat(L('study.html', e ? 'What’s in Study' : 'O que há em Estudar'), L('freelancer.html', e ? 'What’s in Jobs' : 'O que há em Trabalhos')))}
      ${col(e ? 'Before you hire' : 'Antes de contratar', e ? [L('guides.html', 'Guides'), L('care.html', 'Care plans'), L('terms.html', 'Terms'), L('book.html', 'Book a call')] : [L('guias.html', 'Guias'), L('manutencao.html', 'Manutenção'), L('condicoes.html', 'Condições'), L('marcar.html', 'Marcar conversa')])}
      ${col(e ? 'Your data' : 'Os teus dados', e ? [L('privacy.html', 'Privacy'), L('security.html', 'Security'), L('status.html', 'Project status')] : [L('privacidade.html', 'Privacidade'), L('seguranca.html', 'Segurança'), L('estado.html', 'Estado do projeto')])}
    </nav>
  </div>
  <div class="rod-m">${figura(C, 'sentar', 'rod-n', { quadro: 'sentado' })}<div class="rod-b">${NOME}</div></div>
  <div class="rod-f"><p>© 2026 PRONEX, João Paiva</p><a href="${C.outra}" hreflang="${e ? 'pt' : 'en'}" lang="${e ? 'pt' : 'en'}">${barra.FLAG[e ? 'pt' : 'en']}${e ? 'Português' : 'English'}</a></div>
</footer>`;
}

// a abertura é a mesma das apps (comum/abertura.js) e aparece uma vez por visita; sem JavaScript nunca se mostra (classe «abre»)
const ABERTURA = r => `<div class="pxs" id="pxs" aria-hidden="true"><img class="pxs-f" src="${r}comum/logo-p.webp" width="87" height="128" alt=""><b class="pxs-n">${'PRONEX'.split('').map((l, i) => `<i style="--i:${i}">${l}</i>`).join('')}</b><span class="pxs-b"><i></i></span></div>`;
const TEMA = "(function(){var d=document.documentElement,t;try{t=localStorage.getItem('pronex-tema-comum')||localStorage.getItem('pronex-tema')}catch(e){}if(t==='claro'||t==='light'||(t==='auto'&&matchMedia('(prefers-color-scheme: light)').matches))d.setAttribute('data-theme','light');try{d.classList.add('js');if(sessionStorage.getItem('pronex-splash')!=='1')d.classList.add('abre')}catch(e){}})()";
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
module.exports = { RAIZ, SITE, esc, contexto, peca, euros, dias, painel, convite, cabeca, pagina, figura, separadores, pxIco, barra };
