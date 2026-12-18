import fs from 'node:fs'
import path from 'node:path'
import { test, expect, type Page } from '@playwright/test'

const BASELINE_DIR = path.resolve(process.cwd(), 'docs/visual/baseline')

async function attachRuntimeMonitors(page: Page) {
  const consoleErrors: string[] = []
  const pageErrors: string[] = []

  page.on('console', (msg) => {
    if (msg.type() === 'error') {
      consoleErrors.push(msg.text())
    }
  })

  page.on('pageerror', (err) => {
    pageErrors.push(err.message)
  })

  return { consoleErrors, pageErrors }
}

async function assertNoHorizontalOverflow(page: Page, routeLabel: string) {
  const metrics = await page.evaluate(() => ({
    scrollWidth: document.documentElement.scrollWidth,
    innerWidth: window.innerWidth,
  }))
  expect(
    metrics.scrollWidth,
    `Overflow horizontal detectado em ${routeLabel}: scrollWidth=${metrics.scrollWidth} > innerWidth=${metrics.innerWidth}`
  ).toBeLessThanOrEqual(metrics.innerWidth)
}

async function waitForPageReady(page: Page) {
  await page.waitForLoadState('domcontentloaded')
  await page.waitForLoadState('load')
  await page.evaluate(async () => {
    await document.fonts.ready
    const step = Math.max(window.innerHeight, 600)
    const maxY = document.documentElement.scrollHeight
    for (let y = 0; y <= maxY; y += step) {
      window.scrollTo({ top: y, behavior: 'instant' })
      await new Promise((r) => window.setTimeout(r, 80))
    }
    window.scrollTo({ top: 0, behavior: 'instant' })
    await new Promise((r) => window.setTimeout(r, 250))
    await Promise.all(
      Array.from(document.querySelectorAll('img')).map((img) => {
        if (img.complete && img.naturalWidth > 0) return Promise.resolve()
        return new Promise<void>((resolve) => {
          const timer = window.setTimeout(resolve, 6000)
          const done = () => {
            window.clearTimeout(timer)
            resolve()
          }
          img.addEventListener('load', done, { once: true })
          img.addEventListener('error', done, { once: true })
        })
      })
    )
  })
}

test.describe('S0.2 — Baseline Visual e Saúde de Runtime', () => {
  test.beforeAll(() => {
    fs.mkdirSync(BASELINE_DIR, { recursive: true })
  })

  test('captura screenshots de referência e valida console/overflow em rotas críticas', async ({ page }, testInfo) => {
    test.setTimeout(150_000)

    const deviceLabel = testInfo.project.name.includes('mobile') ? 'mobile' : 'desktop'
    const { consoleErrors, pageErrors } = await attachRuntimeMonitors(page)

    // 1. Home (/)
    await page.goto('/')
    await waitForPageReady(page)
    await assertNoHorizontalOverflow(page, `/ (${deviceLabel})`)
    await page.screenshot({
      path: path.join(BASELINE_DIR, `home-${deviceLabel}.png`),
      fullPage: true,
      caret: 'initial',
    })

    // 2. PDP (/produto/[slug]) descoberta dinamicamente no DOM da Home
    const firstProductHref = await page
      .locator('a[href^="/produto/"]')
      .first()
      .getAttribute('href')

    if (firstProductHref) {
      await page.goto(firstProductHref)
      await waitForPageReady(page)
      await assertNoHorizontalOverflow(page, `${firstProductHref} (${deviceLabel})`)
      await page.screenshot({
        path: path.join(BASELINE_DIR, `produto-${deviceLabel}.png`),
        fullPage: true,
        caret: 'initial',
      })

      // Seleciona um tamanho disponível (na grade .flex-wrap, evitando os botões de modal no cabeçalho de #size-selector)
      const availableSizeBtn = page
        .locator('#size-selector div.flex-wrap button:not([disabled])')
        .first()
      if ((await availableSizeBtn.count()) > 0) {
        await availableSizeBtn.click()
        await page.getByRole('button', { name: /Adicionar à Sacola/i }).click()
      }
    }

    // 3. Checkout (/checkout)
    await page.goto('/checkout')
    await waitForPageReady(page)
    await assertNoHorizontalOverflow(page, `/checkout (${deviceLabel})`)
    await page.screenshot({
      path: path.join(BASELINE_DIR, `checkout-${deviceLabel}.png`),
      fullPage: true,
      caret: 'initial',
    })

    // 4. Rastreio (/rastreio)
    await page.goto('/rastreio')
    await waitForPageReady(page)
    await assertNoHorizontalOverflow(page, `/rastreio (${deviceLabel})`)
    await page.screenshot({
      path: path.join(BASELINE_DIR, `rastreio-${deviceLabel}.png`),
      fullPage: true,
      caret: 'initial',
    })

    // 5. Admin Login (/admin/login)
    await page.goto('/admin/login')
    await waitForPageReady(page)
    await assertNoHorizontalOverflow(page, `/admin/login (${deviceLabel})`)
    await page.screenshot({
      path: path.join(BASELINE_DIR, `admin-login-${deviceLabel}.png`),
      fullPage: true,
      caret: 'initial',
    })

    expect(pageErrors, `Erros de página não tratados (${deviceLabel}): ${pageErrors.join(' | ')}`).toEqual([])
    expect(consoleErrors, `Erros no console (${deviceLabel}): ${consoleErrors.join(' | ')}`).toEqual([])
  })
})
