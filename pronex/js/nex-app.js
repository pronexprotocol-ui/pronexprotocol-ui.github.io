/* PRONEX · nex-app.js (9.0) — o que o Nex sabe para além da matéria.
     1. tudo sobre a app: cada resposta tem uma ou duas frases e, quando dá, o botão que leva ao sítio;
     2. coisas rápidas: horas, data, contas de cabeça, conversões;
     3. cultura geral: um resumo da Wikipédia em português (só a palavra pesquisada sai do aparelho; não é um modelo de IA).
   Para juntar uma resposta: acrescentar uma linha em APP. A primeira expressão que bater certo é a que responde. */
const NEXAPP = (() => {
  'use strict';
  const nrm = s => String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\s+/g, ' ').trim();
  // «como mudo», «como troco»… contam como o verbo no infinitivo
  const VB = { mudo: 'mudar', muda: 'mudar', troco: 'trocar', apago: 'apagar', elimino: 'eliminar', ganho: 'ganhar', falo: 'falar', ponho: 'por', meto: 'meter', escolho: 'escolher', saio: 'sair', marco: 'marcar', convido: 'convidar', partilho: 'partilhar', envio: 'enviar', mando: 'mandar', edito: 'editar', pergunto: 'perguntar', revejo: 'rever', ouco: 'ouvir', peco: 'pedir', desafio: 'desafiar', faco: 'fazer' }, verbos = q => q.replace(/\b[a-z]+\b/g, w => Object.prototype.hasOwnProperty.call(VB, w) ? VB[w] : w);
  const ir = (t, v) => ({ t, a: 'ir', v }), lig = (t, u) => ({ t, a: 'lig', u });
  const APP = [
    [/(o que|que) (e|es|faz|fazes|sabes)( a| tu| o)?( fazer| nex)?\??$|quem es( tu)?|ajuda-?me$|para que serves/, 'Sou o Nex. Explico a matéria, faço-te perguntas, digo o que estudar hoje e mostro onde está cada coisa na app.'],
    [/o que e (a )?pronex|para que serve (a )?(pronex|app)/, 'A PRONEX junta três coisas numa app: estudar, pedir ou fazer trabalhos e falar com outras pessoas. É de graça.'],
    [/quem (fez|criou|e o dono|desenvolveu).*(pronex|app|isto)|dono da (app|pronex)/, 'Foi o João Paiva, o Kaizer. A PRONEX também é a marca dele de sites e modelação 3D.', [lig('Sobre a PRONEX', '../sobre.html')]],
    [/(quanto custa|preco|orcamento).*(site|logotipo|marca|3d|modelo)|fazer (um |o meu )?site/, 'Um cartão digital custa 120 €, uma página única 290 € e um site profissional 390 €. Em quatro perguntas tens o preço certo.', [lig('Pedir orçamento', '../orcamento.html')]],
    [/(quanto custa|e gratis|e gratuit|paga-?se|e pago|preco da app|assinatura|subscri)/, 'A app é de graça, sem anúncios e sem compras. Só se paga um site ou um modelo 3D feito pela PRONEX.', [lig('Preços dos sites', '../servicos.html')]],
    [/(instal|descarreg|baixar|play store|app store|no telemovel|no ecra principal)/, 'No Android, abre o menu e toca em Instalar a app. No iPhone, abre no Safari, toca em Partilhar e depois em Adicionar ao ecrã principal.', [lig('Ver como se instala', '../study.html#instalar')]],
    [/(sem (internet|rede|net|wifi)|offline)/, 'Funciona. As matérias que já abriste ficam guardadas no aparelho. O que fizeres segue para a tua conta quando a internet voltar.'],
    [/(mudar|trocar|escolher|outra).*(materia|disciplina)|(materia|disciplina).*(mudar|trocar)/, 'Em Hoje, toca em Mudar e escolhe a matéria. O que já fizeste nas outras fica guardado.', [{ t: 'Mudar de matéria', a: 'foco' }]],
    [/(que|quais|quantas).*(materias|disciplinas)/, 'Há dez: Matemática, Filosofia, Português, Inglês, Desenho A, EMR (evangélica), Modelação 3D, Python, Psicologia e História da Cultura e das Artes.', [ir('Ver as matérias', 'study')]],
    [/(modo|tema) (claro|escuro)|fundo (claro|branco|escuro|preto)|(mudar|trocar) (a cor|o tema)/, 'Toca no sol, na barra de cima. No telemóvel está dentro do menu.', [{ t: 'Mudar agora', a: 'tema' }]],
    [/(letra|texto) (maior|grande|pequen)|aumentar.*letra|dislexia|contraste/, 'Está em Perfil, Definições, Acessibilidade: letra maior, mais contraste e menos movimento.', [{ t: 'Abrir as definições', a: 'defs' }]],
    [/\bavatar|(foto|fotografia|imagem) (de|do) perfil|(mudar|trocar|por|meter) (a|de|o|uma) (foto|imagem)/, 'Em Perfil, Editar. Podes pôr uma fotografia ou escolher um dos avatares.', [{ t: 'Escolher avatar', a: 'edit' }]],
    [/(mudar|trocar) (o |de |a )?(meu |minha )?(nome|curso|escola)|editar.*perfil/, 'Em Perfil, Editar.', [{ t: 'Editar o perfil', a: 'edit' }]],
    [/(apagar|eliminar|encerrar|fechar).*(conta|dados)/, 'Em Perfil, Conta, no fim da página. Pede confirmação, e depois já não se recupera.', [{ t: 'Abrir a conta', a: 'conta' }]],
    [/(sair|terminar) (da |a )?(conta|sessao)|logout/, 'Em Perfil, Conta, Sair. O teu progresso fica na conta.', [{ t: 'Abrir a conta', a: 'conta' }]],
    [/(perdi|perco|perder|apag|onde (esta|estao)|guard|copia|backup).*(progresso|dados|registos|exercicios|historico)/, 'O que fazes fica no aparelho e na tua conta, e antes de cada versão nova guarda-se uma cópia. Estão em Perfil, Definições, Os meus registos.', [{ t: 'Abrir as definições', a: 'defs' }]],
    [/(privacidade|quem ve|meus dados|segur(o|anca)|rgpd)/, 'Os outros só veem o teu perfil público. O histórico é só teu, e podes apagar tudo quando quiseres.', [lig('Privacidade', '../privacidade.html')]],
    [/(palavra-?passe|password|senha)|entrar na (minha )?conta|(nao consigo|como).*(entrar|iniciar sessao)/, 'Entra-se com o email ou com o Google. Se te esqueceste da palavra-passe, toca em Esqueci-me e recebes um email para pôr outra.'],
    [/(notifica|lembrete|avisos?)\b/, 'Os avisos estão no sino, em cima. Os lembretes ligam-se em Perfil, Definições: no máximo um por dia.', [{ t: 'Abrir as definições', a: 'defs' }]],
    [/\b(som|sons|barulho|musica)\b/, 'Liga e desliga em Perfil, Definições, Sons.', [{ t: 'Abrir as definições', a: 'defs' }]],
    [/\b(xp|pontos)\b/, 'Cada resposta certa dá 10 XP e as missões do dia dão mais. O XP da semana decide a tua liga.', [ir('Ver o ranking', 'rank')]],
    [/\b(as ligas|minha liga|tua liga|liga (bronze|prata|ouro|safira|diamante)|ranking|classificacao geral)\b/, 'Há cinco ligas: Bronze, Prata, Ouro, Safira e Diamante. Contam os pontos da semana, que recomeça à segunda-feira.', [ir('Ver o ranking', 'rank')]],
    [/(sequencia|dias seguidos|ofensiva|streak|a chama do)/, 'É o número de dias seguidos em que estudaste. Um exercício por dia chega. Se falhares um dia, uma proteção pode segurá-la.'],
    [/\b(as moedas|ganhar moedas|minhas moedas|loja|baus?)\b/, 'As moedas ganham-se a cumprir missões e a abrir baús. Gastam-se na Loja do Nex, em Perfil.', [ir('Abrir o perfil', 'profile')]],
    [/\b(estrelas?|coroas?)\b/, 'Cada tópico vale até três estrelas: a primeira quando o passas e as outras quando acertas quase tudo.'],
    [/\b(missoes|missao)\b/, 'São três por dia. Estão em Praticar, Missões.', [ir('Ver as missões', 'pratica')]],
    [/(objetivo|meta) (do dia|diari|de hoje)|quantos exercicios por dia/, 'Escolhes entre 5 e 40 exercícios por dia em Perfil, Editar.', [{ t: 'Mudar o objetivo', a: 'edit' }]],
    [/(data|marcar|dia).*(teste|exame)|(teste|exame).*(marcar|data)/, 'Marca a data em Praticar, Teste. Nos dias antes, digo-te o que falta rever.', [ir('Marcar o teste', 'pratica')]],
    [/(simulacao|modo exame|fazer um teste|teste de treino)/, 'Está em Praticar: Teste para dez perguntas, Modo exame para treinar com tempo.', [ir('Abrir Praticar', 'pratica')]],
    [/(onde|como).*(rever|erros)|o que (falhei|errei)/, 'O que falhas volta em Praticar, Rever os erros, no dia certo para não esqueceres.', [ir('Abrir Praticar', 'pratica')]],
    [/(cartoes|flashcards)/, 'Os cartões de memória estão em Praticar. Cada um volta mais tarde sempre que acertas.', [ir('Abrir Praticar', 'pratica')]],
    [/\b(duelo|desafiar)\b/, 'Escolhe um colega em Ranking, Duelos. São cinco perguntas iguais para os dois.', [ir('Abrir o ranking', 'rank')]],
    [/(ouvir (a )?aula|ler em voz|\bvoz\b)/, 'Dentro de uma aula, toca em Ouvir.', [ir('Abrir as aulas', 'aprender')]],
    [/(onde|ver|ha|tens).*\b(aulas?|explicacoes)/, 'Estão em Aprender: cada tópico tem uma aula curta com exemplo.', [ir('Abrir as aulas', 'aprender')]],
    [/(onde|tens|ha|abrir|usar).*(ferramentas?|calculadora|rascunho|formulas|formulario|fichas|dicionario|conjuga)/, 'Em cima de cada exercício tens sempre as mesmas: Pista, Matéria, Fichas, a ferramenta da matéria e Rascunho. Também estão em Aprender, em «Para consultar».', [ir('Abrir Aprender', 'aprender')]],
    [/(pedir|preciso de|contratar|arranjar).*(ajuda|alguem|trabalho|freelancer|site|logotipo|video)/, 'Em Trabalhos, Pedidos: escreves o que precisas, o prazo e o valor, e recebes propostas.', [lig('Fazer um pedido', '../pronex_link/#pedidos')]],
    [/(ganhar dinheiro|fazer trabalhos|arranjar trabalho|ser freelancer|oferecer)/, 'Em Trabalhos, Pedidos, vês o que as pessoas precisam e mandas uma proposta. Preenche antes o portefólio.', [lig('Ver pedidos', '../pronex_link/#pedidos')]],
    [/(pagamento|como (se )?paga|recebo o dinheiro|mbway|mb way)/, 'O valor combina-se entre as duas pessoas, na conversa do trabalho. A PRONEX não recebe nem guarda dinheiro.'],
    [/portefolio|portfolio/, 'Está em Perfil, Portefólio. Junta imagens dos teus trabalhos para as pessoas te escolherem.', [lig('Abrir o portefólio', '../pronex_link/#perfil')]],
    [/(perguntar|falar|duvida).*(colega|professor|pessoas|alguem)|\bduvidas\b/, 'Em Estudar, Dúvidas: alunos e professores respondem.', [lig('Abrir as Dúvidas', '../pronex_link/#estudo')]],
    [/(onde|como|mandar|enviar|criar|entrar).*(grupo|conversa|chat|mensage)|falar com/, 'As mensagens entre duas pessoas estão em Comunidade, Mensagens. A conversa aberta a todos está em Comunidade, Conversa.', [lig('Abrir as mensagens', '../pronex_link/#conversas')]],
    [/(denunciar|bloquear|assedi|ofensiv)/, 'Em qualquer mensagem ou perfil, toca nos três pontos e escolhe Denunciar ou Bloquear.'],
    [/(ha um|encontrei um|tenho um|reportar).*(erro|problema)|\b(bug|avaria)\b|nao funciona|(dar uma|tenho uma) (sugestao|ideia)/, 'Diz-nos em Perfil, Reportar um problema. Se for num exercício, há um botão debaixo da resposta.', [ir('Abrir o perfil', 'profile')]],
    [/(contactar|^\s*contactos?\W*$|contactos?.{0,12}(pronex|voces|convosco)|(vossos?|qual e o|quais sao os) contactos?|falar com a pronex|(numero|telefone|telemovel).{0,16}pronex|vosso (numero|telefone|telemovel)|whatsapp|email da)/, 'Por WhatsApp (912 507 674) ou por email (pronex.protocol@gmail.com). Respondemos em 24 horas, nos dias úteis.', [lig('Contacto', '../contacto.html')]],
    [/(quem es|o que e|quem e) (o )?nex|es uma ia|inteligencia artificial/, 'Sou o ajudante da PRONEX. Trabalho no teu aparelho, com a matéria da app. Não mando as tuas conversas para lado nenhum.'],
    [/(versao|novidades|o que mudou|atualiza)/, 'As novidades aparecem quando a app se atualiza e ficam em Perfil, Definições, Sobre a app.', [{ t: 'Abrir as definições', a: 'defs' }]],
    [/(convidar|partilhar).*(amigo|colega|app)/, 'Em Perfil, Definições, Convidar colegas: há um link e um código QR.', [{ t: 'Abrir as definições', a: 'defs' }]],
    [/^(ola|oi|ei|boas|bom dia|boa tarde|boa noite|hey|hello|tudo bem|como estas)[ !?.,]*(nex)?[ !?.]*$/, 'Olá! Diz-me o que queres estudar ou o que procuras na app.'],
    [/^(obrigad[oa]|valeu|fixe|boa|top|ok|certo|percebi)[ !.]*(nex)?[ !.]*$/, 'De nada. Bom estudo!'],
    [/^(adeus|ate logo|xau|tchau|ate amanha)[ !.]*$/, 'Até já!']
  ];
  const doisD = n => String(n).padStart(2, '0');
  // contas simples: «quanto é 12 x 8», «15% de 240», «raiz de 144». Só algarismos e sinais; nada é executado como código
  function conta(q) {
    let t = q.replace(/quanto (e|da|sao|fica)|calcula|resultado de|igual a|[?=]/g, ' ').trim(), m;
    if ((m = /^(\d+(?:[.,]\d+)?) ?%? ?(?:%|por cento) de (\d+(?:[.,]\d+)?)$/.exec(t))) return [m[1] + '% de ' + m[2], +m[1].replace(',', '.') * +m[2].replace(',', '.') / 100];
    if ((m = /^raiz (?:quadrada )?de (\d+(?:[.,]\d+)?)$/.exec(t))) return ['Raiz de ' + m[1], Math.sqrt(+m[1].replace(',', '.'))];
    t = t.replace(/vezes|×|(?<=\d)\s*x\s*(?=\d)/g, '*').replace(/a dividir por|dividido por|÷|:/g, '/').replace(/mais/g, '+').replace(/menos/g, '-').replace(/ao quadrado|²/g, '^2').replace(/ao cubo/g, '^3').replace(/,/g, '.').replace(/\s/g, '');
    if (!/^[-+*/^().\d]{3,60}$/.test(t) || !/\d[-+*/^]/.test(t)) return null;
    const T = t.match(/\d+(?:\.\d+)?|[-+*/^()]/g) || []; let i = 0;
    const F = () => { const x = T[i++]; if (x === '(') { const v = S(); if (T[i++] !== ')') throw 0; return v; } if (x === '-') return -F(); if (!/^\d/.test(x || '')) throw 0; return +x; }, P = () => { const v = F(); return T[i] === '^' ? (i++, Math.pow(v, P())) : v; }, M = () => { let v = P(); while (T[i] === '*' || T[i] === '/') v = T[i++] === '*' ? v * P() : v / P(); return v; }, S = () => { let v = M(); while (T[i] === '+' || T[i] === '-') v = T[i++] === '+' ? v + M() : v - M(); return v; };
    try { const v = S(); return i === T.length && isFinite(v) ? [T.join(' ').replace(/\*/g, '×').replace(/\//g, '÷').replace(/\./g, ','), v] : null; } catch (e) { return null; }
  }
  const UN = { km: ['m', 1000], quilometros: ['metros', 1000], metros: ['centímetros', 100], horas: ['minutos', 60], minutos: ['segundos', 60], quilos: ['gramas', 1000], kg: ['g', 1000], litros: ['mililitros', 1000], polegadas: ['centímetros', 2.54], gb: ['MB', 1024] };
  function rapido(q) {
    const d = new Date();
    if (/^que horas sao|^(diz-me )?as horas/.test(q)) return 'São ' + d.getHours() + ':' + doisD(d.getMinutes()) + '.';
    if (/que dia (e hoje|e)|data de hoje|hoje e que dia/.test(q)) return 'Hoje é ' + d.toLocaleDateString('pt-PT', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }) + '.';
    const m = /^(?:quantos? .*? (?:sao|tem|ha em) |converte )?(\d+(?:[.,]\d+)?) ([a-z]+)(?: (?:em|para) [a-z]+)?\??$/.exec(q); if (m && UN[m[2]]) { const u = UN[m[2]]; return m[1] + ' ' + m[2] + ' são ' + (+m[1].replace(',', '.') * u[1]).toLocaleString('pt-PT') + ' ' + u[0] + '.'; }
    const c = conta(q); return c ? c[0] + ' = ' + (Math.round(c[1] * 1e6) / 1e6).toLocaleString('pt-PT', { maximumFractionDigits: 6 }) : '';
  }
  // responde já, sem carregar a matéria; devolve null se não for sobre a app nem uma conta
  function responder(txt) {
    const q = verbos(nrm(txt).replace(/^(nex|ola nex|hey nex)[, ]+/, '')), r = rapido(q); if (r) return { text: r, conf: 1 };
    for (const [re, t, a] of APP) if (re.test(q)) return { text: t, conf: 1, acoes: a || [] };
    return null;
  }
  // perguntas que são claramente sobre a app, mesmo com nome de matéria pelo meio
  const daApp = q => { const k = verbos(nrm(q).replace(/^nex[, ]+/, '')); return /\b(app|pronex|vossos?|vossas?|voces|whatsapp|perfil|definicoes|avatar|instalar?|ranking|palavra-?passe|portefolio|notificacoes)\b/.test(k) || /^contactos?\W*$/.test(k) || /^(ola|oi|ei|boas|bom dia|boa (tarde|noite)|obrigad|que horas|que dia|adeus|xau|tchau|hey|fixe|ok)/.test(k) || !!rapido(k) || (/\b(como|onde|posso|consigo|quero|preciso|tens|ha|isto|aqui|minha|meu|meus|minhas|quanto custa|o que sabes|quem es|as|modo|tema)\b/.test(k) && APP.some(x => x[0].test(k))); };
  /* cultura geral */
  const NAO = /\b(sexo|sexual|porno|nudes?|droga|cocaina|heroina|mdma|canabis|cannabis|bomba|explosiv|arma|pistola|matar|suicid|automutil|anorex|bulimi)\w*/;
  const TIRA = /^(o que (e|sao|foi|foram|significa)|que (e|sao)|quem (e|foi|era|sao|foram)|onde (fica|e|esta|nasceu)|quando (foi|nasceu|morreu|comecou|acabou)|fala-?me (de|do|da|sobre)|explica-?me|sabes (o que e|quem e|quem foi)|define|significado de|historia (de|do|da)|qual (e|foi) (a|o))\s+/;
  const podeWiki = () => { try { return localStorage.getItem('x90-wiki') === '1'; } catch (e) { return false; } };
  async function geral(txt) {
    const q = nrm(txt).replace(/[?!.]+$/, ''); if (NAO.test(q)) return { text: 'Isso não é comigo. Se precisares de ajuda a sério, fala com um adulto em quem confies.', conf: 1 }; if (navigator.onLine === false || q.length < 3) return null;
    const cru = String(txt).trim().replace(/[?!.]+$/, ''), alvo = (() => { let k = cru.split(' '), n = nrm(cru).replace(TIRA, '').replace(/^(um|uma|o|a|os|as) /, '').split(' ').length; return k.slice(-n).join(' '); })(); if (!alvo || alvo.length > 80) return null;
    // a pergunta só sai do aparelho depois de a pessoa dizer que sim, uma vez (política de privacidade, secção 4)
    if (!podeWiki()) return { text: 'Isso não está nas matérias. Queres que procure na Wikipédia? Só lhe envio o que perguntares, sem o teu nome.', conf: 1, acoes: [{ t: 'Sim, procura', a: 'wiki', q: txt }] };
    const c = new AbortController(), t = setTimeout(() => c.abort(), 4500), pede = u => fetch('https://pt.wikipedia.org/' + u, { signal: c.signal, credentials: 'omit', referrerPolicy: 'no-referrer' }).then(r => r.ok ? r.json() : null);
    try {
      const b = await pede('w/api.php?action=query&format=json&origin=*&list=search&srlimit=1&srsearch=' + encodeURIComponent(alvo)), tit = b && b.query && b.query.search[0] && b.query.search[0].title; if (!tit) return null;
      const palavras = nrm(alvo).split(' ').filter(w => w.length > 3), bate = palavras.length === 0 || palavras.some(w => nrm(tit).includes(w.slice(0, 5))); if (!bate) return null;
      const s = await pede('api/rest_v1/page/summary/' + encodeURIComponent(tit.replace(/ /g, '_'))); if (!s || !s.extract || s.type === 'disambiguation') return null;
      const F = s.extract.match(/[^.!?]+(?:[.!?](?!\s|$)[^.!?]*)*[.!?]+(?:\s|$)/g) || [s.extract]; let o = ''; for (const f of F) { if (o && (o + f).length > 300) break; o += f; }
      return { text: o.trim(), conf: 1, fonte: 'Wikipédia: ' + s.title, acoes: [lig('Ler mais', 'https://pt.wikipedia.org/wiki/' + encodeURIComponent(s.title.replace(/ /g, '_')))] };
    } catch (e) { return null; } finally { clearTimeout(t); }
  }
  // o que fazem os botões das respostas que não são da matéria
  function agir(a) {
    if (a.a === 'lig') { if (/^https:/.test(a.u)) window.open(a.u, '_blank', 'noopener'); else location.href = a.u; }
    else if (a.a === 'wiki') { try { localStorage.setItem('x90-wiki', '1'); } catch (e) { /* sem acesso: fica só para esta vez */ } askTutor(a.q); }
    else if (a.a === 'foco') FOCO.escolher({}); else if (a.a === 'tema') document.querySelector('[data-pxa="tema"]').click();
    else if (a.a === 'defs' || a.a === 'edit' || a.a === 'conta') { profTab = a.a === 'conta' ? 'acc' : a.a; go('profile'); }
    else if (a.a === 'ir' && (a.v === 'rank' || a.v === 'nex')) { commTab = a.v === 'rank' ? 'rank' : 'ai'; go('comm'); } else return false;
    return true;
  }
  return { responder, geral, daApp, agir, APP };
})();
