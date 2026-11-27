// As contas da medição. Regra pura: sem React, sem banco. É aqui que mora o que
// build e lint não pegam, por isso tem teste em tests/medicao.mjs.

// Ainda não medido = fora de boletim, ou num boletim que ainda é rascunho.
export function aindaNaoMedido(lancamento, boletinsPorId) {
  if (!lancamento.boletim_id) return true
  const b = boletinsPorId[lancamento.boletim_id]
  return !b || b.situacao === 'rascunho'
}

export function valorDoLancamento(lancamento, itensPorId) {
  const item = itensPorId[lancamento.item_id]
  if (!item || item.preco_unitario == null) return 0
  return lancamento.quantidade * item.preco_unitario
}

export function valorAMedir(lancamentos, itensPorId, boletinsPorId) {
  return lancamentos
    .filter((l) => aindaNaoMedido(l, boletinsPorId))
    .reduce((s, l) => s + valorDoLancamento(l, itensPorId), 0)
}

// Quantidade a medir agrupada por item, do maior valor para o menor.
// É o que o mestre vê no lugar do R$ ("412 m a medir").
export function quantidadesAMedir(lancamentos, itensPorId, boletinsPorId) {
  const porItem = {}
  for (const l of lancamentos) {
    if (!aindaNaoMedido(l, boletinsPorId)) continue
    const item = itensPorId[l.item_id]
    if (!item) continue
    porItem[item.id] ??= { item_id: item.id, unidade: item.unidade, quantidade: 0, valor: 0 }
    porItem[item.id].quantidade += l.quantidade
    porItem[item.id].valor += valorDoLancamento(l, itensPorId)
  }
  return Object.values(porItem).sort((a, b) => b.valor - a.valor || b.quantidade - a.quantidade)
}

// Saldo acabando: sobra menos de 5% do contratado.
export const saldoBaixo = (saldo, contratado) => contratado > 0 && saldo / contratado < 0.05

// Linhas do boletim: contratado, já medido nos boletins anteriores, neste, saldo.
// `boletinsDaObra` e `boletimItens` são de uma obra só.
export function linhasDoBoletim(boletim, itens, boletinsDaObra, boletimItens) {
  const anteriores = new Set(boletinsDaObra.filter((b) => b.numero < boletim.numero).map((b) => b.id))
  return itens
    .map((item) => {
      const jaMedido = boletimItens
        .filter((bi) => bi.item_id === item.id && anteriores.has(bi.boletim_id))
        .reduce((s, bi) => s + bi.quantidade, 0)
      const neste = boletimItens
        .filter((bi) => bi.item_id === item.id && bi.boletim_id === boletim.id)
        .reduce((s, bi) => s + bi.quantidade, 0)
      const saldo = item.qtd_contratada - jaMedido - neste
      const valor = item.preco_unitario == null ? null : neste * item.preco_unitario
      return {
        item,
        contratado: item.qtd_contratada,
        jaMedido,
        neste,
        saldo,
        saldoBaixo: saldoBaixo(saldo, item.qtd_contratada),
        valor,
      }
    })
    .filter((l) => l.neste > 0)
}

export const totalDasLinhas = (linhas) => linhas.reduce((s, l) => s + (l.valor ?? 0), 0)

// Valor de um boletim a partir das linhas dele (preço × quantidade).
export function valorDoBoletim(boletimId, boletimItens, itensPorId) {
  return boletimItens
    .filter((bi) => bi.boletim_id === boletimId)
    .reduce((s, bi) => s + bi.quantidade * (itensPorId[bi.item_id]?.preco_unitario ?? 0), 0)
}

// Dinheiro da obra para a direção: medido, aprovado, pago, a receber.
// Medido = boletins enviados em diante; rascunho ainda não conta.
export function financeiroDaObra(boletins, boletimItens, itensPorId) {
  let medido = 0
  let aprovado = 0
  let pago = 0
  for (const b of boletins) {
    if (b.situacao === 'rascunho') continue
    const valor = valorDoBoletim(b.id, boletimItens, itensPorId)
    medido += valor
    if (b.situacao === 'aprovado' || b.situacao === 'pago') aprovado += b.valor_aprovado ?? valor
    if (b.situacao === 'pago') pago += b.valor_aprovado ?? valor
  }
  return { medido, aprovado, pago, aReceber: aprovado - pago }
}
