// Painel da obra atual: a tela de todo dia. As frentes desta obra, paradas
// primeiro, depois atrasadas, depois em dia. O mestre não vê R$.
// Só a obra escolhida no seletor do topo: nunca mistura obras.
import { useState } from 'react'
import { Cabeca, Faixa, BarraPct, Chips, Estado, Vazio, useCarregar } from '../components/index.jsx'
import { resumoPainel } from '../lib/dados.js'
import { useSessao } from '../lib/SessaoContext.jsx'
import { podeVerValores } from '../lib/permissoes.js'
import { rotuloSituacaoFrente, MOTIVOS_PARADA, SITUACOES_FRENTE } from '../lib/situacoes.js'
import { brl, qtd, dataISO, dataPorExtenso, dataCurta, dataCompleta } from '../lib/formato.js'

export default function Painel({ goto }) {
  const { usuario } = useSessao()
  const r = useCarregar(resumoPainel)
  const [filtroSituacao, setFiltroSituacao] = useState(null)
  const valores = podeVerValores(usuario.papel)
  const hoje = dataISO()

  return (
    <Estado r={r}>
      {({ obra, frentes, ultimo_boletim, a_medir_valor, meus_lancamentos_semana }) => {
        const paradas = frentes.filter((f) => f.situacao === 'parada').length
        const atrasadas = frentes.filter((f) => f.situacao === 'atrasada').length
        const visiveis = frentes.filter((f) => !filtroSituacao || f.situacao === filtroSituacao)
        return (
          <section>
            <Cabeca
              sobre={`Painel · ${dataPorExtenso(hoje)}`}
              titulo={obra.nome}
              data={`${obra.cliente} · entrega prevista ${dataCompleta(obra.data_entrega_meta)} · ${ultimo_boletim ? `último BM em ${dataCurta(ultimo_boletim.periodo_ate)}` : 'ainda sem BM'}`}
            />
            <div className="faixas">
              {valores
                ? <Faixa cor="azul" rotulo="Já dá para medir" sub="Lançado no campo, ainda fora de boletim fechado" valor={brl(a_medir_valor)} dinheiro />
                : <Faixa cor="azul" rotulo="Seus lançamentos na semana" sub="Nesta obra, últimos 7 dias" valor={meus_lancamentos_semana} />}
              <Faixa cor="vermelha" rotulo={<>Frentes<br />paradas</>} valor={paradas} />
              <Faixa cor="ambar" rotulo={<>Frentes<br />atrasadas</>} valor={atrasadas} />
            </div>

            <div className="conteudo">
              {frentes.length === 0 ? (
                <Vazio titulo="Esta obra ainda não tem frentes" texto="Crie a primeira frente de serviço em Obras." />
              ) : (
                <>
                  <div className="filtros">
                    <Chips
                      rotulo="Filtrar por situação"
                      valor={filtroSituacao}
                      aoMudar={setFiltroSituacao}
                      opcoes={[{ valor: null, rotulo: 'Todas as situações' }, ...['parada', 'atrasada', 'em_dia'].map((s) => ({ valor: s, rotulo: SITUACOES_FRENTE[s] }))]}
                    />
                  </div>
                  {visiveis.length === 0
                    ? <Vazio compacto texto="Nenhuma frente nesta situação." />
                    : visiveis.map((f) => (
                      <CartaoFrente key={f.id} f={f} hoje={hoje} valores={valores} aoAbrir={() => goto('frente', { id: f.id })} />
                    ))}
                </>
              )}
            </div>
          </section>
        )
      }}
    </Estado>
  )
}

function CartaoFrente({ f, hoje, valores, aoAbrir }) {
  const principal = f.a_medir_qtd[0]
  const detalhe = f.situacao === 'parada' && f.parada
    ? `${MOTIVOS_PARADA[f.parada.motivo]}${f.parada.observacao ? ` — ${f.parada.observacao}` : ''}`
    : `Fim previsto ${dataCurta(f.fim_previsto)}`
  return (
    <button type="button" className={`frente ${f.situacao}`} onClick={aoAbrir}>
      <span>
        <span className="titulo">{f.nome}</span>
        <span className="linha2"><span className="caps estado">{rotuloSituacaoFrente(f, hoje)}</span> · {detalhe}</span>
        <BarraPct valor={f.pct_executado} />
      </span>
      <span className="lado">
        <span className="num">
          {valores ? brl(f.a_medir_valor) : principal ? qtd(principal.quantidade, principal.unidade) : '—'}
        </span>
        <span className="caps">
          a medir{!valores && f.a_medir_qtd.length > 1 ? ` · +${f.a_medir_qtd.length - 1} itens` : ''}
        </span>
      </span>
    </button>
  )
}
