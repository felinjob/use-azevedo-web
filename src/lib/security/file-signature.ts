import { randomUUID } from 'node:crypto'

export type SupportedImageMime =
  | 'image/jpeg'
  | 'image/png'
  | 'image/webp'
  | 'image/avif'

export type SupportedImageExtension = 'jpg' | 'png' | 'webp' | 'avif'

export interface DetectedImageSignature {
  mime: SupportedImageMime
  extension: SupportedImageExtension
}

export const ALLOWED_IMAGE_MIME_TYPES: ReadonlySet<string> = new Set<SupportedImageMime>([
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/avif',
])

const PNG_MAGIC = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a] as const
const JPEG_MAGIC = [0xff, 0xd8, 0xff] as const
const RIFF_MAGIC = [0x52, 0x49, 0x46, 0x46] as const
const WEBP_MAGIC = [0x57, 0x45, 0x42, 0x50] as const
const FTYP_MAGIC = [0x66, 0x74, 0x79, 0x70] as const
const AVIF_BRANDS = new Set(['avif', 'avis', 'mif1'])

function matchesBytesAt(
  bytes: Uint8Array,
  offset: number,
  expected: readonly number[]
): boolean {
  if (bytes.length < offset + expected.length) {
    return false
  }
  for (let i = 0; i < expected.length; i += 1) {
    if (bytes[offset + i] !== expected[i]) {
      return false
    }
  }
  return true
}

function readAsciiChunk(bytes: Uint8Array, start: number, length: number): string {
  if (bytes.length < start + length) {
    return ''
  }
  let out = ''
  for (let i = 0; i < length; i += 1) {
    out += String.fromCharCode(bytes[start + i])
  }
  return out
}

export function isAllowedImageMime(mime: string): mime is SupportedImageMime {
  return ALLOWED_IMAGE_MIME_TYPES.has(mime)
}

/**
 * Detecta o formato real de uma imagem a partir de seus magic bytes iniciais.
 * Retorna `null` para payloads vazios, corrompidos ou formatos não permitidos
 * (ex.: SVG, HTML, PDF, GIF ou poliglotas).
 */
export function detectImageSignature(bytes: Uint8Array): DetectedImageSignature | null {
  if (matchesBytesAt(bytes, 0, JPEG_MAGIC)) {
    return { mime: 'image/jpeg', extension: 'jpg' }
  }

  if (matchesBytesAt(bytes, 0, PNG_MAGIC)) {
    return { mime: 'image/png', extension: 'png' }
  }

  if (matchesBytesAt(bytes, 0, RIFF_MAGIC) && matchesBytesAt(bytes, 8, WEBP_MAGIC)) {
    return { mime: 'image/webp', extension: 'webp' }
  }

  if (matchesBytesAt(bytes, 4, FTYP_MAGIC)) {
    const primaryBrand = readAsciiChunk(bytes, 8, 4)
    const secondaryBrand = readAsciiChunk(bytes, 12, 4)
    if (AVIF_BRANDS.has(primaryBrand) || AVIF_BRANDS.has(secondaryBrand)) {
      return { mime: 'image/avif', extension: 'avif' }
    }
  }

  return null
}

/**
 * Gera um nome de arquivo estritamente sanitizado via UUID v4 e extensão
 * derivada exclusivamente da assinatura binária validada (nunca de `file.name`).
 */
export function buildSafeImageFileName(extension: SupportedImageExtension): string {
  return `${randomUUID()}.${extension}`
}
