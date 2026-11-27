// Acompanhamento da direção: avanço, prazo, alertas e dinheiro de cada obra. Só leitura.
import { Cabeca, Estado, Vazio, BarraPct, Etiqueta, Icon, useCarregar, useEmBreve } from '../components/index.jsx'
import { comparativoDeObras } from '../lib/dados.js'
import { ROTULOS_BOLETIM } from '../lib/situacoes.js'
import { brl, dataISO, dataPorExtenso, dataCompleta } from '../lib/formato.js'
import { COR_BOLETIM, nomeBM } from './medicao.jsx'

export default function Direcao() {
  const emBreve = useEmBreve()
  const r = useCarregar(comparativoDeObras)
  return (
    <section>
      <Cabeca sobre={`Direção · ${dataPorExtenso(dataISO())}`} titulo="Comparativo entre obras" data="A única tela que mostra as obras lado a lado. O seletor do topo não filtra aqui." />
      <div className="conteudo">
        <Estado r={r}>
          {(obras) => {
            if (obras.length === 0) return <Vazio titulo="Nenhuma obra cadastrada ainda" />
            const total = obras.reduce((s, o) => ({ medido: s.medido + o.medido, pago: s.pago + o.pago, aReceber: s.aReceber + o.aReceber }), { medido: 0, pago: 0, aReceber: 0 })
            return (
              <>
                <div className="grade-3" style={{ marginBottom: 24 }}>
                  <div className="kpi azul"><div className="caps">Medido nas obras</div><span className="num">{brl(total.medido)}</span></div>
                  <div className="kpi verde"><div className="caps">Já pago</div><span className="num">{brl(total.pago)}</span></div>
                  <div className="kpi ambar"><div className="caps">Aprovado, a receber</div><span className="num">{brl(total.aReceber)}</span></div>
                </div>

                {obras.map((o) => (
                  <article className="obra" key={o.obra.id}>
                    <div className="obra-cabeca">
                      <div>
                        <h2>{o.obra.nome}</h2>
                        <div className="meta">{o.obra.codigo} · {o.obra.cliente} · contrato {o.obra.contrato} · entrega prevista {dataCompleta(o.obra.data_entrega_meta)}</div>
                      </div>
                      <div className="obra-medir">
                        <div className="caps">Prazo</div>
                        <div className="num" style={{ color: o.dias_para_prazo < 0 ? 'var(--vermelho)' : 'var(--azul)' }}>
                          {o.dias_para_prazo < 0 ? `${-o.dias_para_prazo} dias de atraso` : `${o.dias_para_prazo} dias restantes`}
                        </div>
                      </div>
                    </div>
                    <div className="grade-2">
                      <div className="bloco">
                        <div className="campo-rotulo">Avanço físico</div>
                        <BarraPct valor={o.pct_fisico} />
                        <div className="campo-rotulo" style={{ marginTop: 16 }}>Avanço financeiro (medido ÷ contrato)</div>
                        <BarraPct valor={o.pct_financeiro} />
                        <div style={{ marginTop: 16, display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                          {o.paradas > 0 && <Etiqueta cor="vermelha">{o.paradas} {o.paradas === 1 ? 'frente parada' : 'frentes paradas'}</Etiqueta>}
                          {o.atrasadas > 0 && <Etiqueta cor="ambar">{o.atrasadas} {o.atrasadas === 1 ? 'frente atrasada' : 'frentes atrasadas'}</Etiqueta>}
                          {o.paradas === 0 && o.atrasadas === 0 && <Etiqueta cor="verde">Tudo em dia</Etiqueta>}
                        </div>
                      </div>
                      <div className="bloco">
                        <dl className="dados-lista">
                          <dt>Medido</dt><dd>{brl(o.medido)}</dd>
                          <dt>Aprovado</dt><dd>{brl(o.aprovado)}</dd>
                          <dt>Pago</dt><dd>{brl(o.pago)}</dd>
                          <dt>A receber</dt><dd>{brl(o.aReceber)}</dd>
                        </dl>
                        <div className="campo-rotulo" style={{ marginTop: 16 }}>Últimos boletins</div>
                        {o.boletins.length === 0 ? <p className="suave" style={{ margin: 0 }}>Ainda sem boletim.</p> : o.boletins.map((b) => (
                          <div key={b.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, padding: '6px 0', borderBottom: '1px solid var(--linha)' }}>
                            <span className="cond" style={{ fontWeight: 700, fontSize: 19 }}>{nomeBM(b)}</span>
                            <span>{brl(b.valor)}</span>
                            <Etiqueta cor={COR_BOLETIM[b.situacao]}>{ROTULOS_BOLETIM[b.situacao]}</Etiqueta>
                          </div>
                        ))}
                      </div>
                    </div>
                  </article>
                ))}
                <button type="button" className="botao contorno" onClick={() => emBreve('Exportar o resumo')}><Icon nome="baixar" />Exportar resumo</button>
              </>
            )
          }}
        </Estado>
      </div>
    </section>
  )
}
