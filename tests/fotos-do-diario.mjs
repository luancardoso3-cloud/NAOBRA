// Fotos que entram pelo diário: ficam presas à obra atual e ao diário do dia,
// aparecem só nessa obra e não são gravadas quando o diário é recusado.
import * as mock from '../src/lib/mockData.js'
import * as dados from '../src/lib/dados.js'
import { dataISO, somarDias } from '../src/lib/formato.js'

let ok = 0
let tot = 0
function conferir(descricao, real, esperado) {
  tot++
  if (JSON.stringify(real) === JSON.stringify(esperado)) ok++
  else console.log(`  ✗ ${descricao}\n     esperado: ${JSON.stringify(esperado)}\n     veio:     ${JSON.stringify(real)}`)
}

const hoje = dataISO()
const engenheiro = mock.usuarios.find((u) => u.papel === 'engenheiro')
const fotosDe = async () => (await dados.listarFotos()).data

dados.definirSessao({ usuario: engenheiro, obraId: 'o2' })
const antesNaO2 = (await fotosDe()).length

dados.definirSessao({ usuario: engenheiro, obraId: 'o1' })
const antesNaO1 = (await fotosDe()).length
const salvo = await dados.salvarDiario({ data: hoje, fotos: [{ url: 'blob:teste-1', legenda: '  Vala aberta  ' }, { url: 'blob:teste-2', legenda: '' }] })
conferir('salva o diário com duas fotos', salvo.erro, null)

const naO1 = await fotosDe()
conferir('as duas fotos entram na obra 1', naO1.length, antesNaO1 + 2)
const novas = naO1.filter((f) => f.url?.startsWith('blob:teste'))
conferir('presas ao diário salvo', novas.every((f) => f.diario_id === salvo.data.id && f.obra_id === 'o1'), true)
conferir('legenda limpa e legenda padrão', novas.map((f) => f.legenda).sort(), ['Foto do diário', 'Vala aberta'])
conferir('aparecem em "Fotos do dia" do diário', (await dados.buscarDiario(hoje)).data.fotos.filter((f) => f.url?.startsWith('blob:teste')).length, 2)
conferir('as fotos do diário não viram campo do diário', 'fotos' in salvo.data, false)

dados.definirSessao({ usuario: engenheiro, obraId: 'o2' })
conferir('nenhuma foto nova aparece na obra 2', (await fotosDe()).length, antesNaO2)

dados.definirSessao({ usuario: engenheiro, obraId: 'o1' })
// Dia que passou sem diário: não se abre diário novo nele. O dia é procurado, porque
// os diários de exemplo têm data fixa e um "N dias atrás" uma hora cai em cima deles.
let diaSemDiario = somarDias(hoje, -1)
while (mock.diarios.some((d) => d.obra_id === 'o1' && d.data === diaSemDiario)) diaSemDiario = somarDias(diaSemDiario, -1)
const semDiario = await dados.salvarDiario({ data: diaSemDiario, fotos: [{ url: 'blob:teste-ontem' }] })
conferir('diário novo de dia que passou é recusado', semDiario.erro !== null, true)
const semArquivo = await dados.salvarDiario({ data: hoje, fotos: [{ url: '', legenda: 'quebrada' }] })
conferir('foto sem arquivo é recusada', semArquivo.erro !== null, true)
conferir('recusado não grava foto nenhuma', (await fotosDe()).length, antesNaO1 + 2)

// Revisão: a tela não consegue mudar obra, autor nem assinatura do diário,
// e `fotos: null` vira "sem fotos" em vez de quebrar.
const mexido = await dados.salvarDiario({ data: hoje, obra_id: 'o3', autor_id: 'u9', assinado_por: 'u1', id: 'x', fotos: null })
conferir('diário existente aceita fotos: null', mexido.erro, null)
conferir('diário existente continua na obra 1, sem assinatura e com o mesmo id', [mexido.data.obra_id, mexido.data.assinado_por, mexido.data.id], ['o1', null, salvo.data.id])
dados.definirSessao({ usuario: engenheiro, obraId: 'o2' })
const novoNaO2 = await dados.salvarDiario({ data: hoje, obra_id: 'o1', autor_id: 'u9', assinado_por: 'u1' })
conferir('diário novo fica na obra atual, com o autor de verdade e sem assinatura', [novoNaO2.data.obra_id, novoNaO2.data.autor_id, novoNaO2.data.assinado_por], ['o2', engenheiro.id, null])

// Remover foto já salva: só a do próprio diário, da obra atual, e junto com o salvamento.
dados.definirSessao({ usuario: engenheiro, obraId: 'o1' })
const doDiaO1 = (await dados.buscarDiario(hoje)).data.fotos
const salvaO1 = doDiaO1.find((f) => f.url === 'blob:teste-1')
conferir('foto do diário de hoje pode ser removida', salvaO1?.pode_remover, true)
const deLancamento = mock.fotos.find((f) => f.obra_id === 'o1' && f.lancamento_id)
const deOutraObra = mock.fotos.find((f) => f.obra_id === 'o2' && f.diario_id)
const deOutroDiario = mock.fotos.find((f) => f.obra_id === 'o1' && f.diario_id)
for (const [nome, foto] of [['de lançamento', deLancamento], ['de outra obra', deOutraObra], ['de outro diário', deOutroDiario], ['que não existe', { id: 'nao-existe' }]]) {
  const r = await dados.salvarDiario({ data: hoje, remover: [salvaO1.id, foto.id] })
  conferir(`remover foto ${nome} é recusado`, r.erro !== null, true)
}
conferir('recusado não tira nenhuma foto', (await fotosDe()).some((f) => f.id === salvaO1.id), true)
const removeu = await dados.salvarDiario({ data: hoje, remover: [salvaO1.id], fotos: [{ url: 'blob:teste-3', legenda: 'nova' }] })
conferir('remove a foto salva e grava a nova no mesmo salvamento', removeu.erro, null)
const depois = (await dados.buscarDiario(hoje)).data.fotos.map((f) => f.url)
conferir('a removida sumiu e a outra ficou', [depois.includes('blob:teste-1'), depois.includes('blob:teste-2'), depois.includes('blob:teste-3')], [false, true, true])
const diaAntigo = mock.diarios.find((d) => d.obra_id === 'o1' && d.data !== hoje)
conferir('foto de diário de outro dia não pode ser removida', (await dados.buscarDiario(diaAntigo.data)).data.fotos.some((f) => f.pode_remover), false)
const mestre = mock.usuarios.find((u) => u.papel === 'mestre')
const direcao = mock.usuarios.find((u) => !['engenheiro', 'mestre'].includes(u.papel))
dados.definirSessao({ usuario: direcao, obraId: 'o1' })
conferir('direção não vê Remover', (await dados.buscarDiario(hoje)).data.fotos.some((f) => f.pode_remover), false)
dados.definirSessao({ usuario: mestre, obraId: 'o1' })
conferir('mestre da obra vê Remover na foto do diário', (await dados.buscarDiario(hoje)).data.fotos.some((f) => f.pode_remover), true)

console.log(`${ok}/${tot} — fotos-do-diario`)
process.exit(ok === tot ? 0 : 1)
