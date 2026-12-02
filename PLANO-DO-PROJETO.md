# Plano do Projeto — L4 One

> Fonte da verdade deste projeto. Quando mudar de ideia, mude aqui primeiro.
> Última atualização: 26/11/2026 — regra multi-obra incluída (seletor de obra, `obra_id` em tudo, nenhuma tela mistura obras). O resto continua RASCUNHO da Etapa 1.

## Em uma frase

Um sistema de **acompanhamento de obras de infraestrutura** que acaba com a **sexta-feira de redigitação de medições** para **o engenheiro que toca várias obras ao mesmo tempo**: o mestre lança no campo, uma vez só, e o sistema soma sozinho o que já dá para medir.

---

# 1. Visão Estratégica

## Os problemas

### Problema 1 — A medição da semana é montada à mão, a partir do WhatsApp
- **Como acontece hoje:** durante a semana, as informações e medições chegam soltas no WhatsApp. Na sexta, o engenheiro junta tudo e redigita numa planilha.
- **Frequência:** toda sexta.
- **Custo:** 2 horas por semana (cerca de 8 horas por mês) e, mesmo assim, chega na segunda **sem saber ao certo quanto medir**.
- **Último caso:** [AINDA NÃO RESPONDIDO — uma sexta concreta: qual obra, o que faltou ou veio errado]

### Problema 2 — O diário de obra é montado depois, a partir do WhatsApp
- **Como acontece hoje:** o diário é reconstruído a partir das mensagens do grupo, não lançado no dia.
- **Frequência:** [AINDA NÃO RESPONDIDO — todo dia ou acumulado na semana?]
- **Custo:** está dentro das 2 horas de sexta? [AINDA NÃO RESPONDIDO]

### Problema 3 — As fotos ficam soltas no grupo
- **Como acontece hoje:** a foto chega no grupo sem dizer de qual obra, frente ou serviço ela é, e se perde no meio das conversas.
- **Custo:** foto que não se acha na hora de comprovar uma medição ou uma ocorrência.

## A solução

O mestre lança no celular, no próprio dia: o diário, as quantidades executadas em cada frente e as fotos, tudo já preso à obra e à frente certa. O sistema transforma isso em três coisas:
1. Um **painel** com cada obra e frente: o que está atrasado ou parado, há quantos dias, e quanto já há para medir.
2. O **boletim de medição** montado sozinho com tudo o que foi executado e ainda não foi medido. O engenheiro só confere e fecha.
3. Uma visão para a **direção e a gerência**: avanço, prazos, alertas e pagamentos, sem precisar perguntar.

**O que ele NÃO faz (v1):**
- **Não é app de loja (Play Store/App Store).** Abre no navegador do celular e pode virar um ícone na tela inicial.
- **Não lê o WhatsApp.** O lançamento passa a ser feito no sistema; o grupo continua existindo para conversar.
- **Não faz orçamento nem custo de insumos** (compra de material, folha, aluguel de equipamento). Mede o que foi executado contra a planilha do contrato e acompanha o pagamento do boletim. Não é o financeiro da empresa.
- **Não faz cronograma Gantt.** Cada frente tem data de início e fim previstas; não há dependência entre tarefas.

## Funcionalidades

### Painel das obras (a tela de todo dia)
- **Abre em:** as frentes de serviço **da obra escolhida no seletor do topo**. Só uma obra por vez.
- **Mostra, por frente:** nome da frente, situação (**Em dia / Atrasada / Parada / Concluída**), há quantos dias está nessa situação, % executado, e **quanto há para medir** (em R$ e em quantidade). No topo: total a medir da obra e data do último boletim.
- **Ordem e filtro:** primeiro as paradas, depois as atrasadas (as mais antigas no topo), depois as em dia. Filtro por situação. Para ver outra obra, troca no seletor.
- **Ações:** abrir a frente; marcar uma frente como parada, com o motivo (chuva, falta de material, interferência, aguardando projeto, liberação de área, outro).
- **Ao clicar numa frente:** abre o detalhe, com os últimos lançamentos, as fotos e o histórico de paradas.
- **Vazio:** "Nenhuma obra cadastrada ainda. Cadastre a primeira obra para começar."
- **Nasce e morre:** é calculado sozinho; ninguém digita nele.
- **Como o mestre vê:** a mesma lista, só das obras dele, **sem nenhum R$**. Ele vê a situação e as quantidades.

