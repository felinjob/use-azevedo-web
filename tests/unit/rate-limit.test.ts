import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import {
  checkRateLimit,
  getActionClientIdentifier,
  getClientIdentifier,
  resetRateLimitStore,
} from '@/lib/security/rate-limit'

describe('rate-limit (S6.2)', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date('2026-06-01T12:00:00.000Z'))
    resetRateLimitStore()
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('permite requisições dentro do limite e decrementa remaining', () => {
    const first = checkRateLimit('ip:1.1.1.1', { limit: 3, windowMs: 60_000 })
    const second = checkRateLimit('ip:1.1.1.1', { limit: 3, windowMs: 60_000 })
    const third = checkRateLimit('ip:1.1.1.1', { limit: 3, windowMs: 60_000 })

    expect(first).toMatchObject({ allowed: true, remaining: 2, retryAfterSeconds: 0 })
    expect(second).toMatchObject({ allowed: true, remaining: 1, retryAfterSeconds: 0 })
    expect(third).toMatchObject({ allowed: true, remaining: 0, retryAfterSeconds: 0 })
  })

  it('bloqueia quando o limite é excedido e calcula retryAfterSeconds', () => {
    checkRateLimit('ip:2.2.2.2', { limit: 2, windowMs: 10_000 })
    vi.advanceTimersByTime(2_000)
    checkRateLimit('ip:2.2.2.2', { limit: 2, windowMs: 10_000 })

    const blocked = checkRateLimit('ip:2.2.2.2', { limit: 2, windowMs: 10_000 })

    expect(blocked.allowed).toBe(false)
    expect(blocked.remaining).toBe(0)
    expect(blocked.retryAfterSeconds).toBe(8)
    expect(blocked.resetAt).toBe(new Date('2026-06-01T12:00:10.000Z').getTime())
  })

  it('libera novas requisições após a janela deslizante expirar', () => {
    checkRateLimit('ip:3.3.3.3', { limit: 2, windowMs: 10_000 })
    vi.advanceTimersByTime(3_000)
    checkRateLimit('ip:3.3.3.3', { limit: 2, windowMs: 10_000 })

    expect(checkRateLimit('ip:3.3.3.3', { limit: 2, windowMs: 10_000 }).allowed).toBe(false)

    // Avança além dos 10s da primeira requisição (3s + 7.001s = 10.001s)
    vi.advanceTimersByTime(7_001)
    const allowedAgain = checkRateLimit('ip:3.3.3.3', { limit: 2, windowMs: 10_000 })
    expect(allowedAgain.allowed).toBe(true)
    expect(allowedAgain.remaining).toBe(0)
  })

  it('isola contadores entre chaves distintas', () => {
    checkRateLimit('route-a:10.0.0.1', { limit: 1, windowMs: 60_000 })
    const blockedA = checkRateLimit('route-a:10.0.0.1', { limit: 1, windowMs: 60_000 })
    const allowedB = checkRateLimit('route-a:10.0.0.2', { limit: 1, windowMs: 60_000 })
    const allowedOtherRoute = checkRateLimit('route-b:10.0.0.1', { limit: 1, windowMs: 60_000 })

    expect(blockedA.allowed).toBe(false)
    expect(allowedB.allowed).toBe(true)
    expect(allowedOtherRoute.allowed).toBe(true)
  })

  it('executa limpeza periódica de entradas expiradas e suporta resetRateLimitStore', () => {
    checkRateLimit('stale:1', { limit: 1, windowMs: 1_000 })
    expect(checkRateLimit('stale:1', { limit: 1, windowMs: 1_000 }).allowed).toBe(false)

    // Avança além do intervalo de limpeza (60s)
    vi.advanceTimersByTime(65_000)
    const afterCleanup = checkRateLimit('stale:1', { limit: 1, windowMs: 1_000 })
    expect(afterCleanup.allowed).toBe(true)

    expect(checkRateLimit('stale:1', { limit: 1, windowMs: 1_000 }).allowed).toBe(false)
    resetRateLimitStore()
    expect(checkRateLimit('stale:1', { limit: 1, windowMs: 1_000 }).allowed).toBe(true)
  })

  it('extrai primeiro IP de x-forwarded-for e faz fallback para x-real-ip', () => {
    const forwardedHeaders = new Headers({
      'x-forwarded-for': ' 203.0.113.10, 10.0.0.1 ',
      'x-real-ip': '198.51.100.2',
    })
    expect(getClientIdentifier(forwardedHeaders)).toBe('203.0.113.10')

    const realIpHeaders = new Headers({ 'x-real-ip': ' 198.51.100.2 ' })
    expect(getClientIdentifier(realIpHeaders)).toBe('198.51.100.2')

    expect(getClientIdentifier(new Headers())).toBeNull()
    expect(getClientIdentifier(undefined)).toBeNull()
  })

  it('retorna null em getActionClientIdentifier fora do contexto de requisição Next.js', async () => {
    expect(await getActionClientIdentifier()).toBeNull()
  })
})
