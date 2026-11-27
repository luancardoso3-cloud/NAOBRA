# L4 One

Acompanhamento de obras de infraestrutura: o mestre lança no campo (produção, diário e fotos) e o sistema monta sozinho o que dá para medir. Quem usa: engenheiro, mestre e direção/gerência.
Stack: React + Vite, Supabase (ainda não ligado) e Vercel. As três versões do app estão numa shell só, `src/pages/Shell.jsx`, e o menu de cada perfil vem de `src/lib/permissoes.js`.
O plano do produto está em `PLANO-DO-PROJETO.md`. Ele é a fonte da verdade, e o visual aprovado é o do `preview.html` (estilo "Canteiro").

## Onde o código novo vai

Uma pergunta decide: **"isto continuaria verdade se a tela fosse outra?"**

- **Sim → `src/lib/*.js`.** Regra pura: cálculo, recorte, decisão, formatação.
  Sem React, sem banco, sem `window`. Roda no Node sem bundler (import com
  `.js` explícito). É a única camada com teste.
- **Não → `src/screens/*.jsx`.** Estado de interface, layout, o que se toca.
  A tela **pede a decisão à lib**; não decide.
- `src/lib/dados.js` é a **única porta dos dados.** Nenhuma tela lê `mockData.js`
  nem chama o Supabase direto. Hoje `USAR_MOCK = true`: as funções trabalham numa
  cópia em memória, e recarregar a página volta os dados ao início.
- `src/lib/supabase.js` é a conexão (sem chaves ainda).

Três consequências práticas:

1. **`if` de negócio dentro de tela vai para `lib`**, mesmo com três linhas,
   se a linha decide *o que é verdade* e não *o que aparece*.
2. **Constante compartilhada tem um dono só.** Situações, motivos de parada,
   climas e unidades ficam em `lib/situacoes.js`; papéis, menu e permissões ficam em
   `lib/permissoes.js`. Essas listas vão virar CHECK no banco com os **mesmos valores**.
3. **Arquivo grande não é problema; arquivo confuso é.** Quebre quando o arquivo
   passar a ter dois motivos para mudar.

## ESTE APP É MULTI-OBRA (vale para todo módulo, agora e nos próximos)

A pessoa toca várias obras ao mesmo tempo, e os dados de uma **nunca** se misturam com os de outra.

1. **Toda tabela de lançamento tem `obra_id` obrigatório** (`not null references obras(id)`),
   inclusive as tabelas-filhas (paradas, itens de boletim). A única exceção são os usuários e a própria `obras`.
   No banco: índice começando por `obra_id`, e a RLS filtrando pelas obras do usuário.
2. **Todo módulo novo filtra por `obra_id` dentro de `lib/dados.js`**, usando a obra atual
   da sessão (`sessao.obraId`, posta pelo `SessaoContext`). A tela nunca passa a obra
   e nunca filtra sozinha. Busca por id (frente, boletim, lançamento) confere se é da obra atual,
   e gravação usa a obra atual, nunca uma obra que venha da tela.
3. **Nenhuma tela mostra dado de duas obras juntas.** A exceção é tela que seja
   *explicitamente* um comparativo entre obras (hoje só `screens/direcao.jsx`, via
   `comparativoDeObras`), com o título dizendo isso. O cadastro de obras (`screens/obras.jsx`
   e `obra.jsx`) lista as obras em si, não os lançamentos delas. Por isso é a única tela que
   passa um id de obra para a camada (`buscarObra(id)`).
4. **O seletor de obra fica no topo da shell, sempre visível** (`SeletorObra` em
   `components/index.jsx`). Trocar de obra remonta a shell inteira (`key={obraId}` em
   `App.jsx`), e nada da obra anterior sobra. A obra escolhida fica guardada no navegador
   (`localStorage`, chave com o id do usuário). Qualquer outra coisa guardada no navegador leva o `obra_id` na chave.
5. **`tests/multi-obra.mjs` é a régua disso.** Função nova de listar em `dados.js` entra na
   lista `LISTAGENS` desse teste no mesmo lote. Tabela nova no mock entra sozinha na
   conferência de `obra_id`.

## Valores em R$

**O mestre não vê R$.** Quem tira o preço é a camada de dados (`verValores()`), e
a tela só esconde. No banco isso vai ter de ser garantido de novo (RLS/view), porque
esconder na tela não é segurança.

## Régua de verificação

```bash
npm run check
```

Roda build, lint e testes. **Fecha em zero**: não há linha de base herdada aqui.
Aviso novo é seu e é de agora; conserte no mesmo lote.
No Windows, se `npm` reclamar de "execução de scripts desabilitada", use `npm.cmd`.

