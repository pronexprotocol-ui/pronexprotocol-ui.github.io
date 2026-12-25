/* PRONEX · sobre.js (9.0) — para que serve cada matéria: uma frase, o exame nacional e a que cursos e trabalhos abre portas.
   Aparece na folha de cada matéria (Matérias) e no separador «Para que serve».
   Códigos dos exames: DGES, Guia Geral de Exames 2026. Ao mudar de ano letivo, confirmar em FONTES. */
const SOBRE = {
  mat: { gancho: 'Muda o método e muda quem é eleito.', dentro: [['bandeira', 'Eleições: Borda, Hondt e Sainte-Laguë'], ['moeda', 'Salário, IRS e juros, passo a passo'], ['barras', 'Estatística que se lê num gráfico']],
    frase: 'Melhores notas e mais cursos à tua escolha.', exame: 'Matemática A (635), Matemática B (735) ou MACS (835)', portas: ['Engenharias', 'Economia e Gestão', 'Informática', 'Ciências'] },
  filosofia: { gancho: 'E se nunca tiveste escolha?', dentro: [['pergunta', 'Livre-arbítrio, Kant e Mill'], ['texto', 'Argumentos que se aguentam de pé'], ['lupa', 'Descartes, Hume e a ciência']],
    frase: 'Argumenta melhor, por escrito e a falar.', exame: 'Filosofia (714), no 11.º ano', portas: ['Direito', 'Psicologia', 'Comunicação', 'Filosofia'] },
  portugues: { gancho: 'Um texto diz mais do que parece.', dentro: [['livro', 'De Camões a Pessoa e Saramago'], ['texto', 'Gramática, da palavra à frase'], ['ficha', 'Treino para o exame 639']],
    frase: 'Chega ao exame do 12.º sem surpresas.', exame: 'Português (639), no 12.º ano', portas: ['Direito', 'Comunicação', 'Educação', 'Línguas e Literaturas'] },
  ingles: { gancho: 'How far can your English go?', dentro: [['mapa', 'Do B1 ao B2, tema a tema'], ['fones', 'Ler, ouvir e escrever'], ['ficha', 'Treino para o exame 550']],
    frase: 'Lê, ouve e escreve do B1 ao B2.', exame: 'Inglês (550), no 11.º ano', portas: ['Línguas', 'Turismo', 'Relações Internacionais', 'Tradução'] },
  desenho: { gancho: 'Ver é o primeiro traço.', dentro: [['ideia', 'Luz, volume e espaço'], ['foto', 'Cor, perspetiva e figura humana'], ['design', 'Desenhas no ecrã ou no papel']],
    frase: 'Aprende a ver e a pôr no papel.', exame: 'Desenho A (706), no 12.º ano', portas: ['Design', 'Arquitetura', 'Belas-Artes', 'Animação'] },
  teologia: { gancho: 'De onde vem o sentido da vida?', dentro: [['livro', 'Antigo e Novo Testamento'], ['ideia', 'Fé, ética e sociedade'], ['lupa', 'Fé, razão e ciência']],
    frase: 'Percebe a Bíblia e as grandes perguntas.', exame: 'Sem exame nacional', portas: ['Teologia', 'História', 'Serviço Social', 'Filosofia'] },
  modelacao3d: { gancho: 'Tudo começa num cubo.', dentro: [['foguetao', 'Modelar, iluminar e animar'], ['ferramentas', 'Tarefas práticas no Blender'], ['pista', 'Do Blender ao motor de jogo']],
    frase: 'Do primeiro cubo à cena pronta.', exame: 'Sem exame nacional: conta o portefólio', portas: ['Videojogos', 'Animação e cinema', 'Arquitetura', 'Design de produto'] },
  python: { gancho: 'Escreve, executa e vê acontecer.', dentro: [['ficha', 'Decisões, ciclos e funções'], ['telefone', 'O código corre no teu aparelho'], ['quadro', 'Ficheiros, dados e um projeto teu']],
    frase: 'Escreve código e vê-o correr.', exame: 'Sem exame nacional: conta o que sabes fazer', portas: ['Programação', 'Ciência de Dados', 'Engenharia Informática', 'Automação'] },
  psicologia: { gancho: 'Porque é que fazes o que fazes?', dentro: [['ideia', 'Cérebro, emoção e memória'], ['perfil', 'Como aprendes e como cresces'], ['estudar', 'E as cadeiras da licenciatura']],
    frase: 'As cadeiras da licenciatura, uma a uma.', exame: 'Não tem exame próprio. Entra-se com os exames que cada universidade pede', portas: ['Clínica e Saúde', 'Educação', 'Organizações', 'Justiça'],
    entrar: [
      ['Universidade de Lisboa', 'Um destes conjuntos: Biologia e Geologia com Matemática, Biologia e Geologia com Português, ou MACS com Português.', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9219&code=1511'],
      ['Universidade de Aveiro', 'Duas destas provas: Biologia e Geologia, Matemática ou Português.', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9219&code=0300'],
      ['Universidade dos Açores', 'Um destes conjuntos: Português, Biologia e Geologia, Biologia e Geologia com Matemática A, Biologia e Geologia com Português, ou MACS com Português.', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9219&code=0150'],
      ['Todas as universidades', 'A lista completa, com as vagas de cada uma, está na DGES.', 'https://www.dges.gov.pt/guias/indcurso.asp?curso=9219']
    ],
    depois: 'A licenciatura dura três anos. Para exercer como psicólogo é preciso também um mestrado em Psicologia e a inscrição na Ordem dos Psicólogos.',
    fontes: [['Universidade de Coimbra, licenciatura em Psicologia', 'https://apps.uc.pt/courses/EN/course/8861'], ['Ispa, licenciatura em Psicologia', 'https://www.ispa.pt/wp-content/uploads/2023/05/brochura-lic-psi.pdf']] },
  hca: { gancho: 'Cada época deixou uma pista.', dentro: [['mapa', 'Antiguidade clássica e Idade Média'], ['foto', 'Idade Moderna e século XIX'], ['video', 'Dos séculos XX e XXI à arte digital']],
    frase: 'Reconhece cada época num olhar.', exame: 'História da Cultura e das Artes (724), no 11.º ano', portas: ['História da Arte', 'Design', 'Arquitetura', 'Património e Turismo'] }
};
const SOBRE_FONTES = [['DGES, Guia Geral de Exames 2026', 'https://www.dges.gov.pt/pt/pagina/guia-geral-de-exames'], ['DGES, cursos e provas de ingresso', 'https://www.dges.gov.pt/guias/']];
