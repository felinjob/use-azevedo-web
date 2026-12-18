import { NextRequest } from 'next/server'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

const supabaseMocks = vi.hoisted(() => {
  const getUser = vi.fn()
  const upload = vi.fn()
  const getPublicUrl = vi.fn()
  const from = vi.fn(() => ({
    upload,
    getPublicUrl,
  }))
  const createAdminClient = vi.fn(() => ({
    storage: {
      from,
    },
  }))
  const createServerClient = vi.fn(async () => ({
    auth: {
      getUser,
    },
  }))

  const sharpToBuffer = vi.fn()
  const sharpWebp = vi.fn(() => ({ toBuffer: sharpToBuffer }))
  const sharpResize = vi.fn(() => ({ webp: sharpWebp }))
  const sharpRotate = vi.fn(() => ({ resize: sharpResize }))
  const sharpFactory = vi.fn(() => ({ rotate: sharpRotate }))

  return {
    getUser,
    upload,
    getPublicUrl,
    from,
    createAdminClient,
    createServerClient,
    sharpFactory,
    sharpRotate,
    sharpResize,
    sharpWebp,
    sharpToBuffer,
  }
})

vi.mock('@/lib/supabase/server', () => ({
  createClient: supabaseMocks.createServerClient,
}))

vi.mock('@supabase/supabase-js', () => ({
  createClient: supabaseMocks.createAdminClient,
}))

vi.mock('sharp', () => ({
  default: supabaseMocks.sharpFactory,
}))

import { POST } from '@/app/api/upload/route'

const UPLOAD_URL = 'http://localhost:3000/api/upload'
const MAX_FILE_BYTES = 5 * 1024 * 1024

function buildUploadRequest(options: {
  file?: File | string | null
  bucket?: string
}): NextRequest {
  const formData = new FormData()
  if (options.file !== undefined && options.file !== null) {
    formData.append('file', options.file)
  }
  if (options.bucket !== undefined) {
    formData.append('bucket', options.bucket)
  }

  return new NextRequest(UPLOAD_URL, {
    method: 'POST',
    body: formData,
  })
}

const MAGIC_HEADERS: Record<string, readonly number[]> = {
  'image/jpeg': [0xff, 0xd8, 0xff, 0xe0],
  'image/png': [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a],
  'image/webp': [
    0x52, 0x49, 0x46, 0x46, // RIFF
    0x24, 0x00, 0x00, 0x00, // chunk size
    0x57, 0x45, 0x42, 0x50, // WEBP
  ],
  'image/avif': [
    0x00, 0x00, 0x00, 0x1c, // box size
    0x66, 0x74, 0x79, 0x70, // ftyp
    0x61, 0x76, 0x69, 0x66, // avif
    0x00, 0x00, 0x00, 0x00, // minor version
  ],
}

function buildImageFile(
  sizeBytes = 1024,
  type = 'image/webp',
  name = 'peca.webp'
): File {
  const bytes = new Uint8Array(sizeBytes)
  const header = MAGIC_HEADERS[type]
  if (header) {
    bytes.set(header.slice(0, sizeBytes), 0)
  }
  return new File([bytes], name, { type })
}

