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

  return {
    getUser,
    upload,
    getPublicUrl,
    from,
    createAdminClient,
    createServerClient,
  }
})

vi.mock('@/lib/supabase/server', () => ({
  createClient: supabaseMocks.createServerClient,
}))

vi.mock('@supabase/supabase-js', () => ({
  createClient: supabaseMocks.createAdminClient,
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

function buildImageFile(
  sizeBytes = 1024,
  type = 'image/webp',
  name = 'peca.webp'
): File {
  const bytes = new Uint8Array(sizeBytes)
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
      error: 'Formato não suportado. Use JPG, PNG ou WEBP.',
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
      expect.stringMatching(/\.png$/),
      expect.any(File),
      expect.objectContaining({
        cacheControl: '31536000',
        contentType: 'image/png',
        upsert: false,
      })
    )
  })

  it.each([
    { mime: 'image/jpeg', ext: 'jpg', bucket: undefined, expectedBucket: 'products' },
    { mime: 'image/png', ext: 'png', bucket: 'products', expectedBucket: 'products' },
    { mime: 'image/webp', ext: 'webp', bucket: 'banners', expectedBucket: 'banners' },
  ])(
    'faz upload com sucesso para $mime no bucket $expectedBucket usando extensão .$ext',
    async ({ mime, ext, bucket, expectedBucket }) => {
      const req = buildUploadRequest({
        file: buildImageFile(2048, mime, `foto.${ext}`),
        bucket,
      })
      const res = await POST(req)

      expect(res.status).toBe(200)
      const body = await res.json()
      expect(body.url).toContain('https://use-azevedo.supabase.co/storage/v1/object/public/')
      expect(supabaseMocks.from).toHaveBeenCalledWith(expectedBucket)
      expect(supabaseMocks.upload).toHaveBeenCalledWith(
        expect.stringMatching(new RegExp(`\\.${ext}$`)),
        expect.any(File),
        expect.objectContaining({
          contentType: mime,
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
})
