// Quem vê e faz o quê. É a matriz de permissões do PLANO-DO-PROJETO.md.
// O banco vai repetir isto nas políticas de RLS; aqui é o que a tela mostra.

export const PAPEIS = {
  engenheiro: 'Engenheiro',
  mestre: 'Mestre',
  direcao: 'Direção e gerência',
}

// Telas do menu. A primeira de cada papel é a tela inicial dele.
export const TELAS = {
  painel: { nome: 'Painel', icone: 'painel' },
  lancar: { nome: 'Lançar', icone: 'lancar' },
  diario: { nome: 'Diário', icone: 'diario' },
  medicao: { nome: 'Medição', icone: 'medicao' },
  obras: { nome: 'Obras', icone: 'obras' },
  fotos: { nome: 'Fotos', icone: 'fotos' },
  direcao: { nome: 'Direção', icone: 'direcao' },
  usuarios: { nome: 'Usuários', icone: 'usuarios' },
}

const MENU = {
  engenheiro: ['painel', 'lancar', 'medicao', 'diario', 'obras', 'fotos', 'direcao', 'usuarios'],
  mestre: ['diario', 'lancar', 'painel', 'fotos'],
  direcao: ['direcao', 'painel', 'medicao', 'fotos'],
}

// Telas de detalhe herdam a permissão da tela de onde se chega nelas.
const DETALHE = { frente: 'painel', obra: 'obras', boletim: 'medicao', mais: null }

export const menuDoPapel = (papel) => MENU[papel] ?? []
export const telaInicial = (papel) => menuDoPapel(papel)[0] ?? 'painel'

export function podeAcessar(papel, tela) {
  if (tela === 'mais') return true
  const base = tela in DETALHE ? DETALHE[tela] : tela
  return menuDoPapel(papel).includes(base)
}

// Barra de baixo do celular: no máximo 5 botões. Passou disso, 4 + "Mais".
export function dividirMenu(papel) {
  const todas = menuDoPapel(papel)
  if (todas.length <= 5) return { barra: todas, mais: [] }
  return { barra: todas.slice(0, 4), mais: todas.slice(4) }
}

export const podeVerValores = (papel) => papel === 'engenheiro' || papel === 'direcao'
export const podeLancar = (papel) => papel === 'engenheiro' || papel === 'mestre'
export const podeGerirObras = (papel) => papel === 'engenheiro'
export const podeGerirBoletim = (papel) => papel === 'engenheiro'
export const podeAssinarDiario = (papel) => papel === 'engenheiro'

// Diário novo só se abre no próprio dia. O que já existe se edita, de qualquer dia
// que passou, até o engenheiro assinar; dia que ainda não chegou, nunca.
// Devolve null quando pode, ou o motivo em português quando não pode.
export function motivoParaNaoEditarDiario(papel, diario, data, hoje) {
  if (!podeLancar(papel)) return 'Seu perfil não pode preencher o diário.'
  if (data > hoje) return 'Esse dia ainda não chegou.'
  if (diario?.assinado_por) return 'Este diário já foi assinado e não muda mais.'
  if (!diario && data !== hoje) return 'Diário novo só pode ser aberto no próprio dia.'
  return null
}

// Engenheiro e direção veem todas; o mestre só as obras em que trabalha.
export function obrasVisiveis(usuario, obras, membros) {
  if (!usuario) return []
  if (usuario.papel === 'engenheiro' || usuario.papel === 'direcao') return obras
  const minhas = new Set(membros.filter((m) => m.user_id === usuario.id).map((m) => m.obra_id))
  return obras.filter((o) => minhas.has(o.id))
}

// Engenheiro mexe em qualquer lançamento aberto; o mestre só no próprio.
// Lançamento que entrou em boletim fechado não muda mais, para ninguém.
export function podeMexerNoLancamento(usuario, lancamento, boletimDoLancamento) {
  if (!usuario || !podeLancar(usuario.papel)) return false
  if (boletimDoLancamento && boletimDoLancamento.situacao !== 'rascunho') return false
  return usuario.papel === 'engenheiro' || lancamento.autor_id === usuario.id
}
