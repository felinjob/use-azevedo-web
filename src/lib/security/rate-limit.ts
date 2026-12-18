import { headers } from 'next/headers'

export interface RateLimitOptions {
  limit: number
  windowMs: number
}

export interface RateLimitResult {
  allowed: boolean
  remaining: number
  resetAt: number
  retryAfterSeconds: number
}

interface RateLimitEntry {
  timestamps: number[]
  expiresAt: number
}

const CLEANUP_INTERVAL_MS = 60_000
const MAX_STORE_ENTRIES = 5_000

const rateLimitStore = new Map<string, RateLimitEntry>()
let lastCleanupAt = 0

function cleanupExpiredEntries(now: number): void {
  for (const [key, entry] of rateLimitStore.entries()) {
    if (entry.expiresAt <= now || entry.timestamps.length === 0) {
      rateLimitStore.delete(key)
    }
  }
  lastCleanupAt = now
}

function enforceStoreCapacity(now: number): void {
  if (rateLimitStore.size < MAX_STORE_ENTRIES) return

  cleanupExpiredEntries(now)

  while (rateLimitStore.size >= MAX_STORE_ENTRIES) {
    const oldestKey = rateLimitStore.keys().next().value
    if (oldestKey === undefined) break
    rateLimitStore.delete(oldestKey)
  }
}

/**
 * Sliding-window in-memory rate limiter with periodic cleanup and bounded capacity.
 */
export function checkRateLimit(
  key: string,
  { limit, windowMs }: RateLimitOptions
): RateLimitResult {
  const now = Date.now()
  const safeLimit = Math.max(1, Math.floor(limit))
  const safeWindowMs = Math.max(1, Math.floor(windowMs))

  if (now - lastCleanupAt >= CLEANUP_INTERVAL_MS) {
    cleanupExpiredEntries(now)
  }

  const windowStart = now - safeWindowMs
  const existing = rateLimitStore.get(key)
  const activeTimestamps = existing
    ? existing.timestamps.filter((timestamp) => timestamp > windowStart)
    : []

  if (activeTimestamps.length >= safeLimit) {
    const oldestTimestamp = activeTimestamps[0]
    const resetAt = oldestTimestamp + safeWindowMs
    const retryAfterSeconds = Math.max(1, Math.ceil((resetAt - now) / 1000))

    rateLimitStore.set(key, {
      timestamps: activeTimestamps,
      expiresAt: activeTimestamps[activeTimestamps.length - 1] + safeWindowMs,
    })

    return {
      allowed: false,
      remaining: 0,
      resetAt,
      retryAfterSeconds,
    }
  }

  if (!existing) {
    enforceStoreCapacity(now)
  }

  activeTimestamps.push(now)
  const resetAt = activeTimestamps[0] + safeWindowMs

  rateLimitStore.set(key, {
    timestamps: activeTimestamps,
    expiresAt: now + safeWindowMs,
  })

  return {
    allowed: true,
    remaining: Math.max(0, safeLimit - activeTimestamps.length),
    resetAt,
    retryAfterSeconds: 0,
  }
}

export function resetRateLimitStore(): void {
  rateLimitStore.clear()
  lastCleanupAt = 0
}

/**
 * Extrai o identificador de cliente (IP) de cabeçalhos HTTP de proxy confiáveis.
 */
export function getClientIdentifier(requestHeaders?: Headers): string | null {
  if (!requestHeaders) return null

  const forwardedFor = requestHeaders.get('x-forwarded-for')
  if (forwardedFor) {
    const firstIp = forwardedFor.split(',')[0]?.trim()
    if (firstIp) return firstIp
  }

  const realIp = requestHeaders.get('x-real-ip')?.trim()
  if (realIp) return realIp

  return null
}

/**
 * Obtém o identificador do cliente em Server Actions do Next.js.
 * Retorna `null` fora do contexto de requisição HTTP (ex.: testes unitários).
 */
export async function getActionClientIdentifier(): Promise<string | null> {
  try {
    const requestHeaders = await headers()
    return getClientIdentifier(requestHeaders)
  } catch {
    return null
  }
}
