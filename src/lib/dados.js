// CAMADA DE DADOS — a única porta de entrada dos dados. Nenhuma tela lê o mock
// nem chama o Supabase direto: tudo passa por estas funções.
//
// Hoje (USAR_MOCK = true) elas leem e gravam numa cópia em memória dos dados de
// exemplo; recarregar a página volta tudo ao início. Na etapa do banco, o miolo
// de cada função vira uma consulta ao Supabase e nenhuma tela precisa mudar.
//
// Toda função devolve { data, erro }. A obra atual e o usuário vêm da sessão
// (definirSessao), então nenhuma tela consegue esquecer o filtro da obra.
import * as mock from './mockData.js'
import { obrasVisiveis, podeVerValores, podeLancar, podeMexerNoLancamento, podeAssinarDiario, podeGerirBoletim, motivoParaNaoEditarDiario } from './permissoes.js'
import { aindaNaoMedido, quantidadesAMedir, valorAMedir, linhasDoBoletim, totalDasLinhas, valorDoBoletim, financeiroDaObra } from './medicao.js'
import { ordenarFrentes, boletimFechado } from './situacoes.js'
import { dataISO, diasEntre, somarDias } from './formato.js'
import { horaValida, foraDoDia } from './fotos.js'

export const USAR_MOCK = true

const db = structuredClone({
  usuarios: mock.usuarios, obras: mock.obras, membros: mock.membros, frentes: mock.frentes,
  paradas: mock.paradas, itensContrato: mock.itensContrato, lancamentos: mock.lancamentos,
  boletins: mock.boletins, boletimItens: mock.boletimItens, fotos: mock.fotos, diarios: mock.diarios,
})

let sessao = { usuario: null, obraId: null }
export function definirSessao(nova) { sessao = { ...sessao, ...nova } }

// Imita o tempo de resposta do banco, para os estados "carregando" aparecerem.
const ok = (data) => new Promise((r) => setTimeout(() => r({ data, erro: null }), 120))
const falha = (erro) => Promise.resolve({ data: null, erro })
const porId = (lista) => Object.fromEntries(lista.map((x) => [x.id, x]))
const hoje = () => dataISO()
const verValores = () => podeVerValores(sessao.usuario?.papel)
const nomeDe = (id) => db.usuarios.find((u) => u.id === id)?.nome ?? '—'

function minhasObras() {
  return obrasVisiveis(sessao.usuario, db.obras, db.membros)
}
function obraAtualPermitida() {
  return minhasObras().some((o) => o.id === sessao.obraId)
}
// O mestre não recebe preço: a camada tira antes de entregar para a tela.
function itensDaObra(obraId) {
  const itens = db.itensContrato.filter((i) => i.obra_id === obraId)
  return verValores() ? itens : itens.map((i) => ({ ...i, preco_unitario: null }))
}
// Marca a foto tirada em outro dia que não o do diário ou lançamento a que pertence.
function comForaDoDia(f) {
  const dia = f.diario_id
    ? db.diarios.find((d) => d.id === f.diario_id)?.data
    : db.lancamentos.find((l) => l.id === f.lancamento_id)?.data
  return { ...f, fora_do_dia: foraDoDia(f.tirada_em, dia) }
}
function paradaAtual(frenteId) {
  return db.paradas.find((p) => p.frente_id === frenteId && !p.fim) ?? null
}

// ---------------------------------------------------------------- sessão / login

export const listarUsuariosParaEntrar = () => ok(db.usuarios)

// O navegador guarda só o id de quem entrou; nome e papel vêm sempre daqui,
// para uma mudança no cadastro aparecer sem precisar sair e entrar de novo.
export const usuarioDoLogin = (id) => db.usuarios.find((u) => u.id === id) ?? null

export const listarMinhasObras = () => ok(minhasObras())

// ---------------------------------------------------------------- painel

