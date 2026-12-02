// Diário de obra: um por obra por dia. O mestre abre no próprio dia e pode
// corrigir depois, enquanto não houver assinatura; os serviços do dia vêm sozinhos
// dos lançamentos. O engenheiro confere e assina, e depois disso o diário trava.
import { useEffect, useState } from 'react'
import { Cabeca, Estado, Vazio, Chips, Icon, Etiqueta, Confirmar, Carregando, CampoDeFotos, useCarregar, useAviso, useEmBreve } from '../components/index.jsx'
import { listarDiasDoDiario, buscarDiario, salvarDiario, assinarDiario } from '../lib/dados.js'
import { useSessao } from '../lib/SessaoContext.jsx'
import { CLIMAS, FUNCOES_EFETIVO, MOTIVOS_PARADA } from '../lib/situacoes.js'
import { qtd, dataISO, dataPorExtenso, mesCurto, diaDaSemana, lerData, hora, dataCompleta } from '../lib/formato.js'
import { GradeDeFotos } from './fotos.jsx'

export default function Diario() {
  const { obra } = useSessao()
  const hoje = dataISO()
  const [data, setData] = useState(hoje)
  const [naoSalvo, setNaoSalvo] = useState(false)
  const [irPara, setIrPara] = useState(null)
  const dias = useCarregar(() => listarDiasDoDiario(14))
  const escolherDia = (d) => (naoSalvo && d !== data ? setIrPara(d) : setData(d))

  return (
    <section>
      <Cabeca sobre={`Diário de obra · ${obra.nome}`} titulo={data === hoje ? 'Diário de hoje' : `Diário de ${dataCompleta(data)}`} data={dataPorExtenso(data)} />
      <div className="conteudo">
        <Estado r={dias}>
          {(ds) => (
            <div className="dias" role="group" aria-label="Escolher o dia">
              {ds.map((d) => (
                <button key={d.data} type="button" className="dia" aria-pressed={d.data === data} onClick={() => escolherDia(d.data)} aria-label={`${dataPorExtenso(d.data)}: ${d.situacao === 'sem' ? 'sem diário' : d.situacao}`}>
                  <span className="caps">{d.data === hoje ? 'hoje' : d.antigo ? mesCurto(d.data) : diaDaSemana(d.data)}</span>
                  <span className="num">{lerData(d.data).getDate()}</span>
                  <span className={`marca-dia ${d.situacao}`} />
                </button>
              ))}
            </div>
          )}
        </Estado>
        <DiaEscolhido key={data} data={data} hoje={hoje} aoMudar={dias.recarregar} aoNaoSalvo={setNaoSalvo} />
        {irPara && <SairSemSalvar aoConfirmar={() => { setData(irPara); setIrPara(null) }} aoFechar={() => setIrPara(null)} />}
      </div>
    </section>
  )
}

// Enquanto busca (ao trocar de dia ou depois de salvar) não mostra o que tinha antes:
// "Editar diário" sobre dado velho gravaria o conteúdo errado e tiraria fotos.
function DiaEscolhido({ data, hoje, aoMudar, aoNaoSalvo }) {
  const dia = useCarregar(() => buscarDiario(data))
  if (dia.carregando) return <Carregando />
  return (
    <Estado r={dia}>
      {(d) => <DiaDoDiario data={data} hoje={hoje} {...d} aoNaoSalvo={aoNaoSalvo} aoMudar={() => { aoMudar(); dia.recarregar() }} />}
    </Estado>
  )
}

