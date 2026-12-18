#!/usr/bin/env node
/**
 * Script seguro e idempotente para auditar e otimizar imagens legadas no Supabase Storage (S6.5).
 *
 * Modos:
 *   node scripts/optimize-legacy-storage.mjs --dry-run                             (padrão: somente leitura + relatório)
 *   node scripts/optimize-legacy-storage.mjs --apply                               (comprime com sharp -> WebP, valida HTTP 200,
 *                                                                                   atualiza Prisma em $transaction, salva log de
 *                                                                                   rollback em docs/storage-migration-log.json e
 *                                                                                   remove os arquivos antigos substituídos)
 *   node scripts/optimize-legacy-storage.mjs --delete-orphans --older-than-days=14 (remove APENAS órfãos com created_at > N dias,
 *                                                                                   revalidando referências no Prisma antes da remoção
 *                                                                                   e gravando docs/storage-orphans-removed.json)
 *
 * Campos Prisma auditados/atualizados (prisma/schema.prisma):
 *   - Product.images (String[])
 *   - BannerHighlight.imageUrl (String, preservando fragmento #ua-frame=...)
 *   - Category.imageUrl (String?)
 */

import crypto from 'node:crypto'
import fs from 'node:fs'
import path from 'node:path'
import dotenv from 'dotenv'
import sharp from 'sharp'
import { createClient } from '@supabase/supabase-js'
import { PrismaClient } from '@prisma/client'

dotenv.config({ path: '.env.local', quiet: true })

const BUCKETS = ['products', 'banners']
const HEAVY_THRESHOLD_BYTES = 250 * 1024 // 250 KB
const MAX_IMAGE_WIDTH = 1600
const WEBP_QUALITY = 82
const ROLLBACK_LOG_PATH = path.resolve(process.cwd(), 'docs/storage-migration-log.json')
const ORPHANS_LOG_PATH = path.resolve(process.cwd(), 'docs/storage-orphans-removed.json')
const ORPHAN_DELETE_BATCH_SIZE = 50

const argv = process.argv.slice(2)
const args = new Set(argv)
const isApplyMode = args.has('--apply')
const isDeleteOrphansMode = args.has('--delete-orphans')
const isDryRunFlag = args.has('--dry-run')
const limitArg = argv.find((a) => a.startsWith('--limit='))
const maxApplyCount = limitArg ? Math.max(1, Number(limitArg.split('=')[1]) || Infinity) : Infinity
const olderThanArg = argv.find((a) => a.startsWith('--older-than-days='))
const olderThanDays = olderThanArg ? Number(olderThanArg.split('=')[1]) : null

