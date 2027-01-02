/* PRONEX · a moldura das páginas do site: cabeça, menu, rodapé e as peças que se repetem. */
'use strict';
const fs = require('fs'), path = require('path');
const RAIZ = path.join(__dirname, '..', '..', '..');
const { pxIco, pxNome, pxNomeLetras } = require(path.join(RAIZ, 'comum', 'icones.js')), barra = require(path.join(RAIZ, 'comum', 'menu.js'));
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
const NOME = pxNome('rod-w');   // a letra do logótipo

function rodape(C) {
  const L = (h, n) => `<li><a href="${h}">${n}</a></li>`, e = C.l === 'en';
  const col = (nome, l) => `<div><h2>${nome}</h2><ul>${l.join('')}</ul></div>`, m = barra.MENU, ir = (s) => C.r + barra.PASTA[s[2]] + s[4];
  return `<footer class="rod" data-cor="azul">
  <div class="lin rod-t">
    <nav class="rod-c" aria-label="${e ? 'Site map' : 'Mapa do site'}">
      ${col('PRONEX', m[0].subs.map(s => L(e ? s[5] : s[4], e ? s[1] : s[0])))}
      ${col(e ? 'The app' : 'A app', [m[1], m[2], m[3], m[4]].map(t => L(ir(t.subs[0]), (e ? 'Open ' : 'Abrir ') + (e ? t.en : t.id === 'comunidade' ? 'a Comunidade' : t.id === 'perfil' ? 'o Perfil' : t.nome))).concat(L('study.html', e ? 'About Study' : 'Conhecer Estudar'), L('freelancer.html', e ? 'About Jobs' : 'Conhecer Trabalhos'), L(e ? 'parents.html' : 'pais.html', e ? 'For parents and teachers' : 'Para pais e professores'), L(e ? 'whats-new.html' : 'novidades.html', e ? 'What’s new' : 'O que há de novo')))}
      ${col(e ? 'Before you hire' : 'Antes de contratar', e ? [L('guides.html', 'Guides'), L('care.html', 'Care plans'), L('terms.html', 'Terms'), L('book.html', 'Book a call')] : [L('guias.html', 'Guias'), L('manutencao.html', 'Manutenção'), L('condicoes.html', 'Condições'), L('marcar.html', 'Marcar conversa')])}
      ${col(e ? 'Your data' : 'Os teus dados', e ? [L('privacy.html', 'Privacy'), L('security.html', 'Security'), L('status.html', 'Project status')] : [L('privacidade.html', 'Privacidade'), L('seguranca.html', 'Segurança'), L('estado.html', 'Estado do projeto')])}
    </nav>
  </div>
  <div class="rod-m">${figura(C, 'sentar', 'rod-n', { quadro: 'sentado' })}<div class="rod-b">${NOME}</div></div>
  <div class="rod-f"><p>© 2026–2027 PRONEX, João Paiva</p><a href="${C.outra}" hreflang="${e ? 'pt' : 'en'}" lang="${e ? 'pt' : 'en'}">${barra.FLAG[e ? 'pt' : 'en']}${e ? 'Português' : 'English'}</a></div>
</footer>`;
}

