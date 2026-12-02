// Hora da foto: a data gravada pela câmera (EXIF) vale mais que a hora de salvar;
// foto de outro dia entra no diário e sai marcada, sem sumir do diário em que entrou.
import * as mock from '../src/lib/mockData.js'
import * as dados from '../src/lib/dados.js'
import { horaNoExif, horaLocal, quandoFoiTirada, foraDoDia, horaValida } from '../src/lib/fotos.js'
import { dataISO, somarDias } from '../src/lib/formato.js'

let ok = 0
let tot = 0
function conferir(descricao, real, esperado) {
  tot++
  if (JSON.stringify(real) === JSON.stringify(esperado)) ok++
  else console.log(`  ✗ ${descricao}\n     esperado: ${JSON.stringify(esperado)}\n     veio:     ${JSON.stringify(real)}`)
}

// Monta um JPG mínimo com EXIF: IFD0 (com DateTime e o ponteiro do Exif) e o Exif
// com DateTimeOriginal. `le` = little-endian ("II"), como a maioria dos celulares.
function jpgComExif({ original = null, doArquivo = null, le = true } = {}) {
  const corpo = []
  const u16 = (n) => (le ? [n & 255, n >> 8] : [n >> 8, n & 255])
  const u32 = (n) => (le ? [n & 255, (n >> 8) & 255, (n >> 16) & 255, n >>> 24] : [n >>> 24, (n >> 16) & 255, (n >> 8) & 255, n & 255])
  const ascii = (s) => [...s].map((c) => c.charCodeAt(0)).concat(0)
  const entradas0 = []
  if (doArquivo) entradas0.push({ tag: 0x0132, texto: doArquivo })
  entradas0.push({ tag: 0x8769, ptr: true })
  const entradasExif = original ? [{ tag: 0x9003, texto: original }] : []
  const tamIfd = (n) => 2 + n * 12 + 4
  const ifd0 = 8
  const exifIfd = ifd0 + tamIfd(entradas0.length)
  let dados0 = exifIfd + tamIfd(entradasExif.length)
  const textos = []
  const escreverIfd = (lista) => {
    corpo.push(...u16(lista.length))
    for (const e of lista) {
      if (e.ptr) { corpo.push(...u16(e.tag), ...u16(4), ...u32(1), ...u32(exifIfd)); continue }
      corpo.push(...u16(e.tag), ...u16(2), ...u32(20), ...u32(dados0))
      textos.push(...ascii(e.texto)); dados0 += 20
    }
    corpo.push(...u32(0))
  }
  corpo.push(...(le ? [0x49, 0x49] : [0x4d, 0x4d]), ...u16(42), ...u32(ifd0))
  escreverIfd(entradas0)
  escreverIfd(entradasExif)
  corpo.push(...textos)
  const app1 = [...ascii('Exif'), 0, ...corpo]
  const tam = app1.length + 2
  return new Uint8Array([0xff, 0xd8, 0xff, 0xe1, tam >> 8, tam & 255, ...app1, 0xff, 0xda, 0, 2])
}

