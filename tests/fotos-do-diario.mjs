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
const ontem = await dados.salvarDiario({ data: somarDias(hoje, -1), fotos: [{ url: 'blob:teste-ontem' }] })
conferir('diário de outro dia é recusado', ontem.erro !== null, true)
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

console.log(`${ok}/${tot} — fotos-do-diario`)
process.exit(ok === tot ? 0 : 1)
