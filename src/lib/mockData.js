// Dados de exemplo. Cada lista imita uma tabela que vai existir no Supabase, com os
// mesmos nomes de coluna. Na etapa do banco, estas mesmas linhas viram a carga inicial.
//
// Três obras, de propósito diferentes entre si:
//  - SES Natal Zona Sul: cheia (boletins, rascunho aberto, diário, fotos, frente parada);
//  - ETE Jundiaí/Guarapes: outro mestre, boletim enviado, sem rascunho;
//  - Pavimentação Planalto: nova, sem boletim, sem diário e sem foto (testa as telas vazias).

export const usuarios = [
  { id: 'u1', nome: 'Luan Cardoso', papel: 'engenheiro', email: 'luan.cardoso@exemplo.com' },
  { id: 'u2', nome: 'Luana Burato', papel: 'mestre', email: 'luana@exemplo.com' },
  { id: 'u3', nome: 'Josué Bezerra', papel: 'mestre', email: 'josue@exemplo.com' },
  { id: 'u4', nome: 'Raimundo Lima', papel: 'mestre', email: 'raimundo@exemplo.com' },
  { id: 'u5', nome: 'Luan de Brito', papel: 'direcao', email: 'luan.brito@exemplo.com' },
]

// A obra é a unidade principal do app: toda outra tabela aponta para ela (obra_id).
export const obras = [
  {
    id: 'o1', nome: 'SES Natal Zona Sul — RN 308', codigo: 'SES-ZS', endereco: 'R. Pastor Gabriel Ferreira e entorno, Zona Sul, Natal/RN',
    cliente: 'CAERN', data_inicio: '2025-03-10', data_entrega_meta: '2027-06-30', situacao: 'em_andamento',
    contrato: '014/2025', valor_contrato: 2950000,
  },
  {
    id: 'o2', nome: 'ETE Jundiaí/Guarapes', codigo: 'ETE-JG', endereco: 'Estrada de Guarapes, s/n, Macaíba/RN',
    cliente: 'CAERN', data_inicio: '2025-08-04', data_entrega_meta: '2027-03-15', situacao: 'em_andamento',
    contrato: '022/2025', valor_contrato: 4080000,
  },
  {
    id: 'o3', nome: 'Pavimentação e meio-fio — Planalto', codigo: 'PAV-PL', endereco: 'Ruas das Acácias e Jaguarari, Planalto, Natal/RN',
    cliente: 'Prefeitura de Natal', data_inicio: '2026-09-14', data_entrega_meta: '2027-02-20', situacao: 'em_andamento',
    contrato: '031/2026', valor_contrato: 965000,
  },
]

// Quem trabalha em qual obra (o mestre só vê as dele). Luana está em duas.
export const membros = [
  { obra_id: 'o1', user_id: 'u2' },
  { obra_id: 'o3', user_id: 'u2' },
  { obra_id: 'o1', user_id: 'u3' },
  { obra_id: 'o2', user_id: 'u4' },
]

export const frentes = [
  { id: 'f11', obra_id: 'o1', nome: 'Rede coletora — R. Pastor Gabriel Ferreira, PV-112 a PV-140', inicio_previsto: '2026-03-02', fim_previsto: '2026-12-18', responsavel_id: 'u2', situacao: 'parada', situacao_desde: '2026-11-24', pct_executado: 58 },
  { id: 'f12', obra_id: 'o1', nome: 'Estação elevatória EE-07', inicio_previsto: '2026-06-15', fim_previsto: '2026-11-13', responsavel_id: 'u2', situacao: 'atrasada', situacao_desde: '2026-11-14', pct_executado: 81 },
  { id: 'f13', obra_id: 'o1', nome: 'Ligações domiciliares — Cidade Satélite', inicio_previsto: '2026-06-01', fim_previsto: '2027-03-30', responsavel_id: 'u3', situacao: 'em_dia', situacao_desde: '2026-06-01', pct_executado: 63 },
  { id: 'f21', obra_id: 'o2', nome: 'Lagoa facultativa L-2 — escavação e aterro', inicio_previsto: '2026-05-04', fim_previsto: '2026-11-21', responsavel_id: 'u4', situacao: 'atrasada', situacao_desde: '2026-11-22', pct_executado: 74 },
  { id: 'f22', obra_id: 'o2', nome: 'Casa de química', inicio_previsto: '2026-09-01', fim_previsto: '2027-01-29', responsavel_id: 'u4', situacao: 'parada', situacao_desde: '2026-11-24', pct_executado: 35 },
  { id: 'f23', obra_id: 'o2', nome: 'Emissário DN 400', inicio_previsto: '2026-08-10', fim_previsto: '2027-02-26', responsavel_id: 'u4', situacao: 'em_dia', situacao_desde: '2026-08-10', pct_executado: 47 },
  { id: 'f31', obra_id: 'o3', nome: 'Meio-fio — Rua das Acácias', inicio_previsto: '2026-09-21', fim_previsto: '2027-01-15', responsavel_id: 'u2', situacao: 'em_dia', situacao_desde: '2026-09-21', pct_executado: 31 },
  { id: 'f32', obra_id: 'o3', nome: 'Pavimento intertravado — Rua Jaguarari', inicio_previsto: '2026-11-03', fim_previsto: '2027-02-12', responsavel_id: 'u2', situacao: 'em_dia', situacao_desde: '2026-11-03', pct_executado: 4 },
]

