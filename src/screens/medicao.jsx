// Lista de boletins de medição da obra (BM 01, BM 02…), do mais novo para o mais velho.
import { Cabeca, Estado, Vazio, Etiqueta, Icon, Faixa, useCarregar, useEmBreve } from '../components/index.jsx'
import { listarBoletins } from '../lib/dados.js'
import { useSessao } from '../lib/SessaoContext.jsx'
import { ROTULOS_BOLETIM } from '../lib/situacoes.js'
import { brl, dataCurta } from '../lib/formato.js'

export const COR_BOLETIM = { rascunho: 'ambar', enviado: 'azul', aprovado: '', pago: 'verde' }
export const nomeBM = (b) => `BM ${String(b.numero).padStart(2, '0')}`

export default function Medicao({ goto }) {
  const { obra } = useSessao()
  const emBreve = useEmBreve()
  const r = useCarregar(listarBoletins)

  return (
    <section>
      <Cabeca sobre={`Medição · contrato ${obra.contrato}`} titulo={obra.nome} />
      <Estado r={r}>
        {({ boletins, a_medir_valor, pode_gerir }) => (
          <>
            {a_medir_valor != null && (
              <div className="faixas uma">
                <Faixa cor="azul" rotulo="Lançado e ainda não medido" sub="Entra no próximo boletim gerado" valor={brl(a_medir_valor)} dinheiro />
              </div>
            )}
            <div className="conteudo">
              {pode_gerir && (
                <div className="acoes" style={{ marginTop: 0, marginBottom: 18 }}>
                  <button type="button" className="botao ambar" onClick={() => emBreve('Gerar boletim')}><Icon nome="medicao" />Gerar boletim</button>
                </div>
              )}
              {boletins.length === 0 ? (
                <Vazio icone="medicao" titulo="Nenhum boletim nesta obra" texto={a_medir_valor != null ? `Há ${brl(a_medir_valor)} lançados para medir.` : 'Quando o engenheiro gerar o primeiro boletim, ele aparece aqui.'} />
              ) : boletins.map((b) => (
                <button key={b.id} type="button" className="cartao" onClick={() => goto('boletim', { id: b.id })}>
                  <div className="cartao-linha">
                    <div>
                      <div className="titulo cond" style={{ fontSize: 28, fontWeight: 700 }}>{nomeBM(b)}</div>
                      <div className="meta">Período de {dataCurta(b.periodo_de)} a {dataCurta(b.periodo_ate)}/{b.periodo_ate.slice(0, 4)}</div>
                      <div style={{ marginTop: 8 }}><Etiqueta cor={COR_BOLETIM[b.situacao]}>{ROTULOS_BOLETIM[b.situacao]}</Etiqueta></div>
                    </div>
                    {b.valor != null && (
                      <div>
                        <div className="valor">{brl(b.valor)}</div>
                        {b.valor_aprovado != null && b.valor_aprovado !== b.valor && <div className="quem">aprovado {brl(b.valor_aprovado)}</div>}
                      </div>
                    )}
                  </div>
                </button>
              ))}
            </div>
          </>
        )}
      </Estado>
    </section>
  )
}
