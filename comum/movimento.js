/* PRONEX · comum/movimento.js — liga e desliga as animações, em todos os aparelhos. É o primeiro ficheiro a correr depois da guarda.
   Muitos telemóveis têm as animações desligadas nas definições (modo de poupança, «remover animações») e as pessoas não sabem: abriam a PRONEX e não viam nada a mexer.
   · sem escolha feita, respeita o que o aparelho pede e pergunta, uma vez, se as quer ligar aqui;
   · a escolha fica em «pronex-movimento» («sim» ou «nao») e muda-se no menu;
   · quando a escolha é diferente do que o aparelho pede, as regras «prefers-reduced-motion» dos estilos e do código passam a responder pela escolha. */
/* 9.6: a forma de ler vale em toda a app: tamanho da letra, contraste, letra mais fácil e poupança de dados. Fica em «pronex-leitura» ({ t: 100, c: 0, f: 0, d: 0 }).
   Quem já tinha escolhido em Estudar (x11-fs, x11-hc) ou em Trabalhos (pl-contraste, pl-poupar, texto maior) não perde nada: a escolha antiga é lida da primeira vez e continua guardada. */
(function () {
  'use strict';
  var C = 'pronex-leitura', r = document.documentElement, le = function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } }, js = function (t) { try { return JSON.parse(t); } catch (e) { return null; } }, v = js(le(C));
  if (!v || typeof v !== 'object') { var l = js(le('pronex-link-v1')) || {}; v = { t: +js(le('x11-fs')) || (l.texto === 'grande' ? 115 : 100), c: js(le('x11-hc')) || le('pl-contraste') === '1' ? 1 : 0, f: 0, d: le('pl-poupar') === '1' ? 1 : 0 }; }
  v.t = [90, 100, 115, 130].indexOf(v.t) >= 0 ? v.t : 100;
  function aplicar() { r.style.setProperty('--z', v.t / 100); r.classList.toggle('px-zoom', v.t !== 100); r.classList.toggle('px-contraste', !!v.c); r.classList.toggle('px-facil', !!v.f); r.classList.toggle('px-poupa', !!v.d); }
  function muda(k, x) { v[k] = x; try { localStorage.setItem(C, JSON.stringify(v)); } catch (e) { /* sem espaço: vale até fechar */ } aplicar(); }
  aplicar(); window.pxLeitura = { v: v, muda: muda };
  document.addEventListener('click', function (e) { if (e.target.closest && e.target.closest('[data-pxa=letra]')) muda('t', v.t < 115 ? 115 : v.t < 130 ? 130 : 100); });
})();
(function () {
  'use strict';
  var C = 'pronex-movimento', de = window.matchMedia ? window.matchMedia.bind(window) : null, pede = !!de && de('(prefers-reduced-motion: reduce)').matches, v = null, r = document.documentElement;
  try { v = localStorage.getItem(C); } catch (e) { /* sem acesso */ }
  var calmo = v ? v === 'nao' : pede, en = r.lang === 'en';
  r.classList.toggle('px-calmo', calmo);
  function troca(t) { return t.replace(/\(\s*prefers-reduced-motion\s*:\s*(reduce|no-preference)\s*\)/g, function (_, q) { return (q === 'reduce') === calmo ? '(min-width: 1px)' : '(max-width: 0px)'; }); }
  function regras(L) { for (var i = 0; L && i < L.length; i++) { var x = L[i]; if (x.media && x.media.mediaText.indexOf('prefers-reduced-motion') >= 0) x.media.mediaText = troca(x.media.mediaText); if (x.cssRules) regras(x.cssRules); } }
  function folha(s) { try { regras(s.cssRules); } catch (e) { /* uma folha de fora */ } }
  if (calmo !== pede && de) {
    window.matchMedia = function (q) { return de(String(q).indexOf('prefers-reduced-motion') >= 0 ? troca(String(q)) : q); };
    var todas = function () { [].forEach.call(document.styleSheets, folha); }; todas();
    document.addEventListener('load', function (e) { if (e.target.tagName === 'LINK' && e.target.sheet) folha(e.target.sheet); }, true); document.addEventListener('DOMContentLoaded', todas); window.addEventListener('load', todas);
  }
  function muda(liga) { try { localStorage.setItem(C, liga ? 'sim' : 'nao'); } catch (e) { return; } location.reload(); }
  window.pxMovimento = { calmo: calmo, pede: pede, muda: muda };
  document.addEventListener('click', function (e) { if (e.target.closest && e.target.closest('[data-pxa=movimento]')) muda(calmo); });
  // a pergunta, uma vez: só quando é o aparelho que as tem desligadas. Num navegador comandado por um ensaio não aparece sozinha (a não ser que ele a peça com «px-mov»)
  var ensaio = false; try { ensaio = navigator.webdriver && sessionStorage.getItem('px-mov') !== '1'; } catch (e) { /* sem acesso */ }
  if (pede && !v && !ensaio) window.addEventListener('load', function () { setTimeout(function pergunta() {
    if (document.querySelector('dialog[open],[aria-modal=true],.pxt,.pxgu,.pxs:not([hidden])')) { setTimeout(pergunta, 1500); return; }   // nunca por cima de outra janela
    var d = document.createElement('div'); d.className = 'pxmov'; d.setAttribute('role', 'region'); d.setAttribute('aria-label', en ? 'Animations' : 'Animações');
    d.innerHTML = '<p><b>' + (en ? 'Animations are off on this device' : 'Este aparelho tem as animações desligadas') + '</b>' + (en ? 'Turn them on just for PRONEX and see Nex move.' : 'Liga-as só na PRONEX e vê o Nex a mexer.') + '</p><div><button type="button" class="pxmov-s">' + (en ? 'Turn on' : 'Ligar') + '</button><button type="button" class="pxmov-n">' + (en ? 'Leave as is' : 'Deixar assim') + '</button></div>';
    d.querySelector('.pxmov-s').onclick = function () { muda(true); }; d.querySelector('.pxmov-n').onclick = function () { try { localStorage.setItem(C, 'nao'); } catch (e) { /* sem acesso */ } d.remove(); };
    document.body.appendChild(d);
  }, 1200); });

  /* Uma imagem que falhe a carregar tenta outra vez sozinha (ao fim de 1,5 s, de 5 s e quando a rede volta): a capa de um vídeo ou uma figura nunca fica em branco por causa de uma falha de rede */
  var FALHOU = [];
  function outraVez(i) { if (!i.isConnected || (i.complete && i.naturalWidth)) return; var u = i.getAttribute('data-px0') || i.getAttribute('src') || ''; if (!u || /^(data|blob):/.test(u)) return; i.setAttribute('data-px0', u); i.src = u + (u.indexOf('?') < 0 ? '?' : '&') + 'r=' + (i._px = (i._px || 0) + 1); }
  function falhou(i) { if (!i || i.tagName !== 'IMG' || !/comum\/|img\/|imagens\//.test(i.getAttribute('src') || '')) return; if (FALHOU.indexOf(i) < 0) FALHOU.push(i); var n = i._px || 0; if (n < 2) setTimeout(function () { outraVez(i); }, n ? 5000 : 1500); }
  document.addEventListener('error', function (e) { falhou(e.target); }, true);
  addEventListener('online', function () { FALHOU.splice(0).forEach(function (i) { i._px = 0; outraVez(i); }); });
  addEventListener('load', function () { [].forEach.call(document.images, function (i) { if (i.complete && !i.naturalWidth && i.currentSrc) falhou(i); }); });
})();
