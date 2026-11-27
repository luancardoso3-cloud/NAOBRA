// Vocabulário do app. Cada lista aqui vai virar um CHECK no banco, com os MESMOS
// valores. Se um dia divergir, o salvamento falha em silêncio. Dono único: este arquivo.
import { diasEntre } from './formato.js'

export const SITUACOES_FRENTE = {
  parada: 'Parada',
  atrasada: 'Atrasada',
  em_dia: 'Em dia',
  concluida: 'Concluída',
}

export const MOTIVOS_PARADA = {
  chuva: 'Chuva',
  falta_material: 'Falta de material',
  interferencia: 'Interferência',
  aguardando_projeto: 'Aguardando projeto',
  liberacao_area: 'Liberação de área',
  outro: 'Outro',
}

export const SITUACOES_OBRA = {
  em_andamento: 'Em andamento',
  parada: 'Parada',
  concluida: 'Concluída',
}

// A ordem importa: é o caminho do boletim.
export const SITUACOES_BOLETIM = ['rascunho', 'enviado', 'aprovado', 'pago']
export const ROTULOS_BOLETIM = {
  rascunho: 'Rascunho',
  enviado: 'Enviado',
  aprovado: 'Aprovado',
  pago: 'Pago',
}

export const CLIMAS = {
  bom: 'Bom',
  nublado: 'Nublado',
  chuva: 'Chuva',
  impraticavel: 'Impraticável',
}

export const FUNCOES_EFETIVO = ['Encarregado', 'Pedreiro', 'Servente', 'Operador', 'Encanador', 'Armador', 'Carpinteiro', 'Motorista']

export const UNIDADES = ['m', 'm²', 'm³', 'un', 'kg']

// "Parada há 6 dias" / "Em dia".
export function rotuloSituacaoFrente(frente, hoje) {
  const nome = SITUACOES_FRENTE[frente.situacao] ?? frente.situacao
  if (frente.situacao === 'em_dia' || frente.situacao === 'concluida') return nome
  const dias = Math.max(0, diasEntre(frente.situacao_desde, hoje))
  if (dias === 0) return `${nome} desde hoje`
  return `${nome} há ${dias} ${dias === 1 ? 'dia' : 'dias'}`
}

const PESO = { parada: 0, atrasada: 1, em_dia: 2, concluida: 3 }

// Painel: primeiro as paradas, depois as atrasadas, depois as em dia.
// Dentro de cada grupo, a mais antiga na situação vem primeiro.
export function ordenarFrentes(frentes) {
  return [...frentes].sort((a, b) => {
    const p = (PESO[a.situacao] ?? 9) - (PESO[b.situacao] ?? 9)
    if (p !== 0) return p
    return String(a.situacao_desde ?? '').localeCompare(String(b.situacao_desde ?? ''))
  })
}

// Um boletim fechado (qualquer situação depois do rascunho) trava os lançamentos dele.
export const boletimFechado = (boletim) => !!boletim && boletim.situacao !== 'rascunho'

export function proximaSituacaoBoletim(situacao) {
  const i = SITUACOES_BOLETIM.indexOf(situacao)
  return i >= 0 && i < SITUACOES_BOLETIM.length - 1 ? SITUACOES_BOLETIM[i + 1] : null
}
