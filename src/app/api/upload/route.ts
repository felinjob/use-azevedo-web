import { NextRequest, NextResponse } from 'next/server'
import sharp from 'sharp'
import { createClient } from '@supabase/supabase-js'
import { createClient as createServerSupabase } from '@/lib/supabase/server'
import {
  buildSafeImageFileName,
  detectImageSignature,
  isAllowedImageMime,
} from '@/lib/security/file-signature'

const ALLOWED_BUCKETS = new Set(['products', 'banners'])
const MAX_FILE_BYTES = 5 * 1024 * 1024 // 5 MB (mesmo limite do bucket "banners")
const MAX_IMAGE_WIDTH = 1600
const WEBP_QUALITY = 82

export async function POST(request: NextRequest) {
  try {
    // Somente administradores autenticados podem enviar arquivos.
    // Esta rota usa a service role key (que ignora RLS), então não pode ficar aberta.
    const supabase = await createServerSupabase()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) {
      return NextResponse.json({ error: 'Não autorizado. Faça login novamente.' }, { status: 401 })
    }

    const formData = await request.formData()
    const file = formData.get('file')
    const bucket = (formData.get('bucket') as string) || 'products'

    if (!(file instanceof File)) {
      return NextResponse.json({ error: 'Nenhum arquivo enviado.' }, { status: 400 })
    }

    if (!ALLOWED_BUCKETS.has(bucket)) {
      return NextResponse.json({ error: 'Destino de upload inválido.' }, { status: 400 })
    }

    if (!isAllowedImageMime(file.type)) {
      return NextResponse.json(
        { error: 'Formato não suportado. Use JPG, PNG, WEBP ou AVIF.' },
        { status: 415 }
      )
    }

    if (file.size > MAX_FILE_BYTES) {
      return NextResponse.json({ error: 'Imagem muito grande (máx. 5 MB).' }, { status: 413 })
    }

    const fileBuffer = Buffer.from(await file.arrayBuffer())
    if (fileBuffer.byteLength > MAX_FILE_BYTES) {
      return NextResponse.json({ error: 'Imagem muito grande (máx. 5 MB).' }, { status: 413 })
    }

    const detected = detectImageSignature(fileBuffer)
    if (!detected || detected.mime !== file.type) {
      return NextResponse.json(
        { error: 'Conteúdo do arquivo inválido ou incompatível com o formato declarado.' },
        { status: 415 }
      )
    }

    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
    const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY

    if (!supabaseUrl || !supabaseServiceKey) {
      return NextResponse.json({ error: 'Configuração do Supabase ausente.' }, { status: 500 })
    }

    let optimizedBuffer: Buffer
    try {
      optimizedBuffer = await sharp(fileBuffer)
        .rotate()
        .resize({ width: MAX_IMAGE_WIDTH, withoutEnlargement: true })
        .webp({ quality: WEBP_QUALITY })
        .toBuffer()
    } catch {
      return NextResponse.json(
        { error: 'Conteúdo do arquivo inválido ou incompatível com o formato declarado.' },
        { status: 415 }
      )
    }

    // Usar o service role key para burlar o RLS e permitir upload
    const supabaseAdmin = createClient(supabaseUrl, supabaseServiceKey, {
      auth: { persistSession: false, autoRefreshToken: false }
    })

    const fileName = buildSafeImageFileName('webp')

    const { data, error } = await supabaseAdmin.storage
      .from(bucket)
      .upload(fileName, optimizedBuffer, {
        cacheControl: '31536000', // nomes são únicos, então o cache pode ser longo
        contentType: 'image/webp',
        upsert: false
      })

    if (error) {
      console.error('Supabase upload error:', error)
      return NextResponse.json({ error: 'Erro ao fazer upload para o Supabase.' }, { status: 500 })
    }

    const { data: publicUrlData } = supabaseAdmin.storage
      .from(bucket)
      .getPublicUrl(data.path)

    return NextResponse.json({ url: publicUrlData.publicUrl })
  } catch (error: unknown) {
    console.error('Upload API route error:', error)
    return NextResponse.json({ error: 'Erro interno do servidor.' }, { status: 500 })
  }
}
