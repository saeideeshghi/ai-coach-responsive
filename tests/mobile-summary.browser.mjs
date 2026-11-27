import assert from 'node:assert/strict'
import { chromium, firefox, webkit } from 'playwright'
import { preview } from 'vite'

const server = await preview({ preview: { host: '127.0.0.1', port: 0 } })
const origin = `http://127.0.0.1:${server.httpServer.address().port}`
const engines = process.argv.includes('--webkit') ? [chromium, firefox, webkit] : [chromium, firefox]

try {
  for (const engine of engines) {
    const browser = await engine.launch(engine === chromium ? { channel: 'msedge' } : {})
    try {
      for (const [width, height] of [[320, 693], [390, 720], [390, 844], [430, 760], [390, 520]]) {
        const page = await browser.newPage({ viewport: { width, height }, reducedMotion: 'reduce' })
        await page.addInitScript(() => sessionStorage.setItem('raya-demo-package-order', JSON.stringify({
          id: 'summary-layout', status: 'paid', outcome: 'paid', readyAt: Date.now() - 1,
        })))
        await page.goto(origin + '/home')
        const nav = page.getByRole('navigation').filter({ has: page.getByRole('button', { name: 'کوچینگ', exact: true }) })
        const home = await nav.boundingBox()
        await nav.getByRole('button', { name: 'کوچینگ', exact: true }).click()
        await page.waitForURL('**/summary')
        await page.getByRole('heading', { name: 'جمع‌بندی جلسهٔ رایگان' }).waitFor()
        await page.evaluate(() => document.fonts.ready)
        const summary = await nav.boundingBox()
        assert.ok(Math.abs(home.y - summary.y) <= 1, `${width}×${height} navigation matches home`)
        const frame = page.locator('[data-variant=summary]')
        assert.ok(await frame.evaluate(el => el.scrollHeight - el.clientHeight <= 1), 'outer surface stays fixed')
        const action = page.getByRole('button', { name: 'ثبت اصلاحیه' })
        if (height >= 693) {
          const button = await action.boundingBox()
          assert.ok(button.y + button.height <= summary.y, 'summary actions visible before navigation')
          const content = frame.locator('[data-raya-scroll]')
          assert.ok(await content.evaluate(el => el.scrollHeight - el.clientHeight <= 1), 'summary fits without internal scrolling')
        }
        await action.scrollIntoViewIfNeeded()
        assert.ok(Math.abs((await nav.boundingBox()).y - summary.y) <= 1, 'scrolling to summary actions preserves navigation position')
        await action.click()
        await page.getByRole('dialog').waitFor()
        await page.keyboard.press('Escape')
        await page.waitForURL('**/summary')
        await nav.getByRole('button', { name: 'آموزش', exact: true }).click()
        await page.waitForURL('**/courses')
        console.log(engine.name(), width, height, 'mobile summary navigation passed')
        await page.close()
      }
    } finally { await browser.close() }
  }
} finally { await server.close() }
