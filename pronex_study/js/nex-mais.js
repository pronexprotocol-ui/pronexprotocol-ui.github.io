/* PRONEX · nex-mais.js (9.15) — respostas escritas do Nex para o que não cabe na pesquisa da matéria:
     1. dúvidas da língua portuguesa e pares de palavras inglesas que se confundem;
     2. primeiros passos em Blender, Python e Desenho, e as avarias mais comuns de cada ferramenta;
     3. contas com passos: frações, descontos, IVA, equações, desvio padrão;
     4. quando e onde nasceram os autores do programa;
     5. palavras soltas em inglês e em português, com o dicionário da app;
     6. o que dizer a quem não se consegue concentrar ou quer desistir (o perigo de vida trata-se antes, em nexCrise).
   Cada lista é uma tabela: para juntar uma resposta, acrescenta-se uma linha. As expressões comparam-se com a pergunta já sem acentos e em minúsculas. */
const NEXMAIS = (() => {
  'use strict';
  const nrm = s => String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[«»"“”]/g, ' ').replace(/[?!.…\s]+$/g, '').replace(/\s+/g, ' ').trim();
  const b = s => '\u0002' + s + '\u0003', cod = s => s.split('\n').map(l => '\u0004' + l).join('\n');   // \u0004: uma linha de código (ver TNEX.fmt)
  const aula = (did, cid) => cid ? [{ t: 'Ler a aula', a: 'aula', did, cid }] : [];

  /* ---------- 1. língua portuguesa ---------- */
  const LINGUA = [
    [/\bcrase\b|\bcontracao\b.{0,12}\ba\b|\bacento grave\b/, 'Crase: quando se escreve «à»', ['É a junção da preposição «a» com o artigo feminino «a»: a + a = à.', 'Troca a palavra por uma masculina. Se der «ao», no feminino é «à»: vou ao parque, vou à praia.', 'Também acontece com «aquele»: àquele, àquela, àquilo.', 'Não há crase antes de um verbo («começou a chover») nem de uma palavra masculina («a pé»).']],
    [/\bha\b (ou|e) (o )?\ba\b|\ba\b (ou|e) (o )?\bha\b/, '«Há» ou «à»', ['«Há» é do verbo haver: existe, ou tempo que já passou. Há dois livros na mesa. Cheguei há uma hora.', '«À» é a preposição «a» com o artigo «a»: vou à escola, às três horas.', 'Para confirmar: se podes trocar por «faz» ou «existe», é «há».', 'Para o futuro é só «a»: daqui a dois dias.']],
    [/\bpor ?que\b (ou|e) (o )?\bpor ?que\b|\b(o|os) porques?\b|\bquando (se )?(uso|usa|escrevo) por ?que\b/, '«Porque», «porquê» ou «por que»', ['«Porque» dá a causa e também faz a pergunta: não fui porque choveu; porque não foste?', '«Porquê» é um nome, ou fica sozinho no fim: diz-me o porquê; faltaste, porquê?', '«Por que» são duas palavras quando se pode dizer «por qual» ou «pelo qual»: por que motivo saíste? O caminho por que vim.']],
    [/\bmas\b (ou|e) (o )?\bmais\b|\bmais\b (ou|e) (o )?\bmas\b/, '«Mas» ou «mais»', ['«Mas» opõe duas ideias, como «porém»: estudei, mas não passei.', '«Mais» é quantidade, o contrário de «menos»: quero mais tempo.']],
    [/\bsenao\b.{0,6}\bse nao\b|\bse nao\b.{0,6}\bsenao\b/, '«Senão» ou «se não»', ['«Se não» é uma condição, «caso não»: se não estudares, não sabes.', '«Senão» quer dizer «caso contrário» ou «a não ser»: despacha-te, senão perdes o autocarro; não fez senão queixar-se.']],
    [/\bde ?mais\b (ou|e) \bde ?mais\b/, '«Demais» ou «de mais»', ['«De mais» é o contrário de «de menos»: comi de mais.', '«Demais» quer dizer «os outros»: os demais colegas saíram.', 'Há dicionários que também aceitam «demais» com o sentido de excesso. «De mais» nunca está errado nesse caso.']],
    [/\ba ?fim\b (ou|e) \ba ?fim\b|\bafim\b/, '«A fim de» ou «afim»', ['«A fim de» quer dizer «para»: saiu cedo a fim de chegar a horas.', '«Afim» é parecido ou aparentado: são matérias afins.']],
    [/\bao encontro\b.{0,14}\bde encontro\b|\bde encontro\b.{0,14}\bao encontro\b/, '«Ao encontro de» ou «de encontro a»', ['«Ao encontro de» é a favor: a tua ideia vai ao encontro da minha.', '«De encontro a» é contra, um choque: o carro foi de encontro ao muro.']],
    [/\baonde\b/, '«Onde» ou «aonde»', ['«Onde» é o lugar em que se está: onde moras?', '«Aonde» é o lugar para que se vai: aonde vais?']],
    [/\bha ?-?de\b.{0,8}\bhao ?-?de\b|\bhao ?-?de\b|\bhadem\b|\bha-de\b/, '«Há de» e «hão de»', ['Escreve-se sem hífen desde o Acordo de 1990: há de, hás de, hão de.', 'No plural é «hão de»: eles hão de vir. «Hádem» não existe.']],
    [/\bfizestes?\b|\bdissestes?\b|\bfostes?\b.{0,8}\b(ou|tu)\b|\bvistes\b/, '«Fizeste» ou «fizestes»', ['Com «tu», no pretérito perfeito, não há «s» no fim: tu fizeste, disseste, foste, viste.', '«Fizestes» é de «vós», que hoje quase só se ouve em textos antigos e na igreja.']],
    [/\b[a-z]+[aei]-se\b (ou|e) \b[a-z]+(asse|esse|isse)\b|\b[a-z]+(asse|esse|isse)\b (ou|e) \b[a-z]+[aei]-se\b/, '«Fala-se» ou «falasse»', ['Com hífen, o «se» é um pronome: aqui fala-se inglês; come-se bem.', 'Tudo junto é o imperfeito do conjuntivo: se eu falasse; se ele comesse.', 'Para confirmar, põe a frase na negativa. Se o «se» mudar de sítio («não se fala»), leva hífen.']],
    [/\binterviu\b|\binterveio\b|\bverbo intervir\b/, '«Interveio», e não «interviu»', ['«Intervir» conjuga-se como «vir»: ele veio, ele interveio; eles vieram, eles intervieram.']],
    [/\bhouveram\b|\bhaviam muit\w+\b|\bhouve ou houveram\b|\bhaver\b.{0,14}\bplural\b/, '«Houve», e não «houveram»', ['Quando «haver» quer dizer «existir», fica sempre no singular: houve muitas pessoas; havia três carros.', 'O verbo que o acompanha também: deve haver problemas; pode haver dúvidas.']],
    [/\bdevem haver\b|\bpodem haver\b|\bvao haver\b/, '«Deve haver», e não «devem haver»', ['«Haver» com o sentido de «existir» não tem plural, e passa isso ao verbo auxiliar: deve haver dois; vai haver testes.', 'Com «existir» já há plural: devem existir dois.']],
    [/\btem\b (ou|e) \btem\b|\bvem\b (ou|e) \bvem\b|\bacento.{0,10}\b(tem|vem)\b/, '«Tem» ou «têm», «vem» ou «vêm»', ['O acento circunflexo marca o plural: ele tem, eles têm; ela vem, elas vêm.', 'Nos derivados, o singular leva acento agudo: ele mantém, eles mantêm; ele convém, eles convêm.']],
    [/\bveem\b|\bleem\b|\bcreem\b/, '«Veem», «leem», «creem»', ['Desde o Acordo de 1990 escrevem-se sem acento: eles veem, leem, creem, deem.', 'Não confundas com «vêm», do verbo «vir»: eles vêm a pé, eles veem um filme.']],
    [/\bpor\b (ou|e) \bpor\b(?! que)/, '«Pôr» ou «por»', ['«Pôr», com acento, é o verbo: vou pôr a mesa.', '«Por» é a preposição: passei por ti.']],
    [/\beste\b.{0,8}\besse\b|\besse\b.{0,8}\baquele\b|\besta\b (ou|e) \bessa\b/, '«Este», «esse» e «aquele»', ['«Este» está perto de quem fala: este livro que tenho na mão.', '«Esse» está perto de quem ouve, ou é o que já se disse: esse livro que tens aí.', '«Aquele» está longe dos dois.', 'Num texto, «este» costuma apresentar o que vem a seguir e «esse» retoma o que ficou para trás.']],
    [/\bcuj[oa]s?\b/, 'Como se usa «cujo»', ['Indica posse e concorda com o que vem depois: o autor cuja obra li; a casa cujos vidros partiram.', 'Nunca leva artigo a seguir: «cujo o» está errado.']],
    [/\bben-?vindo\b|\bbem-?vindo\b/, '«Bem-vindo»', ['Escreve-se com hífen: bem-vindo, bem-vinda, bem-vindos.', '«Benvindo» só existe como nome de pessoa.']],
    [/\btras\b (ou|e) \btraz\b|\btraz\b (ou|e) \btras\b/, '«Traz» ou «trás»', ['«Traz» é do verbo «trazer»: ela traz o livro.', '«Trás» é lugar: ficou para trás; por trás da porta.']],
    [/\bconcertos?\b.{0,6}\bconsertos?\b|\bconsertos?\b.{0,6}\bconcertos?\b/, '«Concerto» ou «conserto»', ['«Concerto» é de música.', '«Conserto» é um arranjo: o conserto da bicicleta.']],
    [/\bcumprimento\b.{0,6}\bcomprimento\b|\bcomprimento\b.{0,6}\bcumprimento\b/, '«Comprimento» ou «cumprimento»', ['«Comprimento» é a medida: dois metros de comprimento.', '«Cumprimento» é a saudação, ou o ato de cumprir: o cumprimento das regras.']],
    [/\bdiscricao\b.{0,6}\bdescricao\b|\bdescricao\b.{0,6}\bdiscricao\b/, '«Descrição» ou «discrição»', ['«Descrição» é dizer como uma coisa é: a descrição da personagem.', '«Discrição» é ser discreto: falou com discrição.']],
    [/\biminente\b|\beminente\b/, '«Iminente» ou «eminente»', ['«Iminente» está quase a acontecer: perigo iminente.', '«Eminente» é importante, ilustre: um eminente cientista.']],
    [/\bratificar\b|\bretificar\b/, '«Ratificar» ou «retificar»', ['«Ratificar» é confirmar: o parlamento ratificou o tratado.', '«Retificar» é corrigir: retificou a data.']],
    [/\bperca\b/, '«Perda» ou «perca»', ['O nome é «perda»: uma perda de tempo.', '«Perca» é do verbo «perder»: não quero que ele perca o comboio. Também é um peixe.']],
    [/\bentre (mim e ti|eu e tu|mim|eu)\b/, '«Entre mim e ti»', ['Depois de uma preposição usa-se «mim» e «ti»: entre mim e ti; isto é para mim.', '«Entre eu e tu» está errado.']],
    [/\bpara (eu|mim) (fazer|ler|ver|ou)\b|\bpara mim ou\b/, '«Para eu fazer» ou «para mim»', ['Se vem um verbo a seguir e és tu quem o faz, é «eu»: isto é para eu ler.', 'Sem verbo, é «mim»: isto é para mim.']],
    [/\bmandato\b|\bmandado\b/, '«Mandato» ou «mandado»', ['«Mandato» é o tempo e o poder de quem foi eleito: o mandato do presidente.', '«Mandado» é uma ordem de um juiz: um mandado de busca.']],
    [/\bdespensa\b|\bdispensa\b/, '«Despensa» ou «dispensa»', ['«Despensa» é onde se guarda a comida.', '«Dispensa» é ficar livre de uma obrigação: dispensa de um exame.']],
    [/\bsob\b/, '«Sob» ou «sobre»', ['«Sob» é debaixo de: sob a mesa; sob pressão.', '«Sobre» é por cima de, ou acerca de: sobre a mesa; um livro sobre arte.']],
    [/\bacerca\b|\ba cerca de\b|\bha cerca de\b/, '«Acerca de», «a cerca de» ou «há cerca de»', ['«Acerca de» quer dizer «sobre»: falámos acerca do teste.', '«Há cerca de» é tempo que passou, mais ou menos: há cerca de um ano.', '«A cerca de» é distância ou tempo aproximado: fica a cerca de dois quilómetros.']],
    [/\btao ?pouco\b|\btampouco\b/, '«Tão-pouco», «tampouco» ou «tão pouco»', ['«Tão-pouco» e «tampouco» querem dizer «também não»: não foi, nem tão-pouco avisou.', '«Tão pouco» é quantidade: estudou tão pouco que reprovou.']],
    [/\bobrigad[oa]\b.{0,6}\bobrigad[oa]\b/, '«Obrigado» ou «obrigada»', ['Concorda com quem agradece: um rapaz diz «obrigado», uma rapariga diz «obrigada».']],
    [/\bvirgula\b.{0,30}\b(sujeito|verbo)\b/, 'Vírgula entre o sujeito e o verbo', ['Nunca se põe: «os alunos do 11.º ano fizeram o teste», por mais comprido que seja o sujeito.', 'Se houver uma explicação no meio, leva duas vírgulas: «o Rui, que é meu primo, chegou».']],
    [/\bvirgulas?\b/, 'Quando se usa a vírgula', ['Para separar partes de uma lista: maçãs, peras e uvas.', 'Antes de «mas», «porém» e «pois»: tentei, mas não consegui.', 'Para isolar quem chamas ou uma explicação: Ana, vem cá; Lisboa, a capital, é grande.', 'Quando a frase começa por uma condição ou um tempo: se chover, fico em casa.', 'Nunca entre o sujeito e o verbo, nem entre o verbo e o complemento direto.']],
    [/\b(pago|pagado|ganho|ganhado|entregue|entregado|aceite|aceitado|gasto|gastado|morto|matado|imprimido|impresso)\b (ou|e) \b(pago|pagado|ganho|ganhado|entregue|entregado|aceite|aceitado|gasto|gastado|morto|matado|imprimido|impresso)\b|\bduplo participio\b/, 'Verbos com dois particípios', ['Com «ter» e «haver» usa-se o regular: tinha aceitado, tinha entregado, tinha imprimido.', 'Com «ser» e «estar» usa-se o irregular: foi aceite, está entregue, foi impresso.', '«Pago», «gasto» e «ganho» usam-se hoje nos dois casos: tinha pago, foi pago.']],
    [/\bmeio-?dia e mei[oa]\b/, '«Meio-dia e meia»', ['É «meia», de «meia hora»: meio-dia e meia.']],
    [/\bplural (de |das palavras )?.{0,20}\b(ao|cidadao|alemao|pao|mao|limao|capitao)\b|\bpalavras em ao\b/, 'Plural das palavras em «-ão»', ['Quase todas fazem «-ões»: limão, limões; lição, lições.', 'Algumas fazem «-ães»: alemão, alemães; pão, pães; capitão, capitães.', 'Outras só juntam «s»: cidadão, cidadãos; mão, mãos; irmão, irmãos.']],
    [/\bum dos que\b|\buma das que\b/, '«Um dos que» e o verbo', ['O verbo vai para o plural: ele é um dos que mais estudam.']],
    [/\ba maior ?ia (de|das|dos)\b|\ba maioria (de|das|dos)\b|\ba maior parte (de|das|dos)\b/, '«A maioria dos alunos» e o verbo', ['O singular está certo: a maioria dos alunos passou.', 'O plural também se aceita, a concordar com «alunos»: a maioria dos alunos passaram.', 'Num teste, usa o singular.']],
    [/\bquaisquer\b|\bplural de qualquer\b/, '«Quaisquer»', ['É o plural de «qualquer», e o plural fica no meio: quaisquer pessoas.']],
    [/\bcontudo\b.{0,6}\bcom tudo\b|\bcom tudo\b.{0,6}\bcontudo\b/, '«Contudo» ou «com tudo»', ['«Contudo» quer dizer «porém»: é caro; contudo, dura anos.', '«Com tudo» são duas palavras: fiquei com tudo.']],
    [/\bir (a|ao) (ou|e) (ir )?para\b|\bvou (a|ao) (ou|e) (vou )?para\b/, '«Ir a» ou «ir para»', ['«Ir a» é ir e voltar: vou ao Porto no sábado.', '«Ir para» é ficar lá: vou para o Porto estudar.']],
    [/\bprefir\w+\b.{0,20}\b(do que|a)\b|\bpreferir\b/, '«Preferir» uma coisa a outra', ['Diz-se «prefiro chá a café».', '«Prefiro chá do que café» está errado, e «prefiro mais» também.']],
    [/\bfacto\b|\bcontacto\b.{0,8}\bcontato\b/, '«Facto» e «contacto»', ['Em Portugal escrevem-se com «c», porque se lê: facto, contacto.', 'O Acordo de 1990 só tira a consoante que não se diz: ação, direto, ótimo.']],
    [/\bmeses\b.{0,20}\bmaiuscula\b|\bmaiuscula\b.{0,24}\b(meses|estacoes|dias da semana)\b/, 'Meses e dias com minúscula', ['Os meses, as estações e os dias da semana escrevem-se com minúscula: janeiro, verão, segunda-feira.']],
    [/\bfim-de-semana\b|\bfim de semana\b.{0,12}\bhifen\b|\bhifen\b/, 'Hífen', ['As locuções perderam-no com o Acordo de 1990: fim de semana, dia a dia, há de.', 'Mantém-se nas plantas e nos animais (couve-flor, ouriço-do-mar) e em casos fixos como cor-de-rosa.', 'Com prefixos, leva hífen quando as letras são iguais ou vem um «h»: micro-ondas, anti-herói.', 'Se vier «r» ou «s», dobra-se: autorretrato, minissaia.']],
    [/\bpronome\b.{0,24}\b(antes|depois) do verbo\b|\bdisse-me ou me disse\b|\bme disse ou\b/, 'O pronome antes ou depois do verbo', ['Em Portugal, o normal é depois: ele disse-me.', 'Passa para antes com uma negação, uma pergunta ou certas palavras: não me disse; quem te viu?; já me disse; espero que me digas.']],
    [/\ba anos\b|\bha \w+ anos atras\b|\bha anos atras\b/, '«Há anos», sem «atrás»', ['«Há» já diz que passou: há dois anos. «Há dois anos atrás» repete a ideia.']]
  ];
  // regras de gramática que se pedem pelo nome: respondem mesmo sem uma palavra como «ou» ou «quando»
  const GRAM = [
    [/\b(oracao|oracoes|frases?)\b.{0,16}\b(adjetivas?|relativas?)\b|\brelativas? (restritivas?|explicativas?)\b/, 'Oração subordinada adjetiva relativa', ['Faz o papel de um adjetivo: diz como é o nome que está antes dela. Começa por «que», «quem», «cujo», «onde» ou «o qual».', 'Restritiva: limita o nome e não leva vírgulas. Os alunos que estudaram passaram.', 'Explicativa: junta uma informação e leva vírgulas. Os alunos, que estudaram, passaram.', 'Na primeira, só alguns estudaram. Na segunda, estudaram todos.'], 'c-pt-adverbiais']
  ];
  const CUE_PT = /\b(ou|e com|diferenca|quando|como se (escreve|diz|usa)|esta (certo|correto|bem)|escreve-?se|diz-?se|uso|usar|duvida|devo (dizer|escrever|usar)|qual (e|esta) (o |a )?(certo|certa|correto|correta)|e correto|e certo|regra|plural)\b/;
  function lingua(q) {
    const g = /\b(ingles|english)\b|\bsubstantiv/.test(q) || q.split(' ').length > 12 ? null : GRAM.find(l => l[0].test(q)); if (g) return { text: [b(g[1])].concat(g[2]).join('\n'), conf: 1, inteira: true, fonte: 'Da matéria da app: Português.', acoes: aula('portugues', g[3]), did: 'portugues' };
    if (/\b(ingles|english|python|blender)\b/.test(q) || !(LINGUA.some(l => nrm(l[1]) === q) || CUE_PT.test(q) || q.split(' ').length <= 3)) return null;
    const x = LINGUA.find(l => nrm(l[1]) === q) || LINGUA.find(l => l[0].test(q)); if (!x) return null;
    return { text: [b(x[1])].concat(x[2]).join('\n'), conf: 1, inteira: true, fonte: 'Dúvidas da língua, na PRONEX.', sugestoes: viz(LINGUA, x, l => l[1]), did: 'portugues' };
  }

  /* ---------- pares ingleses: [as palavras], os dois lados, um remate ---------- */
  const PARES = [
    [['make', 'do'], '«Make» é criar ou produzir um resultado: make a cake, make a decision, make a mistake, make friends.', '«Do» é fazer uma tarefa ou uma atividade: do homework, do the dishes, do exercise, do your best.'],
    [['say', 'tell'], '«Say» são as palavras ditas, sem pessoa logo a seguir: she said hello; she said that she was tired.', '«Tell» pede a pessoa: she told me the truth. Também se diz tell a story, tell a lie.'],
    [['much', 'many'], '«Much» é para o que não se conta: much water, much time.', '«Many» é para o que se conta: many books, many people.'],
    [['few', 'little'], '«Few» é para o que se conta: few friends.', '«Little» é para o que não se conta: little time.', 'Com «a» quer dizer «algum»: a few friends, a little time. Sem «a» quer dizer «quase nenhum».'],
    [['some', 'any'], '«Some» usa-se nas afirmativas e quando se oferece: I have some money; would you like some tea?', '«Any» usa-se nas negativas e nas perguntas: I don\'t have any money; do you have any questions?'],
    [['since', 'for'], '«Since» diz quando começou: since 2020, since Monday.', '«For» diz quanto tempo durou: for three years, for two hours.', 'Os dois pedem o present perfect: I have lived here for five years.'],
    [['who', 'which'], '«Who» é para pessoas: the girl who called.', '«Which» é para coisas e animais: the book which I read.', '«That» serve para os dois quando a informação é necessária.'],
    [['who', 'that'], '«Who» é só para pessoas: the man who lives here.', '«That» serve para pessoas e coisas, quando a informação é necessária: the car that I bought.', 'Depois de uma vírgula não se usa «that».'],
    [['must', 'have to'], '«Must» é uma obrigação que vem de quem fala: I must study more.', '«Have to» é uma regra que vem de fora: I have to wear a uniform.', 'Na negativa mudam tudo: «mustn\'t» é proibido; «don\'t have to» é «não é preciso».'],
    [['should', 'must'], '«Should» é um conselho: you should sleep more.', '«Must» é uma obrigação: you must stop at the red light.'],
    [['used to', 'be used to'], '«Used to» + verbo é um hábito do passado que acabou: I used to play football.', '«Be used to» + -ing é estar habituado: I\'m used to getting up early.'],
    [['borrow', 'lend'], '«Borrow» é pedir emprestado, quem recebe: can I borrow your pen?', '«Lend» é emprestar, quem dá: can you lend me your pen?'],
    [['bring', 'take'], '«Bring» é trazer para onde se está: bring your book here.', '«Take» é levar para outro sítio: take this to your teacher.'],
    [['look', 'see'], '«Look at» é olhar de propósito: look at the board.', '«See» é ver, mesmo sem querer: I saw an accident.', '«Watch» é ver durante um tempo uma coisa que se mexe: watch a film.'],
    [['see', 'watch'], '«See» é ver, mesmo sem querer: I can see the sea.', '«Watch» é ver com atenção uma coisa que se mexe: watch TV, watch a match.'],
    [['hear', 'listen'], '«Hear» é ouvir, mesmo sem querer: I heard a noise.', '«Listen to» é escutar com atenção: listen to music.'],
    [['its', 'it\'s'], '«Its» é posse: the dog wagged its tail.', '«It\'s» é «it is» ou «it has»: it\'s cold.'],
    [['your', 'you\'re'], '«Your» é posse: your book.', '«You\'re» é «you are»: you\'re late.'],
    [['their', 'there'], '«Their» é posse: their house.', '«There» é um lugar, ou «there is»: over there; there is a problem.', '«They\'re» é «they are»: they\'re late.'],
    [['then', 'than'], '«Then» é «depois» ou «então»: we ate, then we left.', '«Than» compara: she is taller than me.'],
    [['so', 'such'], '«So» vai com um adjetivo ou advérbio: it was so good.', '«Such» vai com um nome: it was such a good film.'],
    [['too', 'enough'], '«Too» é «demasiado» e vem antes: too expensive.', '«Enough» é «bastante»: vem depois do adjetivo e antes do nome: old enough; enough money.'],
    [['still', 'yet'], '«Still» é «ainda», nas afirmativas e a meio da frase: I still live here.', '«Yet» é «ainda» ou «já», nas negativas e nas perguntas, no fim: I haven\'t finished yet.'],
    [['already', 'yet'], '«Already» é «já», nas afirmativas: I have already eaten.', '«Yet» fica no fim, nas negativas e nas perguntas: have you eaten yet?'],
    [['during', 'while'], '«During» vem antes de um nome: during the film.', '«While» vem antes de uma oração: while I was watching the film.'],
    [['affect', 'effect'], '«Affect» é quase sempre o verbo: stress affects sleep.', '«Effect» é quase sempre o nome: the effect of stress on sleep.'],
    [['job', 'work'], '«Job» conta-se e é um emprego: I have two jobs.', '«Work» não se conta e é o trabalho em geral: I have a lot of work.'],
    [['travel', 'trip'], '«Travel» é o verbo, ou viajar em geral: I love to travel.', '«Trip» é uma viagem, ida e volta: a school trip.', '«Journey» é o caminho de um sítio a outro: the journey took three hours.'],
    [['actually', 'currently'], '«Actually» quer dizer «na verdade»: actually, I don\'t like it.', '«Currently» quer dizer «atualmente»: I\'m currently studying.'],
    [['lose', 'loose'], '«Lose» é perder: don\'t lose your keys.', '«Loose» é largo ou solto: loose trousers.'],
    [['another', 'other'], '«Another» é mais um, com o singular: another cup.', '«Other» vai com o plural ou com «the»: other people; the other day.'],
    [['will', 'going to'], '«Will» é uma decisão do momento, uma promessa ou uma previsão: I\'ll help you.', '«Going to» é um plano já feito, ou o que se vê que vai acontecer: I\'m going to study medicine; it\'s going to rain.'],
    [['in', 'on'], '«In» é dentro, ou meses e anos: in the box; in May; in 2020.', '«On» é em cima, ou dias: on the table; on Monday; on 3rd May.', '«At» é um ponto certo, ou horas: at the door; at five o\'clock.'],
    [['in', 'at'], '«In» é dentro de um espaço, ou meses e anos: in the room; in July.', '«At» é um ponto certo, ou horas: at the bus stop; at six o\'clock.'],
    [['on', 'at'], '«On» é para dias e superfícies: on Friday; on the wall.', '«At» é para horas e pontos certos: at noon; at the station.'],
    [['good', 'well'], '«Good» é o adjetivo e vai com o nome: a good player.', '«Well» é o advérbio e vai com o verbo: she plays well.'],
    [['fun', 'funny'], '«Fun» é divertido: the party was fun.', '«Funny» faz rir, ou é estranho: a funny joke.'],
    [['house', 'home'], '«House» é o edifício: a big house.', '«Home» é o lar, onde se vive: I\'m at home. Diz-se «go home», sem «to».'],
    [['remember to', 'remember doing'], '«Remember to do» é não esquecer de fazer: remember to lock the door.', '«Remember doing» é ter a memória de já ter feito: I remember locking the door.'],
    [['stop to', 'stop doing'], '«Stop to do» é parar para fazer outra coisa: I stopped to rest.', '«Stop doing» é deixar de fazer: I stopped smoking.']
  ];
  const temPal = (q, w) => new RegExp('(^|[^a-z\'])' + w.replace(/'/g, '\'?').replace(/ /g, '[ -]') + '($|[^a-z\'])').test(q);
  function pares(q) {
    if (!/\b(e|ou|vs|and|or|diferenca|quando)\b/.test(q) || q.split(' ').length > 14) return null;
    const emIng = /\b(ingles|english)\b/.test(q), L = PARES.filter(p => p[0].every(w => temPal(q, w))); if (!L.length) return null;
    const p = L.sort((x, y) => y[0].join('').length - x[0].join('').length)[0];
    if (!emIng && p[0].some(w => /^(do|some|in|on|at|so|for|well|see|take)$/.test(w)) && !/\b(diferenca|vs|quando (uso|se usa))\b/.test(q) && q.split(' ').length > 4) return null;   // «do» também é português
    return { text: [b('«' + p[0][0].replace(/^./, c => c.toUpperCase()) + '» ou «' + p[0][1] + '»')].concat(p.slice(1)).join('\n'), conf: 1, inteira: true, fonte: 'Dúvidas de inglês, na PRONEX.', sugestoes: viz(PARES, p, tPar), did: 'ingles' };
  }

  /* ---------- 2. primeiros passos: [expressão, matéria, título, passos, código, tópico] ---------- */
  const PASSOS = [
    [/\b(cubo)\b/, 'modelacao3d', 'Fazer um cubo no Blender', ['Com o rato por cima da vista 3D, carrega em Shift A.', 'Escolhe Mesh e depois Cube.', 'Muda o tamanho com S, mexe o rato e confirma com o botão esquerdo.', 'Move com G e roda com R. Carrega em X, Y ou Z a seguir para andares só nesse eixo.'], '', 'c-transf'],
    [/\b(mesa|cadeira|banco)\b/, 'modelacao3d', 'Fazer uma mesa simples no Blender', ['Shift A, Mesh, Cube: vai ser o tampo.', 'S, Z, 0.1 e Enter: fica fino. S, X, 2 e Enter: fica comprido.', 'Ctrl A, Scale: aplica a escala, para o bisel sair direito.', 'Shift A, Mesh, Cube outra vez para uma perna. Reduz com S e põe-na num canto com G.', 'Com a perna escolhida, Shift D e X para a repetir do outro lado. Repete para as outras duas.', 'Escolhe tudo e junta com Ctrl J.'], '', 'c-transf'],
    [/\b(copo|caneca|garrafa|vaso|taca|jarra)\b/, 'modelacao3d', 'Fazer um copo no Blender', ['Shift A, Mesh, Cylinder.', 'Tab para entrar no modo de edição e 3 para escolher faces.', 'Escolhe a face de cima. Carrega em I e puxa um pouco para dentro: é a espessura.', 'Carrega em E, Z e desce até quase ao fundo: fica oco.', 'Tab para sair. Botão direito, Shade Auto Smooth, para as paredes ficarem lisas.'], '', 'c-extrude'],
    [/\b(unir|juntar|separar)\b.*\b(objetos?|pecas?|malhas?)\b|\b(objetos?|pecas?)\b.*\b(num so|unir|juntar)\b/, 'modelacao3d', 'Juntar e separar objetos no Blender', ['Para juntar: escolhe os dois com Shift e carrega em Ctrl J. Ficam um só, com a origem do último.', 'Para separar: Tab, escolhe a parte, carrega em P e escolhe Selection.'], '', 'c-hierarquia'],
    [/\b(por|dar|mudar|meter|aplicar|criar)\b.*\b(cor|material|materiais)\b/, 'modelacao3d', 'Dar cor a um objeto no Blender', ['Escolhe o objeto.', 'No painel da direita, abre Material Properties, a esfera vermelha.', 'Toca em New e escolhe a cor em Base Color.', 'Para a veres, carrega em Z e escolhe Material Preview.'], '', 'c-principled'],
    [/\b(renderizar|fazer (um |o )?render|tirar (um |o )?render|guardar (um |o |a imagem do )?render)\b/, 'modelacao3d', 'Fazer um render no Blender', ['Confirma que há uma luz e uma câmara na cena.', 'Carrega em 0 no teclado numérico para veres pela câmara.', 'Carrega em F12.', 'Na janela que abre, Image e Save As para guardar a imagem.'], '', 'c-saida'],
    [/\b(camara)\b.*\b(apontar|posicionar|alinhar|colocar|mover|por)\b|\b(apontar|posicionar|alinhar|colocar|mover)\b.*\bcamara\b/, 'modelacao3d', 'Pôr a câmara a ver o que tu vês', ['Roda a vista até gostares do enquadramento.', 'Carrega em Ctrl Alt 0, no teclado numérico: a câmara vem para esse sítio.', 'Afina com N, View, Camera to View ligado, e mexe a vista normalmente. Desliga no fim.'], '', 'c-camara'],
    [/\b(animar|animacao)\b/, 'modelacao3d', 'Animar um objeto no Blender', ['Põe a linha do tempo no fotograma 1.', 'Com o objeto escolhido, carrega em I (nas versões 4 e seguintes, K abre a lista) e grava a localização.', 'Vai para o fotograma 40, move o objeto com G e grava outra vez.', 'Carrega na barra de espaço para veres.'], '', 'c-keyframes'],
    [/\b(exportar)\b/, 'modelacao3d', 'Exportar um modelo do Blender', ['Aplica a escala e a rotação: Ctrl A, Rotation & Scale.', 'Escolhe só o que queres exportar.', 'File, Export: glTF 2.0 para a internet, FBX para motores de jogo, STL para imprimir.', 'No painel que abre, liga Selected Objects ou Selection Only.'], '', 'c-verificar-export'],
    [/\b(furo|buraco|furar|buracos)\b/, 'modelacao3d', 'Abrir um furo no Blender', ['Põe um cilindro a atravessar a peça.', 'Escolhe a peça. Em Modifiers, Add Modifier, Generate, Boolean.', 'Deixa em Difference e, em Object, escolhe o cilindro.', 'Aplica o modificador e apaga ou esconde o cilindro.'], '', 'c-pilha'],
    [/\b(alisar|suavizar|liso|lisa)\b/, 'modelacao3d', 'Alisar um objeto no Blender', ['Botão direito no objeto, Shade Smooth: a luz passa a correr sem facetas. A malha não muda.', 'Se as arestas vivas ficarem estranhas, usa Shade Auto Smooth.', 'Para arredondar a forma a sério, junta o modificador Subdivision Surface.'], '', 'c-subsurf'],
    [/\b(texto|letras) (3d|em 3d)\b|\b(escrever|fazer) (um )?texto\b/, 'modelacao3d', 'Fazer texto 3D no Blender', ['Shift A, Text.', 'Tab para escrever e Tab outra vez para sair.', 'No separador do texto, a letra verde, abre Geometry e aumenta Extrude.', 'Em Bevel, Depth arredonda as arestas.'], '', ''],
    [/\b(comecar|comeco|primeiros passos|principiante|do zero|nunca (usei|mexi))\b/, 'modelacao3d', 'Começar no Blender', ['Aprende a mexer a vista: botão do meio roda, Shift e botão do meio desliza, a roda aproxima.', 'Aprende três teclas: G move, R roda, S muda o tamanho.', 'Tab entra e sai do modo de edição. 1, 2 e 3 escolhem vértices, arestas e faces.', 'Shift A junta um objeto, X apaga, Ctrl Z desfaz.', 'Guarda cedo, com Ctrl S.'], '', 'c-interface'],
    [/\bduplicar\b/, 'modelacao3d', 'Duplicar no Blender', ['Shift D faz uma cópia independente.', 'Alt D faz uma cópia ligada: mudas a malha numa e muda nas duas.', 'Depois de duplicar, carrega em X, Y ou Z para a moveres só nesse eixo.'], '', 'c-hierarquia'],

    [/\bfor\b|\bciclo\b.*\b(1|um) (a|ate) \d+|\bcontar? (de )?1 a \d+|\bconta de 1 a \d+/, 'python', 'Contar de 1 a 10 com «for»', ['«range(1, 11)» dá os números de 1 a 10. O último, 11, nunca entra.', 'A linha de dentro leva quatro espaços: é isso que diz o que se repete.'], 'for i in range(1, 11):\n    print(i)', 'c-for'],
    [/\bwhile\b/, 'python', 'Repetir com «while»', ['Repete enquanto a condição for verdadeira.', 'Tem de haver uma linha que a mude. Sem ela, o ciclo nunca acaba.'], 'n = 1\nwhile n <= 5:\n    print(n)\n    n = n + 1', 'c-while'],
    [/\b(pedir|ler|receber)\b.*\b(numero|numeros|nome|valor|dados)\b|\binput\b/, 'python', 'Pedir um número a quem usa o programa', ['«input» devolve sempre texto. Para fazer contas, passa-o a número com «int» ou «float».'], 'idade = int(input("Que idade tens? "))\nprint("Para o ano fazes", idade + 1)', 'c-es'],
    [/\b(par|impar)\b/, 'python', 'Ver se um número é par', ['«%» dá o resto da divisão. Se o resto por 2 for zero, é par.'], 'n = 7\nif n % 2 == 0:\n    print("par")\nelse:\n    print("ímpar")', 'c-aritmetica'],
    [/\btabuada\b/, 'python', 'Fazer uma tabuada', ['O ciclo dá os números de 1 a 10 e cada volta escreve uma linha.'], 'n = 7\nfor i in range(1, 11):\n    print(f"{n} x {i} = {n * i}")', 'c-for'],
    [/\bmedia\b/, 'python', 'Calcular a média de uma lista', ['«sum» soma tudo e «len» conta quantos são.'], 'notas = [12, 15, 9]\nmedia = sum(notas) / len(notas)\nprint(media)', 'c-listas'],
    [/\b(ordenar|ordeno)\b/, 'python', 'Ordenar uma lista', ['«sorted» devolve uma lista nova e deixa a antiga como estava.', '«lista.sort()» muda a própria lista. Para o maior primeiro, junta «reverse=True».'], 'notas = [12, 15, 9]\nprint(sorted(notas))\nprint(sorted(notas, reverse=True))', 'c-listas'],
    [/\b(inverter|ao contrario)\b/, 'python', 'Inverter um texto', ['A fatia com passo -1 lê do fim para o princípio.'], 'nome = "Python"\nprint(nome[::-1])', 'c-fatias'],
    [/\b(numero aleatorio|aleatorio|aleatorios|dado|sortear)\b/, 'python', 'Sortear um número', ['«random» vem com o Python. «randint» inclui os dois extremos.'], 'import random\n\ndado = random.randint(1, 6)\nprint(dado)', 'c-biblioteca'],
    [/\b(fazer|criar|escrever|definir) (uma )?funcao\b|\bfuncao que\b/, 'python', 'Criar uma função', ['«def» dá-lhe o nome, os parênteses recebem os valores e «return» devolve o resultado.'], 'def area(base, altura):\n    return base * altura / 2\n\nprint(area(4, 3))', 'c-def'],
    [/\b(ler|abrir) (um )?ficheiro\b/, 'python', 'Ler um ficheiro de texto', ['«with» fecha o ficheiro sozinho no fim.', '«encoding="utf-8"» faz os acentos saírem certos.'], 'with open("notas.txt", encoding="utf-8") as f:\n    for linha in f:\n        print(linha.strip())', 'c-ficheiros'],
    [/\b(comecar|comeco|primeiros passos|do zero|principiante|primeiro programa)\b/, 'python', 'Começar em Python', ['Escreve uma linha e corre-a.', 'Guarda um valor numa variável e mostra-o.', 'Muda o valor e corre outra vez. Quando der erro, lê a última linha: diz o que falhou.'], 'nome = "Ana"\nprint("Olá,", nome)', 'c-print'],

    [/\bcubo\b/, 'desenho', 'Desenhar um cubo em perspetiva', ['Traça a linha do horizonte e marca um ponto de fuga em cada ponta.', 'Desenha uma aresta vertical ao meio: é a que está mais perto.', 'Liga as duas pontas dessa aresta aos dois pontos de fuga.', 'Marca onde acabam as faces com duas verticais.', 'Liga o topo dessas verticais aos pontos de fuga contrários. Fica a face de cima.', 'Escurece uma face mais do que a outra, conforme a luz.'], '', 'c-2pf'],
    [/\besfera\b|\bbola\b/, 'desenho', 'Dar volume a uma esfera', ['Desenha a circunferência leve e marca de onde vem a luz.', 'Deixa branco o ponto onde a luz bate.', 'Escurece aos poucos para o lado contrário, a seguir a curva.', 'A parte mais escura não é a margem: deixa lá uma faixa de luz refletida.', 'Faz a sombra projetada na mesa, mais escura junto à esfera.'], '', 'c-claroescuro'],
    [/\b(cara|rosto|cabeca|retrato)\b/, 'desenho', 'Desenhar uma cara de frente', ['Desenha um oval e uma linha vertical ao meio.', 'Os olhos ficam a meio da altura, e não em cima.', 'Entre um olho e o outro cabe mais um olho.', 'O nariz acaba a meio entre as sobrancelhas e o queixo. A boca fica um pouco abaixo.', 'As orelhas vão das sobrancelhas à base do nariz.', 'Só depois trabalhas a sombra.'], '', 'c-cabeca'],
    [/\b(corpo|figura humana|pessoa)\b/, 'desenho', 'Desenhar uma figura de pé', ['Começa pela linha de ação: uma curva que vai da cabeça aos pés.', 'Conta cerca de sete cabeças e meia de altura.', 'O meio do corpo fica na anca. Os cotovelos chegam à cintura.', 'Põe primeiro as massas, em formas simples, e só depois o contorno.'], '', 'c-canone'],
    [/\b(copo|garrafa|cilindro|jarra|elipses?)\b/, 'desenho', 'Desenhar um copo', ['Traça um eixo vertical: o copo é igual dos dois lados.', 'A boca e a base são elipses, nunca bicos nos cantos.', 'Quanto mais abaixo dos teus olhos, mais aberta fica a elipse: a base é mais aberta do que a boca.', 'Liga as duas elipses com os lados.'], '', 'c-elipses'],
    [/\b(medir|medidas|proporcoes|lapis esticado)\b/, 'desenho', 'Medir com o lápis', ['Estica o braço e fecha um olho.', 'Marca com o polegar o tamanho de uma parte do objeto.', 'Vê quantas vezes essa medida cabe no resto, sem mudar o braço de sítio.', 'Passa para o papel a proporção, e não a medida.'], '', 'c-visada'],
    [/\b(ampliar|quadricula|grelha|copiar)\b/, 'desenho', 'Ampliar um desenho com quadrícula', ['Faz uma quadrícula leve por cima do original.', 'No papel, faz a mesma quadrícula com quadrados maiores.', 'Copia um quadrado de cada vez e vê onde a linha cruza os lados.', 'Apaga a quadrícula no fim.'], '', 'c-formatos'],
    [/\b(aguarela|aguada)\b/, 'desenho', 'Fazer uma aguada lisa', ['Prende o papel e inclina-o um pouco.', 'Prepara a cor toda de uma vez, com bastante água.', 'Passa o pincel de lado a lado, de cima para baixo, e apanha sempre a gota da linha anterior.', 'Não voltes atrás enquanto estiver húmido: é isso que faz manchas.'], '', 'c-aguarela']
  ];
  const DN = { modelacao3d: 'Modelação 3D', python: 'Python', desenho: 'Desenho A', portugues: 'Português', ingles: 'Inglês', filosofia: 'Filosofia', psicologia: 'Psicologia', hca: 'História da Cultura e das Artes' };
  const FAZER = /\b(como (e que )?(se )?(faco|faz|fazer|posso|crio|criar|uso|desenho|desenhar|calculo|ordeno|leio|peco|ponho|animo|exporto|junto|uno|separo|inverto|duplico|renderizo|comeco|comecar|dou|meto|abro|aliso|amplio|meco)|quero (fazer|criar|desenhar)|fazer (um|uma)|passos para|ensina-?me a|ajuda-?me a (fazer|desenhar|criar)|primeiros passos|por onde comeco|nunca (usei|mexi))\b/;
  // a matéria de que a pergunta fala; sem nome de matéria, a que a pessoa está a estudar
  const didDe = (q, foco) => /\b(blender|modelacao|3d)\b/.test(q) ? 'modelacao3d' : /\bpython\b|\bprograma(r|cao)?\b/.test(q) ? 'python' : /\bdesenh\w*\b/.test(q) ? 'desenho' : foco;
  function passos(q, foco) {
    const did = didDe(q, foco), dito = didDe(q, null), tit = PASSOS.find(p => nrm(p[2]) === q); if (!tit && !FAZER.test(q)) return null;
    const x = tit || PASSOS.find(p => p[1] === did && p[0].test(q)) || (dito ? null : (q.split(' ').length < 12 && /\b(for|while)\b/.test(q) ? PASSOS.find(p => p[1] === 'python' && p[0].test(q)) : null)); if (!x) return null;
    const L = [b(x[2])]; if (x[4]) L.push(cod(x[4])); x[3].forEach((p, i) => L.push(x[4] ? p : (i + 1) + '. ' + p));
    return { text: L.join('\n'), conf: 1, inteira: true, fonte: 'Primeiros passos em ' + DN[did] + ', na PRONEX.', acoes: aula(x[1], x[5]), sugestoes: viz(PASSOS.filter(p => p[1] === x[1]), x, p => p[2]), did: x[1] };
  }

  /* ---------- avarias: [expressão, matéria, o que se vê, porquê, o que fazer (passos), tópico] ---------- */
  const AVARIAS = [
    [/\brender\w*\b.*\b(preto|preta|escuro|escura|negro)\b|\b(preto|escuro)\b.*\brender\w*\b/, 'modelacao3d', 'O render sai preto', 'Quase sempre é falta de luz, ou a câmara está dentro de um objeto.', ['Vê se há uma luz na cena e aumenta Power (uma Point pede centenas de watts).', 'Carrega em 0 no teclado numérico: se só vires cinzento, a câmara está dentro de uma peça.', 'No Outliner, vê se a luz tem o ícone da câmara ligado.', 'Se usas o Compositor, o nó Render Layers tem de estar ligado à saída.'], 'c-luzes'],
    [/\b(nao aparece|desaparece\w*|nao se ve|falta)\b.*\brender\w*\b|\brender\w*\b.*\b(vazio|nao aparece|falta|nada)\b/, 'modelacao3d', 'Vê-se na vista e não no render', 'O objeto está desligado para o render.', ['No Outliner, liga o ícone da câmara do objeto e da coleção.', 'Nos modificadores, vê se o ícone da câmara está ligado.', 'Vê se a câmara chega lá: em Clip End, aumenta o valor.'], 'c-saida'],
    [/\b(bevel|bisel)\b.*\b(tort\w*|estranh\w*|mal|desigual|errad\w*|deformad\w*|diferente|nao funciona)\b|\b(tort\w*|estranh\w*|desigual)\b.*\b(bevel|bisel)\b/, 'modelacao3d', 'O bevel fica torto', 'O objeto foi esticado e a escala não foi aplicada: o bevel trabalha com ela.', ['Sai do modo de edição.', 'Carrega em Ctrl A e escolhe Scale.', 'Faz o bevel outra vez. Em N, Scale tem de estar tudo a 1.'], 'c-transf'],
    [/\b(cor-de-rosa|rosa|magenta|roxo)\b/, 'modelacao3d', 'O material aparece cor-de-rosa', 'O Blender perdeu a imagem da textura.', ['File, External Data, Find Missing Files, e escolhe a pasta das imagens.', 'Para não voltar a acontecer: File, External Data, Pack Resources, que as guarda dentro do ficheiro.'], 'c-texturas'],
    [/\b(faces?|normais|sombread\w*|manchas?)\b.*\b(pretas?|escuras?|negras?|estranh\w*|invertid\w*|ao contrario|virad\w*)\b/, 'modelacao3d', 'Há faces escuras ou com sombra estranha', 'As normais estão viradas para dentro.', ['Tab para o modo de edição e A para escolher tudo.', 'Shift N recalcula as normais para fora.', 'Para veres: em Viewport Overlays liga Face Orientation. O azul está certo, o vermelho está virado.'], 'c-normais'],
    [/\b(textura|imagem)\b.*\b(esticad\w*|torta|deformad\w*|distorcid\w*)\b/, 'modelacao3d', 'A textura fica esticada', 'A malha não foi desdobrada, ou foi antes de se aplicar a escala.', ['Ctrl A, Scale.', 'Em modo de edição, marca as costuras: aresta escolhida, botão direito, Mark Seam.', 'A para escolher tudo, U e Unwrap.'], 'c-uv'],
    [/\b(boolean\w*)\b/, 'modelacao3d', 'O Boolean falha ou deixa restos', 'As malhas têm faces sobrepostas, vértices repetidos ou normais viradas.', ['Aplica a escala dos dois objetos.', 'Em modo de edição, A, M, By Distance: junta os vértices repetidos.', 'Shift N, para as normais.', 'Afasta um pouco o cortador, para as faces não ficarem no mesmo plano. Em Solver, escolhe Exact.'], 'c-limpeza'],
    [/\b(grao|ruido|granulad\w*|pontinhos)\b/, 'modelacao3d', 'O render tem grão', 'O Cycles ainda não juntou luz que chegue.', ['Em Render Properties, Sampling, aumenta Max Samples.', 'Liga Denoise.', 'Põe mais luz: uma cena escura tem sempre mais grão.'], 'c-motores'],
    [/\b(roda|gira|escala)\b.*\b(longe|fora|sitio errado|outro ponto)\b|\borigem\b.*\b(longe|fora|errad\w*)\b/, 'modelacao3d', 'O objeto roda à volta de um ponto longe', 'A origem está fora da peça.', ['Escolhe o objeto.', 'Object, Set Origin, Origin to Geometry.'], 'c-pivo'],
    [/\b(subdivision|subdivisao|subsurf)\b.*\b(redond\w*|perde|cantos|estranh\w*|mole)\b/, 'modelacao3d', 'A subdivisão arredonda os cantos todos', 'Não há arestas a segurar a forma.', ['Em modo de edição, Ctrl R e põe um corte perto de cada canto.', 'Quanto mais perto do canto, mais vivo ele fica.'], 'c-subsurf'],
    [/\b(blender|vista|viewport)\b.*\b(lent\w*|trava\w*|bloquea\w*|crasha\w*)\b/, 'modelacao3d', 'O Blender fica lento', 'Há geometria a mais na vista.', ['No Subdivision Surface, baixa Levels Viewport e deixa Render mais alto.', 'Volta a Solid, em Z.', 'Esconde com H o que não estás a usar.'], ''],

    [/\bindentation ?error\b|\bunexpected indent\b|\bexpected an indented block\b|\bindentacao\b.*\berro\b/, 'python', 'IndentationError', 'Os espaços no início da linha não batem certo.', ['Depois de «:», a linha seguinte entra quatro espaços.', 'As linhas do mesmo bloco têm os mesmos espaços.', 'Não mistures espaços com tabulações.'], 'c-erros'],
    [/\bname ?error\b|\bis not defined\b/, 'python', 'NameError', 'Usaste um nome que o Python ainda não conhece.', ['Vê se está escrito igual: «Nota» e «nota» são diferentes.', 'Dá-lhe um valor antes de o usares.', 'Se era texto, faltam as aspas.'], 'c-erros'],
    [/\btype ?error\b/, 'python', 'TypeError', 'Juntaste tipos que não combinam, como texto com número.', ['«"idade: " + 15» falha. Usa «f"idade: {15}"» ou «str(15)».', 'O que vem de «input» é texto: passa-o a número com «int».', 'Se diz «NoneType», a função não tem «return».'], 'c-tipos'],
    [/\bsyntax ?error\b/, 'python', 'SyntaxError', 'A linha não está escrita como o Python espera.', ['Vê se faltam os dois pontos no fim de «if», «for», «while» e «def».', 'Conta os parênteses e as aspas.', 'Para comparar é «==»; um só «=» guarda um valor.', 'O erro pode estar na linha de cima da que ele aponta.'], 'c-erros'],
    [/\bindex ?error\b|\bindex out of range\b/, 'python', 'IndexError: list index out of range', 'Pediste uma posição que a lista não tem.', ['As posições começam em 0: numa lista de 3, a última é a 2.', 'Para percorrer, usa «for x in lista», sem contar posições.', 'Vê se a lista não está vazia, com «len(lista)».'], 'c-fatias'],
    [/\bkey ?error\b/, 'python', 'KeyError', 'O dicionário não tem essa chave.', ['Vê se está escrita igual, com as mesmas maiúsculas.', 'Usa «d.get("chave", 0)»: se não houver, devolve o valor que deres.'], 'c-dict'],
    [/\bzero ?division ?error\b|\bdivision by zero\b/, 'python', 'ZeroDivisionError', 'Dividiste por zero.', ['Antes de dividir, confirma: «if total != 0:».', 'Numa média, vê se a lista não está vazia.'], 'c-try'],
    [/\bvalue ?error\b/, 'python', 'ValueError', 'O tipo está certo, mas o valor não serve, como «int("doze")».', ['Vê o que foi escrito: «int» só aceita algarismos.', 'Para números com vírgula, usa «float» e um ponto.', 'Apanha o erro com «try» e «except ValueError».'], 'c-erros-dados'],
    [/\bmodule ?not ?found\w*\b|\bno module named\b/, 'python', 'ModuleNotFoundError', 'O módulo não está instalado, ou o nome está trocado.', ['Confirma o nome no «import».', 'Instala-o na linha de comandos: «pip install nome».', 'Não dês ao teu ficheiro o nome do módulo: «random.py» esconde o verdadeiro.'], 'c-venv'],
    [/\bfile ?not ?found\w*\b|\bno such file\b/, 'python', 'FileNotFoundError', 'O ficheiro não está onde o programa o procura.', ['Põe o ficheiro na mesma pasta do programa.', 'Confirma a extensão: «notas.txt» pode ser «notas.txt.txt».'], 'c-ficheiros'],
    [/\battribute ?error\b/, 'python', 'AttributeError', 'Pediste a um valor uma coisa que ele não sabe fazer.', ['Vê o tipo com «print(type(x))».', 'Se diz «NoneType», x é None: «lista.sort()» devolve None, não a lista.'], 'c-tipos'],
    [/\b(ciclo|while|loop|programa)\b.*\b(infinito|nunca (acaba|para)|nao (acaba|para))\b/, 'python', 'O ciclo nunca acaba', 'A condição do «while» nunca passa a falsa.', ['Para o programa com Ctrl C.', 'Vê se há uma linha dentro do ciclo que muda a variável da condição.', 'Vê se essa linha tem os espaços certos: fora do ciclo não conta.'], 'c-while'],
    [/\b(funcao|print)\b.*\b(none)\b|\bdevolve none\b|\baparece none\b/, 'python', 'Aparece «None»', 'A função mostra o resultado, mas não o devolve.', ['Troca o «print» de dentro por «return».', 'Quem chama é que escreve: «print(area(4, 3))».'], 'c-def'],

    [/\b(aguarela|papel)\b.*\b(manchas?|enrug\w*|ondulad\w*|suj\w*)\b/, 'desenho', 'A aguarela enruga ou faz manchas', 'Há água a mais, ou voltaste a uma zona já meio seca.', ['Usa papel de 300 g ou prende as bordas com fita.', 'Deixa secar por completo antes de pôr outra camada.', 'Tira a gota que sobra na borda com o pincel seco.'], 'c-aguarela'],
    [/\b(borrat\w*|borrad\w*|esborrat\w*|suj\w*)\b/, 'desenho', 'O desenho fica borrado', 'A mão passa por cima da grafite.', ['Põe uma folha limpa debaixo da mão.', 'Trabalha de cima para baixo, e da esquerda para a direita se fores destro.', 'Deixa os lápis mais moles, 4B e 6B, para o fim.'], 'c-meios-secos'],
    [/\b(desproporcion\w*|proporc\w*)\b.*\b(errad\w*|mal|tort\w*)\b|\bdesproporcion\w*\b/, 'desenho', 'As proporções saem erradas', 'Estás a desenhar o que sabes, e não o que vês.', ['Escolhe uma medida e compara tudo com ela, com o lápis esticado.', 'Marca primeiro a altura e a largura do conjunto.', 'Vira o desenho ao contrário, ou vê-o ao espelho: os erros saltam à vista.'], 'c-visada'],
    [/\bperspetiva\b.*\b(tort\w*|errad\w*|mal|estranh\w*)\b/, 'desenho', 'A perspetiva fica torta', 'Os pontos de fuga estão perto de mais, ou não estão na mesma linha do horizonte.', ['Põe os dois na mesma linha do horizonte.', 'Afasta-os, mesmo que fiquem fora da folha.', 'As verticais ficam direitas, a não ser que olhes de muito alto ou de muito baixo.'], 'c-2pf']
  ];
  const FALHA = /\b(tort\w*|pret[oa]s?|escur[oa]s?|nao (funciona|aparece|da|consigo|acaba|para)|erro|error|estranh\w*|mal|errad\w*|esticad\w*|rosa|magenta|grao|ruido|lent\w*|trava\w*|invertid\w*|virad\w*|ficou|fica|sai|falha\w*|infinito|none|out of range|not (defined|found)|enrug\w*|borr\w*|suj\w*|desproporcion\w*|esborr\w*|vazio|cor-de-rosa|desaparece\w*)\b/;
  function avarias(q, foco) {
    const tit = AVARIAS.find(a => nrm(a[2]) === q); if (!tit && !FALHA.test(q) && !/[a-z]+ ?error\b/.test(q)) return null; const dito = didDe(q, null);
    const x = tit || AVARIAS.find(a => (!dito || a[1] === dito) && a[0].test(q) && (a[1] !== 'desenho' || dito === 'desenho' || foco === 'desenho' || /\b(aguarela|perspetiva)\b/.test(q))); if (!x) return null;
    return { text: [b(x[2]), b('Porquê') + ': ' + x[3], b('O que fazer')].concat(x[4].map((p, i) => (i + 1) + '. ' + p)).join('\n'), conf: 1, inteira: true, fonte: 'Avarias mais comuns, em ' + DN[x[1]] + '.', acoes: aula(x[1], x[5]), sugestoes: viz(AVARIAS.filter(a => a[1] === x[1]), x, a => a[2]), did: x[1] };
  }

  /* ---------- 3. contas com passos ---------- */
  const f = (v, k) => (Math.round(v * 10 ** (k === undefined ? 4 : k)) / 10 ** (k === undefined ? 4 : k)).toLocaleString('pt-PT', { maximumFractionDigits: k === undefined ? 4 : k, useGrouping: Math.abs(v) >= 10000 }).replace('-', '−'), num = s => +String(s).replace(',', '.'), N = '(\\d+(?:[.,]\\d+)?)', CF = { conf: 1, inteira: true, fonte: 'Conta feita pelo Nex.' };
  const R = (tit, L, sug) => Object.assign({ text: [b(tit)].concat(L.map((x, i) => L.length > 1 ? (i + 1) + '. ' + x : x)).join('\n') }, CF, sug ? { sugestoes: sug } : {});
  const eur = (q, v) => f(v, 2) + (/\b(euros?|eur)\b|€/.test(q) ? ' €' : '');
  const FR = { 'metade': [1, 2], 'um terco': [1, 3], 'dois tercos': [2, 3], 'um quarto': [1, 4], 'tres quartos': [3, 4], 'um quinto': [1, 5], 'dois quintos': [2, 5], 'tres quintos': [3, 5], 'quatro quintos': [4, 5], 'um decimo': [1, 10] };
  function comercio(q) {
    let m, t = q.replace(/€/g, ' euros').replace(/ por cento/g, '%').replace(/(\d) %/g, '$1%').replace(/\s+/g, ' ');
    Object.keys(FR).forEach(k => { t = t.replace(new RegExp('\\b' + k + ' de (?=\\d)'), FR[k][0] + '/' + FR[k][1] + ' de '); });
    if ((m = /(\d+) ?\/ ?(\d+) de (\d+(?:[.,]\d+)?)/.exec(t)) && +m[2]) { const a = +m[1], d = +m[2], v = num(m[3]); return R(a + '/' + d + ' de ' + f(v) + ' = ' + f(v * a / d), ['Divide pelo número de baixo: ' + f(v) + ' ÷ ' + d + ' = ' + f(v / d) + '.', 'Multiplica pelo de cima: ' + f(v / d) + ' × ' + a + ' = ' + f(v * a / d) + '.']); }
    if (/\biva\b/.test(t)) {
      const tx = (m = new RegExp(N + '%').exec(t)) ? num(m[1]) : 23, vs = t.replace(/\d+(?:[.,]\d+)?%/, ' ').match(/\d+(?:[.,]\d+)?/); if (!vs) return null; const v = num(vs[0]), nota = m ? [] : ['Usei a taxa normal do continente, 23%. Se for outra, escreve-a: «IVA a 6% de ' + f(v) + '».'];
      if (/\b(sem (o )?iva|tirar (o )?iva|retirar (o )?iva|iva incluido|com iva incluido|ja com iva)\b/.test(t)) return R('Sem IVA: ' + eur(q, v / (1 + tx / 100)), ['O preço com IVA é ' + f(100 + tx) + '% do preço sem IVA.', 'Divide por ' + f(1 + tx / 100) + ': ' + f(v) + ' ÷ ' + f(1 + tx / 100) + ' = ' + eur(q, v / (1 + tx / 100)) + '.', 'O IVA é a diferença: ' + eur(q, v - v / (1 + tx / 100)) + '.'].concat(nota));
      return R('Com IVA: ' + eur(q, v * (1 + tx / 100)), ['O IVA é ' + f(tx) + '% de ' + f(v) + ': ' + f(v) + ' × ' + f(tx / 100) + ' = ' + eur(q, v * tx / 100) + '.', 'Soma ao preço: ' + f(v) + ' + ' + f(v * tx / 100, 2) + ' = ' + eur(q, v * (1 + tx / 100)) + '.'].concat(nota));
    }
    const des = /\b(descontos?|menos|baixou|baixa|saldos?|reducao)\b/.test(t), sob = /\b(aumentos?|aumentou|subiu|sobe|acrescimo)\b/.test(t);
    if ((des || sob) && (m = new RegExp(N + '%').exec(t))) { const p = num(m[1]), vs = t.replace(m[0], ' ').match(/\d+(?:[.,]\d+)?/); if (vs) { const v = num(vs[0]), x = v * p / 100, s = des ? -1 : 1; return R((des ? 'Pagas ' : 'Fica em ') + eur(q, v + s * x), [f(p) + '% de ' + f(v) + ': ' + f(v) + ' × ' + f(p / 100) + ' = ' + f(x, 2) + '. É o ' + (des ? 'desconto' : 'aumento') + '.', (des ? 'Tira-o do preço: ' + f(v) + ' − ' : 'Soma-o: ' + f(v) + ' + ') + f(x, 2) + ' = ' + eur(q, v + s * x) + '.', 'Numa só conta: ' + f(v) + ' × ' + f(1 + s * p / 100) + '.']); } }
    if ((m = new RegExp('(?:que|qual a?) percentagem (?:e|sao|representa) ' + N + ' (?:de|em) ' + N).exec(t)) || (m = new RegExp('^' + N + ' (?:em|de) ' + N + ' em percentagem').exec(t))) { const a = num(m[1]), v = num(m[2]); if (v) return R(f(a) + ' em ' + f(v) + ' são ' + f(a / v * 100, 2) + '%', ['Divide: ' + f(a) + ' ÷ ' + f(v) + ' = ' + f(a / v) + '.', 'Multiplica por 100: ' + f(a / v * 100, 2) + '%.']); }
    return null;
  }
  // equações do 1.º e do 2.º grau com x: lê a expressão para um polinómio [c, b, a]
  function poli(s) {
    const T = s.replace(/x²|x\^2|x\*\*2/g, 'q').replace(/\s/g, '').match(/\d+(?:\.\d+)?|[xq()+\-*/]/g) || []; if (T.join('') !== s.replace(/x²|x\^2|x\*\*2/g, 'q').replace(/\s/g, '')) throw 0; let i = 0;
    const mul = (p, r) => { const o = [0, 0, 0, 0, 0]; p.forEach((a, k) => r.forEach((c, j) => { if (a && c) { if (k + j > 2) throw 0; o[k + j] += a * c; } })); return o.slice(0, 3); };
    const F = () => { const t = T[i++]; if (t === '(') { const v = S(); if (T[i++] !== ')') throw 0; return v; } if (t === '-') return F().map(v => -v); if (t === '+') return F(); if (t === 'x') return [0, 1, 0]; if (t === 'q') return [0, 0, 1]; if (!/^\d/.test(t || '')) throw 0; return [+t, 0, 0]; };
    const M = () => { let v = F(); for (;;) { const t = T[i]; if (t === '*') { i++; v = mul(v, F()); } else if (t === '/') { i++; const d = F(); if (d[1] || d[2] || !d[0]) throw 0; v = v.map(a => a / d[0]); } else if (t === '(' || t === 'x' || t === 'q') v = mul(v, F()); else return v; } };
    function S() { let v = M(); while (T[i] === '+' || T[i] === '-') { const t = T[i++], r = M(); v = v.map((a, k) => t === '+' ? a + r[k] : a - r[k]); } return v; }
    const v = S(); if (i !== T.length) throw 0; return v;
  }
  const meia = v => { const d = 1 / Math.abs(v); return d > 1.5 && Math.abs(d - Math.round(d)) < 1e-9 ? Math.round(d) : 0; };   // 0,5x escreve-se x/2
  const mono = p => { const L = [[p[2], 'x²'], [p[1], 'x'], [p[0], '']].filter(x => Math.abs(x[0]) > 1e-12); return L.length ? L.map(([v, n], k) => (v < 0 ? (k ? ' − ' : '−') : k ? ' + ' : '') + (n && meia(v) ? n + '/' + meia(v) : (n && Math.abs(Math.abs(v) - 1) < 1e-12 ? '' : f(Math.abs(v))) + n)).join('') : '0'; };
  const fra = (a, d) => { const v = a / d; if (Math.abs(v - Math.round(v * 1e4) / 1e4) < 1e-12 || !Number.isInteger(a) || !Number.isInteger(d)) return f(v); const g = (x, y) => y ? g(y, x % y) : Math.abs(x), k = g(a, d), s = d < 0 ? -1 : 1; return (s * a / k) + '/' + (s * d / k) + ' (cerca de ' + f(v, 2) + ')'; };
  function equacao(q) {
    const m = /^(?:(?:resolve|resolver|calcula|quanto (?:e|vale)|qual e|descobre|acha|encontra)(?: o)?(?: valor de)?(?: x(?= (?:em|se|na|quando) ))?(?: em| se| na| a| quando)?(?: equacao)?:? )?([\dxX²^*/+\-−().,\s·:÷]+=[\dxX²^*/+\-−().,\s·:÷]+)$/.exec(q.replace(/x2(?!\d)/g, 'x²')); if (!m || !/x/i.test(m[1])) return null;
    const s = m[1].toLowerCase().replace(/,/g, '.').replace(/−/g, '-').replace(/[·]/g, '*').replace(/[:÷]/g, '/').split('='); if (s.length !== 2) return null;
    let e, d; try { e = poli(s[0]); d = poli(s[1]); } catch (x) { return null; }
    const a = e[2] - d[2], bb = e[1] - d[1], c = e[0] - d[0], cru = z => z.trim().replace(/x\^2/g, 'x²').replace(/\*/g, ' × ').replace(/-/g, '−').replace(/\./g, ',').replace(/\s+/g, ' '), L = [], se = cru(s[0]).replace(/\s/g, ''), sd = cru(s[1]).replace(/\s/g, ''), me = mono(e), md = mono(d);
    if (se !== me.replace(/\s/g, '') || sd !== md.replace(/\s/g, '')) L.push('Faz as contas de cada lado: ' + me + ' = ' + md + '.');
    if (Math.abs(a) > 1e-12) {
      if (d.some(v => v)) L.push('Passa tudo para o lado esquerdo: ' + mono([c, bb, a]) + ' = 0.');
      const D = bb * bb - 4 * a * c; L.push('Lê os coeficientes: a = ' + f(a) + ', b = ' + f(bb) + ', c = ' + f(c) + '.', 'Calcula b² − 4ac: ' + f(bb * bb) + ' − ' + f(4 * a * c).replace(/^−(.+)$/, '(−$1)') + ' = ' + f(D) + '.');
      if (D < -1e-12) { L.push('Dá negativo: não há nenhum número real que sirva.'); return R('Sem solução nos números reais', L); }
      const x1 = (-bb - Math.sqrt(Math.max(0, D))) / (2 * a), x2 = (-bb + Math.sqrt(Math.max(0, D))) / (2 * a), o = [x1, x2].sort((u, v) => u - v).map(v => f(v)); L.push('Usa x = (−b ± √(b² − 4ac)) ÷ 2a, com √' + f(D) + ' = ' + f(Math.sqrt(Math.max(0, D))) + '.');
      return R(D < 1e-12 ? 'x = ' + o[0] : 'x = ' + o[0] + ' ou x = ' + o[1], L, ['Fórmula resolvente']);
    }
    if (Math.abs(bb) < 1e-12) return Math.abs(c) < 1e-12 ? R('Qualquer número serve', L.concat(['Os dois lados ficam iguais, seja qual for o x.'])) : R('Impossível', L.concat(['O x desaparece e fica ' + f(e[0]) + ' = ' + f(d[0]) + ', que é falso. Não há solução.']));
    if (d[1] || e[0]) L.push('Junta os x de um lado e os números do outro. O que muda de lado troca de sinal: ' + mono([0, bb, 0]) + ' = ' + f(-c) + '.');
    if (meia(bb)) L.push('Multiplica os dois lados por ' + (bb < 0 ? '−' : '') + meia(bb) + ': x = ' + fra(-c, bb) + '.');
    else if (Math.abs(bb - 1) > 1e-12) L.push('Divide os dois lados por ' + f(bb) + ': x = ' + fra(-c, bb) + '.');
    const x = -c / bb, ve = e[1] * x + e[0]; L.push('Confirma: pondo x = ' + f(x) + ', os dois lados dão ' + f(ve) + '.');
    return R('x = ' + fra(-c, bb), L);
  }
  const lerLista = s => { const t = s.replace(/\be\b/g, ';').replace(/\b(valores|numeros|dados|notas|idades)\b/g, '').trim(); if (!/^[\d\s,.;-]+$/.test(t)) return null; const L = t.split(/;|,\s+|\s+/).map(x => x.replace(/,$/, '').trim()).filter(Boolean).map(num); return L.length < 2 || L.some(x => !isFinite(x)) ? null : L; };
  function estatistica(q) {
    const m = /\b(desvio[ -]padrao|variancia|moda|amplitude)\b (?:amostral |populacional )?(?:de |dos |das |destes |entre )*(.+)$/.exec(q); if (!m || !/\d/.test(m[2])) return null; const L = lerLista(m[2]); if (!L) return null;
    const S = L.reduce((a, c) => a + c, 0), M = S / L.length, O = [...L].sort((x, y) => x - y);
    if (m[1] === 'amplitude') return R('Amplitude: ' + f(O[O.length - 1] - O[0]), ['O maior é ' + f(O[O.length - 1]) + ' e o menor é ' + f(O[0]) + '.', 'Subtrai: ' + f(O[O.length - 1]) + ' − ' + f(O[0]) + ' = ' + f(O[O.length - 1] - O[0]) + '.']);
    if (m[1] === 'moda') { const C = {}; L.forEach(x => { C[x] = (C[x] || 0) + 1; }); const mx = Math.max(...Object.values(C)), W = Object.keys(C).filter(k => C[k] === mx).map(Number).sort((x, y) => x - y).map(x => f(x)); return mx === 1 ? R('Não há moda', ['Cada número aparece uma só vez.']) : R('Moda: ' + W.join(' e '), ['Conta quantas vezes aparece cada número. ' + W.join(' e ') + (W.length > 1 ? ' aparecem' : ' aparece') + ' ' + mx + ' vezes, mais do que os outros.']); }
    const Q = L.reduce((a, c) => a + (c - M) ** 2, 0), n = L.length, dp = m[1] !== 'variancia', po = Q / n, am = Q / (n - 1), P = ['Média: ' + f(S) + ' ÷ ' + n + ' = ' + f(M) + '.', 'Distância de cada número à média, ao quadrado: ' + L.map(x => '(' + f(x) + ' − ' + f(M) + ')² = ' + f((x - M) ** 2)).join('; ') + '.', 'Soma: ' + f(Q) + '.', 'Se os números são todos os que há (população), divide por ' + n + ': ' + f(po) + (dp ? ', e a raiz é ' + f(Math.sqrt(po), 2) : '') + '.', 'Se são só uma amostra, divide por ' + (n - 1) + ': ' + f(am) + (dp ? ', e a raiz é ' + f(Math.sqrt(am), 2) : '') + '.'];
    return R(dp ? 'Desvio padrão: ' + f(Math.sqrt(po), 2) + ' (população) ou ' + f(Math.sqrt(am), 2) + ' (amostra)' : 'Variância: ' + f(po, 2) + ' (população) ou ' + f(am, 2) + ' (amostra)', P);
  }
  const CALCULA = [
    [/\bmediana\b/, 'Calcular a mediana', ['Põe os números por ordem.', 'Se são ímpares, a mediana é o do meio. Em 3, 5, 9, é 5.', 'Se são pares, é a média dos dois do meio. Em 3, 5, 7, 9, é (5 + 7) ÷ 2 = 6.'], 'mediana de 3 5 7 9'],
    [/\bmedia\b(?!.*\b(psicologia|ingles)\b)/, 'Calcular a média', ['Soma todos os números. Em 12, 15 e 9, dá 36.', 'Divide por quantos são: 36 ÷ 3 = 12.'], 'média de 12 15 9'],
    [/\bmoda\b/, 'Encontrar a moda', ['Conta quantas vezes aparece cada número.', 'A moda é o que aparece mais. Em 2, 3, 3, 5, é 3.', 'Pode haver duas modas, ou nenhuma.'], 'moda de 2 3 3 5'],
    [/\bdesvio[ -]padrao\b/, 'Calcular o desvio padrão', ['Calcula a média. Em 2, 4, 6, é 4.', 'Tira a média a cada número e eleva ao quadrado: 4, 0, 4.', 'Soma: 8.', 'Divide por quantos são (população) ou por menos um (amostra): 8 ÷ 3 ou 8 ÷ 2.', 'Faz a raiz quadrada: cerca de 1,63 ou 2.'], 'desvio padrão de 2 4 6'],
    [/\bamplitude\b/, 'Calcular a amplitude', ['Encontra o maior e o menor.', 'Subtrai. Em 3, 8, 12, é 12 − 3 = 9.'], 'amplitude de 3 8 12'],
    [/\bdescontos?\b/, 'Calcular um desconto', ['Passa a percentagem a decimal: 15% é 0,15.', 'Multiplica pelo preço: 80 × 0,15 = 12.', 'Tira do preço: 80 − 12 = 68.'], '15% de desconto em 80 euros'],
    [/\biva\b/, 'Calcular o IVA', ['Multiplica o preço pela taxa: 100 × 0,23 = 23.', 'Soma: 123.', 'Para tirar o IVA, divide: 123 ÷ 1,23 = 100.', 'No continente, a taxa normal é 23%, a intermédia 13% e a reduzida 6%.'], 'IVA de 100 euros'],
    [/\bpercentage(m|ns)\b/, 'Calcular uma percentagem', ['Divide a percentagem por 100: 20% é 0,20.', 'Multiplica: 20% de 350 é 0,20 × 350 = 70.', 'Para saber que percentagem é 12 de 48, divide e multiplica por 100: 25%.'], '20% de 350'],
    [/\bequac(ao|oes)\b.*\b(primeiro|1\.?o?) grau\b|\bresolver? (uma )?equac(ao|oes)\b(?!.*segundo)/, 'Resolver uma equação do 1.º grau', ['Desfaz os parênteses e faz as contas de cada lado.', 'Junta os x de um lado e os números do outro. O que muda de lado troca de sinal.', 'Divide pelo número que está com o x.', 'Põe o resultado no lugar do x e confirma.'], 'resolve 2x + 3 = 11'],
    [/\bregra de (3|tres)( simples)?\b/, 'Usar a regra de três simples', ['Escreve os pares: 3 cadernos custam 6 €, 5 cadernos custam x.', 'Multiplica em cruz: 5 × 6 = 30.', 'Divide pelo que sobra: 30 ÷ 3 = 10 €.', 'Só serve se as duas coisas crescem juntas, na mesma proporção.'], '']
  ];
  const calcula = q => { if (!/^(como|de que forma|qual e a formula|que formula|quais (sao )?os passos)\b/.test(q) || !/\b(calcul\w+|fac\w+|faz\w*|resolv\w+|encontr\w+|descobr\w+|ach\w+|us\w+|tir\w+|formula|passos)\b/.test(q) || /\b(python|excel|blender)\b/.test(q)) return null; const x = CALCULA.find(c => c[0].test(q)); return x ? Object.assign({ text: [b(x[1])].concat(x[2].map((p, i) => (i + 1) + '. ' + p)).join('\n'), conf: 1, inteira: true, fonte: 'Explicado pelo Nex, com contas feitas.', did: 'mat' }, x[3] ? { sugestoes: [x[3].replace(/^./, c => c.toUpperCase())] } : {}) : null; };

  /* ---------- 4. autores: [nome para mostrar, expressão, nascimento, terra, morte, terra, o que se estuda dele, matéria, tópico] ---------- */
  const AUTORES = [
    ['Fernando Pessoa', 'pessoa', '13 de junho de 1888', 'em Lisboa', '30 de novembro de 1935', 'em Lisboa', 'Estuda-se a poesia do ortónimo, os heterónimos e «Mensagem».', 'portugues', 'c-pt-ortonimo'],
    ['Alberto Caeiro', 'caeiro', '1889', 'em Lisboa', '1915', 'em Lisboa', 'É um heterónimo: estas datas foram inventadas por Fernando Pessoa.', 'portugues', 'c-pt-caeiro-reis'],
    ['Ricardo Reis', 'ricardo reis', '1887', 'no Porto', '', '', 'É um heterónimo de Fernando Pessoa, que nunca lhe deu data de morte.', 'portugues', 'c-pt-caeiro-reis'],
    ['Álvaro de Campos', 'alvaro de campos', '15 de outubro de 1890', 'em Tavira', '', '', 'É um heterónimo de Fernando Pessoa, que nunca lhe deu data de morte.', 'portugues', 'c-pt-alvaro-campos'],
    ['Luís de Camões', 'camoes', 'cerca de 1524', 'talvez em Lisboa', '10 de junho de 1580', 'em Lisboa', 'Não se sabe ao certo onde nem quando nasceu. Estudam-se a poesia lírica e «Os Lusíadas».', 'portugues', 'c-pt-sonetos'],
    ['Gil Vicente', 'gil vicente', 'cerca de 1465', 'num sítio que não se conhece', 'cerca de 1536', '', 'Estuda-se a «Farsa de Inês Pereira».', 'portugues', 'c-pt-farsa'],
    ['Fernão Lopes', 'fernao lopes', 'entre 1380 e 1390', 'talvez em Lisboa', 'cerca de 1460', '', 'Estuda-se a «Crónica de D. João I».', 'portugues', 'c-pt-fernao-lopes'],
    ['Padre António Vieira', 'antonio vieira|padre vieira', '6 de fevereiro de 1608', 'em Lisboa', '18 de julho de 1697', 'na Baía, no Brasil', 'Estuda-se o «Sermão de Santo António».', 'portugues', 'c-pt-sermao-barroco'],
    ['Almeida Garrett', 'garrett', '4 de fevereiro de 1799', 'no Porto', '9 de dezembro de 1854', 'em Lisboa', 'Estuda-se «Frei Luís de Sousa».', 'portugues', 'c-pt-frei-luis'],
    ['Alexandre Herculano', 'herculano', '28 de março de 1810', 'em Lisboa', '1877', 'em Vale de Lobos, perto de Santarém', 'É, com Garrett, o nome maior do Romantismo português.', 'portugues', ''],
    ['Camilo Castelo Branco', 'camilo', '16 de março de 1825', 'em Lisboa', '1 de junho de 1890', 'em São Miguel de Seide', 'Estuda-se «Amor de Perdição».', 'portugues', 'c-pt-amor-perdicao'],
    ['Eça de Queirós', 'eca( de queiroz?s?)?', '25 de novembro de 1845', 'na Póvoa de Varzim', '16 de agosto de 1900', 'em Paris', 'Estuda-se «Os Maias».', 'portugues', 'c-pt-maias'],
    ['Antero de Quental', 'antero', '18 de abril de 1842', 'em Ponta Delgada', '11 de setembro de 1891', 'em Ponta Delgada', 'Estudam-se os sonetos.', 'portugues', 'c-pt-antero'],
    ['Cesário Verde', 'cesario', '25 de fevereiro de 1855', 'em Lisboa', '19 de julho de 1886', 'em Lisboa', 'Estuda-se «O Livro de Cesário Verde».', 'portugues', 'c-pt-cesario'],
    ['José Saramago', 'saramago', '16 de novembro de 1922', 'na Azinhaga, Golegã', '18 de junho de 2010', 'em Lanzarote', 'Ganhou o Nobel da Literatura em 1998.', 'portugues', 'c-pt-saramago'],
    ['Sophia de Mello Breyner Andresen', 'sophia|sofia de mello', '6 de novembro de 1919', 'no Porto', '2 de julho de 2004', 'em Lisboa', 'Ganhou o Prémio Camões em 1999.', 'portugues', 'c-pt-conto-poesia'],
    ['Miguel Torga', 'torga', '12 de agosto de 1907', 'em São Martinho de Anta', '17 de janeiro de 1995', 'em Coimbra', 'O nome verdadeiro era Adolfo Correia da Rocha.', 'portugues', 'c-pt-conto-poesia'],
    ['Eugénio de Andrade', 'eugenio de andrade', '19 de janeiro de 1923', 'na Póvoa de Atalaia, Fundão', '13 de junho de 2005', 'no Porto', 'Ganhou o Prémio Camões em 2001.', 'portugues', 'c-pt-conto-poesia'],

    ['Sócrates', 'socrates', 'cerca de 470 a.C.', 'em Atenas', '399 a.C.', 'em Atenas', 'Não deixou nada escrito: conhece-se pelos diálogos de Platão.', 'filosofia', ''],
    ['Platão', 'platao', 'cerca de 427 a.C.', 'em Atenas', 'cerca de 347 a.C.', 'em Atenas', 'Foi aluno de Sócrates e fundou a Academia.', 'filosofia', ''],
    ['Aristóteles', 'aristoteles', '384 a.C.', 'em Estagira', '322 a.C.', 'em Cálcis', 'Foi aluno de Platão e fundou o Liceu.', 'filosofia', ''],
    ['Santo Anselmo', 'anselmo', 'cerca de 1033', 'em Aosta, na Itália de hoje', '1109', 'em Cantuária, na Inglaterra', 'É o autor do argumento ontológico.', 'filosofia', ''],
    ['São Tomás de Aquino', 'tomas de aquino|aquino', 'cerca de 1225', 'em Roccasecca, na Itália de hoje', '1274', 'em Fossanova', 'É o autor das cinco vias.', 'filosofia', ''],
    ['René Descartes', 'descartes', '31 de março de 1596', 'em La Haye, na França', '11 de fevereiro de 1650', 'em Estocolmo', 'Estuda-se a dúvida metódica e o cogito.', 'filosofia', ''],
    ['Blaise Pascal', 'pascal', '19 de junho de 1623', 'em Clermont-Ferrand', '19 de agosto de 1662', 'em Paris', 'É o autor da aposta sobre a existência de Deus.', 'filosofia', ''],
    ['Leibniz', 'leibniz', '1 de julho de 1646', 'em Leipzig', '14 de novembro de 1716', 'em Hanôver', 'Defendeu que este é o melhor dos mundos possíveis.', 'filosofia', ''],
    ['David Hume', 'hume', '1711', 'em Edimburgo', '25 de agosto de 1776', 'em Edimburgo', 'Estuda-se o empirismo e o problema da indução.', 'filosofia', ''],
    ['Immanuel Kant', 'kant', '22 de abril de 1724', 'em Königsberg, hoje Kaliningrado', '12 de fevereiro de 1804', 'em Königsberg', 'Estuda-se a ética do dever e o imperativo categórico.', 'filosofia', ''],
    ['John Stuart Mill', 'stuart mill|\\bmill', '20 de maio de 1806', 'em Londres', '1873', 'em Avinhão', 'Estuda-se o utilitarismo.', 'filosofia', ''],
    ['Karl Popper', 'popper', '28 de julho de 1902', 'em Viena', '17 de setembro de 1994', 'em Londres', 'Estuda-se o falsificacionismo.', 'filosofia', ''],
    ['Thomas Kuhn', 'kuhn', '18 de julho de 1922', 'em Cincinnati, nos Estados Unidos', '17 de junho de 1996', 'em Cambridge, nos Estados Unidos', 'Estudam-se os paradigmas e as revoluções científicas.', 'filosofia', ''],
    ['John Rawls', 'rawls', '21 de fevereiro de 1921', 'em Baltimore, nos Estados Unidos', '24 de novembro de 2002', 'em Lexington, nos Estados Unidos', 'Estuda-se a justiça como equidade e o véu de ignorância.', 'filosofia', ''],
    ['Robert Nozick', 'nozick', '16 de novembro de 1938', 'em Nova Iorque', '23 de janeiro de 2002', 'em Cambridge, nos Estados Unidos', 'Estuda-se a crítica libertarista a Rawls.', 'filosofia', ''],

    ['Sigmund Freud', 'freud', '6 de maio de 1856', 'em Freiberg, hoje Příbor, na Chéquia', '23 de setembro de 1939', 'em Londres', 'Fundou a psicanálise.', 'psicologia', ''],
    ['Jean Piaget', 'piaget', '9 de agosto de 1896', 'em Neuchâtel, na Suíça', '16 de setembro de 1980', 'em Genebra', 'Estudam-se os estádios do desenvolvimento cognitivo.', 'psicologia', ''],
    ['Lev Vygotsky', 'vygotsky|vigotski|vygotski', '1896', 'em Orsha, na Bielorrússia de hoje', '11 de junho de 1934', 'em Moscovo', 'Estuda-se a zona de desenvolvimento próximo.', 'psicologia', ''],
    ['Ivan Pavlov', 'pavlov', '1849', 'em Riazan, na Rússia', '27 de fevereiro de 1936', 'em Leninegrado, hoje São Petersburgo', 'Estuda-se o condicionamento clássico.', 'psicologia', ''],
    ['John Watson', 'watson', '9 de janeiro de 1878', 'na Carolina do Sul, nos Estados Unidos', '1958', 'nos Estados Unidos', 'É o fundador do behaviorismo.', 'psicologia', ''],
    ['B. F. Skinner', 'skinner', '20 de março de 1904', 'na Pensilvânia, nos Estados Unidos', '18 de agosto de 1990', 'em Cambridge, nos Estados Unidos', 'Estuda-se o condicionamento operante.', 'psicologia', ''],
    ['Wilhelm Wundt', 'wundt', '16 de agosto de 1832', 'em Neckarau, na Alemanha', '31 de agosto de 1920', 'perto de Leipzig', 'Abriu em 1879, em Leipzig, o primeiro laboratório de psicologia.', 'psicologia', ''],
    ['Albert Bandura', 'bandura', '4 de dezembro de 1925', 'em Mundare, no Canadá', '26 de julho de 2021', 'em Stanford, nos Estados Unidos', 'Estuda-se a aprendizagem social.', 'psicologia', ''],
    ['Erik Erikson', 'erikson', '15 de junho de 1902', 'em Frankfurt', '12 de maio de 1994', 'em Harwich, nos Estados Unidos', 'Estudam-se os oito estádios psicossociais.', 'psicologia', ''],
    ['John Bowlby', 'bowlby', '26 de fevereiro de 1907', 'em Londres', '2 de setembro de 1990', 'na ilha de Skye, na Escócia', 'Estuda-se a teoria da vinculação.', 'psicologia', ''],
    ['Aaron Beck', 'beck', '18 de julho de 1921', 'em Providence, nos Estados Unidos', '1 de novembro de 2021', 'em Filadélfia', 'Criou a terapia cognitiva.', 'psicologia', ''],
    ['Carl Rogers', 'rogers', '8 de janeiro de 1902', 'em Oak Park, nos Estados Unidos', '4 de fevereiro de 1987', 'na Califórnia', 'Criou a terapia centrada na pessoa.', 'psicologia', ''],
    ['Abraham Maslow', 'maslow', '1 de abril de 1908', 'em Nova Iorque', '8 de junho de 1970', 'na Califórnia', 'É o autor da hierarquia das necessidades.', 'psicologia', ''],
    ['Solomon Asch', 'asch', '14 de setembro de 1907', 'em Varsóvia', '20 de fevereiro de 1996', 'na Pensilvânia, nos Estados Unidos', 'Estuda-se a experiência do conformismo.', 'psicologia', ''],
    ['Stanley Milgram', 'milgram', '15 de agosto de 1933', 'em Nova Iorque', '20 de dezembro de 1984', 'em Nova Iorque', 'Estuda-se a experiência da obediência.', 'psicologia', ''],
    ['António Damásio', 'damasio', '25 de fevereiro de 1944', 'em Lisboa', '', '', 'Estuda-se a relação entre emoção e razão.', 'psicologia', ''],

    ['Leonardo da Vinci', 'da vinci|leonardo', '15 de abril de 1452', 'em Vinci, na Toscana', '2 de maio de 1519', 'em Amboise, na França', 'Pintou a «Mona Lisa» e «A Última Ceia».', 'hca', ''],
    ['Miguel Ângelo', 'miguel angelo|michelangelo', '6 de março de 1475', 'em Caprese, na Toscana', '18 de fevereiro de 1564', 'em Roma', 'Esculpiu o «David» e pintou o teto da Capela Sistina.', 'hca', ''],
    ['Rafael', 'rafael', '1483', 'em Urbino', '6 de abril de 1520', 'em Roma', 'Pintou «A Escola de Atenas».', 'hca', ''],
    ['Caravaggio', 'caravaggio', '1571', 'em Milão', '18 de julho de 1610', 'em Porto Ercole', 'É o nome maior do claro-escuro barroco.', 'hca', ''],
    ['Bernini', 'bernini', '7 de dezembro de 1598', 'em Nápoles', '28 de novembro de 1680', 'em Roma', 'Fez «O Êxtase de Santa Teresa» e a colunata de São Pedro.', 'hca', ''],
    ['Diego Velázquez', 'velazquez', '1599', 'em Sevilha', '6 de agosto de 1660', 'em Madrid', 'Pintou «As Meninas».', 'hca', ''],
    ['Rembrandt', 'rembrandt', '15 de julho de 1606', 'em Leida', '4 de outubro de 1669', 'em Amesterdão', 'Pintou «A Ronda da Noite».', 'hca', ''],
    ['Mozart', 'mozart', '27 de janeiro de 1756', 'em Salzburgo', '5 de dezembro de 1791', 'em Viena', 'Compôs «As Bodas de Fígaro».', 'hca', ''],
    ['Claude Monet', 'monet', '14 de novembro de 1840', 'em Paris', '5 de dezembro de 1926', 'em Giverny', 'O quadro «Impressão, Nascer do Sol» deu o nome ao Impressionismo.', 'hca', ''],
    ['Paul Cézanne', 'cezanne', '19 de janeiro de 1839', 'em Aix-en-Provence', '22 de outubro de 1906', 'em Aix-en-Provence', 'Abriu caminho ao Cubismo.', 'hca', ''],
    ['Vincent van Gogh', 'van gogh', '30 de março de 1853', 'em Zundert, nos Países Baixos', '29 de julho de 1890', 'em Auvers-sur-Oise, na França', 'Pintou «A Noite Estrelada».', 'hca', ''],
    ['Antoni Gaudí', 'gaudi', '25 de junho de 1852', 'em Reus, na Catalunha', '10 de junho de 1926', 'em Barcelona', 'É o autor da Sagrada Família.', 'hca', ''],
    ['Wassily Kandinsky', 'kandinsky', '1866', 'em Moscovo', '13 de dezembro de 1944', 'em Neuilly-sur-Seine', 'É um dos primeiros pintores abstratos.', 'hca', ''],
    ['Piet Mondrian', 'mondrian', '7 de março de 1872', 'em Amersfoort, nos Países Baixos', '1 de fevereiro de 1944', 'em Nova Iorque', 'É o nome maior do Neoplasticismo.', 'hca', ''],
    ['Pablo Picasso', 'picasso', '25 de outubro de 1881', 'em Málaga', '8 de abril de 1973', 'em Mougins, na França', 'Pintou «Guernica» e, com Braque, criou o Cubismo.', 'hca', ''],
    ['Marcel Duchamp', 'duchamp', '28 de julho de 1887', 'em Blainville-Crevon, na França', '2 de outubro de 1968', 'em Neuilly-sur-Seine', 'É o autor dos ready-mades.', 'hca', ''],
    ['Le Corbusier', 'corbusier', '6 de outubro de 1887', 'em La Chaux-de-Fonds, na Suíça', '27 de agosto de 1965', 'em Roquebrune-Cap-Martin, na França', 'Escreveu os cinco pontos da arquitetura moderna.', 'hca', ''],
    ['Salvador Dalí', 'dali', '11 de maio de 1904', 'em Figueres', '23 de janeiro de 1989', 'em Figueres', 'É um dos nomes maiores do Surrealismo.', 'hca', ''],
    ['Amadeo de Souza-Cardoso', 'amadeo', '14 de novembro de 1887', 'em Manhufe, Amarante', '25 de outubro de 1918', 'em Espinho', 'É um dos primeiros modernistas portugueses.', 'hca', ''],
    ['Almada Negreiros', 'almada', '7 de abril de 1893', 'em São Tomé', '15 de junho de 1970', 'em Lisboa', 'Escreveu o «Manifesto Anti-Dantas» e fez parte da geração de «Orpheu».', 'hca', ''],
    ['Paula Rego', 'paula rego', '26 de janeiro de 1935', 'em Lisboa', '8 de junho de 2022', 'em Londres', 'Pintou histórias tiradas de contos e da vida das mulheres.', 'hca', ''],
    ['Álvaro Siza Vieira', 'siza', '25 de junho de 1933', 'em Matosinhos', '', '', 'Ganhou o Prémio Pritzker em 1992.', 'hca', ''],
    ['Johannes Itten', 'itten', '11 de novembro de 1888', 'na Suíça', '25 de março de 1967', 'em Zurique', 'Estudam-se os sete contrastes de cor.', 'desenho', 'c-contrastes'],
    ['William Shakespeare', 'shakespeare', '1564', 'em Stratford-upon-Avon', '23 de abril de 1616', 'em Stratford-upon-Avon', 'Escreveu «Hamlet» e «Romeo and Juliet».', 'ingles', ''],
    ['Guido van Rossum', 'guido|van rossum', '31 de janeiro de 1956', 'nos Países Baixos', '', '', 'Criou o Python, que saiu em 1991.', 'python', '']
  ];
  function autor(q) {
    const o = /^quem (?:e que )?(pintou|escreveu|compos|esculpiu|criou|fundou|inventou) (?:o |a |os |as )?(.{4,40})$/.exec(q);   // «quem pintou a Mona Lisa»: a obra está na frase de cada autor
    if (o) { const y = AUTORES.find(a => nrm(a[6]).includes(o[2])); return y ? { text: b(y[0]) + '\n' + y[6] + '\n' + (/^\d{4}$/.test(y[2]) ? 'Nasceu em ' : 'Nasceu a ').replace('a ', /^(cerca|entre)|a\.C/.test(y[2]) ? '' : 'a ') + y[2] + ', ' + y[3] + '.', conf: 1, fonte: 'Autores do programa: ' + DN[y[7]] + '.', acoes: aula(y[7], y[8]), did: y[7] } : null; }
    if (!/\b(nasceu|nascimento|morreu|morte|faleceu|nascido|que idade tinha|em que (ano|seculo) viveu|quando viveu)\b/.test(q)) return null;
    const x = AUTORES.filter(a => new RegExp('\\b(' + a[1].replace(/\\b/g, '') + ')\\b').test(q)).sort((a, c) => c[0].length - a[0].length); if (!x.length) return null;
    const a = /\b(caeiro|ricardo reis|campos)\b/.test(q) ? x.find(y => /Caeiro|Reis|Campos/.test(y[0])) || x[0] : x[0], quando = d => /^\d{4}$|a\.C\.$/.test(d) && !/^cerca/.test(d) ? 'em ' + d : /^(cerca|entre)/.test(d) ? d : 'a ' + d;
    return { text: b(a[0]) + '\nNasceu ' + quando(a[2]) + ', ' + a[3] + '.' + (a[4] ? ' Morreu ' + quando(a[4]) + (a[5] ? ', ' + a[5] : '') + '.' : '') + '\n' + a[6], conf: 1, fonte: 'Autores do programa: ' + DN[a[7]] + '.', acoes: aula(a[7], a[8]), did: a[7] };
  }

  /* ---------- 5. palavras soltas ---------- */
  const GUARDA = {}, busca = x => GUARDA[x] || (GUARDA[x] = fetch('disc/dic/' + x + '.json').then(r => { if (!r.ok) throw new Error('http ' + r.status); return r.json(); }).catch(e => { delete GUARDA[x]; throw e; }));
  // as palavras do dia a dia, escritas à mão: aqui o dicionário aberto troca muitas vezes a ordem dos sentidos
  const COMUNS = 'cão:dog;cadela:dog;gato:cat;pássaro:bird;peixe:fish;cavalo:horse;vaca:cow;porco:pig;galinha:chicken, hen;coelho:rabbit;rato:mouse, rat;leão:lion;urso:bear;animal:animal;árvore:tree;flor:flower;erva:grass;folha:leaf, sheet;sol:sun;lua:moon;estrela:star;céu:sky;mar:sea;rio:river;praia:beach;montanha:mountain;chuva:rain;neve:snow;vento:wind;fogo:fire;água:water;terra:earth, land;criança:child;bebé:baby;rapaz:boy;rapariga:girl;homem:man;mulher:woman;pessoa:person;pessoas:people;pai:father;mãe:mother;pais:parents;irmão:brother;irmã:sister;filho:son;filha:daughter;avô:grandfather;avó:grandmother;tio:uncle;tia:aunt;primo:cousin;marido:husband;família:family;amigo:friend;amiga:friend;namorado:boyfriend;namorada:girlfriend;vizinho:neighbour;professor:teacher;aluno:student, pupil;médico:doctor;enfermeiro:nurse;polícia:police;casa:house, home;quarto:bedroom, room;cozinha:kitchen;casa de banho:bathroom;sala:living room, room;porta:door;janela:window;mesa:table;cadeira:chair;cama:bed;chave:key;escola:school;turma:class;aula:lesson, class;livro:book;caderno:notebook;caneta:pen;lápis:pencil;mochila:backpack;teste:test;exame:exam;trabalho:work, job;trabalho de casa:homework;telemóvel:mobile phone;computador:computer;ecrã:screen;comida:food;pão:bread;queijo:cheese;leite:milk;ovo:egg;carne:meat;maçã:apple;laranja:orange;fruta:fruit;arroz:rice;sopa:soup;café:coffee;chá:tea;pequeno-almoço:breakfast;almoço:lunch;jantar:dinner;carro:car;autocarro:bus;comboio:train;avião:plane;barco:boat;bicicleta:bicycle, bike;rua:street;cidade:city, town;país:country;mundo:world;loja:shop;dinheiro:money;preço:price;roupa:clothes;camisola:jumper, sweater;calças:trousers;sapatos:shoes;casaco:coat, jacket;cabeça:head;cara:face;olho:eye;orelha:ear;nariz:nose;boca:mouth;mão:hand;braço:arm;perna:leg;pé:foot;coração:heart;cabelo:hair;dia:day;noite:night;manhã:morning;tarde:afternoon;semana:week;mês:month;ano:year;hoje:today;amanhã:tomorrow;ontem:yesterday;agora:now;sempre:always;nunca:never;às vezes:sometimes;tempo:time, weather;hora:hour;grande:big, large;pequeno:small, little;alto:tall, high;baixo:short, low;novo:new, young;velho:old;bom:good;mau:bad;bonito:beautiful, pretty;feio:ugly;feliz:happy;triste:sad;cansado:tired;zangado:angry;doente:ill, sick;forte:strong;fraco:weak;rápido:fast, quick;lento:slow;fácil:easy;difícil:difficult, hard;caro:expensive;barato:cheap;quente:hot;frio:cold;cheio:full;vazio:empty;branco:white;preto:black;vermelho:red;azul:blue;verde:green;amarelo:yellow;cor:colour;ser:be;estar:be;ter:have;fazer:do, make;dizer:say, tell;ir:go;vir:come;ver:see;olhar:look;ouvir:hear, listen;falar:speak, talk;ler:read;escrever:write;comer:eat;beber:drink;dormir:sleep;andar:walk;correr:run;brincar:play;jogar:play;estudar:study;aprender:learn;ensinar:teach;trabalhar:work;comprar:buy;vender:sell;pagar:pay;dar:give;receber:receive, get;ajudar:help;gostar:like;amar:love;querer:want;precisar:need;poder:can, may;saber:know;pensar:think;esquecer:forget;lembrar:remember;abrir:open;fechar:close;começar:start, begin;acabar:finish, end;esperar:wait, hope;encontrar:find, meet;perder:lose, miss;ganhar:win, earn;viver:live;morrer:die;viajar:travel;cantar:sing;dançar:dance;sim:yes;não:no, not;obrigado:thank you;por favor:please;desculpa:sorry;olá:hello;adeus:goodbye;bom dia:good morning;boa noite:good evening, good night;ajuda:help;saudade:longing, missing someone;ainda:still, yet;já:already;embora:although;porque:because, why;quem:who;quando:when;onde:where;como:how'.split(';').map(x => x.split(':')).map(([p, e]) => [p, e.split(', ')]);
  const semAc = x => x.normalize('NFD').replace(/[\u0300-\u036f]/g, ''), plural = w => [w, w.replace(/(ae|oe)s$/, 'ao'), w.replace(/ns$/, 'm'), w.replace(/ais$/, 'al'), w.replace(/es$/, ''), w.replace(/s$/, '')];
  const RT = /^(?:nex,? )?(?:traduz|traduzir|traduzes|traducao (?:de|da|do)|como (?:e que )?se diz|como digo|o que (?:quer dizer|significa)|qual e a traducao de)[:, ]+(.+)$/, IDI = /\b(?:em|para|de|do) (?:o )?(ingles|portugues)\b(?: (?:para|em) (?:ingles|portugues)\b)?/;
  const pedeTraducao = q => { const m = RT.exec(q); if (!m) return null; const cru = m[1], alvo = IDI.exec(cru), t = cru.replace(IDI, ' ').replace(/^(?:a |o )?(?:palavra|frase|expressao) /, '').replace(/^[\s:,-]+|[\s:,-]+$/g, '').replace(/\s+/g, ' '); if (/^o que (quer|sig)/.test(q) && !alvo) return null; return { t, para: alvo ? alvo[1] : null }; };
  const forma = async w => { const F = await busca('_formas'), L = [w].concat(Object.hasOwn(F, w) ? [F[w]] : [], w.replace(/ies$/, 'y'), w.replace(/(ed|ing)$/, ''), w.replace(/(ed|ing)$/, 'e'), w.replace(/es$/, ''), w.replace(/s$/, '')); for (const l of [...new Set(L)]) { if (l.length < 2 && l !== 'i') continue; const G = await busca(l[0]).catch(() => ({})); if (Object.hasOwn(G, l)) return [l, G[l]]; } return null; };
  // os dois sentidos têm de concordar: de «house» fica «casa», e não «teatro»; de «cão» fica «dog», e não «devil»
  const lugar = (X, p) => { let m = 99; X.forEach((s, i) => { const k = (s[3] || []).indexOf(p); if (k >= 0) m = Math.min(m, i * 2 + k); }); return m; };
  async function enPt(w) {
    const x = await forma(w); if (!x) return null; const [k, X] = x, mao = COMUNS.filter(c => c[1].includes(k)).map(c => c[0]); if (mao.length) { const s = X.find(y => y[2]); return { k, pts: mao.slice(0, 3), ex: s ? s[2] : '' }; }
    const PT = await busca('_pt'), T = {}; X.forEach(s => (s[3] || []).forEach(p => { if (!(p in T)) { const i = Object.hasOwn(PT, p) ? PT[p].indexOf(k) : -1; T[p] = (i < 0 ? 9 : i * 2) + lugar(X, p); } }));
    const o = Object.keys(T).sort((a, c) => T[a] - T[c]); if (!o.length) return null; const pts = o.filter((p, i) => !i || T[p] <= T[o[0]] + 2).slice(0, 3), ex = X.find(s => (s[3] || []).includes(pts[0]) && s[2]); return { k, pts, ex: ex ? ex[2] : '' };
  }
  async function ptEn(w) {
    const c0 = plural(w).map(z => COMUNS.find(c => semAc(c[0]) === z)).find(Boolean); if (c0) { const e = c0[1][0], G = / /.test(e) ? {} : await busca(e[0]).catch(() => ({})), s = Object.hasOwn(G, e) ? G[e].find(y => y[2]) : null; return { k: c0[0], en: c0[1], ex: s ? s[2] : '' }; }
    const PT = await busca('_pt'), K = Object.keys(PT), k = plural(w).map(z => K.find(x => semAc(x) === z)).find(Boolean); if (!k) return null;
    const C = PT[k].slice(0, 8), T = {}, ex = {}; for (let i = 0; i < C.length; i++) { const G = await busca(C[i][0]).catch(() => ({})), X = Object.hasOwn(G, C[i]) ? G[C[i]] : []; T[C[i]] = lugar(X, k) * 2 + i; const s = X.find(y => (y[3] || []).includes(k) && y[2]); ex[C[i]] = s ? s[2] : ''; }
    const o = C.slice().sort((a, c) => T[a] - T[c]), en = o.filter((p, i) => !i || T[p] <= T[o[0]] + 3).slice(0, 3); return { k, en, ex: ex[en[0]] };
  }
  async function traduz(txt) {
    const p = pedeTraducao(nrm(txt)); if (!p || !p.t) return null; const w = p.t.replace(/^(?:um|uma|o|a|os|as|the|to) (?=\S)/, '').replace(/[?!.,;:«»"]/g, '').trim();
    try {
      if (w.split(' ').length <= 2 || COMUNS.some(c => semAc(c[0]) === w)) {
        const a = p.para === 'ingles' ? null : await enPt(w), c = p.para === 'portugues' ? null : await ptEn(w);
        const frase = e => e ? '\n' + b('Numa frase') + ': ' + e.replace(/^./, x => x.toUpperCase()).replace(/([^.!?])$/, '$1.') : '';
        if (p.para === 'ingles' ? c : !a && c) return { text: b(c.k) + ' em inglês: ' + c.en.join(', ') + '.' + frase(c.ex), conf: 1, fonte: 'Dicionário da PRONEX.', did: 'ingles' };
        if (a) return { text: b(a.k) + ' em português: ' + a.pts.join(', ') + '.' + frase(a.ex), conf: 1, fonte: 'Dicionário da PRONEX.', did: 'ingles' };
        return { text: 'Não encontrei «' + w + '» no dicionário da app. Vê se está bem escrita, ou escreve-a no singular.', conf: 1 };
      }
      return { text: 'Não traduzo frases inteiras: podia trocar-te o sentido.\nEscreve a frase com o que já sabes e pergunta-me só a palavra que te falta: «como se diz cão em inglês».', conf: 1, did: 'ingles' };
    } catch (e) { return { text: 'O dicionário precisa de internet da primeira vez. Abre-o em Inglês, Aprender, e depois funciona sem rede.', conf: 1 }; }
  }

  /* ---------- «corrige esta frase»: mostra a regra, nunca a frase corrigida como certeza ---------- */
  const IRREG = { go: 'went', eat: 'ate', see: 'saw', have: 'had', buy: 'bought', come: 'came', do: 'did', make: 'made', take: 'took', get: 'got', write: 'wrote', read: 'read', run: 'ran', give: 'gave', say: 'said', tell: 'told', think: 'thought', find: 'found', leave: 'left', meet: 'met', speak: 'spoke', drink: 'drank', sleep: 'slept', know: 'knew', begin: 'began', break: 'broke', feel: 'felt', lose: 'lost', win: 'won', pay: 'paid', send: 'sent', teach: 'taught', wear: 'wore' };
  const EN_BASE = Object.keys(IRREG).concat(['play', 'work', 'like', 'want', 'study', 'live', 'watch', 'need', 'help', 'walk', 'talk', 'love', 'finish', 'start', 'visit', 'cook', 'listen']).join('|');
  function corrigeFrase(q) {
    const m = /^(?:nex,? )?(?:podes )?(?:corrige|corrigir|corriges|ve se|verifica|diz-me se|esta (?:certa|correta|bem|certo|correto)(?: esta| a)?(?: frase)?)(?:-me)?(.*)$/.exec(q); if (!m || !/\b(frase|texto|esta (bem|certo|certa|correto|correta))\b|:|corrige /.test(q)) return null;
    const s = m[1].replace(/^\s*(?:esta |a |o |este )?(?:frase|texto|paragrafo)?\s*(?:esta (?:bem|certa|correta))?\s*[:,-]?\s*/, '').trim(); const L = ['Não corrijo frases: se eu falhasse, ficavas com o erro. Mostro-te a regra e corriges tu.'], ing = s.split(' ').filter(w => /^(the|he|she|it|is|are|was|were|to|yesterday|have|has|i|you|they|we|go|goes|school|my|don't|didn't|can|more)$/.test(w)).length >= 2; let x;
    if (!s) return { text: L[0] + '\nEscreve a frase a seguir a «corrige», e digo-te a regra que se aplica.', conf: 1 };
    if (ing) {
      const passado = /\b(yesterday|last (night|week|month|year|summer)|\w+ ago|in (19|20)\d\d)\b/.exec(s);
      if ((x = /\b(didn'?t|did not|did (?:he|she|it|you|they|we|i)) (went|ate|saw|had|bought|came|made|took|got|gave|said|told|\w+ed)\b/.exec(s))) L.push(b('Depois de «did»') + ', o verbo volta à forma simples: didn\'t go, e não «didn\'t went».');
      else if (passado && (x = new RegExp('\\b(' + EN_BASE + ')(?:e?s)?\\b').exec(s))) L.push(b('Com «' + passado[0] + '»') + ', a ação já acabou: usa o past simple.', b(x[1]) + ' passa a ' + b(IRREG[x[1]] || (/e$/.test(x[1]) ? x[1] + 'd' : /[^aeiou]y$/.test(x[1]) ? x[1].slice(0, -1) + 'ied' : x[1] + 'ed')) + '.');
      else if ((x = new RegExp('\\b(he|she|it) (' + EN_BASE + ')\\b').exec(s))) L.push(b('Com he, she e it') + ', no present simple, o verbo leva «s»: ' + x[1] + ' ' + (x[2] === 'have' ? 'has' : x[2] + (/(o|ch|sh|ss|x)$/.test(x[2]) ? 'es' : 's').replace(/^/, '')).replace(/([^aeiou])ys$/, '$1ies') + '.');
      if (/\b(can|must|should|will|could|would|may|might) to\b/.test(s)) L.push(b('Depois de um verbo modal') + ' não se põe «to»: I can swim.');
      if (/\bmore \w+er\b/.test(s)) L.push(b('Comparativo') + ': ou «more», ou «-er», nunca os dois: taller; more expensive.');
      if (/\ba [aeio]\w+/.test(s)) L.push(b('Antes de um som de vogal') + ' é «an»: an apple, an hour.');
      if (/\b(have|has) \w+ .*\byesterday\b|\bi (am|'m) agree\b/.test(s)) L.push(/agree/.test(s) ? '«Agree» é um verbo: I agree.' : b('Present perfect') + ' não se usa com um tempo que já acabou, como «yesterday».');
      if (/\bpeople is\b/.test(s)) L.push('«People» é plural: people are.');
      if (L.length === 1) L.push('Confirma três coisas: o tempo do verbo bate com a palavra de tempo; com he, she e it há um «s»; cada verbo tem o seu sujeito.');
      return { text: L.join('\n'), conf: 1, inteira: true, fonte: 'Regras de inglês, na PRONEX.', did: 'ingles' };
    }
    const y = LINGUA.find(l => l[0].test(s)); if (y) L.push(b(y[1]), ...y[2]); else L.push('Confirma três coisas: o verbo concorda com o sujeito; não há vírgula entre os dois; cada «que» tem o seu verbo.', 'Se tens dúvida numa palavra, pergunta-me só por ela: «porque ou por que».');
    return { text: L.join('\n'), conf: 1, inteira: true, fonte: 'Dúvidas da língua, na PRONEX.', did: 'portugues' };
  }

  /* ---------- 6. quem quer desistir, quem não se concentra ---------- */
  // o perigo de vida responde-se antes de tudo (nexCrise, em 03-nucleo.js)
  const MALTRATO = /\b(batem-?me|bate-?me|abusa(m|ram)? de mim|ameacam-?me|tenho medo d[eo] (ir para casa|meu pai|minha mae))\b/;
  const DESISTE = /\b(quero|vou|apetece-?me|penso em|estou a pensar em|ando a pensar em) (desistir|deixar|largar|sair)( d[aeo]s?)? ?(a |o |os )?(escola|curso|estudos|estudar|tudo|12\.?o?|11\.?o?|10\.?o?|ano|secundario)\b|\b(odeio|detesto) (a escola|estudar|ir a escola)\b|\bnao quero (ir (a|para a) escola|continuar (na escola|a estudar))\b/;
  const CONCENTRA = /\bnao (me )?(consigo|estou a conseguir|sou capaz de) (me )?(concentrar|focar)(-?me)?\b|\b(como|para) (me )?(concentrar|concentro|focar|foco)(-?me)?\b|\bdistraio-me\b|\b(perco|falta de) (a )?concentracao\b|\bsempre (no|a olhar para o|a mexer no) telemovel\b/;
  function cuidado(q) {
    if (MALTRATO.test(q)) return { text: 'Isso não é culpa tua, e há quem te possa ajudar.\nLiga para a SOS Criança, ' + b('116 111') + '. É gratuito e ouvem-te sem julgar.\nSe estás em perigo neste momento, liga ' + b('112') + '.\nConta também a um adulto em quem confies: um professor, o psicólogo da escola, alguém da família.', conf: 1, inteira: true, acoes: [{ t: 'Ligar 116 111', a: 'tel', u: '116111' }, { t: 'Ligar 112', a: 'tel', u: '112' }] };
    if (DESISTE.test(q)) return { text: ['Percebo. Quando tudo pesa ao mesmo tempo, desistir parece a única saída. Não tens de decidir hoje.', b('Primeiro, o que é que pesa?'), '• As notas ou uma matéria: pede ajuda ao professor, ou diz-me qual é e começamos pelo mais pequeno.', '• O curso não ser o certo: o psicólogo da escola explica-te como se muda de curso, ou para um curso profissional.', '• As pessoas, a família ou o que sentes: fala com um adulto em quem confies.', b('Para falar com alguém já'), '• SOS Criança: 116 111', '• SNS 24, apoio psicológico: 808 24 24 24', '• SOS Voz Amiga: 213 544 545', '• Se pensas em fazer-te mal: 1411, dia e noite. Em perigo: 112'].join('\n'), conf: 1, inteira: true };
    const od = /^(?:eu )?(?:odeio|detesto|nao gosto (?:nada )?de|nao percebo nada de|sou (?:pessimo|pessima|mau|ma) a) (matematica|portugues|ingles|filosofia|python|psicologia|desenho|modelacao|hca|programacao)$/.exec(q);
    if (od) return { text: 'Acontece a muita gente. Quase sempre é porque ficou uma peça para trás e o resto assenta nela.\nDiz-me o que foi a última coisa que percebeste bem, e continuamos daí. Ou escolhe um tópico pequeno: dez minutos chegam para hoje.', conf: 1, acoes: [{ t: 'Ver os tópicos', a: 'ir', v: 'study' }] };
    if (CONCENTRA.test(q)) return { text: [b('Três coisas, agora'), '1. Põe o telemóvel noutra divisão, ou em modo de avião. Só virá-lo ao contrário não chega.', '2. Escolhe uma coisa pequena e escreve-a: «cinco exercícios», e não «estudar Português».', '3. Trabalha 25 minutos e para 5. O Modo foco conta o tempo por ti.', 'Se te lembrares de outra coisa, escreve-a num papel e volta. Se tens sono ou fome, resolve isso primeiro.'].join('\n'), conf: 1, inteira: true, acoes: [{ t: 'Abrir o Modo foco', a: 'foco25' }] };
    return null;
  }

  /* ---------- a ordem ---------- */
  // devolve já uma resposta, ou null; foco é a matéria que a pessoa está a estudar
  // o que se pode perguntar a seguir: os dois vizinhos da mesma lista. O título de uma linha, escrito tal e qual, também a abre
  const viz = (L, x, t) => { const i = L.indexOf(x), n = L.length; return n < 3 ? [] : [L[(i + 1) % n], L[(i + 2) % n]].map(t); };
  const tPar = p => 'Diferença entre ' + p[0][0] + ' e ' + p[0][1];
  function responder(txt, foco) {
    const q = nrm(txt).replace(/^(nex|ola nex|hey nex)[, ]+/, '').replace(/\s*[?!]+\s*/g, ' ').trim(); if (!q) return null;
    return cuidado(q) || equacao(nrm(txt.replace(/²/g, '^2'))) || comercio(q) || estatistica(q) || calcula(q) || corrigeFrase(q) || autor(q) || avarias(q, foco) || passos(q, foco) || pares(q) || lingua(q) || null;
  }
  // os casos reais que contam uma avaria parecida (disc/desafios_<matéria>.json)
  async function casoParecido(txt, foco) {
    const q = nrm(txt); if (!FALHA.test(q)) return null; const did = didDe(q, foco); if (!did || did === 'mat' || typeof DESAFIOS === 'undefined' || !DESAFIOS.carregar) return null;
    const C = await DESAFIOS.carregar(did).catch(() => null); if (!C) return null; const W = q.split(/[^a-z0-9]+/).filter(w => w.length > 3 && !/^(porque|quando|ficou|como|meu|minha|esta|isto|para|fica|blender|python|desenho|nao|sempre)$/.test(w)).map(w => w.slice(0, 6)); if (W.length < 2) return null;
    let m = null, mx = 0; C.forEach(c => { const t = nrm(c.t + ' ' + c.t + ' ' + c.caso), k = W.filter(w => t.includes(w)).length; if (k > mx) { mx = k; m = c; } }); if (!m || mx < 2 || mx / W.length < .5) return null;
    return { text: [b(m.t), m.caso, b('O que resolve') + ': ' + m.o[m.a], m.pq && m.pq[m.a] ? m.pq[m.a] : '', m.f || ''].filter(Boolean).join('\n'), conf: 1, inteira: true, fonte: 'Casos reais de ' + (DN[did] || did) + '.', acoes: m.top ? aula(did, m.top) : [], did };
  }
  return { responder, traduz, casoParecido, LINGUA, PARES, PASSOS, AVARIAS, AUTORES, CALCULA };
})();
