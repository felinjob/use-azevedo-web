# Guia de Variáveis de Ambiente — Use Azevedo Web

> **Segurança:** Este arquivo é um **modelo sem segredos**. Nunca commite valores reais de chaves privadas no repositório. Ao configurar outra máquina, crie um arquivo `.env.local` na raiz do projeto e preencha com os valores abaixo (copiando do seu `.env.local` original ou dos respectivos painéis).

## 1. Banco de Dados (Supabase PostgreSQL + Prisma)

```env
# Connection pooling (PgBouncer) — usado em runtime pela aplicação
DATABASE_URL="postgresql://postgres.[PROJECT-REF]:[PASSWORD]@aws-0-[REGION].pooler.supabase.com:6543/postgres?pgbouncer=true"

# Conexão direta — usada pelo Prisma CLI (migrations / introspection)
DIRECT_URL="postgresql://postgres.[PROJECT-REF]:[PASSWORD]@aws-0-[REGION].pooler.supabase.com:5432/postgres"
```

## 2. Supabase Auth & Storage

```env
NEXT_PUBLIC_SUPABASE_URL="https://[PROJECT-REF].supabase.co"
NEXT_PUBLIC_SUPABASE_ANON_KEY="[SUA-ANON-KEY]"

# Apenas servidor (nunca expor no cliente / NEXT_PUBLIC_*)
SUPABASE_SERVICE_ROLE_KEY="[SUA-SERVICE-ROLE-KEY]"
```

## 3. Pagamentos (InfinitePay)

```env
INFINITEPAY_HANDLE="useazevedo"
INFINITEPAY_API_URL="https://api.checkout.infinitepay.io"

# Segredo HMAC-SHA256 para validar webhooks em /api/webhooks/infinitepay
INFINITEPAY_WEBHOOK_SECRET="[SEU-WEBHOOK-SECRET]"
```

## 4. URL Base da Aplicação

```env
# Em desenvolvimento local:
NEXT_PUBLIC_SITE_URL="http://localhost:3000"
```

## 5. Passos Rápidos na Nova Máquina

1. `git clone https://github.com/felinjob/use-azevedo-web.git`
2. `git checkout refatorando-v1`
3. `npm install`
4. Crie o `.env.local` na raiz com as chaves acima
5. `npx prisma generate`
6. `npm run dev`
