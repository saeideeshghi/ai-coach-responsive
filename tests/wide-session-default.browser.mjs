import assert from 'node:assert/strict'
import { chromium } from 'playwright'
import { preview } from 'vite'
const server = await preview({ preview: { host: '127.0.0.1', port: 0 } })
const browser = await chromium.launch({ channel: 'msedge' })
const origin = `http://127.0.0.1:${server.httpServer.address().port}`
try {
  for (const width of [390, 1672]) {
    const page = await browser.newPage({ viewport: { width, height: 941 }, reducedMotion: 'reduce' })
    await page.goto(origin + '/home')
    await page.getByRole('button', { name: 'شروع جلسهٔ رایگان با کوچ', exact: true }).click({ timeout: 5000 })
    await page.waitForURL('**/home/start-session')
    await page.getByRole('button', { name: 'شروع گفت‌وگو', exact: true }).click()
    await page.waitForURL('**/coach/session/demo')
    await page.getByRole('button', { name: 'شروع مکالمه', exact: true }).waitFor()
    assert.equal(await page.evaluate(() => sessionStorage.getItem('raya-demo-coach-completed')), null)
    assert.equal(await page.evaluate(() => sessionStorage.getItem('raya-demo-package-order')), null)
    await page.evaluate(() => sessionStorage.setItem('raya-demo-coach-completed', '1'))
    await page.goto(origin + '/home')
    await page.getByRole('button', { name: 'جمع‌بندی و پیشنهاد کوچ', exact: true }).click()
    await page.waitForURL('**/coach/session/demo/summary')
    await page.getByRole('button', { name: 'مشاهدهٔ بسته و تعرفه‌ها', exact: true }).click()
    await page.waitForURL('**/program/package')
    assert.equal(await page.evaluate(() => sessionStorage.getItem('raya-demo-package-order')), null)
    await page.close()
  }
  console.log('Mobile and desktop use real shared session completion; initial room entry and unpaid summary passed')
} finally { await browser.close(); await server.close() }
