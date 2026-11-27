// O app é MULTI-OBRA: nenhuma tela pode receber dado de duas obras juntas, e
// nenhuma gravação pode cair na obra errada. Este teste passa pela camada de
// dados (src/lib/dados.js) como as telas passam, e confere o obra_id de tudo.
// Módulo novo que tiver função de listar em dados.js entra na lista LISTAGENS.
import * as mock from '../src/lib/mockData.js'
import * as dados from '../src/lib/dados.js'

let ok = 0
let tot = 0
function conferir(descricao, real, esperado) {
  tot++
  if (JSON.stringify(real) === JSON.stringify(esperado)) ok++
  else console.log(`  ✗ ${descricao}\n     esperado: ${JSON.stringify(esperado)}\n     veio:     ${JSON.stringify(real)}`)
}

// 1. Toda tabela (menos usuários e a própria obra) tem obra_id em toda linha.
const SEM_OBRA = new Set(['usuarios', 'obras'])
for (const [tabela, linhas] of Object.entries(mock)) {
  if (!Array.isArray(linhas) || SEM_OBRA.has(tabela)) continue
  const semObra = linhas.filter((l) => !l.obra_id).length
  conferir(`tabela ${tabela}: toda linha tem obra_id`, semObra, 0)
}

// Junta todo obra_id que aparecer em qualquer lugar da resposta.
function obrasNaResposta(valor, achadas = new Set()) {
  if (Array.isArray(valor)) valor.forEach((v) => obrasNaResposta(v, achadas))
  else if (valor && typeof valor === 'object') {
    if (typeof valor.obra_id === 'string') achadas.add(valor.obra_id)
    Object.values(valor).forEach((v) => obrasNaResposta(v, achadas))
  }
  return [...achadas].sort()
}

// 2. Cada listagem devolve só a obra atual.
const engenheiro = mock.usuarios.find((u) => u.papel === 'engenheiro')
const LISTAGENS = {
  resumoPainel: () => dados.resumoPainel(),
  listarFrentes: () => dados.listarFrentes(),
  listarItens: () => dados.listarItens(),
  listarLancamentos: () => dados.listarLancamentos(),
  listarLancamentosNaoMedidos: () => dados.listarLancamentos({ soNaoMedidos: true }),
  buscarDiarioHoje: () => dados.buscarDiario('2026-11-26'),
  buscarDiario24: () => dados.buscarDiario('2026-11-24'),
  listarBoletins: () => dados.listarBoletins(),
  listarFotos: () => dados.listarFotos(),
  listarDiasDoDiario: () => dados.listarDiasDoDiario(14),
}
// Fora de LISTAGENS de propósito, porque juntam obras por natureza:
// listarMinhasObras e listarObrasComNumeros (o cadastro de obras), comparativoDeObras
// (a tela de comparativo) e listarUsuarios (pessoas, não lançamentos).
for (const obra of mock.obras) {
  dados.definirSessao({ usuario: engenheiro, obraId: obra.id })
  for (const [nome, chamar] of Object.entries(LISTAGENS)) {
    const { data, erro } = await chamar()
    const achadas = obrasNaResposta(data)
    conferir(`${nome} em ${obra.codigo}: só dados desta obra`, erro ?? (achadas.length === 0 ? [obra.id] : achadas), [obra.id])
  }
}

// 3. Pela porta dos fundos: com a obra o2 escolhida, nada da o1 abre nem é gravado.
dados.definirSessao({ usuario: engenheiro, obraId: 'o2' })
conferir('frente de outra obra não abre', (await dados.buscarFrente('f11')).data, null)
conferir('boletim de outra obra não abre', (await dados.buscarBoletim('b1-07')).data, null)
conferir('não marca parada em frente de outra obra', (await dados.marcarParada('f11', { motivo: 'chuva' })).data, null)
conferir('não lança em frente de outra obra', (await dados.salvarLancamento({ frente_id: 'f11', item_id: 'i11', quantidade: 1 })).data, null)
conferir('não apaga lançamento de outra obra', (await dados.excluirLancamento(mock.lancamentos.find((l) => l.obra_id === 'o1').id)).data, null)
const novo = await dados.salvarLancamento({ frente_id: 'f23', item_id: 'i25', quantidade: 5 })
conferir('lançamento novo nasce com a obra atual', novo.data?.obra_id, 'o2')

// 4. O mestre não entra em obra que não é dele, nem digitando o id.
const raimundo = mock.usuarios.find((u) => u.id === 'u4')
dados.definirSessao({ usuario: raimundo, obraId: 'o1' })
conferir('mestre não lista frentes de obra alheia', (await dados.listarFrentes()).data, null)
conferir('mestre não vê o painel de obra alheia', (await dados.resumoPainel()).data, null)

console.log(`${ok}/${tot} — multi-obra`)
process.exit(ok === tot ? 0 : 1)
