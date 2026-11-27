// "Mais": no celular, as telas que não cabem na barra de baixo, e o botão de sair.
import { Cabeca, Icon } from '../components/index.jsx'
import { useSessao } from '../lib/SessaoContext.jsx'
import { TELAS, PAPEIS } from '../lib/permissoes.js'

export default function Mais({ goto, itensMais }) {
  const { usuario, sair } = useSessao()
  return (
    <section>
      <Cabeca titulo="Mais" data={`${usuario.nome} · ${PAPEIS[usuario.papel]}`} />
      <div className="conteudo">
        {itensMais.map((t) => (
          <button key={t} type="button" className="opcao" onClick={() => goto(t)}>
            <span style={{ display: 'flex', alignItems: 'center', gap: 12 }}><Icon nome={TELAS[t].icone} />{TELAS[t].nome}</span>
            <Icon nome="avancar" />
          </button>
        ))}
        <button type="button" className="opcao" onClick={sair} style={{ marginTop: 24 }}>
          <span style={{ display: 'flex', alignItems: 'center', gap: 12 }}><Icon nome="sair" />Sair</span>
        </button>
      </div>
    </section>
  )
}
