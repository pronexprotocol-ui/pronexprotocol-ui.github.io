/* Pronex_Study · instr/prova.js (9.8): a prova simulada, com a estrutura do exame nacional da matéria.
     PROVA.abrir(d) abre-a por cima da app. O conteúdo está em disc/prova_<d>.json (faz-se com _aulas/exercicios/prova_<d>.py) e o estilo em css/prova.css.
     Começa-se com ou sem relógio, anda-se para trás e para a frente entre os grupos e entrega-se no fim. Só depois se veem as respostas.
     Os itens fechados corrigem-se sozinhos. Nas respostas escritas, a PRONEX marca as ideias que encontra e a pessoa confirma: os pontos mudam com ela.
   O que se escreve fica em «x98-prova»: { conta: { prova: { a: tentativa a meio, u: a última entregue, f: [resultados] } } }. Só se acrescenta.
     Quem não tem conta usa «-», e isso continua a ver-se depois de entrar numa conta (como no caderno).
   Este ficheiro só se descarrega quando se abre uma prova (INSTR.prova). */
window.PROVA = window.PROVA || (() => {
  'use strict';
  const CHAVE = 'x98-prova', E = s => esc(String(s == null ? '' : s)), VS = ((document.querySelector('script[src*="instrumentos.js"]') || { src: '' }).src.match(/\?.*$/) || [''])[0];
  const eu = () => { try { return fbUser && !fbUser.isAnonymous && uid ? uid : '-'; } catch (e) { return '-'; } };
  const ler = () => { try { return JSON.parse(localStorage.getItem(CHAVE)) || {}; } catch (e) { return {}; } };
  const meu = id => { const T = ler(); return Object.assign({ f: [] }, (T['-'] || {})[id], eu() !== '-' ? (T[eu()] || {})[id] : null); };
  const guarda = (id, v) => { const T = ler(); (T[eu()] = T[eu()] || {})[id] = v; try { localStorage.setItem(CHAVE, JSON.stringify(T)); return true; } catch (e) { return false; } };
  const itens = p => p.grupos.flatMap(g => g.blocos.flatMap(b => b.itens.map(i => Object.assign(i, { _g: g.n })))), num = i => i._g + ', ' + i.n;
  const hms = s => { s = Math.max(0, Math.round(s)); return Math.floor(s / 3600) + ':' + String(Math.floor(s / 60) % 60).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0'); }, V = p => (p / 10).toFixed(1).replace('.', ','), pl = (n, a, b) => n + ' ' + (n === 1 ? a : b);
  const palavras = t => (String(t || '').match(/[A-Za-zÀ-ÿ0-9]+/g) || []).length;

  /* ---------- respostas e pontos ---------- */
  const tem = (i, r) => i.tipo === 'mc' ? r != null : i.tipo === 'lac' ? Array.isArray(r) && r.some(x => x != null) : i.tipo === 'sel' ? !!(r && r.length) : !!String(r || '').trim();
  const cheio = (i, r) => i.tipo === 'lac' ? Array.isArray(r) && i.op.every((_, k) => r[k] != null) : i.tipo === 'sel' ? !!r && r.length === 2 : tem(i, r);
  // as ideias que a PRONEX encontra numa resposta escrita: é um ponto de partida, a pessoa confirma
  function acha(i, r) {
    const t = String(r || ''), ve = L => { try { return XD.grade({ _d: 'hca', enunciado: '', modelo: '', linhas: 1, criterios: L.map(k => ({ chaves: k })) }, t).cr.map(x => !!x.hit); } catch (e) { return L.map(() => false); } };
    return i.partes.map(p => palavras(t) < 6 ? (p.voc ? [false] : p.ideias.map(() => false)) : p.voc ? [ve(p.termos.map(x => [x])).filter(Boolean).length >= p.min] : ve(p.ideias.map(x => x.k)));
  }
  function pontosEsc(i, M) {
    let c = 0, v = 0; i.partes.forEach((p, k) => { const n = Math.min(p.max, (M[k] || []).filter(Boolean).length) * p.vale; if (p.voc) v += n; else c += n; });
    if (i.teto) c = Math.min(i.teto, c); return c ? c + v : 0;   // como no exame: sem conteúdo, o vocabulário não conta
  }
  const pontos = (i, r, M) => i.tipo === 'mc' ? (r === i.certa ? i.pts : 0) : i.tipo === 'lac' ? Math.round(i.pts * i.certa.filter((c, k) => (r || [])[k] === c).length / 4) : i.tipo === 'sel' ? i.pts / 2 * (r || []).filter(x => i.certa.includes(x)).length : pontosEsc(i, M || []);
  function total(p, u) {
    const L = itens(p).map(i => ({ i, p: pontos(i, u.r[i.id], (u.m || {})[i.id]) })), O = L.filter(x => x.i.opc).sort((a, b) => b.p - a.p), conta = new Set(O.slice(0, p.contam).map(x => x.i.id));
    return { L, conta, t: L.filter(x => !x.i.opc || conta.has(x.i.id)).reduce((s, x) => s + x.p, 0), g: p.grupos.map(g => { const D = L.filter(x => x.i._g === g.n && (!x.i.opc || conta.has(x.i.id))); return { n: g.n, t: g.t, p: D.reduce((s, x) => s + x.p, 0), m: D.reduce((s, x) => s + x.i.pts, 0) }; }) };
  }

  /* ---------- o ecrã ---------- */
  let P = null;
  const estilo = () => document.getElementById('pv-css') ? Promise.resolve() : new Promise((ok, mal) => { const l = document.createElement('link'); l.id = 'pv-css'; l.rel = 'stylesheet'; l.href = 'css/prova.css' + VS; l.onload = ok; l.onerror = () => { l.remove(); mal(new Error('css')); }; document.head.appendChild(l); });
  async function abrir(d) {
    if (P) return; const antes = document.activeElement; await estilo(); const r = await fetch('disc/prova_' + d + '.json'); if (!r.ok) throw new Error('http ' + r.status); const p = await r.json(); if (P) return;
    const el = document.createElement('div'); el.className = 'pv'; el.style.setProperty('--k', pxCorDe(d)); el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-label', 'Prova simulada de ' + p.nome);
    el.innerHTML = '<div class="pv-h"><button type="button" class="pv-x" data-v="sair" aria-label="Sair da prova" data-som="fechar">' + pxIco('fechar', 22) + '</button><b>Prova simulada</b><span class="pv-rl" role="timer" hidden></span></div><nav class="pv-n" aria-label="Partes da prova" hidden></nav><div class="pv-c" tabindex="-1"></div><p class="pv-av" role="status"></p>';
    document.body.appendChild(el); document.body.classList.add('pv-on');
    P = { d, p, el, c: el.querySelector('.pv-c'), n: el.querySelector('.pv-n'), rl: el.querySelector('.pv-rl'), av: el.querySelector('.pv-av'), antes, M: meu(p.id), g: 0, onde: 'inicio' };
    el.addEventListener('click', clique); el.addEventListener('change', muda); el.addEventListener('input', escreve); document.addEventListener('keydown', tecla, true); addEventListener('pagehide', grava); document.addEventListener('visibilitychange', grava);
    P.tk = setInterval(bate, 1000); inicio();
  }
  function fecha() {
    if (!P) return; grava(); clearInterval(P.tk); document.removeEventListener('keydown', tecla, true); removeEventListener('pagehide', grava); document.removeEventListener('visibilitychange', grava); document.body.classList.remove('pv-on');
    const meio = P.onde === 'grupo' || P.onde === 'entregar', a = P.antes; P.el.remove(); P = null; if (a && a.isConnected) a.focus({ preventScroll: true }); try { refresh(); } catch (e) { /* segue */ } if (meio) toast('A prova ficou guardada. Continua quando quiseres.');
  }
  const grava = () => { if (P && P.M.a) { const v = Object.assign({}, P.M); if (!guarda(P.p.id, v)) diz('Não há espaço no aparelho para guardar a prova. Não saias antes de entregares.'); } };
  let avT = 0; const diz = (t, ms) => { if (!P) return; P.av.textContent = t; clearTimeout(avT); avT = setTimeout(() => { if (P) P.av.textContent = ''; }, ms || 5200); };
  const tecla = e => {
    if (!P || document.querySelector('.fg-dg[open]')) return;
    if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); fecha(); }
    else if (e.key === 'Tab') { const L = [...P.el.querySelectorAll('button,input,select,textarea,summary,[tabindex="0"]')].filter(b => b.offsetWidth && !b.disabled), i = L.indexOf(document.activeElement); if (e.shiftKey ? i <= 0 : i === L.length - 1) { e.preventDefault(); L[e.shiftKey ? L.length - 1 : 0].focus(); } }
  };
  const mostra = (h, onde) => { P.onde = onde; P.c.innerHTML = h; P.c.scrollTop = 0; P.el.dataset.onde = onde; const t = P.c.querySelector('h2'); if (t) { t.tabIndex = -1; t.focus({ preventScroll: true }); } barra(); };
  // o relógio anda enquanto a prova está aberta. Se o aparelho adormecer mais de cinco minutos, esse tempo não conta
  function bate() {
    if (!P) return; const a = P.M.a, ag = Date.now(); if (!a || !['grupo', 'entregar'].includes(P.onde)) { P.ult = 0; return; }
    if (P.ult) { const s = (ag - P.ult) / 1000; if (s > 0 && s < 300) a.seg += s; } P.ult = ag; if (Math.floor(a.seg) % 10 === 0) grava(); relogio();
    const f = a.lim ? a.lim - a.seg : 1; if (a.lim && f <= 600 && !a.av10) { a.av10 = 1; if (f > 60) diz('Faltam 10 minutos.'); } if (a.lim && f <= 0 && !a.fim) { a.fim = 1; grava(); entregar(); }
  }
  function relogio() { const a = P.M.a, m = a && a.lim && ['grupo', 'entregar'].includes(P.onde); P.rl.hidden = !m; if (m) { const f = a.lim - a.seg; P.rl.textContent = f > 0 ? hms(f) : 'Fora do tempo'; P.rl.classList.toggle('pv-pouco', f <= 600); P.rl.setAttribute('aria-label', f > 0 ? 'Tempo que falta: ' + Math.ceil(f / 60) + ' minutos' : 'O tempo acabou'); } }
  function barra() {
    const m = ['grupo', 'entregar'].includes(P.onde); P.n.hidden = !m; relogio(); if (!m) return; const R = P.M.a.r;
    P.n.innerHTML = P.p.grupos.map((g, k) => { const L = itens(P.p).filter(i => i._g === g.n), f = L.filter(i => tem(i, R[i.id])).length, on = P.onde === 'grupo' && P.g === k; return '<button type="button" data-v="g" data-k="' + k + '"' + (on ? ' aria-current="step"' : '') + '><b>Grupo ' + g.n + '</b><small>' + f + ' de ' + L.length + '</small></button>'; }).join('') + '<button type="button" data-v="entregar"' + (P.onde === 'entregar' ? ' aria-current="step"' : '') + '><b>Entregar</b><small>Rever tudo</small></button>';
    const c = P.n.querySelector('[aria-current]'); if (c) P.n.scrollLeft = c.offsetLeft - (P.n.clientWidth - c.offsetWidth) / 2;
  }

  /* ---------- 1. antes de começar ---------- */
  function inicio() {
    const p = P.p, a = P.M.a, u = P.M.u, F = P.M.f || [], n = a ? itens(p).filter(i => tem(i, a.r[i.id])).length : 0;
    const passos = '<ul class="pv-fa"><li><b>15 itens</b>em quatro grupos, da Antiguidade aos nossos dias</li><li><b>120 minutos</b>na prova verdadeira. Aqui escolhes se queres relógio</li><li><b>200 pontos</b>164 nos itens obrigatórios e 36 nos opcionais</li><li><b>4 opcionais</b>Podes responder a todos: contam os dois melhores</li></ul>';
    const acao = a ? '<p>Tens uma prova a meio: ' + pl(n, 'item respondido', 'itens respondidos') + (a.lim ? ' e ' + (a.seg < a.lim ? hms(a.lim - a.seg) + ' no relógio.' : 'o tempo já acabado.') : ', sem relógio.') + '</p><div class="pv-b"><button type="button" class="pxb1" data-v="segue">Continuar a prova</button><button type="button" class="pxb1 s" data-v="larga">Começar outra</button></div>'
      : '<div class="pv-b"><button type="button" class="pxb1" data-v="nova" data-lim="' + p.minutos * 60 + '">Começar com relógio</button><button type="button" class="pxb1 s" data-v="nova" data-lim="0">Começar sem relógio</button></div>';
    mostra('<div class="pv-ini"><div class="pv-pal">' + pxNex('explicar', 340, true, 'meio') + '</div><div class="pv-cx"><h2>' + E(p.nome) + '</h2><p>É uma prova com a estrutura do exame nacional ' + E(p.codigo) + ' de 2026. As perguntas foram escritas para a PRONEX e não saíram em nenhum exame.</p>' + acao + passos
      + (F.length ? '<h3>As tuas provas</h3><ul class="pv-hi">' + F.slice(0, 6).map(f => '<li><span>' + E(new Date(f.ts).toLocaleDateString('pt-PT', { day: 'numeric', month: 'long', year: 'numeric' })) + '</span><b>' + f.pts + ' pontos</b><span>' + V(f.pts) + ' valores</span></li>').join('') + '</ul>' + (u ? '<button type="button" class="pxb1 s p" data-v="ver">Ver a última correção</button>' : '') : '') + '</div></div>', 'inicio');
  }
  function comeca(lim) { P.M.a = { t0: Date.now(), lim: +lim, seg: 0, r: {}, g: 0 }; grava(); P.g = 0; grupo(0); }

  /* ---------- 2. responder ---------- */
  const doc = d => d.t === 'txt' ? '<figure class="pv-tx"><figcaption><b>' + E(d.n) + '</b></figcaption><blockquote>' + E(d.corpo) + '</blockquote><small>' + E(d.fonte) + '</small></figure>'
    : '<figure class="fg pv-fg"><button type="button" class="fg-i" data-fg="' + E(d.f) + '" data-leg="' + E(d.n + '. ' + d.leg) + '"><img src="../comum/obras/' + E(d.f) + '" width="' + d.w + '" height="' + d.h + '" alt="' + E(d.alt) + '" decoding="async"><span class="pxsr">Ver maior</span></button><figcaption><b>' + E(d.n) + '</b> ' + E(d.leg) + '</figcaption></figure>';
  const etiq = i => '<div class="pv-et"><span class="pv-nu">' + E(i.n) + '</span><span>' + i.pts + ' pontos</span>' + (i.opc ? '<span class="pv-op">Opcional</span>' : '') + '</div>';
  function corpo(i, r) {
    if (i.tipo === 'mc') return '<div class="pv-os" role="radiogroup" aria-labelledby="q-' + i.id + '">' + i.op.map((o, k) => '<label class="pv-o"><input type="radio" name="' + i.id + '" value="' + k + '"' + (r === k ? ' checked' : '') + '><i>' + 'ABCD'[k] + '</i><span>' + E(o) + '</span></label>').join('') + '</div>';
    if (i.tipo === 'sel') return '<div class="pv-os" role="group" aria-labelledby="q-' + i.id + '">' + i.op.map((o, k) => '<label class="pv-o"><input type="checkbox" name="' + i.id + '" value="' + k + '"' + ((r || []).includes(k) ? ' checked' : '') + '><i>' + ['I', 'II', 'III', 'IV', 'V'][k] + '</i><span>' + E(o) + '</span></label>').join('') + '</div>';
    if (i.tipo === 'lac') return '<p class="pv-la">' + E(i.texto).replace(/\[([a-d])\]([,.]?)/g, (_, x, pt) => { const k = 'abcd'.indexOf(x), v = (r || [])[k]; return '<span><select name="' + i.id + '" data-k="' + k + '" aria-label="Espaço ' + x + ')"><option value="">' + x + ') escolhe</option>' + i.op[k].map((o, n) => '<option value="' + n + '"' + (v === n ? ' selected' : '') + '>' + E(o) + '</option>').join('') + '</select>' + pt + '</span>'; }) + '</p>';
    return '<textarea name="' + i.id + '" rows="' + i.linhas + '" aria-labelledby="q-' + i.id + '" placeholder="Escreve aqui a tua resposta" autocapitalize="sentences">' + E(r || '') + '</textarea><p class="pv-pa" data-pa="' + i.id + '">' + pl(palavras(r), 'palavra', 'palavras') + '</p>';
  }
  function grupo(k) {
    const g = P.p.grupos[k], R = P.M.a.r, fim = k === P.p.grupos.length - 1; P.g = P.M.a.g = k;
    mostra('<div class="pv-gr"><h2>Grupo ' + g.n + '<small>' + E(g.t) + '</small></h2>' + g.blocos.map(b => '<section class="pv-bl"><div class="pv-ds' + (b.docs.filter(d => d.t === 'img').length > 1 ? ' par' : '') + '">' + b.docs.map(doc).join('') + '</div><div class="pv-is">' + b.itens.map(i => '<article class="pv-it" id="it-' + i.id + '">' + etiq(i) + '<h3 id="q-' + i.id + '">' + E(i.q) + '</h3>' + corpo(i, R[i.id]) + '</article>').join('') + '</div></section>').join('')
      + '<div class="pv-b pv-pe">' + (k ? '<button type="button" class="pxb1 s" data-v="g" data-k="' + (k - 1) + '">Grupo ' + P.p.grupos[k - 1].n + '</button>' : '') + (fim ? '<button type="button" class="pxb1" data-v="entregar">Rever e entregar</button>' : '<button type="button" class="pxb1" data-v="g" data-k="' + (k + 1) + '">Passar ao Grupo ' + P.p.grupos[k + 1].n + '</button>') + '</div></div>', 'grupo');
  }
  const porId = id => itens(P.p).find(i => i.id === id);
  function muda(e) {
    const t = e.target; if (!P) return;
    if (P.onde === 'nota') { if (t.dataset.p) marca(t); return; }
    const a = P.M.a, i = t.name && porId(t.name); if (!a || !i) return;
    if (i.tipo === 'mc') a.r[i.id] = +t.value;
    else if (i.tipo === 'lac') { const v = a.r[i.id] = a.r[i.id] || [null, null, null, null]; v[+t.dataset.k] = t.value === '' ? null : +t.value; }
    else if (i.tipo === 'sel') { let v = (a.r[i.id] || []).slice(); if (t.checked) { if (v.length >= 2) { t.checked = false; diz('Só contam duas. Tira uma antes de escolheres outra.'); return; } v.push(+t.value); } else v = v.filter(x => x !== +t.value); a.r[i.id] = v.sort(); }
    grava(); barra();
  }
  let esT = 0; function escreve(e) { const t = e.target; if (!P || t.tagName !== 'TEXTAREA' || !P.M.a) return; P.M.a.r[t.name] = t.value; const n = P.c.querySelector('[data-pa="' + t.name + '"]'); if (n) n.textContent = pl(palavras(t.value), 'palavra', 'palavras'); clearTimeout(esT); esT = setTimeout(() => { grava(); if (P && P.onde === 'grupo') barra(); }, 500); }

  /* ---------- 3. rever e entregar ---------- */
  function entregar() {
    const a = P.M.a, L = itens(P.p), falta = L.filter(i => !i.opc && !cheio(i, a.r[i.id])), op = L.filter(i => i.opc && tem(i, a.r[i.id])).length, tarde = a.lim && a.seg >= a.lim;
    const est = i => { const r = a.r[i.id]; return cheio(i, r) ? (i.tipo === 'esc' ? pl(palavras(r), 'palavra', 'palavras') : 'Respondido') : tem(i, r) ? 'Incompleto' : i.opc ? 'Sem resposta (opcional)' : 'Sem resposta'; };
    mostra('<div class="pv-gr"><h2>' + (tarde ? 'O tempo acabou' : 'Antes de entregares') + '</h2><p class="pv-p">' + (tarde ? 'Passaram os ' + P.p.minutos + ' minutos. Podes entregar o que tens ou acabar com calma: o resultado diz que passaste do tempo.' : falta.length ? 'Falta acabar ' + pl(falta.length, 'item obrigatório', 'itens obrigatórios') + '. Toca num item para voltares a ele.' : 'Respondeste a todos os itens obrigatórios.') + (op ? op < P.p.contam ? ' Dos opcionais, só respondeste a um, e contam dois.' : '' : ' Ainda não respondeste a nenhum opcional, e contam dois.') + '</p><div class="pv-re">'
      + P.p.grupos.map((g, k) => '<section><h3>Grupo ' + g.n + '</h3><ul>' + L.filter(i => i._g === g.n).map(i => '<li><button type="button" data-v="ir" data-k="' + k + '" data-i="' + i.id + '" class="' + (cheio(i, a.r[i.id]) ? 'ok' : i.opc && !tem(i, a.r[i.id]) ? '' : 'falta') + '"><b>' + E(i.n) + '</b><span>' + est(i) + '</span></button></li>').join('') + '</ul></section>').join('')
      + '</div><p class="pv-p">Depois de entregares vês as respostas certas e já não as podes mudar.</p><div class="pv-b pv-pe"><button type="button" class="pxb1 s" data-v="g" data-k="' + P.g + '">Voltar às perguntas</button><button type="button" class="pxb1" data-v="corrige">Entregar a prova</button></div></div>', 'entregar');
  }
  function corrige() {
    const a = P.M.a, m = {}; itens(P.p).forEach(i => { if (i.tipo === 'esc') m[i.id] = acha(i, a.r[i.id]); });
    const u = { ts: Date.now(), seg: Math.round(a.seg), lim: a.lim, r: a.r, m }, T = total(P.p, u); P.M.u = u; P.M.f = [{ ts: u.ts, pts: T.t, seg: u.seg, lim: u.lim }].concat(P.M.f || []).slice(0, 30); delete P.M.a; guarda(P.p.id, P.M);
    // os itens fechados contam para o dia, como os outros exercícios, mas sem um som por cada um
    T.L.forEach(({ i, p }) => { if (i.tipo !== 'esc' && tem(i, u.r[i.id])) { const mc = i.tipo === 'mc'; try { XD.registar(P.d, { id: i.id, tipo: mc ? 'mc' : 'prova', enunciado: 'Prova simulada, Grupo ' + num(i) + ': ' + i.q, opcoes: mc ? i.op : null, certa: mc ? i.certa : null, resultado: 'Ver a correção da prova' }, p === i.pts, mc ? u.r[i.id] : '', true); } catch (e) { /* segue */ } } });
    nota(true);
  }

  /* ---------- 4. a correção ---------- */
  const sinal = (p, m) => p === m ? 'ok' : p ? 'meio' : 'mal';
  function resposta(i, r, M) {
    const linha = (t, c, pq, eu) => '<li class="' + c + '"><span class="pv-si" aria-hidden="true">' + (c === 'ok' ? pxIco('certo', 18) : c === 'mal' ? pxIco('fechar', 18) : '') + '</span><span><b>' + E(t) + '</b>' + (eu ? '<em>' + eu + '</em>' : '') + (pq ? '<small>' + E(pq) + '</small>' : '') + '</span></li>';
    if (i.tipo === 'mc') return '<ul class="pv-co">' + i.op.map((o, k) => linha(o, k === i.certa ? 'ok' : r === k ? 'mal' : '', i.porque[k], r === k ? 'A tua resposta' : k === i.certa ? 'A resposta certa' : '')).join('') + '</ul><p class="pv-ex">' + E(i.ex) + '</p>';
    if (i.tipo === 'sel') return '<ul class="pv-co">' + i.op.map((o, k) => { const eu = (r || []).includes(k), c = i.certa.includes(k); return linha(o, c ? 'ok' : eu ? 'mal' : '', i.porque[k], eu ? 'Escolheste esta' : c ? 'Faltou-te esta' : ''); }).join('') + '</ul><p class="pv-ex">' + E(i.ex) + '</p>';
    if (i.tipo === 'lac') return '<ul class="pv-co">' + i.op.map((o, k) => { const v = (r || [])[k], c = i.certa[k]; return linha('abcd'[k] + ') ' + o[c], v === c ? 'ok' : 'mal', v === c ? '' : v == null ? 'Deixaste este espaço por preencher.' : 'Escolheste «' + o[v] + '».', ''); }).join('') + '</ul><p class="pv-ex">' + E(i.ex) + '</p>';
    return '<div class="pv-es"><h4>A tua resposta</h4>' + (tem(i, r) ? '<p class="pv-tu">' + E(r).replace(/\n/g, '<br>') + '</p>' : '<p class="pv-tu vazia">Não respondeste.</p>') + '<h4>Uma resposta completa</h4><p class="pv-mo">' + E(i.modelo).replace(/\n/g, '<br>') + '</p><h4>O que conta na tua</h4><p class="pv-aj">Já vão marcadas as ideias que a PRONEX encontrou. Relê a tua resposta e corrige: marca o que lá está e tira o que não está. Os pontos mudam contigo.</p>'
      + i.partes.map((p, k) => '<fieldset class="pv-pt"><legend>' + E(p.nome) + '<small>' + (p.voc ? p.vale + ' pontos' : p.max > 1 ? p.vale + ' pontos por ideia, até ' + p.max : p.vale + ' pontos' + (p.ideias.some(x => !x.k.length) ? '. Isto só tu podes ver' : '')) + '</small></legend>' + (p.voc ? [{ i: 'Uso pelo menos ' + p.min + ' termos da disciplina, como «' + p.termos.slice(0, 3).join('», «') + '»' }] : p.ideias).map((x, n) => '<label><input type="checkbox" data-p="' + k + '" data-n="' + n + '" data-i="' + i.id + '"' + ((M[k] || [])[n] ? ' checked' : '') + '><span>' + E(x.i) + '</span></label>').join('') + '</fieldset>').join('') + '</div>';
  }
  const resumo = T => '<div class="pv-to"><b>' + T.t + '</b><span>pontos em 200</span><strong>' + V(T.t) + ' valores</strong></div><ul class="pv-ga">' + T.g.map(g => '<li><span>Grupo ' + g.n + '<small>' + E(g.t) + '</small></span><i style="--p:' + (g.m ? g.p / g.m : 0).toFixed(3) + '"></i><b>' + g.p + ' em ' + g.m + '</b></li>').join('') + '</ul>';
  const cab = (i, p, conta) => '<span class="pv-si ' + sinal(p, i.pts) + '" aria-hidden="true">' + pxIco(p ? 'certo' : 'fechar', 18) + '</span><span><b>Grupo ' + num(i) + '</b><small>' + (i.opc ? (conta ? 'Opcional, conta para a nota' : 'Opcional, não conta: tens dois melhores') : i.tipo === 'esc' ? 'Resposta escrita: confirma os pontos' : 'Corrigido') + '</small></span><b class="pv-pp">' + p + ' em ' + i.pts + '</b>';
  function nota(nova) {
    const u = P.M.u, T = total(P.p, u), boa = T.t >= 95;
    mostra('<div class="pv-gr pv-no"><div class="pv-pal">' + pxNex(boa ? 'vitoria>confiante' : 'explicar', 300, true, 'meio') + '</div><div class="pv-cx"><h2>O resultado da tua prova</h2><div data-res>' + resumo(T) + '</div><p>' + (u.lim ? (u.seg > u.lim ? 'Passaste ' + pl(Math.ceil((u.seg - u.lim) / 60), 'minuto', 'minutos') + ' do tempo.' : 'Demoraste ' + pl(Math.max(1, Math.round(u.seg / 60)), 'minuto', 'minutos') + ' dos ' + u.lim / 60 + '.') : 'Fizeste sem relógio.') + ' Nas respostas escritas, os pontos são uma estimativa: abre cada uma e confirma. Num exame, quem dá os pontos é um professor, com os critérios do IAVE.</p></div>'
      + '<h3 class="pv-t3">Item a item</h3><div class="pv-li">' + T.L.map(({ i, p }) => '<details data-d="' + i.id + '"><summary>' + cab(i, p, T.conta.has(i.id)) + '</summary><div class="pv-de"><p class="pv-q">' + E(i.q) + '</p>' + resposta(i, u.r[i.id], (u.m || {})[i.id] || []) + '</div></details>').join('') + '</div><div class="pv-b pv-pe"><button type="button" class="pxb1 s" data-v="inicio">Voltar ao início da prova</button><button type="button" class="pxb1" data-v="sair">Sair</button></div></div>', 'nota');
    if (nova) { pxSom(boa ? 'vitoria' : 'subir'); }
  }
  function marca(t) {
    const u = P.M.u, i = porId(t.dataset.i), k = +t.dataset.p, n = +t.dataset.n, M = u.m[i.id] = u.m[i.id] || i.partes.map(() => []); (M[k] = M[k] || [])[n] = t.checked; const T = total(P.p, u);
    P.c.querySelector('[data-res]').innerHTML = resumo(T); T.L.forEach(({ i: x, p }) => { if (x.opc || x.id === i.id) P.c.querySelector('[data-d="' + x.id + '"] summary').innerHTML = cab(x, p, T.conta.has(x.id)); });
    const f = (P.M.f || [])[0]; if (f && f.ts === u.ts) f.pts = T.t; guarda(P.p.id, P.M); diz('Grupo ' + num(i) + ': ' + pontos(i, u.r[i.id], M) + ' em ' + i.pts + '. Total: ' + T.t + ' pontos.', 2600);
  }

  /* ---------- toques ---------- */
  function clique(e) {
    const b = e.target.closest('[data-v]'); if (!b || !P) return; const v = b.dataset.v; if (v !== 'sair') pxSom('toque');
    if (v === 'sair') fecha(); else if (v === 'nova') comeca(b.dataset.lim); else if (v === 'segue') { P.g = P.M.a.g || 0; grupo(P.g); } else if (v === 'g') grupo(+b.dataset.k); else if (v === 'entregar') entregar(); else if (v === 'corrige') corrige(); else if (v === 'ver') nota(); else if (v === 'inicio') inicio();
    else if (v === 'larga') { if (b.dataset.sim) { delete P.M.a; guarda(P.p.id, P.M); inicio(); } else { b.dataset.sim = 1; b.textContent = 'Sim, apagar esta e começar outra'; diz('As respostas da prova a meio perdem-se. Toca outra vez para confirmares.'); } }
    else if (v === 'ir') { grupo(+b.dataset.k); const x = document.getElementById('it-' + b.dataset.i); if (x) { x.scrollIntoView({ block: 'start' }); const f = x.querySelector('input,select,textarea'); if (f) f.focus({ preventScroll: true }); } }
  }
  return { abrir, aberta: () => !!P, pontos, total, itens };
})();
