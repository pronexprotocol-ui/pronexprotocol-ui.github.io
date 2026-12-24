/* PRONEX · comum/abertura.js (9.0) — o que se vê ao abrir a app. É a mesma no site, em Estudar e em Trabalhos.
   O logótipo sobe, as letras entram uma a uma, a barra enche e a cor recolhe para mostrar o ecrã. Aparece uma vez por sessão
   (chave "pronex-splash"), dura pouco mais de um segundo e salta-se com um toque. O desenho está em comum/estilo.css (.pxs).
   As páginas das apps já trazem a abertura escrita no HTML (#pxs), para se ver logo, antes de o código carregar. */
(function () {
  'use strict';
  var base = ((document.currentScript || {}).getAttribute ? document.currentScript.getAttribute('src') || '' : '').replace(/comum\/abertura\.js.*$/, '');
  window.pxAberturaHTML = function (b) { return '<img class="pxs-f" src="' + b + 'comum/logo-p.webp" width="87" height="128" alt=""><b class="pxs-n">' + 'PRONEX'.split('').map(function (l, i) { return '<i style="--i:' + i + '">' + l + '</i>'; }).join('') + '</b><span class="pxs-b"><i></i></span>'; };
  window.pxAbertura = function (fim) {
    var d = document.getElementById('pxs'), feito = false, v = d && performance.getEntriesByName && performance.getEntriesByName('first-contentful-paint')[0], t0 = d ? (v ? v.startTime : performance.now() - 200) : 0, calmo = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!d) { d = document.createElement('div'); d.id = 'pxs'; d.className = 'pxs'; d.setAttribute('aria-hidden', 'true'); d.innerHTML = window.pxAberturaHTML(base); document.body.appendChild(d); t0 = performance.now(); }
    var fecha = function () { if (feito) return; feito = true; d.classList.add('fora'); if (fim) fim(); setTimeout(function () { d.remove(); }, calmo ? 0 : 640); };
    d.addEventListener('pointerdown', fecha); setTimeout(fecha, Math.max(0, (calmo ? 500 : 1380) - (performance.now() - t0)));
  };
})();