function formatMb(bytes) {
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`
}

function formatKb(bytes) {
  return `${(bytes / 1024).toFixed(1)} KB`
}

function splitUrlAndHash(rawUrl) {
  if (!rawUrl || typeof rawUrl !== 'string') return { baseUrl: '', hash: '' }
  const hashIdx = rawUrl.indexOf('#')
  if (hashIdx === -1) return { baseUrl: rawUrl.trim(), hash: '' }
  return {
    baseUrl: rawUrl.slice(0, hashIdx).trim(),
    hash: rawUrl.slice(hashIdx),
  }
}

function canonicalizeObjectPath(rawPath) {
  let objectPath = String(rawPath || '').replace(/^\/+/, '').replace(/\/+$/, '')
  try {
    objectPath = decodeURIComponent(objectPath)
  } catch {
    // keep raw path if malformed URI sequence
  }
  return objectPath
}

function extractStorageKey(rawUrl) {
  const { baseUrl } = splitUrlAndHash(rawUrl)
  const cleanBase = baseUrl.split('?')[0].replace(/\/+$/, '')
  const match = cleanBase.match(/\/storage\/v1\/object\/public\/(products|banners)\/(.+)$/)
  if (!match) return null
  const bucket = match[1]
  const objectPath = canonicalizeObjectPath(match[2])
  return `${bucket}/${objectPath}`
}

async function isKeyStillReferencedInDb(prisma, storageKey) {
  const { refMap } = await collectPrismaReferences(prisma)
  const refs = refMap.get(storageKey) || []
  return refs.length > 0
}

function isWebpFile(objectPath, mimeType) {
  return (
    (mimeType && mimeType.toLowerCase() === 'image/webp') ||
    objectPath.toLowerCase().endsWith('.webp')
  )
}

function estimateOptimizedBytes(bytes, objectPath, mimeType) {
  const lower = objectPath.toLowerCase()
  const isPng = mimeType === 'image/png' || lower.endsWith('.png')
  const isWebp = isWebpFile(objectPath, mimeType)
  if (isPng) return Math.round(bytes * 0.22)
  if (isWebp) return Math.round(bytes * 0.55)
  return bytes > HEAVY_THRESHOLD_BYTES ? Math.round(bytes * 0.38) : Math.round(bytes * 0.65)
}

async function listBucketFilesRecursive(supabaseAdmin, bucket, prefix = '') {
  const results = []
  let offset = 0
  const pageSize = 100

  while (true) {
    const { data, error } = await supabaseAdmin.storage.from(bucket).list(prefix, {
      limit: pageSize,
      offset,
      sortBy: { column: 'name', order: 'asc' },
    })

    if (error) {
      throw new Error(`Falha ao listar bucket "${bucket}/${prefix}": ${error.message}`)
    }
    if (!data || data.length === 0) break

    for (const entry of data) {
      if (entry.name === '.emptyFolderPlaceholder') continue
      const fullPath = prefix ? `${prefix}/${entry.name}` : entry.name
      const isFolder = entry.id === null && !entry.metadata
      if (isFolder) {
        const nested = await listBucketFilesRecursive(supabaseAdmin, bucket, fullPath)
        results.push(...nested)
      } else {
        const sizeBytes = Number(entry.metadata?.size ?? 0)
        const mimeType = String(entry.metadata?.mimetype ?? '')
        const canonicalPath = canonicalizeObjectPath(fullPath)
        results.push({
          bucket,
          objectPath: fullPath,
          key: `${bucket}/${canonicalPath}`,
          sizeBytes,
          mimeType,
          createdAt: entry.created_at ?? null,
        })
      }
    }

    if (data.length < pageSize) break
    offset += pageSize
  }

  return results
}

async function collectPrismaReferences(prisma) {
  const [products, banners, categories] = await Promise.all([
    prisma.product.findMany({
      select: { id: true, name: true, slug: true, active: true, images: true },
    }),
    prisma.bannerHighlight.findMany({
      select: { id: true, title: true, type: true, active: true, imageUrl: true },
    }),
    prisma.category.findMany({
      select: { id: true, name: true, slug: true, imageUrl: true },
    }),
  ])

  const refMap = new Map()
  const addRef = (storageKey, ref) => {
    if (!storageKey) return
    const existing = refMap.get(storageKey) || []
    existing.push(ref)
    refMap.set(storageKey, existing)
  }

  for (const product of products) {
    for (const rawUrl of product.images || []) {
      addRef(extractStorageKey(rawUrl), {
        model: 'Product',
        id: product.id,
        label: product.slug,
        active: product.active,
        rawUrl,
      })
    }
  }

  for (const banner of banners) {
    addRef(extractStorageKey(banner.imageUrl), {
      model: 'BannerHighlight',
      id: banner.id,
      label: `${banner.type}:${banner.title || banner.id}`,
      active: banner.active,
      rawUrl: banner.imageUrl,
    })
  }

  for (const category of categories) {
    if (!category.imageUrl) continue
    addRef(extractStorageKey(category.imageUrl), {
      model: 'Category',
      id: category.id,
      label: category.slug,
      active: true,
      rawUrl: category.imageUrl,
    })
  }

  return { products, banners, categories, refMap }
}

async function verifyPublicUrlOk(url) {
  let res = await fetch(url, { method: 'HEAD' })
  if (res.status === 405) {
    res = await fetch(url, { method: 'GET' })
  }
  return res.status === 200
}

function loadExistingRollbackLog() {
  if (!fs.existsSync(ROLLBACK_LOG_PATH)) {
    return { generatedAt: new Date().toISOString(), entries: [] }
  }
  try {
    return JSON.parse(fs.readFileSync(ROLLBACK_LOG_PATH, 'utf8'))
  } catch {
    return { generatedAt: new Date().toISOString(), entries: [] }
  }
}

function saveJsonLog(filePath, logData) {
  fs.mkdirSync(path.dirname(filePath), { recursive: true })
  logData.updatedAt = new Date().toISOString()
  fs.writeFileSync(filePath, JSON.stringify(logData, null, 2), 'utf8')
}

function loadExistingOrphansLog() {
  if (!fs.existsSync(ORPHANS_LOG_PATH)) {
    return { generatedAt: new Date().toISOString(), olderThanDays, removed: [] }
  }
  try {
    return JSON.parse(fs.readFileSync(ORPHANS_LOG_PATH, 'utf8'))
  } catch {
    return { generatedAt: new Date().toISOString(), olderThanDays, removed: [] }
  }
}

async function deleteOrphansSafely(supabaseAdmin, prisma, orphans) {
  if (!Number.isFinite(olderThanDays) || olderThanDays <= 0) {
    throw new Error(
      'Por segurança, --delete-orphans exige --older-than-days=<N> com N > 0 (ex.: --older-than-days=14).'
    )
  }

  const nowMs = Date.now()
  const cutoffMs = nowMs - olderThanDays * 24 * 60 * 60 * 1000
  const cutoffIso = new Date(cutoffMs).toISOString()

  // Revalidação fresca contra o Prisma (Product.images, BannerHighlight.imageUrl, Category.imageUrl)
  const { refMap } = await collectPrismaReferences(prisma)
  const refKeysExact = new Set(refMap.keys())
  const refKeysLower = new Set(Array.from(refMap.keys(), (k) => k.toLowerCase()))

  const eligible = []
  const skippedRecent = []
  const skippedNoDate = []
  const skippedReferenced = []

  for (const file of orphans) {
    if (refKeysExact.has(file.key) || refKeysLower.has(file.key.toLowerCase())) {
      skippedReferenced.push(file)
      continue
    }
    if (!file.createdAt) {
      skippedNoDate.push(file)
      continue
    }
    const createdMs = new Date(file.createdAt).getTime()
    if (!Number.isFinite(createdMs)) {
      skippedNoDate.push(file)
      continue
    }
    if (createdMs >= cutoffMs) {
      skippedRecent.push(file)
      continue
    }
    eligible.push(file)
  }

  const eligibleBytes = eligible.reduce((s, f) => s + f.sizeBytes, 0)
  const recentBytes = skippedRecent.reduce((s, f) => s + f.sizeBytes, 0)

  console.log('\n=== Limpeza Segura de Órfãos (--delete-orphans) ===')
  console.log(`Corte de idade: > ${olderThanDays} dias (created_at < ${cutoffIso})`)
  console.log(`  - Elegíveis para remoção: ${eligible.length} arquivo(s) (${formatMb(eligibleBytes)})`)
  console.log(`  - Preservados (recentes <= ${olderThanDays}d): ${skippedRecent.length} arquivo(s) (${formatMb(recentBytes)})`)
  console.log(`  - Ignorados (sem created_at): ${skippedNoDate.length}`)
  console.log(`  - Bloqueados na revalidação Prisma: ${skippedReferenced.length}`)

  if (isDryRunFlag) {
    console.log('[DRY-RUN] Nenhum órfão foi removido.')
    return
  }

  const logData = loadExistingOrphansLog()
  logData.olderThanDays = olderThanDays
  logData.cutoffIso = cutoffIso

  let removedCount = 0
  let removedBytes = 0
  let failedBatches = 0

  for (const bucket of BUCKETS) {
    const bucketTargets = eligible.filter((f) => f.bucket === bucket)
    for (let i = 0; i < bucketTargets.length; i += ORPHAN_DELETE_BATCH_SIZE) {
      const batch = bucketTargets.slice(i, i + ORPHAN_DELETE_BATCH_SIZE)

      // Revalidação rápida por lote antes de remover
      const { refMap: freshMap } = await collectPrismaReferences(prisma)
      const freshExact = new Set(freshMap.keys())
      const freshLower = new Set(Array.from(freshMap.keys(), (k) => k.toLowerCase()))
      const safeBatch = batch.filter(
        (f) => !freshExact.has(f.key) && !freshLower.has(f.key.toLowerCase())
      )

      if (safeBatch.length === 0) continue

      const paths = safeBatch.map((f) => f.objectPath)
      const { error } = await supabaseAdmin.storage.from(bucket).remove(paths)
      if (error) {
        failedBatches += 1
        console.error(`[FAIL] Lote ${bucket}[${i}..${i + safeBatch.length - 1}]: ${error.message}`)
        continue
      }

      const removedAt = new Date().toISOString()
      for (const f of safeBatch) {
        logData.removed.push({
          bucket: f.bucket,
          objectPath: f.objectPath,
          key: f.key,
          sizeBytes: f.sizeBytes,
          mimeType: f.mimeType,
          createdAt: f.createdAt,
          removedAt,
        })
        removedCount += 1
        removedBytes += f.sizeBytes
      }
      saveJsonLog(ORPHANS_LOG_PATH, logData)
      console.log(
        `[OK] Lote "${bucket}": removidos ${safeBatch.length} arquivo(s) (acumulado: ${removedCount}/${eligible.length})`
      )
    }
  }

  console.log(
    `\n[ORPHANS CONCLUÍDO] Removidos ${removedCount}/${eligible.length} órfão(s) (${formatMb(removedBytes)}) | Lotes com falha: ${failedBatches} | Preservados recentes: ${skippedRecent.length}. Log salvo em docs/storage-orphans-removed.json.`
  )
}

function saveRollbackLog(logData) {
  saveJsonLog(ROLLBACK_LOG_PATH, logData)
}

async function main() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
  const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY

  if (!supabaseUrl || !supabaseServiceKey) {
    console.error('[ERROR] NEXT_PUBLIC_SUPABASE_URL ou SUPABASE_SERVICE_ROLE_KEY ausente no ambiente.')
    process.exit(1)
  }

  const supabaseAdmin = createClient(supabaseUrl, supabaseServiceKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  })
  const prisma = new PrismaClient()

  try {
    const allFiles = []
    for (const bucket of BUCKETS) {
      const bucketFiles = await listBucketFilesRecursive(supabaseAdmin, bucket)
      allFiles.push(...bucketFiles)
    }

    const { refMap } = await collectPrismaReferences(prisma)

    const enriched = allFiles.map((file) => {
      const refs = refMap.get(file.key) || []
      const webp = isWebpFile(file.objectPath, file.mimeType)
      const heavy = file.sizeBytes > HEAVY_THRESHOLD_BYTES
      const needsOptimization = !webp || heavy
      const isOrphan = refs.length === 0
      const estimatedBytes = needsOptimization
        ? estimateOptimizedBytes(file.sizeBytes, file.objectPath, file.mimeType)
        : file.sizeBytes
      return { ...file, refs, webp, heavy, needsOptimization, isOrphan, estimatedBytes }
    })

    const totalBytes = enriched.reduce((sum, f) => sum + f.sizeBytes, 0)
    const candidates = enriched.filter((f) => f.needsOptimization)
    const referencedCandidates = candidates.filter((f) => !f.isOrphan)
    const heavyFiles = enriched.filter((f) => f.heavy)
    const nonWebpFiles = enriched.filter((f) => !f.webp)
    const orphans = enriched.filter((f) => f.isOrphan)
    const orphanBytes = orphans.reduce((sum, f) => sum + f.sizeBytes, 0)
    const candidateBytes = candidates.reduce((sum, f) => sum + f.sizeBytes, 0)
    const referencedCandidateBytes = referencedCandidates.reduce((sum, f) => sum + f.sizeBytes, 0)
    const estimatedRefAfterBytes = referencedCandidates.reduce((sum, f) => sum + f.estimatedBytes, 0)
    const estimatedAllAfterBytes = candidates.reduce((sum, f) => sum + f.estimatedBytes, 0)

    console.log('=== Auditoria Supabase Storage — Use Azevedo (S6.5) ===')
    console.log(`Modo: ${isApplyMode ? '--apply (EXECUÇÃO REAL)' : '--dry-run (SOMENTE LEITURA)'}`)
    console.log(`Total de arquivos nos buckets (products + banners): ${enriched.length} (${formatMb(totalBytes)})`)

    for (const bucket of BUCKETS) {
      const list = enriched.filter((f) => f.bucket === bucket)
      const bBytes = list.reduce((s, f) => s + f.sizeBytes, 0)
      const bCand = list.filter((f) => f.needsOptimization)
      const bOrph = list.filter((f) => f.isOrphan)
      console.log(
        `  - Bucket "${bucket}": ${list.length} arquivo(s), ${formatMb(bBytes)} | candidatos (não-WebP ou >250KB): ${bCand.length} | órfãos: ${bOrph.length}`
      )
    }

    console.log('\n--- Resumo de Candidatos à Otimização ---')
    console.log(`  - Arquivos > 250 KB: ${heavyFiles.length} (${formatMb(heavyFiles.reduce((s, f) => s + f.sizeBytes, 0))})`)
    console.log(`  - Arquivos não-WebP: ${nonWebpFiles.length} (${formatMb(nonWebpFiles.reduce((s, f) => s + f.sizeBytes, 0))})`)
    console.log(`  - Total elegível (não-WebP OU > 250 KB): ${candidates.length} arquivo(s) (${formatMb(candidateBytes)})`)
    console.log(`    • Referenciados no banco (otimizáveis em --apply): ${referencedCandidates.length} arquivo(s) (${formatMb(referencedCandidateBytes)})`)
    console.log(`      -> Tamanho estimado pós-WebP Q82 (<=1600px): ~${formatMb(estimatedRefAfterBytes)} | Economia estimada: ~${formatMb(referencedCandidateBytes - estimatedRefAfterBytes)}`)
    console.log(`    • Economia total estimada (todos os candidatos): ~${formatMb(candidateBytes - estimatedAllAfterBytes)}`)

    console.log('\n--- Imagens Órfãs no Storage (sem referência em Product, BannerHighlight ou Category) ---')
    console.log(`  - Total órfãos: ${orphans.length} arquivo(s) ocupando ${formatMb(orphanBytes)}`)
    if (orphans.length > 0) {
      const topOrphans = [...orphans].sort((a, b) => b.sizeBytes - a.sizeBytes).slice(0, 15)
      for (const orph of topOrphans) {
        console.log(`    * ${orph.key} (${formatKb(orph.sizeBytes)}, ${orph.mimeType || 'unknown'})`)
      }
      if (orphans.length > topOrphans.length) {
        console.log(`    ... e mais ${orphans.length - topOrphans.length} arquivo(s) órfão(s).`)
      }
    }

    console.log('\n--- Top 10 Arquivos Mais Pesados (Referenciados) ---')
    const topHeavy = [...referencedCandidates]
      .sort((a, b) => b.sizeBytes - a.sizeBytes)
      .slice(0, 10)
    for (const item of topHeavy) {
      const refLabels = item.refs.map((r) => `${r.model}:${r.label}`).join(', ')
      console.log(`  * ${item.key} — ${formatKb(item.sizeBytes)} (${item.mimeType || 'unknown'}) [${refLabels}]`)
    }

    if (isDeleteOrphansMode) {
      await deleteOrphansSafely(supabaseAdmin, prisma, orphans)
      return
    }

    if (!isApplyMode) {
      console.log('\n[DRY-RUN] Nenhuma alteração foi feita no Storage ou no banco. Rode com --apply para executar.')
      return
    }

    const rollbackLog = loadExistingRollbackLog()
    const targets = referencedCandidates.slice(0, maxApplyCount)
    let migratedCount = 0
    let keptCount = 0
    let skippedCount = 0
    let totalBeforeBytes = 0
    let totalAfterBytes = 0
    let savedBytes = 0

    for (const file of targets) {
      const { data: blob, error: dlError } = await supabaseAdmin.storage
        .from(file.bucket)
        .download(file.objectPath)

      if (dlError || !blob) {
        console.error(`[SKIP] Falha ao baixar ${file.key}: ${dlError?.message || 'empty blob'}`)
        continue
      }

      const originalBuffer = Buffer.from(await blob.arrayBuffer())
      let optimizedBuffer
      try {
        optimizedBuffer = await sharp(originalBuffer)
          .rotate()
          .resize({ width: MAX_IMAGE_WIDTH, withoutEnlargement: true })
          .webp({ quality: WEBP_QUALITY })
          .toBuffer()
      } catch (err) {
        console.error(`[SKIP] Sharp falhou ao decodificar ${file.key}: ${err.message}`)
        continue
      }

      if (file.webp && optimizedBuffer.byteLength >= originalBuffer.byteLength) {
        keptCount += 1
        console.log(`[KEEP] ${file.key} já é WebP e não reduziu (${formatKb(originalBuffer.byteLength)} -> ${formatKb(optimizedBuffer.byteLength)})`)
        continue
      }

      const folderPrefix = path.posix.dirname(file.objectPath)
      const newFileName = `${crypto.randomUUID()}.webp`
      const newObjectPath = folderPrefix && folderPrefix !== '.' ? `${folderPrefix}/${newFileName}` : newFileName

      const { data: uploadData, error: uploadError } = await supabaseAdmin.storage
        .from(file.bucket)
        .upload(newObjectPath, optimizedBuffer, {
          cacheControl: '31536000',
          contentType: 'image/webp',
          upsert: false,
        })

      if (uploadError || !uploadData) {
        console.error(`[FAIL] Falha ao subir ${file.bucket}/${newObjectPath}: ${uploadError?.message}`)
        continue
      }

      const { data: pubData } = supabaseAdmin.storage.from(file.bucket).getPublicUrl(uploadData.path)
      const newPublicUrl = pubData.publicUrl

      const isReachable = await verifyPublicUrlOk(newPublicUrl)
      if (!isReachable) {
        console.error(`[ABORT] Novo arquivo não respondeu HTTP 200: ${newPublicUrl}`)
        await supabaseAdmin.storage.from(file.bucket).remove([uploadData.path])
        continue
      }

      const updatedRefs = []
      await prisma.$transaction(async (tx) => {
        const productIds = new Set(file.refs.filter((r) => r.model === 'Product').map((r) => r.id))
        for (const productId of productIds) {
          const prod = await tx.product.findUnique({
            where: { id: productId },
            select: { images: true },
          })
          if (!prod) continue
          const nextImages = prod.images.map((u) => {
            if (extractStorageKey(u) !== file.key) return u
            const { hash } = splitUrlAndHash(u)
            return `${newPublicUrl}${hash}`
          })
          await tx.product.update({ where: { id: productId }, data: { images: nextImages } })
          updatedRefs.push({ model: 'Product', id: productId, oldImages: prod.images, newImages: nextImages })
        }

        const bannerIds = new Set(file.refs.filter((r) => r.model === 'BannerHighlight').map((r) => r.id))
        for (const bannerId of bannerIds) {
          const banner = await tx.bannerHighlight.findUnique({
            where: { id: bannerId },
            select: { imageUrl: true },
          })
          if (!banner || extractStorageKey(banner.imageUrl) !== file.key) continue
          const { hash } = splitUrlAndHash(banner.imageUrl)
          const nextUrl = `${newPublicUrl}${hash}`
          await tx.bannerHighlight.update({ where: { id: bannerId }, data: { imageUrl: nextUrl } })
          updatedRefs.push({ model: 'BannerHighlight', id: bannerId, oldUrl: banner.imageUrl, newUrl: nextUrl })
        }

        const categoryIds = new Set(file.refs.filter((r) => r.model === 'Category').map((r) => r.id))
        for (const categoryId of categoryIds) {
          const cat = await tx.category.findUnique({
            where: { id: categoryId },
            select: { imageUrl: true },
          })
          if (!cat?.imageUrl || extractStorageKey(cat.imageUrl) !== file.key) continue
          const { hash } = splitUrlAndHash(cat.imageUrl)
          const nextUrl = `${newPublicUrl}${hash}`
          await tx.category.update({ where: { id: categoryId }, data: { imageUrl: nextUrl } })
          updatedRefs.push({ model: 'Category', id: categoryId, oldUrl: cat.imageUrl, newUrl: nextUrl })
        }
      })

      rollbackLog.entries.push({
        timestamp: new Date().toISOString(),
        bucket: file.bucket,
        oldPath: file.objectPath,
        newPath: uploadData.path,
        newPublicUrl,
        oldBytes: originalBuffer.byteLength,
        newBytes: optimizedBuffer.byteLength,
        updatedRefs,
      })
      saveRollbackLog(rollbackLog)

      const stillReferenced = await isKeyStillReferencedInDb(prisma, file.key)
      if (stillReferenced) {
        console.warn(`[KEEP-OLD] Ainda existe referência no banco para ${file.key}; arquivo antigo NÃO removido.`)
      } else {
        const { error: removeError } = await supabaseAdmin.storage
          .from(file.bucket)
          .remove([file.objectPath])

        if (removeError) {
          console.warn(`[WARN] Migrado no DB, mas erro ao remover antigo ${file.key}: ${removeError.message}`)
        }
      }

      migratedCount += 1
      totalBeforeBytes += originalBuffer.byteLength
      totalAfterBytes += optimizedBuffer.byteLength
      savedBytes += Math.max(0, originalBuffer.byteLength - optimizedBuffer.byteLength)
      console.log(
        `[OK] ${file.key} -> ${file.bucket}/${uploadData.path} (${formatKb(originalBuffer.byteLength)} -> ${formatKb(optimizedBuffer.byteLength)})`
      )
    }

    console.log(
      `\n[APPLY CONCLUÍDO] ${migratedCount}/${targets.length} otimizada(s), ${keptCount} mantida(s) (já WebP ótima), ${skippedCount} ignorada(s). Antes: ${formatMb(totalBeforeBytes)} -> Depois: ${formatMb(totalAfterBytes)} | Economia real: ${formatMb(savedBytes)}. Log salvo em docs/storage-migration-log.json.`
    )
  } finally {
    await prisma.$disconnect()
  }
}

main().catch((err) => {
  console.error('[FATAL]', err.message)
  process.exit(1)
})
