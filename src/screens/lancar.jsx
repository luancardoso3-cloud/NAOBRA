// Lançamento de produção: o que o mestre executou hoje, preso à obra, à frente
// e ao item da planilha. Ao lado (ou abaixo, no celular), a lista de lançamentos.
import { useState } from 'react'
import { Cabeca, Estado, Vazio, Chips, Icon, Confirmar, Etiqueta, useCarregar, useAviso, useEmBreve } from '../components/index.jsx'
import { listarFrentes, listarItens, listarLancamentos, salvarLancamento, excluirLancamento } from '../lib/dados.js'
import { useSessao } from '../lib/SessaoContext.jsx'
import { podeLancar } from '../lib/permissoes.js'
import { qtd, lerNumero, dataCurta, hora, dataISO } from '../lib/formato.js'

export default function Lancar() {
  const { usuario, obra } = useSessao()
  const frentes = useCarregar(listarFrentes)
  const itens = useCarregar(listarItens)
  const [soNaoMedidos, setSoNaoMedidos] = useState(false)
  const [filtroFrente, setFiltroFrente] = useState(null)
  const lista = useCarregar(() => listarLancamentos({ frenteId: filtroFrente, soNaoMedidos }), [filtroFrente, soNaoMedidos])
  const pode = podeLancar(usuario.papel)

  return (
    <section>
      <Cabeca sobre={`Obra · ${obra.nome}`} titulo="Lançar produção" data="O que foi executado hoje, com foto" />
      <div className="conteudo">
        <div className="duas-colunas">
          {pode && (
            <Estado r={frentes}>
              {(fs) => (
                <Estado r={itens}>
                  {(its) => <Formulario frentes={fs} itens={its} aoSalvar={() => { lista.recarregar(); itens.recarregar() }} />}
                </Estado>
              )}
            </Estado>
          )}

          <div style={{ minWidth: 0 }}>
            <div className="secao-titulo">Lançamentos desta obra</div>
            <div className="filtros" style={{ marginTop: 10, marginBottom: 6 }}>
              <Chips rotulo="Mostrar" valor={soNaoMedidos} aoMudar={setSoNaoMedidos} opcoes={[{ valor: false, rotulo: 'Todos' }, { valor: true, rotulo: 'Ainda não medidos' }]} />
              {frentes.data && frentes.data.length > 1 && (
                <Chips rotulo="Frente" valor={filtroFrente} aoMudar={setFiltroFrente} opcoes={[{ valor: null, rotulo: 'Todas as frentes' }, ...frentes.data.map((f) => ({ valor: f.id, rotulo: f.nome.split(' — ')[0] }))]} />
              )}
            </div>
            <Estado r={lista}>
              {(ls) => ls.length === 0
                ? <Vazio compacto texto="Nenhum lançamento aqui. Use o formulário para lançar o que foi executado hoje." />
                : <ListaLancamentos lancamentos={ls} aoMudar={() => { lista.recarregar(); itens.recarregar() }} />}
            </Estado>
          </div>
        </div>
      </div>
    </section>
  )
}

