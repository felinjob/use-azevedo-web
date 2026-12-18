-- =============================================================================
-- Use Azevedo Web — Supabase Row Level Security (RLS) Hardening Script (S6.2)
-- =============================================================================
-- Objetivo:
--   Bloquear 100% do acesso direto via Supabase Data API (PostgREST) pelos roles
--   públicos `anon` e `authenticated` em TODAS as 10 tabelas do schema `public`,
--   mantendo o funcionamento normal do backend Next.js via Prisma (server-side).
--
-- Decisão Arquitetural: ENABLE ROW LEVEL SECURITY vs FORCE ROW LEVEL SECURITY
--   - No Supabase, o Prisma conecta via PgBouncer/Postgres usando o role dono das
--     tabelas (`postgres`), enquanto clientes administrativos server-side usam
--     `service_role` (ambos com `BYPASSRLS` no Supabase).
--   - `ENABLE ROW LEVEL SECURITY` ativa o RLS para `anon` e `authenticated` (que
--     NÃO possuem `BYPASSRLS`), sem risco de auto-bloqueio do Prisma caso o role
--     de conexão perca `BYPASSRLS` ou seja o table owner sem policy dedicada.
--   - `FORCE ROW LEVEL SECURITY` submeteria até mesmo o table owner (Prisma) às
--     políticas de deny-all caso o role de conexão não tenha `BYPASSRLS`, podendo
--     derrubar Server Components, Server Actions e Webhooks em produção.
--   - Portanto, combinamos defesa em profundidade em 3 camadas:
--       1. `ENABLE ROW LEVEL SECURITY` em todas as 10 tabelas do schema `public`.
--       2. `REVOKE ALL ON TABLE ... FROM anon, authenticated;` (bloqueio na camada
--          de privilégios SQL antes mesmo da avaliação de RLS).
--       3. Política explícita idempotente `deny_all_anon_authenticated`
--          (`USING (false) WITH CHECK (false)`) para auditoria clara no
--          `pg_policies` e no Supabase Security Advisor.
--
-- Idempotência:
--   Este script pode ser executado múltiplas vezes com segurança no SQL Editor do
--   Supabase ou via `psql` conectado em `DIRECT_URL`.
-- =============================================================================

BEGIN;

-- 1. Category
ALTER TABLE public."Category" ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE public."Category" FROM anon, authenticated;
DROP POLICY IF EXISTS "deny_all_anon_authenticated" ON public."Category";
CREATE POLICY "deny_all_anon_authenticated"
  ON public."Category"
  FOR ALL
  TO anon, authenticated
  USING (false)
  WITH CHECK (false);

-- 2. Product
ALTER TABLE public."Product" ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE public."Product" FROM anon, authenticated;
DROP POLICY IF EXISTS "deny_all_anon_authenticated" ON public."Product";
CREATE POLICY "deny_all_anon_authenticated"
  ON public."Product"
  FOR ALL
  TO anon, authenticated
  USING (false)
  WITH CHECK (false);

-- 3. ProductVariant
ALTER TABLE public."ProductVariant" ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE public."ProductVariant" FROM anon, authenticated;
DROP POLICY IF EXISTS "deny_all_anon_authenticated" ON public."ProductVariant";
CREATE POLICY "deny_all_anon_authenticated"
  ON public."ProductVariant"
  FOR ALL
  TO anon, authenticated
  USING (false)
  WITH CHECK (false);

-- 4. Customer (PII crítico: CPF, e-mail, telefone, nome)
ALTER TABLE public."Customer" ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE public."Customer" FROM anon, authenticated;
DROP POLICY IF EXISTS "deny_all_anon_authenticated" ON public."Customer";
CREATE POLICY "deny_all_anon_authenticated"
  ON public."Customer"
  FOR ALL
  TO anon, authenticated
  USING (false)
  WITH CHECK (false);