Nada disso prova que a tela funciona. Verde com a tela em branco é rotina: abra e clique.

**Todo bug corrigido em `src/lib/` nasce com teste junto** (`tests/*.mjs`), no mesmo lote.

## Antes de subir pro GitHub

Diff que toca em `src/lib/supabase.js`, `src/lib/dados.js`, `src/lib/permissoes.js`,
políticas RLS, migrations, `src/lib/medicao.js` ou boletim/pagamento → rodar a revisão de
código (`/code-review` no Claude Code, `/review` no Codex) antes de subir. Nesses
arquivos o erro não aparece na tela: RLS frouxa vaza dado sem nenhum sintoma, e conta
de medição errada só aparece quando a fiscalização devolve o boletim.

## Deploy

Ainda não está no ar. O padrão desta casa: a pessoa diz "sobe pro GitHub", o agente
sobe com git, e a Vercel publica sozinha. A pessoa não digita comando nenhum.

## Armadilhas desta base

- **Tabela nova nasce fechada para o app.** Toda tabela precisa de `grant` escrito
  na migration, só para `authenticated` (e `service_role`). O erro "permission denied
  for table (42501)" é GRANT faltando, não RLS. Nunca use `grant all`, e nunca `to anon`.
- **Datas são `'AAAA-MM-DD'` lidas no fuso local** (`lib/formato.js`). Nunca use
  `toISOString().split('T')[0]`, porque vira UTC e pula um dia no Brasil depois das 21h.
- **"A medir" inclui o que está em boletim rascunho.** Só boletim enviado, aprovado ou
  pago conta como medido e trava o lançamento (`aindaNaoMedido`, `boletimFechado`).
- Botões de funções que ainda não existem chamam `useEmBreve()` e avisam "chega numa
  próxima etapa". Ao implementar a função, troque o aviso pela chamada real.
- **Todo campo de foto é o `CampoDeFotos`** (`components/index.jsx`): dois botões,
  "Tirar foto" (abre a câmera, uma por vez) e "Escolher da galeria" (uma ou várias).
  Tela nova com foto usa ele; não se monta outro `<input type="file">` de foto.

## Higiene de código (vale para toda mudança)

Cada função morta é uma mentira que o próximo leitor precisa desmascarar.

- **Ao remover um recurso, cace a cadeia inteira no mesmo lote:** a função em
  `lib/dados.js` → a exposição no contexto → os chamadores nas telas → a query.
- **Zero avisos novos de lint.**
- **Código comentado não é backup, o git é.** Comentário explica *por quê*.
- **Antes de apagar, prove que está morto:** grep pelo símbolo no projeto inteiro.
- **Estado que nunca muda ou nunca é lido é lixo.**
- **Limpeza NUNCA toca no banco nem em arquivo de dado.** Tabela ou coluna
  órfã continua existindo até decisão de quem é dono. Na dúvida, pergunte.

## Checklist de testes vivo

Luan Cardoso não programa: decide o produto e o texto na tela. O agente constrói. Para o Luan
saber **o que testar** e o agente saber **o que deu errado**, existe uma página de testes viva,
que o agente mantém e o Luan marca. Vale para toda conversa, daqui pra frente.

### 1. A página

Na primeira melhoria que precisar de teste, crie uma página publicada (ferramenta Artifact)
chamada **"Testes do L4 One"**, com banco de dados próprio (as marcas ficam no servidor, não no
navegador). Se não houver ferramenta de página publicada na conversa, crie `testes.html` na pasta
do projeto, guardando as marcas no navegador, e avise que nesse caso o Luan precisa colar o
resultado de volta.

A página tem:

- **No topo, a rodada:** nome ("Rodada 2 · Cadastros no banco · 21/10"), nota curta do que mudou
  e o que fazer antes de começar (por exemplo, "aperte Ctrl+F5").
- **Um cartão por item**, agrupado por módulo, com:
  - **título**: o que se testa, em uma linha;
  - **passos** numerados, uma ação por passo, com os nomes exatos da tela
    ("Clique em **+ Empresa**", e não "crie uma empresa");
  - **esperado**: o que deve aparecer se deu certo, para responder sim ou não sem interpretar;
  - **três botões**: `A testar` · `Funcionou` · `Problema`;
  - **campo de observação**.
- Sem enfeite: a página é ferramenta. Funciona no celular.

### 2. O ciclo

