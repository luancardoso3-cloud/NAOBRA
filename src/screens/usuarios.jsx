// Usuários: o engenheiro cria a conta de cada pessoa, com o perfil e as obras dela.
// Não existe cadastro aberto.
import { Cabeca, Estado, Etiqueta, Icon, Vazio, useCarregar, useEmBreve } from '../components/index.jsx'
import { listarUsuarios } from '../lib/dados.js'
import { PAPEIS } from '../lib/permissoes.js'

const COR_PAPEL = { engenheiro: 'azul', mestre: 'ambar', direcao: '' }

export default function Usuarios() {
  const emBreve = useEmBreve()
  const r = useCarregar(listarUsuarios)
  return (
    <section>
      <Cabeca sobre="Cadastro" titulo="Usuários" data="Quem entra no app, com qual perfil e em quais obras" />
      <div className="conteudo">
        <div className="acoes" style={{ marginTop: 0, marginBottom: 18 }}>
          <button type="button" className="botao ambar" onClick={() => emBreve('Novo usuário')}><Icon nome="usuarios" />Novo usuário</button>
        </div>
        <Estado r={r}>
          {(usuarios) => usuarios.length === 0 ? <Vazio icone="usuarios" titulo="Nenhum usuário ainda" /> : usuarios.map((u) => (
            <div className="cartao" key={u.id}>
              <div className="cartao-linha">
                <div>
                  <div className="titulo">{u.nome}</div>
                  <div className="meta">{u.email}</div>
                  <div className="meta">{u.obras.length ? u.obras.join(' · ') : 'Nenhuma obra ainda'}</div>
                </div>
                <Etiqueta cor={COR_PAPEL[u.papel]}>{PAPEIS[u.papel]}</Etiqueta>
              </div>
            </div>
          ))}
        </Estado>
      </div>
    </section>
  )
}