// Histórico de paradas. A que está sem `fim` é a parada em curso.
export const paradas = [
  { id: 'p1', obra_id: 'o1', frente_id: 'f11', inicio: '2026-11-24', fim: null, motivo: 'falta_material', observacao: 'Falta tubo PVC DN 150. Fornecedor prometeu para 01/12.' },
  { id: 'p2', obra_id: 'o1', frente_id: 'f11', inicio: '2026-10-02', fim: '2026-10-04', motivo: 'chuva', observacao: 'Vala alagada.' },
  { id: 'p3', obra_id: 'o2', frente_id: 'f22', inicio: '2026-11-24', fim: null, motivo: 'chuva', observacao: 'Chuva desde segunda, terreno encharcado.' },
  { id: 'p4', obra_id: 'o1', frente_id: 'f12', inicio: '2026-11-03', fim: '2026-11-05', motivo: 'interferencia', observacao: 'Rede de água da concessionária no caminho.' },
]

// Planilha do contrato (itens da medição).
export const itensContrato = [
  { id: 'i11', obra_id: 'o1', codigo: '3.2.1', descricao: 'Assentamento de tubo PVC ocre DN 150', unidade: 'm', qtd_contratada: 8400, preco_unitario: 117.3 },
  { id: 'i12', obra_id: 'o1', codigo: '3.4.2', descricao: 'Escavação mecânica de vala até 2 m', unidade: 'm³', qtd_contratada: 14200, preco_unitario: 18.75 },
  { id: 'i13', obra_id: 'o1', codigo: '3.6.1', descricao: 'Reaterro compactado de vala', unidade: 'm³', qtd_contratada: 12600, preco_unitario: 14.9 },
  { id: 'i14', obra_id: 'o1', codigo: '4.1.3', descricao: 'Ligação domiciliar de esgoto', unidade: 'un', qtd_contratada: 495, preco_unitario: 374.8 },
  { id: 'i15', obra_id: 'o1', codigo: '5.2.1', descricao: 'Poço de visita em concreto, h até 2 m', unidade: 'un', qtd_contratada: 96, preco_unitario: 2860 },
  { id: 'i16', obra_id: 'o1', codigo: '6.1.4', descricao: 'Recomposição de pavimento asfáltico', unidade: 'm²', qtd_contratada: 9800, preco_unitario: 96.4 },
  { id: 'i17', obra_id: 'o1', codigo: '7.3.2', descricao: 'Concreto estrutural fck 30 MPa (EE-07)', unidade: 'm³', qtd_contratada: 128, preco_unitario: 694.37 },

  { id: 'i21', obra_id: 'o2', codigo: '2.1.1', descricao: 'Escavação mecânica em solo de 1ª categoria', unidade: 'm³', qtd_contratada: 42000, preco_unitario: 12.4 },
  { id: 'i22', obra_id: 'o2', codigo: '2.3.4', descricao: 'Aterro compactado com material de jazida', unidade: 'm³', qtd_contratada: 28000, preco_unitario: 21.9 },
  { id: 'i23', obra_id: 'o2', codigo: '4.2.1', descricao: 'Concreto estrutural fck 25 MPa', unidade: 'm³', qtd_contratada: 1800, preco_unitario: 712 },
  { id: 'i24', obra_id: 'o2', codigo: '4.5.2', descricao: 'Forma de madeira compensada', unidade: 'm²', qtd_contratada: 6400, preco_unitario: 88.5 },
  { id: 'i25', obra_id: 'o2', codigo: '6.1.1', descricao: 'Assentamento de tubo ferro fundido DN 400', unidade: 'm', qtd_contratada: 2600, preco_unitario: 412 },

  { id: 'i31', obra_id: 'o3', codigo: '1.1', descricao: 'Meio-fio de concreto pré-moldado', unidade: 'm', qtd_contratada: 1980, preco_unitario: 30 },
  { id: 'i32', obra_id: 'o3', codigo: '2.1', descricao: 'Base de brita graduada', unidade: 'm³', qtd_contratada: 1450, preco_unitario: 145 },
  { id: 'i33', obra_id: 'o3', codigo: '2.4', descricao: 'Pavimento em bloco intertravado 8 cm', unidade: 'm²', qtd_contratada: 9600, preco_unitario: 72 },
]

