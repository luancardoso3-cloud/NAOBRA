# Minha Obra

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
