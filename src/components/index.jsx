// Peças reutilizáveis da interface. Nada de regra de negócio aqui.
import { createContext, useContext, useEffect, useId, useRef, useState } from 'react'
import { useSessao } from '../lib/SessaoContext.jsx'
import { quandoFoiTirada, foraDoDia } from '../lib/fotos.js'
import { dataCurta } from '../lib/formato.js'

// ---------------------------------------------------------------- ícones (SVG, nunca emoji)
const CAMINHOS = {
  painel: <path d="M4 11 12 4l8 7v9h-5v-6H9v6H4z" />,
  lancar: <><rect x="3" y="3" width="18" height="18" /><path d="M12 8v8M8 12h8" /></>,
  medicao: <><path d="M3 17 17 3l4 4L7 21H3z" /><path d="m7 13 2 2M10 10l2 2M13 7l2 2" /></>,
  fotos: <><path d="M3 7h4l2-3h6l2 3h4v13H3z" /><circle cx="12" cy="13" r="4" /></>,
  galeria: <><rect x="3" y="4" width="18" height="16" /><circle cx="8.5" cy="9.5" r="1.5" /><path d="m3 17 5-5 4 4 3-3 6 6" /></>,
  diario: <><path d="M5 3h12l2 2v16H5z" /><path d="M9 8h6M9 12h6M9 16h4" /></>,
  obras: <><path d="M12 3 5 21h14z" /><path d="M8.5 13h7M7 17h10" /></>,
  direcao: <><path d="M4 20V4M4 20h16" /><path d="M8 16v-4M12 16V8M16 16v-6" /></>,
  usuarios: <><circle cx="9" cy="8" r="3.5" /><path d="M2.5 20c.5-4 3-6 6.5-6s6 2 6.5 6" /><path d="M16 4.5a3.5 3.5 0 0 1 0 7M18 14c2 .6 3.2 2.6 3.5 6" /></>,
  capacete: <><path d="M3 17h18M5 17v-3a7 7 0 0 1 14 0v3" /><path d="M10 7.5V5h4v2.5" /></>,
  alerta: <><path d="M12 3 2 20h20z" /><path d="M12 10v4M12 17v.5" /></>,
  baixar: <path d="M12 4v11M7 10l5 5 5-5M5 20h14" />,
  check: <path d="m5 12 5 5 9-10" />,
  seta: <path d="m7 10 5 5 5-5" />,
  voltar: <path d="m15 5-7 7 7 7" />,
  avancar: <path d="m9 5 7 7-7 7" />,
  fechar: <path d="M6 6l12 12M18 6 6 18" />,
  mais: <><circle cx="5" cy="12" r="1.2" /><circle cx="12" cy="12" r="1.2" /><circle cx="19" cy="12" r="1.2" /></>,
  sair: <><path d="M10 4H4v16h6" /><path d="M14 8l4 4-4 4M18 12H9" /></>,
  lixo: <><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13" /></>,
  parar: <><circle cx="12" cy="12" r="9" /><path d="M9 9v6M15 9v6" /></>,
  retomar: <><circle cx="12" cy="12" r="9" /><path d="m10 8 6 4-6 4z" /></>,
}

export function Icon({ nome, tamanho }) {
  const estilo = tamanho ? { width: tamanho, height: tamanho } : undefined
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="square" aria-hidden="true" style={estilo}>
      {CAMINHOS[nome] ?? null}
    </svg>
  )
}

// ---------------------------------------------------------------- cabeçalho escuro de cada tela
export function Cabeca({ sobre, titulo, data, voltar, children }) {
  return (
    <header className="cabeca">
      {voltar && (
        <button type="button" className="voltar" onClick={voltar}>
          <Icon nome="voltar" /> Voltar
        </button>
      )}
      <div className="cabeca-linha">
        <div style={{ minWidth: 0 }}>
          {sobre && <div className="sobre caps">{sobre}</div>}
          <h1>{titulo}</h1>
          {data && <div className="data">{data}</div>}
        </div>
      </div>
      {children}
    </header>
  )
}

