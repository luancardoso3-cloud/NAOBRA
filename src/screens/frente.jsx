// Detalhe de uma frente: situação, o que há para medir, últimos lançamentos,
// fotos e histórico de paradas. Daqui se marca a frente como parada ou se retoma.
import { useState } from 'react'
import { Cabeca, BarraPct, Estado, Vazio, Folha, Etiqueta, Icon, Chips, useCarregar, useAviso } from '../components/index.jsx'
import { buscarFrente, marcarParada, retomarFrente } from '../lib/dados.js'
import { useSessao } from '../lib/SessaoContext.jsx'
import { podeVerValores, podeLancar } from '../lib/permissoes.js'
import { rotuloSituacaoFrente, MOTIVOS_PARADA } from '../lib/situacoes.js'
import { brl, qtd, dataISO, dataCurta, hora } from '../lib/formato.js'
import { GradeDeFotos } from './fotos.jsx'

const COR = { parada: 'vermelha', atrasada: 'ambar', em_dia: 'verde', concluida: 'verde' }

export default function Frente({ goto, params }) {
  const { usuario } = useSessao()
  const avisar = useAviso()
  const r = useCarregar(() => buscarFrente(params.id), [params.id])
  const [parando, setParando] = useState(false)
  const valores = podeVerValores(usuario.papel)
  const hoje = dataISO()

  async function retomar() {
    const { erro } = await retomarFrente(params.id)
    if (erro) return avisar(erro, 'info')
    avisar('Frente retomada')
    r.recarregar()
  }

  return (
    <Estado r={r}>
      {({ frente, obra, a_medir_valor, a_medir_qtd, lancamentos, fotos, paradas }) => (
        <section>
          <Cabeca voltar={() => goto('painel')} sobre={`Frente · ${obra.nome}`} titulo={frente.nome} data={`Responsável: ${frente.responsavel} · previsto de ${dataCurta(frente.inicio_previsto)} a ${dataCurta(frente.fim_previsto)}`} />
          <div className="conteudo">
            <div className="grade-3" style={{ marginBottom: 20 }}>
              <div className={`kpi ${COR[frente.situacao] === 'vermelha' ? 'vermelho' : COR[frente.situacao]}`}>
                <div className="caps">Situação</div>
                <div style={{ marginTop: 8 }}><Etiqueta cor={COR[frente.situacao]}>{rotuloSituacaoFrente(frente, hoje)}</Etiqueta></div>
                {frente.parada && <div className="suave" style={{ marginTop: 8, fontSize: 15 }}>{MOTIVOS_PARADA[frente.parada.motivo]}: {frente.parada.observacao}</div>}
              </div>
              <div className="kpi">
                <div className="caps">Executado</div>
                <BarraPct valor={frente.pct_executado} />
              </div>
              <div className="kpi azul">
                <div className="caps">A medir</div>
                <span className="num">{valores ? brl(a_medir_valor) : a_medir_qtd[0] ? qtd(a_medir_qtd[0].quantidade, a_medir_qtd[0].unidade) : '—'}</span>
              </div>
            </div>

            {podeLancar(usuario.papel) && (
              <div className="acoes" style={{ marginTop: 0, marginBottom: 8 }}>
                {frente.situacao === 'parada'
                  ? <button type="button" className="botao verde" onClick={retomar}><Icon nome="retomar" />Retomar frente</button>
                  : <button type="button" className="botao vermelho" onClick={() => setParando(true)}><Icon nome="parar" />Marcar como parada</button>}
                <button type="button" className="botao contorno" onClick={() => goto('lancar')}><Icon nome="lancar" />Lançar produção</button>
              </div>
            )}

            <div className="secao">
              <div className="secao-titulo">Últimos lançamentos</div>
              {lancamentos.length === 0 ? (
                <Vazio compacto texto="Nenhum lançamento nesta frente. Toque em Lançar para registrar o que foi executado hoje." />
              ) : lancamentos.map((l) => (
                <div className="cartao" key={l.id}>
                  <div className="cartao-linha">
                    <div>
                      <div className="titulo"><span className="cod">{l.item.codigo}</span> {l.item.descricao}</div>
                      <div className="meta">{l.local}</div>
                    </div>
                    <div>
                      <div className="valor">{qtd(l.quantidade, l.item.unidade)}</div>
                      <div className="quem">{l.autor.split(' ')[0]} · {dataCurta(l.data)} {hora(l.criado_em)}</div>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="secao">
              <div className="secao-titulo">Fotos</div>
              {fotos.length === 0 ? <Vazio compacto texto="Nenhuma foto desta frente ainda." /> : <div style={{ marginTop: 8 }}><GradeDeFotos fotos={fotos} /></div>}
            </div>

            <div className="secao">
              <div className="secao-titulo">Histórico de paradas</div>
              {paradas.length === 0 ? <Vazio compacto texto="Esta frente nunca parou." /> : paradas.map((p) => (
                <div className="cartao" key={p.id} style={{ borderLeftColor: p.fim ? 'var(--linha)' : 'var(--vermelho)' }}>
                  <div className="cartao-linha">
                    <div>
                      <div className="titulo">{MOTIVOS_PARADA[p.motivo]}</div>
                      <div className="meta">{p.observacao}</div>
                    </div>
                    <div className="quem">{dataCurta(p.inicio)} {p.fim ? `a ${dataCurta(p.fim)}` : '· em curso'}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {parando && (
            <MarcarParada
              aoFechar={() => setParando(false)}
              aoSalvar={async (d) => {
                const { erro } = await marcarParada(frente.id, d)
                if (erro) return erro
                setParando(false)
                avisar('Frente marcada como parada')
                r.recarregar()
                return null
              }}
            />
          )}
        </section>
      )}
    </Estado>
  )
}

function MarcarParada({ aoFechar, aoSalvar }) {
  const [motivo, setMotivo] = useState(null)
  const [observacao, setObservacao] = useState('')
  const [erro, setErro] = useState(null)
  const [salvando, setSalvando] = useState(false)
  return (
    <Folha titulo="Marcar como parada" aoFechar={aoFechar}>
      <div className="campo">
        <div className="campo-rotulo">Motivo</div>
        <Chips rotulo="Motivo da parada" valor={motivo} aoMudar={setMotivo} opcoes={Object.entries(MOTIVOS_PARADA).map(([valor, rotulo]) => ({ valor, rotulo }))} />
      </div>
      <div className="campo">
        <label htmlFor="obs-parada">O que aconteceu</label>
        <textarea id="obs-parada" className="entrada" value={observacao} onChange={(e) => setObservacao(e.target.value)} placeholder="Ex.: falta tubo, fornecedor promete para sexta" />
      </div>
      {erro && <div className="erro-campo" role="alert">{erro}</div>}
      <button
        type="button" className="botao vermelho largo" disabled={salvando}
        onClick={async () => { setSalvando(true); setErro(await aoSalvar({ motivo, observacao })); setSalvando(false) }}
      >
        {salvando ? 'Salvando…' : 'Confirmar parada'}
      </button>
    </Folha>
  )
}
