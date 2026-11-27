// Contas da medição (src/lib/medicao.js). Node puro: `node tests/medicao.mjs`.
import { aindaNaoMedido, valorAMedir, quantidadesAMedir, linhasDoBoletim, totalDasLinhas, saldoBaixo, financeiroDaObra } from '../src/lib/medicao.js'

let ok = 0
let tot = 0
function conferir(descricao, real, esperado) {
  tot++
  if (JSON.stringify(real) === JSON.stringify(esperado)) ok++
  else console.log(`  ✗ ${descricao}\n     esperado: ${JSON.stringify(esperado)}\n     veio:     ${JSON.stringify(real)}`)
}

const itens = [
  { id: 'a', qtd_contratada: 100, preco_unitario: 10, unidade: 'm' },
  { id: 'b', qtd_contratada: 20, preco_unitario: 50, unidade: 'un' },
]
const itensPorId = Object.fromEntries(itens.map((i) => [i.id, i]))
const boletins = [
  { id: 'bm1', numero: 1, situacao: 'pago', valor_aprovado: null },
  { id: 'bm2', numero: 2, situacao: 'aprovado', valor_aprovado: 90 },
  { id: 'bm3', numero: 3, situacao: 'rascunho', valor_aprovado: null },
]
const boletinsPorId = Object.fromEntries(boletins.map((b) => [b.id, b]))

// O que conta como "a medir"
conferir('sem boletim é a medir', aindaNaoMedido({ boletim_id: null }, boletinsPorId), true)
conferir('em rascunho ainda é a medir', aindaNaoMedido({ boletim_id: 'bm3' }, boletinsPorId), true)
conferir('em boletim pago já foi medido', aindaNaoMedido({ boletim_id: 'bm1' }, boletinsPorId), false)

const lancs = [
  { item_id: 'a', quantidade: 5, boletim_id: null },
  { item_id: 'a', quantidade: 3, boletim_id: 'bm3' },
  { item_id: 'b', quantidade: 2, boletim_id: null },
  { item_id: 'a', quantidade: 40, boletim_id: 'bm1' },
]
conferir('valor a medir ignora o que já foi medido', valorAMedir(lancs, itensPorId, boletinsPorId), 5 * 10 + 3 * 10 + 2 * 50)
conferir('quantidade a medir agrupa por item, maior valor primeiro',
  quantidadesAMedir(lancs, itensPorId, boletinsPorId).map((q) => [q.item_id, q.quantidade]),
  [['b', 2], ['a', 8]])
conferir('sem preço (mestre) o valor a medir é zero', valorAMedir(lancs, { a: { ...itens[0], preco_unitario: null } }, boletinsPorId), 0)

// Linhas do boletim: já medido vem só dos boletins anteriores
const boletimItens = [
  { boletim_id: 'bm1', item_id: 'a', quantidade: 40 },
  { boletim_id: 'bm2', item_id: 'a', quantidade: 30 },
  { boletim_id: 'bm3', item_id: 'a', quantidade: 27 },
  { boletim_id: 'bm3', item_id: 'b', quantidade: 0 },
]
const linhas = linhasDoBoletim(boletins[2], itens, boletins, boletimItens)
conferir('item com zero neste BM não aparece', linhas.map((l) => l.item.id), ['a'])
conferir('já medido soma BM 1 e 2', linhas[0].jaMedido, 70)
conferir('saldo = contratado - já medido - neste', linhas[0].saldo, 3)
conferir('saldo abaixo de 5% acende o alerta', linhas[0].saldoBaixo, true)
conferir('total do boletim', totalDasLinhas(linhas), 270)
conferir('saldo de exatamente 5% não é baixo', saldoBaixo(5, 100), false)
conferir('contratado zero não divide por zero', saldoBaixo(0, 0), false)

// Dinheiro da obra
const fin = financeiroDaObra(boletins, boletimItens, itensPorId)
conferir('rascunho não entra no medido', fin.medido, 700)
conferir('aprovado usa o valor aprovado (com glosa)', fin.aprovado, 400 + 90)
conferir('a receber = aprovado - pago', fin.aReceber, 90)

console.log(`${ok}/${tot} — medicao`)
process.exit(ok === tot ? 0 : 1)