// ---------------------------------------------------------------- seletor de obra (sempre visível)
// Fica no topo da shell, em todas as telas. Diz em qual obra a pessoa está e,
// para quem tem mais de uma, abre a lista para trocar.
export function SeletorObra() {
  const { obras, obra, obraId, trocarObra } = useSessao()
  const [escolhendo, setEscolhendo] = useState(false)
  if (!obra) return null
  const podeTrocar = obras.length > 1
  return (
    <div className="barra-obra" role="region" aria-label="Obra atual">
      <div className="barra-obra-texto">
        <span className="caps rotulo-obra">Obra · {obra.codigo}</span>
        <span className="nome-obra">{obra.nome}</span>
      </div>
      {podeTrocar && (
        <button type="button" className="trocar" onClick={() => setEscolhendo(true)}>
          Trocar <Icon nome="seta" />
        </button>
      )}
      {escolhendo && (
        <Folha titulo="Trocar de obra" aoFechar={() => setEscolhendo(false)}>
          {obras.map((o) => (
            <button
              key={o.id}
              type="button"
              className="opcao"
              aria-current={o.id === obraId ? 'true' : undefined}
              onClick={() => { setEscolhendo(false); if (o.id !== obraId) trocarObra(o.id) }}
            >
              <span>
                {o.nome}
                <span className="meta" style={{ display: 'block' }}>{o.codigo} · {o.cliente} · {o.endereco}</span>
              </span>
              {o.id === obraId && <Icon nome="check" />}
            </button>
          ))}
        </Folha>
      )}
    </div>
  )
}

// ---------------------------------------------------------------- folha (sheet) que sobe de baixo
export function Folha({ titulo, aoFechar, children }) {
  const ref = useRef(null)
  useEffect(() => {
    const anterior = document.activeElement
    ref.current?.querySelector('button, input, textarea, select')?.focus()
    const tecla = (e) => { if (e.key === 'Escape') aoFechar() }
    document.addEventListener('keydown', tecla)
    return () => { document.removeEventListener('keydown', tecla); anterior?.focus?.() }
  }, [])
  return (
    <div className="fundo-folha" onClick={(e) => { if (e.target === e.currentTarget) aoFechar() }}>
      <div className="folha" role="dialog" aria-modal="true" aria-label={titulo} ref={ref}>
        <div className="folha-cabeca">
          <h2>{titulo}</h2>
          <button type="button" onClick={aoFechar} aria-label="Fechar"><Icon nome="fechar" tamanho={26} /></button>
        </div>
        <div className="folha-corpo">{children}</div>
      </div>
    </div>
  )
}

// Pergunta antes de uma ação que não tem volta.
export function Confirmar({ titulo, texto, rotulo = 'Confirmar', perigo = false, aoConfirmar, aoFechar }) {
  const [salvando, setSalvando] = useState(false)
  return (
    <Folha titulo={titulo} aoFechar={aoFechar}>
      <p style={{ marginTop: 0 }}>{texto}</p>
      <div className="acoes">
        <button type="button" className="botao contorno" onClick={aoFechar}>Cancelar</button>
        <button
          type="button"
          className={`botao ${perigo ? 'vermelho' : 'escuro'}`}
          disabled={salvando}
          onClick={async () => { setSalvando(true); await aoConfirmar(); setSalvando(false) }}
        >
          {salvando ? 'Aguarde…' : rotulo}
        </button>
      </div>
    </Folha>
  )
}

// ---------------------------------------------------------------- campo de fotos
// O campo de foto de toda tela: "Tirar foto" abre a câmera (uma por vez) e
// "Escolher da galeria" anexa uma ou várias. `fotos` é [{ id, url, legenda }];
// a miniatura é um endereço local do navegador, nada sobe para lugar nenhum aqui.
// Alguns celulares entregam a foto sem tipo; aí vale a extensão do arquivo.
const EXTENSOES_DE_FOTO = /\.(jpe?g|png|webp|gif|heic|heif)$/i
const ehFoto = (a) => a.type.startsWith('image/') || (!a.type && EXTENSOES_DE_FOTO.test(a.name))
// Aspas no url() para endereço com espaço ou parêntese não quebrar o CSS.
export const fundoDeFoto = (url) => ({ backgroundImage: `url("${encodeURI(url)}")`, backgroundSize: 'cover', backgroundPosition: 'center' })