function Formulario({ frentes, itens, aoSalvar }) {
  const avisar = useAviso()
  const emBreve = useEmBreve()
  const abertas = frentes.filter((f) => f.situacao !== 'concluida')
  const [frenteId, setFrenteId] = useState(abertas.length === 1 ? abertas[0].id : null)
  const [busca, setBusca] = useState('')
  const [itemId, setItemId] = useState(null)
  const [quantidade, setQuantidade] = useState('')
  const [local, setLocal] = useState('')
  const [observacao, setObservacao] = useState('')
  const [erros, setErros] = useState({})
  const [salvando, setSalvando] = useState(false)

  const item = itens.find((i) => i.id === itemId)
  const termo = busca.trim().toLowerCase()
  const achados = termo ? itens.filter((i) => i.codigo.includes(termo) || i.descricao.toLowerCase().includes(termo)).slice(0, 8) : []

  async function salvar(e) {
    e.preventDefault()
    const q = lerNumero(quantidade)
    const novos = {}
    if (!frenteId) novos.frente = 'Escolha a frente de serviço.'
    if (!item) novos.item = 'Escolha o serviço da planilha.'
    if (!(q > 0)) novos.quantidade = 'Digite uma quantidade maior que zero.'
    setErros(novos)
    if (Object.keys(novos).length) return
    setSalvando(true)
    const { erro } = await salvarLancamento({ frente_id: frenteId, item_id: item.id, quantidade: q, local, observacao })
    setSalvando(false)
    if (erro) return setErros({ geral: erro })
    avisar(`Salvo: ${qtd(q, item.unidade)} · ${item.codigo}`)
    setItemId(null); setBusca(''); setQuantidade(''); setLocal(''); setObservacao('')
    aoSalvar()
  }

  if (frentes.length === 0) {
    return <Vazio titulo="Esta obra ainda não tem frentes" texto="O engenheiro cria as frentes de serviço em Obras. Depois disso dá para lançar." />
  }

  return (
    <form className="form" onSubmit={salvar} noValidate>
      <div className="campo">
        <div className="campo-rotulo" id="r-frente">Frente de serviço</div>
        <Chips rotulo="Frente de serviço" valor={frenteId} aoMudar={setFrenteId} opcoes={abertas.map((f) => ({ valor: f.id, rotulo: f.nome }))} />
        {erros.frente && <div className="erro-campo">{erros.frente}</div>}
      </div>

      <div className="campo">
        <label htmlFor="busca-item">Serviço da planilha</label>
        {item ? (
          <div className="item-escolhido">
            <div><span className="cod">{item.codigo}</span> <span className="desc">{item.descricao}</span></div>
            <div className="saldo">Saldo do contrato: <strong className="cond" style={{ fontSize: 19 }}>{qtd(item.saldo, item.unidade)}</strong> de {qtd(item.qtd_contratada, item.unidade)}</div>
            <button type="button" className="botao contorno pequeno" style={{ marginTop: 10 }} onClick={() => { setItemId(null); setBusca('') }}>Trocar serviço</button>
          </div>
        ) : (
          <>
            <input className="entrada" id="busca-item" type="search" autoComplete="off" placeholder="Busque por código ou nome" value={busca} onChange={(e) => setBusca(e.target.value)} />
            {termo && (
              <div className="lista-busca">
                {achados.length === 0
                  ? <div style={{ padding: 14 }} className="suave">Nenhum serviço com “{busca}”.</div>
                  : achados.map((i) => (
                    <button key={i.id} type="button" onClick={() => setItemId(i.id)}>
                      <span className="cod">{i.codigo}</span> {i.descricao} <span className="suave">({i.unidade})</span>
                    </button>
                  ))}
              </div>
            )}
            {!termo && <div className="dica">Ex.: “3.2.1” ou “tubo”.</div>}
          </>
        )}
        {erros.item && <div className="erro-campo">{erros.item}</div>}
      </div>

      <div className="campo">
        <label htmlFor="qtd">Quantidade de hoje</label>
        <div className="quantidade">
          <input id="qtd" inputMode="decimal" autoComplete="off" value={quantidade} onChange={(e) => setQuantidade(e.target.value)} aria-describedby="qtd-dica" placeholder="0" />
          <div className="unidade">{item?.unidade ?? '—'}</div>
        </div>
        <div className="dica" id="qtd-dica">Use vírgula para os decimais.</div>
        {erros.quantidade && <div className="erro-campo">{erros.quantidade}</div>}
      </div>

      <div className="campo">
        <label htmlFor="local">Onde (estaca, trecho, PV a PV, rua)</label>
        <input className="entrada" id="local" value={local} onChange={(e) => setLocal(e.target.value)} placeholder="Ex.: PV-128 a PV-131" />
      </div>

      <div className="campo">
        <label htmlFor="obs">Observação</label>
        <textarea className="entrada" id="obs" value={observacao} onChange={(e) => setObservacao(e.target.value)} />
      </div>

      <div className="campo">
        <div className="campo-rotulo">Fotos do serviço</div>
        <div className="fotos tres">
          <button type="button" className="foto-nova" onClick={() => emBreve('Tirar foto')}><Icon nome="fotos" />Tirar foto</button>
        </div>
      </div>

      {erros.geral && <div className="erro-campo" role="alert" style={{ marginBottom: 12 }}>{erros.geral}</div>}
      <button className="botao ambar largo" type="submit" disabled={salvando}>
        <Icon nome="check" />{salvando ? 'Salvando…' : 'Salvar lançamento'}
      </button>
    </form>
  )
}

function ListaLancamentos({ lancamentos, aoMudar }) {
  const avisar = useAviso()
  const [apagando, setApagando] = useState(null)
  const hoje = dataISO()
  return (
    <>
      {lancamentos.map((l) => (
        <div className="cartao" key={l.id}>
          <div className="cartao-linha">
            <div style={{ minWidth: 0 }}>
              <div className="titulo"><span className="cod">{l.item.codigo}</span> {l.item.descricao}</div>
              <div className="meta">{l.frente.nome.split(' — ')[0]} · {l.local || 'sem local'}</div>
              <div style={{ marginTop: 6, display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                {l.boletim
                  ? <Etiqueta cor={l.boletim.situacao === 'rascunho' ? 'ambar' : 'azul'}>BM {String(l.boletim.numero).padStart(2, '0')}{l.boletim.situacao === 'rascunho' ? ' · rascunho' : ''}</Etiqueta>
                  : <Etiqueta cor="contorno">A medir</Etiqueta>}
                {l.n_fotos > 0 && <Etiqueta cor="contorno">{l.n_fotos} {l.n_fotos === 1 ? 'foto' : 'fotos'}</Etiqueta>}
              </div>
            </div>
            <div>
              <div className="valor">{qtd(l.quantidade, l.item.unidade)}</div>
              <div className="quem">{l.autor.split(' ')[0]} · {l.data === hoje ? 'hoje' : dataCurta(l.data)} {hora(l.criado_em)}</div>
              {l.pode_mexer && (
                <button type="button" className="botao contorno pequeno" style={{ marginTop: 8, float: 'right' }} onClick={() => setApagando(l)} aria-label={`Apagar lançamento ${l.item.codigo}`}>
                  <Icon nome="lixo" />Apagar
                </button>
              )}
            </div>
          </div>
        </div>
      ))}
      {apagando && (
        <Confirmar
          titulo="Apagar lançamento?"
          texto={`${qtd(apagando.quantidade, apagando.item.unidade)} de ${apagando.item.descricao}. Isso não tem volta.`}
          rotulo="Apagar"
          perigo
          aoFechar={() => setApagando(null)}
          aoConfirmar={async () => {
            const { erro } = await excluirLancamento(apagando.id)
            setApagando(null)
            if (erro) return avisar(erro, 'info')
            avisar('Lançamento apagado')
            aoMudar()
          }}
        />
      )}
    </>
  )
}