### Obras, frentes e planilha do contrato
- **Abre em:** lista de obras.
- **Mostra, na obra:** nome, código/apelido (ex.: SES-ZS), endereço, cliente, data de início, data-meta de entrega, situação (Em andamento / Parada / Concluída), número do contrato e valor do contrato.
- **É um cadastro:** lista as obras em si, não os lançamentos delas.
- **Mostra, na frente:** nome (ex.: "Rede coletora — Rua A, trecho PV-12 a PV-30"; "Estação elevatória EE-03"; "Pavimentação — Rua B"), data de início e fim previstas, responsável (mestre).
- **Planilha do contrato:** os itens da medição, com código, descrição, unidade (m, m², m³, un, kg), quantidade contratada e preço unitário. Pode ser **importada de uma planilha Excel** que você já tem.
- **Ações:** criar, editar, encerrar a obra. Só o engenheiro mexe aqui.
- **Vazio:** "Esta obra ainda não tem frentes. Crie a primeira frente de serviço."
- **Nasce e morre:** o engenheiro cria; obra concluída sai do painel, mas fica guardada para consulta.

### Lançamento de produção (o que o mestre mediu no campo)
- **Abre em:** formulário curto, pensado para o celular.
- **Mostra:** data, obra, frente, item da planilha (busca por código ou nome), quantidade executada, localização (estaca, trecho, PV a PV, rua), observação, fotos.
- **Ordem e filtro:** lista dos lançamentos por data, mais recente no topo; filtro por obra, frente e "ainda não medido".
- **Ações:** criar; editar ou apagar o próprio lançamento **enquanto ele não entrou num boletim fechado**.
- **Ao clicar:** abre o lançamento com as fotos.
- **Vazio:** "Nenhum lançamento nesta frente. Toque em + para lançar o que foi executado hoje."
- **Nasce e morre:** o mestre lança; quando entra num boletim fechado, fica travado.

### Diário de obra
- **Abre em:** calendário por obra; um diário por obra por dia.
- **Mostra:** data; clima de manhã e de tarde (Bom / Nublado / Chuva / Impraticável); efetivo (quantas pessoas por função: pedreiro, servente, operador, encanador…); equipamentos no canteiro; serviços do dia (puxa sozinho os lançamentos de produção daquele dia); paralisações e ocorrências; visitas (fiscalização, concessionária); fotos.
- **Ações:** criar no mesmo dia; editar (inclusive fotos) de qualquer dia que passou, enquanto não houver assinatura (decisão de 27/11/2026); o engenheiro confere e assina (depois disso trava). Exportar o diário em PDF para entregar à fiscalização. [AINDA NÃO RESPONDIDO — a fiscalização exige um modelo próprio de diário?]
- **Vazio:** "Sem diário hoje nesta obra. Toque para abrir o diário do dia."
- **Nasce e morre:** o mestre abre e preenche; o engenheiro assina.

### Boletim de medição
- **Abre em:** lista de boletins por obra (BM 01, BM 02…).
- **Mostra:** número, período (de/até), itens com a quantidade do período, a acumulada e o saldo do contrato, valor do período, valor acumulado, situação (**Rascunho / Enviado / Aprovado / Pago**).
- **Ações:** "Gerar boletim" monta o rascunho com todos os lançamentos ainda não medidos até a data escolhida. O engenheiro ajusta quantidades (com motivo registrado), fecha e **exporta para Excel**. Muda a situação conforme anda: enviado, aprovado (com o valor aprovado, que pode ser menor que o medido), pago.
- **Ao clicar:** abre o boletim item por item, com acesso aos lançamentos e às fotos que o compõem.
- **Vazio:** "Nenhum boletim nesta obra. Há R$ X lançados para medir."
- **Nasce e morre:** o engenheiro gera e fecha; boletim fechado nunca é apagado.

### Fotos
- **Abre em:** galeria por obra, filtrável por frente e por data.
- **Mostra:** a foto, data e hora, quem tirou, obra, frente e o lançamento ou diário a que pertence.
- **Ações:** as fotos entram pelo lançamento ou pelo diário. Não existe foto solta sem obra.
- **Vazio:** "Nenhuma foto nesta obra ainda."

