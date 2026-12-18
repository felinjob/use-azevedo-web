import { PrismaClient } from '@prisma/client'

/**
 * Configuração Prisma + Supabase PostgreSQL:
 * - `DATABASE_URL`: pooler PgBouncer (porta 6543, transaction mode) para tráfego de runtime.
 *   Deve incluir `?pgbouncer=true` para desabilitar prepared statements incompatíveis.
 * - `DIRECT_URL`: conexão direta PostgreSQL (porta 5432), usada apenas pelo Prisma CLI em migrações.
 */
function resolveRuntimeDatabaseUrl(): string | undefined {
  const databaseUrl = process.env.DATABASE_URL
  if (!databaseUrl) return undefined

  try {
    const parsed = new URL(databaseUrl)
    const isSupabasePoolerPort = parsed.port === '6543'
    const hasPgBouncerFlag = parsed.searchParams.get('pgbouncer') === 'true'

    if (isSupabasePoolerPort && !hasPgBouncerFlag) {
      console.warn(
        '[prisma] DATABASE_URL usa a porta 6543 (PgBouncer Supabase) sem "pgbouncer=true". ' +
          'Configure "?pgbouncer=true" em DATABASE_URL para runtime e mantenha DIRECT_URL (porta 5432) para migrações.'
      )
      return databaseUrl
    }

    if (isSupabasePoolerPort && hasPgBouncerFlag) {
      const currentLimit = Number(parsed.searchParams.get('connection_limit') || 0)
      if (!Number.isFinite(currentLimit) || currentLimit < 10) {
        parsed.searchParams.set('connection_limit', '10')
      }
      const currentTimeout = Number(parsed.searchParams.get('pool_timeout') || 0)
      if (!Number.isFinite(currentTimeout) || currentTimeout < 20) {
        parsed.searchParams.set('pool_timeout', '20')
      }
      return parsed.toString()
    }
  } catch {
    // Não bloqueia inicialização caso DATABASE_URL não seja uma URL padrão em ambiente de teste/build.
  }

  return databaseUrl
}

const prismaClientSingleton = () => {
  const runtimeUrl = resolveRuntimeDatabaseUrl()

  return new PrismaClient({
    ...(runtimeUrl ? { datasources: { db: { url: runtimeUrl } } } : {}),
    log: process.env.NODE_ENV === 'production' ? ['error'] : ['warn', 'error'],
  })
}

declare const globalThis: {
  prismaGlobal: ReturnType<typeof prismaClientSingleton>
} & typeof global

const prisma = globalThis.prismaGlobal ?? prismaClientSingleton()

export default prisma

if (process.env.NODE_ENV !== 'production') globalThis.prismaGlobal = prisma
