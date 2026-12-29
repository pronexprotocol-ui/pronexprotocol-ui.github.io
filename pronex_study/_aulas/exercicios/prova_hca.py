# Prova simulada de História da Cultura e das Artes (9.8). Escreve pronex_study/disc/prova_hca.json. Uso: python3 prova_hca.py
# A estrutura é a do exame 724 de 2026 (IAVE): 4 grupos, 15 itens, 120 minutos, 200 pontos; 11 obrigatórios (164) e 4 opcionais de 18, dos quais contam os 2 melhores.
# As perguntas são originais. Os textos antigos são de domínio público e foram traduzidos para a PRONEX; o texto F foi escrito para esta prova.
# Tipos: mc (escolha), lac (lacunas), sel (duas afirmações em cinco), esc (resposta escrita). A cotação de cada parte das respostas escritas é nossa: a do IAVE vem nos critérios de cada prova.
import json,os
from PIL import Image
import re
R=os.path.abspath(os.path.dirname(os.path.abspath(__file__))+'/../../..')+'/'
def img(f,n,alt,leg):
    p=R+'comum/obras/'+f
    if f.endswith('.svg'): m=re.search(r'viewBox="0 0 (\d+) (\d+)"',open(p,encoding='utf8').read()); w,h=int(m[1]),int(m[2])
    else: w,h=Image.open(p).size
    return {'t':'img','n':f'Figura {n}','f':f,'w':w,'h':h,'alt':alt,'leg':leg}
def txt(n,corpo,fonte): return {'t':'txt','n':f'Texto {n}','corpo':corpo,'fonte':fonte}
def mc(n,q,op,ex): c=[i for i,o in enumerate(op) if o[2]]; assert len(c)==1 and len(op)==4; return {'n':n,'tipo':'mc','pts':14,'q':q,'op':[o[0] for o in op],'certa':c[0],'porque':[o[1] for o in op],'ex':ex}
def lac(n,q,texto,op,certas,ex): assert len(op)==4 and all(len(o)==3 for o in op); return {'n':n,'tipo':'lac','pts':14,'q':q,'texto':texto,'op':op,'certa':certas,'ex':ex}
def sel(n,q,fr,ex): c=[i for i,f in enumerate(fr) if f[2]]; assert len(c)==2 and len(fr)==5; return {'n':n,'tipo':'sel','pts':14,'q':q,'op':[f[0] for f in fr],'certa':c,'porque':[f[1] for f in fr],'ex':ex}
def esc(n,pts,q,partes,modelo,linhas,opc=False,teto=None):
    it={'n':n,'tipo':'esc','pts':pts,'q':q,'partes':partes,'modelo':modelo,'linhas':linhas}
    if teto: it['teto']=teto
    if opc: it['opc']=1
    s=(teto or sum(p['vale']*p['max'] for p in partes if not p.get('voc')))+sum(p['vale'] for p in partes if p.get('voc')); assert s==pts,(n,s); return it
def P(nome,vale,mx,*ideias): return {'nome':nome,'vale':vale,'max':mx,'ideias':[{'i':a,'k':[x.strip() for x in b.split(',')] if b else []} for a,b in ideias]}
def VOC(vale,termos,minimo=3): return {'nome':'Vocabulário da disciplina','voc':1,'vale':vale,'max':1,'min':minimo,'termos':[t.strip() for t in termos.split(',')]}
LIG=lambda t:P('Ligação ao documento',5,1,(t,''))

