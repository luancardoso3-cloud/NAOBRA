// Bug achado na revisão: apagar todos os lançamentos de um item do boletim em
// rascunho deixava uma linha "0,0" no BM (resíduo de ponto flutuante).
import * as mock from '../src/lib/mockData.js'
import * as dados from '../src/lib/dados.js'

let ok = 0
let tot = 0
function conferir(descricao, real, esperado) {
  tot++
  if (JSON.stringify(real) === JSON.stringify(esperado)) ok++
  else console.log(`  ✗ ${descricao}\n     esperado: ${JSON.stringify(esperado)}\n     veio:     ${JSON.stringify(real)}`)
}

const engenheiro = mock.usuarios.find((u) => u.papel === 'engenheiro')
dados.definirSessao({ usuario: engenheiro, obraId: 'o1' })

// 3.6.1 no BM 07: 310 + 330,2 + 278 = 918,2 m³
const doItem = mock.lancamentos.filter((l) => l.boletim_id === 'b1-07' && l.item_id === 'i13')
conferir('o BM 07 começa com o item 3.6.1', (await dados.buscarBoletim('b1-07')).data.linhas.some((l) => l.item.id === 'i13'), true)
for (const l of doItem) {
  const { erro } = await dados.excluirLancamento(l.id)
  conferir(`apaga ${l.quantidade} m³`, erro, null)
}
const depois = (await dados.buscarBoletim('b1-07')).data.linhas
conferir('sem lançamentos, o item some do BM (nada de linha 0,0)', depois.some((l) => l.item.id === 'i13'), false)
conferir('os outros itens continuam', depois.length, 6)

console.log(`${ok}/${tot} — excluir-lancamento`)
process.exit(ok === tot ? 0 : 1)