// Painel da obra atual: frentes já ordenadas e o que há para medir.
export function resumoPainel() {
  if (!obraAtualPermitida()) return falha('Obra não permitida.')
  const obra = db.obras.find((o) => o.id === sessao.obraId)
  const valores = verValores()
  const boletinsPorId = porId(db.boletins)
  const itensPorId = porId(db.itensContrato.filter((i) => i.obra_id === obra.id))
  const lancs = db.lancamentos.filter((l) => l.obra_id === obra.id)
  const fechados = db.boletins.filter((b) => b.obra_id === obra.id && boletimFechado(b))
  const ultimoBoletim = fechados.sort((a, b) => b.numero - a.numero)[0] ?? null
  const frentes = ordenarFrentes(db.frentes.filter((f) => f.obra_id === obra.id)).map((f) => {
    const dela = lancs.filter((l) => l.frente_id === f.id)
    return {
      ...f,
      parada: paradaAtual(f.id),
      a_medir_valor: valores ? valorAMedir(dela, itensPorId, boletinsPorId) : null,
      a_medir_qtd: quantidadesAMedir(dela, itensPorId, boletinsPorId),
    }
  })
  const semana = somarDias(hoje(), -6)
  const meusNaSemana = lancs.filter((l) => l.autor_id === sessao.usuario?.id && l.data >= semana)
  return ok({
    obra,
    frentes,
    ultimo_boletim: ultimoBoletim,
    a_medir_valor: valores ? frentes.reduce((s, f) => s + f.a_medir_valor, 0) : null,
    meus_lancamentos_semana: meusNaSemana.length,
  })
}

// Frente só abre se for da obra atual (nunca de outra obra, nem pela porta dos fundos).
function frenteDaObraAtual(frenteId) {
  if (!obraAtualPermitida()) return null
  return db.frentes.find((f) => f.id === frenteId && f.obra_id === sessao.obraId) ?? null
}

export function buscarFrente(frenteId) {
  const frente = frenteDaObraAtual(frenteId)
  if (!frente) return falha('Frente não encontrada nesta obra.')
  const itensPorId = porId(itensDaObra(frente.obra_id))
  const boletinsPorId = porId(db.boletins)
  const lancs = db.lancamentos
    .filter((l) => l.frente_id === frenteId)
    .sort((a, b) => b.criado_em.localeCompare(a.criado_em))
  return ok({
    frente: { ...frente, parada: paradaAtual(frenteId), responsavel: nomeDe(frente.responsavel_id) },
    obra: db.obras.find((o) => o.id === frente.obra_id),
    a_medir_valor: verValores() ? valorAMedir(lancs, itensPorId, boletinsPorId) : null,
    a_medir_qtd: quantidadesAMedir(lancs, itensPorId, boletinsPorId),
    lancamentos: lancs.slice(0, 8).map((l) => ({ ...l, item: itensPorId[l.item_id], autor: nomeDe(l.autor_id) })),
    fotos: db.fotos.filter((f) => f.frente_id === frenteId).sort((a, b) => b.tirada_em.localeCompare(a.tirada_em)).map(comForaDoDia),
    paradas: db.paradas.filter((p) => p.frente_id === frenteId).sort((a, b) => b.inicio.localeCompare(a.inicio)),
  })
}

export function marcarParada(frenteId, { motivo, observacao }) {
  if (!podeLancar(sessao.usuario?.papel)) return falha('Seu perfil não pode marcar parada.')
  const frente = frenteDaObraAtual(frenteId)
  if (!frente) return falha('Frente não encontrada nesta obra.')
  if (!motivo) return falha('Escolha o motivo da parada.')
  if (paradaAtual(frenteId)) return falha('Esta frente já está parada.')
  db.paradas.push({ id: `p${Date.now()}`, obra_id: frente.obra_id, frente_id: frenteId, inicio: hoje(), fim: null, motivo, observacao: observacao ?? '' })
  frente.situacao = 'parada'
  frente.situacao_desde = hoje()
  return ok(frente)
}

export function retomarFrente(frenteId) {
  if (!podeLancar(sessao.usuario?.papel)) return falha('Seu perfil não pode retomar a frente.')
  const frente = frenteDaObraAtual(frenteId)
  const parada = paradaAtual(frenteId)
  if (!frente || !parada) return falha('Esta frente não está parada.')
  parada.fim = hoje()
  frente.situacao = frente.fim_previsto < hoje() ? 'atrasada' : 'em_dia'
  frente.situacao_desde = hoje()
  return ok(frente)
}

// ---------------------------------------------------------------- obras