// `aoMudar` é um setState: recebe uma função que calcula a lista nova.
// Foto com `lendo: true` ainda não tem a data: o formulário espera para salvar.
// Foto com `salva: true` já está gravada: mostra a legenda sem editar e pode ser removida.
// `dia` ('AAAA-MM-DD') é o dia do diário ou lançamento: foto de outro dia ganha o selo.
export function CampoDeFotos({ rotulo = 'Fotos', fotos, aoMudar, dia }) {
  const id = useId()
  const camera = useRef(null)
  const galeria = useRef(null)
  const [erro, setErro] = useState(null)
  const [removendo, setRemovendo] = useState(null)

  function anexar(e) {
    const arquivos = [...e.target.files]
    e.target.value = ''
    const imagens = arquivos.filter(ehFoto)
    setErro(imagens.length < arquivos.length ? 'Só dá para anexar foto (imagem). O outro arquivo ficou de fora.' : null)
    if (!imagens.length) return
    // A foto entra na lista já, para não se perder se a leitura demorar; a data vem depois.
    const novas = imagens.map((a, k) => ({ id: `${Date.now()}-${k}`, url: URL.createObjectURL(a), legenda: '', tirada_em: null, lendo: true }))
    aoMudar((lista) => [...lista, ...novas])
    novas.forEach(async ({ id: fotoId }, k) => {
      // A data da câmera (EXIF) fica no começo do arquivo.
      const bytes = await imagens[k].slice(0, 256 * 1024).arrayBuffer().catch(() => null)
      const tirada_em = quandoFoiTirada(bytes, imagens[k].lastModified)
      aoMudar((lista) => lista.map((x) => (x.id === fotoId ? { ...x, tirada_em, lendo: false } : x)))
    })
  }

  function remover(fotoId) {
    const f = fotos.find((x) => x.id === fotoId)
    if (f && !f.salva) URL.revokeObjectURL(f.url)
    aoMudar((lista) => lista.filter((x) => x.id !== fotoId))
    setRemovendo(null)
  }
  const removendoSalva = fotos.find((x) => x.id === removendo)?.salva

  return (
    <div className="campo">
      <div className="campo-rotulo">{rotulo}</div>
      <div className="fotos tres">
        <button type="button" className="foto-nova" onClick={() => camera.current?.click()}><Icon nome="fotos" />Tirar foto</button>
        <button type="button" className="foto-nova" onClick={() => galeria.current?.click()}><Icon nome="galeria" />Escolher da galeria</button>
        {fotos.map((f, k) => (
          <figure key={f.id} className={`foto t${k % 3}`} style={f.url ? fundoDeFoto(f.url) : undefined}>
            {foraDoDia(f.tirada_em, dia) && <span className="hora fora">Tirada em {dataCurta(f.tirada_em)}</span>}
            <button type="button" className="foto-remover" onClick={() => setRemovendo(f.id)} aria-label={`Remover a foto ${k + 1}`}>Remover</button>
            {f.salva ? <figcaption>{f.legenda}</figcaption> : <input
              className="foto-legenda" value={f.legenda} placeholder="Legenda (opcional)" aria-label={`Legenda da foto ${k + 1}`} enterKeyHint="done"
              // Enter aqui fecha o teclado; não pode enviar o formulário em volta.
              onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); e.currentTarget.blur() } }}
              onChange={(e) => { const legenda = e.target.value; aoMudar((lista) => lista.map((x) => (x.id === f.id ? { ...x, legenda } : x))) }}
            />}
          </figure>
        ))}
      </div>
      <input id={`${id}-camera`} ref={camera} type="file" accept="image/*" capture="environment" onChange={anexar} hidden />
      <input id={`${id}-galeria`} ref={galeria} type="file" accept="image/*" multiple onChange={anexar} hidden />
      {erro && <div className="erro-campo" role="alert" style={{ marginTop: 8 }}>{erro}</div>}
      {removendo && (
        <Confirmar
          titulo="Remover esta foto?" rotulo="Remover" perigo
          texto={removendoSalva
            ? 'Ela sai do diário quando você clicar em Salvar. Se cancelar o formulário, ela fica.'
            : 'Ela ainda não foi salva, então não volta depois.'}
          aoConfirmar={() => remover(removendo)} aoFechar={() => setRemovendo(null)}
        />
      )}
    </div>
  )
}

