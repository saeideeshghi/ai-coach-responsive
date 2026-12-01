import assert from 'node:assert/strict'
import { chromium, firefox } from 'playwright'
import { preview } from 'vite'

const server = await preview({ preview: { host: '127.0.0.1', port: 0 } })
const origin = `http://127.0.0.1:${server.httpServer.address().port}`
const lessons = [
  'performance-standards', 'organizational-structure', 'role-agreements', 'growth-meetings',
  'working-relationships', 'company-meeting', 'systemize-operations', 'operations-guide', 'document-processes',
]

try {
  for (const engine of [chromium, firefox]) {
    const browser = await engine.launch(engine === chromium ? { channel: 'msedge' } : {})
    try {
      for (const width of [390, 1672]) {
        const page = await browser.newPage({ viewport: { width, height: 941 }, reducedMotion: 'reduce' })
        await page.goto(origin + '/history')
        await page.evaluate(ids => {
          sessionStorage.setItem('raya-demo-package-order', JSON.stringify({
            id: 'history-summary', status: 'paid', outcome: 'paid', readyAt: Date.now() - 1,
          }))
          for (const id of ids) {
            sessionStorage.setItem('raya-lesson:business-management:' + id, JSON.stringify({
              seconds: 5, completed: true, completedAt: Date.now(),
            }))
          }
        }, lessons)
        await page.reload()
        await page.getByRole('button', { name: 'خلاصهٔ گفت‌وگو' }).click()
        await page.waitForURL('**/summary')
        await page.getByRole('heading', { name: 'جمع‌بندی جلسهٔ رایگان' }).waitFor()
        await page.goBack()
        await page.getByRole('button', { name: 'خلاصهٔ گفت‌وگو' }).waitFor()
        await page.goto(origin + '/courses/business-management/lessons/performance-standards')
        await page.evaluate(() => sessionStorage.removeItem('raya-demo-package-order'))
        await page.reload()
        await page.getByRole('heading', { name: 'شناسایی و تعیین استانداردهای عملکرد', exact: true }).waitFor()
        assert.equal(await page.locator('video').count(), 0, 'unpaid lesson exposes no playable media')
        await page.getByRole('button', { name: 'مشاهدهٔ بسته', exact: true }).click()
        await page.waitForURL('**/program/package')
        await page.close()
        console.log(engine.name(), width, 'history summary, browser return and locked lesson passed')
      }
    } finally { await browser.close() }
  }
} finally { await server.close() }