let seq = 0
const L = (obra_id, frente_id, item_id, data, horaMin, quantidade, local, autor_id, boletim_id = null) => ({
  id: `l${++seq}`, obra_id, frente_id, item_id, data, quantidade, local, observacao: '',
  autor_id, boletim_id, criado_em: `${data}T${horaMin}`,
})

// Lançamentos de produção. Os com boletim 'b1-07' compõem o rascunho do BM 07.
export const lancamentos = [
  // SES Natal — BM 07 (26/10 a 25/11), ainda em rascunho
  L('o1', 'f11', 'i11', '2026-11-03', '09:10', 140, 'PV-112 a PV-117', 'u2', 'b1-07'),
  L('o1', 'f11', 'i11', '2026-11-10', '09:40', 150, 'PV-117 a PV-123', 'u2', 'b1-07'),
  L('o1', 'f11', 'i11', '2026-11-19', '10:35', 122, 'PV-124 a PV-131', 'u2', 'b1-07'),
  L('o1', 'f11', 'i12', '2026-11-04', '08:20', 380, 'PV-112 a PV-118', 'u2', 'b1-07'),
  L('o1', 'f11', 'i12', '2026-11-11', '08:05', 420, 'PV-118 a PV-125', 'u2', 'b1-07'),
  L('o1', 'f11', 'i12', '2026-11-20', '08:30', 246.5, 'PV-125 a PV-131', 'u2', 'b1-07'),
  L('o1', 'f11', 'i13', '2026-11-06', '15:10', 310, 'PV-112 a PV-117', 'u2', 'b1-07'),
  L('o1', 'f11', 'i13', '2026-11-13', '15:40', 330.2, 'PV-117 a PV-123', 'u2', 'b1-07'),
  L('o1', 'f11', 'i13', '2026-11-21', '14:55', 278, 'PV-124 a PV-131', 'u2', 'b1-07'),
  L('o1', 'f13', 'i14', '2026-11-05', '11:00', 20, 'Rua Itaú, 12 a 98', 'u3', 'b1-07'),
  L('o1', 'f13', 'i14', '2026-11-12', '10:20', 18, 'Rua Itaú, 100 a 176', 'u3', 'b1-07'),
  L('o1', 'f13', 'i14', '2026-11-19', '10:50', 20, 'Rua Ver. Manoel Sátiro, 10 a 208', 'u3', 'b1-07'),
  L('o1', 'f11', 'i15', '2026-11-07', '16:00', 4, 'PV-113, PV-114, PV-115, PV-116', 'u2', 'b1-07'),
  L('o1', 'f11', 'i15', '2026-11-17', '16:20', 5, 'PV-124 a PV-128', 'u2', 'b1-07'),
  L('o1', 'f11', 'i16', '2026-11-14', '13:30', 210, 'R. Pastor Gabriel Ferreira, trecho 1', 'u2', 'b1-07'),
  L('o1', 'f11', 'i16', '2026-11-22', '13:10', 192, 'R. Pastor Gabriel Ferreira, trecho 2', 'u2', 'b1-07'),
  L('o1', 'f12', 'i17', '2026-11-18', '09:00', 8, 'Paredes do poço úmido', 'u2', 'b1-07'),
  L('o1', 'f12', 'i17', '2026-11-19', '09:30', 6.2, 'Vigas de apoio', 'u2', 'b1-07'),
  // SES Natal — depois do BM 07 (ainda fora de boletim)
  L('o1', 'f13', 'i14', '2026-11-25', '10:40', 9, 'Rua Ver. Manoel Sátiro, 120 a 208', 'u3'),
  L('o1', 'f12', 'i17', '2026-11-26', '08:20', 3.5, 'Laje de cobertura', 'u2'),
  L('o1', 'f13', 'i14', '2026-11-26', '10:05', 7, 'Rua Ver. Manoel Sátiro, 210 a 248', 'u3'),

  // ETE Jundiaí — tudo depois do BM 04 (até 31/10), fora de boletim
  L('o2', 'f21', 'i21', '2026-11-04', '08:00', 2200, 'Lagoa L-2, setor norte', 'u4'),
  L('o2', 'f21', 'i21', '2026-11-11', '08:10', 1900, 'Lagoa L-2, setor norte', 'u4'),
  L('o2', 'f21', 'i21', '2026-11-18', '08:00', 1650, 'Lagoa L-2, setor sul', 'u4'),
  L('o2', 'f21', 'i21', '2026-11-25', '09:15', 800, 'Lagoa L-2, setor sul', 'u4'),
  L('o2', 'f21', 'i22', '2026-11-06', '14:00', 1400, 'Dique leste', 'u4'),
  L('o2', 'f21', 'i22', '2026-11-19', '14:20', 1100, 'Dique oeste', 'u4'),
  L('o2', 'f22', 'i23', '2026-11-09', '10:00', 6.4, 'Sapatas S1 a S6', 'u4'),
  L('o2', 'f22', 'i23', '2026-11-16', '10:30', 5.8, 'Pilares P1 a P6', 'u4'),
  L('o2', 'f22', 'i24', '2026-11-10', '15:00', 48, 'Sapatas S1 a S6', 'u4'),
  L('o2', 'f22', 'i24', '2026-11-17', '15:20', 44, 'Pilares P1 a P6', 'u4'),
  L('o2', 'f23', 'i25', '2026-11-05', '11:00', 36, 'Estaca 30 a 32', 'u4'),
  L('o2', 'f23', 'i25', '2026-11-12', '11:10', 42, 'Estaca 32 a 35', 'u4'),
  L('o2', 'f23', 'i25', '2026-11-19', '11:30', 48, 'Estaca 35 a 38', 'u4'),
  L('o2', 'f23', 'i25', '2026-11-26', '10:50', 60, 'Estaca 42 a 45', 'u4'),

  // Planalto — sem boletim ainda
  L('o3', 'f31', 'i31', '2026-11-03', '09:00', 180, 'Rua das Acácias, lado par', 'u2'),
  L('o3', 'f31', 'i31', '2026-11-10', '09:20', 160, 'Rua das Acácias, lado ímpar', 'u2'),
  L('o3', 'f31', 'i31', '2026-11-17', '09:05', 150, 'Rua das Acácias, lado par', 'u2'),
  L('o3', 'f31', 'i31', '2026-11-24', '09:30', 130, 'Rua das Acácias, lado ímpar', 'u2'),
  L('o3', 'f32', 'i32', '2026-11-20', '14:00', 85, 'Rua Jaguarari, estaca 0 a 9', 'u2'),
  L('o3', 'f32', 'i32', '2026-11-25', '14:30', 90, 'Rua Jaguarari, estaca 9 a 18', 'u2'),
]

