import fs from 'node:fs'
import path from 'node:path'
import AxeBuilder from '@axe-core/playwright'
import { test, expect, type Page } from '@playwright/test'

const BASELINE_DIR = path.resolve(process.cwd(), 'docs/visual/baseline')
const AXE_TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']

interface AxeSummaryEntry {
  route: string
  viewport: string
  violationCount: number
  violations: Array<{
    id: string
    impact: string | null | undefined
    description: string
    nodesCount: number
    targets: string[]
  }>
}

async function runAxeAudit(page: Page, route: string, viewport: string): Promise<AxeSummaryEntry> {
  const results = await new AxeBuilder({ page }).withTags(AXE_TAGS).analyze()
  return {
    route,
    viewport,
    violationCount: results.violations.length,
    violations: results.violations.map((v) => ({
      id: v.id,
      impact: v.impact,
      description: v.description,
      nodesCount: v.nodes.length,
      targets: v.nodes.slice(0, 5).map((n) => n.target.join(' ')),
    })),
  }
}

test.describe('S0.7 — Jornada Crítica Vitrine -> Sacola -> Checkout & Varredura Axe', () => {
  test('percorre Vitrine -> PDP -> Sacola -> Checkout (mockando borda InfinitePay) e registra baseline WCAG 2.2 AA', async ({ page }, testInfo) => {
    test.setTimeout(120_000)

    const viewportLabel = testInfo.project.name.includes('mobile') ? 'mobile' : 'desktop'
    const axeSummaries: AxeSummaryEntry[] = []

    // Intercepta ViaCEP para determinismo offline/CI
    await page.route('https://viacep.com.br/ws/**', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          cep: '22041-001',
          logradouro: 'Avenida Atlântica',
          complemento: '',
          bairro: 'Copacabana',
          localidade: 'Rio de Janeiro',
          uf: 'RJ',
          ibge: '3304557',
          gia: '',
          ddd: '21',
          siafi: '6001',
        }),
      })
    })

    // Intercepta a borda externa da InfinitePay (/links) para não navegar para gateway real
    let infinitePayRedirectRequested = false
    await page.route('https://api.checkout.infinitepay.io/links**', async (route) => {
      infinitePayRedirectRequested = true
      await route.fulfill({
        status: 200,
        contentType: 'text/html',
        body: '<html><body><h1>InfinitePay Mock Gateway</h1></body></html>',
      })
    })

    // Intercepta apenas o submit da Server Action createOrder (evita gravar pedidos fictícios no Supabase)
    await page.route('**/checkout', async (route) => {
      const req = route.request()
      const headers = req.headers()
      const postData = req.postData() || ''
      if (req.method() === 'POST' && headers['next-action'] && postData.includes('termsAccepted')) {
        const flightBody =
          '0:{"a":"$@1","f":"","b":"development"}\n' +
          '1:{"success":true,"orderNumber":"UA-E2E0001","orderId":"ord_e2e_mock","redirectUrl":"https://api.checkout.infinitepay.io/links/e2e-mock"}\n'
        await route.fulfill({
          status: 200,
          headers: {
            'content-type': 'text/x-component; charset=utf-8',
          },
          body: flightBody,
        })
        return
      }
      await route.continue()
    })

    // 1. Vitrine (/)
    await page.goto('/')
    await page.waitForLoadState('load')
    axeSummaries.push(await runAxeAudit(page, '/', viewportLabel))

    const firstProductLink = page.locator('a[href^="/produto/"]').first()
    await expect(firstProductLink).toBeVisible()
    const productHref = await firstProductLink.getAttribute('href')
    expect(productHref).toBeTruthy()
    await firstProductLink.click()

    // 2. PDP (/produto/[slug])
    await page.waitForURL('**/produto/**')
    await page.waitForLoadState('load')
    await expect(page.locator('h1')).toBeVisible()
    axeSummaries.push(await runAxeAudit(page, productHref || '/produto/[slug]', viewportLabel))

    const availableSizeBtn = page
      .locator('#size-selector div.flex-wrap button:not([disabled])')
      .first()
    await expect(availableSizeBtn).toBeVisible()
    await availableSizeBtn.click()

    await page.getByRole('button', { name: /Adicionar à Sacola/i }).click()

    // 3. Sacola (CartDrawer)
    const drawerHeading = page.getByRole('heading', { name: /Sua Sacola/i })
    await expect(drawerHeading).toBeVisible()
    const checkoutLink = page.locator('a[href="/checkout"]').first()
    await expect(checkoutLink).toBeVisible()
    await checkoutLink.click()

    // 4. Checkout (/checkout)
    await page.waitForURL('**/checkout')
    await page.waitForLoadState('load')
    await expect(page.getByRole('heading', { name: /Dados Pessoais/i })).toBeVisible()
    axeSummaries.push(await runAxeAudit(page, '/checkout', viewportLabel))

    // Preenchimento dos dados do cliente
    await page.getByPlaceholder('Digite seu nome completo').fill('Maria Azevedo Teste')
    await page.getByPlaceholder('seu@email.com').fill('maria.e2e@useazevedo.com')

    const cpfInput = page.getByPlaceholder('000.000.000-00')
    await cpfInput.fill('52998224725')
    await expect(cpfInput).toHaveValue('529.982.247-25')

    const phoneInput = page.getByPlaceholder('(00) 00000-0000')
    await phoneInput.fill('21999998888')
    await expect(phoneInput).toHaveValue('(21) 99999-8888')

    // CEP + autofill ViaCEP
    const cepInput = page.getByPlaceholder('00000-000', { exact: true })
    await cepInput.fill('22041001')
    const streetInput = page.locator('input[name="address.street"]')
    await expect(streetInput).toHaveValue('Avenida Atlântica', { timeout: 10_000 })
    await expect(page.locator('input[name="address.state"]')).toHaveValue('RJ')

    await page.locator('input[name="address.number"]').fill('1000')

    // Seleção de frete (CORREIOS_PAC)
    const pacRadio = page.locator('input[type="radio"][value="CORREIOS_PAC"]')
    await expect(pacRadio).toBeVisible()
    await pacRadio.check()

    // Validação de cupom (chamada read-only real à Server Action validateCoupon)
    await page.getByPlaceholder('Insira seu código').fill('CUPOMTESTE')
    await page.getByRole('button', { name: 'Aplicar' }).click()
    await expect(page.getByText(/Cupom inválido ou inexistente/i)).toBeVisible({ timeout: 10_000 })

    // Aceite de Política de Trocas e submissão
    await page.locator('input[name="termsAccepted"]').check()
    const submitBtn = page.getByRole('button', { name: /Finalizar Compra Segura/i })
    await expect(submitBtn).toBeEnabled()
    await submitBtn.click()

    // Confirma que a borda externa da InfinitePay foi acionada após o redirecionamento
    await page.waitForURL('https://api.checkout.infinitepay.io/links/**', { timeout: 15_000 })
    expect(infinitePayRedirectRequested).toBe(true)

    // 5. Varredura Axe nas rotas secundárias (/rastreio e /admin/login)
    await page.goto('/rastreio')
    await page.waitForLoadState('load')
    axeSummaries.push(await runAxeAudit(page, '/rastreio', viewportLabel))

    await page.goto('/admin/login')
    await page.waitForLoadState('load')
    axeSummaries.push(await runAxeAudit(page, '/admin/login', viewportLabel))

    // Salva relatório baseline de acessibilidade (S0.7) sem bloquear a Sprint 0 por dívida pré-existente em src/
    fs.mkdirSync(BASELINE_DIR, { recursive: true })
    fs.writeFileSync(
      path.join(BASELINE_DIR, `axe-baseline-${viewportLabel}.json`),
      JSON.stringify(axeSummaries, null, 2),
      'utf8'
    )

    console.log(
      `[AXE BASELINE ${viewportLabel}] ` +
        axeSummaries.map((s) => `${s.route}=${s.violationCount} violations`).join(' | ')
    )
    expect(axeSummaries.length).toBe(5)

    for (const summary of axeSummaries) {
      expect(
        summary.violations,
        `Violações WCAG 2.2 AA em ${summary.route} (${summary.viewport}): ${JSON.stringify(summary.violations)}`
      ).toEqual([])
    }
  })
})
