import assert from 'node:assert/strict'
import { chromium, firefox } from 'playwright'
import { preview } from 'vite'

const server = await preview({ preview: { host: '127.0.0.1', port: 0 } })
const origin = `http://127.0.0.1:${server.httpServer.address().port}`
const cases = [
  [undefined, '/followup/systems', 'بازگشت به اقدام جاری', '/followup'],
  ['one-system', '/followup/systems', 'بازگشت به برنامه', '/home'],
  ['complete', '/followup', 'مشاهدهٔ گزارش نهایی', '/reports/final'],
]

try {
  for (const engine of [chromium, firefox]) {
    const browser = await engine.launch(engine === chromium ? { channel: 'msedge' } : {})
    try {
      for (const [width, height] of [[390, 844], [600, 540], [768, 600], [1024, 600], [1280, 595], [1672, 941]]) {
        for (const [scenario, route, label, destination] of cases) {
          const page = await browser.newPage({ viewport: { width, height }, reducedMotion: 'reduce' })
          await page.addInitScript(scenario => {
            sessionStorage.setItem('raya-demo-package-order', JSON.stringify({
              id: 'progress-layout', status: 'paid', outcome: 'paid', readyAt: Date.now() - 1,
            }))
            if (scenario) sessionStorage.setItem('raya-program-scenario', scenario)
          }, scenario)
          await page.goto(origin + route)
          await page.evaluate(() => document.fonts.ready)
          assert.equal(await page.getByRole('list', { name: 'وضعیت هفت سیستم' }).getByRole('listitem').count(), 7)
          const button = page.getByRole('button', { name: label, exact: true })
          await button.waitFor()
          const bounds = await button.boundingBox()
          assert.ok(bounds.y >= 0 && bounds.y + bounds.height <= height + 1, `${width}×${height} ${label} stays reachable`)
          assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth && document.documentElement.scrollHeight <= innerHeight + 1))
          await button.click()
          await page.waitForURL(url => url.pathname === destination)
          await page.close()
        }
        console.log(engine.name(), width, height, 'three program states retain visible primary navigation')
      }
    } finally { await browser.close() }
  }
} finally { await server.close() }
