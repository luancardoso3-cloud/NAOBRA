// Quem está usando e em qual obra está. Várias telas precisam disso, então
// mora aqui uma vez só. Trocar de obra avisa a camada de dados na mesma hora,
// antes de qualquer tela buscar nada.
import { createContext, useContext, useEffect, useState } from 'react'
import { definirSessao, listarMinhasObras } from './dados.js'

const SessaoContext = createContext(null)

const chaveObra = (usuarioId) => `minha-obra:obra:${usuarioId}`

export function SessaoProvider({ usuario, aoSair, children }) {
  const [obras, setObras] = useState(null)
  const [obraId, setObraId] = useState(null)
  const [erro, setErro] = useState(null)

  useEffect(() => {
    definirSessao({ usuario, obraId: null })
    listarMinhasObras().then(({ data, erro: e }) => {
      if (e) return setErro(e)
      const guardada = localStorage.getItem(chaveObra(usuario.id))
      const inicial = data.find((o) => o.id === guardada)?.id ?? data[0]?.id ?? null
      definirSessao({ obraId: inicial })
      setObras(data)
      setObraId(inicial)
    })
  }, [usuario])

  function trocarObra(id) {
    definirSessao({ obraId: id })
    localStorage.setItem(chaveObra(usuario.id), id)
    setObraId(id)
  }

  function sair() {
    definirSessao({ usuario: null, obraId: null })
    aoSair()
  }

  const obra = obras?.find((o) => o.id === obraId) ?? null
  const valor = { usuario, obras, obra, obraId, trocarObra, sair, erro, pronto: obras !== null }
  return <SessaoContext.Provider value={valor}>{children}</SessaoContext.Provider>
}

export function useSessao() {
  return useContext(SessaoContext)
}