export function listarObrasComNumeros() {
  return ok(minhasObras().map((o) => ({
    ...o,
    n_frentes: db.frentes.filter((f) => f.obra_id === o.id).length,
    n_itens: db.itensContrato.filter((i) => i.obra_id === o.id).length,
    valor_contrato: verValores() ? o.valor_contrato : null,
  })))
}

export function buscarObra(obraId) {
  const obra = minhasObras().find((o) => o.id === obraId)
  if (!obra) return falha('Obra não encontrada.')
  return ok({
    obra: { ...obra, valor_contrato: verValores() ? obra.valor_contrato : null },
    frentes: db.frentes.filter((f) => f.obra_id === obraId).map((f) => ({ ...f, responsavel: nomeDe(f.responsavel_id) })),
    itens: itensDaObra(obraId),
  })
}

// ---------------------------------------------------------------- lançamentos (obra atual)

export function listarFrentes() {
  if (!obraAtualPermitida()) return falha('Obra não permitida.')
  return ok(db.frentes.filter((f) => f.obra_id === sessao.obraId))
}

export function listarItens() {
  if (!obraAtualPermitida()) return falha('Obra não permitida.')
  const itens = itensDaObra(sessao.obraId)
  const boletinsPorId = porId(db.boletins)
  // Saldo do contrato: contratado menos tudo o que já foi lançado (medido ou não).
  return ok(itens.map((i) => {
    const medidoAntes = db.boletimItens
      .filter((bi) => bi.item_id === i.id && boletimFechado(boletinsPorId[bi.boletim_id]))
      .reduce((s, bi) => s + bi.quantidade, 0)
    const lancadoForaDeBoletimFechado = db.lancamentos
      .filter((l) => l.item_id === i.id && aindaNaoMedido(l, boletinsPorId))
      .reduce((s, l) => s + l.quantidade, 0)
    return { ...i, saldo: i.qtd_contratada - medidoAntes - lancadoForaDeBoletimFechado }
  }))
}

export function listarLancamentos({ frenteId = null, soNaoMedidos = false } = {}) {
  if (!obraAtualPermitida()) return falha('Obra não permitida.')
  const boletinsPorId = porId(db.boletins)
  const itensPorId = porId(itensDaObra(sessao.obraId))
  const frentesPorId = porId(db.frentes)
  const lista = db.lancamentos
    .filter((l) => l.obra_id === sessao.obraId)
    .filter((l) => !frenteId || l.frente_id === frenteId)
    .filter((l) => !soNaoMedidos || aindaNaoMedido(l, boletinsPorId))
    .sort((a, b) => b.criado_em.localeCompare(a.criado_em))
    .map((l) => {
      const boletim = boletinsPorId[l.boletim_id] ?? null
      return {
        ...l,
        item: itensPorId[l.item_id],
        frente: frentesPorId[l.frente_id],
        autor: nomeDe(l.autor_id),
        boletim,
        n_fotos: db.fotos.filter((f) => f.lancamento_id === l.id).length,
        pode_mexer: podeMexerNoLancamento(sessao.usuario, l, boletim),
      }
    })
  return ok(lista)
}

export function salvarLancamento({ frente_id, item_id, quantidade, local, observacao }) {
  if (!podeLancar(sessao.usuario?.papel)) return falha('Seu perfil não pode lançar produção.')
  if (!obraAtualPermitida()) return falha('Obra não permitida.')
  if (!db.frentes.some((f) => f.id === frente_id && f.obra_id === sessao.obraId)) return falha('Escolha a frente de serviço.')
  if (!db.itensContrato.some((i) => i.id === item_id && i.obra_id === sessao.obraId)) return falha('Escolha o serviço da planilha.')
  if (!(quantidade > 0)) return falha('A quantidade precisa ser maior que zero.')
  const agora = new Date()
  const novo = {
    id: `l${Date.now()}`, obra_id: sessao.obraId, frente_id, item_id, data: dataISO(agora), quantidade,
    local: local ?? '', observacao: observacao ?? '', autor_id: sessao.usuario.id, boletim_id: null,
    criado_em: `${dataISO(agora)}T${agora.toTimeString().slice(0, 5)}`,
  }
  db.lancamentos.push(novo)
  return ok(novo)
}

