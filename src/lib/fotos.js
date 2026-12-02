// Regras das fotos: quando a foto foi tirada e se ela é do dia a que pertence.
// Sem React, sem navegador: recebe bytes e números, devolve texto 'AAAA-MM-DDTHH:MM'.
import { dataISO } from './formato.js'

const HORA_VALIDA = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/

export const horaValida = (texto) => typeof texto === 'string' && HORA_VALIDA.test(texto)

// Data e hora local de um instante (milissegundos), no formato das fotos.
export function horaLocal(ms) {
  const d = new Date(ms)
  if (Number.isNaN(d.getTime())) return null
  return `${dataISO(d)}T${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`
}

// Quando a foto foi tirada: vale a data da câmera e, sem ela, a do arquivo.
// `bytes` é o começo do arquivo, ou null se não deu para ler.
export const quandoFoiTirada = (bytes, modificadoEm) => (bytes && horaNoExif(bytes)) ?? horaLocal(modificadoEm)

// A foto é de outro dia que não o do diário ou lançamento a que pertence?
export const foraDoDia = (tiradaEm, data) => horaValida(tiradaEm) && !!data && tiradaEm.slice(0, 10) !== data

// Lê a data em que a foto foi tirada, gravada pela câmera dentro do JPG (EXIF).
// Procura a "data original" (0x9003) e, sem ela, a data do arquivo (0x0132).
// Qualquer coisa fora do esperado devolve null: aí vale a data do arquivo.
export function horaNoExif(bytes) {
  try {
    const u8 = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes)
    const v = new DataView(u8.buffer, u8.byteOffset, u8.byteLength)
    if (v.byteLength < 4 || v.getUint16(0) !== 0xffd8) return null
    let o = 2
    while (o + 4 <= v.byteLength) {
      if (v.getUint8(o) !== 0xff) return null
      const marcador = v.getUint8(o + 1)
      const tamanho = v.getUint16(o + 2)
      if (marcador === 0xda || tamanho < 2) return null
      if (marcador === 0xe1 && o + 10 <= v.byteLength && textoEm(u8, o + 4, 6) === 'Exif\0\0') {
        return horaNoTiff(v, u8, o + 10, Math.min(o + 2 + tamanho, v.byteLength))
      }
      o += 2 + tamanho
    }
    return null
  } catch {
    return null
  }
}

function horaNoTiff(v, u8, t, fim) {
  const ordem = textoEm(u8, t, 2)
  if (ordem !== 'II' && ordem !== 'MM') return null
  const le = ordem === 'II'
  const u16 = (p) => (p + 2 <= fim ? v.getUint16(p, le) : null)
  const u32 = (p) => (p + 4 <= fim ? v.getUint32(p, le) : null)
  if (u16(t + 2) !== 42) return null

  function entradas(ifd) {
    const n = ifd === null ? null : u16(t + ifd)
    if (n === null) return {}
    const achadas = {}
    for (let i = 0; i < n; i++) {
      const e = t + ifd + 2 + i * 12
      const tag = u16(e)
      if (tag === null) break
      achadas[tag] = { tipo: u16(e + 2), qtd: u32(e + 4), valor: u32(e + 8) }
    }
    return achadas
  }
  function texto(ent) {
    if (!ent || ent.tipo !== 2 || ent.qtd < 19) return null
    const p = t + ent.valor
    return p + 19 <= fim ? textoEm(u8, p, 19) : null
  }

  const ifd0 = entradas(u32(t + 4))
  const exif = ifd0[0x8769] ? entradas(ifd0[0x8769].valor) : {}
  return exifParaHora(texto(exif[0x9003])) ?? exifParaHora(texto(ifd0[0x0132]))
}

// "2026:11:25 14:02:37" vira "2026-11-25T14:02". Data zerada ou estranha vira null.
function exifParaHora(s) {
  const m = /^(\d{4}):(\d{2}):(\d{2}) (\d{2}):(\d{2})/.exec(s ?? '')
  if (!m || m[1] === '0000' || m[2] === '00' || m[3] === '00') return null
  return `${m[1]}-${m[2]}-${m[3]}T${m[4]}:${m[5]}`
}

function textoEm(u8, inicio, n) {
  let s = ''
  for (let i = 0; i < n && inicio + i < u8.length; i++) s += String.fromCharCode(u8[inicio + i])
  return s
}