G=[
{'n':'I','t':'Antiguidade Clássica','blocos':[
 {'docs':[img('vila-livia.webp',1,'Parede pintada com árvores de fruto, flores e pássaros, sobre um fundo azul, com uma cerca baixa à frente.','Jardim pintado da Vila de Lívia, Prima Porta, c. 30-20 a.C.'),
  txt('A','Nas galerias, por serem compridas, os antigos pintavam paisagens variadas, tiradas do que é próprio de cada lugar: portos, promontórios, praias, rios, fontes, templos, bosques, montes, rebanhos e pastores.','Vitrúvio, Tratado de Arquitetura, livro VII, século I a.C. (tradução da PRONEX)')],
  'itens':[
  mc('1.1','A pintura da Figura 1 segue o gosto descrito no Texto A, porque',[
   ('imita, com tinta, placas de mármore de várias cores.','Isso é próprio do primeiro estilo pompeiano. Na figura não há mármores.',0),
   ('abre a parede para uma paisagem, com árvores, flores e aves.','É o que diz Vitrúvio: tirar da natureza os temas que cobrem a parede.',1),
   ('conta as vitórias militares do dono da casa.','Não há nenhuma figura humana nem cena de guerra.',0),
   ('repete o mesmo desenho geométrico de um lado ao outro.','As plantas e as aves são todas diferentes.',0)],
   'O texto fala de paisagens nas paredes das galerias, e a figura mostra um jardim que parece continuar para lá da parede.'),
  esc('1.2',18,'Apresenta três características da pintura mural romana que se veem na Figura 1. Fundamenta a tua resposta com elementos da figura.',[
   P('Características da pintura',5,3,
    ('Cria a ilusão de profundidade: a cerca está à frente e o jardim atrás','ilusao, profundidade, perspetiva, espaco, cerca, planos, tridimensional, janela, prolonga'),
    ('Representa plantas e aves com pormenor e naturalismo','naturalis, pormenor, detalhe, realis, reconhec, especies, passaros, aves, flores'),
    ('Os tons ficam mais claros e azulados ao longe','azul, claros, longe, distancia, perspetiva aerea, esbat, tons'),
    ('Cobre a parede toda e transforma o espaço da sala','parede toda, cobre, paredes, sala, decora, mural, envolve'),
    ('Escolhe a natureza como tema, sem figuras humanas','natureza, paisagem, jardim, sem figuras, sem pessoas'),
    ('É feita a fresco, sobre o reboco húmido','fresco, reboco, humido')),
   VOC(3,'fresco, ilusao, ilusionismo, naturalismo, naturalista, perspetiva, plano, mural, decorativa, profundidade, pormenor, composicao')],
   'A pintura cria a ilusão de profundidade: a cerca baixa fica em primeiro plano, e as árvores e os arbustos parecem estar atrás dela, como se a parede fosse uma abertura para um jardim. As plantas e as aves são pintadas com naturalismo e tanto pormenor que se reconhecem as espécies. As árvores mais afastadas têm tons mais claros e azulados, como acontece quando olhamos para longe. A pintura cobre as paredes todas e envolve quem está na sala.',8,opc=True)]}]},

{'n':'II','t':'Idade Média','blocos':[
 {'docs':[img('esq-gotico.svg',2,'Corte de uma catedral. O 1 marca um arco inclinado por fora, o 2 um pilar exterior, o 3 a ponta desse pilar, o 4 o teto e o 5 uma janela alta.','Corte de uma catedral gótica (desenho da PRONEX)'),
  txt('B','A obra brilha com nobreza; mas a obra que brilha com nobreza deve iluminar os espíritos, para que, pelas luzes verdadeiras, cheguem à verdadeira Luz.','Abade Suger, inscrição para as portas da igreja de Saint-Denis, século XII (tradução da PRONEX)')],
  'itens':[
  mc('1.1','O Texto B ajuda a perceber a catedral gótica, porque defende que',[
   ('a riqueza das igrejas deve ficar escondida de quem entra.','Suger quer o contrário: que o brilho se veja.',0),
   ('a escuridão ajuda os fiéis a rezar em silêncio.','O texto fala de luz do princípio ao fim.',0),
   ('o ouro das portas serve para pagar as obras da cidade.','O texto não fala de dinheiro, mas do efeito do brilho.',0),
   ('a beleza e a luz das coisas levam o pensamento a Deus.','A luz que se vê é um caminho para a luz divina.',1)],
   'Para Suger, a luz é o que mais se aproxima de Deus neste mundo. As grandes janelas com vitrais põem esta ideia em prática.'),
  lac('1.2','Completa o texto, escolhendo a opção certa para cada espaço.',
   'A catedral gótica cresce em altura porque o peso já não assenta na parede toda. O arco [a] e a abóbada [b] levam-no para poucos pontos. Por fora, o elemento 1 da Figura 2, o [c], passa essa força ao elemento 2. A parede, livre do peso, abre-se em grandes [d].',
   [['de volta perfeita','quebrado','em ferradura'],['de berço','de arestas','de cruzaria de ogivas'],['tímpano','arcobotante','pináculo'],['vitrais','frescos','tribunas']],[1,2,1,0],
   'Arco quebrado, abóbada de cruzaria de ogivas e arcobotante são as três peças que permitem subir a nave e trocar parede por vidro.')]}]},

{'n':'III','t':'Do século XV ao século XVIII','blocos':[
 {'docs':[img('escola-atenas.webp',3,'Fresco com dezenas de homens a conversar e a escrever numa escadaria, dentro de um edifício com três arcos enormes. No centro, dois homens caminham lado a lado.','Rafael, A Escola de Atenas, Vaticano, 1509-1511'),
  txt('C','Primeiro, na superfície onde vou pintar, traço um retângulo do tamanho que quero e faço de conta que é uma janela aberta, por onde vejo o que vou pintar.','Leon Battista Alberti, Da Pintura, 1435 (tradução da PRONEX)')],
  'itens':[
  mc('1.1','Na Figura 3, a ideia de «janela aberta» do Texto C vê-se sobretudo',[
   ('na arquitetura que se afunda até um ponto entre as duas figuras centrais.','A perspetiva linear dá à superfície plana a profundidade de uma janela.',1),
   ('nas cores vivas dos mantos das personagens.','A cor destaca as figuras, mas não cria a profundidade de que fala Alberti.',0),
   ('no número de personagens que enchem os degraus.','Muitas figuras podem estar numa cena sem profundidade.',0),
   ('nas estátuas colocadas dentro de nichos, de cada lado.','São uma citação da Antiguidade, não o que abre o espaço.',0)],
   'Alberti trata o quadro como uma abertura para um espaço construído com regras. Rafael faz isso com os arcos, as abóbadas e o chão.'),
  esc('1.2',18,'Explica dois contributos do Humanismo para a cultura do Renascimento, a partir da Figura 3.',[
   P('Contributos do Humanismo',5,2,
    ('O regresso aos autores e às ideias da Antiguidade','antiguidade, gregos, grecia, classic, filosof, platao, aristoteles, antigos, romanos'),
    ('A confiança na razão e no conhecimento','razao, conhecimento, saber, ciencia, estudo, pensamento, intelect'),
    ('O ser humano no centro, com dignidade e capacidade de criar','homem no centro, antropocentr, ser humano, dignidade, individu, centro'),
    ('A ligação entre saberes diferentes: matemática, música, astronomia, filosofia','matematica, astronomia, musica, geometria, saberes, varias areas'),
    ('A conciliação entre a filosofia antiga e a fé cristã','papa, vaticano, crista, religiao, fe, igreja, concilia')),
   LIG('Mostro onde se vê cada contributo na figura (por exemplo, Platão e Aristóteles ao centro)'),
   VOC(3,'humanismo, humanista, antropocentrismo, antropocentrico, antiguidade, classica, classicismo, razao, filosofia, renascimento, individualismo, mecenato')],
   'O Humanismo recuperou os autores da Antiguidade. Na figura, Platão e Aristóteles ocupam o centro e estão rodeados de outros sábios gregos, dentro de um edifício com arcos e abóbadas à maneira romana. O Humanismo deu também valor à razão e ao conhecimento feito pelo ser humano. As personagens não rezam: discutem, leem, escrevem e fazem contas com um compasso. É uma visão antropocêntrica, e aparece no palácio do papa, o que mostra que se queria juntar a filosofia antiga e a fé cristã.',9,opc=True),
  esc('1.3',18,'Apresenta três características formais da pintura do Renascimento que se veem na Figura 3. Fundamenta a tua resposta com elementos da figura.',[
   P('Características formais',5,3,
    ('A perspetiva linear, com um ponto de fuga ao centro','perspetiva, ponto de fuga, profundidade, linhas, linear'),
    ('A composição simétrica e equilibrada','simetri, equilibr, composicao, centro, harmonia'),
    ('As figuras com volume, anatomia e poses variadas','volume, anatomia, corpo, poses, gestos, proporc, modelado, movimento'),
    ('A arquitetura de inspiração clássica','arquitetura, arcos, abobadas, pilastras, volta perfeita, estatuas, classic, romana'),
    ('A luz clara, que dá relevo às figuras','luz, claro-escuro, sombra, relevo'),
    ('As figuras organizadas em grupos e em planos','grupos, planos, primeiro plano, piramid')),
   VOC(3,'perspetiva, ponto de fuga, simetria, composicao, plano, volume, claro-escuro, proporcao, anatomia, naturalismo, modelado, volta perfeita, escorco')],
   'A primeira característica é a perspetiva linear: as linhas dos arcos, das cornijas e do chão encontram-se num ponto de fuga entre as duas figuras centrais e dão profundidade à cena. A segunda é a composição simétrica: a arquitetura é igual dos dois lados, e os grupos equilibram-se à esquerda e à direita. A terceira é o tratamento do corpo: as figuras têm volume, proporções naturais e poses todas diferentes, como o homem deitado nos degraus.',9,opc=True)]},
 {'docs':[img('virgem-pescoco.webp',4,'Mulher sentada, com pescoço e dedos muito compridos, a segurar uma criança grande deitada no colo. À direita há uma coluna alta e uma figura minúscula.','Parmigianino, A Virgem do Pescoço Comprido, 1534-1540'),
  img('descida-rubens.webp',5,'Várias figuras descem um corpo branco ao longo de um lençol, em diagonal, do canto superior direito para o inferior esquerdo, com fundo escuro.','Peter Paul Rubens, A Descida da Cruz, 1612-1614')],
  'itens':[
  sel('2.1','Identifica as duas afirmações verdadeiras sobre as Figuras 4 e 5.',[
   ('A Figura 4 alonga o pescoço e os dedos e afasta-se das proporções naturais.','Verdadeira: é a elegância artificial do Maneirismo.',1),
   ('A Figura 4 é simétrica, com a coluna no eixo do quadro.','Falsa: a coluna está à direita, e as figuras juntam-se à esquerda.',0),
   ('A Figura 5 organiza-se numa diagonal, que acompanha a descida do corpo.','Verdadeira: a diagonal dá à cena o movimento barroco.',1),
   ('A Figura 5 distribui a luz por igual em toda a cena.','Falsa: a luz concentra-se no corpo e no lençol, contra o fundo escuro.',0),
   ('As duas obras mostram a calma e o equilíbrio do Renascimento clássico.','Falsa: uma é maneirista e a outra barroca; as duas rompem com esse equilíbrio.',0)],
   'Entre o Renascimento e o Barroco, o Maneirismo estica e complica as formas. O Barroco traz depois a diagonal, o contraste e a emoção.')]},
 {'docs':[img('baloico.webp',6,'Mulher com vestido cor-de-rosa num baloiço, num jardim cheio de folhas. Um homem deitado olha para ela e outro empurra na sombra.','Jean-Honoré Fragonard, O Baloiço, c. 1767'),
  img('horacios.webp',7,'Três homens de braço esticado diante de um velho que segura espadas. À direita, mulheres sentadas e abatidas. Três arcos ao fundo.','Jacques-Louis David, O Juramento dos Horácios, 1784'),
  txt('D','Comove-me, espanta-me, faz-me estremecer, chorar e indignar primeiro; depois, se puderes, alegra-me os olhos.','Denis Diderot, Ensaios sobre a Pintura, 1765 (tradução da PRONEX)')],
  'itens':[
  esc('3.1',20,'Analisa a passagem do Rococó para o Neoclassicismo, a partir das Figuras 6 e 7 e do Texto D. Aborda os dois temas: temas e função da arte; características formais. Apresenta, pelo menos, quatro aspetos, com pelo menos um de cada tema.',[
   P('Temas e função da arte',4,3,
    ('O Rococó mostra cenas de prazer e de amor, para a aristocracia','galante, prazer, amor, aristocracia, nobreza, lazer, saloes, intim, divert'),
    ('O Neoclassicismo vai buscar à história romana exemplos de dever','roma, romana, antiguidade, dever, sacrificio, patria, heroi, exemplo, juramento'),
    ('Com as Luzes, a arte passa a ter uma função moral e educativa','moral, educa, ensina, luzes, iluminis, virtude, cidadao, etica'),
    ('O Texto D pede que a pintura comova antes de agradar','comove, comover, diderot, texto d, agradar, emocao, estremecer')),
   P('Características formais',4,3,
    ('No Rococó, curvas, assimetria e movimento','curva, assimetri, movimento, diagonal, ondul'),
    ('No Rococó, cores claras e pincelada leve','claras, pastel, rosa, pincelada, leve, solta'),
    ('No Neoclassicismo, desenho nítido, linhas retas e contornos firmes','retas, contorno, desenho, nitid, firme, linhas'),
    ('No Neoclassicismo, composição ordenada, com três grupos sob três arcos','composicao, arcos, tres grupos, ordenad, simetri, equilibr, friso'),
    ('No Neoclassicismo, fundo simples, luz fria e poucas cores','fundo, luz, sobri, simples, escuro, poucas cores')),
   VOC(4,'rococo, neoclassicismo, neoclassico, composicao, simetria, assimetria, pincelada, contorno, galante, iluminismo, luzes, virtude, classica, diagonal, antiguidade',4)],
   'O Rococó é a arte dos salões da aristocracia. Na Figura 6 vê-se uma cena galante, num jardim, sem outra intenção que não seja agradar. O Neoclassicismo muda o tema: a Figura 7 conta um episódio da história de Roma em que três irmãos juram lutar pela pátria. A arte passa a dar exemplos de virtude, como queriam os homens das Luzes. No Texto D, Diderot pede isso mesmo: que a pintura comova primeiro e só depois agrade aos olhos.\nA forma também muda. Fragonard usa cores claras, pincelada leve e uma composição assimétrica, cheia de curvas, com o corpo em diagonal no ar. David usa o desenho nítido, linhas retas e uma composição ordenada, com três grupos por baixo de três arcos. O fundo é simples e escuro, e a luz, fria, destaca os gestos. A leveza dá lugar à firmeza.',14,teto=16)]}]},

{'n':'IV','t':'Do século XIX à atualidade','blocos':[
 {'docs':[img('impressao.webp',8,'Porto ao nascer do dia, com nevoeiro azul, dois barcos escuros e um sol laranja refletido na água em pinceladas soltas.','Claude Monet, Impressão, Sol Nascente, 1872'),
  txt('E','Impressão! Já esperava. E que liberdade, que facilidade de execução! O papel de parede, quando ainda está a ser feito, é mais acabado do que esta marinha!','Louis Leroy, jornal Le Charivari, 1874 (tradução da PRONEX)')],
  'itens':[
  mc('1.1','No Texto E, o crítico troça da obra da Figura 8, porque, para o gosto da época,',[
   ('todos os quadros deviam ter cores escuras.','O crítico não fala de cores, mas de acabamento.',0),
   ('uma pintura acabada não deixava ver as pinceladas.','Para ele, um quadro com manchas à vista era só um esboço.',1),
   ('só se podiam pintar cenas da Bíblia ou da História.','A paisagem marítima já existia; ele chama-lhe «marinha» sem estranhar.',0),
   ('os quadros tinham de ser pintados ao ar livre.','Era o contrário: o hábito era acabá-los no ateliê.',0)],
   'A troça deu o nome ao movimento. O que parecia falta de acabamento era uma escolha: pintar depressa para apanhar a luz.'),
  mc('1.2','Na Figura 8, Monet procura mostrar',[
   ('o peso e a estrutura das formas, reduzidas a volumes.','É o caminho de Cézanne, mais tarde.',0),
   ('a revolta dos trabalhadores do porto contra a miséria.','É o tipo de tema do Realismo.',0),
   ('a sua angústia, com formas torcidas e cores inventadas.','É próprio do Expressionismo.',0),
   ('o efeito da luz na água e no nevoeiro, naquele momento.','Uma hora depois, a luz já seria outra.',1)],
   'As formas quase desaparecem no nevoeiro. Fica o que o olho apanha num instante: o laranja do sol contra o azul.')]},
 {'docs':[img('grande-jatte.webp',9,'Pessoas de pé e sentadas, muito direitas, num relvado junto ao rio. Toda a superfície é feita de pontos pequenos de cor.','Georges Seurat, Uma Tarde de Domingo na Ilha da Grande Jatte, 1884-1886'),
  img('noite-estrelada.webp',10,'Céu noturno com espirais e estrelas grandes sobre uma aldeia. À esquerda sobe uma árvore escura como uma chama.','Vincent van Gogh, A Noite Estrelada, 1889')],
  'itens':[
  esc('2.1',18,'Apresenta duas diferenças formais entre as Figuras 9 e 10. Em cada diferença, refere-te às duas obras.',[
   P('Diferenças formais',5,2,
    ('A pincelada: pontos pequenos e iguais numa; traços longos, espessos e em curva na outra','pontos, pontilh, pincelada, tracos, espess, espiral'),
    ('A cor: aplicada com método, para se misturar no olho; intensa e escolhida pela emoção','mistura otica, complementares, metodo, cor, cores, intensa, optica'),
    ('A composição: figuras direitas e paradas; formas que ondulam e giram','rigid, parad, direitas, vertica, ondul, movimento, dinamic, estatic, estavel'),
    ('A forma: contornos limpos e simplificados; formas deformadas','contorno, silhueta, simplific, deform, geometr')),
   LIG('Em cada diferença falo das duas figuras, e não só de uma'),
   VOC(3,'pontilhismo, divisionismo, pincelada, mistura otica, cores complementares, complementares, composicao, dinamismo, estatica, expressividade, expressiva, neoimpressionismo, pos-impressionismo, contorno, textura')],
   'A primeira diferença está na pincelada. Na Figura 9, Seurat cobre a tela com pontos pequenos e regulares, o pontilhismo; na Figura 10, Van Gogh usa traços longos e espessos, que seguem as curvas do céu. A segunda diferença está na composição. Na Figura 9, as figuras estão direitas e paradas, como estátuas, e as verticais e horizontais dão calma; na Figura 10, as espirais do céu e a árvore em forma de chama enchem o quadro de movimento.',9)]},
 {'docs':[img('composicao.webp',11,'Retângulos vermelho, azul, amarelo e brancos separados por linhas pretas grossas, horizontais e verticais.','Piet Mondrian, Composição com Vermelho, Azul e Amarelo, 1930')],
  'itens':[
  lac('3.1','Completa o texto, escolhendo a opção certa para cada espaço.',
   'No início do século XX, alguns pintores deixam de representar o mundo visível. Kandinsky compara a cor e a forma à [a], que comove sem imitar nada. Mondrian, na Figura 11, usa só linhas [b] e cores [c], com branco e preto. A sua corrente, ligada à revista De Stijl, chama-se [d].',
   [['fotografia','música','escultura'],['horizontais e verticais','curvas e diagonais','soltas e quebradas'],['complementares','terciárias','primárias'],['Suprematismo','Neoplasticismo','Dadaísmo']],[1,0,2,1],
   'As duas vias da abstração: a de Kandinsky, ligada à emoção, e a de Mondrian, ligada à ordem e à geometria.')]},
 {'docs':[txt('F','Numa sala às escuras, o chão acende-se quando alguém lhe toca. Se entrar uma pessoa, aparece um caminho de luz; se entrarem dez, os caminhos cruzam-se e mudam de cor. À noite, a mesma obra recebe mensagens enviadas pela internet e transforma-as em sons. No dia seguinte, nada se repete. Ficam só as fotografias que os visitantes publicaram. Quem é, então, o autor do que se viu naquela tarde: a artista que escreveu o programa, as pessoas que o puseram a funcionar ou todos eles?','Texto escrito para esta prova')],
  'itens':[
  mc('4.1','Segundo o Texto F, a obra só acontece quando',[
   ('a artista está presente na sala.','O texto só diz que ela escreveu o programa.',0),
   ('um museu a compra e a guarda.','O texto não fala de compra; diz que nada se repete.',0),
   ('o público a põe a funcionar.','Sem alguém que toque no chão ou envie uma mensagem, não há luz nem som.',1),
   ('as fotografias dela são publicadas.','As fotografias são o que fica depois.',0)],
   'A obra é um sistema à espera de gestos. O público deixa de só olhar.'),
  esc('4.2',18,'Explica dois aspetos da arte contemporânea presentes no Texto F.',[
   P('Aspetos da arte contemporânea',5,2,
    ('A participação do público, que faz parte da obra','publico, participa, interat, espetador, espectador, visitantes, toca'),
    ('O uso de tecnologias: programas, sensores, internet','tecnolog, programa, internet, digital, sensores, computador'),
    ('A obra efémera: importa o processo, e não um objeto que fica','efemer, processo, nao se repete, temporar, passageir, acontec, momento'),
    ('A autoria partilhada entre a artista e o público','autor, autoria, partilhad, quem fez'),
    ('A mistura de linguagens num espaço: luz, som, movimento','instalacao, luz, som, espaco, multimedia, linguagens, mistura')),
   LIG('Apoio cada aspeto numa passagem do texto'),
   VOC(3,'instalacao, interatividade, interativa, efemera, efemero, multimedia, performance, happening, espetador, arte digital, conceptual, autoria, virtual, processo')],
   'Um aspeto é a participação do público. No texto, o chão só se acende quando alguém lhe toca, e o desenho de luz muda com o número de pessoas: o espetador passa a fazer parte da obra. Outro aspeto é o caráter efémero. A obra é uma instalação que muda todos os dias, em que «nada se repete»; o que conta é o processo e a experiência, e não um objeto para guardar. Por isso o texto pergunta quem é o autor.',9,opc=True)]}]}]

I=[i for g in G for b in g['blocos'] for i in b['itens']]; ob=[i for i in I if not i.get('opc')]; op=[i for i in I if i.get('opc')]
assert len(I)==15 and len(ob)==11 and len(op)==4 and sum(i['pts'] for i in ob)==164 and all(i['pts']==18 for i in op)
for g in G:
    for b in g['blocos']:
        for i in b['itens']: i['id']='pv-hca-1-'+g['n']+'-'+i['n']
J={'id':'hca-1','disc':'hca','nome':'História da Cultura e das Artes','codigo':'724','minutos':120,'pontos':200,'contam':2,'grupos':G}
j=json.dumps(J,ensure_ascii=False,separators=(',',':')); open(R+'pronex_study/disc/prova_hca.json','w',encoding='utf8').write(j)
mcs=[i for i in I if i['tipo']=='mc']; print(len(I),'itens,',len(j)//1024,'KB; certa mais comprida em',sum(len(i['op'][i['certa']])>max(len(o) for k,o in enumerate(i['op']) if k!=i['certa']) for i in mcs),'de',len(mcs),'; posições',[i['certa'] for i in mcs])