describe('POST /api/upload (S3.1 — segurança e limites de upload)', () => {
  const originalUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
  const originalServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY

  beforeEach(() => {
    vi.clearAllMocks()
    process.env.NEXT_PUBLIC_SUPABASE_URL = 'https://use-azevedo.supabase.co'
    process.env.SUPABASE_SERVICE_ROLE_KEY = 'test-service-role-key'

    supabaseMocks.getUser.mockResolvedValue({
      data: { user: { id: 'admin-1', email: 'admin@useazevedo.com.br' } },
    })
    supabaseMocks.upload.mockResolvedValue({
      data: { path: '1700000000000-abc123.webp' },
      error: null,
    })
    supabaseMocks.getPublicUrl.mockReturnValue({
      data: {
        publicUrl:
          'https://use-azevedo.supabase.co/storage/v1/object/public/products/1700000000000-abc123.webp',
      },
    })
    supabaseMocks.sharpToBuffer.mockResolvedValue(
      Buffer.from([0x52, 0x49, 0x46, 0x46, 0x10, 0x00, 0x00, 0x00, 0x57, 0x45, 0x42, 0x50])
    )
  })

  afterEach(() => {
    if (originalUrl === undefined) {
      delete process.env.NEXT_PUBLIC_SUPABASE_URL
    } else {
      process.env.NEXT_PUBLIC_SUPABASE_URL = originalUrl
    }

    if (originalServiceKey === undefined) {
      delete process.env.SUPABASE_SERVICE_ROLE_KEY
    } else {
      process.env.SUPABASE_SERVICE_ROLE_KEY = originalServiceKey
    }

    vi.restoreAllMocks()
  })

  it('rejeita com 401 quando supabase.auth.getUser() não retorna usuário autenticado', async () => {
    supabaseMocks.getUser.mockResolvedValue({ data: { user: null } })

    const req = buildUploadRequest({ file: buildImageFile(), bucket: 'products' })
    const res = await POST(req)

    expect(res.status).toBe(401)
    expect(await res.json()).toEqual({ error: 'Não autorizado. Faça login novamente.' })
    expect(supabaseMocks.createAdminClient).not.toHaveBeenCalled()
    expect(supabaseMocks.upload).not.toHaveBeenCalled()
  })

  it('rejeita com 400 quando nenhum arquivo válido é enviado', async () => {
    const req = buildUploadRequest({ bucket: 'products' })
    const res = await POST(req)

    expect(res.status).toBe(400)
    expect(await res.json()).toEqual({ error: 'Nenhum arquivo enviado.' })
    expect(supabaseMocks.upload).not.toHaveBeenCalled()
  })

  it.each(['avatars', 'private', '../banners', 'public'])(
    'rejeita com 400 bucket fora da whitelist (%s)',
    async (invalidBucket) => {
      const req = buildUploadRequest({
        file: buildImageFile(),
        bucket: invalidBucket,
      })
      const res = await POST(req)

      expect(res.status).toBe(400)
      expect(await res.json()).toEqual({ error: 'Destino de upload inválido.' })
      expect(supabaseMocks.upload).not.toHaveBeenCalled()
    }
  )

  it.each([
    { mime: 'image/gif', name: 'anim.gif' },
    { mime: 'image/svg+xml', name: 'xss.svg' },
    { mime: 'application/pdf', name: 'catalogo.pdf' },
    { mime: 'text/html', name: 'index.html' },
  ])('rejeita com 415 MIME type não suportado ($mime)', async ({ mime, name }) => {
    const req = buildUploadRequest({
      file: buildImageFile(512, mime, name),
      bucket: 'products',
    })
    const res = await POST(req)

    expect(res.status).toBe(415)
    expect(await res.json()).toEqual({
      error: 'Formato não suportado. Use JPG, PNG, WEBP ou AVIF.',
    })
    expect(supabaseMocks.upload).not.toHaveBeenCalled()
  })

  it('rejeita com 413 arquivos maiores que 5 MB', async () => {
    const oversizedFile = buildImageFile(MAX_FILE_BYTES + 1, 'image/jpeg', 'pesada.jpg')
    const req = buildUploadRequest({ file: oversizedFile, bucket: 'products' })
    const res = await POST(req)

    expect(res.status).toBe(413)
    expect(await res.json()).toEqual({ error: 'Imagem muito grande (máx. 5 MB).' })
    expect(supabaseMocks.upload).not.toHaveBeenCalled()
  })

  it('aceita arquivo exatamente no teto de 5 MB no bucket banners', async () => {
    const exactLimitFile = buildImageFile(MAX_FILE_BYTES, 'image/png', 'hero.png')
    supabaseMocks.getPublicUrl.mockReturnValue({
      data: {
        publicUrl:
          'https://use-azevedo.supabase.co/storage/v1/object/public/banners/hero.png',
      },
    })

    const req = buildUploadRequest({ file: exactLimitFile, bucket: 'banners' })
    const res = await POST(req)

    expect(res.status).toBe(200)
    expect(await res.json()).toEqual({
      url: 'https://use-azevedo.supabase.co/storage/v1/object/public/banners/hero.png',
    })
    expect(supabaseMocks.from).toHaveBeenCalledWith('banners')
    expect(supabaseMocks.upload).toHaveBeenCalledWith(
      expect.stringMatching(/\.webp$/),
      expect.any(Uint8Array),
      expect.objectContaining({
        cacheControl: '31536000',
        contentType: 'image/webp',
        upsert: false,
      })
    )
  })

  it.each([
    { mime: 'image/jpeg', ext: 'jpg', bucket: undefined, expectedBucket: 'products' },
    { mime: 'image/png', ext: 'png', bucket: 'products', expectedBucket: 'products' },
    { mime: 'image/webp', ext: 'webp', bucket: 'banners', expectedBucket: 'banners' },
  ])(
    'otimiza via sharp para WebP e faz upload com sucesso de $mime no bucket $expectedBucket',
    async ({ mime, ext, bucket, expectedBucket }) => {
      const req = buildUploadRequest({
        file: buildImageFile(2048, mime, `foto.${ext}`),
        bucket,
      })
      const res = await POST(req)

      expect(res.status).toBe(200)
      const body = await res.json()
      expect(body.url).toContain('https://use-azevedo.supabase.co/storage/v1/object/public/')
      expect(supabaseMocks.sharpFactory).toHaveBeenCalledWith(expect.any(Buffer))
      expect(supabaseMocks.sharpRotate).toHaveBeenCalledTimes(1)
      expect(supabaseMocks.sharpResize).toHaveBeenCalledWith({
        width: 1600,
        withoutEnlargement: true,
      })
      expect(supabaseMocks.sharpWebp).toHaveBeenCalledWith({ quality: 82 })
      expect(supabaseMocks.from).toHaveBeenCalledWith(expectedBucket)
      expect(supabaseMocks.upload).toHaveBeenCalledWith(
        expect.stringMatching(/^[0-9a-f-]{36}\.webp$/),
        expect.any(Uint8Array),
        expect.objectContaining({
          contentType: 'image/webp',
          upsert: false,
        })
      )
    }
  )

  it('retorna 500 quando variáveis do Supabase estão ausentes', async () => {
    delete process.env.SUPABASE_SERVICE_ROLE_KEY

    const req = buildUploadRequest({ file: buildImageFile(), bucket: 'products' })
    const res = await POST(req)

    expect(res.status).toBe(500)
    expect(await res.json()).toEqual({ error: 'Configuração do Supabase ausente.' })
    expect(supabaseMocks.createAdminClient).not.toHaveBeenCalled()
  })

  it('retorna 500 sem vazar detalhes internos quando o Supabase Storage falha', async () => {
    const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {})
    supabaseMocks.upload.mockResolvedValue({
      data: null,
      error: { message: 'bucket quota exceeded' },
    })

    const req = buildUploadRequest({ file: buildImageFile(), bucket: 'products' })
    const res = await POST(req)

    expect(res.status).toBe(500)
    expect(await res.json()).toEqual({
      error: 'Erro ao fazer upload para o Supabase.',
    })
    expect(errorSpy).toHaveBeenCalled()
  })

  it('rejeita com 415 arquivo .svg disfarçado de image/jpeg (magic bytes inválidos)', async () => {
    const svgPayload = new TextEncoder().encode(
      '<svg xmlns="http://www.w3.org/2000/svg" onload="alert(1)"></svg>'
    )
    const spoofedFile = new File([svgPayload], 'fake.jpg', { type: 'image/jpeg' })
    const req = buildUploadRequest({ file: spoofedFile, bucket: 'products' })
    const res = await POST(req)

    expect(res.status).toBe(415)
    expect(await res.json()).toEqual({
      error: 'Conteúdo do arquivo inválido ou incompatível com o formato declarado.',
    })
    expect(supabaseMocks.upload).not.toHaveBeenCalled()
  })

  it('rejeita com 415 arquivo .html disfarçado de image/png (magic bytes inválidos)', async () => {
    const htmlPayload = new TextEncoder().encode(
      '<!DOCTYPE html><html><body><script>alert(1)</script></body></html>'
    )
    const spoofedFile = new File([htmlPayload], 'page.png', { type: 'image/png' })
    const req = buildUploadRequest({ file: spoofedFile, bucket: 'products' })
    const res = await POST(req)

    expect(res.status).toBe(415)
    expect(await res.json()).toEqual({
      error: 'Conteúdo do arquivo inválido ou incompatível com o formato declarado.',
    })
    expect(supabaseMocks.upload).not.toHaveBeenCalled()
  })

  it('rejeita com 415 payload zerado/corrompido com MIME image/webp', async () => {
    const zeroedFile = new File([new Uint8Array(1024)], 'corrupt.webp', {
      type: 'image/webp',
    })
    const req = buildUploadRequest({ file: zeroedFile, bucket: 'products' })
    const res = await POST(req)

    expect(res.status).toBe(415)
    expect(await res.json()).toEqual({
      error: 'Conteúdo do arquivo inválido ou incompatível com o formato declarado.',
    })
    expect(supabaseMocks.upload).not.toHaveBeenCalled()
  })

  it('rejeita com 415 quando o MIME declarado (image/png) diverge dos magic bytes reais (JPEG)', async () => {
    const jpegBytes = new Uint8Array(512)
    jpegBytes.set(MAGIC_HEADERS['image/jpeg'], 0)
    const mismatchedFile = new File([jpegBytes], 'foto.png', { type: 'image/png' })
    const req = buildUploadRequest({ file: mismatchedFile, bucket: 'products' })
    const res = await POST(req)

    expect(res.status).toBe(415)
    expect(await res.json()).toEqual({
      error: 'Conteúdo do arquivo inválido ou incompatível com o formato declarado.',
    })
    expect(supabaseMocks.upload).not.toHaveBeenCalled()
  })

  it('aceita com 200 upload válido de image/avif com magic bytes ftyp+avif e otimiza para WebP', async () => {
    const avifFile = buildImageFile(2048, 'image/avif', 'look-editorial.avif')
    const req = buildUploadRequest({ file: avifFile, bucket: 'products' })
    const res = await POST(req)

    expect(res.status).toBe(200)
    expect(supabaseMocks.from).toHaveBeenCalledWith('products')
    expect(supabaseMocks.sharpWebp).toHaveBeenCalledWith({ quality: 82 })
    expect(supabaseMocks.upload).toHaveBeenCalledWith(
      expect.stringMatching(/^[0-9a-f-]{36}\.webp$/),
      expect.any(Uint8Array),
      expect.objectContaining({
        cacheControl: '31536000',
        contentType: 'image/webp',
        upsert: false,
      })
    )
  })

  it('sanitiza estritamente nomes com path traversal (../../etc/passwd.jpg) usando UUID + .webp otimizado', async () => {
    const traversalFile = buildImageFile(1024, 'image/jpeg', '../../etc/passwd.jpg')
    const req = buildUploadRequest({ file: traversalFile, bucket: 'products' })
    const res = await POST(req)

    expect(res.status).toBe(200)
    expect(supabaseMocks.upload).toHaveBeenCalledTimes(1)
    const [uploadedName] = supabaseMocks.upload.mock.calls[0] as [string, unknown, unknown]
    expect(uploadedName).toMatch(/^[0-9a-f-]{36}\.webp$/)
    expect(uploadedName).not.toContain('..')
    expect(uploadedName).not.toContain('/')
    expect(uploadedName).not.toContain('\\')
    expect(uploadedName).not.toContain('passwd')
  })

  it('[S6.5] rejeita com 415 imagem corrompida que passa nos magic bytes mas falha na decodificação do sharp', async () => {
    supabaseMocks.sharpToBuffer.mockRejectedValueOnce(new Error('Input buffer contains unsupported image format'))

    const malformedJpeg = buildImageFile(1024, 'image/jpeg', 'corrupt.jpg')
    const req = buildUploadRequest({ file: malformedJpeg, bucket: 'products' })
    const res = await POST(req)

    expect(res.status).toBe(415)
    expect(await res.json()).toEqual({
      error: 'Conteúdo do arquivo inválido ou incompatível com o formato declarado.',
    })
    expect(supabaseMocks.upload).not.toHaveBeenCalled()
  })
})