function DiaDoDiario({ data, hoje, diario, servicos, fotos, paradas, pode_editar, pode_assinar, aoMudar, aoNaoSalvo }) {
  const [editando, setEditando] = useState(false)
  const [assinando, setAssinando] = useState(false)
  const avisar = useAviso()
  const emBreve = useEmBreve()

  if (editando) {
    return <FormularioDiario data={data} diario={diario} fotosSalvas={fotos.filter((f) => f.pode_remover)} aoNaoSalvo={aoNaoSalvo} aoFechar={() => setEditando(false)} aoSalvar={() => { setEditando(false); aoMudar() }} />
  }

  if (!diario) {
    return (
      <>
        <Vazio icone="diario" titulo={data === hoje ? 'Sem diário hoje nesta obra' : 'Não houve diário neste dia'} texto={pode_editar ? 'Toque para abrir o diário do dia.' : 'O diário só pode ser aberto no próprio dia.'}>
          {pode_editar && <button type="button" className="botao ambar" onClick={() => setEditando(true)}><Icon nome="diario" />Abrir diário de hoje</button>}
        </Vazio>
        <ServicosDoDia servicos={servicos} paradas={paradas} />
      </>
    )
  }

  const efetivoTotal = Object.values(diario.efetivo).reduce((s, n) => s + n, 0)
  return (
    <>
      <div className="aviso info" style={{ alignItems: 'center' }}>
        <Icon nome={diario.assinado_por ? 'check' : 'diario'} />
        <div style={{ flex: 1 }}>
          {diario.assinado_por
            ? <>Assinado por <strong>{diario.assinante}</strong> em {dataCompleta(diario.assinado_em)} às {hora(diario.assinado_em)}. Não muda mais.</>
            : <>Aberto por <strong>{diario.autor}</strong>. Ainda falta a assinatura do engenheiro.</>}
        </div>
        {diario.assinado_por ? <Etiqueta cor="verde">Assinado</Etiqueta> : <Etiqueta cor="ambar">Aberto</Etiqueta>}
      </div>

      <div className="grade-3">
        <div className="kpi"><div className="caps">Clima de manhã</div><span className="num">{CLIMAS[diario.clima_manha]}</span></div>
        <div className="kpi"><div className="caps">Clima de tarde</div><span className="num">{CLIMAS[diario.clima_tarde]}</span></div>
        <div className="kpi azul"><div className="caps">Efetivo</div><span className="num">{efetivoTotal} pessoas</span></div>
      </div>

      <div className="grade-2" style={{ marginTop: 16 }}>
        <div className="bloco">
          <div className="campo-rotulo">Efetivo por função</div>
          {Object.entries(diario.efetivo).length === 0 ? <p className="suave" style={{ margin: 0 }}>Ninguém registrado.</p> : (
            <dl className="dados-lista">
              {Object.entries(diario.efetivo).map(([funcao, n]) => (<FragmentoDado key={funcao} rotulo={funcao} valor={n} />))}
            </dl>
          )}
        </div>
        <div className="bloco">
          <div className="campo-rotulo">Equipamentos no canteiro</div>
          <p style={{ margin: '0 0 16px' }}>{diario.equipamentos || <span className="suave">Nenhum registrado.</span>}</p>
          <div className="campo-rotulo">Ocorrências</div>
          <p style={{ margin: '0 0 16px' }}>{diario.ocorrencias || <span className="suave">Nenhuma.</span>}</p>
          <div className="campo-rotulo">Visitas</div>
          <p style={{ margin: 0 }}>{diario.visitas || <span className="suave">Nenhuma.</span>}</p>
        </div>
      </div>

      <ServicosDoDia servicos={servicos} paradas={paradas} />

      <div className="secao">
        <div className="secao-titulo">Fotos do dia</div>
        {fotos.length === 0 ? <Vazio compacto texto="Nenhuma foto neste dia." /> : <div style={{ marginTop: 8 }}><GradeDeFotos fotos={fotos} /></div>}
      </div>

      <div className="acoes">
        {pode_editar && <button type="button" className="botao ambar" onClick={() => setEditando(true)}><Icon nome="diario" />Editar diário</button>}
        {pode_assinar && <button type="button" className="botao escuro" onClick={() => setAssinando(true)}><Icon nome="check" />Conferir e assinar</button>}
        <button type="button" className="botao contorno" onClick={() => emBreve('Exportar em PDF')}><Icon nome="baixar" />Baixar em PDF</button>
      </div>

      {assinando && (
        <Confirmar
          titulo="Assinar o diário?"
          texto="Depois de assinado, o diário deste dia não pode mais ser editado por ninguém."
          rotulo="Assinar"
          aoFechar={() => setAssinando(false)}
          aoConfirmar={async () => {
            const { erro } = await assinarDiario(diario.id)
            setAssinando(false)
            if (erro) return avisar(erro, 'info')
            avisar('Diário assinado')
            aoMudar()
          }}
        />
      )}
    </>
  )
}

