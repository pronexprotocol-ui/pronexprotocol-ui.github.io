/* Pronex_Study · instr/falar.js (9.6) — treinar a falar inglês: ouve-se o modelo, grava-se a própria voz e comparam-se as duas.
   A gravação fica só na memória desta janela: não sai do aparelho, não se guarda e desaparece ao fechar. Não há nota automática: a pessoa confere com uma lista curta.
   As frases e os temas foram escritos para a PRONEX. Os temas seguem a parte oral do exame 550 (falar sozinho e em interação). */
window.INSTR_F.falar = (el, E) => {
  'use strict';
  const G = {
    sons: ['Sons difíceis', 'Frases curtas com os sons que mais custam a quem fala português.', [
      ['I think the third one is theirs.', 'th: a ponta da língua entre os dentes. Não é «s» nem «d».'],
      ['She leaves at six and lives in Leeds.', 'leave tem um i longo; live tem um i curto.'],
      ['He hopes his house has hot water.', 'O h ouve-se sempre, como um sopro.'],
      ['I walked home and watched a film.', 'walked e watched acabam em «t», sem juntar uma sílaba.'],
      ['We wanted to go, so we waited.', 'wanted e waited acabam em «id»: ganham uma sílaba.'],
      ['A sheep is not a ship.', 'sheep: i longo. ship: i curto.']] ],
    dia: ['Conversa do dia a dia', 'O que se diz numa conversa, com o ritmo certo.', [
      ['Sorry, could you say that again, please?', 'Pedir para repetir é normal, e conta a teu favor.'],
      ['I am not sure, but I think it depends.', 'Ganhas tempo para pensar sem ficares calado.'],
      ['That is a good point, but I see it differently.', 'Discordar com educação.'],
      ['What about you? Do you feel the same?', 'Devolver a pergunta mantém a conversa viva.'],
      ['Let me give you an example.', 'Um exemplo vale mais do que uma frase vaga.'],
      ['I have never been there, but I would love to go.', 'Present perfect para a experiência e would para o desejo.']] ],
    minuto: ['Falar um minuto', 'Pensa trinta segundos, grava um minuto e ouve-te.', [
      ['Talk about a place that is important to you.', 'Onde é, como é, com quem vais e porque te importa.'],
      ['Should schools ban mobile phones? Give your opinion.', 'Opinião, duas razões, um exemplo e o outro lado.'],
      ['Describe a job you would like to have.', 'O que se faz, o que é preciso saber e porque te atrai.'],
      ['How can young people help the environment?', 'Dá duas ideias concretas, do teu dia a dia.'],
      ['Talk about a tradition from your region.', 'Quando é, o que se faz, o que se come e o que sentes.'],
      ['Is it better to travel alone or with friends?', 'Compara as duas maneiras e escolhe uma no fim.']] ] };
  let g = 'sons', i = 0, grav = null, partes = [], url = '', leitor = null, rel = 0, pediu = false; const pode = !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia && window.MediaRecorder);
  const larga = () => { clearInterval(rel); if (grav && grav.state === 'recording') grav.stop(); if (leitor) { leitor.pause(); leitor = null; } if (url) { URL.revokeObjectURL(url); url = ''; } };
  function pinta() {
    const [, sobre, L] = G[g], [frase, dica] = L[i], minuto = g === 'minuto';
    el.innerHTML = '<div class="ins-f" role="group" aria-label="O que treinar">' + Object.keys(G).map(k => '<button type="button" data-g="' + k + '" aria-pressed="' + (k === g) + '">' + G[k][0] + '</button>').join('') + '</div><p class="muted">' + sobre + '</p>'
      + '<div class="fal-c"><small>' + (i + 1) + ' de ' + L.length + '</small><b lang="en" data-lingua="en">' + E(frase) + '</b><p>' + E(dica) + '</p></div>'
      + '<div class="ins-b fal-b"><button type="button" data-a="modelo">' + pxIco('som', 20) + (minuto ? 'Ouvir a pergunta' : 'Ouvir o modelo') + '</button><button type="button" class="ins-pr" data-a="gravar"' + (pode ? '' : ' hidden') + '>' + pxIco('tocar', 20) + '<span>' + (url ? 'Gravar outra vez' : 'Gravar a minha voz') + '</span></button><button type="button" data-a="ouvir"' + (url ? '' : ' hidden') + '>' + pxIco('auscultadores', 20) + 'Ouvir-me</button></div>'
      + '<p class="fal-e" role="status">' + (pode ? (url ? 'Ouve o modelo e a tua voz, uma a seguir à outra.' : 'A gravação fica só nesta janela. Não é enviada nem guardada.') : 'Este navegador não deixa gravar. Podes ouvir o modelo e repetir em voz alta.') + '</p>'
      + (url ? '<fieldset class="fal-l"><legend>Confere tu</legend>' + (minuto ? ['Falei durante perto de um minuto', 'Dei pelo menos uma razão e um exemplo', 'Liguei as ideias: because, but, for example', 'Voltei atrás quando me enganei, sem parar'] : ['Percebe-se cada palavra', 'O som difícil saiu como no modelo', 'As palavras importantes ouvem-se mais fortes', 'Falei ao mesmo ritmo do modelo']).map(x => '<label class="chk"><input type="checkbox">' + x + '</label>').join('') + '</fieldset>' : '')
      + '<div class="ins-b"><button type="button" data-a="antes"' + (i ? '' : ' hidden') + '>Anterior</button><button type="button" data-a="depois"' + (i < L.length - 1 ? '' : ' hidden') + '>Seguinte</button></div>';
    el.querySelectorAll('[data-g]').forEach(b => b.onclick = () => { larga(); g = b.dataset.g; i = 0; pinta(); });
    const q = a => el.querySelector('[data-a=' + a + ']'), diz = t => { el.querySelector('.fal-e').textContent = t; };
    q('modelo').onclick = () => { if (leitor) leitor.pause(); pxFalar(frase, 'en-GB', null, () => diz('Este aparelho não consegue ler em voz alta.')); };
    q('antes').onclick = () => { larga(); i--; pinta(); }; q('depois').onclick = () => { larga(); i++; pinta(); };
    q('ouvir').onclick = () => { pxCalar(); if (leitor) leitor.pause(); leitor = new Audio(url); leitor.play().catch(() => diz('Não foi possível tocar a gravação. Grava outra vez.')); };
    q('gravar').onclick = () => {
      if (grav && grav.state === 'recording') { grav.stop(); return; } if (pediu) return; pediu = true; pxCalar(); if (leitor) leitor.pause(); diz('À espera de que deixes usar o microfone.');
      navigator.mediaDevices.getUserMedia({ audio: true }).then(fio => {
        pediu = false; if (!el.isConnected) { fio.getTracks().forEach(t => t.stop()); return; }
        partes = []; grav = new MediaRecorder(fio); const t0 = Date.now(), max = minuto ? 75 : 20, rot = el.querySelector('[data-a=gravar] span'); rot.textContent = 'Parar'; el.querySelector('[data-a=gravar]').classList.add('grava');
        const conta = () => { const s = Math.floor((Date.now() - t0) / 1000); if (!el.isConnected || s >= max) { if (grav.state === 'recording') grav.stop(); return; } diz('A gravar: ' + s + ' s' + (minuto ? ' de 60' : '') + '. Carrega em Parar quando acabares.'); }; conta(); rel = setInterval(conta, 500);
        grav.ondataavailable = e => { if (e.data.size) partes.push(e.data); };
        grav.onstop = () => { clearInterval(rel); fio.getTracks().forEach(t => t.stop()); if (!el.isConnected) return; if (url) URL.revokeObjectURL(url); url = partes.length ? URL.createObjectURL(new Blob(partes, { type: grav.mimeType })) : ''; pinta(); };
        grav.start();
      }).catch(e => { pediu = false; diz(e && e.name === 'NotAllowedError' ? 'O microfone está bloqueado para a PRONEX. Podes ligá-lo nas definições do navegador, ou só repetir em voz alta.' : 'Não encontrei um microfone neste aparelho.'); });
    };
  }
  pinta(); new MutationObserver((_, o) => { if (!el.isConnected) { larga(); pxCalar(); o.disconnect(); } }).observe(document.body, { childList: true, subtree: true });
};