### Acompanhamento da direção (comparativo entre obras)
- **Abre em:** as obras lado a lado, uma linha por obra. É a **única** tela que junta obras, e o título diz isso. O seletor do topo não filtra aqui.
- **Mostra:** % executado físico e financeiro, prazo (dias restantes ou dias de atraso), frentes atrasadas e paradas, boletins e situação de pagamento (valor medido, aprovado, pago, a receber).
- **Ações:** só ver. Exportar o resumo.

## Unidade principal

**Obra** — vai existir mais de uma? **sim** (hoje são 3). Alguém trabalha em mais de uma ao mesmo tempo? **sim** para o engenheiro; para o mestre, [AINDA NÃO RESPONDIDO].

**O app é multi-obra, e os dados de uma obra nunca se misturam com os de outra:**
1. **Toda tabela de lançamento leva `obra_id` obrigatório**, apontando para a obra. Vale para as tabelas de hoje e para as de todo módulo que vier depois.
2. **Seletor de obra no topo do app, sempre visível**, dizendo em qual obra a pessoa está. Trocar de obra recarrega a tela inteira com os dados daquela obra.
3. **A obra escolhida fica guardada:** fechou e abriu o app, ele volta na mesma.
4. **Nenhuma tela mostra dado de duas obras juntas**, a não ser que seja explicitamente um comparativo entre obras (hoje, só o Acompanhamento da direção).
5. O mestre só enxerga e só escolhe as obras em que trabalha.

## Perfis de usuário

- **Engenheiro (você):** toca as obras, fecha as medições · primeira tela: Painel das obras.
- **Mestre:** lança no campo o diário, a produção e as fotos · primeira tela: Diário de hoje da obra dele.
- **Direção e gerência:** acompanham as obras e o dinheiro · primeira tela: Acompanhamento da direção.

### Matriz de permissões (rascunho, a confirmar item por item)

| Ação | Engenheiro | Mestre | Direção/Gerência |
|---|---|---|---|
| Ver as obras | todas | só as obras em que trabalha | todas |
| Ver valores em R$ (preço, boletim, pagamento) | sim | **não** | sim |
| Ver quantidades e % executado | sim | sim | sim |
| Lançar produção, diário e fotos | sim | sim | não |
| Editar o lançamento de outro | sim | não | não |
| Gerar, fechar e editar boletim | sim | não | não |
| Marcar boletim como pago | sim | não | [AINDA NÃO RESPONDIDO] |
| Criar obra, frente e planilha do contrato | sim | não | não |
| Apagar | sim | só o próprio lançamento não medido | não |
| Gerenciar usuários | sim | não | não |
| **Quem não fez login** | não vê nada | | |

## Fluxo de cadastro

1. O engenheiro cria a conta da pessoa (e-mail e senha) e já escolhe o perfil e as obras dela.
2. Não existe cadastro aberto: ninguém entra sozinho.

## Ferramentas e custo

| Peça | Para que serve | Custo |
|---|---|---|
| Claude | construir o sistema | a assinatura que você já tem |
| React + Vite | a interface | grátis |
| Supabase | banco, login e fotos | grátis até crescer (as fotos são o que mais cresce) |
| Vercel | colocar no ar | grátis |
| GitHub | guardar o código | grátis |

**Total por mês:** R$ 0 no começo. [DESCOBRIR NO USO: volume de fotos por mês; se passar do limite grátis, o plano pago do Supabase custa cerca de US$ 25/mês]
**O que custaria a alternativa pronta:** [AINDA NÃO RESPONDIDO]

## Prazo

- **Quer usar de verdade em:** [AINDA NÃO RESPONDIDO]
- **Horas por semana disponíveis:** [AINDA NÃO RESPONDIDO]

---

# 2. Insights do Mercado

[AINDA NÃO RESPONDIDO]

---

# 3. Arquitetura

[AINDA NÃO RESPONDIDO]

---

# A conta que vai chegar depois

Nada aqui ainda.

# Decidir depois de usar

- `[DESCOBRIR NO USO: volume de fotos por mês]` — por enquanto ficou: plano grátis do Supabase, com as fotos reduzidas antes de subir.
