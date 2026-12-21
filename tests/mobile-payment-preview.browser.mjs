import assert from 'node:assert/strict'
import { chromium } from 'playwright'
import { createServer } from 'vite'

const server = await createServer({ server: { host: '127.0.0.1', port: 0 } })
await server.listen()
const origin = 'http://127.0.0.1:' + server.httpServer.address().port
const browser = await chromium.launch({ channel: 'msedge' })
try {
  const panel = await browser.newPage()
  await panel.goto(origin + '/__auth-lab?section=payment&device=mobile')
  const list = panel.getByRole('navigation', { name: 'حالت‌های تست' })
  await list.waitFor()
  const ids = await list.locator('button b').allTextContents()
  assert.equal(new Set(ids).size, 28)
  const queue = [...ids]
  await Promise.all([1,2,3].map(async () => {
    const page = await browser.newPage({ viewport: { width: 390, height: 844 }, reducedMotion:'reduce' })
    const errors = []
    page.on('pageerror', error => errors.push(error.message))
    while (queue.length) {
      const id = queue.shift()
      for (const format of ['svg','png']) {
        const response = await page.request.get(origin + '/__auth-reference?device=Mobile&id=' + id + '&format=' + format)
        assert.equal(response.status(), 200, id + ' ' + format)
        await response.dispose()
      }
      await page.goto(origin + '/signin?auth-case=' + id)
      await page.waitForFunction(key => document.documentElement.dataset.authLabReady === key, id, {timeout:10000})
      for (const width of [390,320]) {
        await page.setViewportSize({width, height:width===390 ? 844 : 640})
        await page.evaluate(() => document.fonts.ready)
        assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), id + ' ' + width)
      }
      if (id === 'pay:B07') {
        await page.getByRole('button',{name:'جزئیات رسید پرداخت'}).click()
        await page.getByRole('button',{name:'بازگشت به خانه'}).waitFor()
      }
      if (id === 'pay:B08') {
        await page.getByRole('button',{name:'بازگشت به خانه'}).click()
        await page.waitForURL(url => url.pathname.endsWith('/home'))
      }
      await page.setViewportSize({width:390,height:844})
      assert.deepEqual(errors, [], id)
      console.log(id, 'passed')
    }
  }))
} finally {
  await browser.close()
  await server.close()
}