-- 5. Address (PII crítico: endereço residencial completo)
ALTER TABLE public."Address" ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE public."Address" FROM anon, authenticated;
DROP POLICY IF EXISTS "deny_all_anon_authenticated" ON public."Address";
CREATE POLICY "deny_all_anon_authenticated"
  ON public."Address"
  FOR ALL
  TO anon, authenticated
  USING (false)
  WITH CHECK (false);

-- 6. Order (Dados financeiros e vínculo de cliente/endereço)
ALTER TABLE public."Order" ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE public."Order" FROM anon, authenticated;
DROP POLICY IF EXISTS "deny_all_anon_authenticated" ON public."Order";
CREATE POLICY "deny_all_anon_authenticated"
  ON public."Order"
  FOR ALL
  TO anon, authenticated
  USING (false)
  WITH CHECK (false);

-- 7. OrderItem
ALTER TABLE public."OrderItem" ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE public."OrderItem" FROM anon, authenticated;
DROP POLICY IF EXISTS "deny_all_anon_authenticated" ON public."OrderItem";
CREATE POLICY "deny_all_anon_authenticated"
  ON public."OrderItem"
  FOR ALL
  TO anon, authenticated
  USING (false)
  WITH CHECK (false);

-- 8. Payment (Dados de transação, metadata do gateway, PIX)
ALTER TABLE public."Payment" ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE public."Payment" FROM anon, authenticated;
DROP POLICY IF EXISTS "deny_all_anon_authenticated" ON public."Payment";
CREATE POLICY "deny_all_anon_authenticated"
  ON public."Payment"
  FOR ALL
  TO anon, authenticated
  USING (false)
  WITH CHECK (false);

-- 9. Coupon (Regras de desconto e contadores de uso)
ALTER TABLE public."Coupon" ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE public."Coupon" FROM anon, authenticated;
DROP POLICY IF EXISTS "deny_all_anon_authenticated" ON public."Coupon";
CREATE POLICY "deny_all_anon_authenticated"
  ON public."Coupon"
  FOR ALL
  TO anon, authenticated
  USING (false)
  WITH CHECK (false);

-- 10. BannerHighlight
ALTER TABLE public."BannerHighlight" ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE public."BannerHighlight" FROM anon, authenticated;
DROP POLICY IF EXISTS "deny_all_anon_authenticated" ON public."BannerHighlight";
CREATE POLICY "deny_all_anon_authenticated"
  ON public."BannerHighlight"
  FOR ALL
  TO anon, authenticated
  USING (false)
  WITH CHECK (false);

COMMIT;

-- =============================================================================
-- Queries de Verificação Pós-Aplicação
-- =============================================================================

-- 1. Confirmar RLS habilitado (`rowsecurity = true`) nas 10 tabelas:
SELECT
  schemaname,
  tablename,
  rowsecurity
FROM pg_tables
WHERE schemaname = 'public'
  AND tablename IN (
    'Category',
    'Product',
    'ProductVariant',
    'Customer',
    'Address',
    'Order',
    'OrderItem',
    'Payment',
    'Coupon',
    'BannerHighlight'
  )
ORDER BY tablename;

-- 2. Confirmar políticas explícitas de deny-all em `pg_policies`:
SELECT
  schemaname,
  tablename,
  policyname,
  permissive,
  roles,
  cmd,
  qual,
  with_check
FROM pg_policies
WHERE schemaname = 'public'
  AND tablename IN (
    'Category',
    'Product',
    'ProductVariant',
    'Customer',
    'Address',
    'Order',
    'OrderItem',
    'Payment',
    'Coupon',
    'BannerHighlight'
  )
ORDER BY tablename, policyname;

-- 3. Confirmar ausência de privilégios concedidos a `anon` e `authenticated`:
SELECT
  grantee,
  table_schema,
  table_name,
  privilege_type
FROM information_schema.role_table_grants
WHERE table_schema = 'public'
  AND grantee IN ('anon', 'authenticated')
  AND table_name IN (
    'Category',
    'Product',
    'ProductVariant',
    'Customer',
    'Address',
    'Order',
    'OrderItem',
    'Payment',
    'Coupon',
    'BannerHighlight'
  )
ORDER BY table_name, grantee, privilege_type;
