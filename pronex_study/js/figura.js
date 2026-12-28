/* Pronex_Study · figura.js (9.7): a imagem ou os números de um exercício.
     img:   { f, w, h, alt, leg }  ficheiro de comum/obras/, inteiro e nunca cortado. «alt» descreve sem dar a resposta; «leg» (autor, título e data) só aparece depois de responder.
     dados: { titulo, graf: 'barras' | 'linha' | '', un, cols, linhas }  um gráfico pequeno, com os mesmos números em tabela.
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
  // a imagem em grande: cabe inteira no ecrã; outro toque mostra-a ao dobro, para ver os pormenores
  function abre(b) {
    const im = b.querySelector('img'), leg = b.dataset.leg, d = document.createElement('dialog'); d.className = 'fg-dg'; d.setAttribute('aria-label', leg || im.alt);
    d.innerHTML = '<div class="fg-v"><img src="' + im.src + '" alt="' + E(im.alt) + '"></div><p>' + E(leg || im.alt) + '</p><div class="fg-bt"><button type="button" data-z aria-pressed="false">Aumentar</button><button type="button" data-f>Fechar</button></div>';
    const v = d.querySelector('.fg-v'), z = d.querySelector('[data-z]'), troca = () => { const g = v.classList.toggle('gr'); z.setAttribute('aria-pressed', g); z.textContent = g ? 'Ver inteira' : 'Aumentar'; if (g) { v.scrollLeft = (v.scrollWidth - v.clientWidth) / 2; v.scrollTop = (v.scrollHeight - v.clientHeight) / 2; } };
    z.onclick = v.onclick = troca; d.querySelector('[data-f]').onclick = () => d.close(); d.onclose = () => { d.remove(); if (b.isConnected) b.focus({ preventScroll: true }); }; document.body.appendChild(d); d.showModal(); d.querySelector('[data-f]').focus();
  }
  document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('.fg-i'); if (b && !b.classList.contains('sem')) abre(b); });
  // sem rede na primeira vez: em vez da imagem fica a descrição dela, que chega para responder a muitas perguntas
  document.addEventListener('error', e => { const i = e.target; if (!i || i.tagName !== 'IMG' || !i.closest || !i.closest('.fg-i')) return; const b = i.closest('.fg-i'); if (!i.dataset.outra) { i.dataset.outra = 1; setTimeout(() => { if (i.isConnected) i.src = i.src.split('?')[0]; }, 1500); return; } b.classList.add('sem'); b.disabled = true; b.innerHTML = '<span><b>A imagem não chegou.</b> O que ela mostra: ' + E(i.alt) + '</span>'; const f = b.parentElement.querySelector('figcaption'); if (f) f.textContent = 'Com ligação à internet, vês a imagem e ela fica guardada no aparelho.'; }, true);
  const le = e => { const s = e.target.closest && e.target.closest('.fg-s'); if (!s) return; const f = s.closest('.fg-d'), [cols, L, un] = JSON.parse(f.dataset.d), r = s.getBoundingClientRect(), [a, b] = s.dataset.x.split(',').map(Number), i = Math.max(0, Math.min(L.length - 1, Math.round(((e.clientX - r.left) / r.width * 360 - a) / (b - a || 1) * (L.length - 1)))); f.querySelector('.fg-o').textContent = L[i][0] + ': ' + L[i].slice(1).map((v, k) => (L[i].length > 2 ? cols[k + 1] + ' ' : '') + N(v) + un).join(' · '); s.querySelectorAll('circle').forEach((c, k) => c.classList.toggle('on', k % L.length === i)); };
  document.addEventListener('pointerdown', le); document.addEventListener('pointermove', e => { if (e.pointerType === 'mouse') le(e); });
  return { tem, html };
})();