export function excluirLancamento(id) {
  const l = db.lancamentos.find((x) => x.id === id && x.obra_id === sessao.obraId)
  if (!l || !obraAtualPermitida()) return falha('Lançamento não encontrado nesta obra.')
  const boletim = db.boletins.find((b) => b.id === l.boletim_id) ?? null
  if (!podeMexerNoLancamento(sessao.usuario, l, boletim)) return falha('Este lançamento não pode mais ser apagado.')
  db.lancamentos = db.lancamentos.filter((x) => x.id !== id)
  db.boletimItens = db.boletimItens
    // Arredonda para não sobrar resíduo de ponto flutuante (0,0000000001) como linha fantasma no BM.
    .map((bi) => (bi.boletim_id === l.boletim_id && bi.item_id === l.item_id
      ? { ...bi, quantidade: Math.round((bi.quantidade - l.quantidade) * 1000) / 1000 }
      : bi))
    .filter((bi) => bi.quantidade > 0)
  return ok(true)
}

// ---------------------------------------------------------------- diário (obra atual)

// Os últimos dias e, depois deles, os diários mais antigos ainda sem assinatura
// (`antigo`), para ninguém perder o caminho de corrigir e assinar.
export function listarDiasDoDiario(dias = 14) {
  if (!obraAtualPermitida()) return falha('Obra não permitida.')
  const h = hoje()
  const lista = []
  for (let k = 0; k < dias; k++) {
    const data = somarDias(h, -k)
    const d = db.diarios.find((x) => x.obra_id === sessao.obraId && x.data === data)
    lista.push({ data, situacao: !d ? 'sem' : d.assinado_por ? 'assinado' : 'aberto', antigo: false })
  }
  const inicio = somarDias(h, 1 - dias)
  const antigos = db.diarios
    .filter((d) => d.obra_id === sessao.obraId && d.data < inicio && !d.assinado_por)
    .sort((a, b) => b.data.localeCompare(a.data))
    .map((d) => ({ data: d.data, situacao: 'aberto', antigo: true }))
  return ok([...lista, ...antigos])
}

export function buscarDiario(data) {
  if (!obraAtualPermitida()) return falha('Obra não permitida.')
  const diario = db.diarios.find((d) => d.obra_id === sessao.obraId && d.data === data) ?? null
  const itensPorId = porId(itensDaObra(sessao.obraId))
  const frentesPorId = porId(db.frentes)
  const servicos = db.lancamentos
    .filter((l) => l.obra_id === sessao.obraId && l.data === data)
    .sort((a, b) => a.criado_em.localeCompare(b.criado_em))
    .map((l) => ({ ...l, item: itensPorId[l.item_id], frente: frentesPorId[l.frente_id], autor: nomeDe(l.autor_id) }))
  const podeEditar = motivoParaNaoEditarDiario(sessao.usuario?.papel, diario, data, hoje()) === null
  // Foto que entrou pelo diário fica nele, mesmo tirada em outro dia; as dos lançamentos vêm pela data.
  // Enquanto o diário pode ser editado, a foto dele pode sair; a do lançamento, não.
  const fotosDoDia = db.fotos
    .filter((f) => f.obra_id === sessao.obraId && (f.diario_id ? f.diario_id === diario?.id : f.tirada_em.startsWith(data)))
    .map((f) => ({ ...comForaDoDia(f), pode_remover: podeEditar && !!diario && f.diario_id === diario.id }))
  const paradasDoDia = db.paradas
    .filter((p) => p.obra_id === sessao.obraId && p.inicio <= data && (!p.fim || p.fim >= data))
    .map((p) => ({ ...p, frente: frentesPorId[p.frente_id] }))
  return ok({
    diario: diario && { ...diario, autor: nomeDe(diario.autor_id), assinante: diario.assinado_por ? nomeDe(diario.assinado_por) : null },
    servicos, fotos: fotosDoDia, paradas: paradasDoDia,
    pode_editar: podeEditar,
    pode_assinar: podeAssinarDiario(sessao.usuario?.papel) && !!diario && !diario.assinado_por,
  })
}

