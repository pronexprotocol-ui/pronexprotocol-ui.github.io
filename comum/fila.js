/* PRONEX · as filas de cartões (.pxfl) e a segunda linha do menu, em toda a app. As filas: arrastam-se com o rato, têm botões para os lados e andam sempre cartões inteiros.
   No telemóvel deslizam com o dedo, como sempre. As filas que aparecem depois (nas apps) ficam prontas sozinhas. */
(function () {
  'use strict';
  var EN = document.documentElement.lang === 'en', seta = function (d) { return '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' + d + '"/></svg>'; };
  var calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;
  function arma(f) {
    if (f._fila) return; f._fila = 1;
    var c = document.createElement('div'); c.className = 'pxfl-c'; c.innerHTML = '<button type="button" aria-label="' + (EN ? 'Previous' : 'Anteriores') + '">' + seta('M15 5l-7 7 7 7') + '</button><i><b></b></i><button type="button" aria-label="' + (EN ? 'Next' : 'Seguintes') + '">' + seta('M9 5l7 7-7 7') + '</button>';
    f.insertAdjacentElement('afterend', c); var b = c.querySelectorAll('button'), m = c.querySelector('b');
    var anda = function (s) { f.scrollBy({ left: s * f.clientWidth, behavior: calmo ? 'auto' : 'smooth' }); }; b[0].onclick = function () { anda(-1); }; b[1].onclick = function () { anda(1); };
    var ver = function () { var t = f.scrollWidth - f.clientWidth; c.hidden = t < 4; if (t < 4) return; b[0].disabled = f.scrollLeft < 4; b[1].disabled = f.scrollLeft > t - 4; m.style.width = (f.clientWidth / f.scrollWidth * 100).toFixed(1) + '%'; m.style.left = (f.scrollLeft / f.scrollWidth * 100).toFixed(1) + '%'; };
    f.addEventListener('scroll', ver, { passive: true }); if (window.ResizeObserver) new ResizeObserver(ver).observe(f); ver();
    // arrastar com o rato (o dedo já desliza sozinho)
    var x0 = null, s0 = 0, foi = false, vel = 0, ux = 0, ut = 0;
    f.addEventListener('dragstart', function (e) { e.preventDefault(); });
    f.addEventListener('pointerdown', function (e) { if (e.pointerType !== 'mouse' || e.button || e.target.closest('input,textarea,select')) return; x0 = ux = e.clientX; s0 = f.scrollLeft; foi = false; vel = 0; ut = e.timeStamp; });
    addEventListener('pointermove', function (e) { if (x0 === null) return; var d = e.clientX - x0; if (!foi && Math.abs(d) < 6) return; if (!foi) { foi = true; f.classList.add('puxa'); } f.scrollLeft = s0 - d; var dt = Math.max(1, e.timeStamp - ut); vel = vel * .6 + (e.clientX - ux) / dt * .4; ux = e.clientX; ut = e.timeStamp; });
    var larga = function () { if (x0 === null) return; x0 = null; if (!foi) return; var p = f.scrollLeft - vel * 260, k = f.firstElementChild, w = k ? k.getBoundingClientRect().width + (parseFloat(getComputedStyle(f).columnGap) || 0) : 1; f.scrollTo({ left: Math.round(p / w) * w, behavior: calmo ? 'auto' : 'smooth' }); setTimeout(function () { f.classList.remove('puxa'); }, 420); setTimeout(function () { foi = false; }, 0); };
    addEventListener('pointerup', larga); addEventListener('pointercancel', larga);
    f.addEventListener('click', function (e) { if (foi) { e.preventDefault(); e.stopPropagation(); } }, true);
  }
  /* A segunda linha do menu, no telemóvel: mostra só nomes inteiros. Se não couberem todos, ficam em páginas e a seta mostra os seguintes. */
  function menu() {
    var n = document.getElementById('pxn'), g = n && n.querySelector('.pxn-g:not([hidden])'); if (!g) return; var k = n.querySelector('.pxn-m'), L = [].slice.call(g.children), W = n.clientWidth;
    var marca = W + '|' + g.getAttribute('data-de') + '|' + L.map(function (a) { return a.textContent + (a.hasAttribute('aria-current') ? '*' : ''); }).join(); if (n._marca === marca && (k || !n.classList.contains('emp'))) return; n._marca = marca;
    n.classList.remove('emp'); if (k) k.remove(); L.forEach(function (a) { a.style.width = a.style.marginRight = ''; }); if (!W || g.scrollWidth <= W + 1) return;
    n.classList.add('emp'); var V = W - (innerWidth <= 430 ? 44 : 48), w = L.map(function (a) { return Math.ceil(a.getBoundingClientRect().width); }), P = [[]], soma = 0; w.forEach(function (x, i) { if (soma + x > V && P[P.length - 1].length) { P.push([]); soma = 0; } P[P.length - 1].push(i); soma += x; });
    P.forEach(function (p, j) { var s = p.reduce(function (t, i) { return t + w[i]; }, 0), folga = Math.max(0, V - s), por = p.length > 1 || P.length === 1 ? folga / p.length : 0; p.forEach(function (i) { L[i].style.width = (Math.min(w[i], V) + por) + 'px'; }); if (!por) L[p[p.length - 1]].style.marginRight = folga + 'px'; });
    k = document.createElement('button'); k.type = 'button'; k.className = 'pxn-m'; n.appendChild(k); var pag = 0, ir = function (j, suave) { pag = j; g.scrollTo({ left: j * V, behavior: suave && !calmo ? 'smooth' : 'auto' }); var fim = j === P.length - 1; k.innerHTML = seta(fim ? 'M15 5l-7 7 7 7' : 'M9 5l7 7-7 7'); k.setAttribute('aria-label', fim ? (EN ? 'Back to the first ones' : 'Voltar aos primeiros') : (EN ? 'More pages here' : 'Ver mais páginas')); };
    k.onclick = function (e) { e.stopPropagation(); ir((pag + 1) % P.length, true); }; var at = L.findIndex(function (a) { return a.hasAttribute('aria-current'); }); ir(Math.max(0, P.findIndex(function (p) { return p.indexOf(at) >= 0; })));
    g.onscrollend = function () { var j = Math.round(g.scrollLeft / V); if (j !== pag) ir(j); }; g.onfocus = null;
  }
  addEventListener('resize', menu); if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { var n = document.getElementById('pxn'); if (n) n._marca = ''; menu(); });
  var q = 0; function todas() { q = 0; [].forEach.call(document.querySelectorAll('.pxfl'), arma); menu(); } todas();
  new MutationObserver(function () { if (!q) q = requestAnimationFrame(todas); }).observe(document.body, { childList: true, subtree: true });
})();
