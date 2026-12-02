// Edição do diário: abre no próprio dia, e o que já existe se corrige depois,
// de qualquer dia que passou, até o engenheiro assinar. Dia que não chegou, nunca.
import * as mock from '../src/lib/mockData.js'
import * as dados from '../src/lib/dados.js'
import { motivoParaNaoEditarDiario } from '../src/lib/permissoes.js'
import { dataISO, somarDias } from '../src/lib/formato.js'

let ok = 0
let tot = 0
function conferir(descricao, real, esperado) {
  tot++
  if (JSON.stringify(real) === JSON.stringify(esperado)) ok++
  else console.log(`  ✗ ${descricao}\n     esperado: ${JSON.stringify(esperado)}\n     veio:     ${JSON.stringify(real)}`)
}

// --- a regra pura (lib/permissoes.js)
const H = '2026-11-27'
const aberto = { assinado_por: null }
const assinado = { assinado_por: 'u1' }
const pode = (papel, diario, data) => motivoParaNaoEditarDiario(papel, diario, data, H) === null
conferir('mestre edita o de hoje', pode('mestre', aberto, H), true)
conferir('mestre abre diário novo hoje', pode('mestre', null, H), true)
conferir('mestre edita o de anteontem, sem assinatura', pode('mestre', aberto, '2026-11-25'), true)
conferir('engenheiro edita o de semana passada, sem assinatura', pode('engenheiro', aberto, '2026-11-20'), true)
conferir('assinado não edita, nem de hoje', pode('engenheiro', assinado, H), false)
conferir('assinado de outro dia não edita', pode('mestre', assinado, '2026-11-25'), false)
conferir('diário novo de dia que passou não abre', pode('mestre', null, '2026-11-25'), false)
conferir('dia que ainda não chegou, nunca', pode('mestre', null, '2026-11-28'), false)
conferir('dia que ainda não chegou, nem existindo', pode('engenheiro', aberto, '2026-11-28'), false)
conferir('direção não edita', pode('direcao', aberto, H), false)
conferir('o motivo vem em português', motivoParaNaoEditarDiario('mestre', assinado, '2026-11-25', H), 'Este diário já foi assinado e não muda mais.')

// --- a gravação (lib/dados.js), com os diários de exemplo
const hoje = dataISO()
const mestre = mock.usuarios.find((u) => u.papel === 'mestre')
const engenheiro = mock.usuarios.find((u) => u.papel === 'engenheiro')
const abertoAntigo = mock.diarios.find((d) => !d.assinado_por && d.data < hoje)
const assinadoAntigo = mock.diarios.find((d) => d.assinado_por && d.data < hoje && d.obra_id === abertoAntigo?.obra_id)
conferir('o exemplo tem um diário sem assinatura de dia que passou', !!abertoAntigo, true)

dados.definirSessao({ usuario: mestre, obraId: abertoAntigo.obra_id })
conferir('na tela, o diário antigo sem assinatura mostra Editar', (await dados.buscarDiario(abertoAntigo.data)).data.pode_editar, true)
conferir('na tela, o diário antigo assinado não mostra Editar', (await dados.buscarDiario(assinadoAntigo.data)).data.pode_editar, false)
const r = await dados.salvarDiario({ data: abertoAntigo.data, ocorrencias: 'Corrigido depois', fotos: [{ url: 'blob:correcao', legenda: 'Correção' }] })
conferir('salva a correção do diário antigo', r.erro, null)
conferir('a correção ficou no mesmo diário', [r.data.id, r.data.ocorrencias, r.data.autor_id], [abertoAntigo.id, 'Corrigido depois', abertoAntigo.autor_id])
const fotosDele = (await dados.buscarDiario(abertoAntigo.data)).data.fotos
conferir('a foto nova entrou no diário antigo e pode sair', fotosDele.find((f) => f.url === 'blob:correcao')?.pode_remover, true)
const recusado = await dados.salvarDiario({ data: assinadoAntigo.data, ocorrencias: 'tentativa' })
conferir('o assinado recusa, com o motivo', recusado.erro, 'Este diário já foi assinado e não muda mais.')
conferir('o assinado não mudou', (await dados.buscarDiario(assinadoAntigo.data)).data.diario.ocorrencias, assinadoAntigo.ocorrencias)
conferir('amanhã é recusado', (await dados.salvarDiario({ data: somarDias(hoje, 1) })).erro, 'Esse dia ainda não chegou.')
conferir('data quebrada é recusada', (await dados.salvarDiario({ data: '25/11/2026' })).erro, 'Data do diário inválida.')

// Diário sem assinatura mais velho que a fileira de dias continua nela, no fim.
// (Fileira de 1 dia: todo diário de exemplo que passou fica fora dela.)
const fileira = (await dados.listarDiasDoDiario(1)).data
const esperados = mock.diarios.filter((d) => d.obra_id === abertoAntigo.obra_id && !d.assinado_por && d.data < hoje)
conferir('os antigos sem assinatura desta obra entram depois dos últimos dias', fileira.slice(1), esperados.map((d) => ({ data: d.data, situacao: 'aberto', antigo: true })))
conferir('o que já está nos últimos dias não se repete', (await dados.listarDiasDoDiario(400)).data.filter((d) => d.data === abertoAntigo.data).length, 1)

// Depois de assinado, a edição antiga trava também.
dados.definirSessao({ usuario: engenheiro, obraId: abertoAntigo.obra_id })
const assinou = await dados.assinarDiario(abertoAntigo.id)
conferir('o engenheiro assina o diário corrigido', assinou.erro, null)
dados.definirSessao({ usuario: mestre, obraId: abertoAntigo.obra_id })
conferir('depois de assinar, ele sai do fim da fileira', (await dados.listarDiasDoDiario(1)).data.some((d) => d.data === abertoAntigo.data), false)
conferir('depois de assinar, o diário antigo não edita mais', (await dados.buscarDiario(abertoAntigo.data)).data.pode_editar, false)

console.log(`${ok}/${tot} — editar-diario`)
process.exit(ok === tot ? 0 : 1)
