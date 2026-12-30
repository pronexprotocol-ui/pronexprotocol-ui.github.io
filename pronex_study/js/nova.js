/* Pronex_Study · nova.js — comportamento comum aos ecrãs: altura da conversa, envios sem rede, janelas modais e avisos durante o exercício.
   6.0: o ecrã Hoje, que era montado aqui por cima do antigo, passou para js/foco.js. */
(function () {
  'use strict';
  /* 1.34: na Turma, a caixa de escrever ficava por baixo da barra de navegação no telemóvel.
     A altura da conversa passa a ser medida: do topo da conversa até à barra, menos uma margem. */
  function fitChat() {
    try {
      if (view !== 'comm' || innerWidth > 760) return;
      const c = document.querySelector('#v-comm .chat:not(.nxchat)'); if (!c) return;
      const tb = document.getElementById('tabbar'), fim = tb && tb.offsetHeight ? tb.getBoundingClientRect().top : innerHeight;
      c.style.height = Math.max(300, Math.round(fim - (c.getBoundingClientRect().top + scrollY) - 12)) + 'px';
    } catch (e) { }
  }
  if (typeof renderComm === 'function') { const _rc = renderComm; renderComm = function () { const r = _rc.apply(this, arguments); fitChat(); setTimeout(fitChat, 60); return r; }; }
  addEventListener('resize', fitChat);
  /* 1.35: sem rede, os envios que precisam do servidor ficam por fazer e o texto escrito não se perde */
  const PRECISA_REDE = ['composer', 'pcomp', 'pform', 'x12-gf', 'x12-gjf', 'x12-rf', 'acc-f'];
  document.addEventListener('submit', e => {
    const f = e.target; if (!f || !PRECISA_REDE.includes(f.id) || navigator.onLine !== false) return;
    e.preventDefault(); e.stopImmediatePropagation();
    try { toast('Sem ligação: o que escreveste fica aqui. Envia quando a internet voltar.'); } catch (x) { }
  }, true);
  /* 1.36: ações declaradas no HTML com data-*, sem onclick no meio do HTML (a política de segurança da página bloqueia-os) */
  document.addEventListener('click', e => {
    const b = e.target.closest && e.target.closest('[data-foco],[data-recarregar],[data-ir],[data-nex-instala]'); if (!b) return;
    if (b.hasAttribute('data-foco')) { const el = document.getElementById(b.dataset.foco); if (el) el.focus(); }
    else if (b.hasAttribute('data-recarregar')) location.reload();
    else if (b.hasAttribute('data-nex-instala')) TNEX.agir({ a: 'inst' });
    else if (b.dataset.ir) { try { go(b.dataset.ir); } catch (x) { } }
  });
  /* 1.37: folhas que abrem por cima (.x11sh, .x8sheet, .nsheet) passam a ser janelas modais a sério:
     o resto da app fica inerte (o leitor de ecrã e a tecla Tab não saem da folha), o foco entra na folha
     e, ao fechar, volta ao botão que a abriu. O aviso (#toast) fica de fora para continuar a ser lido. */
  const DLG = '.x11sh,.x8sheet,.nsheet', CIMA = '.pxt,.pxgu,.pxmov', FORA = 'dialog,.x8sheet-bg,.x11sh-bg,.sheet-bg,#toast,script,style,link,[aria-live],' + CIMA;   // 9.5.1: o vídeo, a volta guiada e a pergunta das animações estão sempre por cima de uma folha: nunca ficam bloqueados por ela
  let focoAntes = null, ultimoFora = null, inertes = [];
  document.addEventListener('focusin', e => { if (e.target && e.target.closest && !e.target.closest(DLG)) ultimoFora = e.target; }, true);
  // se o ecrã foi redesenhado enquanto a folha estava aberta, procura o botão equivalente
  const igual = el => { if (!el) return null; if (el.isConnected) return el; for (const a of ['id', 'data-nv', 'data-xd', 'data-n', 'data-tab', 'aria-label']) { const v = el.getAttribute && el.getAttribute(a); if (v) { const n = document.querySelector('[' + a + '="' + CSS.escape(v) + '"]'); if (n) return n; } } return null; };
  function modais() {
    const ds = [...document.body.children].filter(e => e.matches(DLG));
    if (ds.length) {
      const d = ds[ds.length - 1];
      if (!d.hasAttribute('aria-modal')) d.setAttribute('aria-modal', 'true');
      if (!inertes.length) focoAntes = ultimoFora || document.activeElement;
      [...document.body.children].forEach(e => { if (e.matches(DLG) || e.matches(FORA) || e.inert) return; e.inert = true; inertes.push(e); });
      ds.slice(0, -1).forEach(e => { if (!e.inert) { e.inert = true; inertes.push(e); } });
      d.inert = false; inertes = inertes.filter(e => e !== d);
      if (!d.contains(document.activeElement) && !document.querySelector(CIMA)) { if (!d.hasAttribute('tabindex')) d.tabIndex = -1; try { d.focus({ preventScroll: true }); } catch (x) { } }
    } else if (inertes.length) {
      inertes.forEach(e => { e.inert = false; }); inertes = [];
      const alvo = focoAntes; focoAntes = null;
      // durante 1,5 s, se o ecrã for redesenhado e o foco cair para o corpo da página, volta ao botão equivalente
      let dono = null;
      const volta = (n) => { const a = document.activeElement; if (a && a !== document.body && a !== dono) return; if (!a || a === document.body) { const f = igual(alvo); if (f && f !== document.body) { try { f.focus({ preventScroll: true }); dono = f; } catch (x) { } } } if (n < 15) setTimeout(() => volta(n + 1), 100); };
      volta(0);
    }
  }
  new MutationObserver(modais).observe(document.body, { childList: true });
  /* 1.36: durante um exercício (8.3: ou com uma folha aberta), as conquistas e as missões esperam pelo fim.
     Um aviso por cima da correção tapava a explicação no momento em que o aluno a está a ler. */
  if (typeof toast === 'function') {
    const _toast = toast, fila = []; let tFila = 0;
    const aMeio = () => !!document.querySelector('.xdcard,.x11sh,.x8sheet,.nsheet,.fe') || (typeof view !== 'undefined' && view === 'play' && !!document.querySelector('#v-play .opt'));
    const solta = () => { if (aMeio()) { tFila = setTimeout(solta, 1500); return; } tFila = 0; const m = fila.shift(); if (m) { _toast(m); if (fila.length) tFila = setTimeout(solta, 3200); } };
    toast = function (m) {
      if (/^(Conquista ganha|Missão cumprida)/.test(String(m)) && aMeio()) { if (!fila.includes(m)) fila.push(m); if (!tFila) tFila = setTimeout(solta, 1500); return; }
      return _toast.apply(this, arguments);
    };
  }
  /* 5.0: quem chega por um endereço direto (#disciplina/psicologia, #procurar) abre logo nesse sítio, se já tem perfil */
  pxDepois.pronto.then(() => { try { if (hasProfile) abrirMorada(location.hash); } catch (e) { } });   // 9.11: uma aula ou uma prova precisam do código que chega a seguir
})();