// Boletins de medição.
export const boletins = [
  { id: 'b1-01', obra_id: 'o1', numero: 1, periodo_de: '2026-04-26', periodo_ate: '2026-05-25', situacao: 'pago', valor_aprovado: null },
  { id: 'b1-02', obra_id: 'o1', numero: 2, periodo_de: '2026-05-26', periodo_ate: '2026-06-25', situacao: 'pago', valor_aprovado: null },
  { id: 'b1-03', obra_id: 'o1', numero: 3, periodo_de: '2026-06-26', periodo_ate: '2026-07-25', situacao: 'pago', valor_aprovado: null },
  { id: 'b1-04', obra_id: 'o1', numero: 4, periodo_de: '2026-07-26', periodo_ate: '2026-08-25', situacao: 'pago', valor_aprovado: null },
  { id: 'b1-05', obra_id: 'o1', numero: 5, periodo_de: '2026-08-26', periodo_ate: '2026-09-25', situacao: 'pago', valor_aprovado: null },
  { id: 'b1-06', obra_id: 'o1', numero: 6, periodo_de: '2026-09-26', periodo_ate: '2026-10-25', situacao: 'aprovado', valor_aprovado: 'calcular-97%' },
  { id: 'b1-07', obra_id: 'o1', numero: 7, periodo_de: '2026-10-26', periodo_ate: '2026-11-25', situacao: 'rascunho', valor_aprovado: null },

  { id: 'b2-01', obra_id: 'o2', numero: 1, periodo_de: '2026-07-01', periodo_ate: '2026-07-31', situacao: 'pago', valor_aprovado: null },
  { id: 'b2-02', obra_id: 'o2', numero: 2, periodo_de: '2026-08-01', periodo_ate: '2026-08-31', situacao: 'pago', valor_aprovado: null },
  { id: 'b2-03', obra_id: 'o2', numero: 3, periodo_de: '2026-09-01', periodo_ate: '2026-09-30', situacao: 'aprovado', valor_aprovado: null },
  { id: 'b2-04', obra_id: 'o2', numero: 4, periodo_de: '2026-10-01', periodo_ate: '2026-10-31', situacao: 'enviado', valor_aprovado: null },
]

