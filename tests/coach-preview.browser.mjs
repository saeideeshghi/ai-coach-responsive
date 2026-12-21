import { chromium } from 'playwright'
import { createServer } from 'vite'
import assert from 'node:assert/strict'

const server = await createServer({ server: { host: '127.0.0.1', port: 0 } })
await server.listen()
const origin = 'http://127.0.0.1:' + server.httpServer.address().port
const browser = await chromium.launch({ channel: 'msedge' })
try {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 } })
  async function open(id) {
    await page.goto(origin + '/signin?auth-case=' + id)
    await page.waitForFunction(() => document.documentElement.dataset.authLabReady)
    await page.evaluate(() => document.fonts.ready)
  }

  // Reuse a single tab, as the comparison panel does when switching cases.
  await open('B05h')
  await page.getByText('نتیجهٔ پرداخت هنوز مشخص نیست', { exact: true }).waitFor()
  await open('30')
  await page.getByText('جمع‌بندی و پیشنهاد کوچ', { exact: true }).first().waitFor()
  await open('26')
  await page.getByText('شروع جلسهٔ رایگان با کوچ', { exact: true }).first().waitFor()
  assert.equal(await page.locator('table').count(), 0)
  await open('27')
  await page.locator('[data-sheet=start]').waitFor()

  for (const id of ['S03', 'S04', 'S05']) {
    await open(id)
    await page.evaluate(async () => {
      await Promise.all(document.getAnimations().filter(a =>
        a.effect.getTiming().iterations === 1).map(a => a.finished.catch(() => {})))
    })
    const button = page.locator('[data-sheet=correction] button[type=submit]')
    const bounds = await button.boundingBox()
    assert.ok(Math.abs(bounds.y - 728) <= 2, id + ' action y=' + bounds.y)
    assert.equal(bounds.height, 52)
    if (id === 'S05') {
      assert.ok(await page.locator('textarea').inputValue())
      await button.click()
      await page.locator('[data-sheet=saved]').waitFor()
    }
  }
  await open('C29')
  await page.getByRole('button', { name: 'بازگشت به خانه' }).click()
  await page.waitForURL(url => url.pathname.endsWith('/home'))
  console.log('Coaching preview isolation, mobile geometry and recovery passed')
} finally {
  await browser.close()
  await server.close()
}
