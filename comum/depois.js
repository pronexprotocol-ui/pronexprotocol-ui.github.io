/* PRONEX · o que se descarrega a seguir ao primeiro ecrã (9.11)
   O primeiro ecrã não precisa do código todo. O que falta está escrito no index.html, na etiqueta deste ficheiro (data-js), e pede-se quando o primeiro
   ecrã já se pode desenhar; as folhas de estilo com data-depois pedem-se na mesma altura e
   entram todas ao mesmo tempo, no sítio que já ocupam.
     pxDepois.pronto   promessa: cumpre-se quando está tudo cá
     pxDepois.ja       true a partir daí
   Um toque conta sempre: se a pessoa tocar num botão antes de o resto chegar, o toque fica guardado e faz-se logo que chegue. Se demorar, diz-se-lhe.
   Se um ficheiro falhar, tenta-se mais duas vezes; depois disso, avisa-se e tenta-se outra vez no toque seguinte.
   data-livre: os toques passam logo (a app já tem tudo o que os botões precisam). */
(function () {
  'use strict';
  var eu = document.currentScript, V = (/\?v=[\d.]+$/.exec(eu.src) || [''])[0], LISTA = (eu.getAttribute('data-js') || '').split(/\s+/).filter(Boolean), LIVRE = eu.hasAttribute('data-livre');
  var ok, D = window.pxDepois = { ja: false, pronto: new Promise(function (r) { ok = r; }) }, toque = null, avisa = 0, aPedir = false, raiz = document.documentElement;
  var espera = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); };
  // um ficheiro: corre pela ordem da lista (async = false) e, se falhar, tenta outra vez
  function um(f, vez) {
    return new Promise(function (r, mal) { var s = document.createElement('script'); s.async = false; s.src = f + V + (vez ? '&t=' + vez : ''); s.setAttribute('data-px', ''); s.onload = r; s.onerror = function () { s.remove(); mal(new Error(f)); }; document.head.appendChild(s); })
      .catch(function (e) { if (vez >= 2) throw e; return espera(600 * (vez + 1)).then(function () { return um(f, vez + 1); }); });
  }
  // uma folha só se pede agora (disabled) e só se usa quando estiverem todas (media=print)
  function folha(l, vez) { return new Promise(function (r, mal) { l.onload = r; l.onerror = function () { mal(new Error(l.href)); }; if (vez) l.href = l.href.replace(/&t=\d$/, '') + '&t=' + vez; else l.disabled = false; }).catch(function (e) { if (vez >= 2) throw e; return espera(600 * (vez + 1)).then(function () { return folha(l, vez + 1); }); }); }
  function pede() {
    if (aPedir || D.ja) return; aPedir = true;
    var falta = [], F = [].slice.call(document.querySelectorAll('link[data-depois]'));
    Promise.all(LISTA.map(function (f) { return um(f, 0).catch(function () { falta.push(f); }); }).concat(F.map(function (l) { return l.dataset.ca ? 0 : folha(l, 0).then(function () { l.dataset.ca = 1; }, function () { falta.push(l.href); }); }))).then(function () {
      aPedir = false;
      if (falta.length) { LISTA = LISTA.filter(function (f) { return falta.indexOf(f) >= 0; }); if (toque) { diz('Falta descarregar uma parte da app. Verifica a internet e toca outra vez.'); larga(); } return; }
      F.forEach(function (l) { l.media = 'all'; }); D.ja = true; clearTimeout(avisa); ok();
      var t = toque; larga(); if (t) setTimeout(function () { var b = t.el.isConnected ? t.el : t.nome && document.querySelector(t.nome); if (b) b.click(); }, 0);
    });
  }
  function diz(t) { if (typeof window.toast === 'function') window.toast(t); }
  function larga() { if (toque) toque.el.removeAttribute('aria-busy'); toque = null; clearTimeout(avisa); }
  // como voltar a encontrar o botão, se o ecrã se desenhou outra vez entretanto
  function nome(b) { if (b.id) return '#' + CSS.escape(b.id); var A = [].filter.call(b.attributes, function (a) { return /^(data-|href$)/.test(a.name); }); return A.length ? b.tagName.toLowerCase() + A.map(function (a) { return '[' + a.name + '="' + CSS.escape(a.value) + '"]'; }).join('') : ''; }
  if (!LIVRE) {
    addEventListener('click', function (e) {
      if (D.ja || !e.target.closest) return; var b = e.target.closest('a,button,summary,label,[role=button],[role=tab],[data-kz],[data-go]');
      if (!b || b.matches('.pxav button') || b.closest('#pxav')) return; if (b.tagName === 'A' && b.origin && (b.origin !== location.origin || b.target === '_blank')) return;   // sair para outro sítio não precisa de esperar
      e.preventDefault(); e.stopImmediatePropagation(); if (toque) toque.el.removeAttribute('aria-busy'); toque = { el: b, nome: nome(b) }; b.setAttribute('aria-busy', 'true'); clearTimeout(avisa); avisa = setTimeout(function () { if (toque) diz('Está quase. Falta chegar uma parte da app.'); }, 900); pede();
    }, true);
    // as teclas de atalho também esperam; escrever, andar com o Tab e carregar em Enter continua a dar
    addEventListener('keydown', function (e) { if (D.ja || /^(Tab|Enter| |Shift|Control|Alt|Meta|Arrow.*|Page.*|Home|End)$/.test(e.key) || (e.target.matches && e.target.matches('input,textarea,select,[contenteditable]'))) return; e.stopImmediatePropagation(); }, true);
  }
  // quem vem por um endereço de dentro (uma aula, o perfil) não vê passar o ecrã de entrada nem um ecrã ainda sem os estilos dele
  if (!LIVRE && location.hash.length > 1) { raiz.classList.add('px-rota'); var sai = function () { raiz.classList.remove('px-rota'); }; D.pronto.then(function () { setTimeout(sai, 0); }); setTimeout(sai, 12000); }
  if (document.readyState === 'loading' || document.readyState === 'interactive') document.addEventListener('DOMContentLoaded', pede); else pede();
})();
