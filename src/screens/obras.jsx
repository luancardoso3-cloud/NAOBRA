// Lista de obras. Só o engenheiro mexe aqui.
import { Cabeca, Estado, Vazio, Etiqueta, Icon, useCarregar, useEmBreve } from '../components/index.jsx'
import { listarObrasComNumeros } from '../lib/dados.js'
import { SITUACOES_OBRA } from '../lib/situacoes.js'
import { brl, dataCompleta } from '../lib/formato.js'

export const COR_OBRA = { em_andamento: 'verde', parada: 'vermelha', concluida: 'contorno' }

export default function Obras({ goto }) {
  const emBreve = useEmBreve()
  const r = useCarregar(listarObrasComNumeros)
  return (
    <section>
      <Cabeca sobre="Cadastro" titulo="Obras" data="Obras, frentes de serviço e planilha do contrato" />
      <div className="conteudo">
        <div className="acoes" style={{ marginTop: 0, marginBottom: 18 }}>
          <button type="button" className="botao ambar" onClick={() => emBreve('Nova obra')}><Icon nome="lancar" />Nova obra</button>
        </div>
        <Estado r={r}>
          {(obras) => obras.length === 0
            ? <Vazio titulo="Nenhuma obra cadastrada ainda" texto="Cadastre a primeira obra para começar." />
            : obras.map((o) => (
              <button key={o.id} type="button" className="cartao" onClick={() => goto('obra', { id: o.id })}>
                <div className="cartao-linha">
                  <div>
                    <div className="titulo">{o.nome}</div>
                    <div className="meta">{o.codigo} · {o.cliente} · contrato {o.contrato}</div>
                    <div className="meta">{o.endereco}</div>
                    <div className="meta">Início {dataCompleta(o.data_inicio)} · entrega prevista {dataCompleta(o.data_entrega_meta)}</div>
                    <div style={{ marginTop: 8, display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                      <Etiqueta cor={COR_OBRA[o.situacao]}>{SITUACOES_OBRA[o.situacao]}</Etiqueta>
                      <Etiqueta cor="contorno">{o.n_frentes} frentes</Etiqueta>
                      <Etiqueta cor="contorno">{o.n_itens} itens na planilha</Etiqueta>
                    </div>
                  </div>
                  {o.valor_contrato != null && (
                    <div>
                      <div className="valor">{brl(o.valor_contrato)}</div>
                      <div className="quem">valor do contrato</div>
                    </div>
                  )}
                </div>
              </button>
            ))}
        </Estado>
      </div>
    </section>
  )
}
