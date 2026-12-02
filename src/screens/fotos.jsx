// Galeria de fotos da obra, filtrável por frente. Não existe foto solta:
// toda foto entra por um lançamento ou pelo diário.
import { useState } from 'react'
import { Cabeca, Estado, Vazio, Chips, Icon, useCarregar, fundoDeFoto } from '../components/index.jsx'
import { listarFotos, listarFrentes } from '../lib/dados.js'
import { useSessao } from '../lib/SessaoContext.jsx'
import { podeLancar } from '../lib/permissoes.js'
import { dataCurta, hora } from '../lib/formato.js'

// Foto com arquivo (url) mostra a imagem; as de exemplo, sem arquivo, mostram um fundo.
export function GradeDeFotos({ fotos }) {
  return (
    <div className="fotos">
      {fotos.map((f, k) => (
        <figure
          key={f.id} className={`foto t${k % 3}`} role="img" aria-label={f.legenda}
          style={f.url ? fundoDeFoto(f.url) : undefined}
        >
          {f.fora_do_dia
            ? <span className="hora fora">Tirada em {dataCurta(f.tirada_em)} {hora(f.tirada_em)}</span>
            : <span className="hora">{dataCurta(f.tirada_em)} {hora(f.tirada_em)}</span>}
          <figcaption>{f.legenda}{f.autor ? ` · ${f.autor.split(' ')[0]}` : ''}</figcaption>
        </figure>
      ))}
    </div>
  )
}

export default function Fotos({ goto }) {
  const { obra, usuario } = useSessao()
  const [frenteId, setFrenteId] = useState(null)
  const frentes = useCarregar(listarFrentes)
  const r = useCarregar(() => listarFotos({ frenteId }), [frenteId])

  return (
    <section>
      <Cabeca sobre="Fotos · obra" titulo={obra.nome} />
      <div className="conteudo">
        {frentes.data && frentes.data.length > 1 && (
          <div className="filtros">
            <Chips rotulo="Filtrar por frente" valor={frenteId} aoMudar={setFrenteId} opcoes={[{ valor: null, rotulo: 'Todas as frentes' }, ...frentes.data.map((f) => ({ valor: f.id, rotulo: f.nome.split(' — ')[0] }))]} />
          </div>
        )}
        <Estado r={r}>
          {(fotos) => fotos.length > 0 ? <GradeDeFotos fotos={fotos} /> : (
            <Vazio icone="fotos" titulo={frenteId ? 'Nenhuma foto desta frente' : 'Ainda sem fotos nesta obra'} texto="As fotos entram junto com cada lançamento ou diário, já com a frente e o trecho certos.">
              {podeLancar(usuario.papel) && (
                <button type="button" className="botao ambar" onClick={() => goto('lancar')}><Icon nome="lancar" />Lançar com foto</button>
              )}
            </Vazio>
          )}
        </Estado>
      </div>
    </section>
  )
}
