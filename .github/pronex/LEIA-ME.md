# Pronex_Study · tarefas automáticas

Esta pasta não faz parte do site. São tarefas que o GitHub corre sozinho para a Pronex_Study.

| Tarefa | Quando | O que faz |
|---|---|---|
| `pronex-avisos.yml` | de 10 em 10 minutos | Envia para os telemóveis os avisos novos da coleção `notifs` (mesmo com a app fechada). |
| `pronex-lembretes.yml` | às 8, 13, 17 e 20 h de Lisboa | Envia uma ideia a quem ligou os lembretes e ainda não estudou nesse dia (`lembretes.mjs`; textos em `comum/sugestoes.js`). |
| `pronex-copia.yml` | todos os dias às 03:17 UTC | Copia a base de dados toda, cifra a cópia com `BACKUP_PASS` e guarda-a 30 dias. |
| `pronex-ligas.yml` | todos os dias às 00:07 UTC | Fecha a semana das ligas (subidas, descidas, medalhas e moedas do pódio) e faz os grupos. Escreve `config/ligas` e `premios/{uid}`. |
| `pronex-limpeza.yml` | todos os dias às 02:37 UTC | Apaga as cópias antigas do tutor, o registo de atividade e os dados de dispositivos de todas as contas, as mensagens de grupos apagados, as imagens enviadas aos grupos com mais de 30 dias, os duelos com mais de 30 dias, as salas acabadas, as suspensões terminadas há mais de 12 meses e as sugestões e relatórios de erros com mais de 12 meses. Desde a 1.38 cumpre também os prazos da política: registo de auditoria e denúncias com mais de 12 meses, aviso às contas paradas há 12 meses e eliminação 6 meses depois (ver [OPERACOES.md](OPERACOES.md)). |
| `pronex-testes.yml` | sempre que muda algo da Pronex_Study | Valida o conteúdo (incluindo pistas involuntárias nas perguntas) e a segurança da página (`verificar-seguranca.mjs`: CSP, sem `onclick` no HTML, sem IA na nuvem, CDN só com versão fixa, proteção contra iframes), o orçamento de desempenho (`orcamento.mjs`) e o código com ESLint (`app/study-lint.mjs`). No Firebase simulado: testa as regras, estas tarefas e o restauro, e faz o ensaio completo da app no Chrome. |
| `pronex-exploracao.yml` | a cada envio para o ramo `disciplinas` e à mão | Exploração automática com as regras reais (emuladores): alunos de teste (email por confirmar e conta confirmada) tocam em todos os botões de cada ecrã e das janelas, fazem os envios principais e uma sessão completa em cada disciplina, no Chrome a 360 px e no motor do Safari (iPhone 13). Corre também o ensaio completo com as regras como ficam depois da transição. Não bloqueia: o relatório fica no resumo da execução. |
| `pronex-auditoria.yml` | às segundas às 06:43 UTC e quando se carrega em «Run workflow» | Só lê a base de dados (`auditoria-bd.mjs`) e mostra contagens e anomalias: perfis que as regras recusariam, dados sem dono, grupos e conversas por limpar, denúncias por ver, erros da app, índices em falta, chaves antigas guardadas e o que passou dos prazos da política de privacidade. Nunca mostra nomes, emails nem textos. Fica vermelho quando alguma coisa precisa de atenção. |
| `pronex-regras.yml` | quando se carrega em «Run workflow» | Confirma que as regras publicadas no Firebase são iguais às do repositório (só lê). |

Incidentes de segurança, o que a política de privacidade promete e como se cumpre, e a lista final de lançamento: [OPERACOES.md](OPERACOES.md).

## Segredos (Settings → Secrets and variables → Actions)

- `FIREBASE_SA`: chave da conta de serviço do Firebase (JSON). Dá acesso total à base de dados. Nunca a partilhar.
- `BACKUP_PASS`: palavra-passe da cópia de segurança (mínimo 16 caracteres). Guardá-la num gestor de palavras-passe: sem ela, as cópias não abrem.

Nada destas tarefas escreve dados dos alunos nos registos: o repositório é público.

## Abrir uma cópia de segurança

1. Actions → "Pronex_Study · cópia de segurança" → escolher o dia → descarregar o artifact (vem num .zip).
2. Tirar do .zip o ficheiro `pronex-copia-AAAA-MM-DD.json.gz.enc`.
3. Num terminal (Linux, macOS ou Git Bash no Windows):

```
openssl enc -d -aes-256-cbc -pbkdf2 -iter 300000 -in pronex-copia-AAAA-MM-DD.json.gz.enc -out copia.json.gz
gunzip copia.json.gz
```

O `copia.json` tem todas as coleções. Datas aparecem como `{"__ts": milissegundos}`.

## Repor uma cópia de segurança

`restaurar.mjs` volta a escrever os dados de um `copia.json`. Sem o emulador, recusa-se a correr, a não ser que se escreva de propósito:

```
RESTAURAR_CONFIRMO=restaurar-base-real FIREBASE_SA='...' node restaurar.mjs copia.json
```

Substitui os documentos com o mesmo caminho e não apaga os que entretanto foram criados. **Atenção:** repor uma cópia faz voltar as contas apagadas e levanta as suspensões decididas depois dessa cópia. Depois de um restauro real, volta a apagar essas contas e a aplicar essas suspensões, para cumprir o que a Política de Privacidade promete. O teste do restauro corre sempre em `teste-tarefas.mjs`.

## Testar no computador

Precisa de Node 22, Java 11 ou mais recente e Chrome.

```
cd .github/pronex/regras && npm ci && npx firebase-tools@13.35.1 emulators:exec --only firestore --project demo-pronex "npx mocha rules.test.js --timeout 20000"
cd .github/pronex && npm ci && npx firebase-tools@13.35.1 emulators:exec --only firestore --project demo-pronex --config regras/firebase.json "node teste-tarefas.mjs"
cd .github/pronex/app && npm ci && npx firebase-tools@13.35.1 emulators:exec --only auth,firestore --project demo-pronex --config ../regras/firebase.json "node e2e.mjs"
```

## Publicar uma versão sem surpresas

1. Trabalhar num ramo próprio e só integrar no ramo principal com os testes a passar: tudo o que chega ao ramo principal fica logo publicado.
2. Se a versão exigir regras novas, publicar **primeiro a app**, que tem de funcionar com as regras antigas e as novas, e só depois as regras.
3. Subir a versão mínima no Painel quando já não fizer falta suportar as versões anteriores.

**Voltar atrás:** `git revert` do que foi publicado, com um número de versão novo em `sw.js` e `APP_VERSION`, para os telemóveis receberem a correção. As regras recuperam-se no histórico da consola do Firebase.

## Limite das regras

O Firestore só avalia 1000 expressões por pedido. Uma escrita de perfil completa tinha folga para cerca de 40 comparações a mais, e cerca de 20 quando muda o nome ou a bio, medida a 6 de novembro de 2026. Antes de acrescentar validações a `perfilOk` ou `subidaOk`, confirmar que os testes dos perfis continuam a passar. Se o limite for ultrapassado, o perfil deixa de sincronizar sem aviso.