// Quantidade de cada item em cada boletim.
// Boletins fechados: o já medido de antes, repartido. Rascunho: a soma dos lançamentos dele.
function repartir(total, partes, inteiro) {
  const base = inteiro ? Math.floor(total / partes) : Math.round((total / partes) * 10) / 10
  const lista = Array(partes).fill(base)
  lista[partes - 1] = Math.round((total - base * (partes - 1)) * 10) / 10
  return lista
}

const JA_MEDIDO = {
  o1: { boletins: ['b1-01', 'b1-02', 'b1-03', 'b1-04', 'b1-05', 'b1-06'], itens: { i11: 5120, i12: 8930, i13: 7410, i14: 254, i15: 61, i16: 9310, i17: 96.4 } },
  o2: { boletins: ['b2-01', 'b2-02', 'b2-03', 'b2-04'], itens: { i21: 21600, i22: 12800, i23: 640, i24: 2900, i25: 980 } },
}

export const boletimItens = []
for (const [obraId, { boletins: bs, itens }] of Object.entries(JA_MEDIDO)) {
  for (const [item_id, total] of Object.entries(itens)) {
    const unidade = itensContrato.find((i) => i.id === item_id).unidade
    repartir(total, bs.length, unidade === 'un').forEach((quantidade, k) => {
      boletimItens.push({ obra_id: obraId, boletim_id: bs[k], item_id, quantidade })
    })
  }
}
for (const l of lancamentos.filter((x) => x.boletim_id === 'b1-07')) {
  const linha = boletimItens.find((bi) => bi.boletim_id === 'b1-07' && bi.item_id === l.item_id)
  if (linha) linha.quantidade = Math.round((linha.quantidade + l.quantidade) * 10) / 10
  else boletimItens.push({ obra_id: 'o1', boletim_id: 'b1-07', item_id: l.item_id, quantidade: l.quantidade })
}

// O BM 06 foi aprovado com 3% de glosa (aprovado menor que o medido).
for (const b of boletins) {
  if (b.valor_aprovado !== 'calcular-97%') continue
  const valor = boletimItens
    .filter((bi) => bi.boletim_id === b.id)
    .reduce((s, bi) => s + bi.quantidade * itensContrato.find((i) => i.id === bi.item_id).preco_unitario, 0)
  b.valor_aprovado = Math.round(valor * 0.97 * 100) / 100
}