1. O agente constrói a melhoria.
2. **Antes de passar**, confere o que dá sozinho: `npm run check`, a tela no navegador e, quando
   mexer no banco, o teste de permissões. **Só passa o que passou.** O que não conseguiu conferir
   (por exemplo, por exigir a senha do Luan), diz qual.
3. Escreve os itens na página e manda o link com um resumo de uma linha por item.
4. O Luan testa e marca, escrevendo o que viu nos que deram problema.
5. O Luan avisa ("atualizei os testes"). O agente lê as marcas direto da página.
6. **Para cada problema**, descobre a causa antes de mexer (código, registros do servidor, banco)
   e explica em uma linha o que acontecia e o que mudou.
7. **Limpa a página**: o que passou sai; o que deu problema volta como `A testar`, com passos
   ajustados; o que é novo entra. Atualiza a nota da rodada.
8. Repete até não sobrar nada. Aí a rodada fecha e a página diz "nada a testar agora".

**Nada morto fica guardado.** A página mostra só o que falta testar. Histórico, se houver, é uma
linha por item aprovado em `docs/DIARIO.md` (data, o que mudou, o que passou), nunca na página.

### 3. Como escrever um bom item

- **Um comportamento por item.** "Cadastrar e editar empresa" são dois, se podem falhar separados.
- **Passos que qualquer pessoa repete** sem saber programar, na ordem da tela.
- **Esperado observável:** "a empresa aparece na lista com o telefone novo", e não "salva corretamente".
- **Teste o caminho errado também:** campo vazio, e-mail inválido, botão clicado duas vezes, o que
  não deveria ser permitido.
- **Diga qual conta usar** quando importar (engenheiro, mestre, direção; e qual obra).
- **Diga se o teste grava dado de verdade**, e como desfazer depois.

### 4. Quando o banco entra: os itens que nunca faltam

Para cada tela que passa a gravar, inclua itens que provem:

| Prova | O item pergunta | Por que |
|---|---|---|
| **Ficou gravado** | Depois de salvar, **aperte F5**: continua lá? | O protótipo guardava na memória; o banco pode não ter gravado e a tela fingir que sim |
| **Gravou certo** | O que voltou do F5 é exatamente o que foi digitado (acento, data, número, ordem)? | Tradução entre tela e banco perde campo sem avisar |
| **Cada um vê o seu** | Com outro perfil (e outra obra), vejo só o que devo? | A regra de permissão do banco é a única tranca de verdade |
| **Quem não pode, não consegue, e é avisado** | O perfil sem permissão tenta gravar: o banco recusa **e a tela diz por quê**? | Recusa calada parece bug |
| **Nada duplica** | Salvar duas vezes, importar de novo, tirar e pôr de volta: aparece repetido? | Duplo clique e reimportação são as duplicatas mais comuns |
| **Apagar não some com histórico** | Desativar algo que outra tela usa: a outra continua funcionando? | Registro que outro lugar lê se desativa, não se apaga |
| **Lista vazia e lista grande** | Sem dado, a tela diz o que fazer? Com muitos, aparece tudo? | O Supabase corta em 1.000 linhas sem avisar |
| **Erro de rede** | Se a internet cair no meio, a tela diz que não salvou? | Gravação perdida sem aviso é o pior defeito |

Do lado do agente, antes de passar qualquer item de banco:

- Toda mudança no banco é **migration versionada** no projeto, nunca clique no painel.
- **Teste de permissões automático**: cada perfil tenta ler e gravar no que é seu e no do vizinho
  (outra obra), dentro de transação desfeita no fim. Roda depois de toda mudança de permissão.
- **Revisão de código** (`/code-review`) em toda mudança na camada de dados, permissões ou login, antes de subir.
- **Avisos de segurança do painel do Supabase** conferidos após cada mudança, cada um explicado
  (intencional ou a corrigir).

### 5. O que o agente nunca faz

- Digitar senha, chave ou token, nem criar conta em nome do Luan. O passo diz "entre com a sua conta".
- Pôr segredo (chave, senha, `.env`) no código, no Git ou na página de testes.
- Usar dado real de cliente como exemplo. Exemplo é sempre fictício.
- Dizer que está pronto sem ter rodado `npm run check` e olhado a tela; se não olhou, dizer isso.
- Apagar dado de verdade para "limpar o teste". Desativar, sim; apagar, só com ok do Luan.

### 6. Como responder depois de cada rodada

Resposta curta, em português simples, sem jargão:

- o que passou e saiu da página;
- tabela de problemas: **o que estava acontecendo** · **o que mudou**;
- o que voltou para teste e o que é novo;
- o que não deu para conferir e por quê;
- o que espera decisão do Luan: uma pergunta por vez, com recomendação.