function FragmentoDado({ rotulo, valor }) {
  return <><dt>{rotulo}</dt><dd>{valor}</dd></>
}

function ServicosDoDia({ servicos, paradas }) {
  return (
    <div className="secao">
      <div className="secao-titulo">Serviços do dia <span className="caps" style={{ fontSize: 14, opacity: .8 }}>vêm dos lançamentos</span></div>
      {paradas.map((p) => (
        <div className="cartao" key={p.id} style={{ borderLeftColor: 'var(--vermelho)' }}>
          <div className="titulo">Parada: {p.frente.nome.split(' — ')[0]}</div>
          <div className="meta">{MOTIVOS_PARADA[p.motivo]} · {p.observacao}</div>
        </div>
      ))}
      {servicos.length === 0 ? <Vazio compacto texto="Nenhum lançamento de produção neste dia." /> : servicos.map((l) => (
        <div className="cartao" key={l.id}>
          <div className="cartao-linha">
            <div>
              <div className="titulo"><span className="cod">{l.item.codigo}</span> {l.item.descricao}</div>
              <div className="meta">{l.frente.nome.split(' — ')[0]} · {l.local}</div>
            </div>
            <div>
              <div className="valor">{qtd(l.quantidade, l.item.unidade)}</div>
              <div className="quem">{l.autor.split(' ')[0]} · {hora(l.criado_em)}</div>
            </div>
          </div>
        </div>
      ))}
    </div>
  )
}

function SairSemSalvar({ aoConfirmar, aoFechar }) {
  return (
    <Confirmar
      titulo="Sair sem salvar?" texto="O que você mudou neste diário, inclusive nas fotos, ainda não foi salvo e vai se perder."
      rotulo="Sair sem salvar" perigo aoConfirmar={aoConfirmar} aoFechar={aoFechar}
    />
  )
}

