// Formatação para a tela: dinheiro, quantidade e data, sempre no jeito brasileiro.
// Datas do banco chegam como 'AAAA-MM-DD'. Aqui elas são lidas no fuso local,
// nunca com toISOString (que vira UTC e pode pular um dia no Brasil).

export const brl = (v) =>
  (v ?? 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 })

export const brl2 = (v) =>
  (v ?? 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })

export const num = (v, casas = 0) =>
  (v ?? 0).toLocaleString('pt-BR', { minimumFractionDigits: casas, maximumFractionDigits: casas })

// Unidade inteira (un) sem casa decimal; o resto com uma.
export const casasDaUnidade = (unidade) => (unidade === 'un' || unidade === 'kg' ? 0 : 1)

export const qtd = (valor, unidade) => `${num(valor, casasDaUnidade(unidade))} ${unidade}`

export const pct = (v) => `${Math.round(v ?? 0)}%`

// Lê "36,5", "1.046,5" e também "36.5" (teclado de celular que só tem ponto).
// Com vírgula, o ponto é milhar. Sem vírgula, o ponto só é milhar quando vem
// seguido de grupos de exatamente 3 dígitos ("1.046"); senão é decimal ("36.5").
// Texto inválido vira NaN.
export function lerNumero(texto) {
  let limpo = String(texto ?? '').trim()
  if (limpo === '') return NaN
  if (limpo.includes(',')) limpo = limpo.replace(/\./g, '').replace(',', '.')
  else if (/^\d{1,3}(\.\d{3})+$/.test(limpo)) limpo = limpo.replace(/\./g, '')
  return Number(limpo)
}

export function lerData(iso) {
  const [a, m, d] = String(iso).slice(0, 10).split('-').map(Number)
  return new Date(a, m - 1, d)
}

export function dataISO(data = new Date()) {
  const a = data.getFullYear()
  const m = String(data.getMonth() + 1).padStart(2, '0')
  const d = String(data.getDate()).padStart(2, '0')
  return `${a}-${m}-${d}`
}

export function somarDias(iso, dias) {
  const d = lerData(iso)
  d.setDate(d.getDate() + dias)
  return dataISO(d)
}

// Dias inteiros de `de` até `ate` (positivo se `ate` é depois).
export function diasEntre(de, ate) {
  return Math.round((lerData(ate) - lerData(de)) / 86400000)
}

export const dataCurta = (iso) => lerData(iso).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' })
export const dataCompleta = (iso) => lerData(iso).toLocaleDateString('pt-BR')
export const dataPorExtenso = (iso) =>
  lerData(iso).toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' })
export const diaDaSemana = (iso) =>
  lerData(iso).toLocaleDateString('pt-BR', { weekday: 'short' }).replace('.', '')

export const hora = (dataHora) => String(dataHora).slice(11, 16)

export const mesCurto = (iso) => lerData(iso).toLocaleDateString('pt-BR', { month: 'short' }).replace('.', '')