// --- a regra (lib/fotos.js)
conferir('lê a data original do EXIF', horaNoExif(jpgComExif({ original: '2026:11:25 14:02:37' })), '2026-11-25T14:02')
conferir('lê também em big-endian', horaNoExif(jpgComExif({ original: '2026:11:25 07:05:00', le: false })), '2026-11-25T07:05')
conferir('sem a original, usa a data do arquivo do EXIF', horaNoExif(jpgComExif({ doArquivo: '2026:11:20 09:30:00' })), '2026-11-20T09:30')
conferir('a original vale mais que a do arquivo', horaNoExif(jpgComExif({ original: '2026:11:25 14:02:37', doArquivo: '2026:11:27 10:00:00' })), '2026-11-25T14:02')
conferir('data zerada vira null', horaNoExif(jpgComExif({ original: '0000:00:00 00:00:00' })), null)
conferir('JPG sem EXIF vira null', horaNoExif(new Uint8Array([0xff, 0xd8, 0xff, 0xda, 0, 2])), null)
conferir('arquivo que não é JPG vira null', horaNoExif(new Uint8Array([0x89, 0x50, 0x4e, 0x47])), null)
conferir('JPG cortado no meio vira null, sem quebrar', horaNoExif(jpgComExif({ original: '2026:11:25 14:02:37' }).slice(0, 30)), null)
conferir('hora local de um instante', horaLocal(new Date(2026, 10, 25, 14, 2, 59).getTime()), '2026-11-25T14:02')
conferir('instante inválido vira null', horaLocal(NaN), null)
const doArquivo = new Date(2026, 10, 27, 9, 0).getTime()
conferir('a data da câmera vale mais que a do arquivo', quandoFoiTirada(jpgComExif({ original: '2026:11:25 14:02:37' }), doArquivo), '2026-11-25T14:02')
conferir('sem data da câmera, vale a do arquivo', quandoFoiTirada(new Uint8Array([1, 2, 3]), doArquivo), '2026-11-27T09:00')
conferir('arquivo que não deu para ler, vale a do arquivo', quandoFoiTirada(null, doArquivo), '2026-11-27T09:00')
conferir('foto de outro dia é fora do dia', foraDoDia('2026-11-25T14:02', '2026-11-27'), true)
conferir('foto do mesmo dia não é', foraDoDia('2026-11-27T08:00', '2026-11-27'), false)
conferir('sem dia de referência, não marca', foraDoDia('2026-11-25T14:02', undefined), false)
conferir('hora válida', [horaValida('2026-11-25T14:02'), horaValida('25/11/2026'), horaValida(null)], [true, false, false])

// --- a gravação (lib/dados.js)
const hoje = dataISO()
const anteontem = somarDias(hoje, -2)
const engenheiro = mock.usuarios.find((u) => u.papel === 'engenheiro')
dados.definirSessao({ usuario: engenheiro, obraId: 'o1' })
const salvo = await dados.salvarDiario({
  data: hoje,
  fotos: [
    { url: 'blob:antiga', legenda: 'antiga', tirada_em: `${anteontem}T14:02` },
    { url: 'blob:de-hoje', legenda: 'de hoje', tirada_em: `${hoje}T08:15` },
    { url: 'blob:sem-hora', legenda: 'sem hora', tirada_em: 'lixo' },
  ],
})
conferir('salva o diário com as três fotos', salvo.erro, null)
const doDia = (await dados.buscarDiario(hoje)).data.fotos.filter((f) => f.url?.startsWith('blob:'))
const porLegenda = Object.fromEntries(doDia.map((f) => [f.legenda, f]))
conferir('a foto antiga continua no diário de hoje', !!porLegenda.antiga, true)
conferir('a foto antiga guarda a hora em que foi tirada', porLegenda.antiga?.tirada_em, `${anteontem}T14:02`)
conferir('a foto antiga sai marcada', porLegenda.antiga?.fora_do_dia, true)
conferir('a foto de hoje não sai marcada', porLegenda['de hoje']?.fora_do_dia, false)
conferir('hora inválida vira a hora de salvar (hoje)', porLegenda['sem hora']?.tirada_em.slice(0, 10), hoje)
conferir('a foto antiga não aparece no diário de anteontem', (await dados.buscarDiario(anteontem)).data.fotos.some((f) => f.url === 'blob:antiga'), false)
const naGaleria = (await dados.listarFotos()).data.find((f) => f.url === 'blob:antiga')
conferir('na galeria da obra, a foto antiga também sai marcada', naGaleria?.fora_do_dia, true)
const exemplo = (await dados.listarFotos()).data.find((f) => f.id === 'ft4')
conferir('foto de exemplo do diário, do mesmo dia, não sai marcada', exemplo?.fora_do_dia, false)

console.log(`${ok}/${tot} — hora-da-foto`)
process.exit(ok === tot ? 0 : 1)
