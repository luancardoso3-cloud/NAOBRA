// Um boletim de medição, item por item: contratado, já medido, neste BM, saldo e valor.
import { Cabeca, Estado, Faixa, Icon, useCarregar, useEmBreve } from '../components/index.jsx'
import { buscarBoletim } from '../lib/dados.js'
import { SITUACOES_BOLETIM, ROTULOS_BOLETIM, proximaSituacaoBoletim } from '../lib/situacoes.js'
import { brl, brl2, qtd, dataCurta } from '../lib/formato.js'
import { nomeBM } from './medicao.jsx'

export default function Boletim({ goto, params }) {
  const emBreve = useEmBreve()
  const r = useCarregar(() => buscarBoletim(params.id), [params.id])

  return (
    <Estado r={r}>
      {({ boletim, obra, linhas, total, n_lancamentos, sem_foto, pode_gerir }) => {
        const valores = total != null
        const atual = SITUACOES_BOLETIM.indexOf(boletim.situacao)
        const proxima = proximaSituacaoBoletim(boletim.situacao)
        const baixos = linhas.filter((l) => l.saldoBaixo)
        return (
          <section>
            <Cabeca voltar={() => goto('medicao')} sobre={`${obra.nome} · contrato ${obra.contrato}`} titulo={nomeBM(boletim)} data={`Período de ${dataCurta(boletim.periodo_de)} a ${dataCurta(boletim.periodo_ate)}/${boletim.periodo_ate.slice(0, 4)}`} />
            <div className="faixas uma">
              {valores
                ? <Faixa cor="azul" rotulo="Valor deste boletim" sub={n_lancamentos ? `Montado com ${n_lancamentos} lançamentos do campo` : 'Boletim fechado'} valor={brl(total)} dinheiro />
                : <Faixa cor="azul" rotulo="Itens neste boletim" sub={n_lancamentos ? `Montado com ${n_lancamentos} lançamentos do campo` : 'Boletim fechado'} valor={linhas.length} />}
            </div>
            <div className="etapas" aria-label="Situação do boletim">
              {SITUACOES_BOLETIM.map((s, i) => (
                <div key={s} className={`etapa ${i === atual ? 'atual' : i < atual ? 'feita' : ''}`} aria-current={i === atual ? 'step' : undefined}>
                  {ROTULOS_BOLETIM[s]}
                </div>
              ))}
            </div>
            <div className="conteudo">
              {(sem_foto.length > 0 || baixos.length > 0 || (valores && boletim.valor_aprovado != null)) && (
                <div className="aviso">
                  <Icon nome="alerta" />
                  <div>
                    {sem_foto.length > 0 && (
                      <div><strong>{sem_foto.length} {sem_foto.length === 1 ? 'lançamento sem foto' : 'lançamentos sem foto'}</strong> neste período. A fiscalização costuma pedir.</div>
                    )}
                    {baixos.length > 0 && (
                      <div><strong>{baixos.length} {baixos.length === 1 ? 'item com saldo acabando' : 'itens com saldo acabando'}</strong> (marcados com ▲): {baixos.map((l) => l.item.descricao.toLowerCase()).join(', ')}.</div>
                    )}
                    {valores && boletim.valor_aprovado != null && boletim.valor_aprovado < total && (
                      <div><strong>Aprovado com glosa:</strong> {brl2(boletim.valor_aprovado)} de {brl2(total)} medidos.</div>
                    )}
                  </div>
                </div>
              )}

              <div className="tabela-rolar">
                <table className="tabela">
                  <thead>
                    <tr>
                      <th>Item</th>
                      <th className="dir">Contratado</th>
                      <th className="dir">Já medido</th>
                      <th className="dir">Neste BM</th>
                      <th className="dir">Saldo</th>
                      {valores && <th className="dir">Preço unit.</th>}
                      {valores && <th className="dir">Valor</th>}
                    </tr>
                  </thead>
                  <tbody>
                    {linhas.map((l) => (
                      <tr key={l.item.id}>
                        <td className="desc-cel"><span className="cod">{l.item.codigo}</span> <span className="desc">{l.item.descricao}</span></td>
                        <td className="dir q" data-r="Contratado">{qtd(l.contratado, l.item.unidade)}</td>
                        <td className="dir q" data-r="Já medido">{qtd(l.jaMedido, l.item.unidade)}</td>
                        <td className="dir q forte" data-r="Neste BM">{qtd(l.neste, l.item.unidade)}</td>
                        <td className={`dir q ${l.saldoBaixo ? 'saldo-baixo' : ''}`} data-r="Saldo">{l.saldoBaixo ? '▲ ' : ''}{qtd(l.saldo, l.item.unidade)}</td>
                        {valores && <td className="dir q" data-r="Preço unit.">{brl2(l.item.preco_unitario)}</td>}
                        {valores && <td className="dir q forte" data-r="Valor">{brl2(l.valor)}</td>}
                      </tr>
                    ))}
                  </tbody>
                  {valores && (
                    <tfoot>
                      <tr>
                        <td colSpan="6" className="dir caps so-largo">Total do {nomeBM(boletim)}</td>
                        <td className="dir q forte" data-r={`Total do ${nomeBM(boletim)}`}>{brl2(total)}</td>
                      </tr>
                    </tfoot>
                  )}
                </table>
              </div>

              <div className="acoes">
                {pode_gerir && boletim.situacao === 'rascunho' && (
                  <button type="button" className="botao escuro" onClick={() => emBreve('Fechar boletim')}><Icon nome="check" />Fechar boletim</button>
                )}
                {pode_gerir && proxima && boletim.situacao !== 'rascunho' && (
                  <button type="button" className="botao escuro" onClick={() => emBreve(`Marcar como ${ROTULOS_BOLETIM[proxima].toLowerCase()}`)}><Icon nome="check" />Marcar como {ROTULOS_BOLETIM[proxima].toLowerCase()}</button>
                )}
                {valores && <button type="button" className="botao contorno" onClick={() => emBreve('Baixar em Excel')}><Icon nome="baixar" />Baixar em Excel</button>}
              </div>
            </div>
          </section>
        )
      }}
    </Estado>
  )
}