// a abertura é a mesma das apps (comum/abertura.js) e aparece uma vez por visita; sem JavaScript nunca se mostra (classe «abre»)
const ABERTURA = r => `<div class="pxs" id="pxs" aria-hidden="true"><img class="pxs-f" src="${r}comum/logo-p.webp" width="87" height="128" alt=""><b class="pxs-n">${pxNomeLetras()}</b><span class="pxs-b"><i></i></span></div>`;
const TEMA = "(function(){var d=document.documentElement,t;try{if(!localStorage.length)localStorage.setItem('pronex-tema-comum','auto');t=localStorage.getItem('pronex-tema-comum')||localStorage.getItem('pronex-tema')}catch(e){}if(t==='claro'||t==='light'||(t==='auto'&&matchMedia('(prefers-color-scheme: light)').matches))d.setAttribute('data-theme','light');try{d.classList.add('js');if(matchMedia('(display-mode: standalone)').matches||navigator.standalone||['pronex-resumo','x30-foco','pronex-link-v1','pronex-study-perfil-v1'].some(function(k){return localStorage.getItem(k)}))d.classList.add('usa');if(sessionStorage.getItem('pronex-splash')!=='1')d.classList.add('abre')}catch(e){}})()";
// 9.16: o nome com que cada página aparece quando se partilha, e o caminho até ela para os motores de pesquisa (o separador do navegador continua a dizer só PRONEX)
const NOME_PAG = { 'condicoes.html': ['Condições dos serviços', 'Terms of service'], 'contacto.html': ['Contacto', 'Contact'], 'estado.html': ['Estado do projeto', 'Project status'], 'guias.html': ['Guias para quem vai ter um site', 'Guides for people getting a website'], 'manutencao.html': ['Manutenção do site', 'Website care plans'], 'marcar.html': ['Marcar conversa', 'Book a call'], 'orcamento.html': ['Preços e orçamento', 'Prices and quote'], 'portfolio.html': ['Projetos entregues', 'Finished projects'], 'privacidade.html': ['Privacidade', 'Privacy'], 'seguranca.html': ['Segurança', 'Security'], 'servicos.html': ['Serviços e preços', 'Services and prices'], 'sobre.html': ['Quem faz os teus sites', 'Who makes your website'] };
const PAI = { servicos: [['Serviços', 'servicos.html'], ['Services', 'services.html']], portfolio: [['Portfólio', 'portfolio.html'], ['Portfolio', 'portfolio.html']], guias: [['Guias', 'guias.html'], ['Guides', 'guides.html']] };
function pagina(C, o) {
  const e = C.l === 'en', _ = C._, M = { raiz: C.r, lingua: C.l, tab: 'inicio', sub: o.sub || '', aqui: 'site', avisos: null, outra: C.outra }, url = SITE + (e ? 'en/' : '') + (o.ficheiro === 'index.html' ? '' : o.ficheiro), irma = SITE + (e ? '' : 'en/') + (o.irma === 'index.html' ? '' : o.irma);
  const v = '?v=0', ptf = e ? o.irma : o.ficheiro, og = o.og || (NOME_PAG[ptf] ? 'PRONEX · ' + NOME_PAG[ptf][e ? 1 : 0] : 'PRONEX'), casa = SITE + (e ? 'en/' : ''), nomeP = og.replace('PRONEX · ', '');
  const pai = PAI[/^guia-/.test(ptf) ? 'guias' : o.sub], paiP = pai && pai[e ? 1 : 0], L = [['PRONEX', casa]].concat(paiP && paiP[1] !== o.ficheiro ? [[paiP[0], casa + paiP[1]]] : [], [[nomeP, url]]);
  const dados = [].concat(o.dados || [], o.fora || ptf === 'index.html' ? [] : { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: L.map((x, i) => ({ '@type': 'ListItem', position: i + 1, name: x[0], item: x[1] })) });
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
<meta property="og:type" content="website"><meta property="og:site_name" content="PRONEX"><meta property="og:title" content="${esc(og)}"><meta property="og:description" content="${esc(o.descricao)}"><meta property="og:url" content="${url}"><meta property="og:image" content="${SITE}imagens/og-9${e ? '-en' : ''}.jpg"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:locale" content="${e ? 'en_GB' : 'pt_PT'}"><meta name="twitter:card" content="summary_large_image">`}
<meta name="theme-color" content="#0A0F2C">
<link rel="icon" href="${C.abs ? '/' : C.r}favicon.ico?v=2" sizes="48x48"><link rel="icon" type="image/png" sizes="96x96" href="${C.r}comum/marca/favicon-96.png"><link rel="apple-touch-icon" href="${C.r}comum/marca/icone-180.png"><link rel="manifest" href="${C.r}site.webmanifest">
<link rel="preload" as="font" type="font/woff2" href="${C.r}fontes/bricolage-latin-800.woff2" crossorigin>
<script>${TEMA}</script>
<link rel="stylesheet" href="${C.r}style.css${v}">
<script defer src="${C.r}comum/movimento.js${v}"></script>
<script defer src="${C.r}script.js${v}"></script>${(o.scripts || []).map(s => `\n<script defer src="${C.r}${s}"></script>`).join('')}
${dados.map(x => `<script type="application/ld+json">${JSON.stringify(x)}</script>`).join('')}</head>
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
`.replace(/(<h[123]\b[^>]*>)([^<]*)PRONEX([^<]*)(<\/h[123]>)/g, (m, a, b, c, d) => a + b + pxNome('pxnt') + '<span class="pxsr">PRONEX</span>' + c + d);   // nos títulos, o nome vai sempre com a letra do logótipo
}
module.exports = { RAIZ, SITE, esc, contexto, peca, euros, dias, painel, convite, cabeca, pagina, figura, separadores, pxIco, barra };
