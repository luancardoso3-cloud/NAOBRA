// Ordem do painel, rótulo de situação e matriz de permissões.
import { ordenarFrentes, rotuloSituacaoFrente, boletimFechado, proximaSituacaoBoletim } from '../src/lib/situacoes.js'
import { menuDoPapel, telaInicial, podeAcessar, dividirMenu, podeVerValores, obrasVisiveis, podeMexerNoLancamento } from '../src/lib/permissoes.js'
import { lerNumero, diasEntre } from '../src/lib/formato.js'

let ok = 0
let tot = 0
function conferir(descricao, real, esperado) {
  tot++
  if (JSON.stringify(real) === JSON.stringify(esperado)) ok++
  else console.log(`  ✗ ${descricao}\n     esperado: ${JSON.stringify(esperado)}\n     veio:     ${JSON.stringify(real)}`)
}

// Painel: paradas, depois atrasadas (mais antigas primeiro), depois em dia
const frentes = [
  { id: 'ok', situacao: 'em_dia', situacao_desde: '2026-01-01' },
  { id: 'at-nova', situacao: 'atrasada', situacao_desde: '2026-11-20' },
  { id: 'pa', situacao: 'parada', situacao_desde: '2026-11-25' },
  { id: 'at-velha', situacao: 'atrasada', situacao_desde: '2026-11-01' },
]
conferir('ordem do painel', ordenarFrentes(frentes).map((f) => f.id), ['pa', 'at-velha', 'at-nova', 'ok'])
conferir('rótulo com dias', rotuloSituacaoFrente({ situacao: 'parada', situacao_desde: '2026-11-20' }, '2026-11-26'), 'Parada há 6 dias')
conferir('rótulo no singular', rotuloSituacaoFrente({ situacao: 'atrasada', situacao_desde: '2026-11-25' }, '2026-11-26'), 'Atrasada há 1 dia')
conferir('em dia não conta dias', rotuloSituacaoFrente({ situacao: 'em_dia', situacao_desde: '2026-01-01' }, '2026-11-26'), 'Em dia')
conferir('rascunho não trava', boletimFechado({ situacao: 'rascunho' }), false)
conferir('enviado trava', boletimFechado({ situacao: 'enviado' }), true)
conferir('pago é o fim do caminho', proximaSituacaoBoletim('pago'), null)
conferir('enviado vai para aprovado', proximaSituacaoBoletim('enviado'), 'aprovado')

// Menu e acesso
conferir('mestre começa no diário', telaInicial('mestre'), 'diario')
conferir('direção começa no acompanhamento', telaInicial('direcao'), 'direcao')
conferir('engenheiro começa no painel', telaInicial('engenheiro'), 'painel')
conferir('mestre não vê R$', podeVerValores('mestre'), false)
conferir('mestre não abre medição', podeAcessar('mestre', 'medicao'), false)
conferir('mestre não abre boletim pela porta dos fundos', podeAcessar('mestre', 'boletim'), false)
conferir('direção não lança', podeAcessar('direcao', 'lancar'), false)
conferir('barra do celular tem no máximo 5', dividirMenu('engenheiro').barra.length + (dividirMenu('engenheiro').mais.length ? 1 : 0) <= 5, true)
conferir('nenhuma tela some do menu ao dividir', [...dividirMenu('engenheiro').barra, ...dividirMenu('engenheiro').mais], menuDoPapel('engenheiro'))

// Obras visíveis
const obras = [{ id: 'o1' }, { id: 'o2' }, { id: 'o3' }]
const membros = [{ obra_id: 'o1', user_id: 'm1' }, { obra_id: 'o3', user_id: 'm1' }, { obra_id: 'o2', user_id: 'm2' }]
conferir('mestre vê só as obras dele', obrasVisiveis({ id: 'm1', papel: 'mestre' }, obras, membros).map((o) => o.id), ['o1', 'o3'])
conferir('engenheiro vê todas', obrasVisiveis({ id: 'e', papel: 'engenheiro' }, obras, membros).length, 3)
conferir('sem login não vê nada', obrasVisiveis(null, obras, membros), [])

// Quem mexe em lançamento
const mestre = { id: 'm1', papel: 'mestre' }
conferir('mestre apaga o próprio aberto', podeMexerNoLancamento(mestre, { autor_id: 'm1' }, null), true)
conferir('mestre não mexe no do outro', podeMexerNoLancamento(mestre, { autor_id: 'm2' }, null), false)
conferir('ninguém mexe em lançamento de boletim fechado', podeMexerNoLancamento({ id: 'e', papel: 'engenheiro' }, { autor_id: 'm1' }, { situacao: 'enviado' }), false)
conferir('em rascunho ainda dá', podeMexerNoLancamento(mestre, { autor_id: 'm1' }, { situacao: 'rascunho' }), true)
conferir('direção nunca mexe', podeMexerNoLancamento({ id: 'd', papel: 'direcao' }, { autor_id: 'd' }, null), false)

// Formato
conferir('vírgula decimal', lerNumero('36,5'), 36.5)
conferir('milhar com ponto', lerNumero('1.046,5'), 1046.5)
conferir('vazio não é zero', Number.isNaN(lerNumero('')), true)
// Bug achado na revisão: "36.5" virava 365 (10x a quantidade lançada).
conferir('ponto decimal do teclado do celular', lerNumero('36.5'), 36.5)
conferir('ponto decimal com duas casas', lerNumero('1.25'), 1.25)
conferir('milhar só com ponto', lerNumero('1.046'), 1046)
conferir('inteiro simples', lerNumero('12'), 12)
conferir('dias entre datas atravessa o mês', diasEntre('2026-10-30', '2026-11-02'), 3)

console.log(`${ok}/${tot} — frentes-e-permissoes`)
process.exit(ok === tot ? 0 : 1)