function FormularioDiario({ data, diario, fotosSalvas, aoFechar, aoSalvar, aoNaoSalvo }) {
  const avisar = useAviso()
  const [inicial] = useState(() => ({
    clima_manha: diario?.clima_manha ?? 'bom',
    clima_tarde: diario?.clima_tarde ?? 'bom',
    efetivo: { ...(diario?.efetivo ?? {}) },
    equipamentos: diario?.equipamentos ?? '',
    ocorrencias: diario?.ocorrencias ?? '',
    visitas: diario?.visitas ?? '',
  }))
  const [form, setForm] = useState(inicial)
  const [fotos, setFotos] = useState(() => fotosSalvas.map(({ id, url, legenda, tirada_em }) => ({ id, url, legenda, tirada_em, salva: true })))
  const novas = fotos.filter((f) => !f.salva)
  const lendoFotos = novas.some((f) => f.lendo)
  const removidas = fotosSalvas.filter((s) => !fotos.some((f) => f.id === s.id)).map((s) => s.id)
  const naoSalvo = novas.length > 0 || removidas.length > 0 || JSON.stringify(form) !== JSON.stringify(inicial)
  // Avisa a tela, que pergunta antes de trocar de dia; ao fechar o formulário, não há mais o que perder.
  useEffect(() => {
    aoNaoSalvo(naoSalvo)
    return () => aoNaoSalvo(false)
  }, [naoSalvo, aoNaoSalvo])
  const [erro, setErro] = useState(null)
  const [salvando, setSalvando] = useState(false)
  const [descartando, setDescartando] = useState(false)
  const muda = (campo) => (valor) => setForm((f) => ({ ...f, [campo]: valor }))
  const opcoesClima = Object.entries(CLIMAS).map(([valor, rotulo]) => ({ valor, rotulo }))

  function ajustar(funcao, delta) {
    setForm((f) => {
      const n = Math.max(0, (f.efetivo[funcao] ?? 0) + delta)
      const efetivo = { ...f.efetivo, [funcao]: n }
      if (n === 0) delete efetivo[funcao]
      return { ...f, efetivo }
    })
  }

  async function salvar(e) {
    e.preventDefault()
    setSalvando(true)
    const { erro: e2 } = await salvarDiario({ ...form, data, fotos: novas.map(({ url, legenda, tirada_em }) => ({ url, legenda, tirada_em })), remover: removidas })
    setSalvando(false)
    if (e2) return setErro(e2)
    avisar('Diário salvo')
    aoSalvar()
  }

  return (
    <form className="form" onSubmit={salvar} style={{ maxWidth: 720 }}>
      <div className="campo"><div className="campo-rotulo">Clima de manhã</div><Chips rotulo="Clima de manhã" valor={form.clima_manha} aoMudar={muda('clima_manha')} opcoes={opcoesClima} /></div>
      <div className="campo"><div className="campo-rotulo">Clima de tarde</div><Chips rotulo="Clima de tarde" valor={form.clima_tarde} aoMudar={muda('clima_tarde')} opcoes={opcoesClima} /></div>
      <div className="campo">
        <div className="campo-rotulo">Efetivo (pessoas por função)</div>
        {FUNCOES_EFETIVO.map((funcao) => (
          <div className="contador" key={funcao}>
            <span className="nome">{funcao}</span>
            <span className="ctrl">
              <button type="button" onClick={() => ajustar(funcao, -1)} aria-label={`Menos um ${funcao}`}>−</button>
              <span className="num" aria-live="polite">{form.efetivo[funcao] ?? 0}</span>
              <button type="button" onClick={() => ajustar(funcao, 1)} aria-label={`Mais um ${funcao}`}>+</button>
            </span>
          </div>
        ))}
      </div>
      <div className="campo"><label htmlFor="equip">Equipamentos no canteiro</label><input id="equip" className="entrada" value={form.equipamentos} onChange={(e) => muda('equipamentos')(e.target.value)} placeholder="Ex.: retroescavadeira, caminhão basculante" /></div>
      <div className="campo"><label htmlFor="ocor">Paralisações e ocorrências</label><textarea id="ocor" className="entrada" value={form.ocorrencias} onChange={(e) => muda('ocorrencias')(e.target.value)} /></div>
      <div className="campo"><label htmlFor="visitas">Visitas (fiscalização, concessionária)</label><input id="visitas" className="entrada" value={form.visitas} onChange={(e) => muda('visitas')(e.target.value)} /></div>
      <CampoDeFotos rotulo="Fotos do dia" fotos={fotos} aoMudar={setFotos} dia={data} />
      {descartando && <SairSemSalvar aoConfirmar={aoFechar} aoFechar={() => setDescartando(false)} />}
      {erro && <div className="erro-campo" role="alert" style={{ marginBottom: 12 }}>{erro}</div>}
      <div className="acoes">
        <button type="button" className="botao contorno" onClick={() => (naoSalvo ? setDescartando(true) : aoFechar())}>Cancelar</button>
        <button type="submit" className="botao ambar" disabled={salvando || lendoFotos}><Icon nome="check" />{salvando ? 'Salvando…' : lendoFotos ? 'Lendo a foto…' : 'Salvar diário'}</button>
      </div>
    </form>
  )
}