// `fotos` são as fotos novas desta edição: [{ url, legenda, tirada_em }]. Entram na
// tabela de fotos presas à obra atual e a este diário, sem frente (são do dia todo).
// `tirada_em` é quando a foto foi tirada; sem ela (ou inválida), vale a hora de salvar.
// `remover` são ids de fotos já salvas neste diário que saem junto com este salvamento.
// Foto de outro dia entra assim mesmo e sai marcada (fora_do_dia) para quem assina.
// Só os campos que o formulário preenche entram; obra, autor e assinatura vêm daqui.
const CAMPOS_DO_DIARIO = ['clima_manha', 'clima_tarde', 'efetivo', 'equipamentos', 'ocorrencias', 'visitas']

export function salvarDiario(entrada) {
  const fotos = Array.isArray(entrada?.fotos) ? entrada.fotos : []
  const dados = { data: entrada?.data }
  for (const c of CAMPOS_DO_DIARIO) if (entrada?.[c] !== undefined) dados[c] = entrada[c]
  if (!obraAtualPermitida()) return falha('Obra não permitida.')
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dados.data ?? '')) return falha('Data do diário inválida.')
  if (fotos.some((f) => !f?.url)) return falha('Uma das fotos não carregou. Tire e escolha de novo.')
  const existente = db.diarios.find((d) => d.obra_id === sessao.obraId && d.data === dados.data)
  const motivo = motivoParaNaoEditarDiario(sessao.usuario?.papel, existente, dados.data, hoje())
  if (motivo) return falha(motivo)
  // Só sai foto que entrou por este diário, desta obra; foto de lançamento fica.
  const remover = Array.isArray(entrada?.remover) ? entrada.remover : []
  const daqui = (id) => db.fotos.some((f) => f.id === id && f.obra_id === sessao.obraId && existente && f.diario_id === existente.id)
  if (!remover.every(daqui)) return falha('Uma das fotos a remover não é deste diário. Recarregue a tela e tente de novo.')
  let diario = existente
  if (existente) {
    Object.assign(existente, dados)
  } else {
    diario = {
      clima_manha: 'bom', clima_tarde: 'bom', efetivo: {}, equipamentos: '', ocorrencias: '', visitas: '', ...dados,
      id: `d${Date.now()}`, obra_id: sessao.obraId, autor_id: sessao.usuario.id, assinado_por: null, assinado_em: null,
    }
    db.diarios.push(diario)
  }
  if (remover.length) db.fotos = db.fotos.filter((f) => !remover.includes(f.id))
  const agora = new Date()
  const tiradaEm = `${dataISO(agora)}T${agora.toTimeString().slice(0, 5)}`
  fotos.forEach((f, k) => db.fotos.push({
    id: `ft${Date.now()}-${k}`, obra_id: sessao.obraId, frente_id: null, lancamento_id: null, diario_id: diario.id,
    tirada_em: horaValida(f.tirada_em) ? f.tirada_em : tiradaEm, autor_id: sessao.usuario.id, legenda: (f.legenda ?? '').trim() || 'Foto do diário', url: f.url,
  }))
  return ok(diario)
}

export function assinarDiario(id) {
  if (!podeAssinarDiario(sessao.usuario?.papel)) return falha('Só o engenheiro assina o diário.')
  const d = db.diarios.find((x) => x.id === id && x.obra_id === sessao.obraId)
  if (!d) return falha('Diário não encontrado.')
  if (d.assinado_por) return falha('Este diário já foi assinado.')
  const agora = new Date()
  d.assinado_por = sessao.usuario.id
  d.assinado_em = `${dataISO(agora)}T${agora.toTimeString().slice(0, 5)}`
  return ok(d)
}

// ---------------------------------------------------------------- medição (obra atual)

export function listarBoletins() {
  if (!obraAtualPermitida()) return falha('Obra não permitida.')
  const itensPorId = porId(db.itensContrato.filter((i) => i.obra_id === sessao.obraId))
  const boletinsPorId = porId(db.boletins)
  const lista = db.boletins
    .filter((b) => b.obra_id === sessao.obraId)
    .sort((a, b) => b.numero - a.numero)
    .map((b) => ({ ...b, valor: verValores() ? valorDoBoletim(b.id, db.boletimItens, itensPorId) : null, valor_aprovado: verValores() ? b.valor_aprovado : null }))
  const lancs = db.lancamentos.filter((l) => l.obra_id === sessao.obraId)
  return ok({
    boletins: lista,
    a_medir_valor: verValores() ? valorAMedir(lancs, itensPorId, boletinsPorId) : null,
    pode_gerir: podeGerirBoletim(sessao.usuario?.papel),
  })
}

