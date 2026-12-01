import assert from 'node:assert/strict'
import { chromium, firefox } from 'playwright'
import { preview } from 'vite'

const server = await preview({ preview: { host: '127.0.0.1', port: 0 } })
const origin = `http://127.0.0.1:${server.httpServer.address().port}`
try {
  for (const engine of [chromium, firefox]) {
    const browser = await engine.launch(engine === chromium ? { channel: 'msedge' } : {})
    try {
      for (const width of [390, 1672]) {
        const page = await browser.newPage({ viewport: { width, height: 941 }, reducedMotion: 'reduce' })
        await page.addInitScript(() => {
          sessionStorage.setItem('raya-demo-package-order', JSON.stringify({ id: 'replay', status: 'paid', outcome: 'paid', readyAt: 0 }))
          for (const id of ['performance-standards', 'organizational-structure', 'role-agreements', 'growth-meetings', 'working-relationships', 'company-meeting', 'systemize-operations', 'operations-guide', 'document-processes']) {
            sessionStorage.setItem('raya-lesson:business-management:' + id, JSON.stringify({ completed: true, seconds: 30 }))
          }
        })
        await page.goto(origin + '/history')
        await page.getByRole('button', { name: 'بازپخش درس', exact: true }).click()
        await page.waitForURL('**/lessons/performance-standards')
        await page.getByRole('button', { name: 'بازگشت', exact: true }).click()
        await page.waitForURL('**/history', { timeout: 5000 })
        assert.equal(new URL(page.url()).pathname, '/history', 'replay returns to its history entry point')
        await page.goto(origin + '/courses/business-management/lessons/performance-standards')
        await page.getByRole('button', { name: 'بازگشت', exact: true }).click()
        await page.waitForURL('**/courses')
        await page.close()
      }
      console.log(engine.name(), 'history replay return and direct lesson fallback passed')
    } finally { await browser.close() }
  }
} finally { await server.close() }