// ---------------------------------------------------------------- busca com os três estados
// Toda tela que busca dado usa isto: carregando, erro e (na tela) vazio.
export function useCarregar(buscar, deps = []) {
  const [estado, setEstado] = useState({ carregando: true, data: null, erro: null })
  const [versao, setVersao] = useState(0)
  useEffect(() => {
    let vivo = true
    setEstado((s) => ({ ...s, carregando: true }))
    buscar().then(({ data, erro }) => { if (vivo) setEstado({ carregando: false, data, erro }) })
    return () => { vivo = false }
  }, [...deps, versao])
  return { ...estado, recarregar: () => setVersao((v) => v + 1) }
}

export function Carregando() {
  return (
    <div className="carregando" aria-busy="true" aria-label="Carregando">
      <div className="esqueleto" /><div className="esqueleto" /><div className="esqueleto" />
    </div>
  )
}

export function Erro({ mensagem, tentarDeNovo }) {
  return (
    <div className="erro-bloco" role="alert">
      <h2>Não deu para carregar</h2>
      <p style={{ margin: '0 0 16px' }}>{mensagem}</p>
      {tentarDeNovo && <button type="button" className="botao contorno pequeno" onClick={tentarDeNovo}>Tentar de novo</button>}
    </div>
  )
}

// Mostra carregando/erro; quando chegou, chama children(data).
export function Estado({ r, children }) {
  if (r.carregando && r.data === null) return <Carregando />
  if (r.erro) return <Erro mensagem={r.erro} tentarDeNovo={r.recarregar} />
  return children(r.data)
}

export function Vazio({ icone = 'obras', titulo, texto, children, compacto = false }) {
  if (compacto) {
    return <div className="vazio compacto"><p>{texto ?? titulo}</p></div>
  }
  return (
    <div className="vazio">
      <div className="vazio-icone"><Icon nome={icone} /></div>
      <h2>{titulo}</h2>
      {texto && <p>{texto}</p>}
      {children}
    </div>
  )
}

// ---------------------------------------------------------------- pequenas peças visuais
export function Etiqueta({ cor = '', children }) {
  return <span className={`etiqueta ${cor}`}>{children}</span>
}

export function BarraPct({ valor }) {
  const v = Math.max(0, Math.min(100, Math.round(valor)))
  return (
    <span className="barra-pct">
      <span className="trilho"><span className="cheio" style={{ width: `${v}%` }} /></span>
      <span className="num">{v}%</span>
    </span>
  )
}

export function Faixa({ cor, rotulo, sub, valor, dinheiro = false }) {
  return (
    <div className={`faixa ${cor}`}>
      <div>
        <div className="rotulo">{rotulo}</div>
        {sub && <div className="sub">{sub}</div>}
      </div>
      <div className={`num ${dinheiro ? 'dinheiro' : ''}`}>{valor}</div>
    </div>
  )
}

export function Chips({ opcoes, valor, aoMudar, rotulo }) {
  return (
    <div className="chips" role="group" aria-label={rotulo}>
      {opcoes.map((o) => (
        <button key={o.valor ?? 'todos'} type="button" className="chip" aria-pressed={o.valor === valor} onClick={() => aoMudar(o.valor)}>
          {o.rotulo}
        </button>
      ))}
    </div>
  )
}

// ---------------------------------------------------------------- aviso rápido ("Salvo!")
const AvisoContext = createContext(() => {})

export function AvisoProvider({ children }) {
  const [aviso, setAviso] = useState(null)
  const timer = useRef(null)
  function avisar(texto, tipo = 'ok') {
    clearTimeout(timer.current)
    setAviso({ texto, tipo })
    timer.current = setTimeout(() => setAviso(null), 2800)
  }
  return (
    <AvisoContext.Provider value={avisar}>
      {children}
      <div className={`aviso-salvo ${aviso ? 'mostra' : ''} ${aviso?.tipo === 'info' ? 'info' : ''}`} role="status">
        {aviso?.texto}
      </div>
    </AvisoContext.Provider>
  )
}

export const useAviso = () => useContext(AvisoContext)

// Para os botões que já aparecem mas cuja função chega numa próxima etapa.
export function useEmBreve() {
  const avisar = useAviso()
  return (oque) => avisar(`${oque}: chega numa próxima etapa`, 'info')
}
