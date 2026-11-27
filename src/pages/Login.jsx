// Entrada de exemplo: escolhe com qual pessoa entrar, para ver o app pelos olhos
// de cada perfil. Na etapa do banco, vira e-mail e senha de verdade.
import { Icon, useCarregar, Estado } from '../components/index.jsx'
import { listarUsuariosParaEntrar } from '../lib/dados.js'
import { PAPEIS } from '../lib/permissoes.js'

export default function Login({ aoEntrar }) {
  const r = useCarregar(listarUsuariosParaEntrar)
  return (
    <main className="login">
      <div className="login-caixa">
        <div className="marca">
          <div className="marca-icone"><Icon nome="capacete" /></div>
          <div className="marca-nome">Minha Obra</div>
        </div>
        <h1>Entrar</h1>
        <p className="explica">
          Versão de demonstração, com dados de exemplo. Escolha com quem entrar para ver o app como cada perfil vê.
        </p>
        <Estado r={r}>
          {(usuarios) => usuarios.map((u) => (
            <button key={u.id} type="button" className="opcao" onClick={() => aoEntrar(u)}>
              <span>
                {u.nome}
                <span className="meta" style={{ display: 'block' }}>{PAPEIS[u.papel]}</span>
              </span>
              <Icon nome="avancar" />
            </button>
          ))}
        </Estado>
      </div>
    </main>
  )
}
