// A moldura do app: menu lateral (computador), barra de baixo (celular) e a tela
// da vez. O menu muda conforme o perfil (lib/permissoes.js). Roteamento por
// estado, sem URL: goto('tela', { parâmetros }).
import { useState } from 'react'
import { useSessao } from '../lib/SessaoContext.jsx'
import { TELAS, PAPEIS, menuDoPapel, dividirMenu, telaInicial, podeAcessar } from '../lib/permissoes.js'
import { Icon, Cabeca, Vazio, SeletorObra, Folha } from '../components/index.jsx'
import Painel from '../screens/painel.jsx'
import Frente from '../screens/frente.jsx'
import Lancar from '../screens/lancar.jsx'
import Diario from '../screens/diario.jsx'
import Medicao from '../screens/medicao.jsx'
import Boletim from '../screens/boletim.jsx'
import Obras from '../screens/obras.jsx'
import Obra from '../screens/obra.jsx'
import Fotos from '../screens/fotos.jsx'
import Direcao from '../screens/direcao.jsx'
import Usuarios from '../screens/usuarios.jsx'
import Mais from '../screens/mais.jsx'

const COMPONENTES = {
  painel: Painel, frente: Frente, lancar: Lancar, diario: Diario, medicao: Medicao, boletim: Boletim,
  obras: Obras, obra: Obra, fotos: Fotos, direcao: Direcao, usuarios: Usuarios, mais: Mais,
}
// Tela de detalhe acende no menu o item de onde ela vem.
const MENU_DE = { frente: 'painel', boletim: 'medicao', obra: 'obras' }

export default function Shell({ telaAoAbrir, aoNavegar }) {
  const { usuario, obra, sair } = useSessao()
  const papel = usuario.papel
  const [rota, setRota] = useState({ tela: telaAoAbrir ?? telaInicial(papel), params: {} })
  const [vendoConta, setVendoConta] = useState(false)
  const goto = (tela, params = {}) => {
    setRota({ tela, params })
    aoNavegar(MENU_DE[tela] ?? tela) // detalhe volta para a lista ao trocar de obra
    window.scrollTo(0, 0)
  }

  const menu = menuDoPapel(papel)
  const { barra, mais } = dividirMenu(papel)
  const acesa = MENU_DE[rota.tela] ?? rota.tela
  const acesaNaBarra = barra.includes(acesa) ? acesa : (mais.includes(acesa) || rota.tela === 'mais' ? 'mais' : null)

  let corpo
  if (!obra) {
    corpo = (
      <>
        <Cabeca titulo="Sem obra" />
        <div className="conteudo">
          <Vazio titulo="Nenhuma obra para você ainda" texto="Peça ao engenheiro para incluir você numa obra." />
        </div>
      </>
    )
  } else if (!podeAcessar(papel, rota.tela)) {
    corpo = <><Cabeca titulo="Sem acesso" /><div className="conteudo"><Vazio titulo="Esta tela não é do seu perfil" /></div></>
  } else {
    const Tela = COMPONENTES[rota.tela]
    corpo = <Tela goto={goto} params={rota.params} itensMais={mais} />
  }

  return (
    <div className="app">
      <aside className="lateral" aria-label="Menu principal">
        <div className="marca">
          <div className="marca-icone"><Icon nome="capacete" /></div>
          <div className="marca-nome">L4 One</div>
        </div>
        <nav className="nav">
          {menu.map((t) => (
            <button key={t} type="button" aria-current={acesa === t ? 'page' : undefined} onClick={() => goto(t)}>
              <Icon nome={TELAS[t].icone} /><span>{TELAS[t].nome}</span>
            </button>
          ))}
        </nav>
        <div className="perfil">
          <div className="perfil-nome">{usuario.nome}</div>
          <div className="perfil-papel">{PAPEIS[papel]}</div>
          <button type="button" className="sair" onClick={sair}>Sair</button>
        </div>
      </aside>

      <div className="principal">
        <div className="topo">
          <div className="topo-celular">
            <div className="marca">
              <div className="marca-icone"><Icon nome="capacete" tamanho={20} /></div>
              <div className="marca-nome">L4 One</div>
            </div>
            {/* Sair mora aqui no celular: perfil com até 5 telas não tem "Mais". */}
            <button type="button" className="quem" onClick={() => setVendoConta(true)} aria-label={`${usuario.nome}, ${PAPEIS[papel]}. Trocar de usuário`}>
              {usuario.nome.split(' ')[0]} · {PAPEIS[papel].split(' ')[0]} <Icon nome="seta" tamanho={16} />
            </button>
          </div>
          {vendoConta && (
            <Folha titulo={usuario.nome} aoFechar={() => setVendoConta(false)}>
              <p className="meta" style={{ marginTop: 0 }}>{PAPEIS[papel]}</p>
              <button type="button" className="opcao" onClick={sair}>
                <span style={{ display: 'flex', alignItems: 'center', gap: 12 }}><Icon nome="sair" />Sair e trocar de usuário</span>
              </button>
            </Folha>
          )}
          <SeletorObra />
        </div>
        <main>{corpo}</main>
      </div>

      <nav className="barra-inferior" aria-label="Menu principal">
        {barra.map((t) => (
          <button key={t} type="button" aria-current={acesaNaBarra === t ? 'page' : undefined} onClick={() => goto(t)}>
            <Icon nome={TELAS[t].icone} /><span>{TELAS[t].nome}</span>
          </button>
        ))}
        {mais.length > 0 && (
          <button type="button" aria-current={acesaNaBarra === 'mais' ? 'page' : undefined} onClick={() => goto('mais')}>
            <Icon nome="mais" /><span>Mais</span>
          </button>
        )}
      </nav>
    </div>
  )
}
