// Uma obra: dados do contrato, frentes de serviço e planilha do contrato.
import { Cabeca, Estado, Vazio, Etiqueta, Icon, useCarregar, useEmBreve } from '../components/index.jsx'
import { buscarObra } from '../lib/dados.js'
import { SITUACOES_OBRA, SITUACOES_FRENTE } from '../lib/situacoes.js'
import { brl, brl2, qtd, dataCompleta, dataCurta } from '../lib/formato.js'
import { COR_OBRA } from './obras.jsx'

const COR_FRENTE = { parada: 'vermelha', atrasada: 'ambar', em_dia: 'verde', concluida: 'contorno' }

export default function Obra({ goto, params }) {
  const emBreve = useEmBreve()
  const r = useCarregar(() => buscarObra(params.id), [params.id])
  return (
    <Estado r={r}>
      {({ obra, frentes, itens }) => {
        const valores = obra.valor_contrato != null
        return (
          <section>
            <Cabeca voltar={() => goto('obras')} sobre={`Obra · contrato ${obra.contrato}`} titulo={obra.nome} />
            <div className="conteudo">
              <div className="bloco">
                <dl className="dados-lista">
                  <dt>Código</dt><dd>{obra.codigo}</dd>
                  <dt>Cliente</dt><dd>{obra.cliente}</dd>
                  <dt>Endereço</dt><dd>{obra.endereco}</dd>
                  <dt>Contrato</dt><dd>{obra.contrato}</dd>
                  <dt>Início</dt><dd>{dataCompleta(obra.data_inicio)}</dd>
                  <dt>Entrega prevista</dt><dd>{dataCompleta(obra.data_entrega_meta)}</dd>
                  {valores && <><dt>Valor</dt><dd>{brl(obra.valor_contrato)}</dd></>}
                  <dt>Situação</dt><dd><Etiqueta cor={COR_OBRA[obra.situacao]}>{SITUACOES_OBRA[obra.situacao]}</Etiqueta></dd>
                </dl>
                <div className="acoes">
                  <button type="button" className="botao contorno pequeno" onClick={() => emBreve('Editar obra')}>Editar obra</button>
                  <button type="button" className="botao contorno pequeno" onClick={() => emBreve('Encerrar obra')}>Encerrar obra</button>
                </div>
              </div>

              <div className="secao">
                <div className="secao-titulo">
                  Frentes de serviço
                  <button type="button" className="botao ambar pequeno" onClick={() => emBreve('Nova frente')}><Icon nome="lancar" />Nova frente</button>
                </div>
                {frentes.length === 0 ? <Vazio compacto texto="Esta obra ainda não tem frentes. Crie a primeira frente de serviço." /> : frentes.map((f) => (
                  <div className="cartao" key={f.id}>
                    <div className="cartao-linha">
                      <div>
                        <div className="titulo">{f.nome}</div>
                        <div className="meta">Previsto de {dataCurta(f.inicio_previsto)} a {dataCompleta(f.fim_previsto)} · responsável {f.responsavel}</div>
                      </div>
                      <Etiqueta cor={COR_FRENTE[f.situacao]}>{SITUACOES_FRENTE[f.situacao]}</Etiqueta>
                    </div>
                  </div>
                ))}
              </div>

              <div className="secao">
                <div className="secao-titulo">
                  Planilha do contrato
                  <button type="button" className="botao ambar pequeno" onClick={() => emBreve('Importar do Excel')}><Icon nome="baixar" />Importar do Excel</button>
                </div>
                {itens.length === 0 ? <Vazio compacto texto="Nenhum item na planilha. Importe do Excel ou cadastre o primeiro item." /> : (
                  <div className="tabela-rolar">
                    <table className="tabela">
                      <thead>
                        <tr>
                          <th>Item</th>
                          <th className="dir">Unidade</th>
                          <th className="dir">Contratado</th>
                          {valores && <th className="dir">Preço unit.</th>}
                          {valores && <th className="dir">Total</th>}
                        </tr>
                      </thead>
                      <tbody>
                        {itens.map((i) => (
                          <tr key={i.id}>
                            <td className="desc-cel"><span className="cod">{i.codigo}</span> <span className="desc">{i.descricao}</span></td>
                            <td className="dir q" data-r="Unidade">{i.unidade}</td>
                            <td className="dir q" data-r="Contratado">{qtd(i.qtd_contratada, i.unidade)}</td>
                            {valores && <td className="dir q" data-r="Preço unit.">{brl2(i.preco_unitario)}</td>}
                            {valores && <td className="dir q forte" data-r="Total">{brl2(i.qtd_contratada * i.preco_unitario)}</td>}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          </section>
        )
      }}
    </Estado>
  )
}
