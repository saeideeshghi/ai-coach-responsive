import assert from 'node:assert/strict'
import { chromium, firefox } from 'playwright'
import { preview } from 'vite'

const server = await preview({ preview: { host: '127.0.0.1', port: 0 } })
const origin = `http://127.0.0.1:${server.httpServer.address().port}`
const routes = ['/home', '/courses', '/followup', '/program/package', '/checkout', '/history', '/account', '/sessions/calendar', '/orders/rail/receipt']
try {
  for (const engine of [chromium, firefox]) {
    const browser = await engine.launch(engine === chromium ? { channel: 'msedge' } : {})
    try {
      for (const [width, height] of [[1904, 870], [1672, 941], [1355, 600], [1280, 595]]) {
        const page = await browser.newPage({ viewport: { width, height }, reducedMotion: 'reduce' })
        await page.addInitScript(() => sessionStorage.setItem('raya-demo-package-order', JSON.stringify({ id: 'rail', status: 'paid', outcome: 'paid', readyAt: 0 })))
        let homeBackground
        for (const route of routes) {
          await page.goto(origin + route)
          const rail = page.locator('[data-workspace] > aside')
          await rail.waitFor()
          const background = await rail.evaluate(el => getComputedStyle(el).backgroundImage)
          assert.match(background, /workspace-home-background/)
          if (homeBackground) assert.equal(background, homeBackground, `${route}: same rail background as home`)
          homeBackground = background
        }
        await page.goto(origin + '/checkout')
        await page.evaluate(() => document.fonts.ready)
        const title = page.getByRole('heading', { name: 'پرداخت آنلاین', exact: true })
        const method = title.locator('..')
        const box = await method.locator(':scope > div').boundingBox()
        const titleBox = await title.boundingBox()
        assert.ok(box.y - titleBox.y - titleBox.height >= 9.9, 'Online-payment heading has space before its description card')
        const button = await page.getByRole('button', { name: 'پرداخت آزمایشی', exact: true }).boundingBox()
        assert.ok(button.y - box.y - box.height >= 15.9, 'Payment CTA is separated from description card')
        assert.ok(button.y + button.height < height, 'Payment CTA is fully visible')
        const screen = await page.locator('[data-checkout-review]').boundingBox()
        assert.ok(screen.y + screen.height <= height + 1, `${engine.name()} ${width}: checkout does not overflow (${screen.y + screen.height})`)
        assert.ok(await page.locator('[data-variant]').evaluate(el => el.scrollHeight <= el.clientHeight + 1), 'Desktop surface has no extra vertical scrolling')
        if (engine === chromium) await page.screenshot({path:`C:/Users/Saeid/Documents/ChatGPT/Coach_Code--project 2/outputs/checkout-spacing-${width}.png`})
        await page.getByRole('button', { name: 'بازگشت به بسته', exact: true }).click()
        await page.waitForURL('**/program/package')
        await page.close()
      }
      console.log(engine.name(), 'home rail background across nine destinations and checkout spacing/fit passed at four desktop sizes')
    } finally { await browser.close() }
  }
} finally { await server.close() }
