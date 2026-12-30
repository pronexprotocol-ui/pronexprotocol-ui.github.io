/* PRONEX · os esquemas das aulas (9.10)
   Cada aula pode ter um esquema: a matéria desenhada, com poucas palavras. Escreve-se em _aulas/esquemas/<disciplina>.txt e o gerar.mjs junta-o à aula (campo g).
   É texto a sério (lê-se, ouve-se e amplia-se), nunca uma imagem. «Tapar os nomes» serve para treinar: a pessoa tenta lembrar-se e toca para confirmar.
     g = { t: forma, h: título, m: 1 (letra de código), i: linhas, r: remate }      a forma de cada linha está em _aulas/LEIA-ME.md */
window.ESQ = (() => {
  // um número não se separa da unidade nem do sinal que o antecede, e «mede-se» não se parte ao meio (9.11)
  const junta = s => s.replace(/(\d) (?=[€%])/g, '$1\u00a0').replace(/(?<![\p{L}\d])([1-3]?\p{Lu}\p{Ll}{1,2}) (?=\d)/gu, '$1\u00a0').replace(/([÷×=≤≥<>−+]|&lt;|&gt;) (?=[\d(])/g, '$1\u00a0').replace(/(?<![\p{L}-])\p{L}{2,9}-(?:se|me|te|nos|lhes?|lh[oa]s?|[oa]s?|l[oa]s?|n[oa]s?)(?![\p{L}-])/gu, '<span class="es-j">$&</span>');
  const T = s => esc(s).split(/`([^`]+)`/).map((x, k) => k % 2 ? '<code>' + x + '</code>' : junta(x)).join(''), dp = '<i class="pxsr">: </i>';
  const nota = n => n ? '<span class="es-t">' + dp + T(n) + '</span>' : '';
  // o nome só se pode tapar quando fica outra pista à vista
  const nome = (n, pista, m) => '<b class="es-n' + (pista ? ' es-k' : '') + '">' + (m ? '<code>' + esc(n) + '</code>' : T(n)) + '</b>';
  const caixa = (x, m, cl) => '<div class="es-c' + (cl ? ' ' + cl : '') + '">' + nome(x[0], x[1], m) + nota(x[1]) + '</div>';
  const F = {
    fluxo: g => '<ol class="es-fl n' + g.i.length + '">' + g.i.map(x => '<li>' + caixa(x, g.m, x[2] ? 'f-' + x[2] : '') + '</li>').join('') + '</ol>',
    ciclo: g => '<div class="es-ci">' + F.fluxo(g) + '<p class="es-vo">E recomeça</p></div>',
    soma: g => '<ul class="es-so">' + g.i.map((x, k) => '<li' + (k === g.i.length - 1 ? ' class="tot"' : '') + '><i class="es-s" aria-hidden="true">' + (k === g.i.length - 1 ? '=' : k ? '+' : '') + '</i>' + caixa(x, g.m) + '</li>').join('') + '</ul>',
    arvore: g => '<div class="es-ar"><div class="es-c raiz">' + nome(g.i[0][0], '', g.m) + nota(g.i[0][1]) + '</div><ul class="n' + g.i[0][2].length + (g.i[0][2].some(r => r[2].length) ? ' fundo' : '') + '">' + g.i[0][2].map(r => '<li>' + caixa(r, g.m) + (r[2].length ? '<ul>' + r[2].map(f => '<li>' + caixa(f, g.m) + '</li>').join('') + '</ul>' : '') + '</li>').join('') + '</ul></div>',
    lados: g => '<table class="es-la"><thead><tr>' + g.i[0].map(c => '<th scope="col">' + (g.m ? '<code>' + esc(c) + '</code>' : T(c)) + '</th>').join('') + '</tr></thead><tbody>' + g.i.slice(1).map(l => '<tr>' + l.map(c => '<td>' + T(c) + '</td>').join('') + '</tr>').join('') + '</tbody></table>',
    cruz: g => '<table class="es-cr"><thead><tr><td></td>' + g.i[0].map(c => '<th scope="col">' + T(c) + '</th>').join('') + '</tr></thead><tbody>' + [0, 1].map(k => '<tr><th scope="row"><span>' + T(g.i[1][k]) + '</span></th>' + [0, 1].map(j => '<td>' + nome(g.i[2 + k * 2 + j][0], g.i[2 + k * 2 + j][1]) + nota(g.i[2 + k * 2 + j][1]) + '</td>').join('') + '</tr>').join('') + '</tbody></table>',
    linha: g => '<ol class="es-li">' + g.i.map(x => '<li><time>' + T(x[0]) + '</time>' + caixa([x[1], x[2] || ''], g.m) + '</li>').join('') + '</ol>',
    escala: g => '<div class="es-es"><p>' + T(g.i[0][0]) + '</p><ol>' + g.i.slice(1).map(x => '<li>' + caixa(x, g.m) + '</li>').join('') + '</ol><p>' + T(g.i[0][1]) + '</p></div>',
    camadas: g => '<ol class="es-ca">' + g.i.map((x, k) => '<li style="--k:' + (g.i.length > 1 ? k / (g.i.length - 1) : 1).toFixed(3) + '">' + caixa(x, g.m) + '</li>').join('') + '</ol>',
    estratos: g => '<ol class="es-ca reta">' + g.i.map(x => '<li>' + caixa(x, g.m) + '</li>').join('') + '</ol>',
    dentro: g => g.i.reduceRight((d, x, k) => '<div class="es-de" style="--k:' + k + '">' + caixa(x, g.m) + d + '</div>', ''),
    frase: g => '<ol class="es-fr">' + g.i.map(x => '<li' + (x[1] ? '' : ' class="so"') + '><span class="es-p">' + (g.m ? '<code>' + esc(x[0]) + '</code>' : T(x[0])) + '</span>' + (x[1] ? dp + '<b class="es-n es-k">' + T(x[1]) + '</b>' : '') + '</li>').join('') + '</ol>'
  };
  function html(g) {
    if (!g || !F[g.t]) return ''; const d = F[g.t](g), k = (d.match(/ es-k"/g) || []).length;
    return '<section class="au-esq" data-esq><h2>' + T(g.h) + '</h2>' + d + (g.r ? '<p class="es-r">' + T(g.r) + '</p>' : '') + (k > 2 ? '<div class="es-b"><button type="button" class="au-liga" data-tapa aria-pressed="false">Tapar os nomes</button><span role="status"></span></div>' : '') + '</section>';
  }
  // tapar os nomes: cada um passa a um botão; tocar mostra-o
  document.addEventListener('click', e => {
    const b = e.target.closest && e.target.closest('[data-tapa],.es-tp'); if (!b) return; const s = b.closest('[data-esq]'), N = [...s.querySelectorAll('.es-k')], bt = s.querySelector('[data-tapa]'), est = s.querySelector('[role=status]');
    const ve = n => { n.hidden = false; const t = n.previousElementSibling; if (t && t.classList.contains('es-tp')) t.remove(); }, conta = () => { const f = N.filter(n => n.hidden).length; est.textContent = f ? 'Faltam ' + f + '. Diz o nome antes de tocar.' : 'Já viste todos.'; if (!f) { bt.textContent = 'Tapar outra vez'; bt.setAttribute('aria-pressed', 'false'); } };
    if (b === bt) { if (N.some(n => n.hidden)) { N.forEach(ve); bt.textContent = 'Tapar os nomes'; bt.setAttribute('aria-pressed', 'false'); est.textContent = ''; return; }
      N.forEach((n, i) => { const t = document.createElement('button'); t.type = 'button'; t.className = 'es-tp'; t.style.setProperty('--w', Math.max(3, Math.min(14, n.textContent.length)) + 'ch'); t.setAttribute('aria-label', 'Nome ' + (i + 1) + ' tapado. Toca para o ver'); t.textContent = '?'; n.before(t); n.hidden = true; }); bt.textContent = 'Mostrar os nomes'; bt.setAttribute('aria-pressed', 'true'); conta(); return; }
    const n = b.nextElementSibling; ve(n); n.classList.add('es-v'); n.tabIndex = -1; n.focus({ preventScroll: true }); if (typeof pxSom === 'function') pxSom('toque'); conta();
  });
  return { html };
})();
