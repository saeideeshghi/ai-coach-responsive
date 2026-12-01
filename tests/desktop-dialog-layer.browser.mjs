import assert from 'node:assert/strict'
import { chromium, firefox } from 'playwright'
import { preview } from 'vite'

const server = await preview({ preview: { host: '127.0.0.1', port: 0 } })
const origin = `http://127.0.0.1:${server.httpServer.address().port}`
try {
  for (const engine of [chromium, firefox]) {
    const browser = await engine.launch(engine === chromium ? { channel: 'msedge' } : {})
    try {
      for (const width of [768, 1672]) {
        const page = await browser.newPage({ viewport: { width, height: 941 }, reducedMotion: 'reduce' })
        await page.addInitScript(() => sessionStorage.setItem('raya-demo-package-order', JSON.stringify({ id: 'layer', status: 'unknown', outcome: 'unknown' })))
        await page.goto(origin + '/orders/layer')
        const modal = page.getByRole('dialog', { name: 'نتیجهٔ پرداخت هنوز مشخص نیست' })
        await modal.waitFor()
        const headerIsClickable = await page.getByRole('button', { name: 'اعلان‌ها', exact: true }).evaluate(button => {
          const rect = button.getBoundingClientRect()
          const hit = document.elementFromPoint(rect.x + rect.width / 2, rect.y + rect.height / 2)
          return button.contains(hit)
        })
        assert.equal(headerIsClickable, false, 'modal backdrop covers workspace header controls')
        for (let index = 0; index < 8; index++) {
          await page.keyboard.press('Tab')
          assert.ok(await modal.evaluate(dialog => dialog.contains(document.activeElement)), 'focus stays in payment modal')
        }
        await page.keyboard.press('Escape')
        await page.waitForURL('**/checkout')
        await page.getByRole('button', { name: 'اعلان‌ها', exact: true }).click()
        await page.waitForURL('**/notifications')
        await page.close()
      }
      console.log(engine.name(), 'desktop dialog layering, keyboard loop and header restoration passed')
    } finally { await browser.close() }
  }
} finally { await server.close() }