// Fotos. Na etapa do banco, cada uma ganha a `url` do arquivo no Storage.
const lanc = (data, item_id) => lancamentos.find((l) => l.data === data && l.item_id === item_id)?.id ?? null
export const fotos = [
  { id: 'ft1', obra_id: 'o1', frente_id: 'f11', lancamento_id: lanc('2026-11-19', 'i11'), diario_id: null, tirada_em: '2026-11-19T10:38', autor_id: 'u2', legenda: 'Vala com tubo assentado, PV-128', url: null },
  { id: 'ft2', obra_id: 'o1', frente_id: 'f11', lancamento_id: lanc('2026-11-19', 'i11'), diario_id: null, tirada_em: '2026-11-19T10:41', autor_id: 'u2', legenda: 'PV-131 concluído', url: null },
  { id: 'ft3', obra_id: 'o1', frente_id: 'f11', lancamento_id: lanc('2026-11-22', 'i16'), diario_id: null, tirada_em: '2026-11-22T13:15', autor_id: 'u2', legenda: 'Recomposição do pavimento, trecho 2', url: null },
  { id: 'ft4', obra_id: 'o1', frente_id: 'f11', lancamento_id: null, diario_id: 'd1', tirada_em: '2026-11-24T07:30', autor_id: 'u2', legenda: 'Frente parada: sem tubo no canteiro', url: null },
  { id: 'ft5', obra_id: 'o1', frente_id: 'f12', lancamento_id: lanc('2026-11-26', 'i17'), diario_id: null, tirada_em: '2026-11-26T08:25', autor_id: 'u2', legenda: 'Concretagem da laje da EE-07', url: null },
  { id: 'ft6', obra_id: 'o1', frente_id: 'f13', lancamento_id: lanc('2026-11-26', 'i14'), diario_id: null, tirada_em: '2026-11-26T10:07', autor_id: 'u3', legenda: 'Ligação na Rua Ver. Manoel Sátiro, 220', url: null },
  { id: 'ft7', obra_id: 'o2', frente_id: 'f21', lancamento_id: lanc('2026-11-25', 'i21'), diario_id: null, tirada_em: '2026-11-25T09:20', autor_id: 'u4', legenda: 'Lagoa L-2, talude sul', url: null },
  { id: 'ft8', obra_id: 'o2', frente_id: 'f22', lancamento_id: null, diario_id: 'd4', tirada_em: '2026-11-25T08:00', autor_id: 'u4', legenda: 'Casa de química alagada', url: null },
  { id: 'ft9', obra_id: 'o2', frente_id: 'f23', lancamento_id: lanc('2026-11-26', 'i25'), diario_id: null, tirada_em: '2026-11-26T10:55', autor_id: 'u4', legenda: 'Emissário, estaca 45', url: null },
]

// Diário de obra: um por obra por dia.
export const diarios = [
  {
    id: 'd1', obra_id: 'o1', data: '2026-11-24', clima_manha: 'bom', clima_tarde: 'chuva',
    efetivo: { Encarregado: 1, Pedreiro: 4, Servente: 10, Operador: 2, Encanador: 3 },
    equipamentos: 'Retroescavadeira, escavadeira hidráulica, caminhão basculante',
    ocorrencias: 'Rede coletora parada: acabou o tubo PVC DN 150. Equipe remanejada para as ligações.',
    visitas: 'Fiscal da CAERN às 14h.', autor_id: 'u2', assinado_por: 'u1', assinado_em: '2026-11-24T18:10',
  },
  {
    id: 'd2', obra_id: 'o1', data: '2026-11-25', clima_manha: 'bom', clima_tarde: 'bom',
    efetivo: { Encarregado: 1, Pedreiro: 3, Servente: 9, Operador: 1, Encanador: 4 },
    equipamentos: 'Retroescavadeira, caminhão basculante',
    ocorrencias: '', visitas: '', autor_id: 'u3', assinado_por: 'u1', assinado_em: '2026-11-25T17:45',
  },
  {
    id: 'd3', obra_id: 'o1', data: '2026-11-26', clima_manha: 'bom', clima_tarde: 'nublado',
    efetivo: { Encarregado: 1, Pedreiro: 4, Servente: 8, Operador: 1, Encanador: 4, Carpinteiro: 2 },
    equipamentos: 'Retroescavadeira, betoneira',
    ocorrencias: 'Concretagem da laje da EE-07 começou às 7h30.', visitas: '', autor_id: 'u3', assinado_por: null, assinado_em: null,
  },
  {
    id: 'd4', obra_id: 'o2', data: '2026-11-25', clima_manha: 'chuva', clima_tarde: 'impraticavel',
    efetivo: { Encarregado: 1, Servente: 6, Operador: 3 },
    equipamentos: 'Escavadeira hidráulica, rolo compactador',
    ocorrencias: 'Casa de química alagada. Escavação da L-2 só até as 10h.', visitas: '', autor_id: 'u4', assinado_por: 'u1', assinado_em: '2026-11-25T18:30',
  },
  {
    id: 'd5', obra_id: 'o2', data: '2026-11-23', clima_manha: 'nublado', clima_tarde: 'bom',
    efetivo: { Encarregado: 1, Pedreiro: 2, Servente: 8, Operador: 3, Armador: 2 },
    equipamentos: 'Escavadeira hidráulica, rolo compactador, caminhão pipa',
    ocorrencias: '', visitas: 'Engenheiro da CAERN, 9h.', autor_id: 'u4', assinado_por: 'u1', assinado_em: '2026-11-23T17:00',
  },
]
