/* Pronex_Study · figura.js (9.7): a imagem ou os números de um exercício.
     img:   { f, w, h, alt, leg }  ficheiro de comum/obras/, inteiro e nunca cortado. «alt» descreve sem dar a resposta; «leg» (autor, título e data) só aparece depois de responder.
     dados: { titulo, graf: 'barras' | 'linha' | '', un, cols, linhas }  um gráfico pequeno, com os mesmos números em tabela.
     z:     [ids]  (9.9) as opções são zonas da figura, pela ordem de «opcoes»: toca-se numa, muda-se à vontade e responde-se. Onde fica cada zona está em «zonas», no fim do ficheiro da matéria (feitas por comum/_fabrico/zonas.py):
            { o: onde fica, para quem não vê; c: [x, y] do número; d: contorno em que se toca; l: [x, y] onde acaba a linha que liga o número à zona, quando ele fica ao lado }.
     depois: { f, w, h, alt, leg }  o desenho certo ou completo, que só se vê na explicação.
   Uma pergunta de um texto herda a imagem e os números do texto (flat, em disciplinas.js). A origem das imagens está em comum/obras/ORIGEM.md. */
const FIG = (() => {
  'use strict';
  const E = s => esc(String(s == null ? '' : s)), N = v => typeof v === 'number' ? String(v).replace('.', ',').replace('-', '−') : String(v == null ? '' : v), BASE = '../comum/obras/', U = d => d.un === '%' ? ' %' : d.un ? ' ' + d.un : '';
  const tem = it => !!(it && (it.img || it.dados));
  function imagem(g, visto) {
    return '<figure class="fg"><button type="button" class="fg-i" data-fg="' + E(g.f) + '" data-leg="' + E(visto && g.leg || '') + '"><img src="' + BASE + E(g.f) + '" width="' + g.w + '" height="' + g.h + '" alt="' + E(g.alt) + '" decoding="async"><span class="pxsr">Ver maior</span></button><figcaption>' + (visto && g.leg ? E(g.leg) : 'Toca na imagem para a veres maior.') + '</figcaption></figure>';
  }
  // com duas casas decimais numa coluna, todas levam duas (0,60 e 0,86)
  const casas = d => d.cols.map((c, k) => d.linhas.some(l => typeof l[k] === 'number' && /\.\d\d$/.test(l[k])) ? 2 : -1), V2 = (v, n) => typeof v === 'number' && n === 2 ? N(v.toFixed(2)).replace('.', ',').replace('-', '−') : N(v);
  const tabela = d => '<div class="fg-tb" tabindex="0" role="region" aria-label="' + E(d.titulo) + '"><table><thead><tr>' + d.cols.map(c => '<th scope="col">' + E(c) + '</th>').join('') + '</tr></thead><tbody>' + d.linhas.map(l => '<tr>' + l.map((v, i) => i ? '<td>' + E(V2(v, casas(d)[i])) + '</td>' : '<th scope="row">' + E(v) + '</th>').join('') + '</tr>').join('') + '</tbody></table></div>';
  function barras(d) {
    const V = d.linhas.map(l => l[1]), lo = Math.min(0, ...V), hi = Math.max(0, ...V), T = hi - lo || 1, p = x => (100 * x / T).toFixed(2) + '%';
    return '<div class="fg-bs" aria-hidden="true">' + d.linhas.map(l => '<span class="fg-n">' + E(l[0]) + '</span><span class="fg-b" style="--z:' + p(-lo) + '"><i' + (l[1] < 0 ? ' class="neg"' : '') + ' style="left:' + p(Math.min(l[1], 0) - lo) + ';width:' + p(Math.abs(l[1])) + '"></i></span><b>' + E(V2(l[1], casas(d)[1]) + U(d)) + '</b>').join('') + '</div>';
  }
  const passo = m => { const e = Math.pow(10, Math.floor(Math.log10(m))), k = m / e; return (k <= 1 ? .25 : k <= 2 ? .5 : k <= 5 ? 1 : 2) * e; };
  function linha(d) {
    const S = d.cols.slice(1), L = d.linhas, mx = Math.max(...L.flatMap(l => l.slice(1))), st = passo(mx), top = Math.ceil(mx / st) * st, W = 360, H = 210, x0 = 34, x1 = W - 14, y0 = 14, y1 = H - 30, X = i => x0 + 24 + (x1 - x0 - 48) * i / Math.max(1, L.length - 1), Y = v => y1 - (y1 - y0) * v / top, salta = Math.ceil(L.length / 7);
    let g = ''; for (let v = 0; v <= top + 1e-9; v += st) g += '<line x1="' + x0 + '" x2="' + x1 + '" y1="' + Y(v) + '" y2="' + Y(v) + '" class="' + (v ? 'fg-g' : 'fg-0') + '"/><text x="' + (x0 - 6) + '" y="' + (Y(v) + 4) + '" text-anchor="end">' + N(+v.toFixed(2)) + '</text>';
    L.forEach((l, i) => { if (i % salta === 0) g += '<text x="' + X(i) + '" y="' + (H - 10) + '" text-anchor="middle">' + E(l[0]) + '</text>'; });
    S.forEach((s, k) => { g += '<path class="fg-l s' + k + '" d="' + L.map((l, i) => (i ? 'L' : 'M') + X(i).toFixed(1) + ' ' + Y(l[k + 1]).toFixed(1)).join('') + '"/>' + L.map((l, i) => '<circle class="s' + k + '" cx="' + X(i).toFixed(1) + '" cy="' + Y(l[k + 1]).toFixed(1) + '" r="4.5"/>').join(''); });
    return (S.length > 1 ? '<p class="fg-lg">' + S.map((s, k) => '<span><i class="s' + k + '"></i>' + E(s) + '</span>').join('') + '</p>' : '') + '<svg class="fg-s" viewBox="0 0 ' + W + ' ' + H + '" aria-hidden="true" data-x="' + X(0) + ',' + X(L.length - 1) + '" data-n="' + L.length + '">' + g + '</svg><p class="fg-o" aria-hidden="true">Toca num ponto para leres o valor. Em baixo: ' + E(d.cols[0].toLowerCase()) + '.</p>';
  }
  function numeros(d) {
    const g = d.graf === 'barras' ? barras(d) : d.graf === 'linha' ? linha(d) : '';
    return '<figure class="fg fg-d" data-d="' + E(JSON.stringify([d.cols, d.linhas, U(d)])) + '"><figcaption>' + E(d.titulo) + '</figcaption>' + g + (g ? '<details class="fg-t"><summary>Ver os números em tabela</summary>' + tabela(d) + '</details>' : tabela(d)) + '</figure>';
  }
  const html = (it, visto) => (it.img ? imagem(it.img, visto) : '') + (it.dados ? numeros(it.dados) : '');
  /* ---------- 9.9: tocar na zona certa ----------
     Os números são botões a sério (dedo, rato, teclado e leitor de ecrã); tocar na própria zona também a escolhe. Os nomes só aparecem depois de responder. */
  function toque(it, o) {
    const g = it.img, Z = it.zonas, r = o.r, ve = r && !o.exame, st = k => ve ? (k === it.certa ? ' ok' : r.ans === k ? ' bad' : '') : (r ? r.ans : o.sel) === k ? ' on' : o.risca === k ? ' risca' : '', P = (x, t) => (100 * x / t).toFixed(2) + '%';
    const svg = '<svg viewBox="0 0 ' + g.w + ' ' + g.h + '" aria-hidden="true">' + Z.map((z, k) => '<path class="zn-z' + st(k) + '" data-zp="' + k + '" d="' + E(z.d) + '"/>').join('') + Z.map(z => z.l ? '<path class="zn-l" d="M' + z.c.join(' ') + 'L' + z.l.join(' ') + '"/><circle class="zn-p" cx="' + z.l[0] + '" cy="' + z.l[1] + '" r="' + (g.w / 130).toFixed(1) + '"/>' : '').join('') + '</svg>';
    return '<figure class="fg zn-f' + (ve ? ' zn-r' : '') + '"><div class="zn' + (/\.svg$|^bl-/.test(g.f) ? ' zn-d' : '') + '" style="--p:' + (g.w / g.h).toFixed(4) + '"><img src="' + BASE + E(g.f) + '" width="' + g.w + '" height="' + g.h + '" alt="' + E(g.alt) + '" decoding="async">' + svg
      + Z.map((z, k) => '<button type="button" class="zn-b' + st(k) + '" data-zn="' + k + '" style="left:' + P(z.c[0], g.w) + ';top:' + P(z.c[1], g.h) + '" aria-label="Zona ' + (k + 1) + ': ' + E(ve ? it.opcoes[k] + (k === it.certa ? ' (certa)' : r.ans === k ? ' (a tua escolha)' : '') : z.o) + '"' + (r ? ' disabled' : ' aria-pressed="' + (o.sel === k) + '"') + '>' + (k + 1) + '</button>').join('') + '</div>'
      + '<figcaption><span>' + (ve ? E(g.leg || '') : r ? '' : 'Toca numa zona ou no número dela. Podes mudar antes de responder.') + '</span><button type="button" class="fg-i zn-g" data-src="' + BASE + E(g.f) + '" data-alt="' + E(g.alt) + '" data-leg="' + E(ve && g.leg || '') + '">Ver maior</button></figcaption></figure>';
  }
  // os nomes de todas as zonas, por baixo da correção: assim a figura marcada e o porquê veem-se juntos
  const nomes = (it, r) => '<section class="zn-s"><h3>O que está em cada número</h3><ol class="zn-n">' + it.opcoes.map((t, k) => '<li class="' + (k === it.certa ? 'ok' : r.ans === k ? 'bad' : '') + '"><b>' + (k + 1) + '</b><span>' + E(t) + (k === it.certa ? ' <em>Certa</em>' : r.ans === k ? ' <em>A tua escolha</em>' : '') + '</span></li>').join('') + '</ol></section>';
  // escolher uma zona sem desenhar o ecrã outra vez; o botão Responder passa a ver-se sempre, em baixo
  function escolhe(el, k) { el.querySelectorAll('.zn-b').forEach(b => { const e = +b.dataset.zn === k; b.classList.toggle('on', e); b.setAttribute('aria-pressed', e); }); el.querySelectorAll('.zn-z').forEach(z => z.classList.toggle('on', +z.dataset.zp === k)); const n = el.querySelector('.xdnav'); if (n) n.classList.add('xdfix', 'zn-v'); document.querySelectorAll('.toast').forEach(t => { if (/^Toca primeiro/.test(t.textContent)) t.remove(); }); }
  // a imagem em grande: cabe inteira no ecrã; outro toque mostra-a ao dobro, para ver os pormenores
  function abre(b) {
    const im = b.querySelector('img') || { src: b.dataset.src, alt: b.dataset.alt }, leg = b.dataset.leg, d = document.createElement('dialog'); d.className = 'fg-dg'; d.setAttribute('aria-label', leg || im.alt);
    d.innerHTML = '<div class="fg-v"><img src="' + im.src + '" alt="' + E(im.alt) + '"></div><p>' + E(leg || im.alt) + '</p><div class="fg-bt"><button type="button" data-z aria-pressed="false">Aumentar</button><button type="button" data-f>Fechar</button></div>';
    const v = d.querySelector('.fg-v'), z = d.querySelector('[data-z]'), troca = () => { const g = v.classList.toggle('gr'); z.setAttribute('aria-pressed', g); z.textContent = g ? 'Ver inteira' : 'Aumentar'; if (g) { v.scrollLeft = (v.scrollWidth - v.clientWidth) / 2; v.scrollTop = (v.scrollHeight - v.clientHeight) / 2; } };
    z.onclick = v.onclick = troca; d.querySelector('[data-f]').onclick = () => d.close(); d.onclose = () => { d.remove(); if (b.isConnected) b.focus({ preventScroll: true }); }; document.body.appendChild(d); d.showModal(); d.querySelector('[data-f]').focus();
  }
  document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('.fg-i'); if (b && !b.classList.contains('sem')) abre(b); });
  // sem rede na primeira vez: em vez da imagem fica a descrição dela, que chega para responder a muitas perguntas
  document.addEventListener('error', e => { const i = e.target; if (!i || i.tagName !== 'IMG' || !i.closest || !i.closest('.fg-i')) return; const b = i.closest('.fg-i'); if (!i.dataset.outra) { i.dataset.outra = 1; setTimeout(() => { if (i.isConnected) i.src = i.src.split('?')[0]; }, 1500); return; } b.classList.add('sem'); b.disabled = true; b.innerHTML = '<span><b>A imagem não chegou.</b> O que ela mostra: ' + E(i.alt) + '</span>'; const f = b.parentElement.querySelector('figcaption'); if (f) f.textContent = 'Com ligação à internet, vês a imagem e ela fica guardada no aparelho.'; }, true);
  // a figura de tocar, sem rede: ficam os números, cada um com o sítio onde está a zona
  document.addEventListener('error', e => { const i = e.target, c = i && i.tagName === 'IMG' && i.parentElement; if (!c || !c.classList.contains('zn')) return; if (!i.dataset.outra) { i.dataset.outra = 1; setTimeout(() => { if (i.isConnected) i.src = i.src.split('?')[0]; }, 1500); return; } c.classList.add('sem'); c.querySelectorAll('.zn-b').forEach(b => { b.textContent = b.getAttribute('aria-label'); }); const p = document.createElement('p'); p.innerHTML = '<b>A figura não chegou.</b> O que ela mostra: ' + E(i.alt); c.prepend(p); }, true);
  const le = e => { const s = e.target.closest && e.target.closest('.fg-s'); if (!s) return; const f = s.closest('.fg-d'), [cols, L, un] = JSON.parse(f.dataset.d), r = s.getBoundingClientRect(), [a, b] = s.dataset.x.split(',').map(Number), i = Math.max(0, Math.min(L.length - 1, Math.round(((e.clientX - r.left) / r.width * 360 - a) / (b - a || 1) * (L.length - 1)))); f.querySelector('.fg-o').textContent = L[i][0] + ': ' + L[i].slice(1).map((v, k) => (L[i].length > 2 ? cols[k + 1] + ' ' : '') + N(v) + un).join(' · '); s.querySelectorAll('circle').forEach((c, k) => c.classList.toggle('on', k % L.length === i)); };
  document.addEventListener('pointerdown', le); document.addEventListener('pointermove', e => { if (e.pointerType === 'mouse') le(e); });
  return { tem, html, toque, nomes, escolhe };
})();
