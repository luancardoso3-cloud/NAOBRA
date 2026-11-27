// Ponto de decisão: sem login, tela de entrada; com login, a shell do perfil.
// Por enquanto o login é de exemplo (escolhe quem entra). Na etapa do banco ele
// vira e-mail e senha pelo Supabase, e o resto do app não muda.
import { useState } from 'react'
import Login from './pages/Login.jsx'
import Shell from './pages/Shell.jsx'
import { SessaoProvider, useSessao } from './lib/SessaoContext.jsx'
import { AvisoProvider, Carregando, Erro } from './components/index.jsx'

const CHAVE = 'minha-obra:usuario'

function lerUsuarioGuardado() {
  try { return JSON.parse(localStorage.getItem(CHAVE)) } catch (_) { return null }
}

export default function App() {
  const [usuario, setUsuario] = useState(lerUsuarioGuardado)

  function entrar(u) {
    localStorage.setItem(CHAVE, JSON.stringify(u))
    setUsuario(u)
  }
  function sair() {
    localStorage.removeItem(CHAVE)
    setUsuario(null)
  }

  if (!usuario) return <Login aoEntrar={entrar} />
  return (
    <AvisoProvider>
      <SessaoProvider key={usuario.id} usuario={usuario} aoSair={sair}>
        <ShellDaObra />
      </SessaoProvider>
    </AvisoProvider>
  )
}

// A shell inteira remonta quando a obra muda (key): nada da obra anterior
// sobra na tela, nem em formulário aberto.
// Guarda só o NOME da tela (nunca parâmetros, que são da obra anterior), para a
// pessoa continuar na mesma tela depois de trocar de obra.
function ShellDaObra() {
  const { pronto, obraId, erro } = useSessao()
  const [ultimaTela, setUltimaTela] = useState(null)
  if (erro) return <div className="conteudo"><Erro mensagem={erro} /></div>
  if (!pronto) return <div className="conteudo"><Carregando /></div>
  return <Shell key={obraId ?? 'sem-obra'} telaAoAbrir={ultimaTela} aoNavegar={setUltimaTela} />
}