export function buscarBoletim(id) {
  const boletim = db.boletins.find((b) => b.id === id)
  if (!boletim || boletim.obra_id !== sessao.obraId || !obraAtualPermitida()) return falha('Boletim não encontrado.')
  const itens = itensDaObra(sessao.obraId)
  const doBoletim = db.boletins.filter((b) => b.obra_id === sessao.obraId)
  const linhas = linhasDoBoletim(boletim, itens, doBoletim, db.boletimItens)
  const lancs = db.lancamentos.filter((l) => l.boletim_id === id)
  const frentesPorId = porId(db.frentes)
  const semFoto = lancs.filter((l) => !db.fotos.some((f) => f.lancamento_id === l.id))
  return ok({
    boletim: { ...boletim, valor_aprovado: verValores() ? boletim.valor_aprovado : null },
    obra: db.obras.find((o) => o.id === boletim.obra_id),
    linhas,
    total: verValores() ? totalDasLinhas(linhas) : null,
    n_lancamentos: lancs.length,
    sem_foto: semFoto.map((l) => ({ ...l, frente: frentesPorId[l.frente_id] })),
    pode_gerir: podeGerirBoletim(sessao.usuario?.papel),
  })
}

// ---------------------------------------------------------------- fotos (obra atual)

export function listarFotos({ frenteId = null } = {}) {
  if (!obraAtualPermitida()) return falha('Obra não permitida.')
  const frentesPorId = porId(db.frentes)
  return ok(db.fotos
    .filter((f) => f.obra_id === sessao.obraId && (!frenteId || f.frente_id === frenteId))
    .sort((a, b) => b.tirada_em.localeCompare(a.tirada_em))
    .map((f) => ({ ...comForaDoDia(f), frente: frentesPorId[f.frente_id], autor: nomeDe(f.autor_id) })))
}

// ---------------------------------------------------------------- direção

// COMPARATIVO ENTRE OBRAS (a única tela que junta obras, de propósito):
// uma linha por obra, cada uma calculada só com os dados dela.
export function comparativoDeObras() {
  if (!verValores()) return falha('Seu perfil não vê o acompanhamento financeiro.')
  const h = hoje()
  return ok(minhasObras().map((obra) => {
    const itensPorId = porId(db.itensContrato.filter((i) => i.obra_id === obra.id))
    const boletins = db.boletins.filter((b) => b.obra_id === obra.id)
    const frentes = db.frentes.filter((f) => f.obra_id === obra.id)
    const fin = financeiroDaObra(boletins, db.boletimItens, itensPorId)
    const fisico = frentes.length ? frentes.reduce((s, f) => s + f.pct_executado, 0) / frentes.length : 0
    return {
      obra,
      pct_fisico: fisico,
      pct_financeiro: obra.valor_contrato ? (fin.medido / obra.valor_contrato) * 100 : 0,
      dias_para_prazo: diasEntre(h, obra.data_entrega_meta),
      paradas: frentes.filter((f) => f.situacao === 'parada').length,
      atrasadas: frentes.filter((f) => f.situacao === 'atrasada').length,
      ...fin,
      boletins: boletins.sort((a, b) => b.numero - a.numero).slice(0, 3)
        .map((b) => ({ ...b, valor: valorDoBoletim(b.id, db.boletimItens, itensPorId) })),
    }
  }))
}

// ---------------------------------------------------------------- usuários

export function listarUsuarios() {
  if (sessao.usuario?.papel !== 'engenheiro') return falha('Só o engenheiro gerencia usuários.')
  const obrasPorId = porId(db.obras)
  return ok(db.usuarios.map((u) => ({
    ...u,
    obras: u.papel === 'mestre'
      ? db.membros.filter((m) => m.user_id === u.id).map((m) => obrasPorId[m.obra_id]?.nome)
      : ['Todas as obras'],
  })))
}
